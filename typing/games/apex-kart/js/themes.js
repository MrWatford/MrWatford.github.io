// Apex Kart Racing — track-specific scenery. Each theme builds the buildings and props for one track.
import * as THREE from "../lib/three.module.min.js";
import * as TX from "./textures.js";
import { TIME, buildGrandstand, buildTrees, treeSpots, at, mergeGeos } from "./scenery.js";

const V3 = THREE.Vector3;
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const idxNear = (T, x, z) => Math.round(T.atOf({ near: [x, z] }) * T.N);

// waving flag/banner material (vertex shader ripple)
function flagMat(tex) {
  const m = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.6 });
  m.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float w = uv.x; transformed.z += sin(time * 4.0 + uv.x * 6.0 + position.y * 0.5 + modelMatrix[3].x * 0.1) * 0.18 * w;"); };
  return m;
}

// ---------------------------------------------------------------- start gantry with start lights
function buildGantry(group, T) {
  const f = T.frameAt(0, 0), run = T.runoff[1];
  const span = T.halfWidth * 2 + T.runoff[0] + T.runoff[1] + 2;
  const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.7, roughness: 0.35 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1650d0, metalness: 0.3, roughness: 0.35 });
  for (const s of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.4, 12, 1.4), steel); tower.position.set(s * span / 2, 6, 0); tower.castShadow = true; g.add(tower);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.8), blue); cap.position.set(s * span / 2, 12.2, 0); g.add(cap);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.4, 3.6, 1.0), steel); beam.position.set(0, 10.2, 0); beam.castShadow = true; g.add(beam);
  const front = TX.banner([{ t: "APEX SPEEDWAY", size: 120 }, { t: "CHAMPIONSHIP SERIES", size: 64, color: "#ffd23a" }], { w: 2048, h: 256, bg: ["#0a2266", "#1466ff", "#0a2266"], checker: true });
  for (const zz of [0.52, -0.52]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(span + 1, 3.3), new THREE.MeshStandardMaterial({ map: front, emissive: 0xffffff, emissiveMap: front, emissiveIntensity: 0.6, roughness: 0.4 }));
    p.position.set(0, 10.2, zz); if (zz < 0) p.rotation.y = Math.PI; g.add(p);
  }
  // five start lights hanging under the beam (face the grid = backwards along the track)
  const lights = [];
  const housing = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.5;
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.5), housing); box.position.set(x, 7.3, -0.3); g.add(box);
    const lamps = [];
    for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 7.75 - j * 0.85, -0.56); l.rotation.y = Math.PI; g.add(l); lamps.push(l); }
    lights.push(lamps);
  }
  return {
    set(n, go) { // n = how many red columns lit (0..5); go = all green
      lights.forEach((lamps, i) => lamps.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); }));
    },
  };
}

// ---------------------------------------------------------------- pit building + control tower (infield side of the main straight)
function buildPits(group, T, from, to, side) {
  const glassTex = TX.panels("#dfe6ef", "#9aa6b8", true);
  const wallMat = new THREE.MeshStandardMaterial({ map: glassTex, roughness: 0.4, metalness: 0.3 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1a4fc8, metalness: 0.4, roughness: 0.35 });
  const garageMat = new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.7 });
  const lit = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xdde8ff, emissiveIntensity: 1.6 });
  const run = side < 0 ? T.runoff[0] : T.runoff[1];
  const a = T.frameAt(from * T.ds, 0), b = T.frameAt(to * T.ds, 0);
  const len = Math.hypot(b.x - a.x, b.z - a.z); const mid = T.frameAt(((from + to) / 2) * T.ds, 0);
  const off = side * (T.HW[mid.i] + run + 16);
  const cx = (a.x + b.x) / 2 + mid.rx * off, cz = (a.z + b.z) / 2 + mid.rz * off, y = mid.y;
  const g = new THREE.Group(); g.position.set(cx, y, cz); g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z); group.add(g);
  const body = new THREE.Mesh(new THREE.BoxGeometry(22, 9, len), wallMat); body.position.y = 4.5; body.castShadow = body.receiveShadow = true; g.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(26, 0.8, len + 4), roofMat); roof.position.set(-side * 2, 9.4, 0); roof.castShadow = true; g.add(roof);
  // garage doors facing the track, each with a team colour stripe and light
  const teamCols = [0x1f6bff, 0xe3121c, 0x8a2be2, 0xffb81c, 0x7fd8ff, 0x1d3f9e, 0x2fa84a, 0x14306a];
  const n = Math.floor(len / 9);
  for (let i = 0; i < n; i++) {
    const z = -len / 2 + 4.5 + i * 9;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 7), garageMat); door.position.set(-side * 11.05, 2.1, z); g.add(door);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 7.4), new THREE.MeshStandardMaterial({ color: teamCols[i % 8], roughness: 0.4 })); strip.position.set(-side * 11.1, 4.6, z); g.add(strip);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.15, 6), lit); lamp.position.set(-side * 11.2, 4.25, z); g.add(lamp);
  }
  // pit wall with a little pit lane in front
  const pitLane = new THREE.Mesh(new THREE.PlaneGeometry(10, len), new THREE.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.9 })); pitLane.rotation.x = -Math.PI / 2; pitLane.position.set(-side * 16, 0.02, 0); pitLane.receiveShadow = true; g.add(pitLane);
  // control tower (like a lighthouse of racing) at the start end
  const tower = new THREE.Group(); tower.position.set(side * 4, 0, len / 2 - 14); g.add(tower);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4, 26, 24), new THREE.MeshStandardMaterial({ color: 0xe8ecf2, roughness: 0.5 })); shaft.position.y = 13; shaft.castShadow = true; tower.add(shaft);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 5, 6, 24), new THREE.MeshPhysicalMaterial({ color: 0x5a8ad8, metalness: 0.6, roughness: 0.08, clearcoat: 1 })); cab.position.y = 29; cab.castShadow = true; tower.add(cab);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(7.2, 4, 24), roofMat); cap.position.y = 34; tower.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.25, 8, 40), new THREE.MeshStandardMaterial({ color: 0xffc23a, emissive: 0xffa010, emissiveIntensity: 1.2 })); ring.rotation.x = Math.PI / 2; ring.position.y = 26; tower.add(ring);
  const logo = TX.banner([{ t: "A", size: 220 }], { w: 256, h: 256, bg: ["#1466ff", "#0a2266"] });
  for (let i = 0; i < 4; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), new THREE.MeshStandardMaterial({ map: logo, emissive: 0xffffff, emissiveMap: logo, emissiveIntensity: 0.5 })); const a2 = i * Math.PI / 2; p.position.set(Math.sin(a2) * 3.25, 19, Math.cos(a2) * 3.25); p.rotation.y = a2; tower.add(p); }
  return [cx, cz, len / 2 + 10, 30, g.rotation.y];
}

// ---------------------------------------------------------------- tall stadium light towers
function lightTower(group, x, y, z, face) {
  const steel = new THREE.MeshStandardMaterial({ color: 0x8892a2, metalness: 0.8, roughness: 0.35 });
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = face; group.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.7, 34, 10), steel); pole.position.y = 17; pole.castShadow = true; g.add(pole);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 0.5), steel); frame.position.set(0, 35, 0.3); frame.rotation.x = -0.35; g.add(frame);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 2.2 });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.5, 12), lampMat); l.position.set(-2.4 + i * 1.6, 34 + j * 1.2 - 1.1, 0.6 + j * 0.42); l.rotation.x = -0.35; g.add(l); }
}

// ---------------------------------------------------------------- airship
function buildAirship(group) {
  const g = new THREE.Group(); group.add(g);
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * 7 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 0.4), (t - 0.5) * 40)); }
  const tex = TX.banner([{ t: "APEX", size: 150 }], { w: 1024, h: 256, bg: ["#e8ecf2", "#ffffff"], checker: false });
  const hullTex = document.createElement("canvas"); hullTex.width = 1024; hullTex.height = 512; const c = hullTex.getContext("2d");
  c.fillStyle = "#f4f6fa"; c.fillRect(0, 0, 1024, 512); c.fillStyle = "#1466ff"; c.fillRect(0, 300, 1024, 40); c.fillStyle = "#ffc23a"; c.fillRect(0, 345, 1024, 14);
  c.font = 'italic 150px "Russo One", "Arial Black"'; c.textAlign = "center"; c.fillStyle = "#1240b0";
  c.save(); c.translate(256, 230); c.rotate(-Math.PI / 2); c.restore();
  for (const x of [256, 768]) { c.save(); c.translate(x, 210); c.scale(1, 1); c.fillText("APEX", 0, 50); c.restore(); }
  const ht = new THREE.CanvasTexture(hullTex); ht.colorSpace = THREE.SRGBColorSpace;
  const hull = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ map: ht, roughness: 0.4, metalness: 0.1 }));
  hull.rotation.z = Math.PI / 2; hull.rotation.x = Math.PI / 2; hull.material.map.rotation = 0; g.add(hull);
  hull.rotation.set(0, 0, Math.PI / 2); hull.rotateY(Math.PI / 2);
  const gond = new THREE.Mesh(new THREE.CapsuleGeometry(1.4, 5, 4, 12), new THREE.MeshStandardMaterial({ color: 0x1a2a4a, roughness: 0.4 })); gond.rotation.z = Math.PI / 2; gond.position.y = -7.5; g.add(gond);
  const finMat = new THREE.MeshStandardMaterial({ color: 0x1466ff, roughness: 0.4 });
  for (let i = 0; i < 4; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 5), finMat); fin.position.x = -17; fin.rotation.x = i * Math.PI / 2; fin.translateY(5); g.add(fin); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = false; });
  return g;
}

// ---------------------------------------------------------------- big screen
function bigScreen(group, x, y, z, face) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = face; group.add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x20242c, metalness: 0.6, roughness: 0.4 });
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1, 14, 1), steel); leg.position.set(s * 9, 7, -0.5); g.add(leg); }
  const frame = new THREE.Mesh(new THREE.BoxGeometry(22, 12, 1.2), steel); frame.position.y = 18; frame.castShadow = true; g.add(frame);
  const c = document.createElement("canvas"); c.width = 1024; c.height = 512;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(20.6, 10.6), new THREE.MeshBasicMaterial({ map: tex, toneMapped: true })); scr.position.set(0, 18, 0.62); g.add(scr);
  const draw = (lines) => {
    const x = c.getContext("2d"); const gr = x.createLinearGradient(0, 0, 1024, 512); gr.addColorStop(0, "#06122e"); gr.addColorStop(1, "#103a9a"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
    x.fillStyle = "rgba(255,255,255,.05)"; for (let i = 0; i < 512; i += 4) x.fillRect(0, i, 1024, 1);
    x.textAlign = "center"; x.fillStyle = "#fff"; x.font = 'italic 120px "Russo One", "Arial Black"'; x.fillText(lines[0], 512, 220);
    x.fillStyle = "#ffc23a"; x.font = 'italic 64px "Russo One", "Arial Black"'; x.fillText(lines[1] || "", 512, 330);
    tex.needsUpdate = true;
  };
  draw(["APEX", "RACE. DRIFT. DOMINATE."]);
  return { draw };
}

// ================================================================ APEX SPEEDWAY
export function buildSpeedway(scene, T, terrain, gfx) {
  const group = new THREE.Group(); scene.add(group);
  const excite = { value: 0.3 };
  const avoid = [];
  const i0 = (x, z) => idxNear(T, x, z);
  // grandstands: main straight (outside = right side), turn 1, the hairpin, and the back sweeper
  const stands = [
    { from: i0(0, -255), to: i0(0, 95), side: 1, rows: 18 },
    { from: i0(28, 205), to: i0(150, 238), side: 1, rows: 13 },
    { from: i0(150, -280), to: i0(30, -292), side: 1, rows: 12 },
    { from: i0(196, 160), to: i0(185, 95), side: 1, rows: 10 },
  ];
  let people = 0;
  stands.forEach((s, n) => {
    let { from, to } = s; if (to < from) to += T.N;
    const res = buildGrandstand(group, T, terrain, { ...s, from, to, crowd: gfx.crowd, seed: 11 + n * 7, excite });
    avoid.push(res.rect); people += res.count;
  });
  // pits + tower on the infield side of the main straight
  avoid.push(buildPits(group, T, i0(0, -200) - T.N, i0(0, 60), -1));
  const gantry = buildGantry(group, T);
  // light towers spaced around the outside
  for (let i = 0; i < T.N; i += 160) {
    const f = T.frameAt(i * T.ds, T.HW[i] + T.runoff[1] + 26);
    lightTower(group, f.x, terrain.heightAt(f.x, f.z), f.z, f.yaw - Math.PI / 2);
  }
  // flags along the top of the main stand
  const flagTexA = TX.banner([{ t: "APEX", size: 90 }], { w: 256, h: 512, bg: ["#1466ff", "#0a2266"] });
  const flagTexB = TX.banner([{ t: "A", size: 200, color: "#1466ff" }], { w: 256, h: 512, bg: ["#ffffff", "#e8ecf2"] });
  const fa = flagMat(flagTexA), fb = flagMat(flagTexB), pole = new THREE.MeshStandardMaterial({ color: 0xdde2ea, metalness: 0.7, roughness: 0.3 });
  for (let i = i0(0, -240) - T.N, n = 0; i < i0(0, 80); i += 18, n++) {
    const k = T.wrapI(i), f = T.frameAt(k * T.ds, -(T.HW[k] + T.runoff[0] + 2.5));
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 9, 6), pole); p.position.set(f.x, f.y + 4.5, f.z); group.add(p);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.2, 8, 4), n % 2 ? fa : fb); fl.position.set(f.x + f.tx * 0.85, f.y + 7.2, f.z + f.tz * 0.85); fl.rotation.y = f.yaw + Math.PI / 2; group.add(fl);
  }
  // big screen beside turn 1, airship circling overhead
  const t1 = T.frameAt(idxNear(T, 60, 200) * T.ds, -(T.HW[0] + T.runoff[0] + 30));
  const screen = bigScreen(group, t1.x, terrain.heightAt(t1.x, t1.z), t1.z, t1.yaw + Math.PI / 2 + 0.6);
  const ship = buildAirship(group);
  // trees (the outfield and the distant hills)
  const sc = T.def.scale || 1; for (const L of T.def.lakes || []) avoid.push([L[0] * sc, L[1] * sc, L[2] * sc + 6, L[3] * sc + 6, 0]);
  const spots = treeSpots(T, terrain, { count: Math.round(3800 * gfx.trees), size: 2300, cx: 120, cz: -40, avoid, gap: 14, seed: 4 });
  buildTrees(group, spots, { shadows: gfx.shadows >= 2048, seed: 8 });
  // a few infield decorations: giant tyre stacks and a trophy statue
  const tyre = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.85 }), red = new THREE.MeshStandardMaterial({ color: 0xd8202a, roughness: 0.6 });
  const stackG = mergeGeos([0, 1, 2, 3].map((j) => at(new THREE.TorusGeometry(0.42, 0.2, 8, 16), 0, 0.2 + j * 0.38, 0, Math.PI / 2)));
  const stacks = []; for (let i = 0; i < T.N; i += 23) if (Math.abs(T.K[i]) > 0.012) for (const s of [-1, 1]) { const f = T.frameAt(i * T.ds, s * (T.HW[i] + (s < 0 ? T.runoff[0] : T.runoff[1]) - 0.6)); stacks.push(f); }
  const ims = new THREE.InstancedMesh(stackG, tyre, stacks.length), mtx = new THREE.Matrix4();
  stacks.forEach((f, i) => { mtx.makeTranslation(f.x, f.y, f.z); ims.setMatrixAt(i, mtx); }); ims.castShadow = true; group.add(ims);
  // trophy statue in the infield near the hairpin
  const tf = T.frameAt(idxNear(T, 40, -270) * T.ds, -(T.HW[0] + T.runoff[0] + 28));
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc23a, metalness: 1, roughness: 0.18 });
  const trophy = new THREE.Group(); trophy.position.set(tf.x, terrain.heightAt(tf.x, tf.z), tf.z); group.add(trophy);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4, 5, 3, 8), new THREE.MeshStandardMaterial({ color: 0x2a2f3a, roughness: 0.5 })); base.position.y = 1.5; trophy.add(base);
  const cup = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [1.6, 0.2], [0.6, 1.2], [0.5, 3.4], [1.0, 4.0], [3.0, 6.5], [3.4, 9.2], [3.1, 9.4]].map(([a, b]) => new THREE.Vector2(a, b)), 32), gold);
  cup.position.y = 3; cup.castShadow = true; trophy.add(cup);
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.28, 8, 18, Math.PI * 1.2), gold); h.position.set(s * 3.2, 10, 0); h.rotation.z = s > 0 ? -1.2 : Math.PI + 1.2 - Math.PI * 0.2; trophy.add(h); }
  avoid.push([tf.x, tf.z, 12, 12, 0]);
  // Easter egg: a little voxel Blockhaven-style tree on the infield (a nod to another arcade game)
  const vf = T.frameAt(idxNear(T, 120, 100) * T.ds, -(T.HW[0] + T.runoff[0] + 22));
  const vox = new THREE.Group(); vox.position.set(vf.x, terrain.heightAt(vf.x, vf.z), vf.z); group.add(vox);
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.9 }), leaf = new THREE.MeshStandardMaterial({ color: 0x3fa142, roughness: 0.8 });
  for (let y = 0; y < 4; y++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), wood); b.position.y = 0.75 + y * 1.5; b.castShadow = true; vox.add(b); }
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) for (let y = 0; y < 2; y++) { if (Math.abs(x) + Math.abs(z) > 3 - y) continue; const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), leaf); b.position.set(x * 1.5, 6.75 + y * 1.5, z * 1.5); b.castShadow = true; vox.add(b); }

  return {
    group, gantry, screen, excite, people,
    update(t, focus) {
      const a = t * 0.025; ship.position.set(Math.sin(a) * 420 + 100, 110, Math.cos(a) * 420 - 40); ship.rotation.y = a + Math.PI;
    },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); },
  };
}

// ================================================================ PROVING GROUNDS (test track)
export function buildProving(scene, T, terrain, gfx) {
  const group = new THREE.Group(); scene.add(group);
  const avoid = [];
  const gantry = buildGantry(group, T);
  // hangars along the start straight
  const hangarMat = new THREE.MeshStandardMaterial({ map: TX.panels("#c7cfdb", "#8d97a6"), roughness: 0.6, metalness: 0.4 });
  for (let n = 0; n < 3; n++) {
    const f = T.frameAt((n * 60 - 80), -(T.HW[0] + T.runoff[0] + 22));
    const h = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 40, 24, 1, false, 0, Math.PI), hangarMat);
    h.rotation.set(0, f.yaw, Math.PI / 2); h.rotation.order = "YXZ"; h.position.set(f.x, terrain.heightAt(f.x, f.z), f.z); h.castShadow = true; h.receiveShadow = true;
    const g = new THREE.Group(); g.position.copy(h.position); g.rotation.y = f.yaw; h.position.set(0, 0, 0); h.rotation.set(Math.PI / 2, 0, Math.PI / 2); g.add(h); group.add(g);
    avoid.push([f.x, f.z, 30, 30, 0]);
  }
  // traffic cones along corners, tyre stacks
  const coneMat = new THREE.MeshStandardMaterial({ color: 0xff6a10, roughness: 0.5 });
  const coneG = mergeGeos([at(new THREE.ConeGeometry(0.28, 0.75, 12), 0, 0.42, 0), at(new THREE.BoxGeometry(0.6, 0.06, 0.6), 0, 0.03, 0)]);
  const cones = []; for (let i = 0; i < T.N; i += 7) if (Math.abs(T.K[i]) > 0.015) cones.push(T.frameAt(i * T.ds, -Math.sign(T.K[i]) * (T.HW[i] + 1.5)));
  const im = new THREE.InstancedMesh(coneG, coneMat, cones.length), m = new THREE.Matrix4(); cones.forEach((f, i) => { m.makeTranslation(f.x, f.y, f.z); im.setMatrixAt(i, m); }); im.castShadow = true; group.add(im);
  // signs explaining each section
  const signs = [["BOOST PAD", "drive over it!", [0, -60]], ["JUMP", "land for a mini boost", [0, 10]], ["DRIFT HERE", "hold SPACE + steer", [118, 90]], ["BIG JUMP", "", [170, 12]]];
  for (const [a, b, near] of signs) {
    const i = idxNear(T, near[0], near[1]), f = T.frameAt((i - 25) * T.ds, T.HW[i] + T.runoff[1] + 3);
    const tex = TX.banner([{ t: a, size: 100 }, ...(b ? [{ t: b, size: 56, color: "#ffd23a" }] : [])], { w: 1024, h: 384, bg: ["#0a2266", "#1466ff"] });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(8, 3), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.4 }));
    s.position.set(f.x, f.y + 4.5, f.z); s.rotation.y = f.yaw + Math.PI + 0.5; group.add(s);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 6), new THREE.MeshStandardMaterial({ color: 0x888888 })); post.position.set(f.x, f.y + 1.5, f.z); group.add(post);
  }
  const spots = treeSpots(T, terrain, { count: Math.round(900 * gfx.trees), size: 1300, cx: 120, cz: -20, avoid, gap: 12, seed: 6 });
  buildTrees(group, spots, { shadows: gfx.shadows >= 2048, seed: 2, pineShare: 0.7 });
  return { group, gantry, excite: { value: 0 }, people: 0, update() {}, screen: null, dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); } };
}

export const THEMES = { speedway: buildSpeedway, proving: buildProving };
