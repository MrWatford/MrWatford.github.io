// Roblux — Volt Circuit (arcade racing). One world module drives all three tracks (Harbor Sprint, Pine Ridge
// Loop, Neon Dunes): it builds the road, walls, terrain and themed scenery from the track data, puts the player's
// own avatar in their garage car, runs a countdown, laps, checkpoints, positions, computer rivals, results and
// rewards. Modes: "race" (vs computer racers) and "trial" (time trial, alone).
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { Track } from "../race/track.js";
import { TRACKS, RIVALS } from "../race/tracks.js";
import { Car, collideCars, CAR_BODIES } from "../race/car-physics.js";
import { Driver } from "../race/ai.js";
import { LapTracker, rank, ordinal } from "../race/race-logic.js";
import { buildCar, disposeCar, poseCar } from "../race/car-model.js";
import { garageById } from "../race/garage-data.js";
import { Avatar } from "../avatar/avatar.js";
import { fmtTime, el } from "../ui/ui.js";
import { SKIN_TONES } from "../avatar/catalog.js";

const V = THREE.Vector3;
const GATES = 10;

// ---------- painted road textures ----------
function asphaltTex(theme) {
  const W = 256, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d");
  x.fillStyle = theme === "dunes" ? "#3a3644" : "#45474f"; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const g = 50 + Math.random() * 40; x.fillStyle = `rgba(${g},${g},${g + 6},${0.25 + Math.random() * 0.3})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  x.fillStyle = "rgba(255,255,255,.85)"; for (let y = 0; y < H; y += 128) x.fillRect(W / 2 - 4, y + 20, 8, 70); // centre dashes
  x.fillStyle = "rgba(255,255,255,.8)"; x.fillRect(10, 0, 6, H); x.fillRect(W - 16, 0, 6, H);   // edge lines
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function stripeTex(a, b, n = 8) { const c = document.createElement("canvas"); c.width = 64; c.height = 256; const x = c.getContext("2d"); for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(0, i * 256 / n, 64, 256 / n); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function checkerTex() { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? "#111" : "#f4f4f4"; x.fillRect(i * 16, j * 16, 16, 16); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function bannerTex(text, bg, fg) { const c = document.createElement("canvas"); c.width = 1024; c.height = 160; const x = c.getContext("2d"); x.fillStyle = bg; x.fillRect(0, 0, 1024, 160); x.fillStyle = fg; x.font = "800 104px 'Baloo 2', sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 512, 86); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

const THEMES = {
  harbor: { atm: { top: 0x3d84e0, horizon: 0xbfe0ff, bottom: 0x9fc0e0, sunColor: 0xfff0d6, sunDir: [0.4, 0.6, 0.55], sunIntensity: 2.8, skyLight: 0xcfe6ff, groundLight: 0x8a8a6a, hemi: 1.0, fog: 0xcde6ff, fogNear: 90, fogFar: 420, exposure: 1.0, bloom: 0.08, bloomThreshold: 1.45, saturation: 1.08, contrast: 1.05, clouds: 0.8, envIntensity: 0.7 }, ground: 0x7fae52, wall: ["#e2453c", "#f4f1ea"], curb: ["#e2453c", "#f4f1ea"], banner: ["#1f8f8a", "#fff4dc"] },
  pine: { atm: { top: 0x4f8ad0, horizon: 0xd8ecf6, bottom: 0xa8c4d8, sunColor: 0xffefd0, sunDir: [-0.5, 0.55, 0.45], sunIntensity: 2.7, skyLight: 0xd6e8f4, groundLight: 0x6a7a4a, hemi: 1.0, fog: 0xc8dcea, fogNear: 70, fogFar: 360, exposure: 1.0, bloom: 0.08, bloomThreshold: 1.45, saturation: 1.06, contrast: 1.05, clouds: 0.9, envIntensity: 0.6 }, ground: 0x5f9a3c, wall: ["#f2b632", "#343a4a"], curb: ["#2fa86a", "#f4f1ea"], banner: ["#2f6a3a", "#fff4dc"] },
  dunes: { atm: { top: 0x1e1f5a, horizon: 0xff9a6a, bottom: 0x3a2a4a, sunColor: 0xffb08a, sunDir: [0.3, 0.18, -0.93], sunIntensity: 2.0, sunGlow: 1.6, skyLight: 0xc8a0e0, groundLight: 0x6a4a5a, hemi: 1.1, fog: 0xc87a8a, fogNear: 80, fogFar: 420, exposure: 1.1, bloom: 0.16, bloomThreshold: 1.05, saturation: 1.12, contrast: 1.06, clouds: 0.45, cloud: 0xffc8b0, cloudShade: 0x7a4a7a, envIntensity: 0.6 }, ground: 0xd9a86a, wall: ["#2a2440", "#3a3058"], curb: ["#ff4fd8", "#37f0ff"], banner: ["#2a1f5a", "#7ff2ff"], neon: true },
};

export function create(ctx) {
  const def = TRACKS[ctx.params?.def?.track] || TRACKS.harbor, theme = THEMES[def.theme], mode = ctx.params?.mode === "trial" ? "trial" : "race";
  const root = ctx.root, Q = ctx.quality, scatter = new K.Scatter(root, { shadows: Q.shadows }), own = [], anims = [];
  const keep = (m) => (own.push(m), m), add = (o) => (root.add(o), o);
  const T = new Track(def), L = T.length, wallLat = T.half + T.shoulder;
  const pads = def.pads.map((p) => ({ s: p.f * L, lat: p.lat, w: p.w, len: p.len }));

  // ---------- terrain height grid (blends into the road near the track) ----------
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity; for (let i = 0; i < T.n; i++) { minX = Math.min(minX, T.x[i]); maxX = Math.max(maxX, T.x[i]); minZ = Math.min(minZ, T.z[i]); maxZ = Math.max(maxZ, T.z[i]); }
  const M = 130, cell = 4, gx0 = Math.floor((minX - M) / cell) * cell, gz0 = Math.floor((minZ - M) / cell) * cell, gw = Math.ceil((maxX - minX + 2 * M) / cell) + 1, gh = Math.ceil((maxZ - minZ + 2 * M) / cell) + 1;
  const H = new Float32Array(gw * gh), base = baseHeight(def.theme), proj = {};
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
    const x = gx0 + i * cell, z = gz0 + j * cell; let bd = Infinity, by = 0;
    for (let k = 0; k < T.n; k += 3) { const d = (T.x[k] - x) ** 2 + (T.z[k] - z) ** 2; if (d < bd) { bd = d; by = T.y[k]; } }
    const d = Math.sqrt(bd), w = Math.min(1, Math.max(0, (d - wallLat - 2) / 26)), sm = w * w * (3 - 2 * w);
    H[j * gw + i] = by - 0.15 + (base(x, z, by) - by + 0.15) * sm;
  }
  const ground = (x, z) => { const fx = (x - gx0) / cell, fz = (z - gz0) / cell, i = Math.max(0, Math.min(gw - 2, Math.floor(fx))), j = Math.max(0, Math.min(gh - 2, Math.floor(fz))), tx = Math.min(1, Math.max(0, fx - i)), tz = Math.min(1, Math.max(0, fz - j)); const a = H[j * gw + i], b = H[j * gw + i + 1], c = H[(j + 1) * gw + i], d = H[(j + 1) * gw + i + 1]; return (a + (b - a) * tx) * (1 - tz) + (c + (d - c) * tx) * tz; };
  {
    const g = new THREE.PlaneGeometry((gw - 1) * cell, (gh - 1) * cell, gw - 1, gh - 1); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, uv = g.attributes.uv, col = new Float32Array(p.count * 3), C = new THREE.Color();
    for (let k = 0; k < p.count; k++) { const x = p.getX(k) + gx0 + (gw - 1) * cell / 2, z = p.getZ(k) + gz0 + (gh - 1) * cell / 2; p.setX(k, x); p.setZ(k, z); const y = ground(x, z); p.setY(k, y); uv.setXY(k, x / 6, z / 6); C.set(theme.ground).offsetHSL(0, 0, Math.sin(x * 0.05) * Math.cos(z * 0.04) * 0.04); col[k * 3] = C.r; col[k * 3 + 1] = C.g; col[k * 3 + 2] = C.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const gm = keep(new THREE.MeshStandardMaterial({ map: (def.theme === "dunes" ? K.mat("sand") : K.mat("grass")).map, normalMap: (def.theme === "dunes" ? K.mat("sand") : K.mat("grass")).normalMap, vertexColors: true, roughness: 0.95 }));
    const m = new THREE.Mesh(g, gm); m.receiveShadow = true; add(m);
  }

  // ---------- road, curbs, shoulders, walls ----------
  const road = keep(new THREE.MeshStandardMaterial({ map: keep(asphaltTex(def.theme)), roughness: 0.82 }));
  const curbMat = keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex(theme.curb[0], theme.curb[1], 8)), roughness: 0.6, emissive: theme.neon ? 0xffffff : 0x000000, emissiveIntensity: theme.neon ? 0.25 : 0 }));
  const shoulderMat = keep(new THREE.MeshStandardMaterial({ color: def.theme === "dunes" ? 0xb88a5a : 0x8a8a7a, roughness: 1 }));
  const wallMat = keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex(theme.wall[0], theme.wall[1], 4)), roughness: 0.55 }));
  const neonMat = theme.neon ? keep(new THREE.MeshStandardMaterial({ color: 0x7ff2ff, emissive: 0x37d6ff, emissiveIntensity: 2.4 })) : null;
  const neonMat2 = theme.neon ? keep(new THREE.MeshStandardMaterial({ color: 0xff8af0, emissive: 0xff3ad8, emissiveIntensity: 2.4 })) : null;
  function ribbon(lat0, lat1, yOff, mat, vScale, sideWall) {
    const step = 2, n = Math.ceil(L / step), pos = [], uvs = [], idx = [];
    for (let k = 0; k <= n; k++) { const s = k * step, a = T.pointAt(s, lat0), b = T.pointAt(s, lat1); if (sideWall) { pos.push(a.x, a.y + yOff[0], a.z, a.x, a.y + yOff[1], a.z); } else { pos.push(a.x, a.y + yOff, a.z, b.x, b.y + yOff, b.z); } uvs.push(0, s / vScale, 1, s / vScale); if (k < n) { const o = k * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; add(m); return m;
  }
  ribbon(-T.half, T.half, 0.03, road, 16);
  ribbon(T.half, T.half + 0.9, 0.06, curbMat, 6); ribbon(-T.half - 0.9, -T.half, 0.06, curbMat, 6);
  ribbon(T.half + 0.9, wallLat, 0.02, shoulderMat, 8); ribbon(-wallLat, -T.half - 0.9, 0.02, shoulderMat, 8);
  for (const s of [-1, 1]) {
    const w = ribbon(s * (wallLat + 0.25), 0, [0, 0.95], wallMat, 4, true); w.material.side = THREE.DoubleSide; w.castShadow = true;
    const capG = ribbon(s * (wallLat + 0.05), s * (wallLat + 0.45), 0.95, theme.neon ? (s < 0 ? neonMat : neonMat2) : K.mat("cream"), 4); capG.material.side = THREE.DoubleSide;
  }
  // finish line + gantry with the race banner and start lights
  const start = T.pointAt(0);
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(T.width, 2.2).rotateX(-Math.PI / 2), keep(new THREE.MeshStandardMaterial({ map: (() => { const t = keep(checkerTex()); t.repeat.set(T.width / 2, 1); return t; })(), roughness: 0.7 }))); fl.position.set(start.x, start.y + 0.05, start.z); fl.rotation.y = start.heading; add(fl);
    const gant = new THREE.Group(); gant.position.set(start.x, start.y, start.z); gant.rotation.y = start.heading; add(gant);
    for (const s of [-1, 1]) { const post = new THREE.Mesh(K.roundBox(0.7, 7.5, 0.7, 0.1, 2, 1), K.mat("iron")); post.position.set(s * (wallLat + 0.8), 3.75, 0); post.castShadow = true; gant.add(post); }
    const beam = new THREE.Mesh(K.roundBox(wallLat * 2 + 2.4, 1.6, 0.6, 0.12, 2, 1), K.mat("navy")); beam.position.y = 7.2; beam.castShadow = true; gant.add(beam);
    const bt = keep(bannerTex(`${def.name.toUpperCase()} · VOLT CIRCUIT`, theme.banner[0], theme.banner[1]));
    for (const s of [-1, 1]) { const ban = new THREE.Mesh(new THREE.PlaneGeometry(wallLat * 2 + 1.6, 1.25), keep(new THREE.MeshStandardMaterial({ map: bt, emissive: 0xffffff, emissiveMap: bt, emissiveIntensity: theme.neon ? 0.9 : 0.25 }))); ban.position.set(0, 7.2, s * 0.31); if (s < 0) ban.rotation.y = Math.PI; gant.add(ban); }
    var lights = []; for (let i = 0; i < 4; i++) { const lm = keep(new THREE.MeshStandardMaterial({ color: 0x331a1a, emissive: 0xff2a2a, emissiveIntensity: 0 })); const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), lm); l.position.set(-1.5 + i, 6.1, -0.35); gant.add(l); lights.push(lm); }
  }
  // boost pads (glowing chevrons)
  const padMat = keep(new THREE.MeshStandardMaterial({ color: 0x7ff2ff, emissive: 0x37d6ff, emissiveIntensity: 1.8, transparent: true, opacity: 0.9 }));
  for (const b of pads) for (let k = 0; k < 3; k++) { const p = T.pointAt(b.s + 1 + k * 2.2, b.lat); const sh = new THREE.Shape(); sh.moveTo(-b.w / 2, -0.4); sh.lineTo(0, 0.4); sh.lineTo(b.w / 2, -0.4); sh.lineTo(b.w / 2, 0.2); sh.lineTo(0, 1.0); sh.lineTo(-b.w / 2, 0.2); sh.closePath(); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); const m = new THREE.Mesh(g, padMat); m.position.set(p.x, p.y + 0.07, p.z); m.rotation.y = p.heading; add(m); }
  anims.push((t) => { padMat.emissiveIntensity = 1.4 + Math.sin(t * 6) * 0.6; });

  // ---------- scenery ----------
  const camProj = {}; const offTrack = (x, z, gap = 4) => Math.abs(T.project(x, z, null, proj).lateral) > wallLat + gap;
  const R = (k) => { const s = Math.sin(k * 127.1 + def.name.length * 7.7) * 43758.5; return s - Math.floor(s); };
  const ring = (n, fn) => { for (let k = 0; k < n; k++) fn(k); };
  if (def.theme === "harbor") {
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 700).rotateX(-Math.PI / 2), keep(new THREE.MeshStandardMaterial({ color: 0x2f8fc8, roughness: 0.12, metalness: 0.2, normalMap: K.mat("water").normalMap, normalScale: new THREE.Vector2(0.4, 0.4) })));
    sea.position.set(0, -0.9, -380); add(sea); anims.push((t) => { sea.material.normalMap.offset.set(t * 0.01, t * 0.02); });
    // seawall + boardwalk along the south edge, boats, lighthouse
    { const wall = new THREE.Mesh(K.roundBox(420, 2, 3, 0.2, 1, 3), K.mat("ashlar")); wall.position.set(20, -0.4, -28); wall.receiveShadow = true; add(wall); }
    ring(9, (k) => { const x = -160 + k * 45 + R(k) * 10, z = -55 - R(k + 9) * 70; boat(x, z, R(k + 3) * 6); });
    lighthouse(190, -60);
    ring(26, (k) => { const s = R(k + 40) * L, side = k % 2 ? 1 : -1, p = T.pointAt(s, side * (wallLat + 9 + R(k) * 12)); if (p.z < -20 || !offTrack(p.x, p.z, 6)) return; house(p.x, ground(p.x, p.z), p.z, Math.atan2(T.pointAt(s).x - p.x, T.pointAt(s).z - p.z), k); });
    ring(Math.round(80 * Q.foliage), (k) => { const x = minX - 80 + R(k + 100) * (maxX - minX + 160), z = -10 + R(k + 200) * (maxZ + 90); if (!offTrack(x, z, 5)) return; const v = k % 3 ? "blossom" : "lime"; scatter.add("t" + v, () => K.treeParts(v, 1 + (k % 2)), x, ground(x, z), z, k, 0.8 + R(k) * 0.4); });
  } else if (def.theme === "pine") {
    ring(Math.round(220 * Q.foliage), (k) => { const x = minX - 110 + R(k + 100) * (maxX - minX + 220), z = minZ - 110 + R(k + 200) * (maxZ - minZ + 220); if (!offTrack(x, z, 9)) return; scatter.add("pine" + (k % 2), () => K.treeParts("pine", 1 + (k % 2)), x, ground(x, z), z, k, 0.9 + R(k) * 0.7); });
    ring(Math.round(40 * Q.foliage), (k) => { const x = minX - 60 + R(k + 300) * (maxX - minX + 120), z = minZ - 60 + R(k + 400) * (maxZ - minZ + 120); if (!offTrack(x, z, 3)) return; scatter.add("rock" + (k % 3), () => K.rockParts(k % 3), x, ground(x, z) - 0.3, z, k, 0.6 + R(k) * 1.2); });
    const mg = []; for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2, r = 330 + (k % 3) * 40, h = 90 + (k % 4) * 25; const c = new THREE.ConeGeometry(h * 0.85, h, 7, 3); K.paintGeo(c, 0xf4f6ff, 0x5a6a8a, h * 0.1, h * 0.32); K.place(c, (minX + maxX) / 2 + Math.cos(a) * r, h / 2 - 8, (minZ + maxZ) / 2 + Math.sin(a) * r, a); mg.push(c); }
    add(new THREE.Mesh(K.merge(mg), keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }))));
    cabin(T.pointAt(L * 0.33, wallLat + 12)); cabin(T.pointAt(L * 0.78, -wallLat - 14));
  } else {
    // dunes: cacti, rock arches, mesas, stars
    ring(Math.round(70 * Q.foliage), (k) => { const x = minX - 90 + R(k + 100) * (maxX - minX + 180), z = minZ - 90 + R(k + 200) * (maxZ - minZ + 180); if (!offTrack(x, z, 4)) return; scatter.add("cactus" + (k % 2), () => cactusParts(k % 2), x, ground(x, z), z, k, 0.8 + R(k) * 0.6); });
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, r = 260 + (k % 3) * 50, x = (minX + maxX) / 2 + Math.cos(a) * r, z = (minZ + maxZ) / 2 + Math.sin(a) * r, h = 30 + (k % 4) * 14; const m = new THREE.Mesh(K.cliffRock(18 + (k % 3) * 8, h, 200 + k), K.mat("cliffWarm")); m.position.set(x, -4, z); add(m); }
    for (const [f, side] of [[0.3, 1], [0.7, -1]]) { const p = T.pointAt(L * f, side * (wallLat + 22)); const arch = new THREE.Mesh(new THREE.TorusGeometry(12, 3, 10, 24, Math.PI), K.mat("cliffWarm")); arch.position.set(p.x, ground(p.x, p.z) - 1, p.z); arch.rotation.y = p.heading; add(arch); }
    const sg = new THREE.BufferGeometry(), sp = []; for (let k = 0; k < 500; k++) { const a = R(k + 900) * Math.PI * 2, e = 0.15 + R(k + 950) * 1.2; sp.push(Math.cos(a) * Math.cos(e) * 450, Math.sin(e) * 450, Math.sin(a) * Math.cos(e) * 450); } sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    const stars = new THREE.Points(sg, keep(new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }))); stars.userData.anim = true; add(stars); anims.push(() => { stars.position.copy(ctx.camera.position); });
  }
  // lamps / light posts along the road every ~45 m
  for (let s = 10; s < L; s += 45) for (const side of [-1, 1]) { const p = T.pointAt(s, side * (wallLat + 1.6)); scatter.add("lamp", K.lampParts, p.x, p.y, p.z, p.heading); }
  // grandstand beside the main straight
  { const p = T.pointAt(L - 25, -(wallLat + 9)), gs = new THREE.Group(); gs.position.set(p.x, p.y, p.z); gs.rotation.y = p.heading + Math.PI / 2; add(gs);
    for (let r = 0; r < 4; r++) { const step = new THREE.Mesh(K.roundBox(26, 0.8, 1.6, 0.1, 1, 2), K.mat(r % 2 ? "ashlarGrey" : "ashlar")); step.position.set(0, 0.4 + r * 0.8, r * 1.6); step.castShadow = step.receiveShadow = true; gs.add(step); }
    const roof = new THREE.Mesh(K.roundBox(27, 0.3, 7.5, 0.1, 1, 1), keep(new THREE.MeshStandardMaterial({ color: theme.neon ? 0x2a1f5a : 0x1f8f8a, roughness: 0.6 }))); roof.position.set(0, 6.6, 2.6); gs.add(roof);
    for (const x of [-12, 0, 12]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 6.6, 8), K.mat("iron")); post.position.set(x, 3.3, 5.8); gs.add(post); }
    for (let k = 0; k < 6; k++) { const b = K.bannerMesh(1.0, 2.0, ["#e2453c", "#2f6fe0", "#f2b632", "#2fa86a", "#8a5ad8", "#1fb3b0"][k], "#f3c45a"); b.position.set(-11 + k * 4.4, 6.4, -0.4); gs.add(b); }
  }
  function boat(x, z, r) { const g = new THREE.Group(); g.position.set(x, -0.8, z); g.rotation.y = r; g.userData.anim = true; add(g); const hull = new THREE.Mesh(K.roundBox(2.6, 1.0, 7, 0.4, 2, 2), keep(new THREE.MeshStandardMaterial({ color: [0xf4f1ea, 0x2f6fe0, 0xe2453c][Math.floor(Math.abs(x)) % 3], roughness: 0.5 }))); hull.position.y = 0.4; g.add(hull); const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7, 6), K.mat("woodDark")); mast.position.y = 4.2; g.add(mast); const sail = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 5.6), keep(new THREE.MeshStandardMaterial({ color: 0xfff8ee, side: THREE.DoubleSide, roughness: 0.8 }))); sail.position.set(0, 4.2, -1.6); sail.rotation.y = Math.PI / 2; g.add(sail); anims.push((t) => { g.rotation.z = Math.sin(t * 0.8 + x) * 0.04; g.position.y = -0.8 + Math.sin(t * 1.1 + z) * 0.12; }); }
  function lighthouse(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); add(g); const rock = new THREE.Mesh(K.cliffRock(14, 6, 5), K.mat("cliff")); rock.position.y = -4; g.add(rock); const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 20, 18), keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex("#e2453c", "#f4f1ea", 6)), roughness: 0.5 }))); tw.position.y = 12; tw.castShadow = true; g.add(tw); const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 2.2, 12), K.mat("lampGlass")); lamp.position.y = 23; g.add(lamp); const cap = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.4, 12), K.mat("roofRed")); cap.position.y = 25.3; g.add(cap); }
  function house(x, y, z, ry, k) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; add(g); const w = 6 + (k % 3) * 1.5, h = 4 + (k % 2) * 2.4; const body = new THREE.Mesh(K.roundBox(w, h, 6, 0.12, 1, 2), keep(new THREE.MeshStandardMaterial({ color: ["#f4e0c8", "#bfe0f0", "#f8d0d8", "#d8f0c8", "#fff0b0"][k % 5], roughness: 0.8 }))); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body); const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.001, w * 0.78, 2.6, 4, 1).rotateY(Math.PI / 4).scale(1.05, 1, 0.92), K.mat(["roofRed", "roofBlue", "roofTeal"][k % 3])); roof.position.y = h + 1.3; roof.castShadow = true; g.add(roof); for (const sx of [-w / 4, w / 4]) { const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.1), K.mat("windowGlow")); win.position.set(sx, h * 0.55, 3.02); g.add(win); } const aw = new THREE.Mesh(K.roundBox(w * 0.7, 0.12, 1.4, 0.05, 1, 1), keep(new THREE.MeshStandardMaterial({ map: keep(stripeTex("#e2453c", "#f4f1ea", 6)), roughness: 0.6 }))); aw.position.set(0, h * 0.42, 3.6); aw.rotation.x = 0.35; g.add(aw); }
  function cabin(p) { const y = ground(p.x, p.z), g = new THREE.Group(); g.position.set(p.x, y, p.z); g.rotation.y = p.heading; add(g); const b = new THREE.Mesh(K.roundBox(8, 4, 6, 0.2, 2, 2), K.mat("woodDark")); b.position.y = 2; b.castShadow = true; g.add(b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.001, 6, 3, 4, 1).rotateY(Math.PI / 4).scale(1.1, 1, 0.85), K.mat("roofRed")); r.position.y = 5.5; g.add(r); const ch = new THREE.Mesh(K.roundBox(0.8, 2.4, 0.8, 0.1, 1, 1), K.mat("ashlarGrey")); ch.position.set(2.4, 6, 0); g.add(ch); }
  function cactusParts(v) { return [{ geo: K.paintGeo(K.merge([K.place(new THREE.CapsuleGeometry(0.45, 3.2, 4, 10), 0, 2, 0), K.place(new THREE.CapsuleGeometry(0.3, 1.2, 4, 8), v ? 0.9 : -0.9, 2.4, 0, 0, 1, 0, v ? -0.0 : 0), K.place(new THREE.CapsuleGeometry(0.3, 0.9, 4, 8), v ? 0.9 : -0.9, 1.7, 0, 0, 1, 0, Math.PI / 2)]), 0x5fa84a, 0x2f6a3a, 0, 3.8), mat: K.mat("foliageStill") }]; }
  function baseHeight(th) { if (th === "pine") return (x, z, by) => by + 6 + Math.sin(x * 0.02) * 8 + Math.cos(z * 0.025) * 7; if (th === "dunes") return (x, z) => 2 + Math.sin(x * 0.035 + z * 0.01) * 4 + Math.sin(z * 0.05) * 2.5; return (x, z) => (z < -25 ? -2.2 : 0.2 + Math.max(0, z - 60) * 0.02); }
  scatter.build();

  // ---------- cars ----------
  const P = ctx.state.p, sel = P.garage.sel, myBody = garageById(sel.car)?.value || "comet";
  const entrants = [{ me: true, name: P.nickname, body: myBody, paint: garageById(sel.paint)?.value ?? 0, wheels: garageById(sel.wheels)?.value || "classic" }];
  // Low graphics races 3 rivals: keep the fastest, a middle one and the easy one so every driver has someone to race
  if (mode === "race") RIVALS.forEach((r, k) => { if (Q.npc < 1 && k === 1) return; entrants.push(Object.assign({ grip: def.rivalGrip[k] }, r, { wheels: "classic" })); });
  const cars = entrants.map((e, i) => {
    const car = new Car(T, { body: e.body, speedScale: 1 }); const model = buildCar(e.body, e.paint, e.wheels); model.userData.anim = true; add(model);
    let av = null;
    if (e.me) { av = ctx.avatar; } else { av = new Avatar({ body: "standard", skin: (i * 3) % SKIN_TONES.length, face: ["grin", "determined", "joy", "smile"][i % 4], hairColor: i % 8, hair: ["hair-curly", "hair-short", "hair-bun", "hair-spiky"][i % 4], top: "top-jacket", topColor: (i * 2 + 1) % 12, bottom: "bottom-joggers", bottomColor: 8, shoes: "shoes-sneakers", shoesColor: 7, hat: "hat-none", hatColor: 0, glasses: i % 2 ? "glasses-shades" : "glasses-none", back: "back-none", backColor: 0, neck: "neck-none" }); }
    model.userData.seat.add(av.root); av.root.position.set(0, -0.25, 0); av.root.rotation.set(0, 0, 0); av.root.scale.setScalar(0.85);
    return { e, car, model, av, drv: e.me ? null : new Driver(car, 1, i % 2 ? 2.6 : -2.6, i + 1, e.grip), lap: null, name: e.name, own: !e.me };
  });
  const playerSlot = mode === "race" ? 2 : 0; // start the player mid-grid in a race (fair: not first, not last)
  const order = cars.slice(); if (mode === "race") { const me = order.shift(); order.splice(Math.min(playerSlot, order.length), 0, me); }
  function grid() {
    order.forEach((c, k) => { const back = 6 + Math.floor(k / 2) * 7, lat = k % 2 ? 3.4 : -3.4; c.car.place(L - back, mode === "trial" ? 0 : lat); c.lap = new LapTracker(L, def.laps, GATES, -back); c.drv && (c.drv.t = 0, c.drv.stuckT = 0); });
  }
  const me = cars[0];

  // ---------- race state ----------
  const st = { phase: "grid", t: 0, countdown: 3.6, runId: null, finishedAt: null, wrong: 0, camPos: new V(), camLook: new V(), fov: 60, lastLapBanner: 0, shownResults: false };
  function newRun() { st.runId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function reset() { grid(); st.phase = "grid"; st.countdown = 3.6; st.finishedAt = null; st.shownResults = false; newRun(); for (const l of lights) { l.color.set(0x331a1a); l.emissive.set(0xff2a2a); l.emissiveIntensity = 0; } snapCam(); }
  function snapCam() { const c = me.car, fx = Math.sin(c.heading), fz = Math.cos(c.heading); st.camPos.set(c.x - fx * 8, c.y + 3.2, c.z - fz * 8); st.camLook.set(c.x + fx * 4, c.y + 1, c.z + fz * 4); }
  const raceHud = () => {
    const rk = rank(cars.map((c) => c.lap)), pos = rk.indexOf(0) + 1, l = me.lap;
    ctx.raceHud({ mode, pos: mode === "race" ? `${ordinal(pos)} / ${cars.length}` : "Time trial", lap: `Lap ${l.currentLap} / ${def.laps}`, time: fmtTime(st.raceTime || 0), raceTime: st.raceTime || 0, speed: Math.round(Math.max(0, me.car.speed) * 3.6), charge: me.car.charge / 2.2, boosting: me.car.boostT > 0, best: l.bestLap ? fmtTime(l.bestLap) : "—", wrong: st.wrong > 1.2 });
  };

  function finishRace() {
    st.phase = "done"; st.finishedAt = st.t;
    const rk = rank(cars.map((c) => c.lap)), place = rk.indexOf(0) + 1, time = Math.round(me.lap.finishTime * 100) / 100 - (st.startTime || 0), best = me.lap.bestLap;
    ctx.audio.play(place === 1 || mode === "trial" ? "finish" : "checkpoint"); ctx.particles.confetti(new V(me.car.x, me.car.y + 3, me.car.z)); ctx.avatar.cheer = 2;
    ctx.ui.banner(mode === "race" ? `${ordinal(place)} place!` : "Finish!", fmtTime(time), 2200);
    const res = ctx.state.finishRace(def.id, st.runId, { mode, place, time: Math.round(time * 10) / 10, bestLap: best ? Math.round(best * 10) / 10 : null, trial: def.trial });
    st.result = { place, time, best, res };
  }
  function showResults() {
    st.shownResults = true; ctx.pauseFor && ctx.pauseFor(true);
    const r = st.result || {}, rk = rank(cars.map((c) => c.lap));
    const rows = mode === "race" ? el("ol", { class: "race-standings" }, ...rk.map((i) => { const c = cars[i]; return el("li", { class: i === 0 ? "me" : "" }, el("b", {}, c.name + (i === 0 ? " (you)" : "")), el("span", {}, c.lap.finished ? fmtTime(c.lap.finishTime - (st.startTime || 0)) : `Lap ${c.lap.currentLap}…`)); })) : el("p", {}, `Goal times — 🥇 ${fmtTime(def.trial.gold)} · 🥈 ${fmtTime(def.trial.silver)} · 🥉 ${fmtTime(def.trial.bronze)}`);
    const rw = r.res && r.res.rewards.length ? el("ul", { class: "reward-list" }, ...r.res.rewards.map((w) => el("li", {}, el("span", {}, w.label), el("b", {}, `◆ +${w.tokens}  ·  +${w.xp} XP`)))) : el("p", {}, "No new rewards this time — win, set a personal record or beat a medal time to earn more.");
    const body = el("div", { class: "results" }, el("div", { class: "big" }, mode === "race" ? ordinal(r.place) : fmtTime(r.time)), el("p", {}, mode === "race" ? `Time ${fmtTime(r.time)} · Best lap ${r.best ? fmtTime(r.best) : "—"}` : `Best lap ${r.best ? fmtTime(r.best) : "—"}${r.res && r.res.medal !== "none" ? " · " + r.res.medal.toUpperCase() + " medal" : ""}`), rows, rw,
      el("div", { class: "row end" }, el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); ctx.travel("hub", "portal"); } }, "🏠 Hub"), el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); ctx.openPortalById && ctx.openPortalById("Volt Circuit"); } }, "🏁 Tracks & garage"), el("button", { class: "btn warm", autofocus: true, onclick: () => { ctx.ui.closePanel(true); ctx.pauseFor && ctx.pauseFor(false); reset(); } }, "↺ Race again")));
    ctx.ui.openPanel(`${def.name} — ${mode === "race" ? "race" : "time trial"} complete`, body, { closable: false });
  }

  const _tmp = new V();
  return {
    id: "volt-" + def.id, music: "volt", ambience: null, isCourse: true, isRace: true, drivesCamera: true, killY: null, _debug: { cars, T, st, me: () => me },
    atmosphere: theme.atm,
    spawns: { start: { pos: new V(start.x, start.y + 0.1, start.z), yaw: start.heading } },
    enter() {
      ctx.controller.frozen = true; ctx.controller.teleport(new V(start.x, start.y + 0.1, start.z), start.heading);
      reset(); ctx.audio.startEngine();
      ctx.ui.objective(mode === "race" ? `${def.name}: ${def.laps} laps against ${cars.length - 1} racers. Drift around corners to charge a boost!` : `${def.name} time trial: ${def.laps} laps — beat the gold time ${fmtTime(def.trial.gold)}.`);
      const P2 = ctx.state.p; if (!P2.progress.visited.includes("volt-circuit")) P2.progress.visited.push("volt-circuit"); ctx.state.achieve("portal-hopper"); ctx.save();
    },
    restart() { reset(); ctx.ui.toast("↺", "Race restarted", "Back on the grid."); },
    respawn() { const c = me.car; c.place(c.s - 3, 0); ctx.flash(); },
    activeRun() { return st.phase === "race"; },
    get practice() { return false; }, togglePractice() {},
    update(dt, inp) {
      st.t += dt; const touch = ctx.input.isTouch;
      if (st.phase === "grid") {
        st.countdown -= dt; const n = Math.ceil(st.countdown);
        if (n !== st.lastN && n <= 3 && n >= 1) { st.lastN = n; ctx.audio.play("countdown"); ctx.ui.banner(String(n), "", 700); lights.forEach((l, i) => (l.emissiveIntensity = i < 4 - n ? 2.5 : 0)); }
        if (st.countdown <= 0) { st.phase = "race"; st.lastN = null; ctx.audio.play("go"); ctx.ui.banner("GO!", "", 800); lights.forEach((l) => { l.color.set(0x1a331a); l.emissive.set(0x2aff5a); l.emissiveIntensity = 2.5; }); st.startTime = me.lap.time; }
      }
      const racing = st.phase !== "grid";
      for (const c of cars) {
        let ci = { steer: 0, throttle: 0, brake: 0, drift: false };
        if (racing) {
          if (c === me) {
            if (st.phase === "done") ci = { steer: 0, throttle: 0, brake: 0.3, drift: false };
            else {
              const gas = inp.gas || 0, brk = inp.brake || 0, dead = touch ? 0.3 : 0.1; // touch: small downward wobbles don't brake
              const brake = Math.max(brk, inp.y < -dead ? -inp.y : 0);
              ci = { steer: inp.x, throttle: Math.max(gas, inp.y > 0.1 ? inp.y : 0, touch && !brake ? 1 : 0), brake, drift: inp.jump };
            }
            if (inp.reset && st.phase === "race") this.respawn();
          } else ci = c.drv.input(dt, cars.map((q) => q.car));
        }
        c.car.step(dt, ci, ground, pads);
        if (c.drv && c.drv.stuckT > 2.2) { c.car.place(c.car.s - 3, c.drv.lane); c.drv.stuckT = 0; }
        if (racing) { const ev = c.lap.update(c.car.s, dt); if (c === me) for (const e of ev) { if (e.type === "lap") { ctx.audio.play("checkpoint"); ctx.ui.banner(e.lap === def.laps - 1 ? "Final lap!" : `Lap ${e.lap + 1}`, `Last lap ${fmtTime(e.lapTime)}`, 1500); } if (e.type === "finish") finishRace(); } }
        else c.lap.update(c.car.s, 0);
        if (c === me) for (const e of c.car.events) { if (e === "boost" || e === "pad") { ctx.audio.play("whoosh", { pitch: 1.4 }); ctx.particles.sparkle(new V(c.car.x, c.car.y + 0.6, c.car.z), [0x7ff2ff, 0xffffff], 14); } if (e === "drift-start") ctx.audio.play("whoosh", { pitch: 0.6, vol: 0.5 }); if (e === "bump") { ctx.audio.play("land", { vol: 0.5 }); ctx.particles.emit({ pos: new V(c.car.x, c.car.y + 0.5, c.car.z), count: 10, speed: 4, up: 2, life: 0.4, size: 0.18, color: [0xffd25a, 0xffffff], gravity: 8 }); } }
      }
      for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) collideCars(cars[i].car, cars[j].car);
      // wrong-way warning
      { const c = me.car, p = c.proj; const along = Math.sin(c.heading) * p.tx + Math.cos(c.heading) * p.tz; st.wrong = racing && c.speed > 4 && along < -0.3 ? st.wrong + dt : 0; }
      // drift smoke
      if (me.car.drift && Math.random() < dt * 30 * ctx.particles.mult) { const c = me.car, bx = c.x - Math.sin(c.heading) * 1.6, bz = c.z - Math.cos(c.heading) * 1.6; ctx.particles.emit({ pos: new V(bx, c.y + 0.3, bz), count: 1, speed: 0.6, up: 0.8, life: 0.7, size: 0.7, color: me.car.charge > 1.4 ? 0xff9a3a : me.car.charge > 0.7 ? 0x7ff2ff : 0xd8d8e0, gravity: -0.5, drag: 2, alpha: 0.45 }); }
      if (st.phase === "race") st.raceTime = me.lap.time - st.startTime;
      if (st.phase === "done" && !st.shownResults && (st.t - st.finishedAt > 4 || cars.every((c) => c.lap.finished))) showResults();
      raceHud();
      ctx.audio.setEngine(Math.max(0, me.car.speed) / 33, me.car.boostT > 0, racing ? 1 : 0.3);
    },
    frame(dt, t) {
      for (const c of cars) { const m = c.model, car = c.car; m.position.set(car.x, car.y, car.z); m.rotation.set(0, 0, 0); m.rotation.order = "YXZ"; m.rotation.y = car.heading + car.slip * 0.6; m.rotation.x = -car.pitch; m.rotation.z = car.roll; poseCar(m, car, dt, t); c.av.animate(dt, { speed: 0, grounded: true }); }
      for (const f of anims) f(t, dt);
      ctx.renderer && 0;
    },
    // chase camera (called by main instead of the follow camera)
    cameraFrame(dt, cam) {
      const c = me.car, fx = Math.sin(c.heading + c.slip * 0.3), fz = Math.cos(c.heading + c.slip * 0.3), sp = Math.max(0, c.speed);
      const dist = 7.2 + sp * 0.06, h = 2.9 + sp * 0.02;
      _tmp.set(c.x - fx * dist, c.y + h, c.z - fz * dist); { const q = T.project(_tmp.x, _tmp.z, c.hint, camProj), lim = wallLat + 1.5; if (Math.abs(q.lateral) > lim) { const o = Math.abs(q.lateral) - lim, sg = Math.sign(q.lateral); _tmp.x -= -q.tz * sg * o; _tmp.z -= q.tx * sg * o; } } const gy = ground(_tmp.x, _tmp.z) + 1.2; if (_tmp.y < gy) _tmp.y = gy;
      const k = 1 - Math.exp(-dt * 6); st.camPos.lerp(_tmp, k); st.camLook.lerp(_tmp.set(c.x + fx * 6, c.y + 1.1, c.z + fz * 6), 1 - Math.exp(-dt * 10));
      cam.position.copy(st.camPos); cam.lookAt(st.camLook);
      const want = 62 + Math.min(14, sp * 0.35) + (c.boostT > 0 ? 6 : 0); st.fov += (want - st.fov) * Math.min(1, dt * 3); if (Math.abs(cam.fov - st.fov) > 0.05) { cam.fov = st.fov; cam.updateProjectionMatrix(); }
    },
    shadowTarget() { return new V(me.car.x, me.car.y, me.car.z); },
    exit() {
      ctx.audio.stopEngine(); ctx.raceHud(null); ctx.ui.objective("");
      // give the player's avatar back to the world
      ctx.avatar.root.removeFromParent(); ctx.avatar.root.scale.setScalar(0.92); ctx.controller.frozen = false;
      const cam = ctx.camera; cam.fov = innerWidth < innerHeight ? 72 : 60; cam.updateProjectionMatrix();
    },
    dispose() { for (const c of cars) { if (c.own) c.av.dispose(); disposeCar(c.model); } for (const m of own) m.dispose && m.dispose(); },
  };
}
