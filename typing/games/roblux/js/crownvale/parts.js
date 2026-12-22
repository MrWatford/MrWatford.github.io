// Roblux — Crownvale models: the Mossback (a gentle giant), Grumbles (grumpy little stone guards that only bump you
// away), treasure chests, gems and glimmerwings. All built from simple shapes in the game's own style.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";

const V = THREE.Vector3;
// `mat(color, extra)` comes from the world so it can dispose everything on exit.
const maker = (g) => (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };

export function buildMossback(mat) {
  const g = new THREE.Group(); g.userData.anim = true; const M = maker(g), skin = mat(0x8fae7c, { roughness: 0.85 }), pale = mat(0xd8d6b0, { roughness: 0.85 }), dark = mat(0x2b2f2a, { roughness: 0.4 }), blush = mat(0xe8a08c, { roughness: 0.9 });
  const body = new THREE.Group(); g.add(body); const B = maker(body);
  B(K.blob(1.55, 3, 0.04, 3, 0.72), skin, 0, 1.15, 0); B(K.blob(1.2, 2, 0.04, 5, 0.6), pale, 0, 0.82, 0.42);
  // the mossy shell: a hill with rocks, flowers and a sapling
  { const shell = K.blob(1.62, 3, 0.1, 9, 0.62); K.paintGeo(shell, 0x7cc25a, 0x3f7a3a, -0.6, 0.8); B(shell, K.mat("foliageStill"), 0, 1.75, -0.35); }
  for (const p of K.flowerParts(0xffd25a, 21)) for (const [x, y, z] of [[-0.7, 2.45, -0.1], [0.75, 2.4, -0.7], [0.2, 2.65, -1.0]]) { const f = B(p.geo, p.mat, x, y, z); f.scale.setScalar(1.3); }
  for (const p of K.treeParts("blossom", 3)) { const t = B(p.geo, p.mat, -0.15, 2.55, -0.45); t.scale.setScalar(0.26); }
  const head = new THREE.Group(); head.position.set(0, 1.15, 1.5); body.add(head); const H = maker(head);
  H(K.blob(0.78, 3, 0.03, 7, 0.86), skin, 0, 0, 0.1); H(K.blob(0.46, 2, 0.02, 8, 0.7), pale, 0, -0.18, 0.62);
  for (const s of [-1, 1]) { H(new THREE.SphereGeometry(0.05, 8, 6), dark, s * 0.13, -0.05, 1.03); H(new THREE.SphereGeometry(0.13, 10, 8).scale(1, 0.7, 0.5), blush, s * 0.52, -0.12, 0.55); H(K.blob(0.2, 1, 0.05, 12, 0.6).scale(0.7, 1.3, 1), skin, s * 0.62, 0.42, -0.15); }
  const eyes = [-1, 1].map((s) => { const open = H(new THREE.SphereGeometry(0.12, 12, 10), dark, s * 0.34, 0.2, 0.72), shut = H(new THREE.TorusGeometry(0.15, 0.032, 6, 14, Math.PI).rotateZ(Math.PI), dark, s * 0.34, 0.27, 0.87); shut.rotation.y = s * 0.3; return { open, shut }; });
  const legs = [[-0.95, 0.85], [0.95, 0.85], [-0.95, -0.85], [0.95, -0.85]].map(([x, z]) => M(new THREE.CylinderGeometry(0.4, 0.48, 0.85, 12), skin, x, 0.42, z));
  const awake = (on) => eyes.forEach((e) => { e.open.visible = on; e.shut.visible = !on; }); awake(false);
  // pose: t = time, walk 0..1, asleep
  const pose = (t, walk, asleep) => { body.position.y = (asleep ? -0.28 : 0) + Math.sin(t * (asleep ? 1.3 : 2)) * 0.05; body.rotation.z = Math.sin(t * 4) * 0.05 * walk; head.rotation.x = asleep ? 0.28 : Math.sin(t * 1.4) * 0.05; legs.forEach((l, i) => { l.position.y = (asleep ? 0.2 : 0.42) + Math.max(0, Math.sin(t * 5 + (i % 3 ? Math.PI : 0))) * 0.2 * walk; }); };
  return { root: g, awake, pose };
}

export function buildGrumble(mat) {
  const g = new THREE.Group(); g.userData.anim = true; const M = maker(g), stone = mat(0x9a94a4, { roughness: 0.9 }), dark = mat(0x4a4656, { roughness: 0.9 }), eye = mat(0xffc04a, { emissive: 0xffa020, emissiveIntensity: 1.6 });
  M(K.roundBox(1.0, 1.0, 0.85, 0.22, 3, 1), stone, 0, 0.85, 0); M(K.roundBox(1.08, 0.22, 0.4, 0.08, 2, 1), dark, 0, 1.12, 0.36);
  { const cap = K.blob(0.6, 2, 0.12, 4, 0.4); K.paintGeo(cap, 0x86c45e, 0x44803a, -0.2, 0.25); M(cap, K.mat("foliageStill"), 0, 1.36, -0.05); }
  for (const s of [-1, 1]) { M(new THREE.SphereGeometry(0.1, 10, 8), eye, s * 0.24, 0.94, 0.45); M(K.roundBox(0.3, 0.55, 0.36, 0.1, 2, 1), dark, s * 0.66, 0.72, 0.05); M(K.roundBox(0.34, 0.4, 0.42, 0.1, 2, 1), dark, s * 0.27, 0.2, 0.02); }
  return g;
}

export function buildChest(mat, big = false) {
  const g = new THREE.Group(), M = maker(g), k = big ? 1.7 : 1, gold = K.mat("gold"), wood = K.mat("wood");
  M(K.roundBox(1.1 * k, 0.55 * k, 0.75 * k, 0.05, 2, 1), wood, 0, 0.28 * k, 0); for (const x of [-0.42, 0, 0.42]) M(K.roundBox(0.09 * k, 0.6 * k, 0.8 * k, 0.02, 1, 1), gold, x * k, 0.28 * k, 0);
  const lid = new THREE.Group(); lid.userData.anim = true; lid.position.set(0, 0.55 * k, -0.37 * k); g.add(lid); const L = maker(lid);
  const half = new THREE.CylinderGeometry(0.375 * k, 0.375 * k, 1.1 * k, 18, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(0); half.rotateX(-Math.PI / 2); L(half, wood, 0, 0, 0.375 * k); L(K.roundBox(0.2 * k, 0.24 * k, 0.08 * k, 0.02, 1, 1), gold, 0, 0, 0.76 * k);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.95 * k, 0.6 * k).rotateX(-Math.PI / 2), mat(0xffe08a, { emissive: 0xffc23a, emissiveIntensity: 2 })); glow.position.y = 0.53 * k; glow.userData.anim = true; glow.visible = false; g.add(glow);
  return { root: g, set: (open) => { lid.rotation.x = -1.9 * open; glow.visible = open > 0.05; } };
}

export function buildGem(mat, color) {
  const g = new THREE.Group(); g.userData.anim = true; const m = mat(color, { emissive: color, emissiveIntensity: 0.9, roughness: 0.12, metalness: 0.1, flatShading: true });
  const o = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), m); o.scale.set(0.85, 1.25, 0.85); o.castShadow = true; g.add(o); const r = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 6, 20).rotateX(Math.PI / 2), K.mat("gold")); g.add(r); return g;
}

// Small glowing birds that circle over the valley (decoration only).
export function glimmerwings(root, mat, n) {
  const list = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.userData.anim = true; const m = mat([0xffe08a, 0x9fe8ff, 0xffb0d8][i % 3], { emissive: [0xffc23a, 0x3ac0ff, 0xff6ab0][i % 3], emissiveIntensity: 0.7, side: THREE.DoubleSide }); g.add(new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.6, 6).rotateX(Math.PI / 2), m)); const wings = [-1, 1].map((s) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.34).translate(s * 0.38, 0, 0).rotateX(-Math.PI / 2), m); g.add(w); return w; }); root.add(g); list.push({ g, wings, i }); }
  return (t) => { for (const { g, wings, i } of list) { const r = 16 + i * 6, a = t * (0.16 + i * 0.012) * (i % 2 ? -1 : 1) + i * 2; g.position.set(Math.cos(a) * r, 11 + i * 1.3 + Math.sin(t * 0.7 + i) * 1.4, Math.sin(a) * r - 6); g.rotation.y = -a + (i % 2 ? Math.PI : 0); wings.forEach((w, k) => (w.rotation.z = Math.sin(t * 9 + i) * 0.6 * (k ? 1 : -1))); } };
}
void V;
