// Roblux — 3D models for home decor. Each builder returns a Group whose origin is the centre of the item's
// footprint on the floor, facing +Z. Built from beveled shapes and painted textures like the rest of the game.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";

const V = THREE.Vector3;
const S = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.7 }, o));
const shared = {};
const m = (key, make) => shared[key] || (shared[key] = make());
const MAT = {
  wood: () => K.mat("wood"), woodDark: () => K.mat("woodDark"), gold: () => K.mat("gold"), iron: () => K.mat("iron"),
  linen: () => m("linen", () => S(0xf4efe4, { roughness: 0.9 })), quilt: () => m("quilt", () => S(0x3f7fd0, { roughness: 0.85 })), pillow: () => m("pillow", () => S(0xfff8ee, { roughness: 0.9 })),
  teal: () => m("teal", () => S(0x1fb3b0, { roughness: 0.8 })), orange: () => m("orange", () => S(0xff8a3a, { roughness: 0.8 })), cream: () => m("cream", () => S(0xf4ead8, { roughness: 0.8 })),
  navy: () => m("navy", () => S(0x24356e, { roughness: 0.8 })), pot: () => m("pot", () => S(0xc9734a, { roughness: 0.7 })), soil: () => K.mat("soil"),
  glass: () => m("glass", () => S(0xbfeaff, { transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1 })), water: () => m("aq", () => S(0x3fb7d8, { transparent: true, opacity: 0.55, roughness: 0.1, emissive: 0x0a4a6a, emissiveIntensity: 0.6 })),
  glow: () => m("glow", () => S(0xfff0c8, { emissive: 0xffc46a, emissiveIntensity: 2.2 })), crystal: () => K.mat("crystal"), black: () => m("black", () => S(0x1a1c24, { roughness: 0.35 })), white: () => m("white", () => S(0xf8f8f4, { roughness: 0.35 })),
  book: (i) => m("book" + i, () => S([0xb8323f, 0x2f6fe0, 0x2fa86a, 0xf2b632, 0x8a5ad8, 0x1fb3b0][i % 6], { roughness: 0.8 })),
};
function mesh(g, geo, mat, x = 0, y = 0, z = 0, ry = 0, cast = true) { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
const box = (w, h, d, r = 0.04) => K.roundBox(w, h, d, r, 1, 1);
let rugTex = {};
function rugTexture(kind) {
  if (rugTex[kind]) return rugTex[kind];
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  if (kind === "round") { const cols = ["#ff8a3a", "#f4ead8", "#1fb3b0", "#f4ead8", "#24356e"]; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.beginPath(); x.arc(128, 128, 128 - i * 24, 0, 7); x.fill(); } x.fillStyle = "#ffd27a"; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 10 : 22; x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } x.fill(); }
  else { const cols = ["#b8323f", "#f4ead8", "#24356e", "#f4ead8", "#f2b632", "#f4ead8"]; for (let i = 0; i < 12; i++) { x.fillStyle = cols[i % 6]; x.fillRect(0, i * 256 / 12, 256, 256 / 12); } x.strokeStyle = "#5a2a22"; x.lineWidth = 8; x.strokeRect(4, 4, 248, 248); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; rugTex[kind] = t; return t;
}

const BUILD = {
  bed(g) {
    mesh(g, box(1.9, 0.32, 2.9, 0.06), MAT.wood(), 0, 0.26, 0);
    for (const [z, h] of [[-1.42, 1.05], [1.42, 0.62]]) mesh(g, box(2.0, h, 0.14, 0.05), MAT.woodDark(), 0, h / 2, z);
    for (const x of [-0.92, 0.92]) for (const z of [-1.4, 1.4]) mesh(g, new THREE.CylinderGeometry(0.07, 0.07, 0.15, 8), MAT.woodDark(), x, 0.07, z);
    mesh(g, box(1.8, 0.24, 2.75, 0.1), MAT.linen(), 0, 0.54, 0.02);
    mesh(g, box(1.86, 0.1, 1.7, 0.05), MAT.quilt(), 0, 0.67, 0.55);
    mesh(g, box(1.88, 0.3, 0.1, 0.04), MAT.quilt(), 0, 0.53, 1.4);
    for (const x of [-0.45, 0.45]) mesh(g, K.blob(0.3, 1, 0.08, 3, 0.4).scale(1.3, 1, 0.8), MAT.pillow(), x, 0.74, -1.05);
  },
  table(g) { mesh(g, box(1.9, 0.08, 1.4, 0.03), MAT.wood(), 0, 0.76, 0); for (const x of [-0.82, 0.82]) for (const z of [-0.58, 0.58]) mesh(g, K.lathe([[0.001, 0], [0.06, 0], [0.045, 0.4], [0.07, 0.6], [0.05, 0.72], [0.001, 0.72]], 8), MAT.woodDark(), x, 0, z); const vase = mesh(g, K.lathe([[0.001, 0], [0.08, 0], [0.11, 0.1], [0.05, 0.22], [0.07, 0.26], [0.001, 0.26]], 14), MAT.teal(), 0.3, 0.8, 0.1); void vase; for (let i = 0; i < 3; i++) mesh(g, new THREE.IcosahedronGeometry(0.05, 1), MAT.orange(), 0.3 + (i - 1) * 0.05, 1.1 + (i % 2) * 0.04, 0.1); },
  chair(g) { mesh(g, box(0.82, 0.07, 0.82, 0.03), MAT.wood(), 0, 0.46, 0); for (const x of [-0.34, 0.34]) for (const z of [-0.34, 0.34]) mesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.46, 6), MAT.woodDark(), x, 0.23, z); mesh(g, box(0.82, 0.5, 0.07, 0.03), MAT.wood(), 0, 0.76, -0.38); mesh(g, box(0.72, 0.08, 0.7, 0.04), MAT.teal(), 0, 0.53, 0.02); },
  shelf(g) { mesh(g, box(1.9, 1.95, 0.08, 0.02), MAT.woodDark(), 0, 0.98, -0.2); for (const x of [-0.92, 0.92]) mesh(g, box(0.07, 1.95, 0.45, 0.02), MAT.wood(), x, 0.98, 0); for (const y of [0.08, 0.55, 1.02, 1.5, 1.92]) mesh(g, box(1.85, 0.05, 0.44, 0.015), MAT.wood(), 0, y, 0); for (let row = 0; row < 3; row++) { let x = -0.85; let i = row * 5; while (x < 0.7) { const w = 0.07 + ((i * 37) % 5) * 0.012, h = 0.28 + ((i * 13) % 4) * 0.04; mesh(g, box(w, h, 0.28, 0.01), MAT.book(i), x + w / 2, 0.1 + row * 0.47 + h / 2, 0.02, 0, false); x += w + 0.01; i++; } } mesh(g, K.lathe([[0.001, 0], [0.1, 0], [0.13, 0.2], [0.001, 0.22]], 12), MAT.gold(), 0.6, 1.53, 0); },
  lamp(g) { mesh(g, K.lathe([[0.001, 0], [0.2, 0], [0.18, 0.05], [0.03, 0.08], [0.025, 1.4], [0.001, 1.4]], 12), MAT.iron(), 0, 0, 0); mesh(g, new THREE.CylinderGeometry(0.16, 0.28, 0.32, 16, 1, true), MAT.cream(), 0, 1.5, 0); mesh(g, new THREE.SphereGeometry(0.08, 10, 8), MAT.glow(), 0, 1.42, 0, 0, false); },
  "rug-round"(g) { const r = new THREE.Mesh(new THREE.CircleGeometry(1.22, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rugTexture("round"), roughness: 1 })); r.position.y = 0.012; r.receiveShadow = true; g.add(r); },
  "rug-stripe"(g) { const r = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.9).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: rugTexture("stripe"), roughness: 1 })); r.position.y = 0.012; r.receiveShadow = true; g.add(r); },
  plant(g) { mesh(g, K.lathe([[0.001, 0], [0.22, 0], [0.3, 0.42], [0.33, 0.46], [0.001, 0.44]], 18), MAT.pot(), 0, 0, 0); mesh(g, new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), MAT.soil(), 0, 0.43, 0, 0, false); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2 + (i % 2) * 0.2, len = 0.32 + (i % 3) * 0.08, leaf = K.blob(0.1, 1, 0.08, i, 1).scale(0.55, len / 0.1 * 0.5, 0.22).translate(0, len * 0.45, 0); K.paintGeo(leaf, 0x7fce5a, 0x2f7a35, 0, len); const l = mesh(g, leaf, K.mat("foliageStill"), Math.cos(a) * 0.07, 0.44, Math.sin(a) * 0.07); l.rotation.order = "YXZ"; l.rotation.set(0.45 + (i % 3) * 0.2, Math.PI / 2 - a, 0); } },
  beanbag(g) { mesh(g, K.blob(0.48, 2, 0.08, 5, 0.62), MAT.orange(), 0, 0.3, 0); mesh(g, K.blob(0.3, 1, 0.1, 6, 0.6), MAT.orange(), 0, 0.5, -0.22); },
  globe(g) { mesh(g, K.lathe([[0.001, 0], [0.3, 0], [0.26, 0.06], [0.05, 0.12], [0.04, 0.7], [0.001, 0.7]], 14), MAT.woodDark(), 0, 0, 0); const ring = mesh(g, new THREE.TorusGeometry(0.34, 0.02, 6, 32), MAT.gold(), 0, 0.98, 0); ring.rotation.z = 0.4; const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"); x.fillStyle = "#3f86d0"; x.fillRect(0, 0, 128, 64); x.fillStyle = "#7cc24a"; for (let i = 0; i < 9; i++) { x.beginPath(); x.ellipse((i * 41) % 128, 14 + (i * 23) % 40, 10 + (i % 3) * 6, 6 + (i % 2) * 5, i, 0, 7); x.fill(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; mesh(g, new THREE.SphereGeometry(0.3, 24, 16), m("globeMat", () => S(0xffffff, { map: t, roughness: 0.5 })), 0, 0.98, 0); },
  armchair(g) { mesh(g, box(0.9, 0.36, 0.86, 0.12), MAT.navy(), 0, 0.3, 0.02); mesh(g, box(0.9, 0.62, 0.2, 0.1), MAT.navy(), 0, 0.68, -0.34); for (const x of [-0.4, 0.4]) mesh(g, box(0.16, 0.34, 0.8, 0.07), MAT.navy(), x, 0.6, 0.02); mesh(g, box(0.62, 0.12, 0.62, 0.06), MAT.cream(), 0, 0.53, 0.06); for (const x of [-0.36, 0.36]) for (const z of [-0.34, 0.36]) mesh(g, new THREE.CylinderGeometry(0.03, 0.02, 0.12, 6), MAT.woodDark(), x, 0.06, z); },
  desk(g) { mesh(g, box(1.9, 0.07, 0.9, 0.03), MAT.wood(), 0, 0.76, 0); mesh(g, box(0.5, 0.72, 0.85, 0.03), MAT.woodDark(), 0.68, 0.36, 0); for (const z of [-0.38, 0.38]) mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.72, 6), MAT.iron(), -0.88, 0.36, z); for (let i = 0; i < 3; i++) mesh(g, box(0.44, 0.04, 0.02, 0.01), MAT.gold(), 0.68, 0.18 + i * 0.22, 0.43, 0, false); mesh(g, box(0.5, 0.04, 0.34, 0.01), MAT.cream(), -0.3, 0.81, 0.05); mesh(g, K.lathe([[0.001, 0], [0.09, 0], [0.02, 0.05], [0.02, 0.35], [0.001, 0.35]], 10), MAT.iron(), -0.7, 0.79, -0.25); mesh(g, new THREE.ConeGeometry(0.1, 0.12, 12, 1, true), MAT.orange(), -0.62, 1.12, -0.22); },
  sofa(g) { mesh(g, box(2.8, 0.36, 0.9, 0.12), MAT.teal(), 0, 0.3, 0.02); mesh(g, box(2.8, 0.6, 0.22, 0.1), MAT.teal(), 0, 0.66, -0.34); for (const x of [-1.32, 1.32]) mesh(g, box(0.2, 0.42, 0.86, 0.08), MAT.teal(), x, 0.56, 0.02); for (const x of [-0.62, 0.62]) mesh(g, box(1.16, 0.13, 0.66, 0.06), MAT.cream(), x, 0.54, 0.06); for (const x of [-0.9, 0.9]) mesh(g, K.blob(0.2, 1, 0.08, 9, 0.6).scale(1, 1, 0.5), MAT.orange(), x, 0.82, -0.18); },
  "crystal-lamp"(g) { mesh(g, K.lathe([[0.001, 0], [0.32, 0], [0.28, 0.12], [0.12, 0.2], [0.1, 0.5], [0.2, 0.6], [0.001, 0.62]], 16), MAT.gold(), 0, 0, 0); const c = K.crystalCluster(0.32, 4); c.position.y = 0.58; g.add(c); g.userData.light = { y: 1.1, color: 0x8fb4ff }; },
  telescope(g) { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const leg = mesh(g, new THREE.CylinderGeometry(0.025, 0.03, 1.2, 6), MAT.woodDark(), Math.cos(a) * 0.25, 0.58, Math.sin(a) * 0.25); leg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); } const tube = mesh(g, new THREE.CylinderGeometry(0.09, 0.13, 1.05, 16), MAT.gold(), 0, 1.3, 0.05); tube.rotation.x = -0.9; mesh(g, new THREE.CircleGeometry(0.085, 16), MAT.glass(), 0, 1.62, 0.5, 0, false).rotation.x = -0.9 + Math.PI / 2; },
  aquarium(g) { mesh(g, box(1.9, 0.62, 0.9, 0.03), MAT.woodDark(), 0, 0.31, 0); mesh(g, box(1.84, 0.62, 0.84, 0.02), MAT.water(), 0, 0.94, 0, 0, false); mesh(g, box(1.9, 0.64, 0.9, 0.02), MAT.glass(), 0, 0.94, 0, 0, false); mesh(g, box(1.92, 0.06, 0.92, 0.02), MAT.woodDark(), 0, 1.28, 0); mesh(g, box(1.7, 0.08, 0.7, 0.03), K.mat("sand"), 0, 0.67, 0, 0, false); const fish = new THREE.Group(); g.add(fish); for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(K.blob(0.07, 1, 0.05, i, 0.6).scale(1.6, 1, 0.5), m("fish" + i, () => S([0xff8a3a, 0xffd25a, 0x37d6c6, 0xff6fa8][i], { emissive: [0xff8a3a, 0xffd25a, 0x37d6c6, 0xff6fa8][i], emissiveIntensity: 0.3 }))); f.position.set(-0.6 + i * 0.4, 0.85 + (i % 2) * 0.2, -0.1 + (i % 3) * 0.12); fish.add(f); } g.userData.tick = (t) => fish.children.forEach((f, i) => { f.position.x = Math.sin(t * 0.6 + i * 1.7) * 0.7; f.rotation.y = Math.cos(t * 0.6 + i * 1.7) > 0 ? 0 : Math.PI; }); for (let i = 0; i < 3; i++) { const w = K.blob(0.05, 0, 0.1, i, 4).scale(1, 1, 1); K.paintGeo(w, 0x3f9a4a, 0x2f6a2a, 0, 0.3); mesh(g, w, K.mat("foliage"), -0.6 + i * 0.6, 0.85, 0.2, 0, false); } },
  "ship-bottle"(g) {
    mesh(g, K.lathe([[0.001, 0], [0.3, 0], [0.26, 0.08], [0.08, 0.14], [0.07, 0.66], [0.001, 0.66]], 14), MAT.woodDark(), 0, 0, 0);
    const b = new THREE.Group(); b.position.y = 0.86; b.rotation.z = Math.PI / 2; g.add(b);
    mesh(b, K.lathe([[0.001, -0.36], [0.17, -0.34], [0.19, -0.2], [0.19, 0.2], [0.12, 0.3], [0.06, 0.34], [0.06, 0.44], [0.001, 0.44]], 18), MAT.glass(), 0, 0, 0, 0, false);
    mesh(b, new THREE.CylinderGeometry(0.065, 0.06, 0.06, 10), MAT.wood(), 0, 0.46, 0);
    const ship = new THREE.Group(); ship.rotation.z = -Math.PI / 2; ship.position.set(0.0, 0, 0); b.add(ship);
    mesh(ship, box(0.08, 0.05, 0.4, 0.02), MAT.woodDark(), 0, -0.1, 0); mesh(ship, new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), MAT.woodDark(), 0, 0.01, 0);
    mesh(ship, new THREE.PlaneGeometry(0.16, 0.14), m("sail", () => S(0xfff8ee, { side: THREE.DoubleSide, roughness: 0.9 })), 0, 0.03, 0.02, Math.PI / 2, false);
  },
  "shell-lamp"(g) {
    mesh(g, K.lathe([[0.001, 0], [0.26, 0], [0.24, 0.06], [0.06, 0.12], [0.05, 0.85], [0.001, 0.85]], 14), MAT.wood(), 0, 0, 0);
    const shell = new THREE.SphereGeometry(0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55); shell.scale(1, 0.85, 0.9);
    const pos = shell.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), a = Math.atan2(x, z); const r = 1 + Math.abs(Math.sin(a * 6)) * 0.07; pos.setXYZ(i, x * r, pos.getY(i), z * r); } shell.computeVertexNormals();
    mesh(g, shell, m("shellpink", () => S(0xffd2c4, { emissive: 0xff9a7a, emissiveIntensity: 0.35, roughness: 0.6, side: THREE.DoubleSide })), 0, 0.88, 0);
    mesh(g, new THREE.SphereGeometry(0.12, 12, 8), MAT.glow(), 0, 1.0, 0, 0, false);
  },
  surfboard(g) {
    for (const x of [-0.85, 0.85]) mesh(g, box(0.08, 1.9, 0.3, 0.03), MAT.woodDark(), x, 0.95, -0.05);
    for (const y of [0.5, 1.4]) mesh(g, box(1.8, 0.06, 0.32, 0.02), MAT.wood(), 0, y, -0.05);
    const board = (col, x, h) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.24, 0.15, 0.22, h * 0.55); s.quadraticCurveTo(0.16, h * 0.92, 0, h); s.quadraticCurveTo(-0.16, h * 0.92, -0.22, h * 0.55); s.quadraticCurveTo(-0.24, 0.15, 0, 0); const gg = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2, curveSegments: 10 }); const o = mesh(g, gg, m("surf" + col, () => S(col, { roughness: 0.35 })), x, 0.12, 0.08); o.rotation.x = -0.12; mesh(g, box(0.05, h * 0.8, 0.012, 0.005), MAT.white(), x, 0.12 + h * 0.45, 0.14).rotation.x = -0.12; };
    board(0x1fb3b0, -0.45, 1.75); board(0xff8a3a, 0.45, 1.6);
  },
  hammock(g) {
    for (const x of [-1.35, 1.35]) { mesh(g, new THREE.CylinderGeometry(0.06, 0.07, 1.3, 8), MAT.woodDark(), x, 0.65, 0); mesh(g, box(0.5, 0.06, 0.6, 0.03), MAT.woodDark(), x, 0.03, 0); }
    const sag = new THREE.PlaneGeometry(2.4, 0.8, 16, 4); const p = sag.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x, 0.95 - Math.cos(x / 1.2 * Math.PI / 2) * 0.42, y); } sag.computeVertexNormals();
    mesh(g, sag, m("hammock", () => S(0xf2b632, { side: THREE.DoubleSide, roughness: 0.9, map: null })), 0, 0, 0, 0, true);
    const stripes = sag.clone(); stripes.scale(1, 1, 0.3); mesh(g, stripes, MAT.teal(), 0, 0.005, 0, 0, false);
    mesh(g, K.blob(0.18, 1, 0.08, 9, 0.5).scale(1.4, 1, 0.9), MAT.pillow(), -0.8, 0.7, 0);
  },
  piano(g) { mesh(g, box(1.9, 1.25, 0.6, 0.04), MAT.black(), 0, 0.63, -0.15); mesh(g, box(1.8, 0.1, 0.4, 0.02), MAT.black(), 0, 0.74, 0.3); mesh(g, box(1.7, 0.04, 0.22, 0.01), MAT.white(), 0, 0.8, 0.35); for (let i = 0; i < 24; i++) if (i % 7 !== 2 && i % 7 !== 6) mesh(g, box(0.035, 0.03, 0.12, 0.005), MAT.black(), -0.8 + i * 0.07 + 0.035, 0.83, 0.3, 0, false); for (const x of [-0.85, 0.85]) mesh(g, box(0.1, 0.7, 0.1, 0.02), MAT.black(), x, 0.35, 0.35); mesh(g, box(0.5, 0.36, 0.02, 0.01), MAT.cream(), 0, 1.05, 0.16, 0, false); for (const x of [-0.7, 0.7]) mesh(g, new THREE.CylinderGeometry(0.03, 0.04, 0.12, 8), MAT.gold(), x, 1.32, 0); },
};
export function buildDecor(id) { const g = new THREE.Group(); g.name = "decor-" + id; (BUILD[id] || BUILD.table)(g); return g; }
// Tint a built item as a placement preview (green = ok, red = blocked)
export function ghostify(g) { const mats = []; g.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.6; o.material.depthWrite = false; o.castShadow = false; mats.push(o.material); } }); g.userData.ghostMats = mats; return g; }
export function tintGhost(g, ok) { for (const mm of g.userData.ghostMats || []) { mm.emissive = mm.emissive || new THREE.Color(); mm.emissive.set(ok ? 0x1f8f5a : 0xb8323f); mm.emissiveIntensity = 0.9; } }
export function disposeGhost(g) { for (const mm of g.userData.ghostMats || []) mm.dispose(); }
void V;
