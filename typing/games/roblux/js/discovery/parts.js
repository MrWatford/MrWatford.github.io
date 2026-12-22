// Roblux — Discovery District models: dinosaur skeletons that build up piece by piece, shy animals and their
// footprints, planets, the rocket, and lab props. All original, built from simple shapes.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";

const maker = (g) => (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10);
// a bone between two points (with round ends)
function bone(M, m, a, b, r = 0.1) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = M(cap(r, Math.max(0.01, d.length() - r)), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; }

// Six parts, shown one at a time as bones are found: ribs, tail, front legs, back legs, neck, skull. Faces +Z.
export function buildSkeleton(id, mat) {
  const g = new THREE.Group(), m = mat(0xf0e4c6, { roughness: 0.7 }), parts = [...Array(6)].map(() => { const p = new THREE.Group(); p.userData.anim = true; p.visible = false; g.add(p); return p; }), M = parts.map(maker);
  const long = id === "apatosaurus", H = long ? 2.3 : 1.75, L = long ? 1.5 : 1.35;
  for (let i = 0; i < 9; i++) { const z = -L + i * L / 4, hump = Math.sin(i / 8 * Math.PI) * 0.3, r = 0.5 + Math.sin(i / 8 * Math.PI) * 0.32; M[0](new THREE.SphereGeometry(0.14, 10, 8), m, 0, H + hump, z); if (i > 0 && i < 8) M[0](new THREE.TorusGeometry(r, 0.055, 6, 20, Math.PI * 1.5).rotateZ(Math.PI * 0.75 + Math.PI / 2 * 2), m, 0, H + hump - r, z); }
  if (id === "stegosaurus") for (let i = 0; i < 8; i++) { const s = 0.3 + Math.sin(i / 7 * Math.PI) * 0.42, z = -L * 1.15 + i * L * 0.33, sh = new THREE.Shape(); sh.moveTo(0, -0.2); sh.lineTo(0.75, 0.35); sh.lineTo(0, 1.5); sh.lineTo(-0.75, 0.35); sh.closePath(); const pl = M[0](new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: false }).rotateY(Math.PI / 2).scale(1, 1, 1), m, i % 2 ? 0.16 : -0.16, H + 0.28 + Math.sin(i / 7 * Math.PI) * 0.25, z); pl.scale.setScalar(s); }
  { const n = long ? 13 : 9, len = long ? 3.6 : 2.3; for (let i = 0; i < n; i++) { const k = i / (n - 1); M[1](new THREE.SphereGeometry(0.15 * (1 - k * 0.7), 10, 8), m, Math.sin(k * 3) * 0.12, H - k * (long ? 1.3 : 0.75), -L - 0.15 - k * len); } if (id === "stegosaurus") for (const s of [-1, 1]) for (const z of [0, 0.32]) bone(M[1], m, [0, H - 0.68, -L - 2.1 - z], [s * 0.55, H - 0.3, -L - 2.4 - z], 0.05); }
  for (const [k, z] of [[2, L * 0.72], [3, -L * 0.72]]) for (const s of [-1, 1]) { const top = k === 2 && !long ? H - 0.45 : H - 0.2; bone(M[k], m, [s * 0.42, top, z], [s * 0.55, top * 0.52, z + (k === 2 ? 0.16 : 0.2)], 0.11); bone(M[k], m, [s * 0.55, top * 0.52, z + 0.16], [s * 0.52, 0.16, z - 0.02], 0.085); M[k](K.roundBox(0.3, 0.14, 0.42, 0.05, 1, 1), m, s * 0.52, 0.08, z + 0.1); }
  const neck = long ? 9 : 3, hy = long ? H + 2.7 : id === "stegosaurus" ? H - 0.45 : H + 0.05, hz = long ? L + 2.1 : L + (id === "triceratops" ? 0.75 : 0.95); for (let i = 0; i < neck; i++) { const k = (i + 0.5) / neck; M[4](new THREE.SphereGeometry(0.16 - k * 0.05, 10, 8), m, 0, H + (hy - H) * k + (long ? Math.sin(k * Math.PI) * -0.25 : 0), L + (hz - L) * k); }
  const S = M[5], dark = mat(0x3a3428); if (id === "triceratops") { S(new THREE.SphereGeometry(0.95, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(-1.05), m, 0, hy + 0.12, hz + 0.32); S(K.blob(0.46, 2, 0.04, 3, 0.8), m, 0, hy - 0.02, hz + 0.5); S(new THREE.ConeGeometry(0.27, 0.62, 10).rotateX(Math.PI / 2 + 0.35), m, 0, hy - 0.2, hz + 1.05); for (const s of [-1, 1]) bone(S, m, [s * 0.26, hy + 0.3, hz + 0.62], [s * 0.42, hy + 0.85, hz + 1.5], 0.075); bone(S, m, [0, hy + 0.06, hz + 1.05], [0, hy + 0.4, hz + 1.25], 0.07); }
  else { S(K.blob(long ? 0.3 : 0.28, 2, 0.04, 4, 0.85), m, 0, hy, hz); S(cap(long ? 0.17 : 0.13, 0.36).rotateX(Math.PI / 2), m, 0, hy - 0.07, hz + 0.34); }
  for (const s of [-1, 1]) S(new THREE.SphereGeometry(id === "triceratops" ? 0.1 : 0.07, 8, 6), dark, s * (id === "triceratops" ? 0.4 : 0.23), hy + 0.08, hz + (id === "triceratops" ? 0.72 : 0.16));
  return { root: g, show: (n) => parts.forEach((p, i) => (p.visible = i < n)) };
}

const COATS = { tortoise: [0x9aa05a, 0x6a5a34], otter: [0x7a553a, 0xc9a47c], squirrel: [0xb5673a, 0xf0dcc0], rabbit: [0xb9a68e, 0xf6efe4], duck: [0x8a6a4a, 0x2f7a52], deer: [0xb8804e, 0xf2e2c8] };
export function buildAnimal(id, mat) {
  const g = new THREE.Group(); g.userData.anim = true; const M = maker(g), [c1, c2] = COATS[id], a = mat(c1, { roughness: 0.9 }), b = mat(c2, { roughness: 0.9 }), dark = mat(0x201a16, { roughness: 0.3 });
  const eyes = (x, y, z, r = 0.045) => { for (const s of [-1, 1]) M(new THREE.SphereGeometry(r, 8, 6), dark, s * x, y, z); }, legs = (xs, zs, h, r) => { for (const s of [-1, 1]) for (const z of zs) M(cap(r, h), a, s * xs, h / 2 + r * 0.6, z); };
  if (id === "tortoise") { M(new THREE.SphereGeometry(0.52, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 1.15), b, 0, 0.24, 0); for (let i = 0; i < 6; i++) M(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 6), a, Math.cos(i * 1.05) * 0.3, 0.52, Math.sin(i * 1.05) * 0.32); legs(0.4, [-0.34, 0.34], 0.1, 0.12); M(K.blob(0.17, 2, 0.02, 2, 0.9), a, 0, 0.32, 0.72); eyes(0.1, 0.38, 0.83); }
  else if (id === "duck") { M(K.blob(0.34, 2, 0.02, 3, 0.8).scale(0.85, 1, 1.25), a, 0, 0.42, 0); M(cap(0.09, 0.2), b, 0, 0.72, 0.28); M(new THREE.SphereGeometry(0.17, 14, 10), b, 0, 0.92, 0.32); M(K.roundBox(0.15, 0.05, 0.24, 0.02, 1, 1), mat(0xf2a03a), 0, 0.88, 0.53); M(new THREE.ConeGeometry(0.13, 0.3, 8).rotateX(-1.9), a, 0, 0.52, -0.45); for (const s of [-1, 1]) M(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6), mat(0xf2a03a), s * 0.13, 0.12, 0); eyes(0.11, 0.97, 0.43, 0.03); }
  else if (id === "deer") { M(K.blob(0.42, 2, 0.02, 5, 0.82).scale(0.8, 1, 1.45), a, 0, 1.05, 0); legs(0.22, [-0.4, 0.4], 0.75, 0.07); const n = M(cap(0.13, 0.5), a, 0, 1.5, 0.62); n.rotation.x = 0.45; M(K.blob(0.2, 2, 0.02, 6, 0.9).scale(0.9, 1, 1.35), a, 0, 1.88, 0.86); M(new THREE.SphereGeometry(0.05, 8, 6), dark, 0, 1.84, 1.14); for (const s of [-1, 1]) { const e = M(new THREE.ConeGeometry(0.08, 0.28, 8), a, s * 0.2, 2.03, 0.76); e.rotation.z = -s * 1.1; bone(M, b, [s * 0.08, 2.05, 0.78], [s * 0.2, 2.42, 0.7], 0.022); bone(M, b, [s * 0.14, 2.24, 0.74], [s * 0.3, 2.34, 0.86], 0.018); for (let i = 0; i < 4; i++) M(new THREE.SphereGeometry(0.04, 6, 4), b, s * 0.33, 1.16 + (i % 2) * 0.1, -0.3 + i * 0.18); } M(new THREE.SphereGeometry(0.09, 8, 6), b, 0, 1.18, -0.6); eyes(0.15, 1.94, 0.98); }
  else { // otter, squirrel, rabbit
    const long = id === "otter", y = long ? 0.3 : 0.34; M(K.blob(long ? 0.27 : 0.31, 2, 0.02, 7, 0.9).scale(0.9, 1, long ? 2.0 : 1.2), a, 0, y, 0); M(K.blob(0.2, 2, 0.02, 8, 0.9), a, 0, y + 0.26, long ? 0.62 : 0.36); M(new THREE.SphereGeometry(0.1, 10, 8), b, 0, y + 0.2, long ? 0.78 : 0.52); M(new THREE.SphereGeometry(0.035, 8, 6), dark, 0, y + 0.24, long ? 0.88 : 0.62); eyes(0.11, y + 0.32, long ? 0.76 : 0.5, 0.035); legs(0.18, long ? [-0.38, 0.38] : [-0.16, 0.24], 0.08, 0.07);
    if (id === "rabbit") { for (const s of [-1, 1]) { const e = M(cap(0.055, 0.34), a, s * 0.09, y + 0.62, 0.3); e.rotation.z = -s * 0.16; e.rotation.x = -0.15; } M(new THREE.SphereGeometry(0.12, 10, 8), b, 0, y + 0.06, -0.42); } else for (const s of [-1, 1]) M(new THREE.SphereGeometry(0.06, 8, 6), a, s * 0.14, y + 0.45, long ? 0.56 : 0.3);
    if (id === "squirrel") { const t = M(new THREE.TorusGeometry(0.3, 0.13, 10, 18, Math.PI * 1.25).rotateY(Math.PI / 2), a, 0, y + 0.3, -0.42); t.rotation.x = 0.5; } if (long) { const t = M(new THREE.ConeGeometry(0.12, 0.75, 10).rotateX(-Math.PI / 2), a, 0, 0.24, -0.85); void t; } }
  return g;
}

// One pair of footprints (left + right), flat on the ground, walking toward +Z.
export function printGeo(id) {
  const d = (x, z, r, sx = 1, sz = 1) => new THREE.CircleGeometry(r, 10).rotateX(-Math.PI / 2).scale(sx, 1, sz).translate(x, 0, z), out = [];
  const foot = (x, z) => { if (id === "tortoise") out.push(d(x, z, 0.17, 1, 0.8)); else if (id === "otter") { out.push(d(x, z, 0.12)); for (let i = -2; i <= 2; i++) out.push(d(x + i * 0.075, z + 0.17 - Math.abs(i) * 0.03, 0.045, 1, 1.4)); } else if (id === "duck") for (const a of [-0.5, 0, 0.5]) out.push(new THREE.CircleGeometry(0.2, 3, Math.PI / 2 - 0.25, 0.5).rotateX(-Math.PI / 2).rotateY(Math.PI + a).translate(x, 0, z - 0.06)); else if (id === "deer") for (const s of [-1, 1]) out.push(d(x + s * 0.055, z, 0.07, 0.65, 1.7)); };
  if (id === "rabbit") { for (const s of [-1, 1]) out.push(d(s * 0.14, 0.25, 0.075, 0.8, 2.1), d(s * 0.045, -0.2 + s * 0.08, 0.055)); } else if (id === "squirrel") { for (const s of [-1, 1]) out.push(d(s * 0.13, 0.12, 0.055, 1, 1.5), d(s * 0.06, -0.1, 0.04)); } else { foot(-0.2, -0.25); foot(0.2, 0.25); }
  if (id === "tortoise") out.push(d(0, 0, 0.05, 1, 9)); return out;
}

export function buildPlanet(p, mat) {
  const g = new THREE.Group(); g.userData.anim = true; let m; const r = p.size;
  if (["jupiter", "saturn", "earth", "venus", "neptune"].includes(p.id)) {
    const c = document.createElement("canvas"); c.width = 128; c.height = 64; const x = c.getContext("2d"), base = new THREE.Color(p.color); x.fillStyle = "#" + base.getHexString(); x.fillRect(0, 0, 128, 64);
    if (p.id === "earth") { x.fillStyle = "#58a84a"; for (const [a, b, w, h] of [[14, 14, 18, 14], [26, 34, 9, 16], [62, 12, 26, 13], [66, 28, 13, 18], [96, 38, 12, 8]]) { x.beginPath(); x.ellipse(a, b, w / 1.6, h / 1.6, 0.3, 0, 7); x.fill(); } x.fillStyle = "rgba(255,255,255,.75)"; x.fillRect(0, 0, 128, 4); x.fillRect(0, 60, 128, 4); }
    else for (let i = 0; i < 9; i++) { x.fillStyle = "#" + base.clone().offsetHSL(0, 0, (i % 2 ? 0.07 : -0.08) * (p.id === "neptune" ? 0.5 : 1)).getHexString(); x.fillRect(0, i * 7.2, 128, 4 + (i * 5) % 4); }
    if (p.id === "jupiter") { x.fillStyle = "#b8523a"; x.beginPath(); x.ellipse(84, 42, 8, 4.5, 0, 0, 7); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; m = mat(0xffffff, { map: t, roughness: 0.65 }); m.userData.tex = t;
  } else m = mat(p.color, { roughness: 0.8 });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); s.castShadow = true; g.add(s);
  if (p.id === "saturn" || p.id === "uranus") { const ring = new THREE.Mesh(new THREE.RingGeometry(r * 1.3, r * (p.id === "saturn" ? 2.05 : 1.45), 40).rotateX(-Math.PI / 2), mat(p.id === "saturn" ? 0xe9d8ae : 0xcdeef0, { side: THREE.DoubleSide, roughness: 0.7 })); ring.rotation.z = p.id === "saturn" ? 0.42 : 1.45; g.add(ring); }
  return g;
}

export function buildRocket(mat, colors) {
  const g = new THREE.Group(); g.userData.anim = true; const M = maker(g), white = mat(0xf4f6fa, { roughness: 0.35 }), red = mat(0xe2553c, { roughness: 0.45 }), navy = mat(0x24356e), glass = mat(0x8fdcff, { emissive: 0x3aa0ff, emissiveIntensity: 0.5, roughness: 0.1 });
  M(K.lathe([[0.001, 0], [0.75, 0], [1.05, 0.5], [1.2, 2.2], [1.2, 4.6], [1.0, 6.2], [0.55, 7.5], [0.001, 8.2]], 28), white, 0, 1.0, 0); M(K.lathe([[1.02, 6.05], [0.57, 7.48], [0.001, 8.25]], 28), red, 0, 1.0, 0); M(new THREE.CylinderGeometry(1.22, 1.22, 0.35, 28), navy, 0, 2.9, 0); M(K.lathe([[0.4, 0], [0.75, 0], [0.55, 0.7], [0.4, 0.7]], 20), navy, 0, 0.45, 0);
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + Math.PI / 4, sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1.15, -1.05); sh.lineTo(1.15, 0.2); sh.lineTo(0, 2.0); sh.closePath(); const f = M(new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false }).translate(1.05, 0, -0.08), red, 0, 1.6, 0); f.rotation.y = -a; }
  M(new THREE.SphereGeometry(0.42, 18, 12), glass, 0, 5.3, 0.86); M(new THREE.TorusGeometry(0.44, 0.08, 8, 24), mat(0xf2c14e, { metalness: 0.8, roughness: 0.3 }), 0, 5.3, 1.02);
  const cells = colors.map((c, i) => { const on = mat(c, { emissive: c, emissiveIntensity: 1.8 }), off = mat(0x5a6072), o = M(new THREE.SphereGeometry(0.17, 12, 10), off, -0.54 + i * 0.36, 3.9, 1.12 - Math.abs(i - 1.5) * 0.08); return (v) => (o.material = v ? on : off); });
  const flame = new THREE.Group(); flame.visible = false; g.add(flame); const F = maker(flame); F(new THREE.ConeGeometry(0.62, 3.2, 14).rotateX(Math.PI), mat(0xffa23a, { emissive: 0xff7a1a, emissiveIntensity: 2.4 }), 0, -1.2, 0); F(new THREE.ConeGeometry(0.34, 2, 12).rotateX(Math.PI), mat(0xfff2b0, { emissive: 0xffe07a, emissiveIntensity: 2.6 }), 0, -0.7, 0); flame.children.forEach((f) => (f.castShadow = false));
  return { root: g, cells, flame };
}
