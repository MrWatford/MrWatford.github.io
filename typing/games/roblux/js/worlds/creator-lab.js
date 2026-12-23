// Roblux — Creator Lab: build your own obstacle levels out of ready parts, then run them with the normal character.
// Build mode uses the same "decorate" screen mode as Your Home (mouse, touch and controller). Rules, level codes and
// saving live in js/creator/rules.js; models and solid shapes in js/creator/parts.js. Nothing is ever sent online.
import * as THREE from "../../lib/three.module.min.js";
import { courseKit } from "./course-kit.js";
import { el, fmtTime } from "../ui/ui.js";
import { objectThumb } from "../ui/creator.js";
import { ghostify, tintGhost, disposeGhost } from "../home/decor-models.js";
import * as R from "../creator/rules.js";
import { buildKit, onePart, LevelView, solidify, centre, yawOf, slideAt, liftAt, blinkAt } from "../creator/parts.js";

const V = THREE.Vector3, G = R.GRID, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const BASE = { sunDir: [0.45, 0.7, 0.4], bloom: 0.09, bloomThreshold: 1.4, fogNear: 90, fogFar: 330, envIntensity: 0.6, contrast: 1.04, exposure: 1 };
const SKY = {
  day: { ...BASE, top: 0x3d8cf0, horizon: 0xd6efff, bottom: 0xbfe0f5, sunColor: 0xfff2d8, sunIntensity: 2.8, skyLight: 0xd6ecff, groundLight: 0x8a9a7a, hemi: 1.05, fog: 0xd2eaf8, saturation: 1.06, clouds: 0.8, tint: 0xc2def6 },
  sunset: { ...BASE, top: 0x4a5ab8, horizon: 0xffc58f, bottom: 0xf0a08a, sunColor: 0xffc890, sunIntensity: 2.5, skyLight: 0xf0d0e0, groundLight: 0x9a7a7a, hemi: 1.0, fog: 0xf5c5a5, saturation: 1.08, clouds: 0.9, tint: 0xffd2b8 },
  night: { ...BASE, top: 0x141c4e, horizon: 0x4a5aa8, bottom: 0x2a3270, sunColor: 0xc8d4ff, sunIntensity: 1.7, skyLight: 0x9ab0ff, groundLight: 0x4a4a78, hemi: 1.05, fog: 0x3a4688, saturation: 1.08, clouds: 0.5, tint: 0x6a78c0 },
};
const SKY_NAMES = { day: "☀ Day", sunset: "🌅 Sunset", night: "🌙 Night" };

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, state = ctx.state, shop = R.workshop(state), own = [], keep = (m) => { own.push(m); return m; };
  // ---------- scenery: a cloud sea with far islands (shared with Skybreak Trails) ----------
  const ck = courseKit(ctx, { id: "creator-lab", name: "Creator Lab", medalTimes: {} }); ck.sky({ centerZ: 0, seed: 4, seaY: -20, far: [[-70, -8, -40, 9, 3], [74, -4, 10, 11, 6], [-62, -2, 58, 8, 8], [58, 2, -78, 10, 11], [0, -6, -120, 14, 5]] }); const scene = ck.world(), clouds = [];
  root.traverse((o) => { if (o.material && !o.isInstancedMesh && (o.material.isMeshBasicMaterial || o.isSprite) && !clouds.some((c) => c.m === o.material)) clouds.push({ m: o.material, c: o.material.color.clone() }); });
  const kit = buildKit(keep), view = new LevelView(root, kit, ctx.quality.shadows);

  // ---------- which level is open ----------
  let cur = { id: null, starter: R.STARTERS[0].id, level: R.cleanLevel(R.STARTERS[0].level) }, mode = "play";
  const hist = new R.History(), atmosphere = () => SKY[cur.level.sky] || SKY.day;
  function applySky() { const a = atmosphere(), t = new THREE.Color(a.tint); for (const c of clouds) c.m.color.copy(c.c).multiply(t); gridL.material.color.set(cur.level.sky === "night" ? 0xbfd4ff : 0x1b3a7a); ctx.renderer.setAtmosphere(a); }
  function load(next) { cur = next; hist.clear(); shop.remember(cur.id || cur.starter); applySky(); view.set(cur.level.parts); const s = part("start"); if (s) { centre(s, E.at); E.at.z = clamp(E.at.z - 7, -G.d, G.d); } else E.at.set(0, 1, 0); }
  const loadOwn = (id) => { const level = shop.open(id); if (level) load({ id, starter: null, level }); return !!level; }, loadStarter = (id) => { const s = R.STARTERS.find((q) => q.id === id); load({ id: null, starter: id, level: R.cleanLevel(s.level) }); };
  const part = (t) => cur.level.parts.find((p) => p.t === t);
  function commit(parts) { hist.push(cur.level.parts); setParts(parts); }
  function setParts(parts) { cur.level.parts = parts; view.set(parts); if (cur.id) shop.store(cur.id, cur.level); trayInfo(); aim(); }

  // ---------- running a level ----------
  const run = { state: "ready", t: 0, clock: 0, stars: 0, cp: 0 }; let solid = null, starItems = [], checks = [], finishIt = null, spawn = { pos: new V(0, 1, 0), yaw: Math.PI };
  const canvas = document.querySelector("#game");
  function startPlay() {
    const why = R.problems(cur.level); if (why.length) { ctx.audio.play("error"); if (mode !== "build") startBuild(); ctx.ui.toast("🛠", "Not ready to play yet", why[0]); return false; }
    if (mode === "build") endBuild(); mode = "play"; phys.clear(); view.set(cur.level.parts); solid = solidify(phys, view);
    const of = (t) => view.items.filter((it) => it.p.t === t); starItems = of("star"); checks = of("check"); finishIt = of("finish")[0]; const s = of("start")[0]; spawn = { pos: s.base.clone().setY(s.base.y + 0.05), yaw: Math.PI + s.yaw };
    ctx.setMode("play"); ctx.hudAction(cur.id ? "🛠 Edit level" : "📋 Levels", () => (cur.id ? startBuild() : menu())); reset(); return true;
  }
  function reset() {
    Object.assign(run, { state: "ready", t: 0, clock: 0, stars: 0, cp: 0 }); for (const it of view.items) { it.hide = it.lit = false; it.warn = it.drop = 0; } for (const c of solid.crumbles) { c.t = 0; c.c.enabled = true; }
    ctx.controller.extForce.set(0, 0, 0); ctx.controller.frozen = false; ctx.controller.teleport(spawn.pos, spawn.yaw); ctx.controller.setCheckpoint(spawn.pos, spawn.yaw); ctx.snapCamera(); ctx.ui.objective(`${cur.level.name}: get to the golden Finish!`); hud();
  }
  function hud() { const e = cur.id && shop.find(cur.id); ctx.runHud({ time: run.t, cp: run.cp, cps: checks.length, medals: run.stars, medalsTotal: starItems.length, medalWord: "Stars", goal: e ? (e.best ? `Your best: ${fmtTime(e.best)}` : "Not finished yet") : "Ready-made level" }); }
  function finish() {
    run.state = "done"; ctx.audio.play("finish"); ctx.avatar.cheer = 2; ctx.controller.frozen = true; ctx.particles.confetti(finishIt.base.clone().add(new V(0, 2.5, 0)));
    const mine = cur.id ? shop.finishOwn(cur.id, run.t) : null, paid = cur.id ? mine && mine.reward : shop.finishStarter(cur.starter), time = run.t, cid = cur.id;
    setTimeout(() => {
      if (ctx.root !== root || mode !== "play" || run.state !== "done") return; ctx.controller.frozen = false; const next = R.STARTERS[R.STARTERS.findIndex((s) => s.id === cur.starter) + 1], go = (f) => () => { ctx.ui.closePanel(true); ctx.pauseFor(false); f(); };
      ctx.pauseFor(true); ctx.ui.openPanel("Level complete!", el("div", { class: "portal-card" }, el("div", { class: "stats" }, el("div", { class: "stat" }, el("small", {}, "Time"), fmtTime(time)), el("div", { class: "stat" }, el("small", {}, "Stars"), `${run.stars}/${starItems.length}`), paid ? el("div", { class: "stat" }, el("small", {}, "Reward"), `◆ ${paid.tokens}`) : null),
        el("p", {}, cid ? (mine.best ? "New best time! Your level works from start to finish." : "Your level works from start to finish.") + (mine.real ? "" : " Add more parts (12 or more) and space out the Start and Finish to earn rewards.") : "Nice run! You can make your own copy of this level and change anything you like."),
        el("div", { class: "row end" }, el("button", { class: "btn ghost", onclick: go(menu) }, "📋 Levels"), cid ? el("button", { class: "btn", onclick: go(startBuild) }, "🛠 Edit") : el("button", { class: "btn", onclick: go(() => copyStarter(cur.starter)) }, "🛠 Copy and change it"), !cid && next ? el("button", { class: "btn", onclick: go(() => { loadStarter(next.id); startPlay(); }) }, "Next level →") : null, el("button", { class: "btn primary", autofocus: true, onclick: go(reset) }, "↺ Play again"))), { onClose: () => { ctx.pauseFor(false); reset(); } });
    }, 1500);
  }
  const _d = new V(), near = (it, r, dy = 2) => { const p = ctx.controller.pos; return Math.hypot(p.x - it.base.x, p.z - it.base.z) < r && p.y - it.base.y > -0.8 && p.y - it.base.y < dy; };
  function carry(c, pos, dt) { c.delta.copy(pos).sub(c.pos); c.vel.copy(c.delta).multiplyScalar(1 / dt); c.setTransform(pos); }
  function update(dt) {
    if (mode !== "play" || !solid) return; const C = ctx.controller; run.clock += dt;
    if (run.state === "ready" && Math.hypot(C.pos.x - spawn.pos.x, C.pos.z - spawn.pos.z) > 1.2) { run.state = "running"; ctx.audio.play("go"); } if (run.state === "running") run.t += dt;
    for (const s of solid.slides) carry(s.c, _d.set(0, 0.83, slideAt(run.clock)).applyAxisAngle(new V(0, 1, 0), s.it.yaw).add(s.it.base), dt); for (const s of solid.lifts) carry(s.c, _d.set(0, 0.83 + liftAt(run.clock), 0).add(s.it.base), dt);
    for (const s of solid.blinks) s.c.enabled = blinkAt(s.it.p, run.clock).solid; for (const s of solid.sweeps) { s.c.setTransform(null, new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), s.it.yaw + run.clock * 1.1)); s.c.dYaw = dt * 1.1; }
    for (const s of solid.crumbles) {
      if (!s.it.warn && !s.it.drop && C.grounded && C.ground === s.c) { s.it.warn = 0.001; ctx.audio.play("crumble-warn"); }
      if (s.it.warn) { s.it.warn += dt; if (s.it.warn > 0.8) { s.it.warn = 0; s.it.drop = 0.001; s.c.enabled = false; ctx.audio.play("crumble"); ctx.particles.dust(s.it.base.clone().add(new V(0, 1, 0)), 10); } } else if (s.it.drop) { s.it.drop += dt; if (s.it.drop > 3) { s.it.drop = 0; s.c.enabled = true; } }
    }
    if (C.grounded && C.ground && C.ground.tag === "goo") { ctx.particles.sparkle(C.pos.clone(), [0x8ae04a, 0xd8ff8a], 16); ctx.audio.play("land"); onFall(); return; }
    if (run.state === "done") return;
    for (const it of starItems) if (!it.hide && near(it, 1.15, 1.9)) { it.hide = true; run.stars++; ctx.audio.play("coin"); ctx.particles.sparkle(it.base.clone().add(new V(0, 0.8, 0)), [0xffd25a, 0xffffff], 18); }
    for (const it of checks) if (!it.lit && near(it, 2.3)) { it.lit = true; run.cp++; const p = it.base.clone().add(_d.set(0, 0.05, 0.55).applyAxisAngle(new V(0, 1, 0), it.yaw)); C.setCheckpoint(p, Math.PI + it.yaw); ctx.audio.play("checkpoint"); ctx.particles.ring(it.base.clone().add(new V(0, 0.2, 0)), [0x37d6c6, 0xffffff], 28); ctx.ui.banner("Checkpoint!", fmtTime(run.t), 1100); }
    if (finishIt && near(finishIt, 1.15, 2.6) && run.state === "running") finish(); hud();
  }
  function onFall() { if (run.state === "done") return; ctx.audio.play("fall"); ctx.controller.respawn(); ctx.flash(); }

  // ---------- building ----------
  // tool: "build" (E.t = part), "erase" or "move". E.at = the spot the camera looks at. E.cell = where the next part goes.
  const E = { tool: "build", t: "stone", r: 0, layer: 0, at: new V(), yaw: 0, tilt: 0.86, dist: 26, cell: null, ok: false, hit: null, held: null, ghost: null, tray: null, trayFocus: false, keys: new Set(), px: null, group: "Platforms" };
  const gridG = new THREE.BufferGeometry(); { const p = []; for (let i = 0; i <= G.w; i++) p.push((i - G.w / 2) * 2, 0, -G.d, (i - G.w / 2) * 2, 0, G.d); for (let i = 0; i <= G.d; i++) p.push(-G.w, 0, (i - G.d / 2) * 2, G.w, 0, (i - G.d / 2) * 2); gridG.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); }
  const gridL = new THREE.LineSegments(gridG, keep(new THREE.LineBasicMaterial({ color: 0x1b3a7a, transparent: true, opacity: 0.32, depthWrite: false }))), floorM = keep(new THREE.MeshBasicMaterial({ color: 0x37d6c6, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide })), floor = new THREE.Mesh(new THREE.PlaneGeometry(G.w * 2, G.d * 2).rotateX(-Math.PI / 2), floorM);
  const boxM = keep(new THREE.LineBasicMaterial({ color: 0xff5a4a })), boxL = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), boxM), dropL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(0, 0, 0), new V(0, -1, 0)]), keep(new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 })));
  for (const o of [gridL, floor, boxL, dropL]) { o.visible = false; o.userData.anim = true; o.renderOrder = 3; root.add(o); }
  function startBuild() {
    if (!cur.id) return menu(); mode = "build"; ctx.runHud(null); ctx.hudAction(null); ctx.controller.frozen = false; ctx.setMode("decorate"); ctx.ui.clearBanner(); ctx.ui.objective(""); view.set(cur.level.parts); gridL.visible = floor.visible = true; ctx.input.takeCamera();
    canvas.style.touchAction = "none"; canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", cancelPtr); canvas.addEventListener("wheel", wheel, { passive: true }); window.addEventListener("keydown", keyDown); window.addEventListener("keyup", keyUp); window.addEventListener("blur", clearKeys);
    pickTool(E.tool, E.t); tray();
  }
  function endBuild() {
    if (E.held) dropHeld(); clearGhost(); gridL.visible = floor.visible = boxL.visible = dropL.visible = false; E.keys.clear(); ptr.clear(); canvas.style.touchAction = "";
    canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", cancelPtr); canvas.removeEventListener("wheel", wheel); window.removeEventListener("keydown", keyDown); window.removeEventListener("keyup", keyUp); window.removeEventListener("blur", clearKeys);
    if (E.tray) { E.tray.remove(); E.tray = null; } mode = "play";
  }
  function clearGhost() { if (E.ghost) { root.remove(E.ghost); disposeGhost(E.ghost); E.ghost = null; } }
  function pickTool(tool, t) { if (E.held && tool !== "build") dropHeld(); E.tool = tool; if (t) E.t = t; clearGhost(); if (tool === "build") { E.ghost = ghostify(onePart(kit, E.t)); E.ghost.userData.anim = true; E.ghost.visible = false; root.add(E.ghost); } boxL.visible = false; aim(); trayInfo(); }
  function dropHeld() { if (!E.held) return; const h = E.held; E.held = null; const back = hist.undo(cur.level.parts); if (back) { hist.fwd.pop(); setParts(back); } void h; } // put a half-moved part back
  // the first part (or the glowing floor) under a screen point
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new V(0, 1, 0), 0), _h = new V();
  function cast(cx, cy) {
    const b = canvas.getBoundingClientRect(); ndc.set((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2); ray.setFromCamera(ndc, ctx.camera); const o = ray.ray.origin, d = ray.ray.direction; let best = null;
    for (const p of cur.level.parts) { const f = R.footprint(p.t, p.r), lo = [(p.x - G.w / 2) * 2, p.y, (p.z - G.d / 2) * 2], hi = [lo[0] + f.w * 2, p.y + f.h, lo[2] + f.d * 2]; let t0 = 0, t1 = 1e9, ax = -1; ["x", "y", "z"].forEach((k, i) => { if (Math.abs(d[k]) < 1e-9) { if (o[k] < lo[i] || o[k] > hi[i]) t1 = -1; return; } let a = (lo[i] - o[k]) / d[k], c = (hi[i] - o[k]) / d[k]; if (a > c) [a, c] = [c, a]; if (a > t0) { t0 = a; ax = i; } t1 = Math.min(t1, c); }); if (t0 <= t1 && ax >= 0 && (!best || t0 < best.t)) { const n = [0, 0, 0]; n[ax] = d[["x", "y", "z"][ax]] > 0 ? -1 : 1; best = { t: t0, p, n, at: o.clone().addScaledVector(d, t0) }; } }
    plane.constant = -E.layer; if (ray.ray.intersectPlane(plane, _h) && Math.abs(_h.x) <= G.w && Math.abs(_h.z) <= G.d) { const t = _h.distanceTo(o); if (!best || t < best.t - 0.01) best = { t, p: null, n: [0, 1, 0], at: _h.clone() }; } return best;
  }
  // turn a hit into the corner square for the current part, so it sits against the face you pointed at
  function cellFor(h) { const f = R.footprint(E.t, E.r), c = [Math.floor((h.at.x + h.n[0] * 0.05) / 2 + G.w / 2), Math.floor(h.at.y + h.n[1] * 0.05), Math.floor((h.at.z + h.n[2] * 0.05) / 2 + G.d / 2)], s = [f.w, f.h, f.d]; for (const i of [0, 2]) c[i] -= h.n[i] < 0 ? s[i] - 1 : h.n[i] > 0 ? 0 : Math.floor((s[i] - 1) / 2); if (h.n[1] < 0) c[1] -= s[1] - 1; return { x: clamp(c[0], 0, G.w - f.w), y: clamp(c[1], 0, G.h - f.h), z: clamp(c[2], 0, G.d - f.d) }; }
  function aim(cx, cy) {
    if (mode !== "build") return; if (cx != null) { E.hit = cast(cx, cy); if (E.tool === "build" && E.hit) E.cell = cellFor(E.hit); if (E.tool === "build" && !E.hit) E.cell = null; }
    if (E.tool === "build") { boxL.visible = false; const p = E.cell && { t: E.t, ...E.cell, r: E.r }; if (!E.ghost) return; E.ghost.visible = dropL.visible = !!p; if (!p) return; const f = R.footprint(p.t, p.r); p.x = clamp(p.x, 0, G.w - f.w); p.z = clamp(p.z, 0, G.d - f.d); p.y = clamp(p.y, 0, G.h - f.h); E.ok = R.canPlace(cur.level.parts, p).ok; centre(p, E.ghost.position); E.ghost.rotation.y = yawOf(p.r); tintGhost(E.ghost, E.ok); dropL.position.copy(E.ghost.position); dropL.scale.y = E.ghost.position.y + 6; return; }
    dropL.visible = false; const q = E.hit && E.hit.p && cur.level.parts.includes(E.hit.p) ? E.hit.p : null; boxL.visible = !!q; if (q) { const f = R.footprint(q.t, q.r); centre(q, boxL.position).y += f.h / 2; boxL.scale.set(f.w * 2 + 0.1, f.h + 0.1, f.d * 2 + 0.1); boxM.color.set(E.tool === "erase" ? 0xff5a4a : 0xffe06a); }
  }
  function use() {
    if (E.tool === "build") { if (!E.cell) return; const p = { t: E.t, ...E.cell, r: E.r }, c = R.canPlace(cur.level.parts, p); if (!c.ok) { ctx.audio.play("error"); ctx.ui.toast("✋", "Can't build there", { taken: "Something is already in that spot.", outside: "That is outside the building area.", full: `A level can have up to ${R.MAX_PARTS} parts.` }[c.why]); return; } const held = E.held; E.held = null; if (held) { setParts(R.placed(cur.level.parts, p)); } else commit(R.placed(cur.level.parts, p)); ctx.audio.play("land", { vol: 0.6 }); ctx.particles.dust(centre(p).add(new V(0, 0.4, 0)), 6); if (held) pickTool("move"); return; }
    const q = E.hit && E.hit.p; if (!q || !cur.level.parts.includes(q)) return; const rest = cur.level.parts.filter((x) => x !== q); commit(rest); ctx.audio.play(E.tool === "erase" ? "whoosh" : "equip"); boxL.visible = false; if (E.tool === "move") { E.r = q.r; E.cell = { x: q.x, y: q.y, z: q.z }; const h = q; pickTool("build", q.t); E.held = h; trayInfo(); aim(); }
  }
  const turn = () => { E.r = (E.r + 1) & 3; ctx.audio.play("ui-click"); aim(); }, height = (d) => { E.layer = clamp(E.layer + d, 0, G.h - 1); if (E.cell && ctx.input.device !== "keys") E.cell.y = E.layer; ctx.audio.play("ui-click"); aim(); trayInfo(); };
  const undo = () => { if (E.held) return dropHeld(), pickTool("move"); const p = hist.undo(cur.level.parts); if (p) { setParts(p); ctx.audio.play("ui-click"); } }, redo = () => { if (E.held) return; const p = hist.redo(cur.level.parts); if (p) { setParts(p); ctx.audio.play("ui-click"); } };
  // pointer: tap or click = use the tool; drag = slide the view; right-drag = turn the view; two fingers = zoom
  const ptr = new Map(); let gap = 0;
  function down(e) { ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, far: ptr.size > 0, right: e.button === 2 }); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; gap = Math.hypot(a.x - b.x, a.y - b.y); a.far = b.far = true; } }
  function move(e) {
    const q = ptr.get(e.pointerId); if (!q) { if (e.pointerType !== "touch") aim(e.clientX, e.clientY); return; } const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; if (Math.hypot(q.x - q.sx, q.y - q.sy) > (e.pointerType === "touch" ? 10 : 6)) q.far = true; if (!q.far) return;
    if (ptr.size === 2) { const [a, b] = [...ptr.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap > 0) E.dist = clamp(E.dist * gap / Math.max(1, g), 9, 60); gap = g; return; }
    if (q.right) { E.yaw -= dx * 0.008; E.tilt = clamp(E.tilt + dy * 0.005, 0.35, 1.45); } else { const k = E.dist / canvas.clientHeight * 1.1; pan(-dx * k, dy * k); }
  }
  function up(e) { const q = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (!q || q.far || q.right || ctx.ui.isOpen()) return; aim(e.clientX, e.clientY); use(); if (e.pointerType === "touch" && E.ghost) E.ghost.visible = dropL.visible = false; }
  function cancelPtr(e) { ptr.delete(e.pointerId); }
  function wheel(e) { E.dist = clamp(E.dist * (e.deltaY > 0 ? 1.1 : 0.91), 9, 60); }
  function pan(right, fwd) { E.at.x = clamp(E.at.x + Math.cos(E.yaw) * right - Math.sin(E.yaw) * fwd, -G.w, G.w); E.at.z = clamp(E.at.z - Math.sin(E.yaw) * right - Math.cos(E.yaw) * fwd, -G.d, G.d); }
  function keyDown(e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || ctx.ui.isOpen() || e.ctrlKey || e.metaKey) return; E.keys.add(e.code); } function keyUp(e) { E.keys.delete(e.code); } function clearKeys() { E.keys.clear(); ptr.clear(); }
  function onKey(e) {
    if (mode !== "build") return; const k = e.code;
    if ((e.ctrlKey || e.metaKey) && k === "KeyZ") { e.preventDefault(); return e.shiftKey ? redo() : undo(); } if ((e.ctrlKey || e.metaKey) && k === "KeyY") { e.preventDefault(); return redo(); } if (e.ctrlKey || e.metaKey) return;
    if (k === "KeyR") turn(); else if (k === "KeyF" || k === "PageUp") height(1); else if (k === "KeyV" || k === "PageDown") height(-1); else if (k === "KeyX" || k === "Delete" || k === "Backspace") pickTool("erase"); else if (k === "KeyG") pickTool("move"); else if (k === "KeyB") pickTool("build"); else if (k === "KeyT") test(); else if (k === "Escape") { if (E.held) { dropHeld(); pickTool("move"); } else menu(); }
  }
  const test = () => { if (E.held) dropHeld(); startPlay(); };
  // controller: the stick moves the building spot; Y switches to the tray and back
  function onPad(p) {
    if (mode !== "build" || ctx.input.device !== "pad") return false; if (p.y) { E.trayFocus = !E.trayFocus; trayInfo(); return true; } if (E.trayFocus) { if (p.b) { E.trayFocus = false; trayInfo(); return true; } if (p.a) setTimeout(() => { E.trayFocus = false; trayInfo(); }, 0); return false; }
    if (!E.cell) E.cell = { x: clamp(Math.round(E.at.x / 2 + G.w / 2), 0, G.w - 1), y: E.layer, z: clamp(Math.round(E.at.z / 2 + G.d / 2), 0, G.d - 1) };
    if (p.nx || p.ny) { const q = ((Math.round(E.yaw / (Math.PI / 2)) % 4) + 4) % 4; let dx = p.nx, dz = p.ny; for (let i = 0; i < q; i++) [dx, dz] = [dz, -dx]; const f = E.tool === "build" ? R.footprint(E.t, E.r) : { w: 1, d: 1 }; E.cell.x = clamp(E.cell.x + dx, 0, G.w - f.w); E.cell.z = clamp(E.cell.z + dz, 0, G.d - f.d); }
    if (p.tab) { height(p.tab); E.cell.y = E.layer; } if (p.x) turn(); if (E.tool !== "build") { const c = { t: "stone", ...E.cell, r: 0 }; E.hit = { p: cur.level.parts.find((q) => R.overlaps(q, c)) || null }; }
    E.at.lerp(_d.set((E.cell.x + 0.5 - G.w / 2) * 2, 0, (E.cell.z + 0.5 - G.d / 2) * 2), 0.12); aim(); if (E.tool !== "build" && !(E.hit && E.hit.p)) { boxL.visible = true; boxL.position.set((E.cell.x + 0.5 - G.w / 2) * 2, E.cell.y + 0.5, (E.cell.z + 0.5 - G.d / 2) * 2); boxL.scale.set(2, 1, 2); }
    if (p.a) use(); else if (p.b) undo(); return true;
  }

  // ---------- parts tray ----------
  const FRAME = { big: 9, slide: 8, sweep: 6.5, plank: 6, grass: 5, lift: 4.5, ramp: 4.6, tower: 4.4, tree: 4.6, lamp: 4.6, finish: 4 };
  function thumb(t) { const d = FRAME[t] || 3, h = R.partById(t).size[1] * 0.5; return objectThumb("part-" + t, onePart(kit, t), new V(d * 0.95, h + d * 0.95, d * 1.35), new V(0, h * (R.partById(t).size[1] > 1 ? 0.95 : 0.9), t === "slide" ? 1.6 : 0)); }
  const btn = (label, fn, o = {}) => el("button", Object.assign({ class: "btn " + (o.cls || ""), onclick: fn }, o.attr || {}), label);
  function tray() {
    if (E.tray) E.tray.remove(); const T = (E.tray = el("section", { class: "decor-tray build-tray", id: "decorTray" })); T._name = el("b", {}, ""); T._hint = el("span", { class: "hint" }, "");
    T._undo = btn("↶ Undo", undo); T._redo = btn("↷ Redo", redo); T._move = btn("✋ Move", () => pickTool("move")); T._erase = btn("🧽 Erase", () => pickTool("erase")); T._layer = el("span", { class: "bt-layer" }, "");
    T._tabs = el("div", { class: "bt-tabs", role: "tablist" }, ...["Platforms", "Action", "Goals", "Decor"].map((g) => el("button", { class: "bt-tab", role: "tab", "aria-selected": String(g === E.group), onclick: () => { E.group = g; tray(); } }, g))); T._items = el("div", { class: "dt-items" }, ...R.PARTS.filter((p) => p.group === E.group).map((p) => { const b = el("button", { class: "item", onclick: () => pickTool("build", p.id) }, el("img", { src: thumb(p.id), alt: "" }), p.name); b._part = p.id; return b; }));
    T.append(el("div", { class: "dt-head" }, T._name, T._hint), T._tabs, T._items, el("div", { class: "row" }, T._undo, T._redo, btn("⟳ Turn", turn), T._move, T._erase, el("span", { class: "bt-height" }, btn("▼", () => height(-1), { attr: { "aria-label": "Lower the building floor" } }), T._layer, btn("▲", () => height(1), { attr: { "aria-label": "Raise the building floor" } })), btn("📋 Levels", menu), btn("▶ Play", test, { cls: "primary" }))); document.body.append(T); trayInfo();
  }
  function trayInfo() {
    const T = E.tray; if (!T || mode !== "build") return; const dev = ctx.input.device; T._name.textContent = `${cur.level.name} · ${cur.level.parts.length}/${R.MAX_PARTS}`; T._layer.textContent = `Floor ${E.layer}`; floor.position.y = E.layer + 0.02; gridL.position.y = E.layer + 0.03; T._undo.disabled = !hist.back.length; T._redo.disabled = !hist.fwd.length; T._move.setAttribute("aria-pressed", String(E.tool === "move" || !!E.held)); T._erase.setAttribute("aria-pressed", String(E.tool === "erase")); for (const b of T._items.children) b.setAttribute("aria-pressed", String(E.tool === "build" && b._part === E.t));
    T._hint.textContent = E.held ? "Pick a new spot for it." : dev === "pad" ? (E.trayFocus ? "Choose with A. Y goes back to building." : "A uses it, X turns, LB / RB change the floor, B undoes, Y opens the parts.") : E.tool === "erase" ? (dev === "touch" ? "Tap a part to remove it." : "Click a part to remove it.") : E.tool === "move" ? (dev === "touch" ? "Tap a part to pick it up." : "Click a part to pick it up.") : dev === "touch" ? "Tap to build. Drag to look around, pinch to zoom." : "Click to build. Drag or WASD to look around, right-drag to turn the view, R turns the part.";
  }

  // ---------- levels menu, sharing ----------
  function close(f) { return () => { ctx.ui.closePanel(true); ctx.pauseFor(false); f && f(); }; }
  function panel(title, body, o = {}) { if (mode === "build") { E.keys.clear(); ptr.clear(); } else ctx.pauseFor(true); ctx.ui.openPanel(title, body, { onClose: () => { ctx.pauseFor(false); o.back && o.back(); }, cls: o.cls }); }
  const leaveBuild = () => { if (mode === "build") endBuild(); };
  function openOwn(id, build) { leaveBuild(); if (!loadOwn(id)) return menu(); if (build) startBuild(); else startPlay(); }
  function copyStarter(id) { const s = R.STARTERS.find((q) => q.id === id); addLevel(Object.assign({}, s.level, { name: "My " + s.level.name })); }
  function addLevel(level) { if (shop.full) { ctx.ui.toast("📋", "Your level shelf is full", `You can keep ${R.MAX_LEVELS} levels. Delete one, or save it to a file first.`); return menu(); } const id = shop.add(R.cleanLevel(level)); openOwn(id, true); }
  function menu() {
    const card = (title, tag, text, buttons) => el("div", { class: "course-row" }, el("div", { class: "cr-top" }, el("b", {}, title), el("span", { class: "tag" }, tag)), el("p", {}, text), el("div", { class: "row" }, ...buttons));
    const mine = shop.levels.map((e) => { const L = R.decode(e.code); return card(L.name, e.best ? "Finished ✓" : "Not finished", `${L.parts.length} parts${e.best ? " · best time " + fmtTime(e.best) : ""}`, [btn("🛠 Edit", close(() => openOwn(e.id, true)), { cls: "warm" }), btn("▶ Play", close(() => openOwn(e.id))), btn("⚙ Name & sky", () => details(e.id)), btn("📤 Share", () => share(e.id)), btn("🗑 Delete", async () => { const ok = await ctx.ui.confirm(`Delete "${L.name}"?`, "This can't be undone. Save it to a file first if you might want it again.", "Delete", "Keep it"); if (ok) { if (cur.id === e.id) { leaveBuild(); shop.remove(e.id); loadStarter(R.STARTERS[0].id); startPlay(); } else shop.remove(e.id); } menu(); }, { cls: "ghost" })]); });
    panel("Creator Lab", el("div", {}, el("p", {}, "Build your own obstacle levels, then run through them. Your levels are saved on this device only."), el("div", { class: "row" }, btn("➕ New level", close(() => addLevel(R.blankLevel(`My Level ${shop.levels.length + 1}`))), { cls: "primary", attr: { autofocus: true } }), btn("📥 Load a level", loadPanel), btn("🏠 Back to the hub", close(() => ctx.travel("hub", "portal")), { cls: "ghost" })), el("h3", {}, `Your levels (${shop.levels.length}/${R.MAX_LEVELS})`), ...(mine.length ? mine : [el("p", { class: "fine" }, "None yet. Start a new one, or copy a ready-made level below and change it.")]), el("h3", {}, "Ready-made levels"),
      ...R.STARTERS.map((s) => card(s.level.name, s.tag, shop.starterDone(s.id) ? "Finished ✓" : "First finish pays ◆ 20", [btn("▶ Play", close(() => { leaveBuild(); loadStarter(s.id); startPlay(); }), { cls: "warm" }), btn("🛠 Copy and change it", close(() => copyStarter(s.id)))]))), { cls: "wide" });
  }
  function details(id) {
    const L = R.decode(shop.find(id).code), name = el("input", { type: "text", maxlength: 24, value: L.name, "aria-label": "Level name", class: "bt-input" }); let sky = L.sky; const row = el("div", { class: "row" }), draw = () => { row.innerHTML = ""; for (const s of R.SKIES) row.append(btn(SKY_NAMES[s], () => { sky = s; draw(); }, { cls: s === sky ? "warm" : "" })); }; draw();
    panel("Name & sky", el("div", {}, el("p", {}, "Level name (letters and numbers only). Don't use your real name."), name, el("h3", {}, "Sky"), row, el("div", { class: "row end" }, btn("Cancel", menu, { cls: "ghost" }), btn("Save", () => { const n = Object.assign(L, { name: R.cleanName(name.value), sky }); shop.store(id, n); if (cur.id === id) { cur.level.name = n.name; cur.level.sky = sky; applySky(); trayInfo(); } menu(); }, { cls: "primary" }))), { back: null });
  }
  function share(id) {
    const e = shop.find(id), L = R.decode(e.code), box = el("textarea", { class: "bt-code", readonly: true, rows: 4, "aria-label": "Level code" }); box.value = e.code;
    panel("Share this level", el("div", {}, el("p", {}, `"${L.name}" as a code. Paste it into Creator Lab on another computer with "Load a level". Nothing is put online.`), box, el("div", { class: "row end" }, btn("← Levels", menu, { cls: "ghost" }), btn("💾 Save as a file", () => { const a = el("a", { href: URL.createObjectURL(new Blob([e.code], { type: "text/plain" })), download: `roblux-level-${L.name.replace(/ /g, "-")}.txt` }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); ctx.ui.toast("💾", "Level saved to a file", "Load it any time with Load a level."); }), btn("📋 Copy code", async () => { let ok = false; try { await navigator.clipboard.writeText(e.code); ok = true; } catch (x) { box.focus(); box.select(); try { ok = document.execCommand("copy"); } catch (y) { ok = false; } } ctx.ui.toast(ok ? "📋" : "✋", ok ? "Code copied" : "Couldn't copy by itself", ok ? "Now paste it wherever you want to keep it." : "Select the code and copy it yourself."); }, { cls: "primary" }))));
  }
  function loadPanel() {
    const box = el("textarea", { class: "bt-code", rows: 4, placeholder: "RL1-…", "aria-label": "Paste a level code", maxlength: 4000 }), err = el("p", { class: "bt-err", role: "alert" }, ""), file = el("input", { type: "file", accept: ".txt,text/plain", hidden: true });
    const take = (text) => { try { const L = R.decode(text); close(() => addLevel(L))(); } catch (x) { ctx.audio.play("error"); err.textContent = x.message; } }; file.addEventListener("change", async () => { const f = file.files[0]; if (!f) return; if (f.size > 8000) { err.textContent = "That file is too big to be a level."; return; } take(await f.text()); });
    panel("Load a level", el("div", {}, el("p", {}, "Paste a level code here, or open a level file."), box, err, file, el("div", { class: "row end" }, btn("← Levels", menu, { cls: "ghost" }), btn("📂 Open a file", () => file.click()), btn("Load it", () => take(box.value), { cls: "primary" }))));
  }

  // ---------- the world ----------
  const shot = { pos: new V(), look: new V() };
  return {
    id: "creator-lab", music: "creator", ambience: "sky", isCourse: true, killY: -9, get atmosphere() { return atmosphere(); }, hideBlob: true,
    enter() { if (!(shop.last && shop.last.startsWith("lv-") && loadOwn(shop.last))) loadStarter(R.STARTERS.some((s) => s.id === shop.last) ? shop.last : R.STARTERS[0].id); if (R.problems(cur.level).length) loadStarter(R.STARTERS[0].id); startPlay(); state.achieve("portal-hopper"); menu(); },
    restart: reset, respawn() { ctx.controller.respawn(); }, activeRun: () => false, mapPanel: menu, onFall, update, onKey, onPad,
    pauseItems: () => [cur.id ? ["🛠", "Edit this level", startBuild] : ["🛠", "Copy and change it", () => copyStarter(cur.starter)], ["📋", "All levels", menu]],
    frame(dt, t) {
      scene.frame(dt, t); view.frame(mode === "play" ? run.clock : t, t); if (mode !== "build") return;
      const d = ctx.input.takeCamera(); if (ctx.input.device === "pad") { E.yaw -= d.dx * 0.004; E.tilt = clamp(E.tilt + d.dy * 0.003, 0.35, 1.45); }
      const k = E.keys, on = (a, b) => k.has(a) || k.has(b), v = E.dist * 0.75 * dt, rx = (on("KeyD", "ArrowRight") ? 1 : 0) - (on("KeyA", "ArrowLeft") ? 1 : 0), fz = (on("KeyW", "ArrowUp") ? 1 : 0) - (on("KeyS", "ArrowDown") ? 1 : 0); if (rx || fz) pan(rx * v, fz * v); if (k.has("KeyQ")) E.yaw -= dt * 1.6; if (k.has("KeyE")) E.yaw += dt * 1.6;
      const s = part("start"); ctx.avatar.root.visible = !!s; if (s) { centre(s, ctx.avatar.root.position).y += 0.1; ctx.avatar.root.rotation.y = Math.PI + yawOf(s.r); } ctx.renderer.followShadow(E.at);
      if (E.dev !== ctx.input.device) { E.dev = ctx.input.device; trayInfo(); }
    },
    cameraShot() { const a = innerWidth / Math.max(1, innerHeight), D = E.dist * (a < 1 ? 1.25 : 1), y = E.layer * 0.8; shot.look.set(E.at.x, y, E.at.z).addScaledVector(_d.set(Math.sin(E.yaw), 0, Math.cos(E.yaw)), D * 0.27); shot.pos.set(shot.look.x + Math.sin(E.yaw) * Math.cos(E.tilt) * D, y + Math.sin(E.tilt) * D, shot.look.z + Math.cos(E.yaw) * Math.cos(E.tilt) * D); return shot; },
    exit() { if (mode === "build") endBuild(); ctx.avatar.root.visible = true; ctx.controller.frozen = false; ctx.runHud(null); ctx.hudAction(null); ctx.ui.objective(""); },
    dispose() { clearGhost(); view.dispose(); scene.dispose(); for (const m of own) m.dispose(); },
    _debug: { E, run, shop, hist, get cur() { return cur; }, get mode() { return mode; }, get solid() { return solid; }, view, startBuild, startPlay, loadStarter, loadOwn, pickTool, cast, menu, commit },
  };
}
