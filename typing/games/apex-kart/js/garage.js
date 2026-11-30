// Apex Kart Racing — the Apex Garage: a real 3D workshop where you pick and customize your kart.
// The kart on the turntable is built with the SAME code as in races, so what you see is what you drive.
// Drag (mouse or finger) to spin the turntable. Every change saves automatically (save.js "loadouts").
import * as THREE from "../lib/three.module.min.js";
import * as TX from "./textures.js";
import { buildKart, poseKart, buildDriver, disposeKart } from "./kart-model.js";

const V3 = THREE.Vector3;
export const PALETTE = ["#1f6bff", "#3ab8ff", "#e3121c", "#ff7a1a", "#ffc23a", "#2fa84a", "#7fd8ff", "#8a2be2", "#ff5aa8", "#ffffff", "#c9d2de", "#2a2f3a", "#121216", "#6a4a2a", "#14306a", "#00c2a8"];
export const RIMS = ["#d8dde6", "#ffc23a", "#121216", "#e3121c", "#1f6bff", "#2fa84a", "#ff5aa8", "#3ab8ff"];
export const GLOWS = [null, "#3ab8ff", "#ff3a8a", "#2fff8a", "#ffc23a", "#b84cff", "#ffffff"];
export const BOOSTS = [null, "#ff7a1a", "#2fff8a", "#ff3a8a", "#ffd23a", "#ffffff", "#b84cff"];
export const FINISHES = { gloss: "Gloss", matte: "Matte", metal: "Metallic" };
export const HORNS = ["Beep-beep", "Rising toot", "Bike bell", "Big honk"];

export function defaultLoadout(vehicle, driver) {
  const p = vehicle.paint || driver.paint;
  return { paint: [p[0], p[1], p[2]], finish: "gloss", rim: null, glow: null, boost: null, number: driver.number || 1, horn: 0 };
}
export function getLoadout(D, vehicle, driver) {
  D.loadouts = D.loadouts || {};
  const lo = D.loadouts[vehicle.id];
  return lo ? { ...defaultLoadout(vehicle, driver), ...lo } : defaultLoadout(vehicle, driver);
}

// Apply the extras that aren't part of the body build: rim colour and underglow (own copies, so other karts don't change)
export function applyLoadout(model, lo) {
  const u = model.userData;
  if (lo.rim) {
    const rim = u.mats.rim.clone(); rim.color.set(lo.rim); rim.userData.own = true;
    model.traverse((o) => { if (o.isMesh && o.material === u.mats.rim) o.material = rim; });
  }
  if (lo.glow) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); const g = x.createRadialGradient(64, 64, 6, 64, 64, 64);
    g.addColorStop(0, lo.glow); g.addColorStop(0.5, lo.glow + "88"); g.addColorStop(1, lo.glow + "00"); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5 }); mat.userData.own = true;
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.6), mat); glow.rotation.x = -Math.PI / 2; glow.position.y = 0.05; glow.renderOrder = 2; model.add(glow);
    const strip = u.mats.glow.clone(); strip.color.set(lo.glow); strip.emissive.set(lo.glow); strip.userData.own = true;
    model.traverse((o) => { if (o.isMesh && o.material === u.mats.glow) o.material = strip; });
  }
  return model;
}

// ---------------------------------------------------------------- the 3D workshop
function canvasTex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export class Garage {
  constructor(renderer, gfx) {
    this.r = renderer; this.gfx = gfx;
    const s = this.scene = new THREE.Scene();
    s.background = new THREE.Color(0x161b26);
    s.fog = new THREE.Fog(0x161b26, 34, 80);
    this.group = new THREE.Group(); s.add(this.group);
    this.buildRoom();
    // reflections: bake the room (light strips, signs) into an environment map, so paint and floor shine
    const pm = new THREE.PMREMGenerator(renderer); this.envRT = pm.fromScene(s, 0.02); pm.dispose(); s.environment = this.envRT.texture;
    this.camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
    this.yaw = -0.6; this.spinV = 0.25; this.drag = null; this.kart = null; this.driver = null;
  }

  buildRoom() {
    const g = this.group, add = (m) => { m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    // floor: dark, polished, with a painted hex pattern
    const floorTex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = "#1a1e28"; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(120,150,200,.10)"; x.lineWidth = 2;
      for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) { const cx = i * 64 + (j % 2) * 32, cy = j * 56; x.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; x.lineTo(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34); } x.closePath(); x.stroke(); }
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(10, 10);
    const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshPhysicalMaterial({ map: floorTex, roughness: 0.16, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05 })));
    floor.rotation.x = -Math.PI / 2;
    // turntable with glowing rings
    const deck = add(new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.28, 64), new THREE.MeshStandardMaterial({ color: 0x2a303c, metalness: 0.85, roughness: 0.28 }))); deck.position.y = 0.14;
    this.deck = deck;
    const ring = (r, col, y) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 96), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 3 })); m.rotation.x = Math.PI / 2; m.position.y = y; g.add(m); return m; };
    ring(3.55, 0xff8a1a, 0.27); ring(3.95, 0xff8a1a, 0.02); ring(2.6, 0x3a8bff, 0.29);
    // back wall with the big sign, team banners and checkered flags
    const wallTex = TX.panels("#3a4150", "#262b36"); wallTex.repeat.set(6, 2); wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
    const wall = add(new THREE.Mesh(new THREE.BoxGeometry(44, 14, 0.6), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.6, metalness: 0.3 }))); wall.position.set(0, 7, -13);
    const sign = TX.banner([{ t: "APEX GARAGE", size: 150 }], { w: 2048, h: 320, bg: ["#0d1424", "#16233f", "#0d1424"] });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), new THREE.MeshStandardMaterial({ map: sign, emissive: 0xffffff, emissiveMap: sign, emissiveIntensity: 1.3 })); sm.position.set(0, 8.2, -12.65); g.add(sm);
    const bannerTex = TX.banner([{ t: "A", size: 300 }], { w: 256, h: 512, bg: ["#c8102e", "#ff3a3a"] });
    for (const x of [-15, -10, 10, 15]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 5), new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide, roughness: 0.6 })); b.position.set(x, 8, -12.6); g.add(b); }
    const chk = TX.checker(8, 8); for (const x of [-12.5, 12.5]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshStandardMaterial({ map: chk, side: THREE.DoubleSide })); f.position.set(x, 9.5, -12.6); g.add(f); }
    // ceiling light strips (they show up as reflections on the paint)
    const lamp = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeaf2ff, emissiveIntensity: 3.5 });
    for (let i = -2; i <= 2; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 9), lamp); l.position.set(i * 4.5, 11.5, -2); g.add(l); }
    for (const z of [-9, 5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(20, 0.1, 0.4), lamp); l.position.set(0, 11.5, z); g.add(l); }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.8 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 12, -1); g.add(ceil);
    // left side: tool cabinets, workbench, wall of tools, tire rack
    const cabTex = canvasTex(256, 256, (x, w, h) => { x.fillStyle = "#c8202a"; x.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { x.fillStyle = "#a8141e"; x.fillRect(8, 10 + i * 40, w - 16, 32); x.fillStyle = "#d8dde6"; x.fillRect(w / 2 - 30, 24 + i * 40, 60, 5); } });
    const cabMat = new THREE.MeshStandardMaterial({ map: cabTex, metalness: 0.4, roughness: 0.35 });
    for (let i = 0; i < 3; i++) { const c = add(new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 1.1), cabMat)); c.position.set(-13 + i * 2, 1.1, -11.8); }
    const bench = add(new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.15, 1.4), new THREE.MeshStandardMaterial({ color: 0x8a6a46, roughness: 0.7 }))); bench.position.set(-6.5, 1.05, -11.9);
    for (const x of [-8.5, -4.5]) { const leg = add(new THREE.Mesh(new THREE.BoxGeometry(0.15, 1, 1.2), new THREE.MeshStandardMaterial({ color: 0x3a3f48, metalness: 0.7 }))); leg.position.set(x, 0.5, -11.9); }
    const peg = canvasTex(512, 256, (x, w, h) => { x.fillStyle = "#3a404c"; x.fillRect(0, 0, w, h); x.fillStyle = "#2a2f38"; for (let j = 8; j < h; j += 18) for (let i = 8; i < w; i += 18) x.fillRect(i, j, 4, 4); x.strokeStyle = "#c9d2de"; x.lineWidth = 7; x.lineCap = "round"; const tool = (a, b, c2, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke(); }; for (let i = 0; i < 9; i++) { const X = 40 + i * 52; tool(X, 50, X, 150 + (i % 3) * 20); x.beginPath(); x.arc(X, 50, 12, 0, Math.PI * 2); x.stroke(); } });
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), new THREE.MeshStandardMaterial({ map: peg, roughness: 0.6, metalness: 0.4 })); pb.position.set(-6.5, 3.2, -12.65); g.add(pb);
    const tire = new THREE.MeshStandardMaterial({ map: TX.tread(), color: 0x2a2a2e, roughness: 0.85 });
    const tg = new THREE.TorusGeometry(0.42, 0.18, 10, 24);
    const tr = new THREE.InstancedMesh(tg, tire, 16); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 16; i++) { m4.compose(new V3(-16.5, 0.25 + (i % 8) * 0.38, -8 + Math.floor(i / 8) * 1.2), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), new V3(1, 1, 1)); tr.setMatrixAt(i, m4); }
    tr.castShadow = true; g.add(tr);
    // right side: trophy cabinet with gold cups
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xaaccff, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1 });
    const cab = new THREE.Mesh(new THREE.BoxGeometry(5, 4, 1.2), glass); cab.position.set(10, 2.6, -12); g.add(cab);
    const shelf = new THREE.MeshStandardMaterial({ color: 0x2a2f3a, metalness: 0.6, roughness: 0.4 });
    for (const y of [1.2, 2.6, 4.0]) { const sh = new THREE.Mesh(new THREE.BoxGeometry(5, 0.08, 1.1), shelf); sh.position.set(10, y, -12); g.add(sh); }
    const gold = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 1, roughness: 0.18 }), silver = new THREE.MeshStandardMaterial({ color: 0xd8dde6, metalness: 1, roughness: 0.2 }), bronze = new THREE.MeshStandardMaterial({ color: 0xc8823a, metalness: 1, roughness: 0.25 });
    const cupG = new THREE.LatheGeometry([[0, 0], [0.22, 0.02], [0.08, 0.12], [0.07, 0.34], [0.14, 0.4], [0.3, 0.62], [0.32, 0.86], [0.29, 0.88]].map(([a, b]) => new THREE.Vector2(a, b)), 24);
    [[gold, 8.5, 1.24], [silver, 10, 1.24], [bronze, 11.5, 1.24], [gold, 9.2, 2.64], [gold, 10.8, 2.64], [silver, 10, 4.04]].forEach(([m, x, y]) => { const c = new THREE.Mesh(cupG, m); c.position.set(x, y, -12); c.castShadow = true; g.add(c); });
    // big garage door on the right, open to a sunny track outside
    const outside = canvasTex(1024, 512, (x, w, h) => {
      const sky = x.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#3a7ad0"); sky.addColorStop(0.55, "#bfe0ff"); sky.addColorStop(0.56, "#4f9c3a"); sky.addColorStop(1, "#2f6a28"); x.fillStyle = sky; x.fillRect(0, 0, w, h);
      x.fillStyle = "#8aa6c0"; x.beginPath(); x.moveTo(0, 290); for (let i = 0; i <= 12; i++) x.lineTo(i * 90, 200 + Math.sin(i * 1.7) * 60); x.lineTo(w, 290); x.fill();
      x.fillStyle = "#5a8c3a"; x.beginPath(); x.moveTo(0, 300); for (let i = 0; i <= 20; i++) x.lineTo(i * 55, 262 + Math.sin(i * 2.3) * 18); x.lineTo(w, 300); x.fill();
      x.strokeStyle = "#e8e0d0"; x.lineWidth = 18; x.beginPath(); x.moveTo(100, 440); x.bezierCurveTo(400, 330, 700, 470, 980, 360); x.stroke(); x.strokeStyle = "#555a64"; x.lineWidth = 12; x.stroke();
    });
    const door = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: outside })); door.position.set(21.6, 3.5, -3); door.rotation.y = -Math.PI / 2; g.add(door);
    const sideWall = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.6, metalness: 0.3 });
    for (const [z, w] of [[-11.5, 3], [7.5, 7]]) { const sw = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, w), sideWall)); sw.position.set(22, 7, z); }
    const top = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 7, 14), sideWall)); top.position.set(22, 10.5, -3);
    const leftWall = add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, 30), sideWall)); leftWall.position.set(-18, 7, -1);
    // vehicle lift with a kart frame raised up (background detail)
    const lift = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 0.6, roughness: 0.4 });
    for (const x of [-13.8, -10.2]) { const p = add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 0.4), lift)); p.position.set(x, 2.25, -3.5); }
    const arm = add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 2.4), lift)); arm.position.set(-12, 2.4, -3.5);
    this.liftSpot = new V3(-12, 2.5, -3.5);
    // side display platforms for two more karts
    this.sideSpots = [new V3(-7, 0, -7.5), new V3(8, 0, -6.5)];
    for (const p of this.sideSpots) { const d = add(new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 0.2, 48), new THREE.MeshStandardMaterial({ color: 0x2a303c, metalness: 0.8, roughness: 0.3 }))); d.position.set(p.x, 0.1, p.z); const rr = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.04, 6, 64), new THREE.MeshStandardMaterial({ color: 0x3a8bff, emissive: 0x3a8bff, emissiveIntensity: 2.5 })); rr.rotation.x = Math.PI / 2; rr.position.set(p.x, 0.21, p.z); g.add(rr); }
    // lights
    g.add(new THREE.HemisphereLight(0xdfe8ff, 0x3a4050, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 3.4); key.position.set(6, 12, 8); key.castShadow = !!this.gfx.shadows; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); key.shadow.bias = -0.0005; g.add(key);
    const warm = new THREE.PointLight(0xff9a40, 40, 18, 2); warm.position.set(-6, 5, 2); g.add(warm);
    const cool = new THREE.PointLight(0x4a8bff, 40, 18, 2); cool.position.set(7, 4, 3); g.add(cool);
  }

  // put a kart on the turntable (and the driver standing next to it)
  setKart(vehicle, driver, lo) {
    if (this.kart) { this.scene.remove(this.kart); disposeKart(this.kart); }
    const m = buildKart({ driver, body: vehicle.body, paint: lo.paint, number: lo.number, finish: lo.finish });
    applyLoadout(m, lo); m.position.y = 0.28; m.rotation.y = this.yaw;
    poseKart(m, { bounce: 0, lean: 0, steer: 0, spin: 0, slide: 0, hop: 0 }, { time: 0 }, 0);
    m.userData.driver.visible = false; // the driver stands beside the kart instead
    this.scene.add(m); this.kart = m;
    if (!this.driver || this.driverId !== driver.id) this.setDriver(driver);
  }
  setDriver(driver) {
    if (this.driver) { this.scene.remove(this.driver); this.driver.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
    const d = buildDriver(driver), dd = d.userData;
    // legs and shoes for standing (the race model only needs a seated upper body)
    const suit = dd.torso.material, shoe = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.5 });
    for (const s of [1, -1]) {
      const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.42, 4, 10), suit); leg.position.set(s * 0.11, -0.2, 0); leg.castShadow = true; d.add(leg);
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.26), shoe); sh.position.set(s * 0.11, -0.47, 0.04); sh.castShadow = true; d.add(sh);
    }
    // arms crossed in a confident pose
    const place = (mesh, a, b) => { const dir = new V3().subVectors(b, a), L = dir.length(); mesh.position.addVectors(a, b).multiplyScalar(0.5); mesh.quaternion.setFromUnitVectors(new V3(0, 1, 0), dir.normalize()); mesh.scale.set(1, Math.max(0.05, L - 0.12), 1); };
    for (const arm of dd.arms) {
      const sh = new V3(arm.s * 0.24, 0.48, 0.02), el = new V3(arm.s * 0.3, 0.3, 0.14), hand = new V3(-arm.s * 0.12, 0.36, 0.2);
      place(arm.up, sh, el); place(arm.lo, el, hand); arm.hand.position.copy(hand);
    }
    d.scale.setScalar(1.25); d.position.set(4.0, 0.55 * 1.25, 0.8); d.rotation.y = -0.6;
    this.scene.add(d); this.driver = d; this.driverId = driver.id;
  }
  setSide(list) { // other karts parked on the side platforms and the lift
    for (const k of this.sideKarts || []) { this.scene.remove(k); disposeKart(k); }
    this.sideKarts = list.slice(0, 3).map((it, i) => {
      const m = buildKart({ driver: it.driver, body: it.vehicle.body, paint: it.vehicle.paint || it.driver.paint, number: it.driver.number });
      m.userData.driver.visible = false;
      const p = i < 2 ? this.sideSpots[i] : this.liftSpot; m.position.copy(p); m.position.y += i < 2 ? 0.2 : 0; m.rotation.y = i === 0 ? 0.7 : i === 1 ? -0.8 : 0.3;
      poseKart(m, { bounce: 0, lean: 0, steer: 0.2, spin: 0, slide: 0, hop: 0 }, { time: 0 }, 0);
      this.scene.add(m); return m;
    });
  }

  pointer(type, x) { // drag to spin
    if (type === "down") { this.drag = x; this.spinV = 0; }
    else if (type === "move" && this.drag !== null) { const d = (x - this.drag) * 0.008; this.yaw += d; this.spinV = d * 30; this.drag = x; }
    else if (type === "up") { this.drag = null; }
  }

  update(dt, t, w, h) {
    if (this.drag === null) { this.spinV += (0.25 - this.spinV) * Math.min(1, dt * 0.8); this.yaw += this.spinV * dt; }
    if (this.kart) { this.kart.rotation.y = this.yaw; this.deck.rotation.y = this.yaw; }
    // camera: slow gentle sway; on wide screens the kart sits left of centre so the panels don't cover it
    const c = this.camera; c.aspect = w / h;
    const wide = w / h > 1.2;
    c.position.set(Math.sin(t * 0.15) * 0.5 + (wide ? 1.4 : 0.6), 2.3 + Math.sin(t * 0.2) * 0.1, wide ? 8.2 : 7.6);
    c.lookAt(wide ? 1.6 : 0.8, wide ? 0.9 : 0.4, 0); c.fov = wide ? 38 : 50; c.updateProjectionMatrix();
    if (this.driver) this.driver.userData.head.rotation.y = Math.sin(t * 0.7) * 0.25;
  }

  dispose() {
    if (this.kart) disposeKart(this.kart); for (const k of this.sideKarts || []) disposeKart(k);
    this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    this.envRT.dispose();
  }
}
