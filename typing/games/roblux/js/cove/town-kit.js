// Roblux — Cove Life building kit: seaside shops you can walk into (walls with a real doorway, floor, ceiling,
// counters, colliders), small cottages, gable roofs, striped awnings, painted shop signs and job markers.
// Every building is placed by centre + facing (ry); "front" is local +Z (where the door is).
import * as THREE from "../../lib/three.module.min.js";
import * as K from "../engine/kit.js";
import * as TX from "../engine/textures.js";

const V = THREE.Vector3, UP = new V(0, 1, 0);

export function stripeTex(a, b, n = 8, w = 128) {
  const c = document.createElement("canvas"); c.width = w; c.height = 16; const x = c.getContext("2d");
  for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * w / n, 0, w / n + 1, 16); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function signMesh(lines, w, h, opts = {}) {
  const m = new THREE.MeshStandardMaterial({ map: TX.signTexture(lines, Object.assign({ texW: 512, texH: Math.round(512 * h / w) }, opts)), roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.05 });
  m.userData.own = true; const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); return o;
}

// Kit bound to one world: root group, physics, owned-material list.
export function townKit(ctx, own) {
  const root = ctx.root, phys = ctx.physics;
  const keep = (m) => { own.push(m); if (m.isMaterial) m.userData.batch = true; return m; }; // batch: K.batchStatic may merge these
  const plaster = new Map();
  const plasterMat = (hex) => { if (!plaster.has(hex)) plaster.set(hex, keep(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85 }))); return plaster.get(hex); };
  const ceilMat = keep(new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: 0.9, side: THREE.BackSide }));
  const trimMat = keep(new THREE.MeshStandardMaterial({ color: 0xf8f6f0, roughness: 0.6 }));
  const floorMat = keep(K.mat("wood").clone()); floorMat.emissive = new THREE.Color(0x6a4a2a); floorMat.emissiveIntensity = 0.3; floorMat.emissiveMap = floorMat.map;

  // A local frame: converts building-local (lx, ly, lz) to world and adds colliders/meshes.
  function frame(cx, cy, cz, ry) {
    const g = new THREE.Group(); g.position.set(cx, cy, cz); g.rotation.y = ry; root.add(g);
    const W = (lx, lz) => new V(lx, 0, lz).applyAxisAngle(UP, ry).add(new V(cx, 0, cz));
    const box = (lx, ly, lz, w, h, d, o = {}) => { const p = W(lx, lz); return phys.box(new V(p.x, cy + ly, p.z), new V(w / 2, h / 2, d / 2), Object.assign({ quat: new THREE.Quaternion().setFromAxisAngle(UP, ry) }, o)); };
    const mesh = (geo, mat, x = 0, y = 0, z = 0, rot = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = rot; m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
    return { g, W, box, mesh, ry, cx, cz, cy };
  }

  // Gable roof with the ridge along local X; end triangles painted like the walls.
  function gableRoof(F, w, d, y, h, roofMat, wallMat, over = 0.5) {
    const s = new THREE.Shape(); s.moveTo(-d / 2 - over, 0); s.lineTo(d / 2 + over, 0); s.lineTo(0, h); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: w + over * 2, bevelEnabled: false }); geo.translate(0, 0, -(w + over * 2) / 2); geo.rotateY(-Math.PI / 2); K.uvScale(geo, 0.35, 0.35);
    const r = F.mesh(geo, roofMat, 0, y, 0, 0, true); r.castShadow = true;
    const t = new THREE.Shape(); t.moveTo(-d / 2, 0); t.lineTo(d / 2, 0); t.lineTo(0, h * (d / 2) / (d / 2 + over)); t.closePath();
    for (const sx of [-1, 1]) { const tg = new THREE.ShapeGeometry(t); tg.rotateY(sx * Math.PI / 2); F.mesh(tg, wallMat, sx * (w / 2 + 0.01), y, 0, 0, false); }
    return r;
  }
  function awning(F, w, x, y, z, a = "#e2453c", b = "#f8f6f0") {
    const tex = keep(stripeTex(a, b, 10)); tex.repeat.set(Math.max(1, w / 2), 1);
    const m = keep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide }));
    const aw = F.mesh(new THREE.PlaneGeometry(w, 1.3), m, x, y, z + 0.55); aw.rotation.x = -Math.PI / 2 + 0.55;
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.22), m); fr.position.set(x, y - 0.5, z + 1.15); F.g.add(fr);
    return aw;
  }

  // Walk-in shop. opts: {w, d, h, wall, roof, sign:[lines], signBg, awning:[a,b], open (no front wall), door (gap width), windows}
  function shop(cx, cz, ry, opts) {
    const w = opts.w || 9, d = opts.d || 7, H = opts.h || 3.6, T = 0.3, F = frame(cx, opts.y || 0, cz, ry);
    const wallMat = opts.wallMat || plasterMat(opts.wall || 0xf4e6d0), dw = opts.door || 2.4;
    // floor + ceiling
    const fl = new THREE.PlaneGeometry(w - T, d - T).rotateX(-Math.PI / 2); K.uvScale(fl, w / 2.2, d / 2.2); F.mesh(fl, floorMat, 0, 0.05, 0, 0, false);
    F.mesh(new THREE.BoxGeometry(w - T, 0.05, d - T), ceilMat, 0, H - 0.03, 0, 0, false);
    F.box(0, H + 0.1, 0, w, 0.2, d, { cameraOnly: true });                       // camera stays under the ceiling
    if (!opts.open) F.box(0, H / 2, d / 2, dw, H, 0.3, { cameraOnly: true });  // walking in pulls the camera through the doorway
    // hanging lamps
    for (const sx of [-w / 4, w / 4]) { F.mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.6, 4), K.mat("iron"), sx, H - 0.33, 0, 0, false); F.mesh(new THREE.CylinderGeometry(0.12, 0.32, 0.26, 12, 1, true), K.mat("iron"), sx, H - 0.72, 0, 0, false); F.mesh(new THREE.SphereGeometry(0.11, 10, 8), K.mat("lampGlass"), sx, H - 0.8, 0, 0, false); }
    // walls: back, sides, front (with doorway unless open)
    const wall = (lx, lz, len, alongX, gapW = 0) => {
      const pieces = gapW ? [[-len / 2, -gapW / 2], [gapW / 2, len / 2]] : [[-len / 2, len / 2]];
      for (const [a, b] of pieces) { const L = b - a, mid = (a + b) / 2; const geo = new THREE.BoxGeometry(alongX ? L : T, H, alongX ? T : L); K.uvScale(geo, L / 2, H / 2); F.mesh(geo, wallMat, lx + (alongX ? mid : 0), H / 2, lz + (alongX ? 0 : mid)); F.box(lx + (alongX ? mid : 0), H / 2, lz + (alongX ? 0 : mid), alongX ? L : T, H, alongX ? T : L); }
      if (gapW) { const lint = new THREE.BoxGeometry(gapW, H - 2.6, T); F.mesh(lint, wallMat, lx, 2.6 + (H - 2.6) / 2, lz); F.box(lx, 2.6 + (H - 2.6) / 2, lz, gapW, H - 2.6, T); F.mesh(K.roundBox(gapW + 0.3, 0.16, T + 0.12, 0.04, 1, 1), trimMat, lx, 2.62, lz); }
    };
    wall(0, -d / 2, w, true); wall(-w / 2, 0, d, false); wall(w / 2, 0, d, false);
    if (!opts.open) wall(0, d / 2, w, true, dw);
    else { for (const sx of [-1, 1]) F.mesh(K.roundBox(0.4, H, 0.4, 0.05, 1, 1), K.mat("woodDark"), sx * (w / 2 - 0.2), H / 2, d / 2); F.mesh(K.roundBox(w, 0.4, 0.4, 0.05, 1, 1), K.mat("woodDark"), 0, H - 0.2, d / 2); }
    // corner trims + base
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) F.mesh(K.roundBox(0.36, H, 0.36, 0.04, 1, 1), trimMat, sx * w / 2, H / 2, sz * d / 2);
    F.mesh(K.roundBox(w + 0.2, 0.3, d + 0.2, 0.05, 1, 1), K.mat("ashlarGrey"), 0, 0.12, 0, 0, false).position.y = -0.13;
    // windows (glowing panes with white frames) on the front
    if (!opts.open) for (const sx of [-1, 1]) { const wx = sx * (dw / 2 + (w / 2 - dw / 2) / 2); F.mesh(new THREE.PlaneGeometry(1.5, 1.3), K.mat("windowGlow"), wx, 1.75, d / 2 + T / 2 + 0.01, 0, false); F.mesh(K.roundBox(1.7, 0.12, 0.2, 0.03, 1, 1), trimMat, wx, 1.05, d / 2 + 0.2); const fx = new THREE.Mesh(K.merge([K.place(K.roundBox(0.08, 1.4, 0.06, 0.02, 1, 1), 0, 0, 0), K.place(K.roundBox(1.6, 0.08, 0.06, 0.02, 1, 1), 0, 0, 0)]), trimMat); fx.position.set(wx, 1.75, d / 2 + T / 2 + 0.04); F.g.add(fx); }
    gableRoof(F, w, d, H, opts.roofH || 2.2, K.mat(opts.roof || "roofRed"), wallMat).castShadow = false; // sunlight still reaches inside
    if (opts.awning) { const aw = Math.min(w - 1, dw + 4); awning(F, aw, 0, 2.95, d / 2, opts.awning[0], opts.awning[1]); F.box(0, 3.0, d / 2 + 0.6, aw, 0.4, 1.3, { cameraOnly: true }); }
    if (opts.sign) { const s = signMesh(opts.sign, Math.min(4.4, w - 1.4), 0.9, { bg: opts.signBg || "#1f4f7a", sizes: [64, 34] }); s.position.set(0, H + 0.55, d / 2 + 0.36); F.g.add(s); }
    return F;
  }

  // Small cottage you deliver to (not enterable): body, roof, door, windows, chimney, flower boxes, collider.
  function cottage(cx, cz, ry, o) {
    const F = frame(cx, o.y || 0, cz, ry), w = 6, d = 5, H = 3.2, wallMat = plasterMat(o.wall);
    F.mesh(K.roundBox(w, H, d, 0.08, 2, 2), wallMat, 0, H / 2, 0); F.box(0, H / 2, 0, w, H, d);
    gableRoof(F, w, d, H, 2.1, K.mat(o.roof), wallMat, 0.45);
    F.mesh(K.roundBox(0.6, 1.6, 0.6, 0.05, 1, 1), K.mat("ashlarGrey"), 1.6, H + 1.4, -0.6);
    const doorMat = o.doorMat; F.mesh(K.roundBox(1.1, 2.0, 0.1, 0.05, 1, 1), doorMat, 0, 1.0, d / 2 + 0.03);
    F.mesh(new THREE.SphereGeometry(0.05, 8, 6), K.mat("gold"), 0.38, 1.0, d / 2 + 0.1, 0, false);
    for (const sx of [-1.75, 1.75]) { F.mesh(new THREE.PlaneGeometry(1.0, 1.0), K.mat("windowGlow"), sx, 1.75, d / 2 + 0.01, 0, false); F.mesh(K.roundBox(1.15, 0.1, 0.12, 0.03, 1, 1), trimMat, sx, 1.75, d / 2 + 0.04); F.mesh(K.roundBox(0.08, 1.1, 0.12, 0.03, 1, 1), trimMat, sx, 1.75, d / 2 + 0.04); F.mesh(K.roundBox(1.2, 0.26, 0.34, 0.06, 1, 1), K.mat("woodDark"), sx, 1.12, d / 2 + 0.17); }
    F.mesh(K.roundBox(1.6, 0.1, 1.0, 0.04, 1, 1), K.mat("ashlarGrey"), 0, 0.05, d / 2 + 0.6, 0, false);
    return F;
  }
  // Mailbox with house number + name plate. Returns the world position to interact with.
  function mailbox(F, lx, lz, colorHex, n, name) {
    const g = new THREE.Group(); g.position.set(lx, 0, lz); F.g.add(g);
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.1, 8).translate(0, 0.55, 0), K.mat("woodDark")));
    const bx = new THREE.Mesh(K.roundBox(0.34, 0.32, 0.55, 0.14, 2, 1), keep(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 }))); bx.position.y = 1.24; bx.castShadow = true; g.add(bx);
    const plate = signMesh([`No. ${n}`, name], 1.2, 0.5, { bg: "#24356e", sizes: [70, 40] }); plate.position.set(0, 0.62, 0.1); g.add(plate);
    const p = F.W(lx, lz); return new V(p.x, F.cy, p.z);
  }
  // counters / shelves / crates as collidable props inside a frame
  function counter(F, lx, lz, len, rotX = false) { const geo = K.roundBox(rotX ? 0.8 : len, 1.0, rotX ? len : 0.8, 0.05, 1, 1); F.mesh(geo, K.mat("woodDark"), lx, 0.5, lz); F.mesh(K.roundBox(rotX ? 0.95 : len + 0.15, 0.08, rotX ? len + 0.15 : 0.95, 0.03, 1, 1), K.mat("wood"), lx, 1.04, lz); F.box(lx, 0.5, lz, rotX ? 0.8 : len, 1.0, rotX ? len : 0.8); }
  function shelf(F, lx, lz, len, ry = 0, fill = null) {
    const g = new THREE.Group(); g.position.set(lx, 0, lz); g.rotation.y = ry; F.g.add(g);
    const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    put(K.roundBox(len, 2.2, 0.08, 0.02, 1, 1), K.mat("woodDark"), 0, 1.1, -0.22);
    for (const y of [0.1, 0.8, 1.5]) put(K.roundBox(len, 0.06, 0.5, 0.02, 1, 1), K.mat("wood"), 0, y, 0);
    if (fill) fill(g, len);
    const p = F.W(lx, lz); const sw = Math.abs(Math.cos(ry)) > 0.5; phys.box(new V(p.x, F.cy + 1.1, p.z), new V(sw ? len / 2 : 0.3, 1.1, sw ? 0.3 : len / 2), { quat: new THREE.Quaternion().setFromAxisAngle(UP, F.ry) });
    return g;
  }
  return { frame, shop, cottage, mailbox, counter, shelf, gableRoof, awning, plasterMat, keep };
}

// Floating job markers: a glowing ring + soft beam + bobbing arrow, pooled.
export class MarkerPool {
  constructor(root, own, n = 8) {
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.beamMat = new THREE.MeshBasicMaterial({ color: 0xffc27a, transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    own.push(this.mat, this.beamMat); this.items = [];
    const ring = new THREE.TorusGeometry(0.9, 0.06, 8, 36).rotateX(Math.PI / 2), beam = new THREE.CylinderGeometry(0.8, 0.8, 7, 20, 1, true).translate(0, 3.5, 0), arrow = new THREE.ConeGeometry(0.32, 0.6, 4).rotateX(Math.PI);
    for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.visible = false; g.userData.anim = true; g.add(new THREE.Mesh(ring, this.mat), new THREE.Mesh(beam, this.beamMat)); const a = new THREE.Mesh(arrow, this.mat); a.position.y = 3.2; g.add(a); root.add(g); this.items.push(g); }
  }
  show(points) { this.items.forEach((g, i) => { const p = points[i]; g.visible = !!p; if (p) g.position.copy(p); }); }
  frame(t) { for (const g of this.items) if (g.visible) { g.children[2].position.y = 3.0 + Math.sin(t * 3) * 0.25; g.children[2].rotation.y = t * 2; g.children[0].scale.setScalar(1 + Math.sin(t * 3) * 0.06); } }
}
