// Roblux — Your Home: the free starter house interior in the Home District. Walk around, then press
// Decorate for an overhead "dollhouse" view: pick furniture from your storage tray, snap it to the 0.5 m grid,
// rotate it, move or put away anything already in the room. The Decor Catalog sells permanent decor for
// Lux Tokens (fixed prices) and buys extra copies back at half price. All changes go through GameState.
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import { ROOM, DECOR, decorById, SELL_RATE } from "../home/decor-data.js";
import { snap, check, size } from "../home/placement.js";
import { buildDecor, ghostify, tintGhost, disposeGhost } from "../home/decor-models.js";
import { objectThumb } from "../ui/creator.js";
import { el } from "../ui/ui.js";

const V = THREE.Vector3, H = 3.4, T = 0.3;

function wallpaper() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#f3e6cf"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "rgba(31,179,176,.10)" : "rgba(255,138,58,.06)"; x.fillRect(i * 32, 0, 16, 256); }
  x.fillStyle = "rgba(31,143,138,.45)"; for (let yy = 16; yy < 256; yy += 64) for (let xx = 8; xx < 256; xx += 32) { const ox = (yy / 64) % 2 ? 16 : 0; x.beginPath(); x.ellipse(xx + ox, yy, 3, 6, 0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(xx + ox + 5, yy + 4, 3, 6, -0.5, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function windowView() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#5aa0ec"); g.addColorStop(0.6, "#cfe8ff"); g.addColorStop(1, "#bfe0a0"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.fillStyle = "rgba(255,255,255,.9)"; for (const [cx, cy, r] of [[60, 50, 22], [84, 44, 26], [190, 70, 18], [210, 64, 22]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  x.fillStyle = "#7cb85a"; x.beginPath(); x.moveTo(0, 190); x.quadraticCurveTo(90, 150, 170, 180); x.quadraticCurveTo(220, 196, 256, 170); x.lineTo(256, 256); x.lineTo(0, 256); x.fill();
  for (const [tx, ty, r, col] of [[40, 170, 26, "#f7a6d0"], [120, 168, 22, "#5fae46"], [205, 160, 28, "#5fae46"]]) { x.fillStyle = "#6b4529"; x.fillRect(tx - 3, ty, 6, 30); x.fillStyle = col; x.beginPath(); x.arc(tx, ty - 6, r, 0, 7); x.fill(); }
  x.fillStyle = "#3554b0"; x.beginPath(); x.moveTo(150, 140); x.lineTo(162, 112); x.lineTo(174, 140); x.fill(); x.fillStyle = "#e8dcc6"; x.fillRect(153, 140, 18, 26);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function create(ctx) {
  const root = ctx.root, phys = ctx.physics, state = ctx.state, fromCove = ctx.params?.from === "cove";
  const own = []; // world-owned materials/textures to dispose
  const keep = (x) => (own.push(x), x);
  const add = (o, cast = false) => { o.traverse && o.traverse((q) => { if (q.isMesh) { q.castShadow = cast; q.receiveShadow = true; } }); root.add(o); return o; };
  const W = ROOM.maxX - ROOM.minX, D = ROOM.maxZ - ROOM.minZ;

  // ---------- the room ----------
  const floorG = new THREE.PlaneGeometry(W, D).rotateX(-Math.PI / 2); K.uvScale(floorG, W / 2.2, D / 2.2);
  add(new THREE.Mesh(floorG, K.mat("wood")));
  phys.box(new V(0, -0.25, 0), new V(W / 2 + 1, 0.25, D / 2 + 1), { surface: "wood" });
  const paper = keep(new THREE.MeshStandardMaterial({ map: keep(wallpaper()), roughness: 0.9 }));
  const frontWall = new THREE.Group(); frontWall.userData.anim = true; root.add(frontWall);
  // wall builder: a wall along x (z fixed) or along z (x fixed), with optional rectangular openings [from, to, bottom, top]
  function wall(axis, fixed, from, to, openings, parent = root, facing = 1) {
    const segs = []; let cur = from; const ops = (openings || []).slice().sort((a, b) => a[0] - b[0]);
    const piece = (a, b, y0, y1) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; segs.push([a, b, y0, y1]); };
    for (const o of ops) { piece(cur, o[0], 0, H); piece(o[0], o[1], 0, o[2]); piece(o[0], o[1], o[3], H); cur = o[1]; }
    piece(cur, to, 0, H);
    for (const [a, b, y0, y1] of segs) {
      const len = b - a, mid = (a + b) / 2, hgt = y1 - y0;
      // wainscot (wood) below 1 m, wallpaper above
      for (const [ya, yb, mat] of [[y0, Math.min(y1, 1.0), K.mat("woodDark")], [Math.max(y0, 1.0), y1, paper]]) {
        if (yb - ya < 0.01) continue; const g = new THREE.BoxGeometry(axis === "x" ? len : T, yb - ya, axis === "x" ? T : len); K.uvScale(g, Math.max(1, len / 1.6), (yb - ya) / 1.6);
        const mm = new THREE.Mesh(g, mat); mm.position.set(axis === "x" ? mid : fixed, (ya + yb) / 2, axis === "x" ? fixed : mid); mm.receiveShadow = true; parent.add(mm);
      }
      phys.box(new V(axis === "x" ? mid : fixed, y0 + hgt / 2, axis === "x" ? fixed : mid), new V(axis === "x" ? len / 2 : T / 2, hgt / 2, axis === "x" ? T / 2 : len / 2));
    }
    // trims: baseboard + chair rail + crown
    for (const [y, hh] of [[0.06, 0.12], [1.0, 0.07], [H - 0.06, 0.12]]) { const g = K.roundBox(axis === "x" ? to - from : 0.06, hh, axis === "x" ? 0.06 : to - from, 0.02, 1, 1); const tm = new THREE.Mesh(g, K.mat("cream")); tm.position.set(axis === "x" ? (from + to) / 2 : fixed + facing * (T / 2 + 0.02), y, axis === "x" ? fixed + facing * (T / 2 + 0.02) : (from + to) / 2); parent.add(tm); }
  }
  const zb = ROOM.minZ - T / 2, zf = ROOM.maxZ + T / 2, xl = ROOM.minX - T / 2, xr = ROOM.maxX + T / 2;
  wall("x", zb, xl - T / 2, xr + T / 2, [[-3.4, -1.6, 1.1, 2.6], [1.6, 3.4, 1.1, 2.6]], root, 1);
  wall("z", xl, zb, zf, [[-1.0, 1.0, 1.1, 2.6]], root, 1);
  wall("z", xr, zb, zf, [[-1.0, 1.0, 1.1, 2.6]], root, -1);
  wall("x", zf, xl - T / 2, xr + T / 2, [[-0.75, 0.75, 0, 2.4]], frontWall, -1);
  // windows: frames + painted garden view
  const view = keep(new THREE.MeshBasicMaterial({ map: keep(windowView()) }));
  const winAt = (x, z, ry, w) => { const g = new THREE.Group(); g.position.set(x, 1.85, z); g.rotation.y = ry; root.add(g); const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.5), view); pane.position.z = -0.12; g.add(pane); for (const [px, py, pw, ph] of [[0, 0.78, w + 0.16, 0.1], [0, -0.78, w + 0.3, 0.12], [-(w / 2 + 0.04), 0, 0.1, 1.6], [w / 2 + 0.04, 0, 0.1, 1.6], [0, 0, 0.06, 1.5], [0, 0, w, 0.06]]) { const f = new THREE.Mesh(K.roundBox(pw, ph, 0.12, 0.02, 1, 1), K.mat("cream")); f.position.set(px, py, 0); g.add(f); } const sill = new THREE.Mesh(K.roundBox(w + 0.4, 0.06, 0.3, 0.02, 1, 1), K.mat("wood")); sill.position.set(0, -0.82, 0.1); g.add(sill); };
  winAt(-2.5, zb + T / 2 + 0.001, 0, 1.8); winAt(2.5, zb + T / 2 + 0.001, 0, 1.8); winAt(xl + T / 2 + 0.001, 0, Math.PI / 2, 2.0); winAt(xr - T / 2 - 0.001, 0, -Math.PI / 2, 2.0);
  // door (front wall) — leads back outside
  { const d = new THREE.Mesh(K.roundBox(1.45, 2.35, 0.08, 0.03, 1, 1), K.mat("woodDark")); d.position.set(0, 1.18, zf + 0.05); frontWall.add(d); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), K.mat("gold")); knob.position.set(0.55, 1.1, zf - 0.02); frontWall.add(knob); const fr = new THREE.Mesh(K.roundBox(1.75, 0.14, 0.4, 0.04, 1, 1), K.mat("cream")); fr.position.set(0, 2.45, zf); frontWall.add(fr); const mat = new THREE.Mesh(K.roundBox(1.4, 0.02, 0.8, 0.01, 1, 1), K.mat("cream")); mat.position.set(0, 0.01, ROOM.maxZ - 0.5); root.add(mat); }
  phys.box(new V(0, 1.2, zf), new V(0.8, 1.2, T / 2)); // the doorway is closed (use E to go outside)
  // ceiling + beams (hidden in Decorate mode)
  const ceiling = new THREE.Group(); ceiling.userData.anim = true; root.add(ceiling);
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(W + 1, D + 1).rotateX(Math.PI / 2), K.mat("cream")); c.position.y = H; ceiling.add(c); for (let i = -2; i <= 2; i++) { const b = new THREE.Mesh(K.roundBox(0.22, 0.24, D + 0.6, 0.04, 1, 1), K.mat("wood")); b.position.set(i * 2.4, H - 0.12, 0); ceiling.add(b); } phys.box(new V(0, H + 0.2, 0), new V(W / 2 + 1, 0.2, D / 2 + 1)); }
  // wall decorations: catalog shelf + blueprint board beside the door (inside, on the front wall)
  const catalogPos = new V(-2.4, 0, ROOM.maxZ - 0.6), boardPos = new V(2.4, 0, ROOM.maxZ - 0.6);
  { const shelf = new THREE.Mesh(K.roundBox(1.1, 0.06, 0.32, 0.02, 1, 1), K.mat("wood")); shelf.position.set(-2.4, 1.25, ROOM.maxZ - 0.16); frontWall.add(shelf); const book = new THREE.Mesh(K.roundBox(0.5, 0.36, 0.08, 0.02, 1, 1), new THREE.MeshStandardMaterial({ color: 0xff8a3a, emissive: 0xff8a3a, emissiveIntensity: 0.25 })); keep(book.material); book.position.set(-2.4, 1.46, ROOM.maxZ - 0.2); book.rotation.x = -0.2; frontWall.add(book); const sg = K.signpost(["Decor Catalog"], { w: 1.2, h: 0.36, postH: 2.1, sizes: [56], bg: "#7a3a1a" }); sg.children.forEach((c, i) => { if (i === 0) c.visible = false; }); sg.position.set(-2.4, 0, ROOM.maxZ - 0.17); sg.rotation.y = Math.PI; frontWall.add(sg); }
  { const board = new THREE.Mesh(K.roundBox(1.2, 0.8, 0.05, 0.02, 1, 1), K.mat("woodDark")); board.position.set(2.4, 1.55, ROOM.maxZ - 0.17); frontWall.add(board); const c = document.createElement("canvas"); c.width = 256; c.height = 170; const x = c.getContext("2d"); x.fillStyle = "#1f5f9a"; x.fillRect(0, 0, 256, 170); x.strokeStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 170); x.stroke(); } for (let i = 0; i < 170; i += 16) { x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } x.fillStyle = "#fff4dc"; x.font = "800 34px 'Baloo 2', sans-serif"; x.textAlign = "center"; x.fillText("Decorate!", 128, 95); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.7), keep(new THREE.MeshBasicMaterial({ map: t }))); face.position.set(2.4, 1.55, ROOM.maxZ - 0.2); face.rotation.y = Math.PI; frontWall.add(face); }
  // garden outside the house (seen from the overhead Decorate view and through the doorway)
  { const g = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), K.mat("grass")); K.uvScale(g.geometry, 8); g.position.y = -0.03; g.receiveShadow = true; root.add(g);
    const sc = new K.Scatter(root, { shadows: false }); const R = (i) => { const s = Math.sin(i * 77.7) * 1000; return s - Math.floor(s); };
    for (let i = 0; i < 70; i++) { const a = R(i) * Math.PI * 2, r = 8.5 + R(i + 50) * 14, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 7 && Math.abs(z) < 6) continue; const k = i % 5; if (k === 0) sc.add("t" + (i % 2), () => K.treeParts(i % 2 ? "blossom" : "oak", 1 + (i % 2)), x, 0, z, a, 0.9); else if (k < 3) sc.add("b", () => K.bushParts(0x5fae46, 3), x, 0, z, a, 0.9); else { const c = [0xff6fa8, 0xffd25a, 0xa27dff][i % 3]; sc.add("f" + c, () => K.flowerParts(c, 5), x, 0, z, a, 1.3); } }
    for (let i = 0; i < 260; i++) { const x = (R(i + 900) - 0.5) * 40, z = (R(i + 1900) - 0.5) * 40; if (Math.abs(x) < 6.2 && Math.abs(z) < 5.2) continue; sc.add("tu", () => K.tuftParts(0x6fb04a, 7), x, 0, z, i, 1.1); }
    sc.build();
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 8).rotateX(-Math.PI / 2), K.mat("cobble")); path.position.set(0, -0.01, zf + 4.2); root.add(path); }
  // warm interior lights
  const l1 = new THREE.PointLight(0xffd8a0, 9, 11, 1.6); l1.position.set(-2.5, 3.0, -1); root.add(l1);
  const l2 = new THREE.PointLight(0xffd8a0, 9, 11, 1.6); l2.position.set(2.5, 3.0, 0.5); root.add(l2);
  for (const l of [l1, l2]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), K.mat("lampGlass")); s.position.copy(l.position); ceiling.add(s); const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4), K.mat("iron")); cord.position.set(l.position.x, H - 0.2, l.position.z); ceiling.add(cord); }

  // ---------- furniture from the saved layout ----------
  let furniture = []; // {group, collider}
  const ticks = [];
  function rebuild(hideIndex = -1) {
    for (const f of furniture) { root.remove(f.group); f.group.traverse((o) => o.geometry && o.geometry.dispose()); if (f.collider) phys.remove(f.collider); }
    furniture = []; ticks.length = 0;
    state.p.home.layout.forEach((e, i) => {
      const it = decorById(e.id); if (!it) return; const g = buildDecor(e.id); g.userData.anim = true; g.position.set(e.x, 0, e.z); g.rotation.y = (e.r || 0) * Math.PI / 2; add(g, true); g.visible = i !== hideIndex;
      if (g.userData.tick) ticks.push(g.userData.tick);
      let c = null; if (it.solid && i !== hideIndex) { const s = size(it, e.r); c = phys.box(new V(e.x, it.h / 2, e.z), new V(s.w / 2 - 0.04, it.h / 2, s.d / 2 - 0.04), { surface: "wood" }); }
      furniture.push({ group: g, collider: c });
    });
  }
  rebuild();

  // ---------- interactions ----------
  ctx.addInteract({ pos: new V(0, 0, ROOM.maxZ - 0.6), radius: 1.2, label: "Go outside", act: () => (fromCove ? ctx.travel("cove-life", "cottage") : ctx.travel("hub", "home")) });
  ctx.addInteract({ pos: catalogPos, radius: 1.5, label: "Open the Decor Catalog", act: () => openCatalog() });
  ctx.addInteract({ pos: boardPos, radius: 1.5, label: "Decorate your room", act: () => startDecorate() });

  // ---------- Decor Catalog (shop) ----------
  function thumb(id) { const g = buildDecor(id); const it = decorById(id), big = Math.max(it.w, it.d) * 0.5, h = Math.max(it.h, 0.4), d = Math.max(big, h * 0.95) * 1.45 + 0.5; const url = objectThumb("decor2-" + id, g, new V(d * 0.62, h * 0.55 + d * 0.5, d * 0.95), new V(0, h * 0.45, 0)); g.traverse((o) => o.geometry && o.geometry.dispose()); return url; }
  function openCatalog(msg) {
    const body = el("div", {}, el("p", {}, msg || `Permanent decor for your home — fixed prices, no surprises. You have ◆ ${state.tokens}. Extra copies you aren't using can be sold back for half price.`));
    const grid = el("div", { class: "item-grid decor-grid" });
    for (const d of DECOR.filter((q) => !q.cove || state.decorOwned(q.id) > 0)) {
      const owned = state.decorOwned(d.id), free = state.decorFree(d.id);
      const buy = d.cove ? el("button", { class: "btn", disabled: true }, "Sold in Cove") : el("button", { class: "btn warm", disabled: d.price <= 0 || owned >= 9, onclick: () => { const r = state.buyDecor(d.id); if (r.ok) { ctx.audio.play("purchase"); openCatalog(`Bought ${d.name}! It's waiting in your storage tray — press Decorate to place it.`); } else { ctx.audio.play("error"); openCatalog(r.why === "funds" ? `${d.name} costs ◆ ${d.price}. You need ${r.need} more Lux Tokens — finish courses and find shards to earn them.` : `You can't buy more ${d.name}.`); } } }, d.price <= 0 ? "Starter" : `Buy ◆ ${d.price}`);
      const sell = d.price > 0 && free > 0 ? el("button", { class: "btn ghost", onclick: async () => { if (!(await ctx.ui.confirm(`Sell a ${d.name}?`, `You'll get ◆ ${Math.floor(d.price * SELL_RATE)} back (half price). Only unplaced copies can be sold.`, "Sell", "Keep it"))) return openCatalog(); const r = state.sellDecor(d.id); if (r.ok) ctx.audio.play("token"); openCatalog(r.ok ? `Sold for ◆ ${r.refund}.` : "Couldn't sell that."); } }, "Sell") : null;
      grid.append(el("div", { class: "item decor-card" }, el("img", { src: thumb(d.id), alt: "" }), el("b", {}, d.name), el("small", {}, `Owned ${owned}${owned ? ` · in storage ${free}` : ""}`), el("div", { class: "row" }, buy, sell)));
    }
    body.append(grid, el("div", { class: "row end" }, el("button", { class: "btn", onclick: () => { ctx.ui.closePanel(true); startDecorate(); } }, "🛠 Decorate now"), el("button", { class: "btn primary", onclick: () => ctx.ui.closePanel() }, "Done")));
    ctx.ui.openPanel("Decor Catalog", body, { cls: "wide" });
  }

  // ---------- Decorate mode ----------
  const D2 = { on: false, carry: null, ghost: null, r: 0, x: 0, z: 0, ok: false, tray: null };
  const footMat = keep(new THREE.MeshBasicMaterial({ color: 0x37d6c6, transparent: true, opacity: 0.45, depthWrite: false }));
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), footMat); foot.position.y = 0.03; foot.visible = false; foot.renderOrder = 4; root.add(foot);
  const gridLines = new THREE.GridHelper(Math.max(W, D), Math.max(W, D) * 2, 0xffffff, 0xffffff); gridLines.material.transparent = true; gridLines.material.opacity = 0.14; gridLines.position.set(0, 0.02, 0); gridLines.scale.set(W / Math.max(W, D), 1, D / Math.max(W, D)); gridLines.visible = false; root.add(gridLines); keep(gridLines.material);
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new V(0, 1, 0), 0), ndc = new THREE.Vector2(), hit = new V();
  const canvas = document.querySelector("#game");
  function trayUI() {
    const tray = D2.tray || (D2.tray = el("section", { class: "decor-tray", id: "decorTray" }));
    tray.innerHTML = "";
    const items = DECOR.filter((d) => state.decorFree(d.id) > 0);
    tray.append(el("div", { class: "dt-head" }, el("b", {}, D2.carry ? `Placing: ${decorById(D2.carry.id).name}` : "Storage tray"), el("span", { class: "hint" }, D2.carry ? (ctx.input.device === "pad" ? "Left stick moves it. A places, X rotates, Y puts it in storage, B cancels." : ctx.input.isTouch ? "Tap the floor to place it." : "Move the mouse to aim, click to place. R rotates.") : (ctx.input.device === "pad" ? "LB / RB pick up furniture in the room, or choose from storage with A." : ctx.input.isTouch ? "Tap furniture in the room to move it, or pick from storage." : "Click furniture in the room to move it, or pick something from storage."))));
    const list = el("div", { class: "dt-items" });
    if (!items.length) list.append(el("p", { class: "hint" }, "Storage is empty. Buy decor in the Decor Catalog."));
    for (const d of items) list.append(el("button", { class: "item", "aria-pressed": String(!!D2.carry && D2.carry.id === d.id && D2.carry.index < 0), onclick: () => pick(d.id, -1) }, el("img", { src: thumb(d.id), alt: "" }), `${d.name} ×${state.decorFree(d.id)}`));
    tray.append(list, el("div", { class: "row" },
      el("button", { class: "btn", disabled: !D2.carry, onclick: () => rotate() }, "⟳ Rotate (R)"),
      el("button", { class: "btn", disabled: !D2.carry || D2.carry.index < 0, onclick: () => putAway() }, "📦 Put in storage"),
      el("button", { class: "btn ghost", disabled: !D2.carry, onclick: () => cancel() }, "Cancel"),
      el("button", { class: "btn", onclick: () => openCatalog() }, "🛍 Catalog"),
      el("button", { class: "btn primary", onclick: () => endDecorate() }, "✓ Done")));
    if (!tray.isConnected) document.body.append(tray);
  }
  function startDecorate() {
    if (D2.on) return; D2.on = true; ctx.setMode("decorate"); ceiling.visible = false; frontWall.visible = false; gridLines.visible = true;
    canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerdown", onDown);
    ctx.ui.prompt(null); trayUI(); ctx.audio.play("ui-confirm");
  }
  function endDecorate() {
    if (!D2.on) return; cancel(true); D2.on = false; ceiling.visible = true; frontWall.visible = true; gridLines.visible = false;
    canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerdown", onDown);
    if (D2.tray) { D2.tray.remove(); D2.tray = null; }
    ctx.controller.teleport(new V(0, 0.02, ROOM.maxZ - 1.0), Math.PI); ctx.setMode("play"); ctx.snapCamera();
  }
  function pick(id, index) {
    cancel(true);
    const it = decorById(id); D2.carry = { id, index }; D2.r = index >= 0 ? state.p.home.layout[index].r : 0;
    if (index >= 0) { const e = state.p.home.layout[index]; D2.x = e.x; D2.z = e.z; rebuild(index); } else { D2.x = 0; D2.z = 0; }
    D2.ghost = ghostify(buildDecor(id)); root.add(D2.ghost); void it; updateGhost(); trayUI(); ctx.audio.play("equip");
  }
  function updateGhost() {
    if (!D2.carry || !D2.ghost) return; const it = decorById(D2.carry.id), s = snap(it, D2.r, D2.x, D2.z);
    D2.ghost.position.set(s.x, 0.01, s.z); D2.ghost.rotation.y = D2.r * Math.PI / 2; D2.sx = s.x; D2.sz = s.z;
    D2.ok = check(state.p.home.layout, { id: D2.carry.id, x: s.x, z: s.z, r: D2.r }, D2.carry.index).ok; tintGhost(D2.ghost, D2.ok);
    const fs = size(it, D2.r); foot.visible = true; foot.position.set(s.x, 0.03, s.z); foot.scale.set(fs.w, 1, fs.d); footMat.color.set(D2.ok ? 0x37d6c6 : 0xff5a4a);
  }
  function rotate() { if (!D2.carry) return; D2.r = (D2.r + 1) & 3; updateGhost(); ctx.audio.play("ui-click"); }
  function place() {
    if (!D2.carry) return; const r = state.placeDecor(D2.carry.id, D2.sx, D2.sz, D2.r, D2.carry.index);
    if (!r.ok) { ctx.audio.play("error"); ctx.ui.toast("✋", "Can't place it there", { overlap: "Something is already in that spot.", door: "Keep the doorway clear.", outside: "It has to fit inside the room." }[r.why] || "Try another spot."); return; }
    ctx.audio.play("land", { vol: 0.6 }); ctx.particles.dust(new V(D2.sx, 0.1, D2.sz), 10);
    clearGhost(); D2.carry = null; rebuild(); trayUI();
  }
  function putAway() { if (!D2.carry || D2.carry.index < 0) return; state.storeDecor(D2.carry.index); clearGhost(); D2.carry = null; rebuild(); trayUI(); ctx.audio.play("whoosh"); }
  function cancel(silent) { if (!D2.carry) return; clearGhost(); D2.carry = null; rebuild(); if (!silent) trayUI(); }
  function clearGhost() { foot.visible = false; if (D2.ghost) { root.remove(D2.ghost); D2.ghost.traverse((o) => o.geometry && o.geometry.dispose()); disposeGhost(D2.ghost); D2.ghost = null; } }
  function floorAt(e) { const b = canvas.getBoundingClientRect(); ndc.set((e.clientX - b.left) / b.width * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(ndc, ctx.camera); return ray.ray.intersectPlane(plane, hit) ? hit : null; }
  function onMove(e) { if (!D2.carry) return; const p = floorAt(e); if (!p) return; D2.x = p.x; D2.z = p.z; updateGhost(); }
  function onDown(e) {
    const p = floorAt(e); if (!p) return;
    if (D2.carry) { D2.x = p.x; D2.z = p.z; updateGhost(); place(); return; }
    // pick up the item under the pointer (furniture before rugs)
    const L = state.p.home.layout; let best = -1;
    for (let i = 0; i < L.length; i++) { const it = decorById(L[i].id), s = size(it, L[i].r); if (Math.abs(p.x - L[i].x) <= s.w / 2 && Math.abs(p.z - L[i].z) <= s.d / 2) { if (best < 0 || (decorById(L[best].id).layer === "rug" && it.layer !== "rug")) best = i; } }
    if (best >= 0) pick(L[best].id, best);
  }

  return {
    id: "home", music: "hub", ambience: null, isHome: true,
    atmosphere: { top: 0x6aa6f0, horizon: 0xdcecff, bottom: 0xcfe0f0, sunColor: 0xfff0d8, sunDir: [0.3, 0.9, 0.35], sunIntensity: 1.2, skyLight: 0xfff4e4, groundLight: 0xb89a7a, hemi: 1.35, fog: 0xdcecff, fogNear: 60, fogFar: 200, exposure: 1.0, bloom: 0.07, bloomThreshold: 1.6, saturation: 1.05, contrast: 1.04, clouds: 0.6, envIntensity: 0.5 },
    spawns: { door: { pos: new V(0, 0.02, ROOM.maxZ - 2.0), yaw: Math.PI }, start: { pos: new V(0, 0.02, ROOM.maxZ - 2.0), yaw: Math.PI } },
    enter() { const s = this.spawns.door; ctx.controller.teleport(s.pos, s.yaw); ctx.controller.setCheckpoint(s.pos, s.yaw); ctx.ui.objective(state.p.home.edited ? "Your home. Press E at the blueprint board to decorate." : "Welcome home! Walk to the blueprint board by the door and press E to decorate."); ctx.hudAction("🛠 Decorate", () => startDecorate()); },
    update() {},
    frame(dt, t) { for (const f of ticks) f(t); },
    decorating: () => D2.on,
    cameraShot() { const a = innerWidth / Math.max(1, innerHeight), k = a < 1 ? Math.min(1.9, 1.15 / a) : 1; return { pos: new V(0, 8.2 * k, 6.6 * k), look: new V(0, 0, -0.2 + (a < 1 ? 0.8 : 0)) }; },
    // controller: returns true when it used this frame's input (otherwise the tray buttons get it)
    onPad(p, dt) {
      if (!D2.on) return false;
      if (!D2.carry) { const L = state.p.home.layout; if (p.tab && L.length) { D2.cycle = ((D2.cycle ?? (p.tab > 0 ? -1 : 0)) + p.tab + L.length) % L.length; pick(L[D2.cycle].id, D2.cycle); return true; } return false; }
      if (p.tab && D2.carry.index >= 0) { const L = state.p.home.layout, i = (D2.carry.index + p.tab + L.length) % L.length; D2.cycle = i; pick(L[i].id, i); return true; }
      if (p.ax || p.ay) { D2.x = Math.max(ROOM.minX, Math.min(ROOM.maxX, D2.x + p.ax * 4 * dt)); D2.z = Math.max(ROOM.minZ, Math.min(ROOM.maxZ, D2.z - p.ay * 4 * dt)); updateGhost(); }
      if (p.a) place(); else if (p.b) cancel(); else if (p.x) rotate(); else if (p.y) putAway();
      return true;
    },
    onKey(e) { if (!D2.on) return; if (e.code === "KeyR") rotate(); else if (e.code === "Escape") { if (D2.carry) cancel(); else endDecorate(); } else if (e.code === "Delete" || e.code === "Backspace") putAway(); else if (e.code === "Enter") place(); },
    exit() { if (D2.on) endDecorate(); ctx.hudAction(null); ctx.ui.objective(""); },
    dispose() { clearGhost(); for (const f of furniture) if (f.collider) phys.remove(f.collider); for (const x of own) x.dispose && x.dispose(); },
  };
}
