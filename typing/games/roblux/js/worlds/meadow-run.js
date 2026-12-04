// Roblux — Skybreak Trails: Meadow Run (beginner parkour course).
// Floating meadow islands above a sea of clouds. Teaches one idea per section:
// 1 stepping stones · 2 balance beams · 3 moving platforms · 4 bounce pad · 5 crumbling bridge (with warning)
// · 6 slow sweeper log + updraft fan · 7 spiral climb to the summit bell.
// 6 checkpoints, a run timer, bronze/silver/gold goals, 3 hidden medallions, practice mode, quick respawn.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { cloudSprite } from "../engine/textures.js";
import { fmtTime } from "../ui/ui.js";

const V = THREE.Vector3;
export const COURSE_ID = "meadow-run";
export const MEDAL_TIMES = { gold: 75, silver: 100, bronze: 140 };

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, Q = ctx.quality, scatter = new K.Scatter(root, { shadows: Q.shadows });
  const movers = [], crumbles = [], anims = [], cps = [], medallions = [];
  let padTop = null; const cloudMats = [];
  const yawQ = (ry) => new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry);
  const add = (o) => { root.add(o); return o; };
  const surfaceCyl = (x, y, z, r, opts = {}) => phys.cyl(new V(x, y - 1.2, z), r, 1.2, Object.assign({ surface: "grass" }, opts));

  // ---------- island helper (visual + solid top) ----------
  function isle(x, y, z, r, seed, o = {}) {
    const g = K.island(r, o.depth || r * 1.25, seed, { vines: Q.foliage > 0.5 }); g.position.set(x, y, z); add(g);
    surfaceCyl(x, y, z, r * 0.97);
    const R = (k) => { const s = Math.sin(seed * 31.1 + k * 17.3) * 1000; return s - Math.floor(s); };
    if (o.trees !== false) for (let i = 0; i < (o.trees ?? Math.round(r / 3)); i++) { const a = R(i) * Math.PI * 2, rr = r * (0.55 + R(i + 9) * 0.3), tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr; if (o.clear != null && Math.abs(Math.sin(a - o.clear)) < 0.55) continue; const v = ["oak", "blossom", "lime"][i % 3]; scatter.add("t" + v + (seed % 3), () => K.treeParts(v, seed % 3 + 1), tx, y, tz, a, 0.7 + R(i + 3) * 0.3); phys.cyl(new V(tx, y, tz), 0.4, 4); }
    for (let i = 0; i < Math.round(r * r * 1.1 * Q.foliage); i++) { const a = R(i + 300) * Math.PI * 2, rr = r * Math.sqrt(R(i + 400)) * 0.93; scatter.add("tuft" + (i % 2), () => K.tuftParts(i % 2 ? 0x6fb04a : 0x86c25a, 7 + (i % 2)), x + Math.cos(a) * rr, y, z + Math.sin(a) * rr, a * 3, 0.9 + R(i + 500) * 0.6); }
    for (let i = 0; i < Math.round(r * 1.2 * Q.foliage); i++) { const a = R(i + 50) * Math.PI * 2, rr = r * (0.3 + R(i + 70) * 0.62), fx = x + Math.cos(a) * rr, fz = z + Math.sin(a) * rr; const c = [0xff6fa8, 0xffd25a, 0xa27dff, 0xffffff][i % 4]; if (i % 3 === 0) scatter.add("b" + (i % 2), () => K.bushParts(0x5fae46, 3 + (i % 2)), fx, y, fz, a, 0.6); else scatter.add("f" + c, () => K.flowerParts(c, 5 + i % 3), fx, y, fz, a, 1.1); }
    return g;
  }
  // stone stepping pillar (grass cap)
  function pillar(x, y, z, r = 1.5, h = 6, seed = 1) {
    const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, h, 14, 3), K.mat("cliff")); K.uvScale(body.geometry, r * 1.5, h / 3); body.position.y = -h / 2 - 0.25; body.castShadow = body.receiveShadow = true; g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r, 0.5, 18), K.mat("grass")); K.uvScale(cap.geometry, r); cap.position.y = -0.25; cap.castShadow = cap.receiveShadow = true; g.add(cap);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(r + 0.02, 0.14, 6, 18).rotateX(Math.PI / 2), K.mat("foliageStill")); K.paintGeo(lip.geometry, 0x6fae44, 0x3f7a2c, -0.2, 0.2); lip.position.y = -0.45; g.add(lip);
    phys.cyl(new V(x, y - h, z), r, h, { surface: "grass" });
    return g;
  }
  // wooden plank beam between two points (balance path)
  function beam(ax, ay, az, bx, by, bz, w = 0.9) {
    const len = Math.hypot(bx - ax, bz - az, by - ay), yaw = Math.atan2(bx - ax, bz - az), pitch = -Math.atan2(by - ay, Math.hypot(bx - ax, bz - az));
    const m = new THREE.Mesh(K.roundBox(w, 0.24, len, 0.06, 1, 1.2), K.mat("wood")); m.position.set((ax + bx) / 2, (ay + by) / 2 - 0.12, (az + bz) / 2); m.rotation.order = "YXZ"; m.rotation.set(pitch, yaw, 0); m.castShadow = m.receiveShadow = true; add(m);
    phys.box(m.position.clone(), new V(w / 2, 0.12, len / 2), { quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ")), surface: "wood" });
    // rope rails on short posts (visual guide only)
    for (const s of [-1, 1]) { const off = new V(Math.cos(yaw) * s * (w / 2 + 0.05), 0, -Math.sin(yaw) * s * (w / 2 + 0.05)); for (const t of [0, 1]) { const px = (t ? bx : ax) + off.x, pz = (t ? bz : az) + off.z, py = t ? by : ay; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 6), K.mat("woodDark")); post.position.set(px, py + 0.3, pz); post.castShadow = true; add(post); } }
    return m;
  }
  // checkpoint beacon (flag on a stone base). Order matters.
  function checkpoint(x, y, z, yaw) {
    const i = cps.length, g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const base = new THREE.Mesh(K.lathe([[0.001, 0], [0.9, 0], [0.9, 0.18], [0.7, 0.26], [0.001, 0.26]], 20), K.mat("ashlarGrey")); base.castShadow = base.receiveShadow = true; g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 8), K.mat("gold")); pole.position.y = 1.9; g.add(pole);
    const flagMat = new THREE.MeshStandardMaterial({ color: 0x8a90a8, emissive: 0x000000, side: THREE.DoubleSide, roughness: 0.7 });
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75, 6, 1).translate(0.62, 0, 0), flagMat); flag.position.y = 3.2; g.add(flag);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.05, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fb8d8, transparent: true, opacity: 0.6 })); ring.position.y = 0.3; g.add(ring);
    phys.cyl(new V(x, y, z), 0.12, 3.6);
    const cp = { i, pos: new V(x, y, z), yaw, flag, flagMat, ring, lit: false };
    phys.trigger({ pos: new V(x, y + 1, z), radius: 2.4, hy: 2.5, onEnter: () => reachCheckpoint(cp) });
    cps.push(cp); return cp;
  }
  // moving platform: path function t -> offset; returns record
  function mover(x, y, z, w, d, fn, opts = {}) {
    const g = new THREE.Group(); g.userData.anim = true; add(g);
    const top = new THREE.Mesh(K.roundBox(w, 0.35, d, 0.1, 2, 1.2), K.mat("wood")); top.castShadow = top.receiveShadow = true; g.add(top);
    const under = new THREE.Mesh(K.roundBox(w - 0.3, 0.5, d - 0.3, 0.12, 1, 1), K.mat("ashlarGrey")); under.position.y = -0.4; under.castShadow = true; g.add(under);
    for (const s of [-1, 1]) { const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w, 6).rotateZ(Math.PI / 2), K.mat("gold")); trim.position.set(0, 0.16, s * d / 2); g.add(trim); }
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, 0.18).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x37d6c6, transparent: true, opacity: 0.8 })); glow.position.y = 0.181; g.add(glow);
    const c = phys.add({ type: "box", pos: new V(x, y - 0.175, z), half: new V(w / 2, 0.175, d / 2), moving: true, surface: "wood" });
    const rec = { g, c, base: new V(x, y, z), fn, yaw: 0, spin: opts.spin || 0, prev: new V(x, y - 0.175, z) };
    movers.push(rec); return rec;
  }
  function crumbleTile(x, y, z, size = 2.1) {
    const m = new THREE.Mesh(K.roundBox(size, 0.4, size, 0.1, 2, 1), new THREE.MeshStandardMaterial({ ...{ map: K.mat("ashlar").map, normalMap: K.mat("ashlar").normalMap }, color: 0xfff1dc, roughness: 0.8 })); m.position.set(x, y - 0.2, z); m.castShadow = m.receiveShadow = true; add(m);
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.7, size * 0.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5a3a2a, transparent: true, opacity: 0.0, depthWrite: false })); crack.position.set(x, y + 0.01, z); add(crack);
    const c = phys.box(new V(x, y - 0.2, z), new V(size / 2, 0.2, size / 2), { surface: "stone", tag: "crumble" });
    const rec = { m, c, crack, home: new V(x, y - 0.2, z), state: "idle", t: 0 }; c.data = rec; crumbles.push(rec); return rec;
  }
  function medallion(id, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 28).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffd25a, metalness: 0.9, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.6 })); g.add(coin);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0).scale(1, 1, 0.3), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x37d6c6, emissiveIntensity: 1.4 })); star.position.z = 0.08; g.add(star); const s2 = star.clone(); s2.position.z = -0.08; g.add(s2);
    const owned = (ctx.state.p.progress.parkour[COURSE_ID]?.medallions || []).includes(id) || ctx.state.has(`${COURSE_ID}:medallion:${id}`);
    const rec = { id, g, pos: new V(x, y, z), taken: false, everOwned: owned }; if (owned) coin.material.opacity = 0.5, coin.material.transparent = true;
    medallions.push(rec); return rec;
  }
  function arrow(x, y, z, yaw) { const s = new THREE.Shape(); s.moveTo(-0.5, -0.3); s.lineTo(0, 0.25); s.lineTo(0.5, -0.3); s.lineTo(0.5, 0.0); s.lineTo(0, 0.55); s.lineTo(-0.5, 0.0); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(yaw + Math.PI); const m = new THREE.Mesh(g, arrowMat); m.position.set(x, y + 0.03, z); add(m); }
  const arrowMat = new THREE.MeshBasicMaterial({ color: 0x7ff2e6, transparent: true, opacity: 0.85, depthWrite: false });
  function sign(lines, x, y, z, yaw, opts = {}) { const s = K.signpost(lines, Object.assign({ w: 2.8, h: 1.1, sizes: [44, 26, 24] }, opts)); s.position.set(x, y, z); s.rotation.y = yaw; add(s); phys.box(new V(x, y + 1.1, z), new V(1.4, 1.1, 0.12), { quat: yawQ(yaw) }); }

  // ======================================================== COURSE
  const N = Math.PI; // facing -Z = yaw PI (avatar faces +Z at yaw 0)
  // 0. Start island
  isle(0, 0, 0, 10, 1, { trees: 4, clear: -Math.PI / 2 });
  { const arch = K.archFrame(4.4, 5.6, 1.0, { gem: 0x37d6c6, stone: "ashlar" }); arch.position.set(0, 0, -6.5); add(arch); for (const s of [-1, 1]) phys.box(new V(s * 2.6, 2.3, -6.5), new V(0.4, 2.3, 0.5)); const b = K.bannerMesh(1.0, 2.2, "#1f8f8a", "#f3c45a"); b.position.set(0, 8.2, -6.4); add(b); }
  sign(["Meadow Run", "Beginner · Skybreak Trails", "Reach the summit bell!"], -4.2, 0, -3.5, 0.35, { bg: "#1f8f8a" });
  const startCp = checkpoint(3.5, 0, -2.5, N); startCp.start = true;
  const spawnPos = new V(0, 0.05, 3.5);
  // return portal back to the hub
  const home = K.archFrame(2.6, 3.8, 0.7, { gem: 0xffb04a, stone: "ashlarGrey", thick: 0.55 }); home.position.set(6.2, 0, 4.5); home.rotation.y = -Math.PI / 2; add(home);
  const homeInner = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.55 })); homeInner.position.set(6.2, 2.4, 4.5); homeInner.rotation.y = -Math.PI / 2; add(homeInner);
  for (const s of [-1, 1]) phys.box(new V(6.2, 1.6, 4.5 + s * 1.6), new V(0.4, 1.6, 0.4));
  ctx.addInteract({ pos: new V(5.2, 0, 4.5), radius: 2.4, label: "Return to Aurora Junction", act: () => ctx.travel("hub", "portal") });
  for (const [x, z] of [[-1.2, -2], [1.2, -2]]) { scatter.add("lamp", K.lampParts, x * 2.6, 0, z - 2.6); phys.cyl(new V(x * 2.6, 0, z - 2.6), 0.22, 3.5); }
  arrow(0, 0, -8.5, N);

  // 1. Stepping stones
  pillar(0, 0.4, -13.2, 1.7, 7, 2); pillar(-1.2, 0.9, -17.6, 1.6, 7, 3); pillar(0.6, 1.3, -22.0, 1.6, 7, 4); pillar(-0.4, 1.6, -26.2, 1.7, 7, 5);
  sign(["Hop across!", "Hold Space for a bigger jump"], 3.2, 0, -8.2, -0.4);
  isle(0, 2.0, -34, 6.5, 6, { trees: 2, clear: N / 2 });
  checkpoint(3.0, 2.0, -33, N);
  arrow(0, 2.0, -38.5, N);
  // detour medallion 1: off to the left on a tiny island (two extra hops)
  pillar(-6.5, 2.6, -36.5, 1.3, 6, 7); pillar(-10.8, 3.4, -38.6, 1.4, 6, 8); medallion("m1", -10.8, 4.6, -38.6);

  // 2. Balance beams (zig-zag over small stone posts)
  const bp = [[0, 2.0, -40.2], [2.6, 2.2, -45], [-0.6, 2.4, -50], [2.0, 2.6, -55]];
  for (let i = 0; i < bp.length; i++) { pillar(bp[i][0], bp[i][1], bp[i][2], 0.9, 6, 10 + i); if (i) beam(bp[i - 1][0], bp[i - 1][1], bp[i - 1][2], bp[i][0], bp[i][1], bp[i][2], 0.95); }
  beam(2.0, 2.6, -55, 0.6, 2.8, -58.6, 1.1);
  sign(["Balance path", "Walk slowly — no rush"], -3.4, 2.0, -38.2, 0.5);
  isle(0, 2.8, -64, 6.5, 12, { trees: 2, clear: N / 2 });
  checkpoint(-3.0, 2.8, -62.5, N);
  arrow(0, 2.8, -68.8, N);

  // 3. Moving platforms (slow, side to side, then one forward-back)
  mover(0, 3.0, -73.5, 3.2, 3.0, (t) => new V(Math.sin(t * 0.9) * 2.6, 0, 0));
  mover(0, 3.2, -79.5, 3.2, 3.0, (t) => new V(Math.sin(t * 0.9 + 2.2) * 2.6, 0, 0));
  mover(0, 3.4, -86.5, 3.2, 3.4, (t) => new V(0, 0, Math.sin(t * 0.8) * 1.8));
  sign(["Moving platforms", "Ride them — they carry you"], 4.2, 2.8, -67, -0.6);
  isle(0, 3.6, -97, 7.5, 13, { trees: 2, clear: N / 2 });
  checkpoint(3.6, 3.6, -94, N);

  // 4. Bounce pad up to the high meadow
  const padPos = new V(0, 3.6, -100.2);
  { const pad = new THREE.Group(); pad.position.copy(padPos); add(pad); const base = new THREE.Mesh(K.lathe([[0.001, 0], [1.4, 0], [1.4, 0.2], [1.2, 0.3], [0.001, 0.3]], 24), K.mat("ashlarGrey")); pad.add(base); const top = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: 0xff6a1a, emissiveIntensity: 0.8, roughness: 0.4 })); top.position.y = 0.32; pad.add(top); for (let i = 0; i < 3; i++) { const ch = new THREE.Mesh(new THREE.TorusGeometry(0.4 + i * 0.25, 0.04, 6, 24).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe0a0 })); ch.position.y = 0.4; pad.add(ch); anims.push((t) => { ch.position.y = 0.4 + ((t * 0.8 + i / 3) % 1) * 1.6; ch.material.opacity = 1 - ((t * 0.8 + i / 3) % 1); ch.material.transparent = true; }); } padTop = top; }
  phys.cyl(new V(padPos.x, padPos.y, padPos.z), 1.25, 0.38, { bounce: 17.5, surface: "metal", tag: "pad" });
  sign(["Bounce pad!", "Step on it to launch up"], -3.6, 3.6, -96, 0.5, { bg: "#7a3a1a" });
  medallion("m2", 0, 11.1, -101.4); // floats high above the pad: steer during the bounce
  isle(0, 8.4, -108.2, 6, 14, { trees: 1, clear: N / 2, depth: 9 });
  checkpoint(2.8, 8.4, -106.5, N);
  arrow(0, 8.4, -112.6, N);

  // 5. Crumbling bridge (tiles shake and glow red before they drop, then return)
  for (let i = 0; i < 6; i++) crumbleTile(i % 2 ? 0.5 : -0.5, 8.4, -115.2 - i * 2.5);
  sign(["Crumbly bridge", "Tiles shake, then drop — keep moving!"], 3.4, 8.4, -112, -0.5, { bg: "#6a3a2a" });
  isle(0, 8.6, -137, 8, 15, { trees: 0 });
  checkpoint(-3.8, 8.6, -131.5, N);
  // waterfall pouring off this island
  { const f = K.waterfall(2.6, 18); f.position.set(7.6, 8.4, -139); f.rotation.y = Math.PI / 2; add(f); }

  // 6a. Slow sweeper log on the island (jump over it or wait)
  const sweep = { c: phys.add({ type: "box", pos: new V(0, 9.15, -137), half: new V(5.6, 0.35, 0.35), moving: true, surface: "wood" }), angle: 0, g: new THREE.Group() };
  { sweep.g.position.set(0, 8.6, -137); sweep.g.userData.anim = true; add(sweep.g); const hub = new THREE.Mesh(K.lathe([[0.001, 0], [0.6, 0], [0.5, 1.3], [0.001, 1.4]], 16), K.mat("ashlarGrey")); sweep.g.add(hub); const log = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 11.2, 12).rotateZ(Math.PI / 2), K.mat("bark")); log.position.y = 0.55; log.castShadow = true; sweep.g.add(log); for (const s of [-1, 1]) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.05, 6, 14).rotateY(Math.PI / 2), K.mat("gold")); band.position.set(s * 5.4, 0.55, 0); sweep.g.add(band); } phys.cyl(new V(0, 8.6, -137), 0.55, 1.3); }
  sign(["Sweeper log", "Jump over it as it turns"], -4.6, 8.6, -134, 0.6);
  // 6b. Updraft fan: float across the wide gap
  const fanPos = new V(0, 7.4, -149.2);
  { const fan = new THREE.Group(); fan.position.copy(fanPos); add(fan); const ring = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.25, 8, 28).rotateX(Math.PI / 2), K.mat("ashlarGrey")); fan.add(ring); const hubm = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 12), K.mat("iron")); fan.add(hubm); const blades = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(K.roundBox(1.6, 0.06, 0.5, 0.03, 1, 1), new THREE.MeshStandardMaterial({ color: 0xe2453c, roughness: 0.5 })); b.position.x = 0.85; const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; b.rotation.x = 0.35; p.add(b); blades.add(p); } blades.position.y = 0.1; fan.add(blades); anims.push((t, dt) => { blades.rotation.y += dt * 9; });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); col.position.y = 4.6; fan.add(col);
    const pillarBase = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.8, 8, 10), K.mat("cliff")); pillarBase.position.y = -4.3; fan.add(pillarBase); }
  phys.cyl(new V(fanPos.x, fanPos.y - 8.2, fanPos.z), 0.9, 8.2); // fan housing is solid (below the ring) — not a floor trap
  let inWind = false;
  phys.trigger({ pos: new V(fanPos.x, fanPos.y + 4.5, fanPos.z), radius: 2.1, hy: 5, onEnter: () => { inWind = true; ctx.audio.play("wind-gust"); }, onExit: () => { inWind = false; } });
  sign(["Updraft!", "Jump into the wind to float across"], 4.4, 8.6, -140.5, -0.5, { bg: "#1f5f8a" });
  isle(0, 11.2, -161, 7, 16, { trees: 2, clear: N / 2 });
  checkpoint(3.2, 11.2, -157.5, N);

  // 7. Spiral climb around the summit rock to the bell
  const sx = 0, sz = -176;
  { const rock = new THREE.Mesh(K.cliffRock(3.0, 9.6, 8, 16), K.mat("cliff")); rock.position.set(sx, 10.8, sz); rock.castShadow = rock.receiveShadow = true; add(rock); phys.cyl(new V(sx, 5, sz), 3.0, 14.3); }
  isle(sx, 11.2, sz, 6.5, 17, { trees: 0, depth: 10 });
  const steps = 9;
  for (let i = 0; i < steps; i++) { const a = Math.PI * 0.5 + i * 0.72, r = 4.6, y = 12.2 + i * 0.95; const x = sx + Math.cos(a) * r, z = sz + Math.sin(a) * r; const m = new THREE.Mesh(K.roundBox(2.2, 0.45, 2.0, 0.1, 2, 1), K.mat(i % 2 ? "ashlar" : "ashlarGrey")); m.position.set(x, y - 0.22, z); m.rotation.y = -a; m.castShadow = m.receiveShadow = true; add(m); phys.box(new V(x, y - 0.22, z), new V(1.1, 0.225, 1.0), { quat: yawQ(-a) }); if (i === 5) medallion("m3", sx + Math.cos(a) * 7.4, y + 1.6, sz + Math.sin(a) * 7.4); }
  { const a = Math.PI * 0.5 + 5 * 0.72; const ledge = new THREE.Mesh(K.roundBox(1.4, 0.4, 1.4, 0.1, 2, 1), K.mat("ashlarGrey")); const lx = sx + Math.cos(a) * 7.2, lz = sz + Math.sin(a) * 7.2, ly = 12.2 + 5 * 0.95 - 0.4; ledge.position.set(lx, ly - 0.2, lz); ledge.castShadow = true; add(ledge); phys.box(new V(lx, ly - 0.2, lz), new V(0.7, 0.2, 0.7)); }
  // summit platform + bell arch
  const topY = 12.2 + steps * 0.95 + 0.2, bell = new THREE.Group();
  { const plat = new THREE.Mesh(K.lathe([[0.001, 0], [3.6, 0], [3.6, 0.5], [3.3, 0.6], [0.001, 0.6]], 28), K.mat("ashlar")); plat.position.set(sx, topY - 0.6, sz); plat.castShadow = plat.receiveShadow = true; add(plat); phys.cyl(new V(sx, topY - 0.6, sz), 3.6, 0.6);
    const arch = K.archFrame(2.6, 3.6, 0.6, { gem: 0xffd23a, stone: "marble", thick: 0.45 }); arch.position.set(sx, topY, sz - 1.4); add(arch);
    for (const s of [-1, 1]) phys.box(new V(sx + s * 1.52, topY + 1.2, sz - 1.4), new V(0.24, 1.2, 0.3));
    bell.position.set(sx, topY + 3.0, sz - 1.4); bell.userData.anim = true; add(bell);
    const bm = new THREE.Mesh(K.lathe([[0.001, 0.9], [0.18, 0.88], [0.32, 0.6], [0.42, 0.15], [0.6, 0], [0.55, -0.05], [0.001, 0.2]], 24), new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: 0.95, roughness: 0.2, side: THREE.DoubleSide })); bm.position.y = -0.9; bell.add(bm);
  }
  const finishTrig = phys.trigger({ pos: new V(sx, topY + 1, sz), radius: 2.6, hy: 2, onEnter: () => finish() });
  void finishTrig;
  sign(["Summit Bell", "Touch the bell to finish!"], sx + 2.8, topY, sz + 1.6, -0.6, { w: 2.4, postH: 1.6, sizes: [40, 24] });

  // ---------- scenery: cloud sea, distant islands, castle ----------
  {
    const cm = new THREE.SpriteMaterial({ map: cloudSprite().map, color: 0xffffff, transparent: true, depthWrite: false, fog: true, opacity: 0.95 });
    const n = Math.round(70 * Math.max(0.5, Q.foliage));
    { // the cloud sea below: flat puffs merged into ONE mesh (seen from above, so they don't need to face the camera)
      const quads = []; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, r = 20 + Math.random() * 190, sc = 40 + Math.random() * 50; const q = new THREE.PlaneGeometry(sc, sc * 0.7).rotateX(-Math.PI / 2); q.rotateY(Math.random() * Math.PI); q.translate(Math.cos(a) * r, -22 - Math.random() * 12, -90 + Math.sin(a) * r); quads.push(q); }
      const seaMat = new THREE.MeshBasicMaterial({ map: cloudSprite().map, transparent: true, depthWrite: false, fog: true, opacity: 0.95 }); const sm = new THREE.Mesh(K.merge(quads), seaMat); quads.forEach((q) => q.dispose()); sm.renderOrder = 1; add(sm); cloudMats.push(seaMat); }
    for (let i = 0; i < Math.round(20 * Q.foliage) + 6; i++) { const s = new THREE.Sprite(cm); const x = (Math.random() - 0.5) * 300, z = -90 + (Math.random() - 0.5) * 320; if (Math.abs(x) < 20 && z < 10 && z > -190) continue; s.position.set(x, 18 + Math.random() * 30, z); const sc = 18 + Math.random() * 22; s.scale.set(sc, sc * 0.5, 1); add(s); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe6f2ff, fog: true })); sea.position.set(0, -30, -90); add(sea);
    // distant floating islands
    const far = [[-48, 6, -40, 9, 21], [52, 14, -70, 8, 22], [-62, 18, -130, 11, 23], [46, 4, -150, 7, 24], [-30, 26, -230, 10, 25], [70, 22, -220, 12, 26], [-80, 2, -60, 7, 27], [28, -2, 20, 6, 28]];
    for (const [x, y, z, r, s] of far) { const g = K.island(r, r * 1.5, s, { vines: Q.foliage > 0.5 }); g.position.set(x, y, z); add(g); scatter.add("tfar" + (s % 3), () => K.treeParts(s % 2 ? "pine" : "oak", s % 3 + 1), x + r * 0.3, y, z, s, 1.1); if (s % 2 && Q.foliage > 0.5) { const f = K.waterfall(2.2, 20, { curve: 0.5 }); f.position.set(x - r * 0.9, y - 0.3, z); f.rotation.y = -Math.PI / 2; add(f); } g.userData.anim = true; anims.push((t) => { g.position.y = y + Math.sin(t * 0.3 + s) * 0.8; }); }
    // a castle on the far summit island (landmark to aim for)
    const cx = 14, cy = 30, cz = -250; const ci = K.island(16, 22, 30); ci.position.set(cx, cy, cz); add(ci);
    const keep = K.tower(5, 16, { dome: true, roof: "roofBlue", rows: 3 }); keep.position.set(cx, cy, cz); add(keep);
    for (const [dx, dz] of [[-9, 4], [9, 4], [-6, -7], [7, -6]]) { const t = K.tower(2.2, 12, { roof: "roofBlue", rows: 2 }); t.position.set(cx + dx, cy, cz + dz); add(t); }
    // floating lanterns along the route
    const lm = K.mat("lampGlass");
    for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.45, 6), lm); const x = (i % 2 ? 1 : -1) * (7 + (i % 3)), y = 3 + i * 0.9, z = -10 - i * 12; l.position.set(x, y, z); l.userData.anim = true; add(l); anims.push((t) => { l.position.y = y + Math.sin(t + i) * 0.3; }); }
  }
  scatter.build();

  // ======================================================== RUN LOGIC
  const run = { state: "ready", time: 0, cp: 0, medals: [], practice: !!ctx.params?.practice, id: null };
  const rec = ctx.state.p.progress.parkour[COURSE_ID];
  function newRunId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function resetRun(toStart) {
    run.state = "ready"; run.time = 0; run.cp = 0; run.medals = []; run.id = newRunId();
    for (const c of cps) { c.lit = false; c.flagMat.color.set(0x8a90a8); c.flagMat.emissive.set(0x000000); }
    for (const m of medallions) { m.taken = false; m.g.visible = true; }
    for (const t of crumbles) resetTile(t);
    if (toStart) { ctx.controller.teleport(spawnPos, N); ctx.controller.setCheckpoint(spawnPos, N); ctx.snapCamera(); }
    updateHud();
  }
  function reachCheckpoint(cp) {
    if (run.state === "done") return;
    if (cp.start) { return; }
    if (cp.i <= run.cp) return; // only forward progress counts (no skipping back)
    if (cp.i > run.cp + 1 && !run.practice) { /* skipped one: still fine, but record the furthest */ }
    run.cp = cp.i; cp.lit = true; cp.flagMat.color.set(0x37d6c6); cp.flagMat.emissive.set(0x1fb3b0);
    for (const c of cps) if (c.i < cp.i && !c.lit) { c.lit = true; c.flagMat.color.set(0x37d6c6); }
    ctx.controller.setCheckpoint(new V(cp.pos.x - 1.2, cp.pos.y + 0.05, cp.pos.z), cp.yaw);
    ctx.audio.play("checkpoint"); ctx.particles.ring(new V(cp.pos.x, cp.pos.y + 0.2, cp.pos.z), [0x37d6c6, 0xbff8ff, 0xffffff], 36);
    ctx.ui.banner("Checkpoint!", `${cp.i} of ${cps.length - 1}${run.practice ? "" : " · " + fmtTime(run.time)}`, 1300);
    updateHud();
  }
  function finish() {
    if (run.state !== "running" && run.state !== "ready") return;
    if (run.state === "ready") return; // must have started the timer
    if (run.cp < cps.length - 1) { ctx.ui.toast("🔔", "Almost!", "Pass every checkpoint flag before ringing the bell."); return; }
    run.state = "done"; ctx.audio.play("finish"); bellRing = 1.2;
    ctx.particles.confetti(new V(sx, topY + 2.5, sz - 1));
    ctx.controller.frozen = true; ctx.avatar.cheer = 2;
    const t = Math.round(run.time * 10) / 10;
    setTimeout(() => {
      ctx.controller.frozen = false;
      if (run.practice) { ctx.showResults({ practice: true, time: t, medalTimes: MEDAL_TIMES, courseName: "Meadow Run" }, { retry: () => resetRun(true), hub: () => ctx.travel("hub", "portal") }); return; }
      const before = ctx.state.p.progress.parkour[COURSE_ID]?.best ?? null;
      const res = ctx.state.finishCourse(COURSE_ID, run.id, t, MEDAL_TIMES, run.medals);
      ctx.state.achieve("meadow-finish"); if (res && res.medal === "gold") ctx.state.achieve("meadow-gold");
      ctx.showResults(Object.assign({ courseName: "Meadow Run", medalTimes: MEDAL_TIMES, prevBest: before }, res || { time: t, medal: "none", rewards: [] }), { retry: () => resetRun(true), hub: () => ctx.travel("hub", "portal") });
    }, 1800);
  }
  function resetTile(t) { t.state = "idle"; t.t = 0; t.c.enabled = true; t.m.visible = true; t.m.position.copy(t.home); t.m.rotation.set(0, 0, 0); t.m.material.color.set(0xfff1dc); t.m.material.emissive.set(0x000000); t.crack.material.opacity = 0; }
  function updateHud() {
    ctx.runHud({ time: run.state === "ready" ? 0 : run.time, cp: run.cp, cps: cps.length - 1, medals: medallions.filter((m) => m.taken || m.everOwned).length, practice: run.practice, goal: run.practice ? "Practice — no timer pressure" : nextGoal() });
  }
  function nextGoal() { const best = ctx.state.p.progress.parkour[COURSE_ID]?.best; const T = MEDAL_TIMES; for (const [m, tt] of [["Bronze", T.bronze], ["Silver", T.silver], ["Gold", T.gold]]) if (best == null || best > tt) return `${m}: under ${fmtTime(tt)}`; return `Best ${fmtTime(best)} — beat it!`; }
  let bellRing = 0;
  const _p = new V();
  void rec;

  return {
    id: COURSE_ID, music: "skybreak", ambience: "sky", isCourse: true,
    atmosphere: { top: 0x2a6ed8, horizon: 0xa8d2ff, bottom: 0xeaf4ff, sunColor: 0xffe9c8, sunDir: [-0.45, 0.58, 0.55], sunIntensity: 2.9, skyLight: 0xcfe4ff, groundLight: 0x8a9a6a, hemi: 1.0, fog: 0xbcdcff, fogNear: 110, fogFar: 460, exposure: 1.0, bloom: 0.1, bloomThreshold: 1.35, saturation: 1.08, contrast: 1.06, clouds: 0.7, cloudShade: 0xaec4e8, envIntensity: 0.65 },
    spawns: { start: { pos: spawnPos, yaw: N } },
    killY: -16,
    enter() { resetRun(true); ctx.ui.objective(run.practice ? "Practice run: explore freely. Pause → Restart for a timed run." : "Reach the summit bell! The timer starts when you pass through the arch."); ctx.state.p.progress.visited.includes(COURSE_ID) || ctx.state.p.progress.visited.push(COURSE_ID); ctx.state.achieve("portal-hopper"); const r = ctx.state.p.progress.parkour[COURSE_ID] || (ctx.state.p.progress.parkour[COURSE_ID] = { best: null, runs: 0, finishes: 0, medallions: [], pbClaims: 0, bestMedal: "none", checkpoint: 0 }); r.runs++; ctx.save(); },
    restart() { resetRun(true); ctx.ui.toast("↺", "Run restarted", "Back at the start line."); },
    togglePractice() { run.practice = !run.practice; resetRun(true); },
    get practice() { return run.practice; },
    respawn() { ctx.controller.respawn(); },
    activeRun() { return run.state === "running" && run.time > 3; },
    update(dt) {
      const p = ctx.controller.pos, time = ctx.time;
      // timer starts when you cross the start arch
      if (run.state === "ready" && p.z < -6.5) { run.state = "running"; run.time = 0; ctx.audio.play("go"); ctx.ui.banner("Go!", run.practice ? "Practice" : "", 900); }
      if (run.state === "running") run.time += dt;
      // moving platforms
      for (const m of movers) { const off = m.fn(time); const np = m.base.clone().add(off); np.y -= 0.175; m.c.delta.copy(np).sub(m.c.pos); m.c.vel.copy(m.c.delta).multiplyScalar(1 / dt); m.c.setTransform(np); }
      // sweeper
      const d = dt * 0.55; sweep.angle += d; const q = yawQ(sweep.angle); sweep.c.setTransform(null, q); sweep.c.dYaw = d; sweep.c.delta.set(0, 0, 0);
      // crumbling tiles
      for (const t of crumbles) {
        if (t.state === "idle" && ctx.controller.grounded && ctx.controller.ground === t.c) { t.state = "warn"; t.t = 0; ctx.audio.play("crumble-warn"); }
        else if (t.state === "warn") { t.t += dt; if (t.t > 0.75) { t.state = "fall"; t.t = 0; t.c.enabled = false; ctx.audio.play("crumble"); ctx.particles.dust(t.home.clone().add(new V(0, 0.2, 0)), 12); } }
        else if (t.state === "fall") { t.t += dt; if (t.t > 3.0) resetTile(t); }
      }
      // wind
      ctx.controller.extForce.set(0, inWind ? (ctx.controller.vel.y < 6.5 ? 44 : 20) : 0, inWind ? -7 : 0);
      if (inWind && Math.random() < dt * 30 * ctx.particles.mult) ctx.particles.emit({ pos: new V(fanPos.x + (Math.random() - 0.5) * 3, fanPos.y + 0.5, fanPos.z + (Math.random() - 0.5) * 3), count: 1, speed: 0.3, up: 8, life: 1.1, size: 0.25, color: 0xe6fbff, gravity: 0, drag: 0.3, alpha: 0.6 });
      // medallions
      for (const m of medallions) if (!m.taken && m.g.visible && m.pos.distanceTo(_p.set(p.x, p.y + 0.9, p.z)) < 1.3) {
        m.taken = true; m.g.visible = false; run.medals.push(m.id); ctx.audio.play("medal"); ctx.particles.sparkle(m.pos.clone(), [0xffd25a, 0xffffff], 30);
        const paid = run.practice ? null : ctx.state.collectMedallion(COURSE_ID, m.id);
        const rr = ctx.state.p.progress.parkour[COURSE_ID]; if (!run.practice && rr && !rr.medallions.includes(m.id)) rr.medallions.push(m.id);
        const all = ["m1", "m2", "m3"].every((id) => ctx.state.has(`${COURSE_ID}:medallion:${id}`));
        if (all) { ctx.state.grant(`${COURSE_ID}:all-medallions`, { tokens: 20, xp: 20 }, "All medallions"); ctx.state.achieve("meadow-medallions"); }
        ctx.ui.toast("🏅", "Medallion found!", paid ? `+${paid.tokens} Lux Tokens` : (run.practice ? "Practice — rewards only in timed runs" : "Already collected before"));
        ctx.save();
      }
      updateHud();
    },
    frame(dt, t) {
      for (const m of movers) { m.g.position.set(m.c.pos.x, m.c.pos.y + 0.175 - 0.175, m.c.pos.z); }
      sweep.g.rotation.y = sweep.angle;
      for (const tl of crumbles) { if (tl.state === "warn") { const k = tl.t / 0.75; tl.m.position.set(tl.home.x + (Math.random() - 0.5) * 0.06 * (1 + k), tl.home.y, tl.home.z + (Math.random() - 0.5) * 0.06 * (1 + k)); tl.m.material.color.setRGB(1, 0.85 - k * 0.4, 0.75 - k * 0.45); tl.m.material.emissive.setRGB(0.35 * k, 0.05 * k, 0); tl.crack.material.opacity = k * 0.7; } else if (tl.state === "fall") { tl.m.position.y -= dt * (4 + tl.t * 14); tl.m.rotation.x += dt * 0.8; tl.crack.material.opacity = 0; if (tl.t > 1.2) tl.m.visible = false; } }
      for (const m of medallions) if (m.g.visible) { m.g.rotation.y += dt * 2; m.g.position.y = m.pos.y + Math.sin(t * 2.4 + m.pos.x) * 0.15; }
      for (const c of cps) if (c.lit) c.flag.rotation.y = Math.sin(t * 3 + c.i) * 0.15;
      if (bellRing > 0) { bellRing -= dt; bell.rotation.z = Math.sin(bellRing * 18) * bellRing * 0.4; }
      if (padTop) padTop.material.emissiveIntensity = 0.6 + Math.sin(t * 5) * 0.3;
      for (const f of anims) f(t, dt);
    },
    // falling off: quick respawn at the last checkpoint
    onFall() { ctx.audio.play("fall"); ctx.controller.respawn(); ctx.flash(); },
    titleCamera() { return null; },
    exit() { ctx.controller.extForce.set(0, 0, 0); ctx.runHud(null); ctx.ui.objective(""); },
    dispose() { arrowMat.dispose(); cloudMats.forEach((m) => m.dispose()); for (const t of crumbles) { t.m.material.dispose(); t.crack.material.dispose(); } },
  };
}
