// Roblux — the Cove Life town cart: its model, its parking stand and everything that happens when you get in
// and drive. The driving rules themselves are in cart.js. cove-life.js calls update()/frame()/exit()/dispose().
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { signMesh } from "./town-kit.js";
import * as R from "./cart.js";

const V = THREE.Vector3;
const SEAT_Y = 0.14;
export const STAND = { x: 7.4, z: -27, yaw: -Math.PI / 2 };
// the insides of the four shops are for walking only
const NO_CARTS = [[-17, -4, 7.6, 9.6], [17, -4, 8.6, 10.6], [-17, 14, 7.6, 9.6], [17, 14, 6.6, 9.6]];

function buildModel(keep) {
  const g = new THREE.Group(); g.userData.anim = true;
  const std = (color, o = {}) => keep(new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.4 }, o)));
  const paint = std(0x1fb3b0, { roughness: 0.28, metalness: 0.1 }), cream = std(0xfff3dc, { roughness: 0.55 }), dark = std(0x2b2f3a, { roughness: 0.8 }), seatM = std(0xd8894a, { roughness: 0.75 }), chrome = std(0xdfe6ee, { roughness: 0.2, metalness: 0.8 }), wood = K.mat("wood"), light = std(0xfff6cf, { emissive: 0xffe9a0, emissiveIntensity: 0.9 }), tail = std(0xe2453c, { emissive: 0xc02018, emissiveIntensity: 0.5 });
  const parts = new Map(), add = (mat, geo) => { if (!parts.has(mat)) parts.set(mat, []); parts.get(mat).push(geo.index ? geo.toNonIndexed() : geo); };
  const box = (mat, w, h, d, x, y, z, r = 0.06, rx = 0) => add(mat, K.place(K.roundBox(w, h, d, r, 2, 1), x, y, z, 0, 1, rx));
  const bar = (mat, r, len, x, y, z, rx = 0, rz = 0) => add(mat, K.place(new THREE.CylinderGeometry(r, r, len, 10), x, y, z, 0, 1, rx, rz));
  box(dark, 1.2, 0.12, 2.5, 0, 0.3, 0, 0.05);                       // floor
  box(paint, 1.34, 0.5, 0.62, 0, 0.58, 1.02, 0.2);                  // rounded nose
  box(paint, 1.34, 0.16, 0.5, 0, 0.84, 0.72, 0.07, -0.35);          // dash
  box(cream, 1.0, 0.12, 0.04, 0, 0.6, 1.33, 0.02);                  // front stripe
  for (const s of [-1, 1]) {
    box(paint, 0.13, 0.3, 1.15, s * 0.6, 0.42, 0.05, 0.06);         // sills
    box(paint, 0.16, 0.42, 1.05, s * 0.62, 0.62, -0.78, 0.08);      // rear sides
    add(light, K.place(new THREE.SphereGeometry(0.12, 16, 12).scale(1, 1, 0.5), s * 0.44, 0.72, 1.31)); add(chrome, K.place(new THREE.TorusGeometry(0.125, 0.022, 8, 20), s * 0.44, 0.72, 1.32));
    box(tail, 0.14, 0.1, 0.05, s * 0.56, 0.66, -1.32, 0.02);
    for (const z of [0.72, -0.62]) bar(chrome, 0.026, 1.18, s * 0.58, 1.36, z); // canopy posts
    add(paint, K.place(new THREE.TorusGeometry(0.37, 0.07, 8, 20, Math.PI).scale(1, 1, 2), s * 0.62, 0.3, 0.84, Math.PI / 2)); add(paint, K.place(new THREE.TorusGeometry(0.37, 0.07, 8, 20, Math.PI).scale(1, 1, 2), s * 0.62, 0.3, -0.84, Math.PI / 2));
  }
  box(seatM, 1.02, 0.17, 0.52, 0, 0.7, -0.12, 0.07); box(seatM, 1.02, 0.5, 0.14, 0, 1.0, -0.42, 0.06, -0.14); box(dark, 1.0, 0.32, 0.46, 0, 0.47, -0.12, 0.04); // bench
  box(wood, 1.1, 0.08, 0.78, 0, 0.62, -0.92, 0.02); for (const z of [-0.55, -1.28]) box(wood, 1.12, 0.26, 0.06, 0, 0.76, z, 0.02); // cargo tray
  bar(chrome, 0.025, 0.36, 0.26, 0.98, 0.47, -0.75);                  // steering column
  // scalloped striped canopy
  for (let i = 0; i < 6; i++) { const m = i % 2 ? cream : paint, x = -0.6 + 0.24 * i; add(m, K.place(K.roundBox(0.241, 0.07, 1.76, 0.015, 1, 1), x, 2.0 - Math.abs(x) * 0.09, 0.05)); for (const z of [0.93, -0.83]) add(m, K.place(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 14, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2), x, 1.97 - Math.abs(x) * 0.09, z)); }
  const body = new THREE.Group(); g.add(body);
  for (const [mat, geos] of parts) { const m = new THREE.Mesh(K.merge(geos), mat); m.castShadow = true; m.receiveShadow = true; body.add(m); }
  const wheelRing = new THREE.TorusGeometry(0.035 + 0.13, 0.026, 8, 22), steering = new THREE.Mesh(wheelRing, dark); steering.position.set(0.26, 1.11, 0.36); steering.rotation.x = -0.82; body.add(steering);
  const tyreG = K.merge([new THREE.CylinderGeometry(0.29, 0.29, 0.2, 22).rotateZ(Math.PI / 2)]), hubG = K.merge([new THREE.CylinderGeometry(0.17, 0.17, 0.215, 16).rotateZ(Math.PI / 2), ...[0, 1, 2].map((i) => K.roundBox(0.23, 0.05, 0.3, 0.01, 1, 1).rotateX(i * Math.PI / 3))].map((q) => (q.index ? q.toNonIndexed() : q)));
  const wheels = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const turn = new THREE.Group(), spin = new THREE.Group(); turn.position.set(sx * 0.62, 0.29, sz * 0.84); const t = new THREE.Mesh(tyreG, dark), h = new THREE.Mesh(hubG, cream); t.castShadow = true; spin.add(t, h); turn.add(spin); g.add(turn); return { turn, spin, front: sz > 0 }; });
  return { g, body, steering, wheels };
}

// o: { ground, wet, npcs: () => [npc], places, onLoad(group|null) moves carried things to the tray and back }
export function buildCart(ctx, o) {
  const root = ctx.root, phys = ctx.physics, own = [], keep = (m) => { own.push(m); return m; };
  const M = buildModel(keep); root.add(M.g);
  const c = R.makeCart(STAND.x, STAND.z, STAND.yaw), _c = new V(), _n = new V(), _q = new THREE.Quaternion(), UP = new V(0, 1, 0), list = [], min = new V(), max = new V();
  let riding = false, spin = 0, lastJump = false, visited = new Set(), tilt = { p: 0, r: 0 }, bellT = 0, bumpT = 0;
  const wet = (x, z) => o.wet(x, z);
  const env = {
    ground: o.ground, wet, slow: 0,
    push(x, y, z, r) {
      const out = { x: 0, z: 0 }; _c.set(x, y + 1.02, z); min.set(x - r, y + 0.36, z - r); max.set(x + r, y + 1.9, z + r);
      for (const k of phys.near(min, max, list)) { if (k.cameraOnly || k === solid || k.tag === "npc") continue;
        // test at the height where the shape and the cart overlap, so low walls count and kerbs do not
        _c.y = Math.max(y + 0.4, Math.min(y + 1.7, (Math.max(k.aabb.min.y, y + 0.36) + Math.min(k.aabb.max.y, y + 1.9)) / 2));
        const d = k.sphere(_c, r, _n); if (d <= 0) continue; const h = Math.hypot(_n.x, _n.z); if (h < 0.25) continue; const nx = _n.x / h * d, nz = _n.z / h * d; out.x += nx; out.z += nz; _c.x += nx; _c.z += nz; }
      for (const [bx, bz, w, d] of NO_CARTS) { const dx = _c.x - bx, dz = _c.z - bz, px = w / 2 + r - Math.abs(dx), pz = d / 2 + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) { const v = px * (Math.sign(dx) || 1); out.x += v; _c.x += v; } else { const v = pz * (Math.sign(dz) || 1); out.z += v; _c.z += v; } } }
      return out;
    },
  };
  const solid = phys.add({ type: "box", pos: new V(c.x, 0.6, c.z), half: new V(0.72, 0.62, 1.36), moving: true, tag: "cart" });
  const settle = () => { solid.delta.set(0, 0, 0); solid.setTransform(_c.set(c.x, c.y + 0.62, c.z), _q.setFromAxisAngle(UP, c.yaw)); solid.enabled = !riding; };
  c.y = o.ground(c.x, c.z); settle();

  // parking stand
  { const g = new THREE.Group(); g.position.set(STAND.x, 0, STAND.z); g.rotation.y = STAND.yaw; root.add(g);
    const pad = new THREE.Mesh(K.roundBox(2.6, 0.08, 3.6, 0.03, 1, 1.5), K.mat("flagWarm")); pad.position.y = 0.02; pad.receiveShadow = true; g.add(pad);
    for (const x of [-1.1, 1.1]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 3.2).rotateX(-Math.PI / 2), K.mat("cream")); l.position.set(x, 0.075, 0); g.add(l); }
    const post = new THREE.Mesh(K.roundBox(0.14, 2.1, 0.14, 0.04, 1, 1), K.mat("woodDark")); post.position.set(1.7, 1.05, 1.5); post.castShadow = true; g.add(post);
    const s = signMesh(["Town Cart", "Hop in and drive!"], 1.7, 0.62, { bg: "#1f7a78", sizes: [80, 44] }); s.position.set(1.7, 1.8, 1.59); g.add(s);
    const s2 = signMesh(["Town Cart", "Hop in and drive!"], 1.7, 0.62, { bg: "#1f7a78", sizes: [80, 44] }); s2.position.set(1.7, 1.8, 1.41); s2.rotation.y = Math.PI; g.add(s2);
    const p = post.position.clone().applyAxisAngle(UP, STAND.yaw).add(g.position); phys.cyl(new V(p.x, 0, p.z), 0.18, 2.2); o.standPost = p; }

  const seat = new V();
  const sync = () => { // the driver sits left of the middle of the bench
    const lx = 0.26, lz = -0.14, s = Math.sin(c.yaw), k = Math.cos(c.yaw); return seat.set(c.x + lx * k + lz * s, c.y + SEAT_Y, c.z - lx * s + lz * k);
  };
  function getIn() {
    if (riding) return; riding = true; settle(); const C = ctx.controller; C.vel.set(0, 0, 0); C.frozen = true; C.pos.copy(sync()); C.prev.copy(C.pos); C.yaw = C.prevYaw = c.yaw; C.speed = 0; C.grounded = true; C.airTime = 0;
    ctx.avatar.sit = true; lastJump = true; o.onLoad(M.body); ctx.audio.play("equip"); ctx.audio.startEngine(); visited = new Set(); ctx.snapCamera();
    ctx.hudAction("🔔 Bell", bell); ctx.ui.toast("🛺", "Town cart", ctx.input.isTouch ? "Use the stick to drive. Tap Use to get out." : ctx.input.device === "pad" ? "Drive with the left stick. B gets out, A rings the bell." : "W to go, S to brake, A and D to steer. Space rings the bell.");
  }
  function getOut(stay = false) { // stay: the player was moved somewhere else (fast travel), so just let go
    if (!riding) return; riding = false; c.speed = 0; c.steer = 0; const C = ctx.controller; C.frozen = false; ctx.avatar.sit = false; ctx.avatar.root.rotation.x = ctx.avatar.root.rotation.z = 0; o.onLoad(null); ctx.audio.stopEngine(); ctx.hudAction(null);
    if (!stay) { const e = R.exitSpot(c, env); if (e) C.teleport(new V(e.x, o.ground(e.x, e.z) + 0.05, e.z), c.yaw); else { C.teleport(new V(STAND.x - 3, 0.1, STAND.z), -Math.PI / 2); ctx.snapCamera(); } ctx.audio.play("land"); }
    settle();
  }
  function home() { if (riding) getOut(); Object.assign(c, R.makeCart(STAND.x, STAND.z, STAND.yaw)); c.y = o.ground(c.x, c.z); settle(); ctx.audio.play("whoosh"); ctx.ui.toast("🛺", "Town cart", "It's back at its stand on the north street."); }
  function bell() { if (bellT > 0) return; bellT = 0.5; ctx.audio.play("cart-bell"); for (const n of o.npcs()) if (Math.hypot(n.pos.x - c.x, n.pos.z - c.z) < 11) n.avatar.wave = 1.6; }
  const hop = { pos: new V(c.x, 0, c.z), radius: 2.5, get label() { return riding ? "Get out of the cart" : "Drive the town cart"; }, act: () => (riding ? getOut() : getIn()) };
  ctx.addInteract(hop);
  ctx.addInteract({ pos: o.standPost.clone(), radius: 2.4, label: "Call the cart back here", enabled: () => !riding && Math.hypot(c.x - STAND.x, c.z - STAND.z) > 3, act: home });

  return {
    get riding() { return riding; }, cart: c, env, getIn, getOut, home, bell, model: M,
    get away() { return Math.hypot(c.x - STAND.x, c.z - STAND.z) > 3; },
    update(dt, inp = {}) {
      bellT = Math.max(0, bellT - dt); bumpT = Math.max(0, bumpT - dt);
      const C = ctx.controller;
      if (riding) {
        if (C.pos.distanceTo(seat) > 1.5) { getOut(true); return; } // fast travel while driving
        if (inp.jump && !lastJump) bell(); lastJump = !!inp.jump;
        const y = Math.abs((inp.gas || 0) - (inp.brake || 0)) > 0.05 ? inp.gas - inp.brake : inp.y || 0;
        // slow right down for people in front
        let slow = 0; const dir = c.speed < -0.1 ? -1 : 1, fx = Math.sin(c.yaw) * dir, fz = Math.cos(c.yaw) * dir;
        for (const n of o.npcs()) { const dx = n.pos.x - c.x, dz = n.pos.z - c.z, ahead = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx); if (ahead > 0 && ahead < 5.2 && side < 1.25) slow = Math.max(slow, Math.min(1, (5.2 - ahead) / 2.6)); }
        env.slow = slow; const vx = c.x, vz = c.z;
        R.stepCart(c, dt, { x: inp.x || 0, y }, env);
        if (slow >= 1 && Math.sign(c.speed) === dir && Math.abs(c.speed) > 0) { c.x = vx; c.z = vz; c.speed = 0; c.trip = 0; } // never touch a person
        if (c.bump > 1.5 && bumpT <= 0) { bumpT = 0.4; ctx.audio.play("land"); }
        if (c.trip) ctx.state.note("cart", c.trip);
        for (const p of o.places) if (!visited.has(p.id) && Math.hypot(p.x - c.x, p.z - c.z) < 11) { visited.add(p.id); if (visited.size >= 5) ctx.state.achieve("cove-driver"); }
        C.pos.copy(sync()); C.yaw = c.yaw; ctx.audio.setEngine(Math.abs(c.speed) / R.CART.top * 0.45, false, Math.abs(y));
      }
      hop.pos.set(riding ? C.pos.x : c.x, c.y, riding ? C.pos.z : c.z);
    },
    frame(dt) {
      // while driving, follow the smoothed avatar exactly so the driver never slides about on the seat
      const A = ctx.avatar.root, yaw = riding ? A.rotation.y : c.yaw, sy = Math.sin(yaw), cy = Math.cos(yaw);
      const x = riding ? A.position.x - 0.26 * cy + 0.14 * sy : c.x, z = riding ? A.position.z + 0.26 * sy + 0.14 * cy : c.z, y = riding ? A.position.y - SEAT_Y : c.y, fx = Math.sin(yaw), fz = Math.cos(yaw), k = 1 - Math.exp(-dt * 9);
      const pitch = Math.atan2(o.ground(x - fx, z - fz) - o.ground(x + fx, z + fz), 2), roll = Math.atan2(o.ground(x + fz * 0.6, z - fx * 0.6) - o.ground(x - fz * 0.6, z + fx * 0.6), 1.2);
      tilt.p += (pitch - tilt.p) * k; tilt.r += (roll - tilt.r) * k;
      M.g.position.set(x, y + 0.05, z); M.g.rotation.set(tilt.p, yaw, tilt.r, "YXZ"); if (riding) { A.rotation.order = "YXZ"; A.rotation.x = tilt.p; A.rotation.z = tilt.r; }
      M.body.rotation.z += (-c.steer * c.speed * 0.012 - M.body.rotation.z) * k;
      spin += c.speed * dt / 0.29; for (const w of M.wheels) { w.spin.rotation.x = spin; if (w.front) w.turn.rotation.y = -c.steer * 0.9; } M.steering.rotation.z = c.steer * 2.4;
      if (riding) { // the view swings round behind the cart by itself
        const f = ctx.follow; if (f && f.idle > 0.7 && Math.abs(c.speed) > 0.6) { let d = yaw + Math.PI - f.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); f.yaw += d * Math.min(1, dt * 2.4); }
      }
    },
    exit() { if (riding) getOut(true); },
    dispose() { for (const m of own) m.dispose && m.dispose(); },
  };
}
