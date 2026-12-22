// Roblux — Crownvale Expedition: a storybook valley ringed by lilac mountains. Meet Captain Elowen in the village,
// win three Crown Gems (mirrors at the Sunstone Ruins, water wheels at the Riverway Ruins, a climb up the Great Tree
// past a sleepy Mossback), answer the riddles at the old keep and open the treasure. Six chests are hidden around the
// valley. Rules and saving live in js/crownvale/rules.js; creatures and props in js/crownvale/parts.js.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { NPC } from "../engine/npc.js";
import { el } from "../ui/ui.js";
import { townKit, MarkerPool, signMesh } from "../cove/town-kit.js";
import * as R from "../crownvale/rules.js";
import { buildMossback, buildGrumble, buildChest, buildGem, glimmerwings } from "../crownvale/parts.js";

const V = THREE.Vector3, smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), lerp = (a, b, k) => a + (b - a) * k;
const hash = (a, b = 0) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
const TREE = { x: -40, z: -44 }, SUN = { x: 46, z: 2 }, RIVER = { x: -50, z: 16 }, KEEP = { x: 14, z: -52 }, VILLAGE = { x: 0, z: 50 }, EDGE = 70;
const SITES = [[SUN.x, SUN.z, 15, 1.3], [RIVER.x, RIVER.z, 12, 1.0], [KEEP.x, KEEP.z, 16.5, 2.0], [VILLAGE.x, VILLAGE.z, 13, 0.6]]; // flat building areas: x, z, radius, height
const WATER_Y = -0.75, ISLE_Y = 0.9;
export const riverX = (z) => -24 - 14 * smooth(-z / 28) + 3 * Math.sin(z * 0.07);
export function groundHeight(x, z) {
  let h = 0.45 + 0.35 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 0.25 * Math.sin(x * 0.13 + z * 0.09);
  for (const [sx, sz, r, y] of SITES) h = lerp(h, y, 1 - smooth((Math.hypot(x - sx, z - sz) - r) / 7));
  const rad = Math.hypot(x, z); if (rad > EDGE - 2) h += 5.5 * smooth((rad - EDGE + 2) / 9);
  if (z > -28) h -= 1.9 * (1 - smooth(Math.abs(x - riverX(z)) / 6.2)) * smooth((z + 28) / 3);
  const d = Math.hypot(x - TREE.x, z - TREE.z); if (d < 19.5) h = d < 8.8 ? ISLE_Y : lerp(lerp(ISLE_Y, -4, smooth((d - 8.8) / 1.5)), h, smooth((d - 17.2) / 2.2));
  return h;
}
const PATHS = [[[0, 66], [0, 12]], [[0, 12], [35, 4]], [[0, 12], [-14, 15]], [[-29, 15], [-40, 16]], [[0, 12], [13, -34]], [[-1, 6], [-25, -29]]];
function pathDist(x, z) { let best = 99; for (const [[ax, az], [bx, bz]] of PATHS) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return best + Math.sin(x * 0.6 + z * 0.4) * 0.25; }

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, Q = ctx.quality, state = ctx.state, q = R.crownQuest(state), seed = q.run;
  const own = [], anims = [], keep = (m) => { own.push(m); if (m.isMaterial) m.userData.batch = true; return m; };
  const mat = (color, extra = {}) => keep(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, extra)));
  const T = townKit(ctx, own), scatter = new K.Scatter(root, { shadows: Q.shadows }), ground = groundHeight;
  const at = (x, z, dy = 0) => new V(x, ground(x, z) + dy, z);
  const put = (o, x, z, dy = 0, ry = 0) => { o.position.set(x, ground(x, z) + dy, z); o.rotation.y = ry; root.add(o); return o; };
  const mesh = (geo, m, x = 0, y = 0, z = 0, ry = 0, cast = true) => { const o = new THREE.Mesh(geo, typeof m === "string" ? K.mat(m) : m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = cast; o.receiveShadow = true; root.add(o); return o; };
  const boxC = (x, y, z, w, h, d, ry = 0, o = {}) => phys.box(new V(x, y, z), new V(w / 2, h / 2, d / 2), Object.assign({ quat: new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry) }, o));
  const wall = (x, z, w, h, d, ry = 0, m = "ashlar", sink = 0.4) => { const y = ground(x, z); mesh(K.roundBox(w, h + sink, d, 0.12, 2, 2.2), m, x, y + (h - sink) / 2, z, ry); boxC(x, y + (h - sink) / 2, z, w, h + sink, d, ry); };
  phys.setGround(ground, (x, z) => (SITES.some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r - 1) || pathDist(x, z) < 1.8 ? "stone" : "grass"));

  // ---------- land, water, mountains ----------
  {
    const low = Q.foliage < 0.6, n = low ? 96 : 150, g = new THREE.PlaneGeometry(170, 170, n, n); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), c = new THREE.Color(), path = new THREE.Color(0xe8d2a4), wet = new THREE.Color(0x9aa58a), rock = new THREE.Color(0xa89fb8);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = ground(x, z); p.setY(i, h - 0.01); uv.setXY(i, x / 4, z / 4);
      c.setHSL(0.245 + 0.03 * Math.sin(x * 0.05 + z * 0.03), 0.46, 0.64 + 0.05 * Math.sin(x * 0.17) * Math.cos(z * 0.21));
      if (h > -0.3) c.lerp(path, 0.9 * (1 - smooth((pathDist(x, z) - 1.4) / 1.1))); c.lerp(wet, smooth((-0.25 - h) / 0.6)); c.lerp(rock, smooth((Math.hypot(x, z) - EDGE) / 5));
      c.toArray(col, i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const gm = keep(K.mat("grass").clone()); gm.vertexColors = true; mesh(g, gm, 0, 0, 0, 0, false);
    const wm = keep(K.mat("water").clone()); wm.color.set(0x3fa6c8); const water = mesh(new THREE.PlaneGeometry(150, 150).rotateX(-Math.PI / 2), wm, 0, WATER_Y, 0, 0, false); water.receiveShadow = false; anims.push((t) => wm.normalMap && wm.normalMap.offset.set(t * 0.008, t * 0.022));
    const cliffs = low ? 22 : 34; for (let i = 0; i < cliffs; i++) { const a = i / cliffs * Math.PI * 2, r = 79 + hash(i, 1) * 9, hgt = 15 + hash(i, 2) * 18; const m = mesh(K.cliffRock(7 + hash(i, 3) * 5, hgt, 300 + i, 14), "cliff", Math.cos(a) * r, -2, Math.sin(a) * r, hash(i, 4) * 6, false); void m; }
    const peaks = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + 0.2, r = 190 + hash(i, 5) * 40, hgt = 60 + hash(i, 6) * 55, c2 = new THREE.ConeGeometry(hgt * 0.75, hgt, 7, 3); K.paintGeo(c2, 0xfff6ff, 0x9a86c8, hgt * 0.12, hgt * 0.36); K.place(c2, Math.cos(a) * r, hgt / 2 - 12, Math.sin(a) * r, a * 3); peaks.push(c2); }
    mesh(K.merge(peaks), mat(0xffffff, { vertexColors: true, flatShading: true, roughness: 1 }), 0, 0, 0, 0, false);
    for (const [a, w, h] of [[-0.62, 7, 22], [2.15, 5, 17], [3.75, 6, 20]]) { const f = K.waterfall(w, h, { curve: 2 }); f.userData.anim = true; f.position.set(Math.cos(a) * 71.5, h - 1, Math.sin(a) * 71.5); f.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); root.add(f); }
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; boxC(Math.cos(a) * (EDGE + 1), 6, Math.sin(a) * (EDGE + 1), 2, 40, 9.6, -a, { }).noCamera = true; }
  }
  // trails: sandy ribbons that follow the ground
  for (const [[ax, az], [bx, bz]] of PATHS) { const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 1.2), g = new THREE.PlaneGeometry(3.1, len, 4, n).rotateX(-Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, dx = (bx - ax) / len, dz = (bz - az) / len; for (let i = 0; i < p.count; i++) { const s = len / 2 - p.getZ(i), k = p.getX(i) * (1 + 0.13 * Math.sin(s * 0.9 + p.getX(i))) + 0.35 * Math.sin(s * 0.23) * smooth(s / 6) * smooth((len - s) / 6), x = ax + dx * s - dz * k, z = az + dz * s + dx * k; p.setXYZ(i, x, ground(x, z) + 0.045 - (Math.abs(p.getX(i)) > 1.5 ? 0.05 : 0), z); uv.setXY(i, x / 3, z / 3); } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); } mesh(g, "sand", 0, 0, 0, 0, false); }
  // paved areas
  const disc = (x, z, r, m, dy = 0.03) => { const g = new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); mesh(g, m, x, ground(x, z) + dy, z, 0, false); };
  disc(SUN.x, SUN.z, 13.6, "flagWarm"); disc(RIVER.x, RIVER.z, 11, "flag"); disc(VILLAGE.x, 47, 6.5, "cobble"); disc(KEEP.x, KEEP.z + 13.5, 6.5, "flag", 0.04);

  // ---------- greenery ----------
  {
    const clear = (x, z, g) => Math.hypot(x, z) < EDGE - 3 && pathDist(x, z) > 2.6 + g && SITES.every(([sx, sz, r]) => Math.hypot(x - sx, z - sz) > r + 1 + g) && Math.hypot(x - TREE.x, z - TREE.z) > 21 + g && (z < -28 || Math.abs(x - riverX(z)) > 6 + g) && ground(x, z) > -0.1;
    let n = 0; for (let k = 0; k < 900 && n < 40 + 75 * Q.foliage; k++) { const a = hash(k, 11) * Math.PI * 2, r = 16 + Math.sqrt(hash(k, 12)) * 52, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!clear(x, z, 0.8)) continue; const v = ["oak", "blossom", "pine", "lime"][Math.floor(hash(k, 13) * 4)], s = 0.85 + hash(k, 14) * 0.7; scatter.add("t" + v + k % 2, () => K.treeParts(v, 1 + k % 2), x, ground(x, z), z, k, s); phys.cyl(at(x, z), 0.38 * s, 3.2); phys.cyl(at(x, z, 2.4 * s), 1.8 * s, 3 * s, { cameraOnly: true }); n++; }
    for (let k = 0; k < 320 * Q.foliage; k++) { const a = hash(k, 21) * Math.PI * 2, r = 5 + Math.sqrt(hash(k, 22)) * 62, x = Math.cos(a) * r, z = Math.sin(a) * r; if (!clear(x, z, -0.8)) continue; const c = k % 7; if (c < 3) scatter.add("f" + c, () => K.flowerParts([0xff8ed1, 0xffd25a, 0xa88aff][c], 31 + c), x, ground(x, z), z, k, 1.2 + hash(k, 23)); else if (c === 3) scatter.add("b", () => K.bushParts(0x4f9f5a, 33), x, ground(x, z), z, k, 0.7 + hash(k, 24) * 0.5); else scatter.add("g" + c % 2, () => K.tuftParts(c % 2 ? 0x7fb84e : 0x99c65a, 35), x, ground(x, z), z, k, 1.3 + hash(k, 25)); }
    for (let k = 0; k < 26; k++) { const z = -24 + k * 3.5, s = k % 2 ? 1 : -1, x = riverX(z) + s * (4.6 + hash(k, 31)); if (Math.abs(z - 15) < 3) continue; scatter.add("rr" + k % 3, () => K.rockParts(k % 3 + 1), x, ground(x, z) - 0.15, z, k, 0.5 + hash(k, 32) * 0.7); }
    for (const [x, z] of [[2.4, 36], [-2.4, 24], [2.6, 14], [18, 9.6], [-9, 11], [5.5, -4], [11.5, -24], [-12, -10], [-20, -20], [27, 2.4]]) { scatter.add("lamp", K.lampParts, x, ground(x, z), z); phys.cyl(at(x, z), 0.2, 3.4); }
  }

  // ---------- village of Valehollow + return portal ----------
  {
    const door = [0xb8443a, 0x3554b0, 0x2fa86a].map((c) => mat(c, { roughness: 0.5 }));
    T.cottage(-9.5, 51, Math.PI / 2, { wall: 0xfbe6c4, roof: "roofRed", doorMat: door[0], y: 0.6 }); T.cottage(9.5, 50, -Math.PI / 2, { wall: 0xe6dcf8, roof: "roofBlue", doorMat: door[1], y: 0.6 }); T.cottage(8.5, 41, -Math.PI / 2 - 0.25, { wall: 0xdcf0dc, roof: "roofTeal", doorMat: door[2], y: 0.6 });
    for (const [x, z, c] of [[-3, 57, "#7a2f8a"], [3, 57, "#7a2f8a"], [-3.4, 40, "#3554b0"], [3.4, 40, "#3554b0"]]) { mesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 8), "woodDark", x, ground(x, z) + 2.1, z); const b = K.bannerMesh(1, 2, c, "#f3c45a"); b.position.set(x, ground(x, z) + 4.1, z + 0.12); root.add(b); phys.cyl(at(x, z), 0.15, 4); }
    // well and campfire
    put(new THREE.Mesh(K.lathe([[0.85, 0], [1.05, 0], [1.05, 0.8], [0.85, 0.8], [0.85, 0]], 20), K.mat("ashlarGrey")), 4.2, 46.5); phys.cyl(at(4.2, 46.5), 1.05, 0.85); mesh(new THREE.CircleGeometry(0.85, 20).rotateX(-Math.PI / 2), "water", 4.2, ground(4.2, 46.5) + 0.5, 46.5, 0, false);
    const fire = new THREE.Group(); fire.userData.anim = true; put(fire, -3.8, 45.5, 0.15); const fm = mat(0xffa63a, { emissive: 0xff7a1a, emissiveIntensity: 2 }); for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.24 - i * 0.05, 0.8 - i * 0.1, 7), fm); f.position.set((i - 1) * 0.18, 0.35, (i % 2) * 0.15); fire.add(f); } anims.push((t) => fire.scale.set(1, 1 + Math.sin(t * 9) * 0.12, 1));
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; scatter.add("ring", () => K.rockParts(2), -3.8 + Math.cos(a) * 0.75, 0.55, 45.5 + Math.sin(a) * 0.75, i, 0.28); } phys.cyl(at(-3.8, 45.5), 0.8, 0.5);
    const arch = K.archFrame(4, 5.4, 1, { gem: 0xb070ff }); put(arch, 0, 66.2); const gm = keep(new THREE.MeshBasicMaterial({ color: 0xc9a0ff, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    const s = new THREE.Shape(); s.moveTo(-2, 0); s.lineTo(2, 0); s.lineTo(2, 3.4); s.absarc(0, 3.4, 2, 0, Math.PI, false); s.lineTo(-2, 0); const glow = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), gm); glow.userData.anim = true; put(glow, 0, 66.2, 0.05, Math.PI); anims.push((t) => (gm.opacity = 0.45 + Math.sin(t * 2.2) * 0.1)); for (const sx of [-2.4, 2.4]) boxC(sx, 2.5, 66.2, 0.8, 5, 1.1);
    put(K.signpost(["Crownvale", "Village ahead"], { w: 2.6, h: 0.9, sizes: [64, 34], bg: "#4a2a6a" }), 3.6, 61.5, 0, Math.PI + 0.35);
  }
  const sign = (x, z, ry, lines) => put(K.signpost(lines, { w: 2.8, h: 1.0, sizes: [54, 32], bg: "#4a2a6a" }), x, z, 0, ry);
  sign(4.2, 14.6, 0, ["→ Sunstone Ruins", "Follow the east path"]); sign(-4.4, 14.8, 0, ["← Riverway Ruins", "Across the bridge"]); sign(4.6, 6, 0, ["↑ The Old Keep", "Straight on"]); sign(-5.6, 6.8, 0, ["↖ The Great Tree", "Mind the Mossback"]);

  // ---------- bridges ----------
  const bridge = (x, z, y, len, w, ry) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); const M = (geo, m, a, b, c) => { const o = new THREE.Mesh(geo, K.mat(m)); o.position.set(a, b, c); o.castShadow = o.receiveShadow = true; g.add(o); };
    for (let i = 0; i < Math.round(len / 0.62); i++) M(K.roundBox(w, 0.16, 0.54, 0.03, 1, 1), i % 4 ? "wood" : "woodDark", 0, -0.08, -len / 2 + 0.31 + i * 0.62);
    for (const s of [-1, 1]) { M(K.roundBox(0.14, 0.14, len, 0.04, 1, 2), "woodDark", s * w / 2, 0.95, 0); M(K.roundBox(0.2, 0.3, len, 0.04, 1, 2), "woodDark", s * (w / 2 - 0.1), -0.28, 0); for (let i = 0; i <= 5; i++) M(K.roundBox(0.18, 1.2, 0.18, 0.04, 1, 1), "woodDark", s * w / 2, 0.45, -len / 2 + 0.2 + i * (len - 0.4) / 5); const o = new V(s * w / 2, 0, 0).applyAxisAngle(new V(0, 1, 0), ry); boxC(x + o.x, y + 0.5, z + o.z, 0.2, 1.3, len, ry); }
    boxC(x, y - 0.2, z, w, 0.4, len, ry, { surface: "wood" });
  };
  bridge(-21.5, 15, 0.72, 15.5, 3.4, Math.PI / 2); const LB = { x: -30.3, z: -34.3, y: 0.84 }; bridge(LB.x, LB.z, LB.y, 13.4, 3.4, Math.PI / 4);
  const shoreStart = new V(-23, ground(-23, -26.5) + 0.1, -26.5);

  // ---------- 1. Sunstone Ruins: mirrors ----------
  const CELL = 3.4, SY = 1.3, beamY = SY + 1.75, cell = (i, j) => new V(SUN.x + (i - 2) * CELL, SY, SUN.z + (j - 2) * CELL), sun = R.makeSunPuzzle(seed);
  let sunSolved = q.gem("sun"); if (sunSolved) sun.mirrors.forEach((m, i) => (m.dir = sun.solution[i]));
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26, x = SUN.x + Math.cos(a) * 13.8, z = SUN.z + Math.sin(a) * 13.8; if (Math.cos(a) < -0.86) continue; const h = 2.2 + hash(i, 41) * 4; const c = mesh(K.lathe([[0.001, 0], [0.75, 0], [0.75, 0.3], [0.5, 0.45], [0.46, h - 0.3], [0.62, h], [0.001, h]], 14), "marble", x, SY, z); void c; phys.cyl(new V(x, SY, z), 0.55, h); }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const c = cell(i, j); mesh(new THREE.RingGeometry(1.35, 1.5, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2), "gold", c.x, SY + 0.05, c.z, 0, false); }
  const mirrorGlass = mat(0xdff2ff, { roughness: 0.08, metalness: 0.9, emissive: 0x6a90b0, emissiveIntensity: 0.35 }), mirrors = sun.mirrors.map((m, i) => {
    const c = cell(m.x, m.z), g = new THREE.Group(); g.userData.anim = true; g.position.copy(c); root.add(g); mesh(K.lathe([[0.001, 0], [0.7, 0], [0.62, 0.25], [0.28, 0.4], [0.24, 0.85], [0.001, 0.85]], 14), "ashlarGrey", c.x, SY, c.z);
    const f = new THREE.Mesh(K.roundBox(2.0, 1.7, 0.16, 0.08, 2, 1), K.mat("gold")), s = new THREE.Mesh(K.roundBox(1.72, 1.42, 0.2, 0.04, 1, 1), mirrorGlass); f.position.y = s.position.y = 1.75; f.castShadow = true; g.add(f, s); phys.cyl(c.clone(), 0.55, 2.4);
    const rec = { m, g, i, turn: () => (m.dir ? -Math.PI / 4 : Math.PI / 4) }; g.rotation.y = rec.turn();
    ctx.addInteract({ pos: c.clone(), radius: 2.0, label: "Turn the mirror", enabled: () => !sunSolved, act: () => { R.turnMirror(sun, i); ctx.audio.play("ui-confirm", { pitch: 0.8 }); drawBeam(); if (R.traceBeam(sun).lit) { sunSolved = true; ctx.audio.play("finish"); ctx.particles.sparkle(cell(...sun.target).add(new V(0, 2, 0)), [0xffe08a, 0xffb93a], 40); ctx.ui.banner("The crystal lights up!", "Take the Sun Gem", 2400); refresh(); } } });
    return rec;
  });
  const beamMat = keep(new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending })), beams = [];
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 0.13, 0.13), beamMat); b.userData.anim = true; b.visible = false; root.add(b); beams.push(b); }
  function drawBeam() { const p = R.traceBeam(sun).path; beams.forEach((b, i) => { const a = p[i], c = p[i + 1]; b.visible = !!(a && c); if (!b.visible) return; const A = cell(...a), B = cell(...c); b.position.set((A.x + B.x) / 2, beamY, (A.z + B.z) / 2); b.scale.x = CELL; b.rotation.y = a[0] === c[0] ? Math.PI / 2 : 0; }); }
  { const c = cell(-1, sun.row); mesh(K.lathe([[0.001, 0], [0.9, 0], [0.8, 0.4], [0.5, 0.6], [0.5, 2.6], [0.001, 2.6]], 16), "ashlar", c.x - 0.6, SY, c.z); phys.cyl(new V(c.x - 0.6, SY, c.z), 0.6, 2.6); mesh(new THREE.SphereGeometry(0.5, 16, 12), mat(0xffd86a, { emissive: 0xffb92a, emissiveIntensity: 2.2 }), c.x, beamY, c.z); drawBeam(); }
  const tc = cell(...sun.target), crystalM = mat(0xfff0c0, { emissive: 0xffb93a, emissiveIntensity: 0.15, roughness: 0.1, flatShading: true }); { const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), crystalM); c.userData.anim = true; c.position.set(tc.x, beamY, tc.z); c.scale.y = 1.3; root.add(c); anims.push((t) => { c.rotation.y = t * 0.6; crystalM.emissiveIntensity = sunSolved ? 1.8 + Math.sin(t * 3) * 0.3 : 0.15; }); mesh(K.lathe([[0.001, 0], [0.9, 0], [0.75, 0.3], [0.5, 0.6], [0.001, 0.6]], 14), "ashlar", tc.x, SY, tc.z); phys.cyl(tc.clone(), 0.8, 0.6); }
  sign(33.6, -1.5, -Math.PI / 2 + 0.2, ["Sunstone Ruins", "Bounce the beam to the crystal"]);
  // broken wall with steps up to a chest
  const wallTop = ground(50.4, -17.4) + 2.85; for (const [x, z, w, top] of [[57.5, -11.2, 5, 2.85], [54.3, -14.4, 2.2, 1.9], [52.0, -16.2, 1.9, 0.95]]) wall(x, z, w, ground(50.4, -17.4) + top - ground(x, z), 2.1, -0.75); // even 0.95 m steps

  // ---------- 2. Riverway Ruins: water wheels ----------
  const RY = 1.0, water = R.makeWaterPuzzle(seed), chX = [-6, -2, 2, 6].map((d) => RIVER.x + d), CH = [0x5ad6ff, 0xffd25a, 0xff8ed1, 0x8aff9a]; let waterSolved = q.gem("river"); if (waterSolved) water.flow = [true, true, true, true];
  const flowMat = keep(K.mat("water").clone()); flowMat.color.set(0x4fc4ec); const pipOn = CH.map((c) => mat(c, { emissive: c, emissiveIntensity: 1.3 })), pipOff = mat(0x4a4a58);
  const channels = chX.map((x, i) => { for (const s of [-1, 1]) { mesh(K.roundBox(0.3, 0.45, 8.6, 0.06, 1, 2), "ashlarGrey", x + s * 0.85, RY + 0.2, 14.2); } const w = mesh(new THREE.PlaneGeometry(1.5, 8.6).rotateX(-Math.PI / 2), flowMat, x, RY + 0.27, 14.2, 0, false); w.userData.anim = true; const gem = mesh(new THREE.OctahedronGeometry(0.22, 0), pipOff, x, RY + 1.0, 9.6); gem.userData.anim = true; mesh(K.roundBox(0.5, 0.8, 0.5, 0.08, 1, 1), "ashlar", x, RY + 0.4, 9.6); return { w, gem, i }; });
  mesh(K.roundBox(15.5, 0.6, 4, 0.12, 1, 2), "ashlar", RIVER.x, RY + 0.05, 7.4); boxC(RIVER.x, RY + 0.05, 7.4, 15.5, 0.6, 4); const pool = mesh(new THREE.PlaneGeometry(14.4, 3).rotateX(-Math.PI / 2), flowMat, RIVER.x, RY + 0.4, 7.4, 0, false); pool.userData.anim = true;
  mesh(K.roundBox(17, 4.6, 0.9, 0.12, 2, 2), "ashlar", RIVER.x, RY + 2.1, 4.8); boxC(RIVER.x, RY + 2.1, 4.8, 17, 4.6, 0.9); for (const dx of [-8.2, 8.2]) { const t = K.tower(1.4, 5.6, { roof: "roofTeal", windows: 4, rows: 1 }); t.position.set(RIVER.x + dx, RY - 0.2, 5.4); root.add(t); phys.cyl(new V(RIVER.x + dx, RY - 0.2, 5.4), 1.45, 9); }
  const wheels = water.wheels.map((set, i) => { const x = chX[i], z = 21.6, g = new THREE.Group(); g.userData.anim = true; g.position.set(x, RY + 1.35, z); root.add(g); g.add(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 24), K.mat("gold"))); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(K.roundBox(1.2, 0.1, 0.1, 0.03, 1, 1), K.mat("woodDark")); b.rotation.z = k * Math.PI / 3; g.add(b); }
    mesh(K.roundBox(0.5, 1.4, 0.5, 0.08, 1, 1), "ashlarGrey", x, RY + 0.7, z - 0.4); mesh(K.roundBox(1.9, 0.6, 0.3, 0.08, 1, 1), "ashlar", x, RY + 2.35, z - 0.4); [0, 1, 2, 3].forEach((c) => mesh(new THREE.SphereGeometry(0.15, 12, 8), set.includes(c) ? pipOn[c] : pipOff, x - 0.66 + c * 0.44, RY + 2.35, z - 0.2)); boxC(x, RY + 1.2, z - 0.4, 0.9, 2.4, 0.7);
    const rec = { g, spin: 0 }; ctx.addInteract({ pos: new V(x, RY, z + 0.7), radius: 1.7, label: "Turn water wheel " + (i + 1), enabled: () => !waterSolved, act: () => { rec.spin += Math.PI * 2 / 3; const ok = R.turnWheel(water, i); ctx.audio.play("splash"); drawWater(); if (ok) { waterSolved = true; ctx.audio.play("finish"); ctx.particles.sparkle(new V(RIVER.x, RY + 1.8, 7.4), [0x9fe8ff, 0xffffff], 40); ctx.ui.banner("The water runs again!", "Take the River Gem", 2400); refresh(); } } }); return rec; });
  function drawWater() { channels.forEach((c, i) => { c.w.visible = water.flow[i]; c.gem.material = water.flow[i] ? pipOn[i] : pipOff; }); pool.visible = waterSolved || R.waterSolved(water); } drawWater(); anims.push((t) => flowMat.normalMap && flowMat.normalMap.offset.set(0, t * 0.3));
  sign(-39.6, 20.6, Math.PI / 2 + 0.3, ["Riverway Ruins", "Fill all four channels"]);

  // ---------- 3. The Great Tree ----------
  const isle = (a, r) => new V(TREE.x + Math.cos(a) * r, 0, TREE.z + Math.sin(a) * r), steps = [];
  {
    mesh(new THREE.CylinderGeometry(1.8, 2.7, 19, 16, 6), "bark", TREE.x, ISLE_Y + 9.2, TREE.z); phys.cyl(new V(TREE.x, ISLE_Y, TREE.z), 2.45, 19); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = mesh(new THREE.ConeGeometry(0.7, 3.4, 7).rotateX(Math.PI / 2 + 0.25), "bark", TREE.x + Math.cos(a) * 3, ISLE_Y + 0.25, TREE.z + Math.sin(a) * 3, Math.PI / 2 - a); void r; }
    const crown = []; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = i < 5 ? 2.5 : 6.4, b = K.blob(3.4 + hash(i, 51) * 1.4, 2, 0.12, 60 + i, 0.72); K.place(b, Math.cos(a) * r, (i < 5 ? 5.2 : 1.8) + hash(i, 52) * 1.4, Math.sin(a) * r); crown.push(b); } const cg = K.merge(crown); K.paintGeo(cg, 0x8fd06a, 0x2f7a4a, -1, 9); mesh(cg, "foliageStill", TREE.x, ISLE_Y + 18.4, TREE.z);
    const rim = mat(0x6fb04e, { roughness: 0.9 });
    for (let i = 0; i < 14; i++) { const a = Math.PI / 4 + 0.55 + i * 0.55, r = i === 6 ? 1.7 : i === 13 ? 2.3 : 1.15, c = isle(a, 5.3), y = ISLE_Y + 0.92 * (i + 1), move = i === 4 || i === 9, g = new THREE.Group(); g.position.set(c.x, y, c.z); if (move) g.userData.anim = true; root.add(g);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, 0.28, 18), K.mat("wood")); top.position.y = -0.14; const lip = new THREE.Mesh(new THREE.TorusGeometry(r, 0.12, 6, 22).rotateX(Math.PI / 2), move ? K.mat("gold") : rim); lip.position.y = -0.1; for (const o of [top, lip]) { o.castShadow = o.receiveShadow = true; g.add(o); }
      if (!move) { const d = 5.3 - 2.0, br = mesh(new THREE.CylinderGeometry(0.16, 0.3, d, 7).rotateZ(Math.PI / 2), "bark", TREE.x + Math.cos(a) * (2 + d / 2), y - 0.45, TREE.z + Math.sin(a) * (2 + d / 2), -a); void br; }
      steps.push({ g, move, base: new V(c.x, y - 0.28, c.z), i, r, c: phys.add({ type: "cyl", pos: new V(c.x, y - 0.28, c.z), radius: r, height: 0.28, moving: move, surface: "wood" }) }); }
    // side branch with a chest
    const s = steps[10], a = Math.PI / 4 + 0.55 + 5.5, c = isle(a, 8.5); mesh(new THREE.CylinderGeometry(1.1, 1, 0.28, 16), "wood", c.x, s.base.y + 0.3, c.z); phys.cyl(new V(c.x, s.base.y + 0.16, c.z), 1.1, 0.28, { surface: "wood" }); mesh(new THREE.CylinderGeometry(0.14, 0.26, 6.6, 7).rotateZ(Math.PI / 2), "bark", TREE.x + Math.cos(a) * 5, s.base.y - 0.1, TREE.z + Math.sin(a) * 5, -a); steps.side = new V(c.x, s.base.y + 0.44, c.z);
  }
  let rested = false; const topStep = steps[13], restStep = steps[6], leafPad = isle(Math.PI / 4 - 0.35, 5.6).setY(ISLE_Y); { const leaf = mesh(new THREE.CircleGeometry(1.0, 20).rotateX(-Math.PI / 2), mat(0x8fe07a, { emissive: 0x3a9a3a, emissiveIntensity: 0.6 }), leafPad.x, ISLE_Y + 0.05, leafPad.z, 0, false); void leaf; }
  ctx.addInteract({ pos: leafPad, radius: 1.8, label: "Ride the leaf to the rest branch", enabled: () => rested, act: () => { ctx.controller.teleport(restStep.base.clone().setY(restStep.base.y + 0.35), Math.PI / 4 + Math.PI); ctx.snapCamera(); ctx.audio.play("whoosh"); } });

  // the Mossback asleep on the bridge
  const moss = buildMossback(mat); root.add(moss.root); const mossHome = new V(-20, 0, -34.5), M = { p: new V(LB.x, LB.y, LB.z), yaw: Math.PI / 4, state: q.fed ? "home" : "asleep", walk: 0 }; if (q.fed) { M.p.set(mossHome.x, ground(mossHome.x, mossHome.z), mossHome.z); M.yaw = -0.6; moss.awake(true); }
  const mossC = phys.add({ type: "cyl", pos: M.p.clone(), radius: 1.95, height: 3, moving: true, tag: "mossback" }); const mossPos = M.p.clone();
  // while it sleeps, an unseen block above and beside it stops anyone from hopping around on the railings
  const mossBlock = q.fed ? null : boxC(LB.x, LB.y + 4, LB.z, 9, 9, 2.6, Math.PI / 4, { cameraOnly: false }); if (mossBlock) mossBlock.noCamera = true;
  ctx.addInteract({ pos: mossPos, radius: 5.4, get label() { return M.state === "home" ? "Pat the Mossback" : q.berries >= R.BERRIES_NEEDED ? "Offer the sunberries" : "Look at the sleeping giant"; }, enabled: () => M.state !== "walk", act: () => {
    if (M.state === "home") { ctx.audio.play("interact", { pitch: 0.5 }); ctx.particles.sparkle(M.p.clone().add(new V(0, 3, 0)), [0xff8ed1, 0xffd25a], 14); ctx.ui.say("Mossback", ["Mmmmrrrrm. (That sounds happy.)", "Hrrrrm? Hrm hrm. (It leans into your hand.)", "Mmm. (A flower on its back opens.)"][Math.floor(Math.random() * 3)]); return; }
    if (q.feed()) { M.state = "walk"; phys.remove(mossC); if (mossBlock) phys.remove(mossBlock); moss.awake(true); ctx.audio.play("achievement"); ctx.particles.sparkle(M.p.clone().add(new V(0, 2, 0)), [0xffb93a, 0xff8ed1], 30); ctx.ui.banner("It likes sunberries!", "The way to the Great Tree is clear", 2600); refresh(); }
    else { ctx.audio.play("interact", { pitch: 0.4 }); ctx.ui.say("Mossback", `Zzzz… mrrrm… (It smells like it's dreaming of sunberries. You have ${q.berries} of ${R.BERRIES_NEEDED}.)`); }
  } });
  const BUSH = { b1: [15, 27], b2: [-9, 29], b3: [23, -13], b4: [-5.5, -14], b5: [30, 19] }, berryM = mat(0xffa52a, { emissive: 0xff7a1a, emissiveIntensity: 0.7 }), bushes = {};
  for (const [id, [x, z]] of Object.entries(BUSH)) { scatter.add("berrybush", () => K.bushParts(0x3f9a5a, 41), x, ground(x, z), z, x, 1.5); const g = new THREE.Group(); g.userData.anim = true; put(g, x, z, 0.6); for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), berryM); b.position.set(Math.cos(i * 2.4) * 0.8, 0.15 + (i % 3) * 0.26, Math.sin(i * 2.4) * 0.8); g.add(b); } g.visible = !q.berryTaken(id) && !q.fed; bushes[id] = g; ctx.addInteract({ pos: at(x, z), radius: 2.3, label: "Pick sunberries", enabled: () => g.visible, act: () => { if (!q.pickBerry(id)) return; g.visible = false; ctx.audio.play("coin"); ctx.particles.sparkle(at(x, z, 1), [0xffb93a, 0xffe08a], 14); ctx.ui.toast("🟠", `Sunberries ${Math.min(q.berries, R.BERRIES_NEEDED)}/${R.BERRIES_NEEDED}`, q.berries >= R.BERRIES_NEEDED ? "Enough for a very big snack" : "Look for more orange bushes"); refresh(); } }); }

  // ---------- 4. The old keep ----------
  const KY = 2.0, gz = KEEP.z + 9.5; { const W = (x, z, w, h, d) => wall(x, z, w, h, d, 0, "ashlarGrey"); W(KEEP.x - 6.4, gz, 7.6, 6, 1.2); W(KEEP.x + 6.4, gz, 7.6, 6, 1.2); W(KEEP.x, KEEP.z - 9.5, 20, 6.6, 1.2); W(KEEP.x - 10, KEEP.z, 1.2, 5.4, 18); W(KEEP.x + 10, KEEP.z, 1.2, 5.4, 18);
    for (const [dx, dz, h, r] of [[-10, 9.5, 10, "roofBlue"], [10, 9.5, 10, "roofBlue"], [-10, -9.5, 13, "roofTeal"], [10, -9.5, 8, "roofRed"]]) { const t = K.tower(2.3, h, { roof: r, wall: "ashlarGrey", windows: 5 }); t.position.set(KEEP.x + dx, KY - 0.4, KEEP.z + dz); root.add(t); phys.cyl(new V(KEEP.x + dx, KY - 0.4, KEEP.z + dz), 2.4, h + 4); }
    const arch = K.archFrame(5.0, 6.2, 1.5, { gem: 0xb070ff, stone: "ashlar" }); arch.position.set(KEEP.x, KY, gz); root.add(arch); disc(KEEP.x, KEEP.z, 9.2, "flagWarm", 0.05); for (const dx of [-7, 7]) { const b = K.bannerMesh(1.6, 3.4, "#7a2f8a", "#f3c45a"); b.position.set(KEEP.x + dx, KY + 5.4, gz + 0.75); root.add(b); }
    for (const dx of [-6, 6]) for (const dz of [-4, 3]) { mesh(K.lathe([[0.001, 0], [0.8, 0], [0.6, 0.4], [0.5, 4], [0.75, 4.4], [0.001, 4.4]], 14), "marble", KEEP.x + dx, KY, KEEP.z + dz); phys.cyl(new V(KEEP.x + dx, KY, KEEP.z + dz), 0.6, 4.4); } }
  const door = new THREE.Group(); door.userData.anim = true; door.position.set(KEEP.x, KY, gz); root.add(door); { const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; door.add(o); }; add(K.roundBox(5, 6, 0.5, 0.06, 1, 2), K.mat("woodDark"), 0, 3, 0); for (const y of [1, 3, 5]) add(K.roundBox(5, 0.25, 0.62, 0.05, 1, 1), K.mat("gold"), 0, y, 0); add(new THREE.TorusGeometry(0.9, 0.12, 8, 26), K.mat("gold"), 0, 3, 0.36); for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(0.17, 0.62, 4), K.mat("gold"), -0.6 + i * 0.3, 3.25 + (i % 2 ? 0 : 0.16), 0.4); }
  let doorK = q.open ? 1 : 0; const doorC = q.open ? null : boxC(KEEP.x, KY + 3, gz, 5, 6, 0.7); let doorShut = !!doorC;
  const riddles = R.makeRiddles(seed), placed = [null, null, null], gemM = Object.fromEntries(Object.entries(R.GEMS).map(([id, g]) => [id, buildGem(mat, g.color)])); Object.values(gemM).forEach((g) => { g.visible = false; root.add(g); });
  const PED = [[-5.5, 14], [0, 16], [5.5, 14]].map(([dx, dz]) => new V(KEEP.x + dx, KY, KEEP.z + dz)); PED.forEach((p, i) => { mesh(K.lathe([[0.001, 0], [0.8, 0], [0.7, 0.25], [0.42, 0.45], [0.4, 1.1], [0.62, 1.25], [0.001, 1.25]], 16), "marble", p.x, ground(p.x, p.z), p.z); phys.cyl(at(p.x, p.z), 0.62, 1.25); ctx.addInteract({ pos: at(p.x, p.z), radius: 2.1, label: "Read the riddle stone", enabled: () => !q.open, act: () => riddle(i) }); });
  function showPlaced() { for (const [id, g] of Object.entries(gemM)) { const i = q.open ? riddles.findIndex((r) => r.answer === id) : placed.indexOf(id); if (i >= 0) { g.visible = true; g.position.set(PED[i].x, ground(PED[i].x, PED[i].z) + 1.95, PED[i].z); } else g.visible = false; } fieldGems(); }
  function riddle(i) {
    const free = Object.keys(R.GEMS).filter((id) => q.gem(id) && !placed.includes(id)), opts = free.map((id, k) => ({ label: `${R.GEMS[id].icon} ${R.GEMS[id].name}`, primary: k === 0, fn: () => { placed[i] = id; ctx.audio.play("equip"); showPlaced(); if (placed.every(Boolean)) checkGate(); } }));
    if (placed[i]) opts.push({ label: "Take back the " + R.GEMS[placed[i]].name, fn: () => { placed[i] = null; showPlaced(); } });
    chat(`Riddle stone ${i + 1}`, `“${riddles[i].text}”` + (q.gems < 3 ? ` There is a gem-shaped hollow here. You have ${q.gems} of the 3 Crown Gems.` : " Which gem belongs here?"), opts.concat({ label: "Step back", primary: !opts.length }));
  }
  function checkGate() {
    if (q.openGate(riddles, placed)) { ctx.audio.play("finish"); ctx.audio.play("crumble", { pitch: 0.6 }); ctx.ui.banner("The keep opens!", "The crown treasure waits inside", 2800); for (const p of PED) ctx.particles.sparkle(at(p.x, p.z, 2), [0xffe08a, 0xc9a0ff], 26); refresh(); }
    else { const n = R.gateRight(riddles, placed).filter(Boolean).length; placed.fill(null); ctx.audio.play("error"); ctx.ui.toast("🗝️", "The gate doesn't move", n ? `${n} gem${n > 1 ? "s were" : " was"} in the right place. Read the riddles again.` : "None of those were right. Read the riddles again."); setTimeout(() => ctx.root === root && showPlaced(), 400); }
  }
  const crownChest = buildChest(mat, true); crownChest.root.position.set(KEEP.x, KY + 0.6, KEEP.z - 5.4); root.add(crownChest.root); mesh(K.roundBox(6, 0.6, 4, 0.12, 2, 1.4), "marble", KEEP.x, KY + 0.3, KEEP.z - 5.4); boxC(KEEP.x, KY + 0.3, KEEP.z - 5.4, 6, 0.6, 4); boxC(KEEP.x, KY + 1.3, KEEP.z - 5.4, 1.9, 1.4, 1.3);
  const crown = new THREE.Group(); crown.userData.anim = true; { crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.38, 0.26, 24, 1, true), mat(0xf2c14e, { metalness: 0.9, roughness: 0.22, side: THREE.DoubleSide, emissive: 0x6a4a10, emissiveIntensity: 0.5 }))); Object.values(R.GEMS).forEach((g, i) => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), mat(g.color, { emissive: g.color, emissiveIntensity: 1 })); s.position.set(Math.sin(i * 2.1) * 0.42, 0.02, Math.cos(i * 2.1) * 0.42); crown.add(s); }); for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 4), K.mat("gold")); c.position.set(Math.sin(i * 1.047) * 0.4, 0.26, Math.cos(i * 1.047) * 0.4); crown.add(c); } crown.position.set(KEEP.x, KY + 3.1, KEEP.z - 5.4); crown.visible = q.done; root.add(crown); }
  let chestK = q.done ? 1 : 0; crownChest.set(chestK);
  ctx.addInteract({ pos: new V(KEEP.x, KY + 0.6, KEEP.z - 4), radius: 3, label: "Open the crown treasure", enabled: () => q.open && !q.done, act: () => { const p = q.treasure(); if (!p) return; crown.visible = true; ctx.audio.play("medal"); ctx.particles.confetti(new V(KEEP.x, KY + 4, KEEP.z - 5)); ctx.avatar.cheer = 2.5; ctx.ui.banner("The Crown of Crownvale!", `+${p.tokens} Lux Tokens${q.first ? " · Crownvale Cape unlocked" : ""}`, 3600); refresh(); ctx.save("now"); } });

  // ---------- gems in the field ----------
  const GEM_AT = { sun: tc.clone().setY(beamY + 1.6), river: new V(RIVER.x, RY + 1.6, 7.4), leaf: topStep.base.clone().add(new V(0, 1.5, 0)) }, field = {}; for (const id of Object.keys(R.GEMS)) { field[id] = buildGem(mat, R.GEMS[id].color); field[id].position.copy(GEM_AT[id]); root.add(field[id]); }
  const ready = (id) => !q.gem(id) && (id === "sun" ? sunSolved : id === "river" ? waterSolved : true); function fieldGems() { for (const id of Object.keys(field)) field[id].visible = ready(id); }
  for (const id of Object.keys(R.GEMS)) { const p = GEM_AT[id]; ctx.addInteract({ pos: id === "leaf" ? topStep.base.clone().add(new V(0, 0.28, 0)) : new V(p.x, SY, id === "river" ? 9 : p.z), radius: id === "river" ? 3.4 : 2.4, label: "Take the " + R.GEMS[id].name, enabled: () => ready(id), act: () => { const r = q.takeGem(id, id === "sun" ? sun : id === "river" ? water : null); if (!r) return; ctx.audio.play("medal"); ctx.particles.sparkle(p.clone(), [R.GEMS[id].color, 0xffffff], 40); ctx.avatar.cheer = 1.6; ctx.ui.banner(`${R.GEMS[id].name}!`, `+${r.tokens} Lux Tokens · ${q.gems} of 3 gems`, 2600); refresh(); ctx.save("now"); } }); }

  // ---------- hidden chests ----------
  { const y = 0.45, x = riverX(40); mesh(K.cliffRock(2.2, 1.9, 77, 14), "cliff", x, y - 1.9, 40); phys.cyl(new V(x, y - 1.9, 40), 1.95, 1.9); }
  const CH_AT = { village: [at(-13.4, 55.5), 1.9], river: [new V(riverX(40), 0.45, 40), 1.6], sunwall: [new V(57.5, wallTop, -11.2), -0.75], falls: [at(53.5, -36.5), -0.8], treetop: [steps.side, Math.PI / 4 + 0.55 + 5.5], forest: [at(-44, 45), 2.4] }, chests = {};
  for (const [id, [p, ry]] of Object.entries(CH_AT)) { const c = buildChest(mat); c.root.position.copy(p); c.root.rotation.y = ry; root.add(c.root); const rec = (chests[id] = { c, p, k: q.chestTaken(id) ? 1 : 0, open: q.chestTaken(id) }); c.set(rec.k); ctx.addInteract({ pos: p.clone(), radius: 2.0, label: "Open the chest", enabled: () => !rec.open, act: () => { const r = q.openChest(id); if (!r) return; rec.open = true; ctx.audio.play("token"); ctx.particles.sparkle(p.clone().add(new V(0, 1, 0)), [0xffe08a, 0xffc23a], 26); ctx.ui.toast("🧰", `Treasure chest ${q.chests}/6`, `+${r.tokens} Lux Tokens`); if (q.chests === 6) ctx.ui.banner("Every chest found!", `+${30} bonus Lux Tokens`, 2600); ctx.save(); } }); }

  // ---------- Grumbles: patrol the ring of the Sunstone Ruins and the keep approach ----------
  const grumbles = [[SUN.x, SUN.z, 11.6, 0.6, 0.2], [SUN.x, SUN.z, 11.6, 3.7, 0.2], [KEEP.x, KEEP.z + 2, 6.4, 1, -0.3]].map(([x, z, r, a, s], i) => { const g = buildGrumble(mat); root.add(g); return { g, x, z, r, a, s, i, stun: 0, hall: i === 2, p: new V() }; });
  let bumpT = 0;

  // ---------- villagers ----------
  const lk = (o) => Object.assign({ body: "standard", skin: 2, face: "smile", hairColor: 1, hair: "hair-short", top: "top-tee", topColor: 0, bottom: "bottom-jeans", bottomColor: 8, shoes: "shoes-boots", shoesColor: 10, hat: "hat-none", hatColor: 0, glasses: "glasses-none", back: "back-none", backColor: 0, neck: "neck-none" }, o);
  const npcs = {}; for (const d of [
    { key: "elowen", name: "Captain Elowen", speed: 1.0, look: lk({ skin: 3, face: "determined", hair: "hair-long", hairColor: 5, top: "top-jacket", topColor: 4, back: "back-cape", hat: "hat-none" }), route: [[1.8, 48.6, 8, "look"], [2.6, 51, 6, "wave"]] },
    { key: "bram", name: "Bram", speed: 0.9, look: lk({ body: "sturdy", skin: 5, face: "curious", hair: "hair-curly", hairColor: 7, top: "top-flannel", topColor: 2, glasses: "glasses-round", back: "back-explorer" }), route: [[-3.2, 53.2, 7, "look"], [-4.6, 50.2, 6, "look"]] },
    { key: "tansy", name: "Tansy", speed: 1.1, look: lk({ body: "slim", skin: 1, face: "joy", hair: "hair-bun", hairColor: 3, top: "top-sweater", topColor: 3, hat: "hat-sun", hatColor: 3 }), route: [[-4.4, 39.5, 6, "tend"], [-6, 42.5, 6, "look"]] },
  ]) npcs[d.key] = new NPC(ctx, Object.assign({ ground, talkRadius: 2.8, onTalk: () => talkTo(d.key) }, d));
  function chat(who, text, options) { const row = el("div", { class: "row end" }); for (const o of options) row.append(el("button", { class: "btn " + (o.primary ? "warm" : "ghost"), autofocus: !!o.primary, onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); o.fn && o.fn(); } }, o.label)); ctx.pauseFor(true); ctx.ui.openPanel(who, el("div", { class: "chat" }, el("p", {}, text), row), { narrow: true, onClose: () => ctx.pauseFor(false) }); }
  const HINT = { village: "behind the red-roofed cottage, right here in the village", river: "on the big rock in the middle of the river, south of the bridge", sunwall: "on top of the broken wall at the Sunstone Ruins", falls: "near the tall waterfall in the north-east", treetop: "on a side branch, most of the way up the Great Tree", forest: "deep in the woods in the south-west, past the river" };
  function talkTo(key) {
    const nick = state.p.nickname;
    if (key === "elowen") {
      if (!q.started) return chat("Captain Elowen", `Welcome to Crownvale, ${nick}! Our old keep has been shut for a hundred years. Its builders hid three Crown Gems in the valley and left riddles at the gate. Will you lead the expedition?`, [{ label: "I'll do it!", primary: true, fn: () => { q.start(); ctx.audio.play("checkpoint"); ctx.ui.banner("The expedition begins!", "Find the Sun, River and Leaf Gems", 2800); refresh(); } }, { label: "Let me look around first" }]);
      if (q.done) return chat("Captain Elowen", `You did it, ${nick}! The keep is open again. The builders' machines have started turning by themselves, though, and every puzzle is mixed up. Want to lead another expedition?`, [{ label: `New expedition (up to ◆ ${15 + 20})`, primary: true, fn: () => { if (q.again()) { q.start(); ctx.save("now"); ctx.travel("crownvale", "start"); } } }, { label: "Not right now" }]);
      return chat("Captain Elowen", q.gems === 3 ? "All three gems! Take them to the old keep, straight up the north path. Read each riddle stone and choose the gem it describes." : `You have ${q.gems} of 3 gems, and you can find them in any order. East: the Sunstone Ruins. West, over the bridge: the Riverway Ruins. North-west: the Great Tree on its island.`, [{ label: "On my way!", primary: true }]);
    }
    if (key === "bram") { const left = R.CHESTS.filter((c) => !q.chestTaken(c)); return ctx.ui.say("Bram", left.length ? `I map old treasure. ${6 - left.length} of 6 chests found! One is ${HINT[left[(talkTo.b = (talkTo.b || 0) + 1) % left.length]]}.` : "Every chest on my map, found! You're the best treasure hunter in the valley.", 6500); }
    if (key === "tansy") return ctx.ui.say("Tansy", q.fed ? "The old Mossback came to say hello! It's as gentle as a kitten. A very large kitten." : q.berries >= R.BERRIES_NEEDED ? "That's plenty of sunberries. Offer them to the Mossback on the island bridge!" : "The Mossback naps on the bridge to the Great Tree. It never hurts anyone, but it won't budge without a snack. It loves orange sunberries. Look for the glowing bushes near the paths!", 6500);
  }

  // ---------- goals on screen ----------
  const markers = new MarkerPool(root, own, 8); let targets = [];
  function goals() {
    if (!q.started) return [["Talk to Captain Elowen in the village"], [npcs.elowen.pos]];
    if (q.done) return [["Crownvale is saved! Talk to Captain Elowen for a new expedition", `• Treasure chests: ${q.chests}/6`], [npcs.elowen.pos]];
    if (q.open) return [["The keep is open!", "• Open the crown treasure inside"], [new V(KEEP.x, KY + 0.6, KEEP.z - 5.4)]];
    if (q.gems === 3) return [["Bring the gems to the old keep (north)", "• Read each riddle stone and place the right gem"], PED.map((p) => at(p.x, p.z))];
    const L = [`Find the three Crown Gems (${q.gems}/3)`], P = [];
    if (q.gem("sun")) L.push("✓ Sun Gem"); else { L.push(sunSolved ? "• Take the Sun Gem from the crystal" : "• Sun Gem: turn the mirrors (east)"); P.push(sunSolved ? tc : cell(-1, 2)); }
    if (q.gem("river")) L.push("✓ River Gem"); else { L.push(waterSolved ? "• Take the River Gem from the pool" : "• River Gem: fill 4 channels (west)"); P.push(new V(RIVER.x, RY, waterSolved ? 10 : 23.5)); }
    if (q.gem("leaf")) L.push("✓ Leaf Gem"); else if (q.fed) { L.push("• Leaf Gem: climb the Great Tree (north-west)"); P.push(new V(steps[0].base.x, steps[0].base.y + 0.3, steps[0].base.z)); } else if (q.berries >= R.BERRIES_NEEDED) { L.push("• Leaf Gem: give the sunberries to the Mossback"); P.push(shoreStart); } else { L.push(`• Leaf Gem: pick sunberries (${q.berries}/${R.BERRIES_NEEDED})`); for (const [id, [x, z]] of Object.entries(BUSH)) if (!q.berryTaken(id)) P.push(at(x, z)); }
    return [L, P];
  }
  function refresh() { const [L, P] = goals(); ctx.ui.objective(L.join("\n")); targets = P.slice(0, 8); markers.show(targets); fieldGems(); }
  function questLog() { const row = (icon, title, text, done) => el("div", { class: "course-row" }, el("div", { class: "cr-top" }, el("b", {}, `${icon} ${title}`), el("span", { class: "tag" }, done ? "Done ✓" : "To do")), el("p", {}, text)); ctx.pauseFor(true);
    ctx.ui.openPanel("Quest log", el("div", {}, el("p", {}, `Expedition ${q.run + 1}. Win the gems in any order. Every puzzle can be solved, and nothing here can hurt you.`), row("☀️", "Sun Gem", "Each mirror has two positions. Follow the golden beam and turn the mirrors until it reaches the crystal.", q.gem("sun")), row("💧", "River Gem", "The colored dots above a water wheel show which channels it switches on or off. Get all four channels flowing at once.", q.gem("river")), row("🍃", "Leaf Gem", "Pick 3 bunches of sunberries for the sleepy Mossback, then climb the Great Tree. Rest halfway: if you fall, the leaf at the bottom takes you back up.", q.gem("leaf")), row("🏰", "The old keep", "Three riddles, three gems.", q.done), el("p", { class: "fine" }, `Treasure chests: ${q.chests}/6. Bram in the village has hints.`), el("div", { class: "row end" }, el("button", { class: "btn primary", onclick: () => ctx.ui.closePanel() }, "Back to the valley"))), { onClose: () => ctx.pauseFor(false) }); }
  ctx.addInteract({ pos: at(0, 65.4), radius: 2.8, label: "Return to Aurora Junction", act: () => ctx.travel("hub", "portal") });

  // ---------- places + map ----------
  const start = at(0, 57.5, 0.1), places = [["cv-village", "Valehollow Village", 0, 50, start, Math.PI], ["cv-sun", "Sunstone Ruins", SUN.x, SUN.z, at(31, 4.6, 0.1), Math.PI / 2], ["cv-river", "Riverway Ruins", RIVER.x, RIVER.z, at(-37, 16, 0.1), -Math.PI / 2], ["cv-tree", "The Great Tree", TREE.x, TREE.z, shoreStart, -Math.PI * 0.75], ["cv-keep", "The Old Keep", KEEP.x, KEEP.z, at(KEEP.x, -30, 0.1), Math.PI]].map(([id, name, x, z, pos, yaw]) => ({ id, name, x, z, spawn: { pos, yaw } }));
  function drawMap() {
    const c = el("canvas", { id: "mapCanvas", width: 600, height: 520 }), x = c.getContext("2d"), S = 3.5, X = (v) => 300 + v * S, Z = (v) => 262 + v * S, D = state.p.progress.discovered; x.fillStyle = "#6a5a94"; x.fillRect(0, 0, 600, 520); x.fillStyle = "#8cc06a"; x.beginPath(); x.arc(X(0), Z(0), EDGE * S, 0, 7); x.fill();
    x.strokeStyle = "#4fa8d0"; x.lineWidth = 9 * S * 0.9; x.beginPath(); for (let z = -28; z <= 64; z += 4) x[z === -28 ? "moveTo" : "lineTo"](X(riverX(z)), Z(z)); x.stroke(); x.fillStyle = "#4fa8d0"; x.beginPath(); x.arc(X(TREE.x), Z(TREE.z), 18 * S, 0, 7); x.fill(); x.fillStyle = "#5f9a4a"; x.beginPath(); x.arc(X(TREE.x), Z(TREE.z), 8.8 * S, 0, 7); x.fill();
    x.strokeStyle = "#ead6a8"; x.lineWidth = 3 * S; x.lineCap = "round"; for (const [a, b] of PATHS.concat([[[-14, 15], [-29, 15]], [[-25, -29], [-35, -39]]])) { x.beginPath(); x.moveTo(X(a[0]), Z(a[1])); x.lineTo(X(b[0]), Z(b[1])); x.stroke(); } x.fillStyle = "#cfc6d8"; for (const [sx, sz, r] of SITES) { x.beginPath(); x.arc(X(sx), Z(sz), r * S * 0.8, 0, 7); x.fill(); }
    x.font = "bold 15px Nunito, sans-serif"; x.textAlign = "center"; x.lineWidth = 4; for (const p of places) { x.strokeStyle = "rgba(13,22,48,.9)"; x.fillStyle = "#fff4dc"; x.strokeText(p.name, X(p.x), Z(p.z)); x.fillText(p.name, X(p.x), Z(p.z)); } x.fillStyle = "#ffb93a"; for (const m of targets) { x.beginPath(); x.arc(X(m.x), Z(m.z), 6, 0, 7); x.fill(); }
    const pp = ctx.controller.pos; x.save(); x.translate(X(pp.x), Z(pp.z)); x.rotate(-ctx.controller.yaw + Math.PI); x.fillStyle = "#ff5a4a"; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(0, 4); x.lineTo(-8, 8); x.closePath(); x.fill(); x.stroke(); x.restore();
    ctx.pauseFor(true); ctx.ui.openPanel("Crownvale map", el("div", {}, c, el("p", { class: "fine" }, "Red arrow = you. Gold dots = your goals."), el("h3", {}, "Fast travel (places you've discovered)"), el("div", { class: "row" }, ...places.filter((p) => D.includes(p.id)).map((p) => el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor(false); ctx.audio.play("whoosh"); ctx.flash(); ctx.controller.teleport(p.spawn.pos, p.spawn.yaw); ctx.snapCamera(); } }, "→ " + p.name)))), { onClose: () => ctx.pauseFor(false) });
  }
  const birds = glimmerwings(root, mat, Q.foliage < 0.6 ? 4 : 8); scatter.build(); showPlaced();

  const _p = new V(); let markT = 0;
  return {
    id: "crownvale", music: "crownvale", ambience: "creek", places,
    atmosphere: { top: 0x4a72d8, horizon: 0xffe0cc, bottom: 0xb8a8d0, sunColor: 0xffe6bc, sunDir: [0.55, 0.5, 0.6], sunIntensity: 2.7, skyLight: 0xd8dcff, groundLight: 0x7a8a5a, hemi: 1.05, fog: 0xe2cfe4, fogNear: 75, fogFar: 330, exposure: 1.0, bloom: 0.1, bloomThreshold: 1.35, saturation: 1.08, contrast: 1.04, clouds: 0.8, cloudShade: 0xd0b8dc, envIntensity: 0.6 },
    enter() { ctx.controller.teleport(start, Math.PI); ctx.controller.setCheckpoint(start, Math.PI); ctx.hudAction("📜 Quest log", questLog); refresh(); if (!q.started) ctx.ui.banner("Crownvale", "Find Captain Elowen in the village", 2600); },
    update(dt) {
      const C = ctx.controller, p = C.pos, t = ctx.time;
      for (const n of Object.values(npcs)) n.update(dt, p);
      if (p.y < -2.3) { ctx.audio.play("splash"); const lake = Math.hypot(p.x - TREE.x, p.z - TREE.z) < 24; C.teleport(lake ? shoreStart : start, lake ? -Math.PI * 0.75 : Math.PI); ctx.snapCamera(); ctx.ui.toast("🌊", "Splash!", "Back on dry land."); }
      for (const s of steps) if (s.move) { const y = s.base.y + Math.sin(t * 1.1 + s.i) * 0.55, dy = y - s.c.pos.y; s.c.delta.set(0, dy, 0); s.c.vel.set(0, dy / dt, 0); _p.copy(s.c.pos).setY(y); s.c.setTransform(_p); }
      if (!rested && Math.hypot(p.x - restStep.base.x, p.z - restStep.base.z) < 1.7 && Math.abs(p.y - restStep.base.y - 0.28) < 0.5) { rested = true; ctx.audio.play("checkpoint"); ctx.ui.toast("🍃", "Rest branch", "If you fall, step on the green leaf at the bottom to come back here."); }
      // Mossback strolls off the bridge to the shore
      if (M.state === "walk") { const onto = Math.hypot(M.p.x + 25, M.p.z + 29) > 0.5 && !M.off, tx = onto ? -25 : mossHome.x, tz = onto ? -29 : mossHome.z; if (!onto) M.off = true; const dx = tx - M.p.x, dz = tz - M.p.z, d = Math.hypot(dx, dz); if (d < 0.3 && M.off) { M.state = "settle"; } else { let dy = Math.atan2(dx, dz) - M.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); M.yaw += dy * Math.min(1, dt * 2.5); M.p.x += dx / d * 1.5 * dt; M.p.z += dz / d * 1.5 * dt; const lb = Math.hypot(M.p.x - LB.x, M.p.z - LB.z); M.p.y = lb < 6.7 ? LB.y : ground(M.p.x, M.p.z); } M.walk = Math.min(1, M.walk + dt * 2); mossPos.copy(M.p); }
      if (M.state === "settle") { M.walk = Math.max(0, M.walk - dt * 2); if (Math.hypot(p.x - M.p.x, p.z - M.p.z) > 2.6) { M.state = "home"; mossC.pos.copy(M.p); mossC.delta.set(0, 0, 0); mossC.updateAABB(); phys.add(mossC); } }
      // Grumbles walk their rounds and bump you away if you get in front of them (no damage, ever)
      bumpT = Math.max(0, bumpT - dt); for (const g of grumbles) { if (g.stun > 0) { g.stun -= dt; } else g.a += g.s * dt; g.p.set(g.x + Math.cos(g.a) * g.r, 0, g.z + Math.sin(g.a) * g.r); g.p.y = ground(g.p.x, g.p.z); const dx = p.x - g.p.x, dz = p.z - g.p.z, d = Math.hypot(dx, dz); if (!bumpT && d < 1.25 && Math.abs(p.y - g.p.y) < 1.4 && !C.frozen) { bumpT = 1.6; g.stun = 1.4; C.vel.set(dx / (d || 1) * 8, 5.5, dz / (d || 1) * 8); C.grounded = false; C.ground = null; C.carryX = C.vel.x * 0.6; C.carryZ = C.vel.z * 0.6; ctx.audio.play("bounce", { pitch: 0.6 }); ctx.ui.say("Grumble", ["Hrmph! Mind my moss!", "Guard. Duty. Shoo!", "Grumble grumble grumble."][g.i], 2200); } }
      if (doorShut && q.open) { doorShut = false; phys.remove(doorC); }
      for (const pl of places) if (!state.p.progress.discovered.includes(pl.id) && Math.hypot(p.x - pl.x, p.z - pl.z) < 17) { state.p.progress.discovered.push(pl.id); ctx.ui.toast("🗺", pl.name, "Discovered — fast travel on the map"); ctx.save(); }
      markT += dt; if (markT > 0.25) { markT = 0; markers.show(targets); }
    },
    frame(dt, t) {
      for (const f of anims) f(t); birds(t); markers.frame(t); for (const n of Object.values(npcs)) n.frame(dt);
      for (const m of mirrors) { const w = m.turn(); m.g.rotation.y += (w - m.g.rotation.y) * Math.min(1, dt * 9); } for (const w of wheels) w.g.rotation.z += (w.spin - w.g.rotation.z) * Math.min(1, dt * 5);
      for (const s of steps) if (s.move) s.g.position.y = s.c.pos.y + 0.28;
      moss.root.position.copy(M.p); moss.root.rotation.y = M.yaw; moss.pose(t, M.walk, M.state === "asleep");
      for (const g of grumbles) { g.g.position.copy(g.p); g.g.position.y += g.stun > 0 ? 0 : Math.abs(Math.sin(t * 5 + g.i)) * 0.14; g.g.rotation.y = g.stun > 0 ? g.g.rotation.y : -g.a + (g.s > 0 ? 0 : Math.PI); g.g.rotation.z = Math.sin(t * 5 + g.i) * 0.06; }
      const open = q.open ? 1 : 0; doorK += Math.sign(open - doorK) * Math.min(Math.abs(open - doorK), dt * 0.45); door.position.y = KY - doorK * 6.3; const tk = q.done ? 1 : 0; if (chestK !== tk) { chestK = Math.min(1, chestK + dt * 1.4); crownChest.set(chestK); } if (crown.visible) { crown.rotation.y = t * 0.8; crown.position.y = KY + 3.1 + Math.sin(t * 1.6) * 0.12; }
      for (const c of Object.values(chests)) if (c.open && c.k < 1) { c.k = Math.min(1, c.k + dt * 2); c.c.set(c.k); }
      for (const g of [...Object.values(field), ...Object.values(gemM)]) if (g.visible) g.rotation.y = t * 1.2;
    },
    mapPanel: drawMap,
    exit() { ctx.ui.objective(""); ctx.hudAction(null); }, dispose() { for (const n of Object.values(npcs)) n.dispose(); for (const m of own) m.dispose && m.dispose(); },
    _debug: { q, sun, water, wheels, steps, M, chests, npcs, talkTo, BUSH, GEM_AT, PED, riddles, placed, cell, LB, KEEP, KY, restStep, topStep, leafPad, goals, grumbles, places, get targets() { return targets; }, get rested() { return rested; } },
  };
}
