// Roblux — shared parkour course kit used by every Skybreak Trails course.
// A course file only describes its layout and scenery; this kit provides the building blocks
// (islands, pillars, beams, checkpoints, movers, spinners, crumbling tiles, timed platforms, bounce pads,
// sweepers, swinging bumpers, updrafts, side-wind gusts, medallions, signs, finish bell) and the run logic
// (timer, checkpoints in order, medals, medallions, practice mode, quick respawn, results, rewards).
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { cloudSprite } from "../engine/textures.js";
import { fmtTime } from "../ui/ui.js";

const V = THREE.Vector3;
export const N = Math.PI; // facing -Z
const yawQ = (ry) => new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), ry);

// cfg: { id, name, medalTimes:{gold,silver,bronze}, startZ (timer starts past this z), achievements:{finish,gold,medallions},
//        theme:{ top:"grass", rock:"cliff", flowers:[...], trees:["oak",...], tint:{tuft:[a,b]} } }
export function courseKit(ctx, cfg) {
  const root = ctx.root, phys = ctx.physics, Q = ctx.quality, scatter = new K.Scatter(root, { shadows: Q.shadows });
  const T = Object.assign({ top: "grass", rock: "cliff", flowers: [0xff6fa8, 0xffd25a, 0xa27dff, 0xffffff], trees: ["oak", "blossom", "lime"], tuft: [0x6fb04a, 0x86c25a], bush: 0x5fae46 }, cfg.theme || {});
  const movers = [], crumbles = [], timed = [], sweepers = [], swings = [], winds = [], anims = [], cps = [], medallions = [], own = [];
  const add = (o) => { root.add(o); return o; };
  const keep = (m) => (own.push(m), m);
  let finishAt = null, bell = null, bellRing = 0;

  // ---------- builders ----------
  function isle(x, y, z, r, seed, o = {}) {
    const g = K.island(r, o.depth || r * 1.25, seed, { vines: Q.foliage > 0.5, top: o.top || T.top, rock: o.rock || T.rock }); g.position.set(x, y, z); add(g);
    phys.cyl(new V(x, y - 1.2, z), r * 0.97, 1.2, { surface: o.surface || "grass" });
    const R = (k) => { const s = Math.sin(seed * 31.1 + k * 17.3) * 1000; return s - Math.floor(s); };
    for (let i = 0; i < (o.trees ?? Math.round(r / 3)); i++) { const a = R(i) * Math.PI * 2, rr = r * (0.55 + R(i + 9) * 0.3), tx = x + Math.cos(a) * rr, tz = z + Math.sin(a) * rr; if (o.clear != null && Math.abs(Math.sin(a - o.clear)) < 0.55) continue; const v = T.trees[i % T.trees.length]; scatter.add("t" + v + (seed % 3), () => K.treeParts(v, seed % 3 + 1), tx, y, tz, a, 0.7 + R(i + 3) * 0.3); phys.cyl(new V(tx, y, tz), 0.4, 4); }
    if (o.plants !== false) {
      for (let i = 0; i < Math.round(r * r * 1.1 * Q.foliage); i++) { const a = R(i + 300) * Math.PI * 2, rr = r * Math.sqrt(R(i + 400)) * 0.93; scatter.add("tuft" + (i % 2) + T.tuft[i % 2], () => K.tuftParts(T.tuft[i % 2], 7 + (i % 2)), x + Math.cos(a) * rr, y, z + Math.sin(a) * rr, a * 3, 0.9 + R(i + 500) * 0.6); }
      for (let i = 0; i < Math.round(r * 1.2 * Q.foliage); i++) { const a = R(i + 50) * Math.PI * 2, rr = r * (0.3 + R(i + 70) * 0.62), fx = x + Math.cos(a) * rr, fz = z + Math.sin(a) * rr; const c = T.flowers[i % T.flowers.length]; if (i % 3 === 0) scatter.add("b" + (i % 2) + T.bush, () => K.bushParts(T.bush, 3 + (i % 2)), fx, y, fz, a, 0.6); else scatter.add("f" + c, () => K.flowerParts(c, 5 + i % 3), fx, y, fz, a, 1.1); }
    }
    return g;
  }
  function pillar(x, y, z, r = 1.5, h = 6, o = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.72, h, 14, 3), K.mat(o.rock || T.rock)); K.uvScale(body.geometry, r * 1.5, h / 3); body.position.y = -h / 2 - 0.25; body.castShadow = body.receiveShadow = true; g.add(body);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.08, r, 0.5, 18), K.mat(o.top || T.top)); K.uvScale(cap.geometry, r); cap.position.y = -0.25; cap.castShadow = cap.receiveShadow = true; g.add(cap);
    phys.cyl(new V(x, y - h, z), r, h, { surface: "grass" });
    return g;
  }
  function beam(ax, ay, az, bx, by, bz, w = 0.9, mat = "wood") {
    const len = Math.hypot(bx - ax, bz - az, by - ay), yaw = Math.atan2(bx - ax, bz - az), pitch = -Math.atan2(by - ay, Math.hypot(bx - ax, bz - az));
    const m = new THREE.Mesh(K.roundBox(w, 0.24, len, 0.06, 1, 1.2), K.mat(mat)); m.position.set((ax + bx) / 2, (ay + by) / 2 - 0.12, (az + bz) / 2); m.rotation.order = "YXZ"; m.rotation.set(pitch, yaw, 0); m.castShadow = m.receiveShadow = true; add(m);
    phys.box(m.position.clone(), new V(w / 2, 0.12, len / 2), { quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ")), surface: "wood" });
    for (const s of [-1, 1]) { const off = new V(Math.cos(yaw) * s * (w / 2 + 0.05), 0, -Math.sin(yaw) * s * (w / 2 + 0.05)); for (const t of [0, 1]) { const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 6), K.mat("woodDark")); post.position.set((t ? bx : ax) + off.x, (t ? by : ay) + 0.3, (t ? bz : az) + off.z); post.castShadow = true; add(post); } }
    return m;
  }
  function slab(x, y, z, w, d, mat = "ashlarGrey", yaw = 0) { const m = new THREE.Mesh(K.roundBox(w, 0.45, d, 0.1, 2, 1.2), K.mat(mat)); m.position.set(x, y - 0.225, z); m.rotation.y = yaw; m.castShadow = m.receiveShadow = true; add(m); phys.box(new V(x, y - 0.225, z), new V(w / 2, 0.225, d / 2), { quat: yawQ(yaw) }); return m; }
  function checkpoint(x, y, z, yaw = N) {
    const i = cps.length, g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const base = new THREE.Mesh(K.lathe([[0.001, 0], [0.9, 0], [0.9, 0.18], [0.7, 0.26], [0.001, 0.26]], 20), K.mat("ashlarGrey")); base.castShadow = base.receiveShadow = true; g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.4, 8), K.mat("gold")); pole.position.y = 1.9; g.add(pole);
    const flagMat = keep(new THREE.MeshStandardMaterial({ color: 0x8a90a8, emissive: 0x000000, side: THREE.DoubleSide, roughness: 0.7 }));
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.75, 6, 1).translate(0.62, 0, 0), flagMat); flag.position.y = 3.2; g.add(flag); g.userData.anim = true;
    phys.cyl(new V(x, y, z), 0.12, 3.6);
    const cp = { i, pos: new V(x, y, z), yaw, flag, flagMat, lit: false, start: i === 0 };
    phys.trigger({ pos: new V(x, y + 1, z), radius: 2.4, hy: 2.5, onEnter: () => reachCheckpoint(cp) });
    cps.push(cp); return cp;
  }
  // platform (box) moving along fn(t) -> offset; or spinning disc (opts.spin rad/s, round)
  function mover(x, y, z, w, d, fn, opts = {}) {
    const g = new THREE.Group(); g.userData.anim = true; add(g);
    if (opts.round) {
      const top = new THREE.Mesh(K.lathe([[0.001, 0.35], [w / 2, 0.35], [w / 2 + 0.05, 0.2], [w / 2 - 0.2, 0], [0.001, -0.6]], 28), K.mat(opts.mat || "ashlar")); top.position.y = -0.35; top.castShadow = top.receiveShadow = true; g.add(top);
      for (let i = 0; i < 4; i++) { const stripe = new THREE.Mesh(K.roundBox(w * 0.85, 0.02, 0.18, 0.01, 1, 1), K.mat("gold")); stripe.rotation.y = i * Math.PI / 4; stripe.position.y = 0.01; g.add(stripe); }
    } else {
      const top = new THREE.Mesh(K.roundBox(w, 0.35, d, 0.1, 2, 1.2), K.mat(opts.mat || "wood")); top.position.y = -0.175; top.castShadow = top.receiveShadow = true; g.add(top);
      const under = new THREE.Mesh(K.roundBox(w - 0.3, 0.5, d - 0.3, 0.12, 1, 1), K.mat("ashlarGrey")); under.position.y = -0.575; under.castShadow = true; g.add(under);
      for (const s of [-1, 1]) { const trim = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w, 6).rotateZ(Math.PI / 2), K.mat("gold")); trim.position.set(0, -0.015, s * d / 2); g.add(trim); }
    }
    const c = opts.round ? phys.add({ type: "cyl", pos: new V(x, y - 0.35, z), radius: w / 2, height: 0.35, moving: true, surface: "stone" }) : phys.add({ type: "box", pos: new V(x, y - 0.175, z), half: new V(w / 2, 0.175, d / 2), moving: true, surface: "wood" });
    const rec = { g, c, base: new V(x, y, z), fn: fn || (() => new V()), spin: opts.spin || 0, yaw: 0, round: !!opts.round, h: opts.round ? 0.35 : 0.175 };
    g.position.set(x, y, z); movers.push(rec); return rec;
  }
  function crumbleTile(x, y, z, size = 2.1, opts = {}) {
    const mat = keep(new THREE.MeshStandardMaterial({ map: K.mat("ashlar").map, normalMap: K.mat("ashlar").normalMap, color: 0xfff1dc, roughness: 0.8 }));
    const m = new THREE.Mesh(K.roundBox(size, 0.4, size, 0.1, 2, 1), mat); m.position.set(x, y - 0.2, z); m.castShadow = m.receiveShadow = true; m.userData.anim = true; add(m);
    const c = phys.box(new V(x, y - 0.2, z), new V(size / 2, 0.2, size / 2), { surface: "stone", tag: "crumble" });
    const rec = { m, c, home: new V(x, y - 0.2, z), state: "idle", t: 0, warn: opts.warn || 0.75, back: opts.back || 3 }; crumbles.push(rec); return rec;
  }
  // glowing panel that appears and vanishes on a fixed rhythm (blinks for 1 s before vanishing)
  function timedPlatform(x, y, z, w, d, period = 4, offset = 0, color = 0x37d6c6) {
    const mat = keep(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, transparent: true, opacity: 0.92, roughness: 0.3 }));
    const m = new THREE.Mesh(K.roundBox(w, 0.3, d, 0.1, 2, 1), mat); m.position.set(x, y - 0.15, z); m.userData.anim = true; add(m);
    const frame = new THREE.Mesh(K.roundBox(w + 0.2, 0.12, d + 0.2, 0.05, 1, 1), K.mat("iron")); frame.position.set(x, y - 0.36, z); add(frame);
    const c = phys.box(new V(x, y - 0.15, z), new V(w / 2, 0.15, d / 2), { surface: "metal" });
    const rec = { m, mat, c, period, offset }; timed.push(rec); return rec;
  }
  function bouncePad(x, y, z, power = 17.5) {
    const pad = new THREE.Group(); pad.position.set(x, y, z); add(pad); pad.userData.anim = true;
    pad.add(new THREE.Mesh(K.lathe([[0.001, 0], [1.4, 0], [1.4, 0.2], [1.2, 0.3], [0.001, 0.3]], 24), K.mat("ashlarGrey")));
    const topMat = keep(new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: 0xff6a1a, emissiveIntensity: 0.8, roughness: 0.4 }));
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 24), topMat); top.position.y = 0.32; pad.add(top);
    for (let i = 0; i < 3; i++) { const rm = keep(new THREE.MeshBasicMaterial({ color: 0xffe0a0, transparent: true })); const ch = new THREE.Mesh(new THREE.TorusGeometry(0.4 + i * 0.25, 0.04, 6, 24).rotateX(Math.PI / 2), rm); pad.add(ch); anims.push((t) => { const k = (t * 0.8 + i / 3) % 1; ch.position.y = 0.4 + k * 1.6; rm.opacity = 1 - k; }); }
    anims.push((t) => { topMat.emissiveIntensity = 0.6 + Math.sin(t * 5) * 0.3; });
    phys.cyl(new V(x, y, z), 1.25, 0.38, { bounce: power, surface: "metal", tag: "pad" });
  }
  // rotating log(s) at (x,y,z): arms = 1 (one long log) or 2 (a cross). Pushes you; jump over it.
  function sweeper(x, y, z, len, speed = 0.55, arms = 1, height = 0.55) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.userData.anim = true; add(g);
    g.add(new THREE.Mesh(K.lathe([[0.001, 0], [0.6, 0], [0.5, height + 0.75], [0.001, height + 0.85]], 16), K.mat("ashlarGrey")));
    const cs = [];
    for (let a = 0; a < arms; a++) {
      const arm = new THREE.Group(); arm.rotation.y = a * Math.PI / 2; g.add(arm);
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, len, 12).rotateZ(Math.PI / 2), K.mat("bark")); log.position.y = height; log.castShadow = true; arm.add(log);
      for (const s of [-1, 1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), keep(new THREE.MeshStandardMaterial({ color: 0xff8a3a, roughness: 0.6 }))); pad.position.set(s * len / 2, height, 0); arm.add(pad); }
      cs.push(phys.add({ type: "box", pos: new V(x, y + height, z), half: new V(len / 2, 0.35, 0.35), moving: true, surface: "wood", quat: yawQ(a * Math.PI / 2) }));
    }
    phys.cyl(new V(x, y, z), 0.55, height + 0.8);
    sweepers.push({ g, cs, angle: 0, speed, arms });
  }
  // padded bumper swinging on a frame across the path (knocks you back gently — no damage)
// padded log swinging SIDEWAYS across the path like a pendulum (knocks you aside — no damage). Dash through
// when it is out to one side. yaw = direction of the path; bobLen = log length along the path.
function swinger(x, y, z, yaw, len = 3.4, period = 2.6, phase = 0, amp = 1.0, bobLen = 1.4) {
  const A = Math.sin(amp) * len, half = A + 0.95;
  const frame = new THREE.Group(); frame.position.set(x, y, z); frame.rotation.y = yaw; add(frame);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(K.roundBox(0.4, len + 1.6, 0.4, 0.06, 1, 1), K.mat("woodDark")); post.position.set(s * half, (len + 1.6) / 2 - 0.8, 0); post.castShadow = true; frame.add(post);
    const foot = new THREE.Mesh(K.roundBox(1.0, 0.35, 1.0, 0.08, 1, 1), K.mat("ashlarGrey")); foot.position.set(s * half, -0.95, 0); frame.add(foot);
  }
  const top = new THREE.Mesh(K.roundBox(half * 2 + 0.4, 0.4, 0.45, 0.06, 1, 1), K.mat("woodDark")); top.position.y = len + 0.8; frame.add(top);
  const rx = new V(Math.cos(yaw), 0, -Math.sin(yaw));
  for (const s of [-1, 1]) phys.box(new V(x + rx.x * s * half, y + (len + 1.6) / 2 - 0.8, z + rx.z * s * half), new V(0.2, (len + 1.6) / 2, 0.2), { quat: yawQ(yaw) });
  const g = new THREE.Group(); g.position.set(x, y + len + 0.8, z); g.rotation.y = yaw; g.userData.anim = true; add(g);
  const arm = new THREE.Group(); g.add(arm);
  for (const s of [-1, 1]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, len, 6), K.mat("woodDark")); rope.position.set(0, -len / 2, s * bobLen * 0.32); arm.add(rope); }
  const bobMat = keep(new THREE.MeshStandardMaterial({ color: 0xe2453c, roughness: 0.55 }));
  const bob = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, bobLen, 16).rotateX(Math.PI / 2), bobMat); bob.position.y = -len; bob.castShadow = true; arm.add(bob);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(s * Math.PI / 2), K.mat("cream")); cap.position.set(0, -len, s * bobLen / 2); arm.add(cap); }
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 6, 18), K.mat("gold")); band.position.y = -len; arm.add(band);
  const c = phys.add({ type: "box", pos: new V(x, y + 0.8, z), half: new V(0.55, 0.55, bobLen / 2 + 0.05), moving: true, quat: yawQ(yaw), surface: "wood" });
  swings.push({ g, arm, c, x, y, z, yaw, rx, len, period, phase, amp, pivotY: y + len + 0.8, bobLen });
}
  // updraft column: lifts you while inside; forward = push direction (Vector3)
  function updraft(x, y, z, height = 9, forward = new V(0, 0, -7), radius = 2.1, cap = 0) {
    const fan = new THREE.Group(); fan.position.set(x, y, z); add(fan);
    fan.add(new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.25, 8, 28).rotateX(Math.PI / 2), K.mat("ashlarGrey")));
    fan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.4, 12), K.mat("iron")));
    const blades = new THREE.Group(); blades.userData.anim = true; const bm = keep(new THREE.MeshStandardMaterial({ color: 0xe2453c, roughness: 0.5 }));
    for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(K.roundBox(1.6, 0.06, 0.5, 0.03, 1, 1), bm); b.position.x = 0.85; b.rotation.x = 0.35; const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; p.add(b); blades.add(p); }
    blades.position.y = 0.1; fan.add(blades); anims.push((t, dt) => { blades.rotation.y += dt * 9; });
    const colMat = keep(new THREE.MeshBasicMaterial({ color: 0xbff8ff, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    const col = new THREE.Mesh(new THREE.CylinderGeometry(radius - 0.2, radius - 0.2, height, 24, 1, true), colMat); col.position.y = height / 2 + 0.1; fan.add(col);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 0.8, 8, 10), K.mat(T.rock)); base.position.y = -4.3; fan.add(base);
    phys.cyl(new V(x, y - 8.2, z), 0.9, 8.2);
    const w = { kind: "up", inside: false, pos: new V(x, y, z), forward, height, cap };
    phys.trigger({ pos: new V(x, y + height / 2, z), radius, hy: height / 2, onEnter: () => { w.inside = true; ctx.audio.play("wind-gust"); }, onExit: () => { w.inside = false; } });
    winds.push(w);
  }
  // side gusts across a stretch: blows sideways in pulses (blue streaks warn 1 s before each gust)
  function gustZone(x, y, z, hx, hz, dir = new V(1, 0, 0), strength = 16, period = 4.5, offset = 0) {
    const w = { kind: "gust", inside: false, pos: new V(x, y, z), dir: dir.clone().normalize(), strength, period, offset, hx, hz, warn: false };
    phys.trigger({ pos: new V(x, y + 1.5, z), half: new V(hx, 2.5, hz), onEnter: () => { w.inside = true; }, onExit: () => { w.inside = false; } });
    // banners + windsock show direction
    const sockMat = keep(new THREE.MeshStandardMaterial({ color: 0xff8a3a, roughness: 0.7 }));
    for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(x - dir.x * (hx + 0.6), y, z + s * hz * 0.7); add(g); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 6).translate(0, 1.3, 0), K.mat("iron"))); const sock = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.2, 10, 1, true).rotateZ(-Math.PI / 2), sockMat); sock.position.set(0.6, 2.4, 0); const pv = new THREE.Group(); pv.rotation.y = Math.atan2(-dir.z, dir.x); pv.add(sock); pv.position.y = 0; g.add(pv); g.userData.anim = true; w.socks = (w.socks || []).concat(sock); }
    winds.push(w); return w;
  }
  function medallion(id, x, y, z) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.userData.anim = true; add(g);
    const coinMat = keep(new THREE.MeshStandardMaterial({ color: 0xffd25a, metalness: 0.9, roughness: 0.25, emissive: 0x6a4a00, emissiveIntensity: 0.6 }));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.1, 28).rotateX(Math.PI / 2), coinMat));
    const starMat = keep(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x37d6c6, emissiveIntensity: 1.4 }));
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0).scale(1, 1, 0.3), starMat); st.position.z = s * 0.08; g.add(st); }
    const owned = ctx.state.has(`${cfg.id}:medallion:${id}`); if (owned) { coinMat.transparent = true; coinMat.opacity = 0.5; }
    medallions.push({ id, g, pos: new V(x, y, z), taken: false, everOwned: owned });
  }
  const arrowMat = keep(new THREE.MeshBasicMaterial({ color: 0x7ff2e6, transparent: true, opacity: 0.85, depthWrite: false }));
  function arrow(x, y, z, yaw = N) { const s = new THREE.Shape(); s.moveTo(-0.5, -0.3); s.lineTo(0, 0.25); s.lineTo(0.5, -0.3); s.lineTo(0.5, 0.0); s.lineTo(0, 0.55); s.lineTo(-0.5, 0.0); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(yaw + Math.PI); const m = new THREE.Mesh(g, arrowMat); m.position.set(x, y + 0.03, z); add(m); }
  function sign(lines, x, y, z, yaw, opts = {}) { const s = K.signpost(lines, Object.assign({ w: 2.8, h: 1.1, sizes: [44, 26, 24] }, opts)); s.position.set(x, y, z); s.rotation.y = yaw; add(s); phys.box(new V(x, y + 1.1, z), new V(1.4, 1.1, 0.12), { quat: yawQ(yaw) }); }
  // start area: arch (timer starts past it), course sign, start flag, return portal to the hub
  function startArea(spawn, archZ, title, gem = 0x37d6c6, bannerColor = "#1f8f8a") {
    const arch = K.archFrame(4.4, 5.6, 1.0, { gem, stone: "ashlar" }); arch.position.set(spawn.x, spawn.y, archZ); add(arch);
    for (const s of [-1, 1]) phys.box(new V(spawn.x + s * 2.6, spawn.y + 2.3, archZ), new V(0.4, 2.3, 0.5));
    const b = K.bannerMesh(1.0, 2.2, bannerColor, "#f3c45a"); b.position.set(spawn.x, spawn.y + 8.2, archZ + 0.1); add(b);
    sign(title, spawn.x - 4.2, spawn.y, archZ + 3, 0.35, { bg: bannerColor });
    checkpoint(spawn.x + 3.5, spawn.y, archZ + 4, N);
    const home = K.archFrame(2.6, 3.8, 0.7, { gem: 0xffb04a, stone: "ashlarGrey", thick: 0.55 }); home.position.set(spawn.x + 6.2, spawn.y, spawn.z + 1); home.rotation.y = -Math.PI / 2; add(home);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), keep(new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.55 }))); glow.position.set(spawn.x + 6.2, spawn.y + 2.4, spawn.z + 1); glow.rotation.y = -Math.PI / 2; add(glow);
    for (const s of [-1, 1]) phys.box(new V(spawn.x + 6.2, spawn.y + 1.6, spawn.z + 1 + s * 1.6), new V(0.4, 1.6, 0.4));
    ctx.addInteract({ pos: new V(spawn.x + 5.2, spawn.y, spawn.z + 1), radius: 2.4, label: "Return to Aurora Junction", act: () => ctx.travel("hub", "portal") });
    for (const s of [-1, 1]) { scatter.add("lamp", K.lampParts, spawn.x + s * 3.1, spawn.y, archZ + 1.9); phys.cyl(new V(spawn.x + s * 3.1, spawn.y, archZ + 1.9), 0.22, 3.5); }
    arrow(spawn.x, spawn.y, archZ - 2, N);
    kit.spawn = { pos: spawn.clone().add(new V(0, 0.05, 0)), yaw: N }; kit.startZ = archZ;
  }
  function finishBell(x, y, z) {
    const plat = new THREE.Mesh(K.lathe([[0.001, 0], [3.6, 0], [3.6, 0.5], [3.3, 0.6], [0.001, 0.6]], 28), K.mat("ashlar")); plat.position.set(x, y - 0.6, z); plat.castShadow = plat.receiveShadow = true; add(plat); phys.cyl(new V(x, y - 0.6, z), 3.6, 0.6);
    const arch = K.archFrame(2.6, 3.6, 0.6, { gem: 0xffd23a, stone: "marble", thick: 0.45 }); arch.position.set(x, y, z - 1.4); add(arch);
    for (const s of [-1, 1]) phys.box(new V(x + s * 1.52, y + 1.2, z - 1.4), new V(0.24, 1.2, 0.3));
    bell = new THREE.Group(); bell.position.set(x, y + 3.0, z - 1.4); bell.userData.anim = true; add(bell);
    const bm = new THREE.Mesh(K.lathe([[0.001, 0.9], [0.18, 0.88], [0.32, 0.6], [0.42, 0.15], [0.6, 0], [0.55, -0.05], [0.001, 0.2]], 24), keep(new THREE.MeshStandardMaterial({ color: 0xffcf4a, metalness: 0.95, roughness: 0.2, side: THREE.DoubleSide }))); bm.position.y = -0.9; bell.add(bm);
    finishAt = new V(x, y, z);
    phys.trigger({ pos: new V(x, y + 1, z), radius: 2.6, hy: 2, onEnter: () => finish() });
    sign(["Summit Bell", "Touch the bell to finish!"], x + 2.8, y, z + 1.6, -0.6, { w: 2.4, postH: 1.6, sizes: [40, 24] });
  }
  // sky scenery: cloud sea + high clouds + distant islands (seeded)
  function sky(o = {}) {
    const n = Math.round(70 * Math.max(0.5, Q.foliage)), cz = o.centerZ ?? -90, R = (k) => { const s = Math.sin(k * 12.9898 + (o.seed || 1) * 78.233) * 43758.5453; return s - Math.floor(s); };
    const quads = []; for (let i = 0; i < n; i++) { const a = R(i) * Math.PI * 2, r = 20 + R(i + 99) * 190, sc = 40 + R(i + 199) * 50; const q = new THREE.PlaneGeometry(sc, sc * 0.7).rotateX(-Math.PI / 2); q.rotateY(R(i + 299) * Math.PI); q.translate(Math.cos(a) * r, (o.seaY ?? -22) - R(i + 399) * 12, cz + Math.sin(a) * r); quads.push(q); }
    const seaMat = keep(new THREE.MeshBasicMaterial({ map: cloudSprite().map, color: o.cloudColor ?? 0xffffff, transparent: true, depthWrite: false, fog: true, opacity: 0.95 })); const sm = new THREE.Mesh(K.merge(quads), seaMat); quads.forEach((q) => q.dispose()); sm.renderOrder = 1; add(sm);
    const cm = keep(new THREE.SpriteMaterial({ map: cloudSprite().map, color: o.cloudColor ?? 0xffffff, transparent: true, depthWrite: false, fog: true, opacity: 0.95 }));
    for (let i = 0; i < Math.round(20 * Q.foliage) + 6; i++) { const x = (R(i + 500) - 0.5) * 300, z = cz + (R(i + 600) - 0.5) * 320; if (Math.abs(x) < 24 && z < 10 && z > cz * 2.2) continue; const s = new THREE.Sprite(cm); s.position.set(x, 18 + R(i + 700) * 30, z); const sc = 18 + R(i + 800) * 22; s.scale.set(sc, sc * 0.5, 1); add(s); }
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), keep(new THREE.MeshBasicMaterial({ color: o.seaColor ?? 0xe6f2ff, fog: true }))); sea.position.set(0, (o.seaY ?? -22) - 8, cz); add(sea);
    for (const [x, y, z, r, s] of o.far || []) { const g = K.island(r, r * 1.5, s, { vines: Q.foliage > 0.5, top: T.top, rock: T.rock }); g.position.set(x, y, z); g.userData.anim = true; add(g); const tv = T.trees[s % T.trees.length]; scatter.add("tfar" + tv + (s % 3), () => K.treeParts(tv, s % 3 + 1), x + r * 0.3, y, z, s, 1.1); if (s % 2 && Q.foliage > 0.5 && o.falls !== false) { const f = K.waterfall(2.2, 20, { curve: 0.5 }); f.position.set(x - r * 0.9, y - 0.3, z); f.rotation.y = -Math.PI / 2; add(f); } anims.push((t) => { g.position.y = y + Math.sin(t * 0.3 + s) * 0.8; }); }
  }

  // ---------- run logic ----------
  const run = { state: "ready", time: 0, cp: 0, medals: [], practice: !!ctx.params?.practice, id: null };
  const newRunId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function resetRun(toStart) {
    run.state = "ready"; run.time = 0; run.cp = 0; run.medals = []; run.id = newRunId();
    for (const c of cps) { c.lit = false; c.flagMat.color.set(0x8a90a8); c.flagMat.emissive.set(0x000000); }
    for (const m of medallions) { m.taken = false; m.g.visible = true; }
    for (const t of crumbles) resetTile(t);
    if (toStart) { ctx.controller.teleport(kit.spawn.pos, kit.spawn.yaw); ctx.controller.setCheckpoint(kit.spawn.pos, kit.spawn.yaw); ctx.snapCamera(); }
    updateHud();
  }
  function reachCheckpoint(cp) {
    if (run.state === "done" || cp.start || cp.i <= run.cp) return;
    run.cp = cp.i; cp.lit = true; cp.flagMat.color.set(0x37d6c6); cp.flagMat.emissive.set(0x1fb3b0);
    for (const c of cps) if (c.i < cp.i && !c.lit) { c.lit = true; c.flagMat.color.set(0x37d6c6); }
    ctx.controller.setCheckpoint(new V(cp.pos.x - 1.2 * Math.sign(cp.pos.x || 1), cp.pos.y + 0.05, cp.pos.z), cp.yaw);
    ctx.audio.play("checkpoint"); ctx.particles.ring(new V(cp.pos.x, cp.pos.y + 0.2, cp.pos.z), [0x37d6c6, 0xbff8ff, 0xffffff], 36);
    ctx.ui.banner("Checkpoint!", `${cp.i} of ${cps.length - 1}${run.practice ? "" : " · " + fmtTime(run.time)}`, 1300);
    updateHud();
  }
  function finish() {
    if (run.state !== "running") return;
    if (run.cp < cps.length - 1) { ctx.ui.toast("🔔", "Almost!", "Pass every checkpoint flag before ringing the bell."); return; }
    run.state = "done"; ctx.audio.play("finish"); bellRing = 1.2;
    ctx.particles.confetti(finishAt.clone().add(new V(0, 2.5, -1)));
    ctx.controller.frozen = true; ctx.avatar.cheer = 2;
    const t = Math.round(run.time * 10) / 10, M = cfg.medalTimes, A = cfg.achievements || {};
    setTimeout(() => {
      ctx.controller.frozen = false;
      const actions = { retry: () => resetRun(true), hub: () => ctx.travel("hub", "portal") };
      if (run.practice) { ctx.showResults({ practice: true, time: t, medalTimes: M, courseName: cfg.name }, actions); return; }
      const before = ctx.state.p.progress.parkour[cfg.id]?.best ?? null;
      const res = ctx.state.finishCourse(cfg.id, run.id, t, M, run.medals);
      if (A.finish) ctx.state.achieve(A.finish); if (res && res.medal === "gold" && A.gold) ctx.state.achieve(A.gold);
      if (cfg.onFinish) cfg.onFinish(res);
      ctx.showResults(Object.assign({ courseName: cfg.name, medalTimes: M, prevBest: before }, res || { time: t, medal: "none", rewards: [] }), actions);
    }, 1800);
  }
  function resetTile(t) { t.state = "idle"; t.t = 0; t.c.enabled = true; t.m.visible = true; t.m.position.copy(t.home); t.m.rotation.set(0, 0, 0); t.m.material.color.set(0xfff1dc); t.m.material.emissive.set(0x000000); }
  function updateHud() { ctx.runHud({ time: run.state === "ready" ? 0 : run.time, cp: run.cp, cps: cps.length - 1, medals: medallions.filter((m) => m.taken || m.everOwned).length, medalsTotal: medallions.length, practice: run.practice, goal: run.practice ? "Practice — no timer pressure" : nextGoal() }); }
  function nextGoal() { const best = ctx.state.p.progress.parkour[cfg.id]?.best, M = cfg.medalTimes; for (const [m, tt] of [["Bronze", M.bronze], ["Silver", M.silver], ["Gold", M.gold]]) if (best == null || best > tt) return `${m}: under ${fmtTime(tt)}`; return `Best ${fmtTime(best)} — beat it!`; }

  const _p = new V(), _f = new V();
  const kit = {
    root, scatter, add, keep, anims, run, V, N, yawQ,
    isle, pillar, beam, slab, checkpoint, mover, crumbleTile, timedPlatform, bouncePad, sweeper, swinger, updraft, gustZone, medallion, arrow, sign, startArea, finishBell, sky,
    // Build the world object (merge course-specific extras)
    world(extra = {}) {
      scatter.build();
      const base = {
        id: cfg.id, music: "skybreak", ambience: "sky", isCourse: true, killY: -16, _debug: { timed, swings, winds, movers, crumbles, cps, run },
        spawns: { start: kit.spawn },
        enter() {
          resetRun(true);
          ctx.ui.objective(run.practice ? "Practice run: explore freely. Pause → Restart for a timed run." : "Reach the summit bell! The timer starts when you pass through the arch.");
          const P = ctx.state.p; if (!P.progress.visited.includes(cfg.id)) P.progress.visited.push(cfg.id);
          ctx.state.achieve("portal-hopper");
          const r = P.progress.parkour[cfg.id] || (P.progress.parkour[cfg.id] = { best: null, runs: 0, finishes: 0, medallions: [], pbClaims: 0, bestMedal: "none", checkpoint: 0 }); r.runs++; ctx.save();
          if (extra.intro) extra.intro();
        },
        restart() { resetRun(true); ctx.ui.toast("↺", "Run restarted", "Back at the start line."); },
        togglePractice() { run.practice = !run.practice; resetRun(true); },
        get practice() { return run.practice; },
        respawn() { ctx.controller.respawn(); },
        activeRun() { return run.state === "running" && run.time > 3; },
        update(dt) {
          const C = ctx.controller, p = C.pos, time = ctx.time;
          if (run.state === "ready" && p.z < kit.startZ) { run.state = "running"; run.time = 0; ctx.audio.play("go"); ctx.ui.banner("Go!", run.practice ? "Practice" : "", 900); }
          if (run.state === "running") run.time += dt;
          for (const m of movers) {
            const np = m.base.clone().add(m.fn(time)); np.y -= m.h; m.c.delta.copy(np).sub(m.c.pos); m.c.vel.copy(m.c.delta).multiplyScalar(1 / dt);
            if (m.spin) { const d = m.spin * dt; m.yaw += d; m.c.dYaw = d; m.c.setTransform(np, m.round ? null : yawQ(m.yaw)); } else m.c.setTransform(np);
          }
          for (const s of sweepers) { const d = dt * s.speed; s.angle += d; s.cs.forEach((c, i) => { c.setTransform(null, yawQ(s.angle + i * Math.PI / 2)); c.dYaw = d; c.delta.set(0, 0, 0); }); }
          for (const s of swings) { const a = Math.sin((time + s.phase) / s.period * Math.PI * 2) * s.amp; s.angle = a; const np = new V(s.x + s.rx.x * Math.sin(a) * s.len, s.pivotY - Math.cos(a) * s.len, s.z + s.rx.z * Math.sin(a) * s.len); s.c.delta.copy(np).sub(s.c.pos); s.c.vel.copy(s.c.delta).multiplyScalar(1 / dt); s.c.setTransform(np); }
          for (const tp of timed) { const ph = ((time + tp.offset) % tp.period) / tp.period; tp.solid = ph < 0.62; tp.warn = ph >= 0.42 && ph < 0.62; tp.c.enabled = tp.solid; }
          for (const t of crumbles) {
            if (t.state === "idle" && C.grounded && C.ground === t.c) { t.state = "warn"; t.t = 0; ctx.audio.play("crumble-warn"); }
            else if (t.state === "warn") { t.t += dt; if (t.t > t.warn) { t.state = "fall"; t.t = 0; t.c.enabled = false; ctx.audio.play("crumble"); ctx.particles.dust(t.home.clone().add(new V(0, 0.2, 0)), 12); } }
            else if (t.state === "fall") { t.t += dt; if (t.t > t.back) resetTile(t); }
          }
          // winds
          _f.set(0, 0, 0);
          for (const w of winds) {
            if (w.kind === "up" && w.inside) { _f.y += C.vel.y < 6.5 ? 44 : 20; _f.add(w.forward); if (w.cap) { const hv = Math.hypot(C.vel.x, C.vel.z); if (hv > w.cap) { C.vel.x *= w.cap / hv; C.vel.z *= w.cap / hv; } } if (Math.random() < dt * 30 * ctx.particles.mult) ctx.particles.emit({ pos: new V(w.pos.x + (Math.random() - 0.5) * 3, w.pos.y + 0.5, w.pos.z + (Math.random() - 0.5) * 3), count: 1, speed: 0.3, up: 8, life: 1.1, size: 0.25, color: 0xe6fbff, gravity: 0, drag: 0.3, alpha: 0.6 }); }
            if (w.kind === "gust") {
              const ph = ((time + w.offset) % w.period) / w.period; const blowing = ph > 0.55 && ph < 0.85; w.warn = ph > 0.33 && ph <= 0.55; w.blowing = blowing;
              if (blowing && w.inside) { _f.addScaledVector(w.dir, w.strength); }
              if ((blowing || w.warn) && Math.random() < dt * (blowing ? 40 : 12) * ctx.particles.mult) ctx.particles.emit({ pos: new V(w.pos.x - w.dir.x * w.hx + (Math.random() - 0.5) * 0.5, w.pos.y + 0.5 + Math.random() * 2.5, w.pos.z + (Math.random() - 0.5) * w.hz * 2), count: 1, speed: 0.2, up: 0, life: 0.9, size: 0.22, color: blowing ? 0xe6fbff : 0x9fd8ff, gravity: 0, drag: 0, alpha: 0.7, spread: 0, jitter: 0.1 }) || ctx.particles.n > 0 && (ctx.particles.v[(ctx.particles.n - 1) * 3] = w.dir.x * (blowing ? 14 : 5), ctx.particles.v[(ctx.particles.n - 1) * 3 + 2] = w.dir.z * (blowing ? 14 : 5));
              if (blowing && !w.wasBlowing && w.inside) ctx.audio.play("wind-gust"); w.wasBlowing = blowing;
            }
          }
          C.extForce.copy(_f);
          // knock-back from swinging bumpers
          for (const s of swings) { const dx = p.x - s.c.pos.x, dz = p.z - s.c.pos.z, across = dx * s.rx.x + dz * s.rx.z, along = -dx * s.rx.z + dz * s.rx.x; if (Math.abs(across) < 0.95 && Math.abs(along) < s.bobLen / 2 + 0.4 && p.y < s.c.pos.y + 0.6 && p.y + 1.75 > s.c.pos.y - 0.6 && (!s.cool || time > s.cool)) { const v = s.c.vel, sp = Math.hypot(v.x, v.z) > 0.5 ? 1 : 0; const dir = sp ? Math.sign(v.x * s.rx.x + v.z * s.rx.z) : Math.sign(across || 1); C.vel.x += s.rx.x * dir * 6; C.vel.z += s.rx.z * dir * 6; C.vel.y = Math.max(C.vel.y, 3.5); C.grounded = false; s.cool = time + 0.6; ctx.audio.play("bounce", { pitch: 0.7 }); } }
          // medallions
          for (const m of medallions) if (!m.taken && m.g.visible && m.pos.distanceTo(_p.set(p.x, p.y + 0.9, p.z)) < 1.3) {
            m.taken = true; m.g.visible = false; run.medals.push(m.id); ctx.audio.play("medal"); ctx.particles.sparkle(m.pos.clone(), [0xffd25a, 0xffffff], 30);
            const paid = run.practice ? null : ctx.state.collectMedallion(cfg.id, m.id);
            const rr = ctx.state.p.progress.parkour[cfg.id]; if (!run.practice && rr && !rr.medallions.includes(m.id)) rr.medallions.push(m.id);
            if (medallions.every((q) => ctx.state.has(`${cfg.id}:medallion:${q.id}`))) { ctx.state.grant(`${cfg.id}:all-medallions`, { tokens: 20, xp: 20 }, "All medallions"); if (cfg.achievements?.medallions) ctx.state.achieve(cfg.achievements.medallions); }
            ctx.ui.toast("🏅", "Medallion found!", paid ? `+${paid.tokens} Lux Tokens` : (run.practice ? "Practice — rewards only in timed runs" : "Already collected before"));
            ctx.save();
          }
          if (extra.update) extra.update(dt);
          updateHud();
        },
        frame(dt, t) {
          for (const m of movers) { m.g.position.set(m.c.pos.x, m.c.pos.y + m.h, m.c.pos.z); if (m.spin) m.g.rotation.y = m.yaw; }
          for (const s of sweepers) s.g.rotation.y = s.angle;
          for (const s of swings) s.arm.rotation.z = s.angle || 0;
          for (const tp of timed) { tp.m.visible = tp.solid; tp.mat.opacity = tp.warn ? (Math.sin(t * 18) > 0 ? 0.85 : 0.35) : 0.92; tp.mat.emissiveIntensity = tp.warn ? 1.2 : 0.55; }
          for (const tl of crumbles) { if (tl.state === "warn") { const k = tl.t / tl.warn; tl.m.position.set(tl.home.x + (Math.random() - 0.5) * 0.06 * (1 + k), tl.home.y, tl.home.z + (Math.random() - 0.5) * 0.06 * (1 + k)); tl.m.material.color.setRGB(1, 0.85 - k * 0.4, 0.75 - k * 0.45); tl.m.material.emissive.setRGB(0.35 * k, 0.05 * k, 0); } else if (tl.state === "fall") { tl.m.position.y -= dt * (4 + tl.t * 14); tl.m.rotation.x += dt * 0.8; if (tl.t > 1.2) tl.m.visible = false; } }
          for (const w of winds) if (w.socks) for (const s of w.socks) s.scale.set(w.blowing ? 1 : 0.6, 1, w.blowing ? 1 : 0.6);
          for (const m of medallions) if (m.g.visible) { m.g.rotation.y += dt * 2; m.g.position.y = m.pos.y + Math.sin(t * 2.4 + m.pos.x) * 0.15; }
          for (const c of cps) if (c.lit) c.flag.rotation.y = Math.sin(t * 3 + c.i) * 0.15;
          if (bellRing > 0 && bell) { bellRing -= dt; bell.rotation.z = Math.sin(bellRing * 18) * bellRing * 0.4; }
          for (const f of anims) f(t, dt);
          if (extra.frame) extra.frame(dt, t);
        },
        onFall() { ctx.audio.play("fall"); ctx.controller.respawn(); ctx.flash(); },
        titleCamera() { return null; },
        exit() { ctx.controller.extForce.set(0, 0, 0); ctx.runHud(null); ctx.ui.objective(""); },
        dispose() { for (const m of own) m.dispose && m.dispose(); for (const t of crumbles) t.m.material.dispose(); },
      };
      return Object.assign(base, extra.props || {});
    },
  };
  return kit;
}
