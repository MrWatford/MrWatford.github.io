// Roblux — the player avatar: an original rounded, slightly chibi humanoid (~1.75 m) with a jointed
// body-part hierarchy (hips → spine → chest → neck → head; shoulders → elbows → hands; hips → knees → feet),
// painted expressive faces that blink, modular hair/clothes/accessories on fixed attachment points,
// and procedural animation (idle, walk, run, jump, fall, land, wave, cheer) with smooth blending.
import * as THREE from "../../lib/three.module.min.js";
import { roundBox, merge, place, blob } from "../engine/kit.js";
import { SKIN_TONES, HAIR_COLORS, CLOTH_COLORS, BODY_STYLES, ITEMS, sanitizeLook } from "./catalog.js";
const ALL_IDS = ITEMS.map((i) => i.id);

const V = THREE.Vector3;
const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.75 }, o));

// ---------- painted faces ----------
function faceCanvas(expr, blink) {
  const S = 256, c = document.createElement("canvas"); c.width = S; c.height = S; const x = c.getContext("2d");
  x.clearRect(0, 0, S, S); x.lineCap = "round"; x.lineJoin = "round";
  const ex = [S * 0.36, S * 0.64], ey = S * 0.47;
  // brows
  x.strokeStyle = "#3a2416"; x.lineWidth = 7;
  const browTilt = { determined: 7, curious: -6, joy: -3, grin: -2 }[expr] || 0;
  ex.forEach((px, i) => { const s = i ? 1 : -1; x.beginPath(); x.moveTo(px - 17, ey - 34 + (expr === "curious" && i ? -6 : 0) - browTilt * s * -0.0); x.quadraticCurveTo(px, ey - 42 + (expr === "determined" ? 4 : 0), px + 17, ey - 34 + browTilt * s * (i ? 1 : -1) * 0.5); x.stroke(); });
  // eyes
  ex.forEach((px) => {
    if (blink || expr === "joy") { x.strokeStyle = "#2a1a12"; x.lineWidth = 7; x.beginPath(); if (expr === "joy" && !blink) x.arc(px, ey + 6, 14, Math.PI * 1.1, Math.PI * 1.9); else { x.moveTo(px - 14, ey + 2); x.quadraticCurveTo(px, ey + 8, px + 14, ey + 2); } x.stroke(); return; }
    const h = expr === "calm" ? 15 : expr === "curious" ? 26 : 23;
    x.fillStyle = "#fff"; x.beginPath(); x.ellipse(px, ey, 17, h, 0, 0, 7); x.fill();
    x.fillStyle = "#3b2a20"; x.beginPath(); x.ellipse(px + 1, ey + 2, 12, Math.min(h, 17), 0, 0, 7); x.fill();
    x.fillStyle = "#120c08"; x.beginPath(); x.ellipse(px + 1, ey + 3, 7, Math.min(h - 6, 10), 0, 0, 7); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(px + 5, ey - 5, 4.5, 0, 7); x.fill(); x.beginPath(); x.arc(px - 4, ey + 7, 2, 0, 7); x.fill();
    if (expr === "calm") { x.fillStyle = "rgba(0,0,0,0)"; }
  });
  // cheeks
  x.fillStyle = "rgba(255,120,110,.28)"; for (const px of [S * 0.27, S * 0.73]) { x.beginPath(); x.ellipse(px, ey + 30, 14, 8, 0, 0, 7); x.fill(); }
  // mouth
  const my = S * 0.7; x.strokeStyle = "#5a2a22"; x.lineWidth = 6;
  if (expr === "grin" || expr === "joy") { x.fillStyle = "#6a2228"; x.beginPath(); x.moveTo(S * 0.4, my - 6); x.quadraticCurveTo(S * 0.5, my + 30, S * 0.6, my - 6); x.closePath(); x.fill(); x.fillStyle = "#fff"; x.fillRect(S * 0.42, my - 6, S * 0.16, 6); x.fillStyle = "#ff8a8a"; x.beginPath(); x.ellipse(S * 0.5, my + 10, 9, 5, 0, 0, 7); x.fill(); }
  else if (expr === "curious") { x.fillStyle = "#6a2228"; x.beginPath(); x.ellipse(S * 0.52, my, 8, 10, 0, 0, 7); x.fill(); }
  else if (expr === "determined") { x.beginPath(); x.moveTo(S * 0.43, my + 2); x.quadraticCurveTo(S * 0.52, my + 8, S * 0.6, my - 3); x.stroke(); }
  else if (expr === "calm") { x.beginPath(); x.moveTo(S * 0.44, my); x.quadraticCurveTo(S * 0.5, my + 8, S * 0.56, my); x.stroke(); }
  else { x.beginPath(); x.moveTo(S * 0.41, my - 4); x.quadraticCurveTo(S * 0.5, my + 16, S * 0.59, my - 4); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const faceCache = new Map();
function faceTex(expr, blink) { const k = expr + (blink ? "-b" : ""); if (!faceCache.has(k)) faceCache.set(k, faceCanvas(expr, blink)); return faceCache.get(k); }

// ---------- cloth patterns ----------
const patCache = new Map();
function pattern(kind, color) {
  const key = kind + color; if (patCache.has(key)) return patCache.get(key);
  const S = 128, c = document.createElement("canvas"); c.width = c.height = S; const x = c.getContext("2d"); const col = new THREE.Color(color);
  x.fillStyle = color; x.fillRect(0, 0, S, S);
  const dark = "#" + col.clone().multiplyScalar(0.55).getHexString(), light = "#" + col.clone().lerp(new THREE.Color(1, 1, 1), 0.45).getHexString();
  if (kind === "flannel") { x.globalAlpha = 0.45; x.fillStyle = dark; for (let i = 0; i < 4; i++) { x.fillRect(i * 32, 0, 12, S); x.fillRect(0, i * 32, S, 12); } x.globalAlpha = 0.3; x.fillStyle = "#fff"; for (let i = 0; i < 4; i++) { x.fillRect(i * 32 + 20, 0, 2, S); x.fillRect(0, i * 32 + 20, S, 2); } }
  else if (kind === "knit") { x.strokeStyle = dark; x.globalAlpha = 0.35; x.lineWidth = 2; for (let yy = 0; yy < S; yy += 8) for (let xx = 0; xx < S; xx += 8) { x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 4, yy + 6); x.lineTo(xx + 8, yy); x.stroke(); } }
  else if (kind === "stars") { const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, "#2a1f6e"); g.addColorStop(0.5, "#5b2fa0"); g.addColorStop(1, "#1d4fa8"); x.fillStyle = g; x.fillRect(0, 0, S, S); for (let i = 0; i < 40; i++) { x.fillStyle = i % 5 ? "rgba(255,255,255,.8)" : "#ffd86a"; x.beginPath(); x.arc((i * 37) % S, (i * 59) % S, i % 5 ? 1.2 : 2.6, 0, 7); x.fill(); } }
  else if (kind === "denim") { x.globalAlpha = 0.18; x.strokeStyle = "#fff"; for (let i = -S; i < S; i += 3) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + S, S); x.stroke(); } }
  else if (kind === "sky") { x.fillStyle = "#1fb3b0"; x.fillRect(0, 0, S, S); x.fillStyle = "#f4f1ea"; x.fillRect(0, S * 0.42, S, S * 0.16); x.fillStyle = "#ff8a3a"; x.fillRect(0, S * 0.47, S, S * 0.06); }
  else if (kind === "stripe") { x.fillStyle = light; for (let i = 0; i < S; i += 32) x.fillRect(0, i, S, 10); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; patCache.set(key, t); return t;
}

// ---------- builder ----------
export class Avatar {
  constructor(look) {
    this.root = new THREE.Group(); this.root.name = "avatar"; this.root.scale.setScalar(0.92);
    this.mats = {}; this.disposables = []; this.pose = {}; this.phase = 0; this.blinkT = 2; this.blink = false; this.wave = 0; this.cheer = 0; this.time = 0;
    this.build(look);
  }
  build(look) {
    this.clear();
    const L = this.look = sanitizeLook(look, ALL_IDS);
    const body = BODY_STYLES.find((b) => b.id === L.body) || BODY_STYLES[0];
    const skin = std(SKIN_TONES[L.skin] || SKIN_TONES[2], { roughness: 0.6 });
    const hair = std(HAIR_COLORS[L.hairColor] || HAIR_COLORS[0], { roughness: 0.55 });
    const topCol = CLOTH_COLORS[L.topColor] || CLOTH_COLORS[0], botCol = CLOTH_COLORS[L.bottomColor] || CLOTH_COLORS[8];
    const topKind = { "top-flannel": "flannel", "top-sweater": "knit", "top-starhoodie": "stars", "top-sky": "sky" }[L.top];
    const top = std(topKind === "stars" ? 0xffffff : topKind === "sky" ? 0xffffff : topCol, { roughness: 0.85, map: topKind ? pattern(topKind, topCol) : null });
    const bottom = std(botCol, { roughness: 0.85, map: L.bottom === "bottom-jeans" ? pattern("denim", botCol) : null });
    const shoe = std(CLOTH_COLORS[L.shoesColor] || "#f4f1ea", { roughness: 0.5 });
    const sole = std(0xf7f4ee, { roughness: 0.7 });
    const accent = std(CLOTH_COLORS[L.hatColor] || "#e2453c", { roughness: 0.6 });
    const pack = std(CLOTH_COLORS[L.backColor] || "#343a4a", { roughness: 0.7 });
    this.mats = { skin, hair, top, bottom, shoe, sole, accent, pack };
    const M = (geo, m, parent, cast = true) => { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = cast; mesh.receiveShadow = false; parent.add(mesh); this.disposables.push(geo); return mesh; };
    const sh = body.shoulders, hp = body.hips, hs = body.height;
    const J = (name, parent, x, y, z) => { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); parent.add(o); this[name] = o; return o; };

    const scaleRoot = J("body", this.root, 0, 0, 0); scaleRoot.scale.set(1, hs, 1);
    // hips + legs
    const hips = J("hips", scaleRoot, 0, 0.84, 0);
    M(place(roundBox(0.38 * hp, 0.22, 0.24, 0.09, 2, 1), 0, 0, 0), bottom, hips);
    const shorts = L.bottom === "bottom-shorts";
    for (const s of [-1, 1]) {
      const side = s < 0 ? "L" : "R";
      const hipJ = J("thigh" + side, hips, s * 0.11 * hp, -0.06, 0);
      M(new THREE.CapsuleGeometry(0.1, 0.24, 4, 12).translate(0, -0.18, 0), bottom, hipJ);
      if (L.bottom === "bottom-cargo") M(place(roundBox(0.06, 0.12, 0.12, 0.03, 1, 1), s * 0.09, -0.24, 0), bottom, hipJ);
      const knee = J("knee" + side, hipJ, 0, -0.36, 0);
      M(new THREE.CapsuleGeometry(0.088, 0.22, 4, 12).translate(0, -0.16, 0), shorts ? skin : bottom, knee);
      if (shorts) M(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 10).translate(0, 0.02, 0), bottom, knee);
      const foot = J("foot" + side, knee, 0, -0.34, 0);
      const boot = L.shoes === "shoes-boots", high = L.shoes === "shoes-hightops";
      M(place(roundBox(0.15, 0.11, 0.27, 0.05, 2, 1), 0, -0.02, 0.04), shoe, foot);
      M(place(roundBox(0.16, 0.04, 0.29, 0.02, 1, 1), 0, -0.075, 0.045), sole, foot);
      if (boot || high) M(new THREE.CylinderGeometry(0.09, 0.085, boot ? 0.16 : 0.12, 10).translate(0, 0.08, -0.01), shoe, foot);
    }
    // torso
    const spine = J("spine", hips, 0, 0.08, 0);
    const torsoGeo = new THREE.LatheGeometry([[0.001, 0], [0.17 * hp, 0], [0.19 * hp, 0.06], [0.2 * sh, 0.25], [0.23 * sh, 0.4], [0.2 * sh, 0.48], [0.07, 0.52], [0.001, 0.52]].map(([a, b]) => new THREE.Vector2(a, b)), 16);
    torsoGeo.scale(1, 1, 0.68);
    const torso = M(torsoGeo, top, spine);
    if (L.top === "top-hoodie" || L.top === "top-starhoodie") { // hood + pocket + strings
      M(new THREE.TorusGeometry(0.13, 0.06, 8, 16).rotateX(Math.PI / 2 - 0.4).translate(0, 0.5, -0.06), top, spine);
      M(place(roundBox(0.24, 0.1, 0.04, 0.03, 1, 1), 0, 0.12, 0.14), top, spine);
      for (const s of [-1, 1]) M(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 4).translate(s * 0.04, 0.4, 0.15), sole, spine, false);
    } else if (L.top === "top-jacket") {
      M(place(roundBox(0.025, 0.42, 0.02, 0.01, 1, 1), 0, 0.25, 0.155), std(0xd8d8d8, { metalness: 0.6, roughness: 0.3 }), spine, false);
      M(new THREE.TorusGeometry(0.11, 0.04, 6, 14).rotateX(Math.PI / 2).translate(0, 0.5, 0), top, spine);
    } else if (L.top === "top-sky") {
      M(place(roundBox(0.12, 0.12, 0.02, 0.05, 2, 1), 0, 0.33, 0.155), std(0xffb03a, { emissive: 0xff8a20, emissiveIntensity: 0.4 }), spine, false);
    } else { M(new THREE.TorusGeometry(0.09, 0.025, 6, 14).rotateX(Math.PI / 2).translate(0, 0.505, 0), top, spine); }
    this.torso = torso;
    // neck + head
    const neck = J("neck", spine, 0, 0.52, 0);
    M(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10).translate(0, 0.03, 0), skin, neck);
    const head = J("head", neck, 0, 0.25, 0.0); head.scale.setScalar(1.18);
    const headGeo = new THREE.SphereGeometry(0.2, 28, 20); headGeo.scale(1, 1.06, 0.98);
    M(headGeo, skin, head);
    for (const s of [-1, 1]) M(new THREE.SphereGeometry(0.045, 10, 8).scale(0.6, 1, 0.9).translate(s * 0.198, -0.01, 0), skin, head);
    M(new THREE.SphereGeometry(0.028, 10, 8).translate(0, -0.03, 0.198), skin, head); // nose
    const faceGeo = new THREE.SphereGeometry(0.2025, 32, 20, Math.PI * 0.5 - 0.95, 1.9, Math.PI * 0.22, Math.PI * 0.6); faceGeo.scale(1, 1.06, 0.98);
    this.faceMat = new THREE.MeshStandardMaterial({ map: faceTex(L.face, false), transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
    const face = M(faceGeo, this.faceMat, head, false); face.renderOrder = 1;
    // remap face uvs to cover the painted canvas
    { const p = faceGeo.attributes.position, uv = faceGeo.attributes.uv; for (let i = 0; i < p.count; i++) { uv.setXY(i, 0.5 + p.getX(i) / 0.38, 0.5 + (p.getY(i) + 0.005) / 0.4); } }
    this.buildHair(L.hair, head, hair, M);
    this.buildHat(L.hat, head, accent, M, L.hair);
    this.buildGlasses(L.glasses, head, M);
    this.buildNeck(L.neck, neck, accent, M);
    // arms
    const longSleeve = L.top !== "top-tee" && L.top !== "top-sky";
    for (const s of [-1, 1]) {
      const side = s < 0 ? "L" : "R";
      const shoulder = J("shoulder" + side, spine, s * 0.25 * sh, 0.43, 0);
      M(new THREE.SphereGeometry(0.095, 12, 10), top, shoulder);
      M(new THREE.CapsuleGeometry(0.078, 0.18, 4, 12).translate(0, -0.14, 0), top, shoulder);
      const elbow = J("elbow" + side, shoulder, 0, -0.28, 0);
      M(new THREE.CapsuleGeometry(0.07, 0.16, 4, 12).translate(0, -0.12, 0), longSleeve ? top : skin, elbow);
      if (longSleeve) M(new THREE.CylinderGeometry(0.077, 0.077, 0.045, 12).translate(0, -0.22, 0), top, elbow);
      const hand = J("hand" + side, elbow, 0, -0.28, 0);
      M(blob(0.082, 1, 0.06, 4).scale(1, 1.1, 0.85), skin, hand);
      M(new THREE.CapsuleGeometry(0.025, 0.04, 2, 6).rotateZ(s * 0.9).translate(-s * 0.05, 0.02, 0.03), skin, hand);
    }
    // backpack
    this.buildBack(L.back, spine, pack, M);
    this.pose = {};
    this.compact();
  }
  // Merge meshes that share a joint and a material (fewer draw calls; animation is per joint so nothing changes).
  compact() {
    const joints = []; this.root.traverse((o) => { if (!o.isMesh && o.children.some((c) => c.isMesh)) joints.push(o); });
    for (const j of joints) {
      const by = new Map();
      for (const c of j.children) if (c.isMesh && c.material !== this.faceMat && !c.children.length) { const k = c.material.uuid + (c.castShadow ? "c" : "n"); if (!by.has(k)) by.set(k, []); by.get(k).push(c); }
      for (const list of by.values()) {
        if (list.length < 2) continue;
        const geos = list.map((c) => { c.updateMatrix(); const g = c.geometry.clone().applyMatrix4(c.matrix); if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k); return g; });
        const merged = merge(geos); geos.forEach((g) => g.dispose());
        const mesh = new THREE.Mesh(merged, list[0].material); mesh.castShadow = list[0].castShadow; j.add(mesh); this.disposables.push(merged);
        for (const c of list) j.remove(c);
      }
    }
  }
  buildHair(id, head, m, M) {
    const top = (g) => M(g, m, head);
    const cap = (r = 0.212, theta = 0.36) => { const g = new THREE.SphereGeometry(r, 24, 14, 0, Math.PI * 2, 0, Math.PI * theta); g.scale(1, 1.06, 1); return g; };
    const backCap = (r = 0.214, theta = 0.6) => { const g = new THREE.SphereGeometry(r, 20, 12, Math.PI + 0.15, Math.PI - 0.3, 0, Math.PI * theta); g.scale(1, 1.06, 1); return g; };
    if (id === "hair-buzz") { top(cap(0.205, 0.33)); top(backCap(0.206, 0.55)); return; }
    top(cap()); top(backCap());
    if (id === "hair-spiky") { // swooping spikes, original asymmetric shape
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, c = new THREE.ConeGeometry(0.075, 0.2, 6); c.rotateX(-0.9); c.rotateY(a); const g = place(c, Math.sin(a) * 0.12, 0.18 + Math.cos(i) * 0.02, Math.cos(a) * 0.12 - 0.02); top(g); }
      const fr = new THREE.ConeGeometry(0.09, 0.22, 6); fr.rotateX(1.6); fr.rotateZ(0.5); top(place(fr, 0.06, 0.13, 0.17));
    } else if (id === "hair-short") { top(place(blob(0.1, 1, 0.1, 6).scale(1.6, 0.6, 1), 0.02, 0.15, 0.1)); }
    else if (id === "hair-curly") { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, y = 0.08 + (i % 3) * 0.05; top(place(new THREE.SphereGeometry(0.075, 10, 8), Math.sin(a) * 0.17, y + 0.04, Math.cos(a) * 0.16 - 0.02)); } top(place(new THREE.SphereGeometry(0.12, 12, 10), 0, 0.17, -0.02)); }
    else if (id === "hair-long" || id === "hair-bob" || id === "hair-ponytail" || id === "hair-bun") {
      if (id === "hair-long" || id === "hair-bob") {
        const long = id === "hair-long";
        const shell = new THREE.SphereGeometry(0.228, 24, 16, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, Math.PI * 0.12, Math.PI * (long ? 0.86 : 0.62));
        shell.scale(1.04, long ? 1.55 : 1.12, 1.0); shell.translate(0, long ? -0.1 : -0.02, -0.01); top(shell);
        if (long) for (let i = 0; i < 7; i++) { const a = Math.PI + (i - 3) * 0.42; top(place(blob(0.075, 1, 0.12, i).scale(1, 2.2, 0.8), Math.sin(a) * 0.19, -0.34, Math.cos(a) * 0.18)); }
      }
      top(place(blob(0.09, 1, 0.08, 9).scale(1.8, 0.5, 0.9), 0.04, 0.15, 0.13)); // side-swept fringe
      if (id === "hair-ponytail") { top(place(new THREE.SphereGeometry(0.05, 8, 6), 0, 0.1, -0.21)); top(place(blob(0.08, 1, 0.1, 3).scale(1, 2.4, 1), 0, -0.08, -0.25)); }
      if (id === "hair-bun") { top(place(new THREE.SphereGeometry(0.1, 14, 10), 0, 0.25, -0.05)); }
    }
  }
  buildHat(id, head, m, M, hairId) {
    const big = ["hair-curly", "hair-spiky"].includes(hairId) ? 1.06 : 1;
    if (id === "hat-cap") { M(new THREE.SphereGeometry(0.225 * big, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42).scale(1, 1.08, 1).translate(0, 0.03, 0), m, head); const bill = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16, 1, false, -Math.PI * 0.5, Math.PI); bill.scale(1, 1, 1.1); M(bill.translate(0, 0.1, 0.17), m, head); M(new THREE.SphereGeometry(0.02, 6, 4).translate(0, 0.27 * big, 0), m, head); }
    else if (id === "hat-beanie") { M(new THREE.SphereGeometry(0.228 * big, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(1, 1.15, 1).translate(0, 0.02, 0), m, head); M(new THREE.TorusGeometry(0.215 * big, 0.04, 8, 24).rotateX(Math.PI / 2).translate(0, 0.04, 0), m, head); M(new THREE.SphereGeometry(0.06, 10, 8).translate(0, 0.28 * big, 0), std(0xf4f1ea), head); }
    else if (id === "hat-sun" || id === "hat-explorer") { const mm = id === "hat-explorer" ? std(0xb89a6a, { roughness: 0.8 }) : std(0xf0dca0, { roughness: 0.9 }); M(new THREE.CylinderGeometry(0.4, 0.42, 0.02, 24).translate(0, 0.13, 0), mm, head); M(new THREE.CylinderGeometry(0.17, 0.2 * big, 0.16, 20).translate(0, 0.21, 0), mm, head); M(new THREE.CylinderGeometry(0.205 * big, 0.205 * big, 0.04, 20).translate(0, 0.16, 0), id === "hat-explorer" ? std(0x5a3a22) : m, head); }
    else if (id === "hat-crown") { const g = []; g.push(new THREE.CylinderGeometry(0.15, 0.16, 0.08, 16, 1, true).translate(0, 0.22, 0)); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.push(place(new THREE.ConeGeometry(0.035, 0.09, 4), Math.sin(a) * 0.15, 0.3, Math.cos(a) * 0.15)); } M(merge(g), std(0xf2c14e, { metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide }), head); M(new THREE.OctahedronGeometry(0.03, 0).translate(0, 0.23, 0.16), std(0x37d6c6, { emissive: 0x37d6c6, emissiveIntensity: 1 }), head); }
    else if (id === "hat-hardhat") { const y = std(0xffc21f, { roughness: 0.35 }), w = std(0xffffff, { roughness: 0.5 }); M(new THREE.SphereGeometry(0.245 * big, 26, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.9, 1.06).translate(0, 0.06, 0), y, head); M(new THREE.CylinderGeometry(0.27 * big, 0.28 * big, 0.03, 28).scale(1, 1, 1.12).translate(0, 0.07, 0.025), y, head); for (const x of [-0.07, 0, 0.07]) M(new THREE.TorusGeometry(0.235 * big, 0.016, 6, 20, Math.PI).rotateY(Math.PI / 2).scale(1, 0.93, 1.06).translate(x, 0.07, 0), y, head); M(new THREE.CircleGeometry(0.05, 18).translate(0, 0.15, 0.262 * big), w, head); }
    else if (id === "hat-helmet") { const shell = std(0xf4f6fa, { roughness: 0.25, metalness: 0.1, side: THREE.DoubleSide }), glass = std(0x9fdcff, { roughness: 0.4, metalness: 0, transparent: true, opacity: 0.13, depthWrite: false }), trim = std(0xff8a3a, { roughness: 0.4 }); M(new THREE.SphereGeometry(0.36, 26, 18, 0, Math.PI * 2, 0, Math.PI * 0.38), shell, head); M(new THREE.SphereGeometry(0.358, 20, 12, Math.PI, Math.PI, Math.PI * 0.37, Math.PI * 0.4), shell, head); M(new THREE.SphereGeometry(0.355, 26, 18), glass, head, false).renderOrder = 5; M(new THREE.TorusGeometry(0.335, 0.03, 8, 30).rotateX(Math.PI / 2).translate(0, 0.13, 0), trim, head); M(new THREE.TorusGeometry(0.24, 0.05, 8, 26).rotateX(Math.PI / 2).translate(0, -0.27, 0), shell, head); for (const s of [-1, 1]) M(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 14).rotateZ(Math.PI / 2).translate(s * 0.36, 0.02, 0), trim, head); }
    else if (id === "hat-sailor") { const white = std(0xf6f4ee, { roughness: 0.55 }), navy = std(0x1f2f66, { roughness: 0.5 }); M(new THREE.CylinderGeometry(0.235 * big, 0.215 * big, 0.12, 24).translate(0, 0.15, 0), navy, head); M(new THREE.CylinderGeometry(0.29 * big, 0.24 * big, 0.08, 24).translate(0, 0.25, 0), white, head); M(new THREE.CylinderGeometry(0.29 * big, 0.29 * big, 0.02, 24).translate(0, 0.295, 0), white, head); const bill = new THREE.CylinderGeometry(0.15, 0.15, 0.02, 16, 1, false, -Math.PI * 0.5, Math.PI); bill.scale(1, 1, 0.7); M(bill.translate(0, 0.1, 0.2), std(0x14161e, { roughness: 0.3 }), head); M(new THREE.TorusGeometry(0.05, 0.012, 6, 16).translate(0, 0.16, 0.225), std(0xf2c14e, { metalness: 0.8, roughness: 0.3 }), head); }
  }
  buildGlasses(id, head, M) {
    if (id === "glasses-none") return;
    const sunset = id === "glasses-canyon";
    const frame = std(id === "glasses-goggles" ? 0x5a3a22 : sunset ? 0x1fb3b0 : 0x22252e, { roughness: 0.4 });
    if (id === "glasses-goggles" || sunset) { M(new THREE.TorusGeometry(0.205, 0.022, 6, 24).rotateX(Math.PI / 2).rotateZ(0.12).translate(0, 0.08, 0), frame, head); for (const s of [-1, 1]) { M(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 14).rotateX(Math.PI / 2).translate(s * 0.075, 0.12, 0.18), std(sunset ? 0xf2f4f8 : 0xc89a5a, { metalness: 0.7, roughness: 0.3 }), head); M(new THREE.CircleGeometry(0.05, 14).translate(s * 0.075, 0.12, 0.206), std(sunset ? 0xff9a3a : 0x5ad6ff, { emissive: sunset ? 0xff6a1a : 0x2a8ac8, emissiveIntensity: 0.6, roughness: 0.1, metalness: 0.3 }), head, false); } return; }
    const lens = id === "glasses-shades" ? std(0x111522, { roughness: 0.1, metalness: 0.5 }) : null;
    for (const s of [-1, 1]) {
      M(new THREE.TorusGeometry(0.048, 0.008, 6, 18).translate(s * 0.072, 0.0, 0.2), frame, head, false);
      if (lens) M(new THREE.CircleGeometry(0.046, 16).translate(s * 0.072, 0, 0.199), lens, head, false);
      M(new THREE.CylinderGeometry(0.006, 0.006, 0.17, 4).rotateX(Math.PI / 2).translate(s * 0.135, 0.01, 0.12), frame, head, false);
    }
    M(new THREE.CylinderGeometry(0.006, 0.006, 0.05, 4).rotateZ(Math.PI / 2).translate(0, 0.01, 0.205), frame, head, false);
  }
  buildNeck(id, neck, m, M) {
    if (id === "neck-scarf") { M(new THREE.TorusGeometry(0.09, 0.045, 8, 16).rotateX(Math.PI / 2).translate(0, 0.02, 0), m, neck); M(place(roundBox(0.07, 0.2, 0.03, 0.015, 1, 1), 0.05, -0.1, 0.11, 0, 1, 0.1), m, neck); }
    if (id === "neck-headphones") { const d = std(0x22252e, { roughness: 0.4 }); M(new THREE.TorusGeometry(0.13, 0.02, 6, 18, Math.PI).translate(0, 0.0, 0.03).rotateX(-0.3), d, neck); for (const s of [-1, 1]) M(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 12).rotateZ(Math.PI / 2).translate(s * 0.12, 0, 0.04), std(0x37d6c6), neck); }
  }
  buildBack(id, spine, m, M) {
    if (id === "back-none") return;
    const strap = std(0x22252e, { roughness: 0.6 });
    if (id === "back-glider") { // folded glider wings on a small harness
      const harness = std(0x343a4a, { roughness: 0.6 }), sail = std(0x8a7dff, { roughness: 0.5, side: THREE.DoubleSide }), spar = std(0xf2c14e, { metalness: 0.8, roughness: 0.3 });
      M(place(roundBox(0.22, 0.3, 0.1, 0.04, 1, 1), 0, 0.3, -0.19), harness, spine);
      for (const s of [-1, 1]) {
        const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.35, 0.22, 0.62, 0.1); sh.lineTo(0.55, -0.05); sh.quadraticCurveTo(0.42, -0.02, 0.36, -0.18); sh.quadraticCurveTo(0.22, -0.05, 0.12, -0.22); sh.quadraticCurveTo(0.05, -0.08, 0, -0.1); sh.closePath();
        const g = new THREE.ShapeGeometry(sh, 8); if (s < 0) g.scale(-1, 1, 1); g.rotateY(s * 0.35); g.translate(s * 0.06, 0.4, -0.25); M(g, sail, spine);
        M(new THREE.CylinderGeometry(0.012, 0.012, 0.66, 5).rotateZ(Math.PI / 2 - s * 0.35).translate(s * 0.33, 0.45, -0.25 - 0.1), spar, spine, false);
      }
      return;
    }
    if (id === "back-cape") { // Crownvale Cape: a flared cloth panel with gold trim and a clasp
      const cloth = std(0x7a2f8a, { roughness: 0.75, side: THREE.DoubleSide }), gold = std(0xf2c14e, { metalness: 0.8, roughness: 0.3 });
      const g = new THREE.PlaneGeometry(0.46, 0.86, 8, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = (0.43 - p.getY(i)) / 0.86, x = p.getX(i) * (1 + k * 0.55); p.setXYZ(i, x, p.getY(i), -0.17 - k * 0.2 + Math.cos(x * 22) * 0.022 * k + x * x * 0.7); } g.computeVertexNormals(); g.translate(0, 0.05, 0); M(g, cloth, spine);
      M(place(roundBox(0.7, 0.035, 0.03, 0.01, 1, 1), 0, -0.37, -0.35), gold, spine, false); M(new THREE.TorusGeometry(0.17, 0.028, 6, 20).rotateX(Math.PI / 2).translate(0, 0.49, -0.01), gold, spine, false);
      return;
    }
    if (id === "back-pack" || id === "back-glow") {
      M(place(roundBox(0.32, 0.38, 0.16, 0.07, 2, 1), 0, 0.27, -0.21), m, spine);
      M(place(roundBox(0.24, 0.14, 0.06, 0.04, 1, 1), 0, 0.17, -0.3), m, spine);
      if (id === "back-glow") { const glow = std(0x37d6c6, { emissive: 0x37d6c6, emissiveIntensity: 2.2 }); M(place(roundBox(0.2, 0.03, 0.02, 0.01, 1, 1), 0, 0.24, -0.335), glow, spine, false); M(new THREE.TorusGeometry(0.06, 0.012, 6, 16).translate(0, 0.38, -0.3), glow, spine, false); }
    } else if (id === "back-explorer") {
      M(place(roundBox(0.34, 0.42, 0.18, 0.08, 2, 1), 0, 0.27, -0.22), std(0x7a5a36, { roughness: 0.8 }), spine);
      M(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 12).rotateZ(Math.PI / 2).translate(0, 0.52, -0.22), std(0xb89a6a, { roughness: 0.9 }), spine);
      M(place(roundBox(0.12, 0.1, 0.03, 0.02, 1, 1), 0, 0.2, -0.32), strap, spine);
    }
    for (const s of [-1, 1]) M(new THREE.TorusGeometry(0.16, 0.017, 4, 12, Math.PI * 0.9).rotateY(Math.PI / 2).translate(s * 0.12, 0.3, -0.02), strap, spine, false);
  }
  setFace(expr) { this.look.face = expr; this.faceMat.map = faceTex(expr, this.blink); this.faceMat.needsUpdate = true; }
  clear() { for (const g of this.disposables) g.dispose(); this.disposables = []; for (const m of Object.values(this.mats)) m.dispose && m.dispose(); if (this.faceMat) this.faceMat.dispose(); while (this.root.children.length) this.root.remove(this.root.children[0]); }
  dispose() { this.clear(); }

  // state: {speed, grounded, vy, landT, moveAmount, sprint}, dt
  animate(dt, st = {}) {
    this.time += dt;
    const P = {}, sp = st.speed || 0, run = Math.min(1, Math.max(0, (sp - 3.5) / 3)), walk = Math.min(1, sp / 2.5);
    // gait cycle
    this.phase += dt * (sp > 0.2 && st.grounded !== false ? (4.2 + sp * 0.95) : 0);
    const ph = this.phase, s = Math.sin(ph), c = Math.cos(ph);
    const legAmp = 0.55 * walk + 0.35 * run, armAmp = 0.45 * walk + 0.55 * run;
    P.thighL = [s * legAmp, 0, 0]; P.thighR = [-s * legAmp, 0, 0];
    P.kneeL = [Math.max(0, -c) * (0.5 * walk + 0.7 * run) + 0.05, 0, 0]; P.kneeR = [Math.max(0, c) * (0.5 * walk + 0.7 * run) + 0.05, 0, 0];
    P.footL = [-P.thighL[0] * 0.3, 0, 0]; P.footR = [-P.thighR[0] * 0.3, 0, 0];
    P.shoulderL = [-s * armAmp, 0, -0.1 - 0.05 * run]; P.shoulderR = [s * armAmp, 0, 0.1 + 0.05 * run];
    P.elbowL = [-(0.25 + run * 0.9), 0, 0]; P.elbowR = [-(0.25 + run * 0.9), 0, 0];
    P.spine = [0.06 * walk + 0.16 * run, s * 0.08 * walk, 0]; P.hips = [0, -s * 0.12 * walk, 0];
    P.neck = [-0.05 * run, -s * 0.05 * walk, 0]; P.head = [0, 0, 0];
    let bob = Math.abs(s) * 0.045 * walk + Math.abs(s) * 0.03 * run;
    // idle breathing + look around
    const idle = 1 - walk, br = Math.sin(this.time * 2.1);
    P.spine[0] += br * 0.015 * idle; P.shoulderL[2] -= (0.06 + br * 0.02) * idle; P.shoulderR[2] += (0.06 + br * 0.02) * idle;
    P.head[1] += Math.sin(this.time * 0.5) * 0.18 * idle; P.head[0] += Math.sin(this.time * 0.37) * 0.04 * idle;
    // airborne
    if (st.grounded === false) {
      const up = Math.max(0, Math.min(1, (st.vy || 0) / 6)), down = Math.max(0, Math.min(1, -(st.vy || 0) / 10));
      P.thighL = [-0.8 * up - 0.25 * down, 0, -0.05]; P.thighR = [0.2 * up + 0.1 * down, 0, 0.05];
      P.kneeL = [1.1 * up + 0.4 * down, 0, 0]; P.kneeR = [0.5 * up + 0.3 * down, 0, 0];
      P.shoulderL = [-2.2 * up - 0.6 * down, 0, -0.35 - 0.6 * down - Math.sin(this.time * 14) * 0.06 * down]; P.shoulderR = [-2.2 * up - 0.6 * down, 0, 0.35 + 0.6 * down + Math.sin(this.time * 14) * 0.06 * down];
      P.elbowL = [-0.3, 0, 0]; P.elbowR = [-0.3, 0, 0]; P.spine = [0.05 + 0.1 * down, 0, 0]; P.neck = [-0.1 * down, 0, 0]; bob = 0;
    }
    // landing squash
    const lt = st.landT || 0; let squash = 0;
    if (lt > 0) { squash = (lt / 0.22) * (st.landImpact ?? 0.5); P.kneeL[0] += squash * 0.9; P.kneeR[0] += squash * 0.9; P.thighL[0] -= squash * 0.5; P.thighR[0] -= squash * 0.5; P.spine[0] += squash * 0.3; }
    // wave / cheer overlays
    if (this.wave > 0) { this.wave -= dt; const w = Math.min(1, this.wave * 3, (1.6 - this.wave) * 4); P.shoulderR = [-2.6 * w + P.shoulderR[0] * (1 - w), 0, 0.4 * w + Math.sin(this.time * 12) * 0.35 * w]; P.elbowR = [-0.4 * w, 0, 0]; }
    if (this.cheer > 0) { this.cheer -= dt; const w = Math.min(1, this.cheer * 3, (2 - this.cheer) * 4); const hop = Math.abs(Math.sin(this.time * 9)) * 0.08 * w; bob += hop; for (const side of ["L", "R"]) { const sg = side === "L" ? -1 : 1; P["shoulder" + side] = [-2.8 * w, 0, sg * (0.5 + Math.sin(this.time * 9) * 0.15) * w]; P["elbow" + side] = [-0.2, 0, 0]; } this.setFaceTemp && 0; }
    if (this.sit) { P.thighL = [-1.5, 0, -0.1]; P.thighR = [-1.5, 0, 0.1]; P.kneeL = [1.35, 0, 0]; P.kneeR = [1.35, 0, 0]; P.footL = P.footR = [0.1, 0, 0]; P.spine = [-0.06 + br * 0.012, 0, 0]; P.hips = [0, 0, 0]; if (!(this.wave > 0)) { P.shoulderR = [-1.0, 0, -0.12]; P.elbowR = [-0.5, 0, 0]; } P.shoulderL = [-1.0, 0, 0.12]; P.elbowL = [-0.5, 0, 0]; bob = 0; } // driving
    if (this.carry) { const sw = Math.sin(this.time * 7) * 0.04 * Math.min(1, st.speed || 0); for (const side of ["L", "R"]) { const sg = side === "L" ? -1 : 1; P["shoulder" + side] = [-1.15 + sw * sg, 0, sg * 0.22]; P["elbow" + side] = [-0.55, 0, 0]; } }
    // blink
    this.blinkT -= dt; if (this.blinkT <= 0) { if (!this.blink) { this.blink = true; this.blinkT = 0.12; } else { this.blink = false; this.blinkT = 2 + Math.random() * 3; } this.faceMat.map = faceTex(this.look.face, this.blink); }
    // blend toward the target pose
    const k = 1 - Math.exp(-dt * (st.grounded === false ? 10 : 16));
    for (const name in P) { const j = this[name]; if (!j) continue; const t = P[name]; const cur = this.pose[name] || (this.pose[name] = [0, 0, 0]); for (let i = 0; i < 3; i++) cur[i] += (t[i] - cur[i]) * k; j.rotation.set(cur[0], cur[1], cur[2]); }
    this.bobV = (this.bobV || 0) + (bob - squash * 0.12 - (this.bobV || 0)) * k;
    this.hips.position.y = 0.84 + this.bobV;
    this.body.scale.y = (BODY_STYLES.find((b) => b.id === this.look.body) || BODY_STYLES[0]).height * (1 - squash * 0.06);
  }
}
