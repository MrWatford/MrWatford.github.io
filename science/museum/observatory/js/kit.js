// Shared building pieces: textures, materials and simple shapes.
import * as THREE from '../../../../history/world-explorer/lib/three.module.min.js';
export const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const SH = '../../../history/world-explorer/destinations/assets/shared/';
const L = new THREE.TextureLoader(), cache = {};
export function photo(name, { rep = 1, small = true, srgb = true, dir } = {}) {
  const url = SH + (dir || (small ? 'tex-512' : 'tex')) + '/' + name + '.jpg', key = url + rep; if (cache[key]) return cache[key];
  const t = L.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return (cache[key] = t);
}
export const photoMat = (name, { small = true, tint = 0xffffff, rough = 0.95, metal = 0, ns = 1, ...o } = {}) => new THREE.MeshStandardMaterial({ map: photo(name + '-color', { small }), normalMap: photo(name + '-normal', { small, srgb: false }), normalScale: new THREE.Vector2(ns, ns), color: tint, roughness: rough, metalness: metal, ...o });
export const metal = (c, rough = 0.42, m = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: m });
export const paint = (c, rough = 0.5) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: 0.05 });
export const glow = (c, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) }); m.toneMapped = false; return m; };
export function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; }
export function mesh(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o; }
/** Box whose texture keeps a real size (k repeats per metre). */
export function box(w, h, d, k = 0.35) { const g = new THREE.BoxGeometry(w, h, d); const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); u.setXY(i, (ax > 0.5 ? p.getZ(i) : p.getX(i)) * k, (ay > 0.5 ? p.getZ(i) : p.getY(i)) * k); } return g; }
export function cyl(r0, r1, h, seg = 48, k = 0.35, open = false) { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open); const u = g.attributes.uv; if (k) for (let i = 0; i < (seg + 1) * 2; i++) u.setXY(i, u.getX(i) * Math.round(6.283 * r1 * k), u.getY(i) * h * k); return g; }
/** Join many small meshes that share a material into one (fewer draw calls). */
export function bake(group) {
  const by = new Map(); group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert();
  group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.keep) { const a = by.get(o.material) || by.set(o.material, []).get(o.material); a.push(o); } });
  for (const [m, list] of by) { const P = [], N = [], U = [], I = []; let off = 0; for (const o of list) { const g = o.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); U.push(g.attributes.uv ? g.attributes.uv.getX(i) : 0, g.attributes.uv ? g.attributes.uv.getY(i) : 0); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + off); else for (let i = 0; i < p.count; i++) I.push(i + off); off += p.count; o.removeFromParent(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; group.add(o); }
  return group;
}
/** Half ball with a straight-sided opening from the front rim up past the top. Opening faces -z. */
export function domeMaterial(base, half, R, back = 0.9) {
  const m = base.clone(); m.side = THREE.DoubleSide; m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDome;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDome = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDome;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif (abs(vDome.x) < ${half.toFixed(2)} && vDome.z < ${back.toFixed(2)} && vDome.y > ${(R * 0.05).toFixed(2)}) discard;`); }; return m;
}
export function arc(R, x, tube, a0, a1, seg = 48) { const r = Math.sqrt(R * R - x * x), pts = []; for (let i = 0; i <= seg; i++) { const a = a0 + (a1 - a0) * i / seg; pts.push(new THREE.Vector3(x, Math.sin(a) * r, -Math.cos(a) * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, tube, 6, false); }
/** Metal sheet texture for the dome: plates, seams, rivets, streaks. */
export const plates = (inside) => { const R = rng(inside ? 5 : 9); const spec = []; for (let i = 0; i < 24; i++) for (let j = 0; j < 7; j++) spec.push(R());
  const color = canvasTex(2048, 1024, (g, w, h) => { g.fillStyle = inside ? '#8d867a' : '#a9b0b6'; g.fillRect(0, 0, w, h); const cw = w / 24, ch = h / 7; for (let i = 0; i < 24; i++) for (let j = 0; j < 7; j++) { const v = (spec[i * 7 + j] - 0.5) * 22; g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 250 : 0},${v > 0 ? 240 : 0},${Math.abs(v) / 100})`; g.fillRect(i * cw, j * ch, cw, ch); }
    for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * h, l = 20 + R() * 120; g.fillStyle = `rgba(${inside ? '40,30,20' : '30,36,44'},${0.02 + R() * 0.05})`; g.fillRect(x, y, 1 + R() * 3, l); }
    g.strokeStyle = 'rgba(20,20,24,.55)'; g.lineWidth = 3; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, h); g.stroke(); } for (let j = 0; j < 7; j++) { g.beginPath(); g.moveTo(0, j * ch); g.lineTo(w, j * ch); g.stroke(); } });
  const bump = canvasTex(2048, 1024, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); const cw = w / 24, ch = h / 7; for (let i = 0; i < 24; i++) { g.fillStyle = '#c8c8c8'; g.fillRect(i * cw - 5, 0, 10, h); g.fillStyle = '#404040'; g.fillRect(i * cw - 7, 0, 2, h); g.fillRect(i * cw + 5, 0, 2, h); for (let y = 8; y < h; y += 20) for (const s of [-12, 12]) { g.fillStyle = '#d8d8d8'; g.beginPath(); g.arc(i * cw + s, y, 2.4, 0, 7); g.fill(); } } for (let j = 0; j < 7; j++) { g.fillStyle = '#5a5a5a'; g.fillRect(0, j * ch - 1.5, w, 3); } }, false);
  return { color, bump }; };
