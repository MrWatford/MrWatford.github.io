// Roblux — original stylized race cars (three body shapes) built from rounded shapes: sculpted body, glass canopy,
// chunky wheels with rims, spoiler, lights and a seat for the driver avatar. Paint and wheel styles are cosmetic.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";

export const PAINTS = ["#2f6fe0", "#e2453c", "#2fa86a", "#f2b632", "#8a5ad8", "#ef7fae", "#1fb3b0", "#f4f1ea", "#343a4a", "#e9853a", "#c9a227", "#5ad6ff"];
const V = THREE.Vector3;
const SHAPES = {
  comet:  { len: 4.0, wid: 1.9, h: 0.55, nose: 0.55, tail: 0.5, canopy: [1.5, 0.55], spoiler: 0.35 },
  zephyr: { len: 3.6, wid: 1.8, h: 0.48, nose: 0.75, tail: 0.35, canopy: [1.3, 0.5], spoiler: 0.0 },
  rhino:  { len: 4.3, wid: 2.05, h: 0.62, nose: 0.45, tail: 0.6, canopy: [1.6, 0.6], spoiler: 0.45 },
};

// Body profile seen from the side, extruded across the width with rounded edges
function bodyGeo(sh) {
  const L = sh.len, H = sh.h, s = new THREE.Shape();
  s.moveTo(-L / 2, 0.18); s.lineTo(-L / 2, H * 0.9); s.quadraticCurveTo(-L / 2 + 0.1, H + 0.05, -L / 2 + sh.tail, H + 0.05);
  s.lineTo(L / 2 - sh.nose - 0.4, H + 0.05); s.quadraticCurveTo(L / 2 - 0.1, H * 0.8, L / 2, H * 0.35); s.lineTo(L / 2, 0.18); s.quadraticCurveTo(0, 0.08, -L / 2, 0.18);
  const g = new THREE.ExtrudeGeometry(s, { depth: sh.wid - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.14, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(sh.wid - 0.3) / 2); g.rotateY(-Math.PI / 2); // length along +Z (forward)
  g.computeVertexNormals(); return g;
}

export function buildCar(body = "comet", paint = 0, wheels = "classic") {
  const sh = SHAPES[body] || SHAPES.comet, g = new THREE.Group(), own = [];
  const paintMat = new THREE.MeshPhysicalMaterial({ color: PAINTS[paint % PAINTS.length], roughness: 0.28, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.15 }); own.push(paintMat);
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1c1f28, roughness: 0.6 }); own.push(darkMat);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x1a2a44, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55, clearcoat: 1 }); own.push(glassMat);
  const lightMat = new THREE.MeshStandardMaterial({ color: 0xfff6dc, emissive: 0xfff0c0, emissiveIntensity: 2.2 }); own.push(lightMat);
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xff3a3a, emissive: 0xff2020, emissiveIntensity: 1.6 }); own.push(tailMat);
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
  const bodyM = add(bodyGeo(sh), paintMat, 0, 0.22, 0);
  // stripe along the hood (cream), side skirts, bumpers
  add(K.roundBox(0.34, 0.03, sh.len * 0.7, 0.01, 1, 1), new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.4 }), 0, sh.h + 0.3, 0.1).material && own.push(g.children[g.children.length - 1].material);
  for (const s of [-1, 1]) add(K.roundBox(0.12, 0.16, sh.len * 0.62, 0.05, 1, 1), darkMat, s * (sh.wid / 2 + 0.02), 0.34, 0);
  add(K.roundBox(sh.wid - 0.1, 0.18, 0.22, 0.08, 1, 1), darkMat, 0, 0.32, sh.len / 2 + 0.05);
  add(K.roundBox(sh.wid - 0.1, 0.2, 0.22, 0.08, 1, 1), darkMat, 0, 0.34, -sh.len / 2 - 0.05);
  // canopy (seat opening is left so the driver's head shows)
  const can = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2); can.scale(sh.wid * 0.36, sh.canopy[1], sh.canopy[0] * 0.55);
  add(can, glassMat, 0, sh.h + 0.26, -0.15);
  // lights
  for (const s of [-1, 1]) { add(K.roundBox(0.38, 0.1, 0.06, 0.03, 1, 1), lightMat, s * (sh.wid / 2 - 0.35), sh.h * 0.55 + 0.2, sh.len / 2 + 0.06); add(K.roundBox(0.42, 0.1, 0.06, 0.03, 1, 1), tailMat, s * (sh.wid / 2 - 0.32), sh.h * 0.8 + 0.22, -sh.len / 2 - 0.06); }
  // spoiler
  if (sh.spoiler) { add(K.roundBox(sh.wid - 0.2, 0.06, 0.4, 0.02, 1, 1), paintMat, 0, sh.h + 0.28 + sh.spoiler, -sh.len / 2 + 0.25); for (const s of [-1, 1]) add(K.roundBox(0.06, sh.spoiler, 0.12, 0.02, 1, 1), darkMat, s * (sh.wid / 2 - 0.4), sh.h + 0.28 + sh.spoiler / 2, -sh.len / 2 + 0.25); }
  // wheels
  const tyre = new THREE.TorusGeometry(0.3, 0.14, 10, 20).rotateY(Math.PI / 2), tyreMat = new THREE.MeshStandardMaterial({ color: 0x18191d, roughness: 0.85 }); own.push(tyreMat);
  const rimCol = wheels === "neon" ? 0x37d6c6 : wheels === "gold" ? 0xf2c14e : 0xd8dde6;
  const rimMat = new THREE.MeshStandardMaterial({ color: rimCol, metalness: 0.85, roughness: 0.25, emissive: wheels === "neon" ? 0x1fb3b0 : 0x000000, emissiveIntensity: wheels === "neon" ? 1.2 : 0 }); own.push(rimMat);
  const rimGeo = wheels === "spoke" ? K.merge([...Array(5)].map((_, i) => K.place(K.roundBox(0.06, 0.4, 0.05, 0.02, 1, 1), 0, 0, 0, 0, 1, i / 5 * Math.PI * 2, 0).rotateY(Math.PI / 2)).concat([new THREE.CylinderGeometry(0.1, 0.1, 0.1, 12).rotateZ(Math.PI / 2)])) : new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16).rotateZ(Math.PI / 2);
  const wheelsArr = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const w = new THREE.Group(); w.position.set(x * (sh.wid / 2 - 0.05), 0.44, z * (sh.len / 2 - 0.75)); g.add(w);
    const spin = new THREE.Group(); w.add(spin); const t = new THREE.Mesh(tyre, tyreMat); t.castShadow = true; spin.add(t); spin.add(new THREE.Mesh(rimGeo, rimMat));
    wheelsArr.push({ w, spin, front: z > 0 });
  }
  // driver seat anchor (avatar sits here)
  const seat = new THREE.Object3D(); seat.position.set(0, 0.15, -0.25); g.add(seat);
  // boost flames (hidden unless boosting)
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x7ff2ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }); own.push(flameMat);
  const flames = []; for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.9, 10).rotateX(-Math.PI / 2), flameMat); f.position.set(s * 0.45, 0.42, -sh.len / 2 - 0.55); f.visible = false; g.add(f); flames.push(f); }
  g.userData = { wheels: wheelsArr, seat, flames, flameMat, own, body: bodyM, shape: sh };
  return g;
}
export function disposeCar(g) { g.traverse((o) => o.geometry && o.geometry.dispose()); for (const m of g.userData.own || []) m.dispose(); }
// animate wheels/flames from car state
export function poseCar(g, car, dt, t) {
  const U = g.userData; for (const w of U.wheels) { w.spin.rotation.x += car.speed * dt / 0.44; if (w.front) w.w.rotation.y = -car.steerVis * 0.45; }
  const b = car.boostT > 0; for (const f of U.flames) { f.visible = b; f.scale.set(1, 1, 0.7 + Math.sin(t * 40 + f.position.x) * 0.3); }
  void V;
}
