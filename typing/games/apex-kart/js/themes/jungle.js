// Emerald Jungle — everything you see around the road on the jungle track.
// The road itself is packed dirt (painted in code below). Around it: a wooden fence with glowing chevron
// signs, thick layered rainforest (palms, big canopy trees, giant ferns, banana plants, flowers, vines),
// an ancient stone arch with an "A" emblem and two fire braziers, friendly stone heads, tall layered cliffs
// with waterfalls, mist and a rainbow, a rope bridge high up, a river gorge the road crosses on a wooden
// bridge, and birds + butterflies that move.
// Speed tricks: every repeated thing (each plant, post, plank, bird) is an InstancedMesh, so thousands of
// copies cost one draw call per group. Plants are split into big map squares so the ones behind the camera
// are skipped. Wind, water, fire and wing flapping are done in shaders (no work for the CPU each frame).
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "../textures.js";
import { TIME, at, mergeGeos } from "../scenery.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const CACHE = {}; // painted textures are kept, so a second visit to the track loads faster

// =====================================================================================================
// PAINTING HELPERS (canvas textures)
// =====================================================================================================
function cnv(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
// smooth random "value noise" that tiles; cx/cy = how many bumps across / down
function vnoise(W, H, cx, cy, seed) {
  const r = rng(seed), g = new Float32Array(cx * cy); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const fy = y / H * cy, y0 = Math.floor(fy); let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
    const r0 = (y0 % cy) * cx, r1 = ((y0 + 1) % cy) * cx;
    for (let x = 0; x < W; x++) {
      const fx = x / W * cx, x0 = Math.floor(fx); let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
      const a = g[r0 + x0 % cx], b = g[r0 + (x0 + 1) % cx], c = g[r1 + x0 % cx], d = g[r1 + (x0 + 1) % cx];
      out[y * W + x] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
    }
  }
  return out;
}
function fbm(W, H, seed, oct = [[4, 0.5], [8, 0.25], [16, 0.15], [32, 0.1]], ax = 1) {
  const out = new Float32Array(W * H);
  oct.forEach(([c, w], i) => { const n = vnoise(W, H, Math.max(1, Math.round(c * ax)), c, seed + i * 71); for (let k = 0; k < out.length; k++) out[k] += n[k] * w; });
  return out;
}
function texOf(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = o.aniso ?? 8; t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.needsUpdate = true; return t;
}
// bump map -> normal map (so light catches the little bumps)
function normalOf(h, W, H, strength = 2, clampEdges = false) {
  const c = cnv(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H);
  const get = (x, y) => clampEdges ? h[clamp(y, 0, H - 1) * W + clamp(x, 0, W - 1)] : h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let nx = (get(x - 1, y) - get(x + 1, y)) * strength, ny = (get(x, y - 1) - get(x, y + 1)) * strength; const L = Math.hypot(nx, ny, 1);
    const i = (y * W + x) * 4; img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return texOf(c, { data: true, clamp: clampEdges });
}
function writeRGB(W, H, R, G, B) { const c = cnv(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H); for (let k = 0; k < W * H; k++) { img.data[k * 4] = clamp(R[k], 0, 255); img.data[k * 4 + 1] = clamp(G[k], 0, 255); img.data[k * 4 + 2] = clamp(B[k], 0, 255); img.data[k * 4 + 3] = 255; } ctx.putImageData(img, 0, 0); return c; }

// ---------------------------------------------------------------- packed-dirt road
// u (canvas x) = across the road, v (canvas y) = along it. Warm brown, two darker tire ruts, streaks
// along the driving direction, pebbles and a few bigger stones, dusty lighter edges.
function dirtTextures(q = 1) {
  const key = "dirt" + (q >= 1 ? 1 : 0); if (CACHE[key]) return CACHE[key];
  const S = q >= 1 ? 1024 : 512, k = S / 1024, r = rng(41);
  const n = fbm(S, S, 11), streak = fbm(S, S, 23, [[8, 0.5], [16, 0.3], [32, 0.2]], 10), fine = vnoise(S, S, 256, 256, 5), blot = fbm(S, S, 3, [[3, 0.6], [6, 0.4]]);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S;
    const rut = Math.exp(-(((u - 0.3) / 0.055) ** 2)) + Math.exp(-(((u - 0.7) / 0.055) ** 2));
    const edge = clamp((0.09 - u) / 0.09, 0, 1) + clamp((u - 0.91) / 0.09, 0, 1);
    const t = clamp(n[i] * 1.3 - 0.15, 0, 1), st = streak[i];
    let rr = lerp(122, 184, t), gg = lerp(78, 124, t), bb = lerp(44, 72, t);
    const m = (0.86 + st * 0.26) * (1 - rut * 0.2) * (blot[i] < 0.32 ? 0.88 : 1) + (r() - 0.5) * 0.08 + (fine[i] - 0.5) * 0.1;
    rr *= m; gg *= m; bb *= m;
    // fine tire striations inside the ruts
    const stri = rut * (0.5 + 0.5 * Math.sin(x * 1.7 * (1 / k) + st * 8)) * 0.07; rr *= 1 - stri; gg *= 1 - stri; bb *= 1 - stri;
    // dusty, lighter edges
    rr = lerp(rr, 168, edge * 0.45); gg = lerp(gg, 132, edge * 0.45); bb = lerp(bb, 92, edge * 0.45);
    R[i] = rr; G[i] = gg; B[i] = bb;
    Hh[i] = n[i] * 0.5 + st * 0.25 - rut * 0.35 + fine[i] * 0.12;
  }
  // pebbles (fewer in the ruts where tires sweep them away)
  const stamp = (cx, cy, rad, lum, warm) => {
    const R0 = Math.ceil(rad + 1);
    for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) {
      const d = Math.hypot(dx, dy * 1.15) / rad; if (d > 1) continue;
      const x = (cx + dx + S) % S, y = (cy + dy + S) % S, i = y * S + x;
      const shade = 1 + (-dx - dy) / rad * 0.25; const a = d > 0.8 ? (1 - d) / 0.2 : 1;
      R[i] = lerp(R[i], lum * (1 + warm) * shade, a); G[i] = lerp(G[i], lum * shade, a); B[i] = lerp(B[i], lum * (1 - warm) * shade * 0.95, a);
      Hh[i] += (1 - d * d) * 0.55 * Math.min(1, rad / 3);
    }
    // little shadow on the lower right
    for (let dy = 0; dy <= R0 + 1; dy++) for (let dx = 0; dx <= R0 + 1; dx++) { const d = Math.hypot(dx - rad * 0.4, dy - rad * 0.4) / rad; if (d > 1 || Math.hypot(dx, dy) < rad) continue; const i = ((cy + dy + S) % S) * S + (cx + dx + S) % S; R[i] *= 0.82; G[i] *= 0.82; B[i] *= 0.82; }
  };
  const count = Math.round(2600 * k * k); // fewer pebbles so the road reads as packed dirt
  for (let p = 0; p < count; p++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), u = x / S;
    const rut = Math.exp(-(((u - 0.3) / 0.06) ** 2)) + Math.exp(-(((u - 0.7) / 0.06) ** 2)); if (r() < rut * 0.8) continue;
    const big = r() < 0.03; stamp(x, y, (big ? 4 + r() * 3 : 1 + r() * 1.8) * k * (S >= 1024 ? 1 : 1.6), 95 + r() * 70, (r() - 0.1) * 0.2);
  }
  const map = texOf(writeRGB(S, S, R, G, B), { aniso: 16 });
  const normalMap = normalOf(Hh, S, S, 3.5);
  return (CACHE[key] = { map, normalMap });
}

// wooden deck planks for the bridge (planks lie across the road; texture = 4 m x 4 m)
function plankTexture() {
  if (CACHE.plank) return CACHE.plank;
  const S = 512, r = rng(17), c = cnv(S), ctx = c.getContext("2d");
  const grain = fbm(S, S, 5, [[6, 0.5], [12, 0.3], [24, 0.2]], 0.08); // long grain along x
  const img = ctx.createImageData(S, S), rows = 12, rh = S / rows, tones = [];
  for (let j = 0; j < rows; j++) tones.push([lerp(128, 176, r()), r() < 0.25 ? 0.85 : 1, Math.floor(r() * S)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const j = Math.floor(y / rh), ly = y - j * rh, [base, grey, joint] = tones[j];
    const g = grain[y * S + x], ring = 0.5 + 0.5 * Math.sin((g * 40 + ly * 0.25));
    let v = base * (0.82 + ring * 0.12 + (g - 0.5) * 0.3);
    if (ly < 2 || ly > rh - 2) v *= 0.35; // gap between planks
    if (Math.abs(x - joint) < 2) v *= 0.4; // end joint
    const nail = (Math.hypot(x - ((joint + 10) % S), ly - rh * 0.3) < 2.4 || Math.hypot(x - ((joint + 10) % S), ly - rh * 0.7) < 2.4); if (nail) v *= 0.45;
    const i = (y * S + x) * 4; img.data[i] = v; img.data[i + 1] = v * 0.68 * grey + v * (1 - grey) * 0.75; img.data[i + 2] = v * 0.42 * grey + v * (1 - grey) * 0.6; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return (CACHE.plank = texOf(c));
}

// general wood (fence, bridge beams)
function woodTexture() {
  if (CACHE.wood) return CACHE.wood;
  const S = 256, grain = fbm(S, S, 8, [[4, 0.5], [8, 0.3], [16, 0.2]], 6), r = rng(3);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const g = grain[k], l = 0.75 + 0.35 * Math.sin(g * 30) * 0.5 + (r() - 0.5) * 0.08; R[k] = 150 * l; G[k] = 98 * l; B[k] = 56 * l; Hh[k] = Math.sin(g * 30) * 0.3; }
  const map = texOf(writeRGB(S, S, R, G, B)), normalMap = normalOf(Hh, S, S, 2);
  return (CACHE.wood = { map, normalMap });
}

// ancient stone (arch, braziers, heads): beige-grey with cracks, lichen and moss
function stoneTexture() {
  if (CACHE.stone) return CACHE.stone;
  const S = 512, n = fbm(S, S, 31), fine = vnoise(S, S, 128, 128, 9), moss = fbm(S, S, 44, [[3, 0.5], [6, 0.3], [12, 0.2]]), r = rng(8);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, l = 0.78 + (n[k] - 0.5) * 0.5 + (fine[k] - 0.5) * 0.18 + (r() - 0.5) * 0.06;
    let rr = 178 * l, gg = 166 * l, bb = 140 * l;
    const top = 1 - y / S; // canvas top = top of a block face
    const mz = clamp((moss[k] - 0.55 + top * 0.18) * 4, 0, 1);
    rr = lerp(rr, 74, mz * 0.8); gg = lerp(gg, 122, mz * 0.8); bb = lerp(bb, 46, mz * 0.8);
    if (fine[k] > 0.8) { rr = lerp(rr, 190, 0.3); gg = lerp(gg, 190, 0.3); bb = lerp(bb, 120, 0.3); } // lichen speckles
    R[k] = rr; G[k] = gg; B[k] = bb; Hh[k] = n[k] * 0.6 + fine[k] * 0.3 + mz * 0.2;
  }
  // cracks
  for (let p = 0; p < 26; p++) {
    let x = r() * S, y = r() * S; const len = 10 + r() * 30;
    for (let s = 0; s < len; s++) { x += (r() - 0.5) * 4; y += 1.5 + r(); const xi = ((Math.floor(x) % S) + S) % S, yi = ((Math.floor(y) % S) + S) % S, k = yi * S + xi; R[k] *= 0.45; G[k] *= 0.45; B[k] *= 0.45; Hh[k] -= 0.8; const k2 = yi * S + (xi + 1) % S; R[k2] *= 0.7; G[k2] *= 0.7; B[k2] *= 0.7; }
  }
  const map = texOf(writeRGB(S, S, R, G, B)), normalMap = normalOf(Hh, S, S, 3);
  return (CACHE.stone = { map, normalMap });
}

// cliff rock: layered bands (strata) with vertical cracks
function rockTexture() {
  if (CACHE.rock) return CACHE.rock;
  const S = 512, n = fbm(S, S, 61), crack = fbm(S, S, 62, [[16, 0.6], [32, 0.4]], 0.25), fine = vnoise(S, S, 128, 128, 4), r = rng(5);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x;
    const band = 0.5 + 0.5 * Math.sin(y / S * Math.PI * 2 * 6 + n[k] * 5);
    const cr = crack[k] < 0.3 ? (0.3 - crack[k]) * 2.6 : 0;
    const l = (0.72 + band * 0.22 + (n[k] - 0.5) * 0.35 + (fine[k] - 0.5) * 0.12 + (r() - 0.5) * 0.05) * (1 - cr * 0.6);
    R[k] = 172 * l; G[k] = 156 * l; B[k] = 132 * l;
    Hh[k] = band * 0.5 + n[k] * 0.4 - cr * 0.8 + fine[k] * 0.2;
  }
  const map = texOf(writeRGB(S, S, R, G, B)), normalMap = normalOf(Hh, S, S, 3.5);
  return (CACHE.rock = { map, normalMap });
}

// palm trunk rings + general tree bark
function barkTextures() {
  if (CACHE.bark) return CACHE.bark;
  const S = 256, r = rng(19);
  // palm: overlapping crescent rings
  const c = cnv(S), x = c.getContext("2d");
  x.fillStyle = "#6e5a44"; x.fillRect(0, 0, S, S);
  for (let row = 0; row < 9; row++) for (let i = -1; i < 9; i++) {
    const cx = i * 32 + (row % 2) * 16, cy = row * 32 - 6;
    const g = x.createLinearGradient(0, cy, 0, cy + 34); g.addColorStop(0, "#9a8366"); g.addColorStop(0.7, "#7a6248"); g.addColorStop(1, "#3e3024");
    x.fillStyle = g; x.beginPath(); x.ellipse(cx + 16, cy + 18, 19, 16, 0, 0, Math.PI); x.fill();
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "40,30,20" : "200,190,160"},${r() * 0.15})`; x.fillRect(r() * S, r() * S, 2, 2); }
  const palm = texOf(c);
  // tree bark: vertical furrows, a little moss
  const fur = fbm(S, S, 27, [[12, 0.6], [24, 0.4]], 0.15), moss = fbm(S, S, 28, [[4, 1]]);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const f = fur[k], l = 0.55 + f * 0.6; const m = clamp((moss[k] - 0.6) * 4, 0, 1); R[k] = lerp(122 * l, 70, m); G[k] = lerp(108 * l, 110, m); B[k] = lerp(90 * l, 50, m); Hh[k] = f; }
  const tree = texOf(writeRGB(S, S, R, G, B)), treeN = normalOf(Hh, S, S, 4);
  return (CACHE.bark = { palm, tree, treeN });
}

// dense leaves texture for the round canopy blobs
function canopyTexture() {
  if (CACHE.canopy) return CACHE.canopy;
  const S = 512, c = cnv(S), x = c.getContext("2d"), r = rng(77);
  x.fillStyle = "#23561c"; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) {
    const px = r() * S, py = r() * S, a = r() * Math.PI * 2, l = 10 + r() * 12, w = 4 + r() * 5;
    const h = 88 + r() * 34, sat = 50 + r() * 25, lit = 20 + r() * 26;
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      if (px + ox < -30 || px + ox > S + 30 || py + oy < -30 || py + oy > S + 30) continue;
      x.save(); x.translate(px + ox, py + oy); x.rotate(a);
      const g = x.createLinearGradient(0, -w, 0, w); g.addColorStop(0, `hsl(${h},${sat}%,${lit + 14}%)`); g.addColorStop(1, `hsl(${h},${sat}%,${lit - 6}%)`);
      x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, l, w, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = `hsla(${h},40%,${lit + 22}%,.5)`; x.lineWidth = 1; x.beginPath(); x.moveTo(-l, 0); x.lineTo(l, 0); x.stroke();
      x.restore();
    }
  }
  const data = x.getImageData(0, 0, S, S).data, Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) Hh[k] = (data[k * 4] * 0.3 + data[k * 4 + 1] * 0.6 + data[k * 4 + 2] * 0.1) / 255;
  return (CACHE.canopy = { map: texOf(c), normalMap: normalOf(Hh, S, S, 5) });
}

// ---------------------------------------------------------------- foliage atlas (all leaves, flowers, vines)
// One 1024x1024 picture with transparent background holding every leaf shape. R(...) gives each shape's
// rectangle in texture coordinates (v0 = bottom of the picture = leaf base).
const AT = 1024;
const R = (x, y, w, h) => ({ u0: x / AT, u1: (x + w) / AT, v0: 1 - (y + h) / AT, v1: 1 - y / AT });
const REG = {
  palm: R(0, 0, 256, 1024), fern: R(256, 0, 256, 1024), banana: R(512, 0, 256, 512), heart: R(768, 0, 256, 512),
  vine: R(512, 512, 128, 512), vine2: R(640, 512, 128, 512), grass: R(768, 512, 256, 256),
  hibiscus: R(768, 768, 128, 128), orchid: R(896, 768, 128, 128), cluster: R(768, 896, 128, 128), fly: R(896, 896, 128, 128),
};
function foliageAtlas() {
  if (CACHE.atlas) return CACHE.atlas;
  const c = cnv(AT), x = c.getContext("2d"), r = rng(123);
  const clip = (px, py, w, h, fn) => { x.save(); x.beginPath(); x.rect(px + 2, py + 2, w - 4, h - 4); x.clip(); x.translate(px, py); fn(w, h); x.restore(); };
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  // palm frond: a central rib with long narrow leaflets angled toward the tip
  clip(0, 0, 256, 1024, (w, h) => {
    const rib = (t) => [w / 2 + Math.sin(t * 2.2) * 6, h - 10 - t * (h - 30)];
    for (let i = 0; i < 110; i++) {
      const t = 0.03 + i / 110 * 0.95, [bx, by] = rib(t), len = 112 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.7) * (0.85 + r() * 0.2);
      for (const s of [-1, 1]) {
        const ang = (0.55 + t * 0.35 + (r() - 0.5) * 0.12), ex = bx + s * Math.cos(ang) * len, ey = by - Math.sin(ang) * len * 0.75;
        const hu = 92 + r() * 22, li = 30 + r() * 14 + t * 6;
        const g = x.createLinearGradient(bx, by, ex, ey); g.addColorStop(0, hsl(hu, 62, li - 8)); g.addColorStop(0.7, hsl(hu, 66, li + 6)); g.addColorStop(1, hsl(hu - 20 * (r() < 0.2), 60, li + 14));
        x.fillStyle = g; x.beginPath(); x.moveTo(bx, by - 4); x.quadraticCurveTo(bx + s * len * 0.5, by - len * 0.5 - 6, ex, ey); x.quadraticCurveTo(bx + s * len * 0.45, by - len * 0.32 + 4, bx, by + 5); x.fill();
        x.strokeStyle = hsl(hu, 50, li + 18, 0.45); x.lineWidth = 1; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * len * 0.48, by - len * 0.42, ex, ey); x.stroke();
      }
    }
    x.strokeStyle = "#a8b850"; x.lineCap = "round"; x.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const [px, py] = rib(t); x.lineWidth = 7 - t * 5; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  });
  // fern frond: many small lobed leaflets
  clip(256, 0, 256, 1024, (w, h) => {
    const rib = (t) => [w / 2 + Math.sin(t * 3) * 5, h - 10 - t * (h - 24)];
    for (let i = 0; i < 70; i++) {
      const t = 0.04 + i / 70 * 0.94, [bx, by] = rib(t), len = 104 * Math.pow(Math.sin(Math.PI * (0.1 + t * 0.88)), 0.8);
      for (const s of [-1, 1]) {
        const hu = 96 + r() * 18, li = 38 + r() * 12;
        for (let k = 0; k < 9; k++) {
          const f = k / 9, px = bx + s * f * len, py = by - f * len * 0.45, rad = (1 - f * 0.75) * 9;
          x.fillStyle = hsl(hu, 62, li + f * 10 - 4); x.beginPath(); x.ellipse(px, py, rad * 0.9, rad * 1.3, s * 0.5, 0, Math.PI * 2); x.fill();
        }
        x.strokeStyle = hsl(hu, 55, li + 20, 0.6); x.lineWidth = 1.4; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + s * len, by - len * 0.45); x.stroke();
      }
    }
    x.strokeStyle = "#7a9a38"; x.lineWidth = 4; x.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const [px, py] = rib(t); t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  });
  // banana leaf: big long leaf with a pale midrib, side veins and a few tears
  clip(512, 0, 256, 512, (w, h) => {
    const hw = (t) => 112 * Math.pow(Math.sin(Math.PI * clamp(t, 0, 1)), 0.55);
    x.beginPath(); for (let t = 0; t <= 1.001; t += 0.02) { const y = h - 8 - t * (h - 16); t ? x.lineTo(w / 2 - hw(t), y) : x.moveTo(w / 2, y); } for (let t = 1; t >= 0; t -= 0.02) x.lineTo(w / 2 + hw(t), h - 8 - t * (h - 16)); x.closePath();
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#2f7a24"); g.addColorStop(0.45, "#5cae3a"); g.addColorStop(0.55, "#62b640"); g.addColorStop(1, "#2c7022");
    x.fillStyle = g; x.fill(); x.strokeStyle = "#245a1a"; x.lineWidth = 3; x.stroke();
    x.strokeStyle = "rgba(190,230,140,.35)"; x.lineWidth = 1.2; for (let y = 20; y < h - 10; y += 7) { const t = 1 - (y - 8) / (h - 16), hwid = hw(t); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * hwid * 0.6, y - 12, w / 2 + s * hwid, y - 26); x.stroke(); } }
    x.globalCompositeOperation = "destination-out"; x.lineWidth = 3;
    for (let k = 0; k < 9; k++) { const y = 60 + r() * (h - 120), s = r() < 0.5 ? -1 : 1, t = 1 - (y - 8) / (h - 16), hwid = hw(t); x.beginPath(); x.moveTo(w / 2 + s * hwid * 1.05, y - 26); x.lineTo(w / 2 + s * hwid * (0.25 + r() * 0.3), y - 6); x.stroke(); }
    x.globalCompositeOperation = "source-over";
    x.fillStyle = "#c8dc8a"; x.beginPath(); x.moveTo(w / 2 - 5, h); x.lineTo(w / 2 - 1.5, 10); x.lineTo(w / 2 + 1.5, 10); x.lineTo(w / 2 + 5, h); x.fill();
  });
  // heart-shaped "elephant ear" leaf, glossy dark green
  clip(768, 0, 256, 512, (w, h) => {
    const cx = w / 2; x.beginPath(); x.moveTo(cx, h - 30);
    x.bezierCurveTo(cx - 150, h - 80, cx - 120, 120, cx, 12); x.bezierCurveTo(cx + 120, 120, cx + 150, h - 80, cx, h - 30); x.closePath();
    const g = x.createRadialGradient(cx, h * 0.55, 10, cx, h * 0.5, 240); g.addColorStop(0, "#58a83a"); g.addColorStop(1, "#1f5a1c");
    x.fillStyle = g; x.fill(); x.strokeStyle = "#173f14"; x.lineWidth = 3; x.stroke();
    x.strokeStyle = "rgba(200,240,150,.45)"; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx, h - 30); x.lineTo(cx, 20); x.stroke();
    x.lineWidth = 1.4; for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const y = h - 60 - k * 52; x.beginPath(); x.moveTo(cx, y); x.quadraticCurveTo(cx + s * 50, y - 20, cx + s * (95 - k * 9), y - 60); x.stroke(); }
    x.fillStyle = "#7a9a3a"; x.fillRect(cx - 3, h - 34, 6, 34); // stalk stub
  });
  // two hanging vines (one plain, one with little flowers)
  for (const [px, flowers] of [[512, false], [640, true]]) clip(px, 512, 128, 512, (w, h) => {
    x.strokeStyle = "#4a6a24"; x.lineWidth = 4; x.beginPath(); for (let y = 0; y <= h; y += 6) { const xx = w / 2 + Math.sin(y * 0.035 + px) * 14; y ? x.lineTo(xx, y) : x.moveTo(xx, y); } x.stroke();
    for (let y = 8; y < h - 6; y += 13) {
      const xx = w / 2 + Math.sin(y * 0.035 + px) * 14, s = (y / 13) % 2 < 1 ? -1 : 1, sz = 10 + r() * 9, lx = xx + s * (sz + 2), ly = y + 4;
      x.fillStyle = hsl(95 + r() * 25, 58, 30 + r() * 16); x.beginPath(); x.ellipse(lx, ly, sz, sz * 0.65, s * 0.6, 0, Math.PI * 2); x.fill();
      if (flowers && r() < 0.3) { x.fillStyle = r() < 0.5 ? "#ff5a8a" : "#ffd23a"; x.beginPath(); x.arc(xx - s * 9, y, 5, 0, Math.PI * 2); x.fill(); }
    }
  });
  // grass tuft
  clip(768, 512, 256, 256, (w, h) => {
    for (let i = 0; i < 70; i++) {
      const bx = w / 2 + (r() - 0.5) * 60, tx = w / 2 + (r() - 0.5) * 230, ty = 10 + r() * 120, hu = 80 + r() * 30, li = 28 + r() * 22;
      const g = x.createLinearGradient(0, h, 0, ty); g.addColorStop(0, hsl(hu, 60, li - 10)); g.addColorStop(1, hsl(hu - 15, 65, li + 18));
      x.fillStyle = g; x.beginPath(); x.moveTo(bx - 4, h); x.quadraticCurveTo(bx + (tx - bx) * 0.3, h - (h - ty) * 0.6, tx, ty); x.quadraticCurveTo(bx + (tx - bx) * 0.35, h - (h - ty) * 0.55, bx + 4, h); x.fill();
    }
  });
  // red hibiscus
  clip(768, 768, 128, 128, (w, h) => {
    x.translate(w / 2, h / 2);
    for (let k = 0; k < 5; k++) { x.save(); x.rotate(k / 5 * Math.PI * 2); const g = x.createRadialGradient(0, -12, 2, 0, -26, 40); g.addColorStop(0, "#7a0010"); g.addColorStop(0.35, "#e0142a"); g.addColorStop(1, "#ff5a5a"); x.fillStyle = g; x.beginPath(); x.ellipse(0, -28, 25, 32, 0, 0, Math.PI * 2); x.fill(); x.strokeStyle = "rgba(120,0,20,.4)"; x.lineWidth = 1; for (let v = -2; v <= 2; v++) { x.beginPath(); x.moveTo(0, -6); x.lineTo(v * 9, -54); x.stroke(); } x.restore(); }
    x.strokeStyle = "#ffd23a"; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(18, -26); x.stroke(); x.fillStyle = "#ffe066"; for (let k = 0; k < 6; k++) { x.beginPath(); x.arc(14 + (k % 3) * 3, -22 - k * 2, 2.6, 0, 7); x.fill(); }
  });
  // pink orchid-like flower
  clip(896, 768, 128, 128, (w, h) => {
    x.translate(w / 2, h / 2);
    for (let k = 0; k < 5; k++) { x.save(); x.rotate(k / 5 * Math.PI * 2 + 0.3); const g = x.createLinearGradient(0, 0, 0, -50); g.addColorStop(0, "#fff0f6"); g.addColorStop(1, "#ff4aa0"); x.fillStyle = g; x.beginPath(); x.ellipse(0, -26, 17, 28, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
    x.fillStyle = "#ffd23a"; x.beginPath(); x.arc(0, 0, 9, 0, 7); x.fill(); x.fillStyle = "#c01870"; x.beginPath(); x.arc(0, 0, 4, 0, 7); x.fill();
  });
  // leaf cluster (for canopy edges)
  clip(768, 896, 128, 128, (w, h) => {
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 46, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d; x.save(); x.translate(px, py); x.rotate(a + 1.2); x.fillStyle = hsl(90 + r() * 30, 55 + r() * 15, 22 + r() * 24); x.beginPath(); x.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
  });
  // butterfly (pale wings, tinted per butterfly)
  clip(896, 896, 128, 128, (w, h) => {
    x.translate(w / 2, h / 2);
    for (const s of [-1, 1]) {
      x.fillStyle = "#1a1410"; x.beginPath(); x.ellipse(s * 26, -14, 28, 24, s * 0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(s * 20, 20, 18, 16, -s * 0.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#f4f4f0"; x.beginPath(); x.ellipse(s * 25, -14, 23, 19, s * 0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(s * 19, 19, 13, 11, -s * 0.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#1a1410"; x.beginPath(); x.arc(s * 34, -22, 4, 0, 7); x.fill();
    }
    x.fillStyle = "#1a1410"; x.fillRect(-2.5, -26, 5, 50);
  });
  const t = texOf(c, { clamp: true, aniso: 4 });
  return (CACHE.atlas = t);
}

// glowing chevron board (arrow points to +u = "right" in the picture, or left when flip)
function chevronTextures(flip) {
  const key = "chev" + flip; if (CACHE[key]) return CACHE[key];
  const W = 256, H = 128, c = cnv(W, H), x = c.getContext("2d"), e = cnv(W, H), ex = e.getContext("2d");
  x.fillStyle = "#3a2614"; x.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 32) { x.fillStyle = y % 64 ? "#4a321c" : "#563a20"; x.fillRect(0, y + 1, W, 30); }
  x.strokeStyle = "#20140a"; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
  ex.fillStyle = "#000"; ex.fillRect(0, 0, W, H);
  for (const ctx of [x, ex]) {
    ctx.save(); if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    for (let k = 0; k < 3; k++) {
      const ox = 40 + k * 62; ctx.beginPath(); ctx.moveTo(ox, 20); ctx.lineTo(ox + 34, 20); ctx.lineTo(ox + 72, 64); ctx.lineTo(ox + 34, 108); ctx.lineTo(ox, 108); ctx.lineTo(ox + 38, 64); ctx.closePath();
      if (ctx === x) { ctx.fillStyle = "#ffc81e"; ctx.fill(); ctx.strokeStyle = "#ff8a00"; ctx.lineWidth = 4; ctx.stroke(); } else { ctx.fillStyle = "#fff"; ctx.fill(); }
    }
    ctx.restore();
  }
  return (CACHE[key] = { map: texOf(c, { clamp: true }), emissive: texOf(e, { clamp: true }) });
}

// carved "A" emblem tablet for the arch (stone colour + bump map from a height drawing)
function emblemTextures() {
  if (CACHE.emblem) return CACHE.emblem;
  const S = 512, col = cnv(S), x = col.getContext("2d"), hc = cnv(S), hx = hc.getContext("2d"), r = rng(12);
  const st = stoneTexture().map.image; x.drawImage(st, 0, 0, S, S);
  hx.fillStyle = "#808080"; hx.fillRect(0, 0, S, S);
  const A = (ctx) => { ctx.beginPath(); ctx.moveTo(228, 112); ctx.lineTo(284, 112); ctx.lineTo(372, 392); ctx.lineTo(318, 392); ctx.lineTo(300, 330); ctx.lineTo(212, 330); ctx.lineTo(194, 392); ctx.lineTo(140, 392); ctx.closePath(); ctx.moveTo(256, 178); ctx.lineTo(226, 284); ctx.lineTo(286, 284); ctx.closePath(); };
  const ring = (ctx, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(256, 262, 214, 0, Math.PI * 2); ctx.stroke(); };
  // height: frame border raised, ring groove, raised A, little leaf and sun rays
  hx.filter = "blur(3px)";
  hx.fillStyle = "#c8c8c8"; hx.fillRect(0, 0, S, 26); hx.fillRect(0, S - 26, S, 26); hx.fillRect(0, 0, 26, S); hx.fillRect(S - 26, 0, 26, S);
  hx.strokeStyle = "#202020"; ring(hx, 18); hx.strokeStyle = "#c0c0c0"; hx.lineWidth = 8; hx.beginPath(); hx.arc(256, 262, 190, 0, Math.PI * 2); hx.stroke();
  hx.fillStyle = "#f0f0f0"; A(hx); hx.fill("evenodd");
  for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; hx.save(); hx.translate(256 + Math.cos(a) * 236, 262 + Math.sin(a) * 236); hx.rotate(a + Math.PI / 2); hx.fillStyle = "#d8d8d8"; hx.beginPath(); hx.moveTo(-9, 6); hx.lineTo(0, -10); hx.lineTo(9, 6); hx.fill(); hx.restore(); }
  hx.fillStyle = "#e8e8e8"; hx.beginPath(); hx.ellipse(256, 74, 14, 26, 0, 0, Math.PI * 2); hx.fill();
  hx.filter = "none";
  // colour: darker grooves, lighter raised parts, moss in the ring groove
  x.fillStyle = "rgba(40,32,24,.55)"; x.strokeStyle = "rgba(40,32,24,.6)"; ring(x, 18);
  x.fillStyle = "rgba(255,246,220,.28)"; A(x); x.fill("evenodd"); x.strokeStyle = "rgba(60,46,30,.7)"; x.lineWidth = 4; A(x); x.stroke();
  x.strokeStyle = "rgba(70,120,40,.55)"; x.lineWidth = 7; x.beginPath(); x.arc(256, 262, 214, 0.2, 1.6); x.stroke(); x.beginPath(); x.arc(256, 262, 214, 3.6, 4.4); x.stroke();
  x.fillStyle = "rgba(60,120,40,.7)"; x.beginPath(); x.ellipse(256, 74, 14, 26, 0, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(60,110,40,${r() * 0.3})`; x.beginPath(); x.arc(r() * S, S - Math.pow(r(), 2) * 120, 2 + r() * 6, 0, 7); x.fill(); }
  const d = hx.getImageData(0, 0, S, S).data, Hh = new Float32Array(S * S); for (let k = 0; k < S * S; k++) Hh[k] = d[k * 4] / 255;
  return (CACHE.emblem = { map: texOf(col, { clamp: true }), normalMap: normalOf(Hh, S, S, 6, true) });
}

// painted wooden sign with big letters
function woodSign(lines, W = 1024, H = 256) {
  const c = cnv(W, H), x = c.getContext("2d"), r = rng(W + H);
  for (let y = 0; y < H; y += H / 4) { x.fillStyle = `hsl(28,${45 + r() * 10}%,${26 + r() * 8}%)`; x.fillRect(0, y, W, H / 4); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, y, W, 3); }
  for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * W, r() * H, 30 + r() * 80, 1.5); }
  x.strokeStyle = "#1e1208"; x.lineWidth = 14; x.strokeRect(7, 7, W - 14, H - 14);
  x.textAlign = "center"; x.textBaseline = "middle";
  lines.forEach((ln, i) => {
    let size = ln.size; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`;
    const wd = x.measureText(ln.t).width; if (wd > W * 0.86) { size = Math.floor(size * W * 0.86 / wd); x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; } // shrink long names so they fit
    const y = H * (lines.length > 1 ? (i + 0.62) / (lines.length + 0.25) : 0.54);
    x.lineWidth = size * 0.16; x.strokeStyle = "#0c2a0c"; x.strokeText(ln.t, W / 2, y); x.fillStyle = ln.color || "#ffd23a"; x.fillText(ln.t, W / 2, y);
  });
  return texOf(c, { clamp: true });
}

// =====================================================================================================
// SHADER MATERIALS
// =====================================================================================================
const NOISE_GLSL = `
float jh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float jn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(jh(i), jh(i+vec2(1,0)), f.x), mix(jh(i+vec2(0,1)), jh(i+vec2(1,1)), f.x), f.y); }
float jf(vec2 p){ return jn(p) * 0.55 + jn(p * 2.1 + 3.1) * 0.3 + jn(p * 4.3 + 7.7) * 0.15; }`;
const OUT_GLSL = "#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n";

// leaves that sway in the wind; `pivot` = the point that stays still (e.g. the top of a palm trunk)
function foliageMat(map, pivot = [0, 0, 0], amt = 0.03, o = {}) {
  const m = new (o.lambert ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial)({ map, alphaTest: 0.42, side: THREE.DoubleSide, ...(o.lambert ? {} : { roughness: 0.72, metalness: 0 }), ...(o.extra || {}) });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME; sh.uniforms.pivot = { value: new V3(...pivot) }; sh.uniforms.amt = { value: amt };
    sh.vertexShader = "uniform float time; uniform vec3 pivot; uniform float amt;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;
      #else
        float ph = 0.0;
      #endif
      float sw = length(position - pivot) * amt;
      transformed.x += sin(time * 1.4 + ph) * sw; transformed.z += cos(time * 1.1 + ph * 1.3) * sw * 0.6; transformed.y += sin(time * 2.3 + ph * 2.0) * sw * 0.35;`);
  };
  m.customProgramCacheKey = () => "jungleFoliage" + (o.lambert ? "L" : "S");
  return m;
}

// road + verge: switch to wooden planks on the bridge and the jump ramp
function plankSwap(mat, plank, ranges, across, along) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.plankMap = { value: plank }; sh.uniforms.bR = { value: new THREE.Vector4(...ranges) }; sh.uniforms.uvM = { value: new THREE.Vector2(across, along) };
    sh.fragmentShader = "uniform sampler2D plankMap; uniform vec4 bR; uniform vec2 uvM;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      float sAl = vMapUv.y * uvM.y;
      float onB = step(bR.x, sAl) * step(sAl, bR.y) + step(bR.z, sAl) * step(sAl, bR.w);
      if (onB > 0.5) { vec4 pk = texture2D(plankMap, vec2(vMapUv.x * uvM.x / 4.0, sAl / 4.0)); diffuseColor.rgb = pk.rgb * 0.95; }`);
  };
  mat.customProgramCacheKey = () => "junglePlank";
}

// camera-facing sprites drawn in one call (flames, mist). Each instance: position + size (scale x/y).
function billboardMat(frag, o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 }, tint: { value: new THREE.Color(o.tint ?? 0xffffff) } }]),
    vertexShader: `uniform float time; varying vec2 vUv; varying float vSeed;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
        vSeed = fract(instanceMatrix[3].x * 0.1371 + instanceMatrix[3].z * 0.3117 + instanceMatrix[3].y * 0.071);
        ${o.rise ? "c.y += fract(time * 0.05 + vSeed) * " + o.rise.toFixed(2) + " * sy;" : ""}
        vec4 mvPosition = c + vec4(position.x * sx, position.y * sy, 0.0, 0.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; uniform vec3 tint; varying vec2 vUv; varying float vSeed;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){ ${frag} }`,
    transparent: true, depthWrite: false, fog: o.fog !== false, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  m.uniforms.time = TIME;
  return m;
}
const FLAME_FRAG = `
  vec2 uv = vUv; float t = time * 2.6 + vSeed * 20.0;
  float n = jf(vec2(uv.x * 3.0 + vSeed * 7.0, uv.y * 2.4 - t));
  float w = (1.0 - uv.y) * 0.42 + 0.04;
  float dx = abs(uv.x - 0.5 + (n - 0.5) * 0.35 * uv.y);
  float body = smoothstep(w, w * 0.2, dx) * smoothstep(1.0, 0.35, uv.y + (n - 0.5) * 0.5) * smoothstep(0.0, 0.1, uv.y);
  vec3 col = mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.72, 0.18), smoothstep(0.15, 0.7, body));
  col = mix(col, vec3(1.0, 0.96, 0.75), smoothstep(0.75, 1.0, body) * (1.0 - uv.y));
  gl_FragColor = vec4(col * body * 3.2, body);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`;
const MIST_FRAG = `
  vec2 p = vUv - 0.5; float d = length(p) * 2.0;
  float n = jf(vUv * 3.0 + vec2(time * 0.08, -time * 0.12) + vSeed * 9.0);
  float a = smoothstep(1.0, 0.1, d) * (0.45 + 0.55 * n) * 0.42 * (1.0 - fract(time * 0.05 + vSeed) * 0.7);
  gl_FragColor = vec4(tint, a);
  ${OUT_GLSL}`;

// moving water for waterfalls: streaks scroll downward (along v), foam where each drop lands
function waterfallMat() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 } }]),
    vertexShader: `attribute vec2 flow; varying vec2 vUv; varying vec2 vFlow;
      #include <fog_pars_vertex>
      void main(){ vUv = uv; vFlow = flow; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; varying vec2 vUv; varying vec2 vFlow;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){
        float sp = vFlow.x > 0.5 ? 0.6 : 1.0;
        float n1 = jf(vec2(vUv.x * 7.0, vUv.y * 1.2 - time * 1.7 * sp));
        float n2 = jn(vec2(vUv.x * 26.0, vUv.y * 0.5 - time * 2.6 * sp));
        float streak = smoothstep(0.35, 0.85, n1 * 0.55 + n2 * 0.6);
        vec3 col = mix(vec3(0.36, 0.66, 0.74), vec3(0.95, 0.99, 1.0), streak);
        float foam = vFlow.x < 0.5 ? smoothstep(0.72, 1.0, vFlow.y) : 0.0;
        col = mix(col, vec3(1.0), foam * (0.6 + 0.4 * n1));
        float edge = smoothstep(0.0, 0.14, vUv.x) * smoothstep(1.0, 0.86, vUv.x);
        float a = edge * (0.62 + 0.38 * streak + foam * 0.3);
        gl_FragColor = vec4(col * 1.15, clamp(a, 0.0, 1.0));
        ${OUT_GLSL}
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// river water: turquoise, ripples drifting downstream (toward -x), sky reflection at low angles
function riverMat() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 } }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; varying vec3 vW;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){
        vec2 p = vW.xz;
        float n1 = jf(p * 0.05 + vec2(time * 0.12, 0.0));
        float n2 = jf(p * vec2(0.22, 0.5) + vec2(time * 0.7, time * 0.05));
        float n3 = jn(p * 1.1 + vec2(time * 1.4, 0.0));
        vec3 col = mix(vec3(0.03, 0.26, 0.24), vec3(0.10, 0.48, 0.42), n1);
        float rip = smoothstep(0.55, 0.85, n2 * 0.65 + n3 * 0.35);
        col += rip * vec3(0.22, 0.3, 0.28);
        vec3 V = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);
        col = mix(col, vec3(0.62, 0.8, 0.86), fr * 0.55);
        col += pow(n3, 9.0) * 1.6 * vec3(1.0, 0.98, 0.9);
        gl_FragColor = vec4(col, 1.0);
        ${OUT_GLSL}
      }`,
    fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// =====================================================================================================
// GEOMETRY HELPERS
// =====================================================================================================
// remap a geometry's 0..1 uvs into an atlas rectangle
function inRegion(g, Rg) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(Rg.u0, Rg.u1, uv.getX(i)), lerp(Rg.v0, Rg.v1, uv.getY(i))); return g; }
// a bent leaf: starts at the origin, grows along +z, rises then droops. Edges hang a little lower (cupped).
function leafStrip(len, wid, rise, droop, segs, Rg, cup = 0.15) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= segs; j++) {
    const t = j / segs, z = len * t * (1 - 0.18 * t * t), y = rise * t - droop * t * t, v = lerp(Rg.v0, Rg.v1, t);
    pos.push(-wid / 2, y - cup * wid, z, 0, y, z, wid / 2, y - cup * wid, z);
    uv.push(Rg.u0, v, (Rg.u0 + Rg.u1) / 2, v, Rg.u1, v);
    if (j) { const a = (j - 1) * 3, b = j * 3; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// tilt a leaf up by `pitch`, turn it by `yaw`, then move it
function place(g, pitch, yaw, x, y, z, roll = 0) { if (roll) g.rotateZ(roll); g.rotateX(-pitch); g.rotateY(yaw); g.translate(x, y, z); return g; }
// a tapering tube along a path function p(t) -> [x, y, z]; radius r(t)
function tube(p, r, rows, sides, vRep, uRep = 1) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, [cx, cy, cz] = p(t), rad = r(t);
    for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2; pos.push(cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad); uv.push(k / sides * uRep, t * vRep); }
    if (j) for (let k = 0; k < sides; k++) { const a = (j - 1) * (sides + 1) + k, b = j * (sides + 1) + k; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function lumpy(g, amt, r) { const p = g.attributes.position, map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + "," + p.getY(i).toFixed(3) + "," + p.getZ(i).toFixed(3); if (!map.has(k)) map.set(k, [(r() - 0.5) * amt, (r() - 0.5) * amt, (r() - 0.5) * amt]); const j = map.get(k); p.setXYZ(i, p.getX(i) + j[0], p.getY(i) + j[1], p.getZ(i) + j[2]); } g.computeVertexNormals(); return g; }
// merge pieces and give each a colour (vertex colours); faces pointing up can get moss
function mergeColored(list, o = {}) {
  const r = rng(o.seed || 1), parts = list.map(([g, col, moss]) => [g.index ? g.toNonIndexed() : g, new THREE.Color(col), moss]);
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let off = 0;
  const mossC = new THREE.Color(o.moss ?? 0x4e8a2c), tmp = new THREE.Color();
  for (const [g, col, moss] of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count; P.set(g.attributes.position.array, off * 3); N.set(g.attributes.normal.array, off * 3); if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), off * 2);
    const vary = 0.88 + r() * 0.2;
    for (let i = 0; i < c; i++) {
      tmp.copy(col).multiplyScalar(vary);
      if (moss) { const ny = g.attributes.normal.getY(i); const m = clamp((ny - 0.35) * 2, 0, 1) * moss; tmp.lerp(mossC, m); }
      C[(off + i) * 3] = tmp.r; C[(off + i) * 3 + 1] = tmp.g; C[(off + i) * 3 + 2] = tmp.b;
    }
    off += c;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.setAttribute("color", new THREE.BufferAttribute(C, 3)); out.computeBoundingSphere();
  return out;
}

// draw many copies of one shape. Each item: {x, y, z, s, sx, sy, sz, rx, ry, rz, c} or {m: Matrix4, c}.
// Copies are grouped into map squares (`cell` metres) so off-screen squares are skipped.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
function scatter(group, geo, mat, list, o = {}) {
  if (!list.length) return [];
  const cell = o.cell || 420, buckets = new Map(), out = [];
  for (const it of list) { const x = it.m ? it.m.elements[12] : it.x, z = it.m ? it.m.elements[14] : it.z; const k = Math.floor(x / cell) + "," + Math.floor(z / cell); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(it); }
  const colored = list.some((it) => it.c !== undefined);
  for (const items of buckets.values()) {
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => {
      if (it.m) im.setMatrixAt(i, it.m);
      else { _e.set(it.rx || 0, it.ry || 0, it.rz || 0, "YXZ"); _q.setFromEuler(_e); const s = it.s ?? 1; _s.set(s * (it.sx ?? 1), s * (it.sy ?? 1), s * (it.sz ?? 1)); _p.set(it.x, it.y, it.z); _m.compose(_p, _q, _s); im.setMatrixAt(i, _m); }
      if (colored) im.setColorAt(i, _c.set(it.c ?? 0xffffff));
    });
    im.castShadow = !!o.shadow; im.receiveShadow = o.receive ?? true;
    if (o.noCull) im.frustumCulled = false; else im.computeBoundingSphere();
    group.add(im); out.push(im);
  }
  return out;
}
// matrix for a box/log stretched from point a to point b (unit shape along local z), w = width, h = height
function beamM(a, b, w, h) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1e-3;
  const Z = new V3(dx / len, dy / len, dz / len); let X = new V3(0, 1, 0).cross(Z); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); const Y = new V3().crossVectors(Z, X);
  const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(w), Y.multiplyScalar(h), Z.multiplyScalar(len)); m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return m;
}

// =====================================================================================================
// PLANT SHAPES (each returns geometries; instancing places thousands of them)
// =====================================================================================================
function palmShape(H, lean, seed) {
  const r = rng(seed), path = (t) => [lean * H * Math.pow(t, 1.7), H * t, Math.sin(t * 3) * 0.04 * H];
  const trunk = tube(path, (t) => (0.34 - 0.13 * t) * (t < 0.1 ? 1 + (0.1 - t) * 6 : 1), 12, 7, H / 2.2);
  const top = path(1), parts = [trunk];
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; parts.push(at(new THREE.SphereGeometry(0.2, 7, 5), top[0] + Math.cos(a) * 0.3, top[1] - 0.45, top[2] + Math.sin(a) * 0.3)); }
  const fronds = [], n = 12;
  for (let i = 0; i < n; i++) {
    const yaw = i / n * Math.PI * 2 + (r() - 0.5) * 0.35, low = i % 2, len = 4.6 + r() * 1.8;
    fronds.push(place(leafStrip(len, 2.1, 1.2, 3.4 + low * 0.8, 7, REG.palm, 0.2), (low ? -0.05 : 0.32) + r() * 0.2, yaw, top[0], top[1], top[2]));
  }
  for (let i = 0; i < 3; i++) fronds.push(place(leafStrip(3.4, 1.5, 1.6, 0.9, 5, REG.palm, 0.15), 1.0 + r() * 0.2, i * 2.1 + r(), top[0], top[1], top[2]));
  return { trunk: mergeGeos(parts), crown: mergeGeos(fronds), top };
}
function canopyShape(H, Rr, seed, detail = 1) {
  const r = rng(seed), lean = (r() - 0.5) * 0.08;
  const trunk = [tube((t) => [Math.sin(t * 2) * 0.5 * t + lean * H * t, H * t, 0], (t) => 0.5 * (1 - 0.45 * t) * (t < 0.12 ? 1 + (0.12 - t) * 8 : 1), 8, 7, H / 3)];
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + r(); const fin = new THREE.BoxGeometry(0.16, 1.8, 1.5); fin.translate(0, 0.9, 0.75); fin.rotateX(0.25); fin.rotateY(a); trunk.push(fin); }
  const blobs = [], cards = [], spots = [[0, H + 1.6, 0, 1]];
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + r() * 0.5; spots.push([Math.cos(a) * Rr * 0.62, H + 0.2 + r() * 1.2, Math.sin(a) * Rr * 0.62, 0.8]); }
  for (const [x, y, z, s] of spots) {
    const g = lumpy(new THREE.IcosahedronGeometry(Rr * 0.52 * s * (0.85 + r() * 0.3), detail), Rr * 0.12, r); g.scale(1, 0.58, 1); g.translate(x + lean * H, y, z); blobs.push(g);
    if (Math.hypot(x, z) > 0.1) { const dx = x - 0, a = Math.atan2(x, z); trunk.push(tube((t) => [lerp(lean * H * 0.7, x * 0.8 + lean * H, t), lerp(H * 0.7, y - 0.3, t), lerp(0, z * 0.8, t)], (t) => 0.2 - 0.1 * t, 3, 5, 2)); }
  }
  // leafy cards around the edge so the outline looks soft and leafy instead of like a ball
  if (detail > 0) for (let k = 0; k < 12; k++) {
    const a = k / 12 * Math.PI * 2 + r() * 0.4, d = Rr * (0.75 + r() * 0.25), y = H + 0.2 + r() * 2.2;
    const p = inRegion(new THREE.PlaneGeometry(3.4, 3.4), REG.cluster); p.rotateX(-0.3 - r() * 0.6); p.rotateY(a); p.translate(Math.sin(a) * d + lean * H, y, Math.cos(a) * d); cards.push(p);
  }
  return { trunk: mergeGeos(trunk), blobs: mergeGeos(blobs), cards: cards.length ? mergeGeos(cards) : null };
}
function fernShape(seed) {
  const r = rng(seed), parts = [], n = 13;
  for (let i = 0; i < n; i++) parts.push(place(leafStrip(1.7 + r() * 1.1, 0.8, 0.9 + r() * 0.4, 1.6 + r() * 0.5, 6, REG.fern, 0.12), 0.55 + r() * 0.55, i / n * Math.PI * 2 + r() * 0.4, 0, 0.05, 0));
  return mergeGeos(parts);
}
// a uv point inside an opaque green part of the atlas (for stems)
const STEM_UV = [(REG.banana.u0 + REG.banana.u1) / 2, lerp(REG.banana.v0, REG.banana.v1, 0.5)];
function stem(x0, y0, z0, x1, y1, z1, rad) { const g = tube((t) => [lerp(x0, x1, t), lerp(y0, y1, t), lerp(z0, z1, t)], (t) => rad * (1 - 0.3 * t), 2, 5, 1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, STEM_UV[0], STEM_UV[1]); return g; }
function bananaShape(seed) {
  const r = rng(seed), parts = [stem(0, 0, 0, 0, 1.6, 0, 0.18)];
  for (let i = 0; i < 7; i++) parts.push(place(leafStrip(2.6 + r() * 0.9, 1.15, 1.3, 1.9 + r() * 0.6, 6, REG.banana, 0.06), 0.75 + r() * 0.45, i / 7 * Math.PI * 2 + r() * 0.5, 0, 1.3 + r() * 0.4, 0, (r() - 0.5) * 0.3));
  return mergeGeos(parts);
}
function heartShape(seed) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + r() * 0.5, h = 0.4 + r() * 0.9, d = 0.25 + r() * 0.25;
    parts.push(stem(0, 0, 0, Math.sin(a) * d, h, Math.cos(a) * d, 0.04));
    parts.push(place(leafStrip(1.3 + r() * 0.7, 1.25, 0.5, 0.75, 4, REG.heart, 0.08), 0.35 + r() * 0.5, a, Math.sin(a) * d, h, Math.cos(a) * d));
  }
  return mergeGeos(parts);
}
function crossQuads(w, h, Rg, n = 3) { const parts = []; for (let i = 0; i < n; i++) { const p = inRegion(new THREE.PlaneGeometry(w, h), Rg); p.translate(0, h / 2, 0); p.rotateY(i / n * Math.PI); parts.push(p); } return mergeGeos(parts); }

// =====================================================================================================
// TRACK SURFACE (called before build)
// =====================================================================================================
function featureRanges(T) {
  const sc = T.def.scale || 1, lakes = (T.def.lakes || []).map((L) => [L[0] * sc, L[1] * sc, L[2] * sc, L[3] * sc, L[4]]);
  let a = -1, b = -1;
  for (let i = 0; i < T.N; i++) { for (const L of lakes) { const e = ((T.X[i] - L[0]) / L[2]) ** 2 + ((T.Z[i] - L[1]) / L[3]) ** 2; if (e < 1.7) { if (a < 0) a = i; b = i; } } }
  const bridge = a >= 0 ? [a * T.ds - 4, b * T.ds + 4] : [-10, -9];
  const j = T.jumps[0]; const jump = j ? [j.i0 * T.ds - 2, (j.i0 + j.len) * T.ds + 0.5] : [-10, -9];
  return { bridge, jump, lakes };
}
export function surface(gfx, T) {
  const D = dirtTextures(gfx.scale), { bridge, jump } = featureRanges(T), plank = plankTexture(), rep = 20;
  const roadMaterial = new THREE.MeshStandardMaterial({ map: D.map, normalMap: D.normalMap, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.96, metalness: 0, color: 0xfff4ea, envMapIntensity: 0.35 });
  plankSwap(roadMaterial, plank, [...bridge, ...jump], T.halfWidth * 2, rep);
  const G = TX.grass(false);
  const vergeMaterial = new THREE.MeshStandardMaterial({ map: G.map, normalMap: G.normalMap, roughness: 0.95, color: 0xb8f088 });
  plankSwap(vergeMaterial, plank, [...bridge, -10, -9], 8, 8);
  return { roadMaterial, roadRepeat: rep, vergeMaterial, walls: false };
}

// =====================================================================================================
// BUILD THE WORLD
// =====================================================================================================
export function build(scene, T, terrain, gfx, sky) {
  const group = new THREE.Group(); scene.add(group);
  const r = rng(2024), sc = T.def.scale || 1, P = (x, z) => [x * sc, z * sc];
  const L = T.length, F = {}, runMax = Math.max(...T.runoff);
  const hiQ = gfx.shadows >= 2048, dens = gfx.trees;
  const { bridge, jump, lakes } = featureRanges(T);
  const onBridge = (s) => { s = T.wrapS(s); return s > bridge[0] - 1 && s < bridge[1] + 1; };
  const sOf = (x, z) => T.atOf({ near: [x, z] }) * L;

  // ---- green jungle air: greener fog and ground light
  if (scene.fog) { scene.fog.color.set(0xb5d6b8); scene.fog.near = 120; scene.fog.far = Math.min(scene.fog.far, 1700); }
  if (sky && sky.hemi) { sky.hemi.groundColor.set(0x4f7a32); sky.hemi.intensity *= 1.05; }
  if (sky && sky.mat) { sky.mat.uniforms.hor.value.set(0xcfe6d6); }

  // ---- materials
  const atlas = foliageAtlas(), bark = barkTextures(), canopyT = canopyTexture(), stoneT = stoneTexture(), rockT = rockTexture(), woodT = woodTexture();
  const mats = {
    palmTrunk: new THREE.MeshStandardMaterial({ map: bark.palm, roughness: 0.9 }),
    crown: foliageMat(atlas, [0, 0, 0], 0.012),
    bush: foliageMat(atlas, [0, 0, 0], 0.035),
    cards: foliageMat(atlas, [0, 0, 0], 0.006),
    far: foliageMat(atlas, [0, 0, 0], 0.0, { lambert: true }),
    trunk: new THREE.MeshStandardMaterial({ map: bark.tree, normalMap: bark.treeN, roughness: 0.92 }),
    canopy: new THREE.MeshStandardMaterial({ map: canopyT.map, normalMap: canopyT.normalMap, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 0.8 }),
    canopyFar: new THREE.MeshLambertMaterial({ map: canopyT.map }),
    trunkFar: new THREE.MeshLambertMaterial({ color: 0x5a4a3a }),
    stone: new THREE.MeshStandardMaterial({ map: stoneT.map, normalMap: stoneT.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.92, vertexColors: true }),
    rock: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.95, vertexColors: true }),
    boulder: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, roughness: 0.95 }),
    wood: new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normalMap, roughness: 0.85 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xb89a62, roughness: 0.95 }),
  };
  // the palm crown sways around the trunk top; set per palm shape below
  const crownMats = [];

  // ---------------------------------------------------------------- avoid zones (no plants there)
  const avoid = []; // [x, z, radius]
  const sArch = 150, sGantry = 0;
  { const f = T.frameAt(sArch, 0); avoid.push([f.x, f.z, 30]); const g = T.frameAt(sGantry, 0); avoid.push([g.x, g.z, 24]); }
  const cliffs = []; // filled later: footprints [cx, cz, rx, rz]
  const inLake = (x, z, m = 1) => { for (const Lk of lakes) if (((x - Lk[0]) / Lk[2]) ** 2 + ((z - Lk[1]) / Lk[3]) ** 2 < m) return true; return false; };
  const inCliff = (x, z, m = 1) => { for (const c of cliffs) if (((x - c[0]) / c[2]) ** 2 + ((z - c[1]) / c[3]) ** 2 < m) return true; return false; };
  const blocked = (x, z, rad = 0) => { for (const a of avoid) if (Math.hypot(x - a[0], z - a[1]) < a[2] + rad) return true; return inLake(x, z, 1.1) || inCliff(x, z, 1.0); };
  const trackDist = (x, z) => { const i = T.nearest(x, z, -1); return Math.hypot(x - T.X[i], z - T.Z[i]) - T.HW[i]; };
  // random spots in a band beside the track: d = metres beyond the physics wall
  const band = (count, dMin, dMax, o = {}) => {
    const out = []; let tries = 0;
    while (out.length < count && tries++ < count * 8) {
      const s = r() * L, side = r() < 0.5 ? -1 : 1, i = Math.floor(s / T.ds) % T.N, run = side < 0 ? T.runoff[0] : T.runoff[1];
      const d = T.HW[i] + run + dMin + Math.pow(r(), o.pow || 1) * (dMax - dMin);
      T.frameAt(s, side * d, F); const x = F.x, z = F.z;
      if (trackDist(x, z) < runMax + dMin * 0.9 || blocked(x, z, o.rad || 0)) continue;
      if (o.notBridge && onBridge(s)) continue;
      out.push({ x, z, y: terrain.heightAt(x, z) - 0.15, s, side, d, tx: F.tx, tz: F.tz });
    }
    return out;
  };
  const faceRoad = (it) => Math.atan2(it.side * it.tx, it.side * it.tz); // yaw that turns local +x toward the road

  // =================================================================== CLIFFS + WATERFALLS
  const cliffDefs = [ // [x, z, rx, rz, height, layers, seed]  (track units, before scale)
    [460, 255, 62, 56, 78, 5, 1], [462, 48, 56, 60, 72, 5, 2], [540, 150, 44, 76, 96, 6, 3],
    [140, 395, 115, 42, 58, 4, 4], [305, 378, 58, 48, 84, 5, 5], [-185, 60, 36, 34, 56, 4, 6], [-205, -175, 42, 40, 66, 4, 7],
    [-150, 260, 48, 40, 50, 4, 8], [150, -385, 72, 40, 54, 4, 9], [335, -305, 46, 40, 62, 4, 10], [-60, -420, 50, 40, 70, 4, 11],
  ];
  const falls = [ // [cliff index, angle (0 = +z, toward +x is PI/2), width]  — angle measured with atan2(dx, dz)
    [2, -Math.PI / 2, 16], [0, -2.5, 9], [0, -1.9, 7], [1, -0.75, 8], [4, Math.PI, 10], [3, Math.PI - 0.3, 7], [1, -1.6, 6],
  ];
  const cliffParts = [], fallPos = [], fallUv = [], fallFlow = [], fallIdx = [], mistSpots = [], ledgeSpots = [], topSpots = [], vineSpots = [];
  const rockCols = [0xd8c8b0, 0xc4b8a4, 0xe2d4bc, 0xb8ab98];
  cliffDefs.forEach(([x0, z0, rx0, rz0, Hc, layers, seed], ci) => {
    const cr = rng(seed * 31), [cx, cz] = P(x0, z0), rx = rx0 * sc, rz = rz0 * sc;
    cliffs.push([cx, cz, rx * 1.05, rz * 1.05]);
    const ph = [cr() * 6, cr() * 6, cr() * 6], myFalls = falls.filter((f) => f[0] === ci);
    const baseY = terrain.heightAt(cx, cz) - 10, layerH = (Hc + 10) / layers;
    const radAt = (th, k) => {
      const e = (rx * rz) / Math.hypot(rz * Math.sin(th), rx * Math.cos(th));
      let n = 1 + 0.07 * Math.sin(3 * th + ph[0] + k) + 0.05 * Math.sin(7 * th + ph[1]) + 0.025 * Math.sin(15 * th + ph[2] + k * 2);
      for (const f of myFalls) { let d = Math.abs(th - f[1]); d = Math.min(d, Math.PI * 2 - d); const w = (f[2] * sc) / e; if (d < w * 1.4) n *= 1 - 0.06 * (1 - d / (w * 1.4)); }
      return e * n * (1 - 0.12 * k);
    };
    const M = 44, pos = [], col = [], uv = [], idx = [];
    const per = Math.PI * (rx + rz);
    const tmp = new THREE.Color(), moss = new THREE.Color(0x5a9a34), mossDark = new THREE.Color(0x3a7a26);
    for (let k = 0; k < layers; k++) {
      const y0 = baseY + k * layerH, y1 = y0 + layerH * (0.96 + cr() * 0.08), ox = (cr() - 0.5) * 0.05 * rx, oz = (cr() - 0.5) * 0.05 * rz;
      const rows = [[y0, 1.0], [y0 + layerH * 0.5, 1.025], [y1 - 1.2, 1.0], [y1, 0.965]];
      const rc = new THREE.Color(rockCols[(k + ci) % rockCols.length]);
      const start = pos.length / 3;
      for (let j = 0; j < rows.length; j++) for (let m = 0; m <= M; m++) {
        const th = m / M * Math.PI * 2, rad = radAt(th, k) * rows[j][1];
        pos.push(cx + ox + Math.sin(th) * rad, rows[j][0], cz + oz + Math.cos(th) * rad);
        uv.push(m / M * per / 14, rows[j][0] / 14);
        const mossy = j >= 2 ? 0.45 + 0.4 * (Math.sin(th * 9 + k) * 0.5 + 0.5) : j === 1 ? 0.12 * (Math.sin(th * 5 + k * 3) * 0.5 + 0.5) : 0;
        tmp.copy(rc).multiplyScalar(0.9 + 0.15 * Math.sin(th * 4 + k)).lerp(mossDark, mossy); col.push(tmp.r, tmp.g, tmp.b);
      }
      for (let j = 0; j < rows.length - 1; j++) for (let m = 0; m < M; m++) { const a = start + j * (M + 1) + m, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
      // mossy top cap (gently domed)
      const c0 = pos.length / 3; pos.push(cx + ox, y1 + 1.2, cz + oz); uv.push(0, 0); tmp.copy(moss); col.push(tmp.r, tmp.g, tmp.b);
      const ringStart = pos.length / 3;
      for (let m = 0; m <= M; m++) { const th = m / M * Math.PI * 2, rad = radAt(th, k) * 0.965; pos.push(cx + ox + Math.sin(th) * rad, y1, cz + oz + Math.cos(th) * rad); uv.push(Math.sin(th) * rad / 14, Math.cos(th) * rad / 14); tmp.copy(moss).multiplyScalar(0.85 + 0.25 * Math.sin(th * 6 + k)); col.push(tmp.r, tmp.g, tmp.b); }
      for (let m = 0; m < M; m++) idx.push(c0, ringStart + m + 1, ringStart + m);
      // spots: vines hanging from this layer's edge, bushes on the ledge, plants on top
      for (let v = 0; v < 14; v++) { const th = cr() * Math.PI * 2, rad = radAt(th, k) * 0.99; vineSpots.push({ x: cx + ox + Math.sin(th) * (rad + 0.2), y: y1 + 0.2, z: cz + oz + Math.cos(th) * (rad + 0.2), ry: -th + Math.PI / 2, len: Math.min(layerH * 0.8, 4 + cr() * 9) }); }
      if (k < layers - 1) for (let v = 0; v < 16; v++) { const th = cr() * Math.PI * 2, rIn = radAt(th, k + 1), rOut = radAt(th, k) * 0.95; if (rOut - rIn < 2) continue; const rad = lerp(rIn + 1, rOut, cr()); ledgeSpots.push({ x: cx + ox + Math.sin(th) * rad, y: y1, z: cz + oz + Math.cos(th) * rad }); }
      else for (let v = 0; v < 30; v++) { const th = cr() * Math.PI * 2, rad = Math.sqrt(cr()) * radAt(th, k) * 0.85; topSpots.push({ x: cx + ox + Math.sin(th) * rad, y: y1 + 1.0 * (1 - (rad / radAt(th, k)) ** 2), z: cz + oz + Math.cos(th) * rad }); }
      // waterfalls: a curtain down this layer, then a short run across the ledge below
      for (const [, th, wid] of myFalls) {
        const w = wid * sc * (1 - 0.06 * k), rTop = radAt(th, k) * 0.965 + 0.4, ax = Math.sin(th), az = Math.cos(th), tx = Math.cos(th), tz = -Math.sin(th);
        const yTop = y1 + 0.3, yBot = k ? y0 + 0.2 : terrain.heightAt(cx + ox + ax * rTop, cz + oz + az * rTop) - 0.5, rows2 = 10, base = fallPos.length / 3;
        for (let j = 0; j <= rows2; j++) {
          const t = j / rows2, out = rTop + 0.6 + Math.sqrt(t) * 2.6 + t * 1.5, y = lerp(yTop, yBot, t), wj = w * (1 + t * 0.25);
          for (let q = 0; q <= 3; q++) { const u = q / 3 - 0.5; fallPos.push(cx + ox + ax * out + tx * u * wj, y, cz + oz + az * out + tz * u * wj); fallUv.push(q / 3, (yTop - y) / 10); fallFlow.push(0, t); }
          if (j) for (let q = 0; q < 3; q++) { const a = base + (j - 1) * 4 + q, b = a + 4; fallIdx.push(a, b, a + 1, a + 1, b, b + 1); }
        }
        if (k) { // water running over the ledge from the foot of this fall toward the next drop
          const rNext = radAt(th, k - 1) * 0.965 + 0.4, b2 = fallPos.length / 3, yL = y0 + 0.35;
          for (let j = 0; j <= 2; j++) { const rad = lerp(rTop + 2.5, rNext + 0.6, j / 2); for (let q = 0; q <= 3; q++) { const u = q / 3 - 0.5; fallPos.push(cx + ox + ax * rad + tx * u * w * 1.2, yL - j * 0.15, cz + oz + az * rad + tz * u * w * 1.2); fallUv.push(q / 3, j * 0.4); fallFlow.push(1, 0); } if (j) for (let q = 0; q < 3; q++) { const a = b2 + (j - 1) * 4 + q, b = a + 4; fallIdx.push(a, b, a + 1, a + 1, b, b + 1); } }
        }
        mistSpots.push([cx + ox + ax * (rTop + 4), yBot + 2, cz + oz + az * (rTop + 4), w, k === 0 ? 1 : 0.5]);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    cliffParts.push(g);
  });
  const cliffMesh = new THREE.Mesh(mergeGeos(cliffParts.map((g) => g)), mats.rock);
  // mergeGeos drops colours, so merge by hand keeping them
  { const parts = cliffParts.map((g) => g.toNonIndexed()); let n = 0; for (const g of parts) n += g.attributes.position.count; const Pp = new Float32Array(n * 3), Nn = new Float32Array(n * 3), Uu = new Float32Array(n * 2), Cc = new Float32Array(n * 3); let o = 0; for (const g of parts) { const c = g.attributes.position.count; Pp.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); Uu.set(g.attributes.uv.array, o * 2); Cc.set(g.attributes.color.array, o * 3); o += c; } const gg = new THREE.BufferGeometry(); gg.setAttribute("position", new THREE.BufferAttribute(Pp, 3)); gg.setAttribute("normal", new THREE.BufferAttribute(Nn, 3)); gg.setAttribute("uv", new THREE.BufferAttribute(Uu, 2)); gg.setAttribute("color", new THREE.BufferAttribute(Cc, 3)); gg.computeBoundingSphere(); cliffMesh.geometry.dispose(); cliffMesh.geometry = gg; }
  cliffMesh.receiveShadow = true; group.add(cliffMesh);
  { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(fallPos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(fallUv, 2)); g.setAttribute("flow", new THREE.Float32BufferAttribute(fallFlow, 2)); g.setIndex(fallIdx); const m = new THREE.Mesh(g, waterfallMat()); m.renderOrder = 2; group.add(m); }

  // ---- river + waterfall pool (moving water)
  { const parts = lakes.map((Lk) => { const g = new THREE.CircleGeometry(1, 48); g.rotateX(-Math.PI / 2); g.scale(Lk[2] * 1.12, 1, Lk[3] * 1.12); g.translate(Lk[0], Lk[4] + 0.05, Lk[1]); return g; }); const m = new THREE.Mesh(mergeGeos(parts), riverMat()); group.add(m); }

  // ---- mist at the foot of the falls + a soft rainbow in front of the big fall
  const mistMat = billboardMat(MIST_FRAG, { tint: 0xf2fbff, rise: 1.2 });
  const mistItems = []; for (const [x, y, z, w, big] of mistSpots) { const n = big ? 9 : 4; for (let k = 0; k < n; k++) mistItems.push({ x: x + (r() - 0.5) * w * 1.6, y: y + r() * 6 * big, z: z + (r() - 0.5) * w * 1.6, sx: w * (0.9 + r() * 0.9), sy: w * (0.7 + r() * 0.7) }); }
  const mistGeo = new THREE.PlaneGeometry(1, 1);
  scatter(group, mistGeo, mistMat, mistItems, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 3));
  {
    const [bx, bz] = P(430, 150), g = new THREE.RingGeometry(46, 53, 64, 1, 0, Math.PI);
    const m = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true,
      vertexShader: "varying vec2 vP;\n#include <fog_pars_vertex>\nvoid main(){ vP = position.xy; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}",
      fragmentShader: `varying vec2 vP;
        #include <fog_pars_fragment>
        vec3 hue(float h){ return clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); }
        void main(){ float t = (length(vP) - 46.0) / 7.0; float ang = atan(vP.y, vP.x) / 3.14159;
          vec3 c = hue(0.8 * (1.0 - t)); float a = smoothstep(0.0, 0.2, t) * smoothstep(1.0, 0.8, t) * smoothstep(0.0, 0.25, ang) * smoothstep(1.0, 0.75, ang) * 0.32;
          gl_FragColor = vec4(c * a, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const rb = new THREE.Mesh(g, m); rb.position.set(bx - 10, terrain.heightAt(bx, bz) - 6, bz); rb.rotation.y = Math.PI / 2 - 0.25; rb.renderOrder = 4; group.add(rb);
  }

  // ---- rope bridge high between the two east cliffs (over the river gap)
  const ropeItems = [], beamItems = [], logItems = [];
  {
    const [ax, az] = P(428, 205), [bx2, bz2] = P(428, 98);
    const ya = baseTop(0) - 1.0, yb = baseTop(1) - 1.0;
    function baseTop(ci) { const [x0, z0, , , Hc] = cliffDefs[ci]; return terrain.heightAt(x0 * sc, z0 * sc) - 10 + Hc + 10; }
    const n = 64, sag = 9, pt = (t, side, up) => { const x = lerp(ax, bx2, t), z = lerp(az, bz2, t), y = lerp(ya, yb, t) - sag * 4 * t * (1 - t) + up; return [x + side, y, z]; };
    for (let i = 0; i <= n; i++) { const t = i / n; const p0 = pt(t, -1.1, 0), p1 = pt(t, 1.1, 0); beamItems.push({ m: beamM(p0, p1, 0.75, 0.12) }); }
    for (const side of [-1.1, 1.1]) for (const up of [0, 1.2]) for (let i = 0; i < n; i++) ropeItems.push({ m: beamM(pt(i / n, side, up), pt((i + 1) / n, side, up), 0.09, 0.09) });
    for (let i = 0; i <= n; i += 2) for (const side of [-1.1, 1.1]) ropeItems.push({ m: beamM(pt(i / n, side, 0), pt(i / n, side, 1.2), 0.05, 0.05) });
    for (const t of [0, 1]) for (const side of [-1.3, 1.3]) { const p = pt(t, side, 0); logItems.push({ m: beamM([p[0], p[1] - 1.5, p[2]], [p[0], p[1] + 2.4, p[2]], 0.28, 0.28) }); }
  }

  // =================================================================== TRACK BRIDGE (wooden trestle over the gorge)
  {
    const s0 = bridge[0], s1 = bridge[1];
    for (const side of [-1, 1]) {
      const run = side < 0 ? T.runoff[0] : T.runoff[1];
      for (let s = s0 - 2; s < s1 + 2; s += 2) {
        const a = T.frameAt(s, side * (T.HW[0] + run + 0.35)), b = T.frameAt(s + 2, side * (T.HW[0] + run + 0.35));
        beamItems.push({ m: beamM([a.x, a.y - 0.6, a.z], [b.x, b.y - 0.6, b.z], 0.55, 1.15) });
      }
    }
    for (let s = s0; s < s1; s += 2.5) { const a = T.frameAt(s, -(T.HW[0] + T.runoff[0] + 0.7)), b = T.frameAt(s, T.HW[0] + T.runoff[1] + 0.7); beamItems.push({ m: beamM([a.x, a.y - 0.45, a.z], [b.x, b.y - 0.45, b.z], 0.32, 0.4) }); }
    for (let s = s0 + 6; s < s1 - 4; s += 11) {
      const pts = [];
      for (const side of [-1, 1]) {
        const run = side < 0 ? T.runoff[0] : T.runoff[1], f = T.frameAt(s, side * (T.HW[0] + run - 0.5)), gy = terrain.heightAt(f.x, f.z) - 1.5;
        if (f.y - gy < 1.5) continue; pts.push([f.x, f.y - 0.6, f.z, gy]);
        logItems.push({ m: beamM([f.x, gy, f.z], [f.x, f.y - 0.6, f.z], 0.36, 0.36) });
      }
      if (pts.length === 2) { const [A, B] = pts; const lo = Math.max(A[3], B[3]) + 1; if (A[1] - lo > 3) { beamItems.push({ m: beamM([A[0], A[1] - 0.6, A[2]], [B[0], lo, B[2]], 0.25, 0.25) }); beamItems.push({ m: beamM([B[0], B[1] - 0.6, B[2]], [A[0], lo, A[2]], 0.25, 0.25) }); beamItems.push({ m: beamM([A[0], (A[1] + lo) / 2, A[2]], [B[0], (B[1] + lo) / 2, B[2]], 0.3, 0.3) }); } }
    }
  }

  // =================================================================== WOODEN FENCE + CHEVRON SIGNS
  const postItems = [], railItems = [], chevL = [], chevR = [];
  for (const side of [-1, 1]) {
    const run = side < 0 ? T.runoff[0] : T.runoff[1]; let prev = null;
    for (let s = 0; s <= L; s += 3) {
      const i = Math.floor(s / T.ds) % T.N, d = side * (T.HW[i] + run + 0.32), f = T.frameAt(s, d);
      const br = onBridge(s), ground = br ? f.y - 0.9 : Math.min(terrain.heightAt(f.x, f.z), f.y) - 0.35, top = f.y + 1.3;
      if (Math.abs(s - sGantry) < 2 || Math.abs(s - L) < 2) { prev = null; continue; }
      postItems.push({ m: beamM([f.x, ground, f.z], [f.x, top + 0.12, f.z], 0.3, 0.3) });
      const cur = [f.x, f.y, f.z];
      if (prev) for (const h of [0.55, 1.12]) railItems.push({ m: beamM([prev[0], prev[1] + h, prev[2]], [cur[0], cur[1] + h, cur[2]], 0.12, 0.26) });
      prev = cur;
    }
    // chevrons on the outside of corners (the arrow always points the way the road goes)
    for (let s = 0; s < L; s += 9) {
      const i = Math.floor(s / T.ds) % T.N, k = T.K[i]; if (Math.abs(k) < 0.011 || Math.sign(k) !== side) continue; // k > 0 = left turn = outside is the right side (+1)
      const f = T.frameAt(s, side * (T.HW[i] + run + 0.1));
      const N = new V3(-side * f.rx - f.tx * 0.45, 0, -side * f.rz - f.tz * 0.45).normalize(), Y = new V3(0, 1, 0), X = new V3().crossVectors(Y, N);
      const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(1.9), Y.multiplyScalar(0.95), N); m.setPosition(f.x, f.y + 0.95, f.z);
      (side > 0 ? chevR : chevL).push({ m });
    }
  }
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const logGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); logGeo.rotateX(Math.PI / 2);
  scatter(group, boxGeo, mats.wood, [...postItems, ...railItems, ...beamItems], { shadow: hiQ, cell: 500 });
  scatter(group, logGeo, mats.wood, logItems, { shadow: hiQ, cell: 800 });
  scatter(group, logGeo, mats.rope, ropeItems, { cell: 2000 });
  const chevGeo = new THREE.PlaneGeometry(1, 1);
  for (const [list, flip] of [[chevL, false], [chevR, true]]) { const t = chevronTextures(flip); scatter(group, chevGeo, new THREE.MeshStandardMaterial({ map: t.map, emissive: 0xffd040, emissiveMap: t.emissive, emissiveIntensity: 1.6, roughness: 0.7 }), list, { cell: 600 }); }

  // =================================================================== ANCIENT STONE ARCH (with the carved "A")
  const flameItems = [], glowItems = [], lights = [];
  {
    const f = T.frameAt(sArch, 0), inner = T.HW[Math.floor(sArch)] + Math.max(T.runoff[0], T.runoff[1]) + 0.9, pw = 5.4, dep = 6.5;
    const g = new THREE.Group(); g.position.set(f.x, f.y - 0.4, f.z); g.rotation.y = f.yaw; group.add(g);
    const parts = [], ar = rng(99), stoneCol = 0xfff4e0;
    const block = (x, y, z, w, h, d, rot = 0, moss = 1) => { const b = new THREE.BoxGeometry(w, h, d, 2, 2, 2); lumpy(b, 0.12, ar); b.rotateY(rot); b.translate(x, y, z); parts.push([b, stoneCol, moss]); };
    for (const s of [-1, 1]) {
      const cx = s * (inner + pw / 2);
      block(cx, 0.6, 0, pw + 1.6, 1.6, dep + 1.6); block(cx, 1.9, 0, pw + 0.8, 1.0, dep + 0.8);
      let y = 2.4;
      while (y < 13.2) { const h = 1.1 + ar() * 0.5; const split = 0.35 + ar() * 0.3; const w1 = pw * split; block(cx - pw / 2 + w1 / 2, y + h / 2, (ar() - 0.5) * 0.2, w1 - 0.08, h - 0.07, dep - ar() * 0.3, (ar() - 0.5) * 0.04); if (!(y > 9 && ar() < 0.25)) block(cx + w1 / 2, y + h / 2, (ar() - 0.5) * 0.2, pw - w1 - 0.08, h - 0.07, dep - ar() * 0.4, (ar() - 0.5) * 0.04); y += h; }
      block(s * (inner + 0.9), 12.6, 0, 1.8, 1.2, dep - 0.6); // stepped corner of the opening
      block(cx, 13.7, 0, pw + 0.8, 1.0, dep + 0.6);
    }
    // lintel: three rows of long blocks right across the road
    const span = inner + pw + 0.4;
    for (let row = 0; row < 3; row++) { let x = -span; const y = 14.2 + row * 1.35; while (x < span - 0.5) { const w = Math.min(span - x, 3.2 + ar() * 2.6); block(x + w / 2, y + 0.65, (ar() - 0.5) * 0.15, w - 0.1, 1.28, dep - 0.4 - row * 0.5); x += w; } }
    // stepped top and the emblem block
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) block(s * (6 + k * 3.6), 18.9 + (2 - k) * 0.9 * 0 + 0.6, 0, 3.4, 1.2 + (2 - k) * 1.0, dep - 2.2);
    block(0, 19.6, 0, 9.2, 8.8, dep - 1.2, 0, 0.6);
    block(0, 24.4, 0, 6.2, 1.2, dep - 2.2);
    // a few fallen blocks
    for (const s of [-1, 1]) { block(s * (inner + pw + 3.5), 0.6, -4 + ar() * 3, 2.4, 1.2, 1.8, ar()); block(s * (inner + pw + 1.8), 0.4, 5.5, 1.6, 0.9, 1.4, ar()); }
    const archMesh = new THREE.Mesh(mergeColored(parts, { seed: 5 }), mats.stone); archMesh.castShadow = archMesh.receiveShadow = true; g.add(archMesh);
    // emblem tablets (front and back)
    const em = emblemTextures(), emMat = new THREE.MeshStandardMaterial({ map: em.map, normalMap: em.normalMap, normalScale: new THREE.Vector2(2, 2), roughness: 0.9 });
    for (const zz of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 7.6), emMat); p.position.set(0, 19.6, zz * ((dep - 1.2) / 2 + 0.12)); if (zz < 0) p.rotation.y = Math.PI; g.add(p); }
    // vines hanging from the lintel and plants on top
    for (let k = 0; k < 26; k++) { const x = (ar() - 0.5) * 2 * span, z = (ar() < 0.5 ? -1 : 1) * ((dep - 0.4) / 2 + 0.15); const len = Math.abs(x) < inner - 2 ? 1.5 + ar() * 3.2 : 3 + ar() * 9; const p = new V3(x, 14.2 + (Math.abs(x) > inner ? 0 : 0), z).applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale)); vineSpots.push({ x: p.x, y: f.y - 0.4 + 14.4 + (Math.abs(x) > inner ? 0 : 0), z: p.z, ry: f.yaw + (z < 0 ? Math.PI : 0), len, near: true }); }
    g.updateMatrixWorld(true);
    for (let k = 0; k < 14; k++) { const p = new V3((ar() - 0.5) * 2 * span, 18.4 + ar() * 0.3, (ar() - 0.5) * (dep - 2)).applyMatrix4(g.matrixWorld); topSpots.push({ x: p.x, y: p.y, z: p.z, small: true }); }
    // braziers in front of each pillar (toward incoming karts)
    const bowl = new THREE.LatheGeometry([[0.25, 0], [0.9, 0.15], [1.35, 0.7], [1.45, 0.95], [1.3, 1.0], [0.4, 0.55]].map(([a, b]) => new THREE.Vector2(a, b)), 20);
    const bp = [];
    for (const s of [-1, 1]) {
      const bx = s * (inner + 2.2), bz = -dep / 2 - 3.2;
      bp.push([at(new THREE.BoxGeometry(1.9, 0.6, 1.9), bx, 0.3, bz), stoneCol, 0.5], [at(new THREE.BoxGeometry(1.15, 2.6, 1.15), bx, 1.9, bz), stoneCol, 0.3], [at(bowl.clone(), bx, 3.2, bz), 0xcfc2a8, 0]);
      const wp = new V3(bx, 4.1, bz).applyMatrix4(g.matrixWorld);
      flameItems.push({ x: wp.x, y: wp.y - 0.1, z: wp.z, sx: 2.6, sy: 3.6 }, { x: wp.x + 0.3, y: wp.y, z: wp.z - 0.2, sx: 1.8, sy: 2.8 }, { x: wp.x - 0.35, y: wp.y, z: wp.z + 0.25, sx: 1.6, sy: 2.4 });
      glowItems.push({ x: wp.x, y: wp.y + 1.2, z: wp.z, sx: 7, sy: 7 });
      if (gfx.shadows) { const L2 = new THREE.PointLight(0xff8a30, 60, 26, 1.6); L2.position.set(wp.x, wp.y + 1.5, wp.z); group.add(L2); lights.push(L2); }
      const coal = new THREE.Mesh(new THREE.CircleGeometry(1.2, 20), new THREE.MeshStandardMaterial({ color: 0x3a1004, emissive: 0xff5a10, emissiveIntensity: 2.5 })); coal.rotation.x = -Math.PI / 2; coal.position.set(bx, 4.05, bz); g.add(coal);
    }
    const bm = new THREE.Mesh(mergeColored(bp, { seed: 8 }), mats.stone); bm.castShadow = true; g.add(bm);
    avoid.push([f.x, f.z, inner + pw + 6]);
  }

  // =================================================================== START GANTRY (carved totem posts, log beam, sign, lights)
  const gantry = (() => {
    const f = T.frameAt(sGantry, 0), half = T.HW[0] + runMax + 1.3;
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
    const parts = [], paint = [0xd8402a, 0x2a9a4a, 0xf0b828, 0x2a70c8];
    for (const s of [-1, 1]) {
      parts.push([at(new THREE.CylinderGeometry(0.85, 1.05, 11.5, 10), s * half, 5.5, 0), 0x8a5a34, 0]);
      for (let k = 0; k < 4; k++) { parts.push([at(new THREE.CylinderGeometry(1.15, 1.15, 0.5, 10), s * half, 2 + k * 2.4, 0), paint[k], 0]); parts.push([at(new THREE.BoxGeometry(0.55, 0.55, 0.3), s * half - 0.35, 2.9 + k * 2.4, -1.0), 0xf4e8c8, 0], [at(new THREE.BoxGeometry(0.55, 0.55, 0.3), s * half + 0.35, 2.9 + k * 2.4, -1.0), 0xf4e8c8, 0]); }
      parts.push([at(new THREE.CylinderGeometry(1.25, 0.9, 0.9, 10), s * half, 11.6, 0), 0x6a4426, 0]);
      flameItems.push(...[0, 1].map((j) => { const p = new V3(s * half + (j - 0.5) * 0.4, 12.0, (j - 0.5) * 0.3).applyAxisAngle(new V3(0, 1, 0), f.yaw); return { x: f.x + p.x, y: f.y + p.y, z: f.z + p.z, sx: 1.7 - j * 0.4, sy: 2.6 - j * 0.5 }; }));
    }
    const beam = new THREE.CylinderGeometry(0.55, 0.6, half * 2 + 3, 10); beam.rotateZ(Math.PI / 2); beam.translate(0, 10.1, 0); parts.push([beam, 0x7a5030, 0]);
    const beam2 = new THREE.CylinderGeometry(0.42, 0.42, half * 2 + 1, 10); beam2.rotateZ(Math.PI / 2); beam2.translate(0, 8.9, 0.2); parts.push([beam2, 0x6a4428, 0]);
    for (const s of [-1, 1]) for (const y of [10.1, 8.9]) { const t = new THREE.TorusGeometry(0.72, 0.13, 6, 14); t.rotateY(Math.PI / 2); t.translate(s * (half - 0.9), y, 0); parts.push([t, 0xc8a86a, 0]); }
    const gm = new THREE.Mesh(mergeColored(parts, { seed: 3 }), new THREE.MeshStandardMaterial({ map: woodTexture().map, roughness: 0.85, vertexColors: true })); gm.castShadow = true; g.add(gm);
    const signT = woodSign([{ t: "EMERALD JUNGLE", size: 132 }]);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(17, 2.9, 0.35), [mats.wood, mats.wood, mats.wood, mats.wood, new THREE.MeshStandardMaterial({ map: signT, roughness: 0.8, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.22 }), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.8, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.22 })]);
    sign.position.set(0, 7.1, 0); sign.castShadow = true; g.add(sign);
    for (const s of [-1, 1]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 5), mats.rope); rope.position.set(s * 7, 8.3, 0); g.add(rope); }
    // five start lights under the sign, facing the grid
    const housing = new THREE.MeshStandardMaterial({ color: 0x2a1c10, roughness: 0.7 }), lamps = [];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.6; const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.5), housing); box.position.set(x, 4.55, -0.1); g.add(box);
      const col = [];
      for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 5.0 - j * 0.9, -0.37); l.rotation.y = Math.PI; g.add(l); col.push(l); }
      lamps.push(col);
    }
    // ferns on the beam ends
    for (const s of [-1, 1]) { const p = new V3(s * half, 12.1, 0).applyAxisAngle(new V3(0, 1, 0), f.yaw); topSpots.push({ x: f.x + p.x, y: f.y + p.y, z: f.z + p.z, small: true, fernOnly: true }); }
    return { set(n, go) { lamps.forEach((col, i) => col.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); })); } };
  })();

  // =================================================================== FRIENDLY STONE HEADS
  {
    const spots = [[sArch + 70, -1], [sOf(140, 230), -1], [bridge[1] + 30, 1], [sOf(318, -70), -1], [sOf(220, -207), 1], [sOf(30, -248), -1], [sOf(5, -120), 1]];
    const stoneP = [], eyeP = [], darkP = [];
    spots.forEach(([s, side], n) => {
      const i = Math.floor(T.wrapS(s) / T.ds) % T.N, run = side < 0 ? T.runoff[0] : T.runoff[1], f = T.frameAt(s, side * (T.HW[i] + run + 5.5));
      const y = Math.min(terrain.heightAt(f.x, f.z), f.y) - 0.3, yaw = Math.atan2(-side * f.rx - f.tx * 0.6, -side * f.rz - f.tz * 0.6), sz = 1.15 + (n % 3) * 0.2;
      const xf = new THREE.Matrix4().compose(new V3(f.x, y, f.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new V3(sz, sz, sz));
      const add = (list, g, col, moss) => { g.applyMatrix4(xf); list.push([g, col, moss]); };
      add(stoneP, new THREE.BoxGeometry(4.6, 1.4, 4.0), 0xfff0d8, 1); stoneP[stoneP.length - 1][0].translate(0, 0.7 * sz, 0);
      add(stoneP, at(new THREE.SphereGeometry(1, 20, 16), 0, 3.7, 0, 0, 0, 0, [1.95, 2.35, 1.6]), 0xf4e4c8, 0.8);
      add(stoneP, at(new THREE.BoxGeometry(2.5, 0.42, 0.7), 0, 4.62, 1.32, -0.12), 0xe8d8bc, 0.6);
      add(stoneP, at(new THREE.SphereGeometry(0.46, 12, 10), 0, 3.6, 1.62, 0, 0, 0, [0.95, 1.05, 0.9]), 0xf0e0c4, 0);
      for (const s2 of [-1, 1]) { add(stoneP, at(new THREE.SphereGeometry(0.52, 12, 10), s2 * 1.02, 3.05, 1.22), 0xf0d8c0, 0); add(stoneP, at(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14), s2 * 1.92, 3.8, 0, 0, 0, Math.PI / 2), 0xe8d8c0, 0.5); }
      for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.4; add(stoneP, at(new THREE.ConeGeometry(0.42, 1.8, 5), Math.sin(a) * 1.35, 6.0 + Math.cos(a) * 0.25, Math.cos(a) * 0.55 - 0.1, 0.25 * Math.cos(a), 0, -a * 0.55), 0x9ac078, 1); }
      const smile = new THREE.TorusGeometry(0.72, 0.13, 8, 22, Math.PI); smile.rotateZ(Math.PI); smile.translate(0, 2.85, 1.4); add(darkP, smile, 0x3a2a1c, 0);
      for (const s2 of [-1, 1]) { const e = new THREE.CylinderGeometry(0.44, 0.44, 0.14, 20); e.rotateX(Math.PI / 2); e.translate(s2 * 0.7, 4.05, 1.47); add(eyeP, e, 0xffffff, 0); const p2 = new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14); p2.rotateX(Math.PI / 2); p2.translate(s2 * 0.62, 4.12, 1.56); add(darkP, p2, 0x1a120a, 0); }
      avoid.push([f.x, f.z, 6 * sz]);
    });
    const hm = new THREE.Mesh(mergeColored(stoneP, { seed: 13 }), mats.stone); hm.castShadow = hiQ; hm.receiveShadow = true; group.add(hm);
    group.add(new THREE.Mesh(mergeColored(eyeP), new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffd060, emissiveIntensity: 1.1, roughness: 0.4, vertexColors: true })));
    group.add(new THREE.Mesh(mergeColored(darkP), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, vertexColors: true })));
  }

  // =================================================================== EASTER-EGG SIGN
  {
    const s = sOf(115, -215), i = Math.floor(s / T.ds) % T.N, f = T.frameAt(s, -(T.HW[i] + T.runoff[0] + 3.5));
    const t = woodSign([{ t: "MR. WATFORD ARCADE", size: 70 }, { t: "this way to fun", size: 46, color: "#bfe88a" }], 512, 256);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); const y = terrain.heightAt(f.x, f.z);
    sg.position.set(f.x, y + 2.2, f.z); sg.rotation.y = f.yaw + Math.PI / 2 + 0.5; group.add(sg);
    logItems.push({ m: beamM([f.x, y - 0.3, f.z], [f.x, y + 1.6, f.z], 0.16, 0.16) });
    avoid.push([f.x, f.z, 3]);
  }

  // =================================================================== VEGETATION
  const tint = (lo = 0.82, hi = 1.12) => { const a = lo + r() * (hi - lo); return new THREE.Color(a * (0.88 + r() * 0.16), a, a * (0.8 + r() * 0.25)); };
  // -- palms (2 shapes)
  const palmShapes = [palmShape(11, 0.24, 5), palmShape(14, 0.16, 9)];
  const palmLists = [[], []];
  const nearPalms = band(Math.round(380 * dens), 1.5, 9, { notBridge: true });
  for (const it of nearPalms) palmLists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: faceRoad(it) + (r() - 0.5) * 0.9, s: 0.8 + r() * 0.45 });
  for (const it of band(Math.round(700 * dens), 9, 80, { pow: 1.4 })) palmLists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.85 + r() * 0.6 });
  for (const it of topSpots) if (!it.fernOnly && r() < (it.small ? 0.25 : 0.35)) palmLists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: it.small ? 0.5 : 0.8 + r() * 0.5 });
  palmShapes.forEach((sh, k) => {
    const cm = foliageMat(atlas, sh.top, 0.022); crownMats.push(cm);
    scatter(group, sh.trunk, mats.palmTrunk, palmLists[k], { shadow: hiQ });
    scatter(group, sh.crown, cm, palmLists[k].map((p) => ({ ...p, c: tint(0.85, 1.12) })), { shadow: hiQ });
  });
  // -- big canopy trees (the jungle "roof" behind the first row of plants)
  const canopy = canopyShape(12, 9, 3), canopy2 = canopyShape(16, 11, 7);
  const canLists = [[], []];
  for (const it of band(Math.round(520 * dens), 10, 70, { pow: 1.3 })) canLists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.8 + r() * 0.5, c: tint(0.75, 1.1) });
  for (const it of topSpots) if (!it.small && r() < 0.3) canLists[0].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.7 + r() * 0.4, c: tint() });
  [canopy, canopy2].forEach((sh, k) => {
    scatter(group, sh.trunk, mats.trunk, canLists[k], { shadow: hiQ });
    scatter(group, sh.blobs, mats.canopy, canLists[k], { shadow: hiQ });
    if (sh.cards) scatter(group, sh.cards, mats.cards, canLists[k], { shadow: false });
  });
  // vines hanging from canopy trees close to the road
  for (const list of canLists) for (const t of list) { if (trackDist(t.x, t.z) > runMax + 35 || r() < 0.4) continue; for (let k = 0; k < 3; k++) { const a = r() * 6.28, d = 5 + r() * 3; vineSpots.push({ x: t.x + Math.sin(a) * d * t.s, y: t.y + 11.5 * t.s, z: t.z + Math.cos(a) * d * t.s, ry: r() * 6.28, len: 4 + r() * 6 }); } }
  // -- far jungle: simpler trees and palms out to the hills
  const farT = (() => { const r2 = rng(55); const blobs = []; for (const [x, y, z, s] of [[0, 9, 0, 1], [3, 8, 1, 0.8], [-2.6, 8.4, -1.4, 0.85], [0.5, 10.2, -2, 0.7]]) { const g = lumpy(new THREE.IcosahedronGeometry(4.2 * s, 1), 0.9, r2); g.scale(1, 0.7, 1); g.translate(x, y, z); blobs.push(g); } return { blobs: mergeGeos(blobs), trunk: at(new THREE.CylinderGeometry(0.35, 0.6, 8, 5), 0, 4, 0) }; })();
  const farPalm = (() => { const sh = palmShape(13, 0.12, 21); return sh; })();
  const farList = [], farPalmList = [];
  {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity; for (let i = 0; i < T.N; i += 10) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, ext = Math.max(maxX - minX, maxZ - minZ) / 2 + Math.min(700, gfx.view * 0.6);
    const want = Math.round(2600 * dens); let tries = 0;
    while (farList.length + farPalmList.length < want && tries++ < want * 6) {
      const x = cx + (r() - 0.5) * 2 * ext, z = cz + (r() - 0.5) * 2 * ext; const d = trackDist(x, z);
      if (d < runMax + 60 || blocked(x, z)) continue;
      const it = { x, z, y: terrain.heightAt(x, z) - 0.3, ry: r() * 6.28, s: 0.9 + r() * 0.9, c: tint(0.7, 1.05) };
      (r() < 0.3 ? farPalmList : farList).push(it);
    }
    for (const it of topSpots) if (!it.small && r() < 0.35) farList.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.8 + r() * 0.5, c: tint() });
  }
  scatter(group, farT.trunk, mats.trunkFar, farList, { cell: 700 });
  scatter(group, farT.blobs, mats.canopyFar, farList, { cell: 700 });
  scatter(group, farPalm.trunk, mats.palmTrunk, farPalmList, { cell: 700 });
  scatter(group, farPalm.crown, mats.far, farPalmList, { cell: 700 });
  // -- giant ferns, banana plants, elephant ears, flowering bushes (the thick layer right behind the fence)
  const fernG = fernShape(4), bananaG = bananaShape(6), heartG = heartShape(8), grassG = crossQuads(1.5, 1.1, REG.grass), vineG = (() => { const p = inRegion(new THREE.PlaneGeometry(0.9, 1), REG.vine); p.translate(0, -0.5, 0); const p2 = p.clone(); p2.rotateY(Math.PI / 2); return mergeGeos([p, p2]); })();
  const ferns = [], bananas = [], hearts = [], grass = [], bushes = [], flowersA = [], flowersB = [], rocks = [];
  for (const it of band(Math.round(2400 * dens), 0.4, 16, { pow: 1.6 })) ferns.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.8 + r() * 0.9, c: tint(0.85, 1.15) });
  for (const it of band(Math.round(650 * dens), 1.2, 18, { pow: 1.4 })) bananas.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.85 + r() * 0.6, c: tint(0.85, 1.12) });
  for (const it of band(Math.round(700 * dens), 0.6, 14, { pow: 1.5 })) hearts.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.8 + r() * 0.8, c: tint(0.85, 1.15) });
  for (const it of [...ledgeSpots, ...topSpots]) if (r() < 0.8) (r() < 0.6 ? ferns : bananas).push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 1 + r() * 1.2, c: tint() });
  for (const it of band(Math.round(520 * dens), 0.5, 10, { pow: 1.6 })) {
    const s = 0.8 + r() * 0.6; bushes.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s, c: tint(0.8, 1.05) });
    const n = 3 + Math.floor(r() * 5), list = r() < 0.7 ? flowersA : flowersB;
    for (let k = 0; k < n; k++) { const a = r() * 6.28, e = r() * 0.9; list.push({ x: it.x + Math.sin(a) * Math.cos(e) * 1.05 * s, y: it.y + (0.9 + Math.sin(e) * 0.8) * s, z: it.z + Math.cos(a) * Math.cos(e) * 1.05 * s, ry: a, rx: -e * 0.8, s: (0.55 + r() * 0.45) * s }); }
  }
  // big showy hibiscus right behind the fence
  for (const it of band(Math.round(160 * dens), 0.5, 3, {})) flowersA.push({ x: it.x, y: it.y + 0.9 + r() * 0.8, z: it.z, ry: faceRoad(it) + Math.PI / 2 + (r() - 0.5) * 0.8, rx: -0.3, s: 0.9 + r() * 0.6 });
  // grass tufts along the verge edge and beyond the fence
  for (let k = 0; k < Math.round(2600 * dens); k++) {
    const s = r() * L, side = r() < 0.5 ? -1 : 1, i = Math.floor(s / T.ds) % T.N, run = side < 0 ? T.runoff[0] : T.runoff[1];
    if (onBridge(s)) continue;
    const inVerge = r() < 0.45, d = inVerge ? T.HW[i] + 1.4 + r() * (run - 1.6) : T.HW[i] + run + 0.3 + r() * 6;
    T.frameAt(s, side * d, F); if (blocked(F.x, F.z)) continue;
    grass.push({ x: F.x, y: (inVerge ? F.y - 0.08 : terrain.heightAt(F.x, F.z)) - 0.05, z: F.z, ry: r() * 6.28, s: inVerge ? 0.45 + r() * 0.35 : 0.7 + r() * 0.7, c: tint(0.85, 1.15) });
  }
  // rocks: along the fence, river banks and around the pool
  for (const it of band(Math.round(260 * dens), 0.8, 20, { pow: 2 })) rocks.push({ x: it.x, y: it.y - 0.2, z: it.z, ry: r() * 6.28, rx: r() * 0.5, s: 0.5 + r() * 1.2, sy: 0.6 + r() * 0.4, c: tint(0.8, 1.1) });
  for (const Lk of lakes) for (let k = 0; k < 26; k++) { const a = r() * 6.28, e = 1.0 + r() * 0.25, x = Lk[0] + Math.cos(a) * Lk[2] * e, z = Lk[1] + Math.sin(a) * Lk[3] * e; if (trackDist(x, z) < runMax + 1) continue; rocks.push({ x, z, y: Math.max(terrain.heightAt(x, z), Lk[4]) - 0.4, ry: r() * 6.28, s: 1 + r() * 2.6, sy: 0.6 + r() * 0.5, c: tint(0.8, 1.05) }); }
  // plants down on the river banks (in the gorge)
  for (const Lk of lakes) for (let k = 0; k < 30 * dens; k++) { const a = r() * 6.28, e = 1.12 + r() * 0.5, x = Lk[0] + Math.cos(a) * Lk[2] * e, z = Lk[1] + Math.sin(a) * Lk[3] * e; if (trackDist(x, z) < runMax + 1 || inCliff(x, z)) continue; const y = terrain.heightAt(x, z); (r() < 0.5 ? ferns : r() < 0.5 ? bananas : palmLists[0]).push({ x, y, z, ry: r() * 6.28, s: 0.9 + r() * 0.6, c: tint() }); }
  const bushG = (() => { const r2 = rng(31), parts = []; for (const [x, y, z, s] of [[0, 0.9, 0, 1.05], [0.6, 0.65, 0.3, 0.75], [-0.55, 0.7, -0.25, 0.8]]) { const g = lumpy(new THREE.IcosahedronGeometry(s, 1), 0.22, r2); g.scale(1, 0.85, 1); g.translate(x, y, z); parts.push(g); } return mergeGeos(parts); })();
  const rockG = (() => { const g = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.5, rng(9)); return g; })();
  const shadowSmall = hiQ && gfx.shadows >= 4096;
  scatter(group, fernG, mats.bush, ferns, { shadow: shadowSmall, cell: 300 });
  scatter(group, bananaG, mats.bush, bananas, { shadow: hiQ, cell: 300 });
  scatter(group, heartG, mats.bush, hearts, { shadow: shadowSmall, cell: 300 });
  scatter(group, bushG, mats.canopy, bushes, { shadow: shadowSmall, cell: 300 });
  const flowerGA = mergeGeos([inRegion(new THREE.PlaneGeometry(0.7, 0.7), REG.hibiscus)]), flowerGB = mergeGeos([inRegion(new THREE.PlaneGeometry(0.6, 0.6), REG.orchid)]);
  scatter(group, flowerGA, mats.cards, flowersA, { cell: 300 });
  scatter(group, flowerGB, mats.cards, flowersB, { cell: 300 });
  scatter(group, grassG, mats.bush, grass, { cell: 300 });
  scatter(group, rockG, mats.boulder, rocks, { shadow: hiQ, cell: 400 });
  const vineMat = foliageMat(atlas, [0, 0, 0], 0.03);
  scatter(group, vineG, vineMat, vineSpots.filter(() => r() < Math.max(0.5, dens)).map((v) => ({ x: v.x, y: v.y, z: v.z, ry: v.ry, s: 1, sx: 1.4, sy: v.len, sz: 1.4, c: tint(0.8, 1.1) })), { cell: 500 });

  // =================================================================== FLAMES (one draw call for all fires)
  const flameMat = billboardMat(FLAME_FRAG, { additive: true, fog: false });
  const flameGeo = new THREE.PlaneGeometry(1, 1); flameGeo.translate(0, 0.5, 0);
  scatter(group, flameGeo, flameMat, flameItems, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 5));
  const glowMat = new THREE.SpriteMaterial({ map: TX.glowDot(), color: 0xff7a20, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const gI of glowItems) { const sp = new THREE.Sprite(glowMat); sp.position.set(gI.x, gI.y, gI.z); sp.scale.set(gI.sx, gI.sy, 1); group.add(sp); }

  // =================================================================== DISTANT JUNGLE HILLS (own mountain ring, no snow)
  {
    let mx = 0, mz = 0; for (let i = 0; i < T.N; i++) { mx += T.X[i]; mz += T.Z[i]; } mx /= T.N; mz /= T.N;
    const Rr = Math.min(1250, gfx.view * 0.86), segs = 300, rows = 14, hr = rng(66);
    const peaks = []; for (let i = 0; i < 40; i++) peaks.push([hr() * Math.PI * 2, 0.02 + hr() * 0.07, 60 + hr() * 190, hr() < 0.35]);
    const ridge = (a) => { let H = 40; for (const [pa, w, ph, karst] of peaks) { let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); H += ph * (karst ? Math.exp(-((d / (w * 0.6)) ** 4)) : Math.exp(-((d / w) ** 2))); } return H + Math.abs(Math.sin(a * 41)) * 14 + Math.sin(a * 97) * 6; };
    const pos = [], col = [], idx = [], dark = new THREE.Color(0x1f4a1c), green = new THREE.Color(0x3c7a2c), rockC = new THREE.Color(0x7a8a6a), haze = new THREE.Color(0xa4c8b0), c = new THREE.Color();
    for (let i = 0; i <= segs; i++) { const a = i / segs * Math.PI * 2, H = ridge(a); for (let j = 0; j <= rows; j++) { const t = j / rows, y = -30 + H * Math.pow(t, 0.8), rad = Rr + (1 - t) * -140 + Math.sin(a * 13 + j) * 8; pos.push(mx + Math.sin(a) * rad, y, mz + Math.cos(a) * rad); const st = Math.sin(a * 211 + j * 3.1) * 0.5 + 0.5; c.copy(dark).lerp(green, st * 0.7 + t * 0.3); if (y > 120 && st > 0.6) c.lerp(rockC, 0.4); c.lerp(haze, 0.42 + (1 - t) * 0.1); col.push(c.r, c.g, c.b); } }
    const W = rows + 1; for (let i = 0; i < segs; i++) for (let j = 0; j < rows; j++) { const a = i * W + j, b = a + 1, cc = a + W, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, emissive: 0x3a5a40, emissiveIntensity: 0.2 })); m.renderOrder = -5; group.add(m);
  }

  // =================================================================== WILDLIFE
  // parrots: body + two wings that flap in the shader; the CPU only moves them around their circles
  const birdGeo = (() => {
    const body = new THREE.OctahedronGeometry(0.3, 0); body.scale(0.8, 0.8, 2.4);
    const tail = new THREE.PlaneGeometry(0.3, 1.0); tail.rotateX(-Math.PI / 2); tail.translate(0, 0, -1.0);
    const wings = []; for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(1.2, 0.55); w.rotateX(-Math.PI / 2); w.translate(s * 0.72, 0.05, 0.05); wings.push(w); }
    return mergeGeos([body, tail, ...wings]);
  })();
  const birdMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, side: THREE.DoubleSide });
  birdMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ax = abs(position.x); if (ax > 0.13) { float a = sin(time * 9.0 + float(gl_InstanceID) * 1.7) * 0.75; transformed.y += (ax - 0.13) * sin(a); transformed.x = sign(position.x) * (0.13 + (ax - 0.13) * cos(a)); }"); };
  birdMat.customProgramCacheKey = () => "jungleBird";
  const birds = [], birdCols = [0xe02828, 0x1e6ae0, 0xf6c21c, 0x2aa84a, 0xff7a1a];
  const flock = (x, z, R2, h, n) => { for (let k = 0; k < n; k++) birds.push({ cx: x + (r() - 0.5) * 20, cz: z + (r() - 0.5) * 20, R: R2 * (0.7 + r() * 0.6), h: h + (r() - 0.5) * 10, sp: (6 + r() * 4) * (k % 2 ? 1 : 1), ph: r() * 6.28, col: birdCols[k % birdCols.length] }); };
  { const f = T.frameAt(sArch, 0); flock(f.x, f.z, 45, f.y + 34, 7); }
  flock(...P(400, 150), 80, 70, 9); flock(...P(100, 330), 60, 45, 6); flock(...P(260, -160), 55, 38, 6); flock(...P(-40, -120), 50, 30, 5);
  const birdIM = new THREE.InstancedMesh(birdGeo, birdMat, birds.length); birdIM.frustumCulled = false;
  birds.forEach((b, i) => birdIM.setColorAt(i, _c.set(b.col))); group.add(birdIM);
  const bp = new V3(), bq = new THREE.Quaternion(), be = new THREE.Euler(0, 0, 0, "YXZ"), bs = new V3(2.2, 2.2, 2.2), bm4 = new THREE.Matrix4();
  const moveBirds = (t) => {
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i], a = b.ph + t * b.sp / b.R;
      bp.set(b.cx + Math.cos(a) * b.R, b.h + Math.sin(t * 0.4 + b.ph) * 3, b.cz + Math.sin(a) * b.R);
      be.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), -0.35); bq.setFromEuler(be); bm4.compose(bp, bq, bs); birdIM.setMatrixAt(i, bm4);
    }
    birdIM.instanceMatrix.needsUpdate = true;
  };
  moveBirds(10);
  // butterflies: wobble around their spot and flap, all in the shader
  const flyGeo = (() => { const w = inRegion(new THREE.PlaneGeometry(0.5, 0.5), REG.fly); w.rotateX(-Math.PI / 2); return w; })();
  const flyMat = new THREE.MeshStandardMaterial({ map: atlas, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.6, emissive: 0x222222 });
  flyMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = float(gl_InstanceID) * 2.37; float a = sin(time * 15.0 + ph) * 1.1; float ax = abs(position.x); transformed.y += ax * sin(a); transformed.x = sign(position.x) * ax * cos(a); transformed += vec3(sin(time * 0.7 + ph) * 3.0, sin(time * 1.3 + ph * 2.0) * 0.6, cos(time * 0.5 + ph) * 3.0);"); };
  flyMat.customProgramCacheKey = () => "jungleFly";
  const flies = []; const flyCols = [0x40a0ff, 0xffa020, 0xffe040, 0xff60c0, 0x60ffd0];
  for (let k = 0; k < Math.round(90 * Math.max(0.5, gfx.particles)); k++) { const s = r() * L, side = r() < 0.5 ? -1 : 1, i = Math.floor(s / T.ds) % T.N; T.frameAt(s, side * (T.HW[i] + 2 + r() * 8), F); flies.push({ x: F.x, y: F.y + 1.2 + r() * 1.8, z: F.z, ry: r() * 6.28, s: 1.2, c: flyCols[k % flyCols.length] }); }
  scatter(group, flyGeo, flyMat, flies, { noCull: true, receive: false });

  // ---- shared wood/log pieces from the rope bridge + easter egg (logs were collected above)
  scatter(group, logGeo, mats.wood, logItems.splice(0), { cell: 2000 });

  return {
    group, gantry, excite: { value: 0 }, people: 0, screen: null,
    update(t) { moveBirds(t); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const l of lights) l.dispose && l.dispose(); },
  };
}
