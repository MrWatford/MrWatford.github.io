// Roblux — Creator Lab models and solid shapes for every building part. Each part is a few simple shapes ("bits").
// LevelView draws a whole level with one instanced mesh per bit, so 300 parts stay cheap on a Chromebook.
// Local space: the part's footprint is centred on x/z, its bottom is y = 0, and "forward" is -z.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { GRID, MAX_PARTS, footprint, partById } from "./rules.js";

const V = THREE.Vector3, UP = new V(0, 1, 0), RIGHT = new V(1, 0, 0);
export const SLOPE = Math.atan2(1, 4);
export const yawOf = (r) => r * Math.PI / 2;
export function centre(p, out = new V()) { const f = footprint(p.t, p.r); return out.set((p.x + f.w / 2 - GRID.w / 2) * GRID.cell, p.y * GRID.up, (p.z + f.d / 2 - GRID.d / 2) * GRID.cell); }
// movement of the parts that move, from the run clock (seconds)
export const slideAt = (t) => 3 * Math.cos(t / 6 * Math.PI * 2);
export const liftAt = (t) => 1.5 - 1.5 * Math.cos(t / 5.5 * Math.PI * 2);
export function blinkAt(p, t) { const k = ((t + (((p.x + p.z) >> 1) & 1) * 2) % 4) / 4; return { solid: k < 0.76, warn: k >= 0.54 && k < 0.76 }; }

export function buildKit(keep) {
  const own = (color, o = {}) => keep(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, o))), glow = (color, e, i = 0.8, o = {}) => own(color, Object.assign({ emissive: e, emissiveIntensity: i }, o));
  const M = (n) => K.mat(n), rb = (w, h, d, y, r = 0.08, uv = 1.2) => K.roundBox(w, h, d, r, 2, uv).translate(0, y, 0), cyl = (a, b, h, y, s = 16) => new THREE.CylinderGeometry(a, b, h, s).translate(0, y, 0);
  const teal = glow(0x37d6c6, 0x1fa8a4, 0.5), gold = own(0xffcf4a, { metalness: 0.85, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.5 }), orange = glow(0xff8a3a, 0xff6a1a, 0.7), white = own(0xffffff, { roughness: 0.5 });
  const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.24 : 0.55; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 }).translate(0, 0, -0.07); })();
  const wedge = (() => { const s = new THREE.Shape(); s.moveTo(-1.99, 0); s.lineTo(1.99, 0); s.lineTo(1.99, 1); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: false }).translate(0, 0, -0.95).rotateY(Math.PI / 2); })();
  const chevron = (() => { const s = new THREE.Shape(); s.moveTo(-0.7, -0.5); s.lineTo(0, 0.2); s.lineTo(0.7, -0.5); s.lineTo(0.7, -0.05); s.lineTo(0, 0.65); s.lineTo(-0.7, -0.05); s.closePath(); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, 0.05, 0); })();
  const flag = new THREE.PlaneGeometry(1.1, 0.7).translate(0.58, 1.55, 0), arch = K.merge([new THREE.TorusGeometry(0.85, 0.13, 10, 24, Math.PI).translate(0, 1.75, 0), new THREE.CylinderGeometry(0.13, 0.16, 1.75, 10).translate(-0.85, 0.875, 0), new THREE.CylinderGeometry(0.13, 0.16, 1.75, 10).translate(0.85, 0.875, 0)]);
  const parts = (list) => list.map((q) => ({ geo: q.geo, mat: q.mat })); // kit scenery gives { geo, mat }
  const goo = glow(0x8ae04a, 0x3f9a1a, 0.55, { roughness: 0.12 }), blinkM = glow(0x6ad8ff, 0x2a9ad0, 0.6), crumb = own(0xffe2bc, { map: M("ashlar").map, normalMap: M("ashlar").normalMap, roughness: 0.8 });
  const slab = [{ geo: rb(1.94, 0.34, 1.94, 0.83, 0.1), mat: M("wood") }, { geo: rb(1.5, 0.35, 1.5, 0.5, 0.1), mat: M("ashlarGrey") }];
  return {
    start: [{ geo: cyl(0.85, 0.95, 0.12, 0.06, 24), mat: teal }, { geo: cyl(0.05, 0.06, 2, 1, 8).translate(-0.8, 0, 0), mat: M("gold") }, { geo: new THREE.PlaneGeometry(0.75, 0.5).translate(-1.18, 1.7, 0), mat: own(0x37d6c6, { side: THREE.DoubleSide, emissive: 0x1f8f8a, emissiveIntensity: 0.4 }) }, { geo: chevron.clone().scale(0.7, 1, 0.7).translate(0, 0.1, 0), mat: white }],
    finish: [{ geo: arch, mat: gold }, { geo: cyl(0.95, 0.98, 0.1, 0.05, 28), mat: gold }, { geo: starGeo.clone(), mat: gold, role: "finish" }, { geo: new THREE.CircleGeometry(0.72, 28).translate(0, 1.2, 0), mat: keep(new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide })), shadow: false }],
    check: [{ geo: cyl(0.55, 0.62, 0.16, 0.08, 20), mat: M("ashlarGrey") }, { geo: cyl(0.05, 0.06, 1.95, 0.98, 8), mat: M("gold") }, { geo: flag, mat: own(0xffffff, { side: THREE.DoubleSide }), role: "flag" }],
    star: [{ geo: starGeo, mat: gold, role: "star" }],
    stone: [{ geo: rb(1.98, 0.8, 1.98, 0.4, 0.1), mat: M("ashlarGrey") }, { geo: rb(2, 0.24, 2, 0.88, 0.08), mat: M("ashlar") }],
    grass: [{ geo: rb(3.98, 0.32, 3.98, 0.84, 0.12), mat: M("grass") }, { geo: rb(3.8, 0.72, 3.8, 0.36, 0.2), mat: M("soil") }],
    big: [{ geo: rb(7.98, 0.3, 7.98, 0.85, 0.1), mat: M("flagWarm") }, { geo: rb(7.7, 0.74, 7.7, 0.37, 0.2), mat: M("ashlarGrey") }],
    plank: [{ geo: rb(1.7, 0.22, 5.98, 0.89, 0.05), mat: M("wood") }, { geo: K.merge([-0.86, 0.86].flatMap((x) => [new THREE.BoxGeometry(0.12, 0.3, 5.96).translate(x, 0.88, 0)])), mat: M("woodDark") }],
    ramp: [{ geo: wedge, mat: M("ashlar") }],
    tower: [{ geo: cyl(0.82, 0.92, 2.7, 1.35, 14), mat: M("ashlarGrey") }, { geo: rb(1.96, 0.34, 1.96, 2.83, 0.1), mat: M("ashlar") }],
    slide: [...slab.map((b) => ({ ...b, role: "slide" })), { geo: K.merge([-0.5, 0.5].map((x) => new THREE.BoxGeometry(0.08, 0.08, 7.6).translate(x, 0.24, 0))), mat: M("iron") }],
    lift: [...slab.map((b) => ({ ...b, role: "lift" })), { geo: K.merge([-0.9, 0.9].map((x) => new THREE.CylinderGeometry(0.05, 0.05, 4, 8).translate(x, 2, 0.9))), mat: M("iron") }],
    crumble: [{ geo: rb(1.94, 0.42, 1.94, 0.79, 0.1), mat: crumb, role: "crumble" }],
    blink: [{ geo: rb(1.86, 0.3, 1.86, 0.85, 0.1), mat: blinkM, role: "blink" }, { geo: rb(1.98, 0.1, 1.98, 0.62, 0.04), mat: M("iron") }],
    bounce: [{ geo: cyl(0.92, 0.98, 0.26, 0.13, 26), mat: M("ashlarGrey") }, { geo: cyl(0.74, 0.74, 0.12, 0.31, 26), mat: orange, role: "pad" }, { geo: new THREE.TorusGeometry(0.8, 0.06, 8, 28).rotateX(Math.PI / 2).translate(0, 0.33, 0), mat: gold }],
    sweep: [{ geo: K.lathe([[0.001, 0], [0.5, 0], [0.4, 0.95], [0.001, 1]], 16), mat: M("ashlarGrey") }, { geo: new THREE.CylinderGeometry(0.29, 0.29, 5.2, 12).rotateZ(Math.PI / 2).translate(0, 0.52, 0), mat: M("bark"), role: "spin" }, { geo: K.merge([-2.6, 2.6].map((x) => new THREE.SphereGeometry(0.36, 14, 10).translate(x, 0.52, 0))), mat: orange, role: "spin" }],
    goo: [{ geo: rb(1.98, 0.5, 1.98, 0.3, 0.06), mat: M("soil") }, { geo: rb(1.9, 0.5, 1.9, 0.68, 0.22), mat: goo, role: "wobble" }, { geo: K.merge([[-0.4, 0.3, 0.24], [0.45, -0.2, 0.3], [0.1, 0.55, 0.17]].map(([x, z, r]) => new THREE.SphereGeometry(r, 12, 8).translate(x, 0.88, z))), mat: goo, role: "wobble" }],
    arrow: [{ geo: chevron, mat: keep(new THREE.MeshBasicMaterial({ color: 0x7ff2e6 })), shadow: false }],
    tree: parts(K.treeParts("oak", 2)).map((b) => ({ geo: b.geo.clone().scale(0.52, 0.52, 0.52), mat: b.mat })),
    flowers: [...K.flowerParts(0xff6fa8, 5), ...K.flowerParts(0xffd25a, 6).map((b) => ({ geo: b.geo.clone().translate(0.45, 0, 0.35), mat: b.mat })), ...K.bushParts(0x5fae46, 3).map((b) => ({ geo: b.geo.clone().scale(0.55, 0.55, 0.55).translate(-0.4, 0, -0.35), mat: b.mat }))].map((b) => ({ geo: b.geo, mat: b.mat })),
    lamp: parts(K.lampParts()).map((b) => ({ geo: b.geo.clone().scale(0.8, 0.8, 0.8), mat: b.mat })),
    crystal: [{ geo: K.merge([[0, 0, 0.42, 1.9, 0], [0.45, 0.2, 0.26, 1.1, -0.35], [-0.4, 0.15, 0.28, 1.25, 0.32], [0.05, -0.45, 0.22, 0.9, 0.1]].map(([x, z, r, h, a]) => new THREE.CylinderGeometry(0.02, r, h, 6).translate(0, h / 2, 0).rotateZ(a).translate(x, 0, z))), mat: glow(0x9f8aff, 0x6a4aff, 0.7, { roughness: 0.15, flatShading: true }) }],
    fence: [{ geo: K.merge([[1.98, 0.14, 0.1, 0, 0.42], [1.98, 0.14, 0.1, 0, 0.78], [0.16, 1, 0.16, -0.85, 0.5], [0.16, 1, 0.16, 0.85, 0.5], [0.16, 0.95, 0.12, 0, 0.47]].map(([w, h, d, x, y]) => new THREE.BoxGeometry(w, h, d).translate(x, y, 0))), mat: M("wood") }],
  };
}
// A single part as ordinary meshes (tray pictures and the see-through preview). Shares the kit's shapes.
export function onePart(kit, t) { const g = new THREE.Group(); for (const b of kit[t]) { const m = new THREE.Mesh(b.geo, b.mat); if (b.role === "star") m.position.y = 0.65; if (b.role === "finish") m.position.y = 1.75; if (b.role === "slide") m.position.z = 3; g.add(m); } return g; }

// ---------- draws a level ----------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new V(), _s = new V(), _c = new THREE.Color(), ONE = new V(1, 1, 1);
export class LevelView {
  constructor(root, kit, shadows) {
    this.items = []; this.bits = []; this.moving = [];
    for (const [t, list] of Object.entries(kit)) for (const b of list) this.bits.push({ t, role: b.role, geo: b.geo, mat: b.mat, cast: shadows && b.shadow !== false, mesh: null, root });
  }
  set(parts) {
    this.items = parts.map((p) => ({ p, base: centre(p), yaw: yawOf(p.r), hide: false, lit: false, warn: 0, drop: 0 })); this.moving = [];
    for (const b of this.bits) {
      const list = this.items.filter((it) => it.p.t === b.t);
      if (list.length && (!b.mesh || b.mesh.instanceMatrix.count < list.length)) { if (b.mesh) { b.root.remove(b.mesh); b.mesh.dispose(); } const cap = Math.min(MAX_PARTS, Math.ceil(list.length / 24) * 24); b.mesh = new THREE.InstancedMesh(b.geo, b.mat, cap); b.mesh.castShadow = b.cast; b.mesh.receiveShadow = true; b.mesh.frustumCulled = false; b.mesh.userData.anim = true; if (["flag", "blink", "crumble"].includes(b.role)) for (let i = 0; i < cap; i++) b.mesh.setColorAt(i, _c.set(0xffffff)); b.root.add(b.mesh); }
      if (!b.mesh) continue; b.mesh.count = list.length; b.mesh.visible = !!list.length;
      list.forEach((it, i) => b.mesh.setMatrixAt(i, _m.compose(it.base, _q.setFromAxisAngle(UP, it.yaw), ONE))); b.mesh.instanceMatrix.needsUpdate = true; if (b.role) this.moving.push({ b, list });
    }
  }
  // t = run clock for moving platforms, now = real time for decoration
  frame(t, now) {
    for (const { b, list } of this.moving) {
      if (!list.length) continue; let tint = false;
      list.forEach((it, i) => {
        _p.set(0, 0, 0); _s.copy(ONE); _q2.identity(); let col = null;
        if (b.role === "slide") _p.z = slideAt(t); else if (b.role === "lift") _p.y = liftAt(t); else if (b.role === "spin") _q2.setFromAxisAngle(UP, t * 1.1);
        else if (b.role === "star" || b.role === "finish") { _p.y = (b.role === "star" ? 0.65 : 1.75) + Math.sin(now * 2.4 + i) * 0.08; _q2.setFromAxisAngle(UP, now * 1.8 + i); if (it.hide) _s.setScalar(0.0001); }
        else if (b.role === "pad") _p.y = Math.sin(now * 5 + i) * 0.03; else if (b.role === "wobble") { const k = Math.sin(now * 2.2 + it.p.x * 1.7 + it.p.z) * 0.05; _s.set(1 - k * 0.3, 1 + k, 1 - k * 0.3); }
        else if (b.role === "blink") { const s = blinkAt(it.p, t); if (!s.solid) _s.setScalar(0.0001); col = s.warn && Math.sin(now * 18) > 0 ? 0xff9a6a : 0xffffff; }
        else if (b.role === "crumble") { if (it.drop > 0) { _p.y = -it.drop * it.drop * 9; if (it.drop > 1.1) _s.setScalar(0.0001); } else if (it.warn > 0) _p.x = Math.sin(now * 60) * 0.05; col = it.warn > 0 || it.drop > 0 ? 0xff8a5a : 0xffffff; }
        else if (b.role === "flag") { _q2.setFromAxisAngle(UP, Math.sin(now * 2.5 + i) * 0.15); col = it.lit ? 0x37d6c6 : 0xb8bccb; }
        _q.setFromAxisAngle(UP, it.yaw); _p.applyQuaternion(_q).add(it.base); _q.multiply(_q2); b.mesh.setMatrixAt(i, _m.compose(_p, _q, _s)); if (col != null) { b.mesh.setColorAt(i, _c.set(col)); tint = true; }
      });
      b.mesh.instanceMatrix.needsUpdate = true; if (tint) b.mesh.instanceColor.needsUpdate = true;
    }
  }
  dispose() { for (const b of this.bits) { b.geo.dispose(); if (b.mesh) b.mesh.dispose(); } }
}

// ---------- makes a level solid. Returns the pieces that need updating every step. ----------
export function solidify(phys, view) {
  const out = { slides: [], lifts: [], blinks: [], crumbles: [], sweeps: [] }, box = (it, x, y, z, w, h, d, o = {}) => { const q = new THREE.Quaternion().setFromAxisAngle(UP, it.yaw); return phys.add(Object.assign({ type: "box", pos: new V(x, y, z).applyQuaternion(q).add(it.base), half: new V(w / 2, h / 2, d / 2), quat: q }, o)); }, post = (it, r, h) => phys.cyl(it.base.clone(), r, h);
  for (const it of view.items) {
    const t = it.p.t;
    if (t === "stone" || t === "grass" || t === "big") { const f = partById(t).size; box(it, 0, 0.5, 0, f[0] * 2, 1, f[2] * 2, { surface: t === "grass" ? "grass" : "stone" }); }
    else if (t === "plank") box(it, 0, 0.88, 0, 1.9, 0.24, 6, { surface: "wood" });
    else if (t === "tower") box(it, 0, 1.5, 0, 1.96, 3, 1.96);
    else if (t === "ramp") { const n = new V(0, Math.cos(SLOPE), Math.sin(SLOPE)), q = new THREE.Quaternion().setFromAxisAngle(UP, it.yaw), c = new V(0, 0.5, 0).addScaledVector(n, -0.15).applyQuaternion(q).add(it.base); phys.add({ type: "box", pos: c, half: new V(1, 0.15, Math.hypot(4, 1) / 2), quat: q.multiply(_q2.setFromAxisAngle(RIGHT, SLOPE)), surface: "stone" }); }
    else if (t === "slide") out.slides.push({ it, c: box(it, 0, 0.83, 3, 1.94, 0.34, 1.94, { moving: true, surface: "wood" }) }); else if (t === "lift") out.lifts.push({ it, c: box(it, 0, 0.83, 0, 1.94, 0.34, 1.94, { moving: true, surface: "wood" }) });
    else if (t === "crumble") out.crumbles.push({ it, c: box(it, 0, 0.79, 0, 1.94, 0.42, 1.94), t: 0 }); else if (t === "blink") out.blinks.push({ it, c: box(it, 0, 0.85, 0, 1.9, 0.3, 1.9, { surface: "metal" }) });
    else if (t === "bounce") phys.cyl(it.base.clone(), 0.92, 0.36, { bounce: 15.5, surface: "metal" }); else if (t === "goo") box(it, 0, 0.46, 0, 1.96, 0.92, 1.96, { tag: "goo" });
    else if (t === "sweep") { post(it, 0.46, 1); out.sweeps.push({ it, c: box(it, 0, 0.52, 0, 5.6, 0.58, 0.58, { moving: true, surface: "wood" }), a: 0 }); }
    else if (t === "tree") post(it, 0.3, 2.4); else if (t === "lamp") post(it, 0.16, 2.6); else if (t === "crystal") post(it, 0.55, 1.5); else if (t === "fence") box(it, 0, 0.5, 0, 2, 1, 0.16, { surface: "wood" }); else if (t === "check") post(it, 0.1, 1.9);
  }
  return out;
}
