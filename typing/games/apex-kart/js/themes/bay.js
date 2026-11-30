// Buccaneer Bay — everything you see around the road on the seaside track.
// The land is reshaped here into a sunny coast: the sea (with moving waves and white foam where it meets
// the sand) fills a harbour, a channel and the open ocean; the ground slopes down to sandy beaches.
// Around the road: a colourful harbour village, market stalls and bunting, wooden jetties with moored
// sailing ships, a long wooden pier the road runs over (rope-and-post barriers), a palm beach with
// umbrellas, a natural rock arch, a glittering treasure cave with glowing crystals, seagulls, a ship
// sailing slowly across the bay, little islands and green hills far away.
// Speed tricks: every repeated thing is an InstancedMesh or merged into one mesh per material, the water
// is ONE big flat shape whose waves are drawn by a shader, and wings/flags/leaves move in shaders.
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "../textures.js";
import { TIME, at, mergeGeos } from "../scenery.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const CACHE = {}; // painted textures are kept, so a second visit loads faster

// =====================================================================================================
// THE COAST: where the sea is. Each oval = [x, z, radius x, radius z, beach width in metres]
// (track units, multiplied by the track's scale). The harbour sits inside the loop, a channel joins it to
// the open sea in the north (the road crosses it on the long pier), and the ocean fills the east.
// =====================================================================================================
const SEA = [
  [100, 10, 62, 118, 20],    // the harbour (ships moor here)
  [140, 200, 62, 85, 14],    // channel under the long pier
  [200, 470, 330, 225, 30],  // north bay
  [320, 1000, 700, 600, 30], // far north ocean
  [820, -60, 520, 700, 30],  // the open ocean beside the palm beach
];
// signed distance (metres) from a point to the nearest shore: negative = in the sea. A little wobble
// makes the coastline look natural instead of perfectly oval. Returns [distance, beach width].
function makeCoast(sc) {
  const ov = SEA.map((o) => [o[0] * sc, o[1] * sc, o[2] * sc, o[3] * sc, o[4]]);
  return (x, z) => {
    let best = 1e9, bw = 24;
    for (const [cx, cz, rx, rz, w] of ov) {
      const dx = x - cx, dz = z - cz, k = Math.sqrt((dx / rx) ** 2 + (dz / rz) ** 2), dist = Math.hypot(dx, dz);
      const D = k < 1e-4 ? -Math.min(rx, rz) : dist * (1 - 1 / k);
      if (D < best) { best = D; bw = w; }
    }
    best += Math.sin(x * 0.031 + 1.3) * Math.sin(z * 0.027 + 0.4) * 4 + Math.sin(x * 0.071 + z * 0.053) * 2;
    return [best, bw];
  };
}

// =====================================================================================================
// PAINTING HELPERS (canvas textures)
// =====================================================================================================
function cnv(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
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
function normalOf(h, W, H, strength = 2) {
  const c = cnv(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H);
  const get = (x, y) => h[((y + H) % H) * W + (x + W) % W];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const nx = (get(x - 1, y) - get(x + 1, y)) * strength, ny = (get(x, y - 1) - get(x, y + 1)) * strength, L = Math.hypot(nx, ny, 1);
    const i = (y * W + x) * 4; img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return texOf(c, { data: true });
}
function writeRGB(W, H, R, G, B) { const c = cnv(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H); for (let k = 0; k < W * H; k++) { img.data[k * 4] = clamp(R[k], 0, 255); img.data[k * 4 + 1] = clamp(G[k], 0, 255); img.data[k * 4 + 2] = clamp(B[k], 0, 255); img.data[k * 4 + 3] = 255; } ctx.putImageData(img, 0, 0); return c; }

// ---- golden beach sand: fine grains, soft wind ripples, a few shell bits
function sandTextures() {
  if (CACHE.sand) return CACHE.sand;
  const S = 512, n = fbm(S, S, 5), fine = vnoise(S, S, 256, 256, 6), rip = fbm(S, S, 7, [[3, 0.6], [6, 0.4]]), r = rng(8);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, ripple = Math.sin((y + rip[k] * 90) / S * Math.PI * 2 * 18) * 0.5 + 0.5;
    const l = 0.9 + (n[k] - 0.5) * 0.16 + (fine[k] - 0.5) * 0.12 + (r() - 0.5) * 0.1 + ripple * 0.05;
    R[k] = 238 * l; G[k] = 214 * l; B[k] = 168 * l;
    if (r() < 0.004) { R[k] = 255; G[k] = 240; B[k] = 228; } // shell bits
    Hh[k] = ripple * 0.5 + fine[k] * 0.4 + r() * 0.15;
  }
  return (CACHE.sand = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2.2) });
}
// ---- deck planks (planks lie across the road; 4 m x 4 m per repeat), sun-bleached driftwood colours
function plankTexture() {
  if (CACHE.plank) return CACHE.plank;
  const S = 512, r = rng(17), c = cnv(S), ctx = c.getContext("2d");
  const grain = fbm(S, S, 5, [[6, 0.5], [12, 0.3], [24, 0.2]], 0.08);
  const img = ctx.createImageData(S, S), rows = 14, rh = S / rows, tones = [];
  for (let j = 0; j < rows; j++) tones.push([lerp(150, 196, r()), r() < 0.3 ? 0.9 : 1, Math.floor(r() * S)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const j = Math.floor(y / rh), ly = y - j * rh, [base, grey, joint] = tones[j];
    const g = grain[y * S + x], ring = 0.5 + 0.5 * Math.sin(g * 40 + ly * 0.25);
    let v = base * (0.84 + ring * 0.1 + (g - 0.5) * 0.28);
    if (ly < 2 || ly > rh - 2) v *= 0.3;
    if (Math.abs(x - joint) < 2) v *= 0.45;
    if (Math.hypot(x - ((joint + 12) % S), ly - rh * 0.3) < 2.4 || Math.hypot(x - ((joint + 12) % S), ly - rh * 0.7) < 2.4) v *= 0.5;
    const i = (y * S + x) * 4; img.data[i] = v; img.data[i + 1] = v * (0.78 * grey + (1 - grey) * 0.86); img.data[i + 2] = v * (0.58 * grey + (1 - grey) * 0.74); img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return (CACHE.plank = texOf(c));
}
// ---- general wood (posts, rails, hulls)
function woodTexture() {
  if (CACHE.wood) return CACHE.wood;
  const S = 256, grain = fbm(S, S, 8, [[4, 0.5], [8, 0.3], [16, 0.2]], 6), r = rng(3);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const g = grain[k], l = 0.8 + 0.3 * Math.sin(g * 30) * 0.5 + (r() - 0.5) * 0.08; R[k] = 168 * l; G[k] = 120 * l; B[k] = 78 * l; Hh[k] = Math.sin(g * 30) * 0.3; }
  return (CACHE.wood = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2) });
}
// ---- warm sandstone with layers (rock arch, cave, sea stacks)
function rockTexture() {
  if (CACHE.rock) return CACHE.rock;
  const S = 512, n = fbm(S, S, 61), crack = fbm(S, S, 62, [[16, 0.6], [32, 0.4]], 0.25), fine = vnoise(S, S, 128, 128, 4), r = rng(5);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, band = 0.5 + 0.5 * Math.sin(y / S * Math.PI * 2 * 9 + n[k] * 7);
    const cr = crack[k] < 0.3 ? (0.3 - crack[k]) * 2.6 : 0;
    const l = (0.8 + band * 0.1 + (n[k] - 0.5) * 0.3 + (fine[k] - 0.5) * 0.12 + (r() - 0.5) * 0.05) * (1 - cr * 0.55);
    R[k] = 236 * l; G[k] = 204 * l; B[k] = 162 * l;
    Hh[k] = band * 0.5 + n[k] * 0.4 - cr * 0.8 + fine[k] * 0.2;
  }
  return (CACHE.rock = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 3.5) });
}
// ---- roof tiles (light grey so each roof can be tinted terracotta, blue or teal)
function roofTexture() {
  if (CACHE.roof) return CACHE.roof;
  const W = 256, c = cnv(W), x = c.getContext("2d"), r = rng(44);
  x.fillStyle = "#cfcfcf"; x.fillRect(0, 0, W, W);
  for (let row = 0; row < 8; row++) for (let i = -1; i < 9; i++) {
    const cx = i * 32 + (row % 2) * 16, cy = row * 32;
    const g = x.createLinearGradient(cx, 0, cx + 32, 0); const l = 200 + r() * 40;
    g.addColorStop(0, `rgb(${l * 0.7},${l * 0.7},${l * 0.7})`); g.addColorStop(0.5, `rgb(${l},${l},${l})`); g.addColorStop(1, `rgb(${l * 0.62},${l * 0.62},${l * 0.62})`);
    x.fillStyle = g; x.fillRect(cx + 1, cy + 2, 30, 30);
    x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(cx, cy + 28, 32, 4);
  }
  return (CACHE.roof = texOf(c));
}

// ---- house atlas: plaster, 4 window styles, 2 doors, 2 awnings (u0,u1,v0,v1 rectangles)
const HA = 1024;
const HR = (x, y, w, h) => ({ u0: x / HA, u1: (x + w) / HA, v0: 1 - (y + h) / HA, v1: 1 - y / HA });
const HREG = {
  plaster: HR(8, 8, 496, 496), win: [HR(512, 0, 256, 256), HR(768, 0, 256, 256), HR(512, 256, 256, 256), HR(768, 256, 256, 256)],
  door: [HR(0, 512, 256, 512), HR(256, 512, 256, 512)], awning: [HR(512, 512, 256, 256), HR(768, 512, 256, 256)],
  stone: HR(520, 776, 240, 240), white: HR(800, 800, 160, 160),
};
function houseAtlas() {
  if (CACHE.house) return CACHE.house;
  const c = cnv(HA), x = c.getContext("2d"), r = rng(71);
  // plaster: white with soft blotches (tinted per house)
  x.fillStyle = "#f4f2ee"; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1600; i++) { x.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},${r() * 0.05})`; const s = 4 + r() * 30; x.fillRect(r() * 512, r() * 512, s, s * 0.7); }
  x.fillStyle = "rgba(0,0,0,.08)"; x.fillRect(0, 470, 512, 42); // a darker strip at the bottom (splash)
  // windows: white frame, blue glass with a sky reflection, coloured shutters, flower box
  const shutters = ["#2a7ad0", "#2aa86a", "#e0584a", "#f0b828"];
  shutters.forEach((sc, k) => {
    const ox = 512 + (k % 2) * 256, oy = Math.floor(k / 2) * 256; x.save(); x.translate(ox, oy);
    x.clearRect(0, 0, 256, 256); x.fillStyle = "rgba(0,0,0,0)"; x.fillRect(0, 0, 256, 256);
    // shutters
    for (const sx of [10, 186]) { x.fillStyle = sc; x.fillRect(sx, 30, 60, 186); x.fillStyle = "rgba(0,0,0,.25)"; for (let y = 40; y < 210; y += 12) x.fillRect(sx + 6, y, 48, 4); x.strokeStyle = "rgba(0,0,0,.35)"; x.lineWidth = 3; x.strokeRect(sx, 30, 60, 186); }
    // frame + glass
    x.fillStyle = "#fbfbf6"; x.fillRect(70, 22, 116, 202);
    const g = x.createLinearGradient(80, 32, 176, 210); g.addColorStop(0, "#9fd8ff"); g.addColorStop(0.45, "#3a7ab8"); g.addColorStop(1, "#1a3a66"); x.fillStyle = g; x.fillRect(80, 32, 96, 182);
    x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.moveTo(84, 34); x.lineTo(130, 34); x.lineTo(84, 110); x.fill();
    x.fillStyle = "#fbfbf6"; x.fillRect(125, 32, 6, 182); x.fillRect(80, 118, 96, 6);
    // flower box with red/pink flowers
    x.fillStyle = "#8a5a34"; x.fillRect(64, 216, 128, 24);
    for (let i = 0; i < 24; i++) { x.fillStyle = ["#ff4a6a", "#ff9ad0", "#ffd23a", "#ffffff"][i % 4]; x.beginPath(); x.arc(70 + r() * 116, 210 + r() * 10, 6 + r() * 4, 0, 7); x.fill(); x.fillStyle = "#3a8a2a"; x.beginPath(); x.arc(70 + r() * 116, 216 + r() * 4, 5, 0, 7); x.fill(); }
    x.restore();
  });
  // doors (arched, planked, brass knob, steps)
  ["#2a6ab8", "#c8402a"].forEach((dc, k) => {
    const ox = k * 256, oy = 512; x.save(); x.translate(ox, oy);
    x.fillStyle = "rgba(0,0,0,0)"; x.clearRect(0, 0, 256, 512);
    x.fillStyle = "#fbfbf6"; x.beginPath(); x.moveTo(30, 512); x.lineTo(30, 130); x.arc(128, 130, 98, Math.PI, 0); x.lineTo(226, 512); x.fill();
    x.fillStyle = dc; x.beginPath(); x.moveTo(46, 512); x.lineTo(46, 136); x.arc(128, 136, 82, Math.PI, 0); x.lineTo(210, 512); x.fill();
    x.fillStyle = "rgba(0,0,0,.22)"; for (let px = 46; px < 210; px += 27) x.fillRect(px, 70, 3, 442);
    x.fillStyle = "#ffd86a"; x.beginPath(); x.arc(186, 330, 9, 0, 7); x.fill();
    x.fillStyle = "#9fd8ff"; x.beginPath(); x.arc(128, 136, 50, Math.PI, 0); x.fill(); x.fillStyle = "#fbfbf6"; x.fillRect(125, 86, 6, 50);
    x.restore();
  });
  // striped awnings (scalloped edge at the bottom)
  [["#e8322a", "#ffffff"], ["#1e6ad0", "#ffffff"]].forEach(([a, b], k) => {
    const ox = 512 + k * 256, oy = 512; x.save(); x.translate(ox, oy); x.clearRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? b : a; x.fillRect(i * 32, 0, 32, 210); x.beginPath(); x.arc(i * 32 + 16, 210, 16, 0, Math.PI); x.fill(); }
    const g = x.createLinearGradient(0, 0, 0, 226); g.addColorStop(0, "rgba(0,0,0,.18)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.12)"); x.fillStyle = g; x.fillRect(0, 0, 256, 226);
    x.restore();
  });
  // stone block (plinths, steps) and plain white
  x.fillStyle = "#b8b0a0"; x.fillRect(512, 768, 256, 256);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { x.fillStyle = `hsl(36,${10 + r() * 10}%,${62 + r() * 12}%)`; x.fillRect(520 + j * 62 + (i % 2) * 30, 776 + i * 40, 58, 36); }
  x.fillStyle = "#ffffff"; x.fillRect(780, 780, 244, 244);
  return (CACHE.house = texOf(c, { clamp: true, aniso: 8 }));
}

// ---- shop sign atlas: 8 painted boards (512 x 128 each)
const SIGNS = [["CORAL CAFE", "#ff6a5a", "#fff4e0"], ["SUNNY SAILS", "#1e6ad0", "#ffe27a"], ["SHELLS & PEARLS", "#2aa8a0", "#ffffff"], ["GULL'S ICE CREAM", "#ff8ac0", "#ffffff"],
  ["MR. WATFORD ARCADE", "#0b1430", "#ffc23a"], ["FRESH FRUIT", "#3a9a3a", "#fff4a0"], ["BAY BAKERY", "#c8802a", "#fff4e0"], ["KITE SHOP", "#7a4ad0", "#ffffff"]];
function signAtlas() {
  if (CACHE.signs) return CACHE.signs;
  const c = cnv(1024, 512), x = c.getContext("2d");
  SIGNS.forEach(([t, bg, fg], k) => {
    const ox = (k % 2) * 512, oy = Math.floor(k / 2) * 128;
    x.fillStyle = "#6a4426"; x.fillRect(ox, oy, 512, 128); x.fillStyle = bg; x.fillRect(ox + 10, oy + 10, 492, 108);
    x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 3; x.strokeRect(ox + 18, oy + 18, 476, 92);
    let size = 64; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; const w = x.measureText(t).width; if (w > 440) { size = Math.floor(size * 440 / w); x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; }
    x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = size * 0.14; x.strokeStyle = "rgba(0,0,0,.45)"; x.strokeText(t, ox + 256, oy + 66); x.fillStyle = fg; x.fillText(t, ox + 256, oy + 66);
  });
  return (CACHE.signs = texOf(c, { clamp: true }));
}

// ---- flags with the original "A" emblem (4 colours side by side, 256 x 128 each) + bunting pennants
function flagAtlas() {
  if (CACHE.flags) return CACHE.flags;
  const c = cnv(1024, 256), x = c.getContext("2d");
  [["#d8202a", "#ffd23a"], ["#1e5ad0", "#ffffff"], ["#18a088", "#ffe27a"], ["#ff8a1a", "#ffffff"]].forEach(([bg, fg], k) => {
    const ox = k * 256; x.fillStyle = bg; x.fillRect(ox, 0, 256, 128);
    x.fillStyle = "rgba(255,255,255,.22)"; x.fillRect(ox, 100, 256, 12);
    x.fillStyle = fg; x.beginPath(); x.arc(ox + 128, 60, 44, 0, 7); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(ox + 128, 60, 36, 0, 7); x.fill();
    x.fillStyle = fg; x.font = 'italic 58px "Russo One", "Arial Black", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("A", ox + 129, 63);
    // bunting pennant below (triangle, bright)
    const cols = ["#ff3a3a", "#ffd23a", "#2a9aff", "#3ac85a"]; x.fillStyle = cols[k]; x.beginPath(); x.moveTo(ox + 8, 136); x.lineTo(ox + 248, 136); x.lineTo(ox + 128, 252); x.closePath(); x.fill();
    x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.moveTo(ox + 8, 136); x.lineTo(ox + 248, 136); x.lineTo(ox + 236, 148); x.lineTo(ox + 20, 148); x.fill();
  });
  return (CACHE.flags = texOf(c, { clamp: true }));
}
// ---- sails: three designs side by side (each 256 wide): red stripes, sunny yellow with a blue band, white with the A emblem
function sailTexture() {
  if (CACHE.sail) return CACHE.sail;
  const c = cnv(768, 256), x = c.getContext("2d"), r = rng(5);
  const panel = (ox) => { x.strokeStyle = "rgba(120,100,70,.25)"; x.lineWidth = 2; for (let px = ox + 21; px < ox + 256; px += 21) { x.beginPath(); x.moveTo(px, 0); x.lineTo(px, 256); x.stroke(); } };
  x.fillStyle = "#fbf6e8"; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 6; i++) if (i % 2) { x.fillStyle = "#e0342c"; x.fillRect(i * 256 / 6, 0, 256 / 6, 256); } panel(0);
  x.fillStyle = "#ffd84a"; x.fillRect(256, 0, 256, 256); x.fillStyle = "#1e6ad0"; x.fillRect(256, 96, 256, 64); x.fillStyle = "#ffffff"; x.fillRect(256, 92, 256, 6); x.fillRect(256, 158, 256, 6); panel(256);
  x.fillStyle = "#fbf6e8"; x.fillRect(512, 0, 256, 256); panel(512);
  x.fillStyle = "#1e8ac0"; x.beginPath(); x.arc(640, 128, 70, 0, 7); x.fill(); x.fillStyle = "#fbf6e8"; x.beginPath(); x.arc(640, 128, 58, 0, 7); x.fill();
  x.fillStyle = "#1e8ac0"; x.font = 'italic 96px "Russo One", "Arial Black", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("A", 642, 134);
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(120,100,60,${r() * 0.05})`; x.fillRect(r() * 768, r() * 256, 3, 3); }
  return (CACHE.sail = texOf(c, { clamp: true }));
}
// ---- hull: horizontal planks (tinted by vertex colours) with round portholes painted in a band
function hullTexture() {
  if (CACHE.hull) return CACHE.hull;
  const W = 512, H = 256, c = cnv(W, H), x = c.getContext("2d"), r = rng(9);
  x.fillStyle = "#e8e0d4"; x.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 16) { x.fillStyle = `rgba(0,0,0,${0.04 + r() * 0.06})`; x.fillRect(0, y, W, 16); x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(0, y, W, 2); for (let k = 0; k < 3; k++) x.fillRect(r() * W, y, 2, 16); }
  return (CACHE.hull = texOf(c));
}
// ---- the start arch sign (painted wood with a rope frame)
function archSign() {
  if (CACHE.archSign) return CACHE.archSign;
  const W = 1024, H = 256, c = cnv(W, H), x = c.getContext("2d"), r = rng(31);
  for (let y = 0; y < H; y += 32) { x.fillStyle = `hsl(28,${48 + r() * 10}%,${34 + r() * 8}%)`; x.fillRect(0, y, W, 32); x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(0, y, W, 3); }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.1})`; x.fillRect(r() * W, r() * H, 30 + r() * 80, 1.5); }
  // rope frame
  x.lineWidth = 14; x.strokeStyle = "#d8b878"; x.strokeRect(14, 14, W - 28, H - 28);
  x.strokeStyle = "rgba(120,80,30,.6)"; x.lineWidth = 3; for (let p = 0; p < (W + H) * 2; p += 14) { const q = p < W - 28 ? [14 + p, 14] : null; if (q) { x.beginPath(); x.moveTo(q[0], 8); x.lineTo(q[0] + 8, 20); x.stroke(); x.beginPath(); x.moveTo(q[0], H - 20); x.lineTo(q[0] + 8, H - 8); x.stroke(); } }
  x.textAlign = "center"; x.textBaseline = "middle"; let fsz = 128; x.font = 'italic 128px "Russo One", "Arial Black", sans-serif'; const tw = x.measureText("BUCCANEER BAY").width; if (tw > W * 0.78) { fsz = Math.floor(128 * W * 0.78 / tw); x.font = `italic ${fsz}px "Russo One", "Arial Black", sans-serif`; }
  x.lineWidth = 18; x.strokeStyle = "#3a1e0a"; x.strokeText("BUCCANEER BAY", W / 2, H * 0.54);
  const g = x.createLinearGradient(0, 60, 0, 200); g.addColorStop(0, "#fff2a0"); g.addColorStop(1, "#ffb81e"); x.fillStyle = g; x.fillText("BUCCANEER BAY", W / 2, H * 0.54);
  // little stars (sea stars) at the ends
  for (const sx of [70, W - 70]) { x.fillStyle = "#ff7a4a"; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 14 : 34; x.lineTo(sx + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr); } x.fill(); }
  return (CACHE.archSign = texOf(c, { clamp: true }));
}
// ---- red/white chevron board (arrow points to +u, or the other way when flip)
function chevronTexture(flip) {
  const key = "chev" + flip; if (CACHE[key]) return CACHE[key];
  const W = 256, H = 128, c = cnv(W, H), x = c.getContext("2d");
  x.fillStyle = "#ffffff"; x.fillRect(0, 0, W, H); x.strokeStyle = "#6a4426"; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, H - 10);
  x.save(); if (flip) { x.translate(W, 0); x.scale(-1, 1); }
  for (let k = 0; k < 3; k++) { const ox = 40 + k * 62; x.beginPath(); x.moveTo(ox, 22); x.lineTo(ox + 34, 22); x.lineTo(ox + 70, 64); x.lineTo(ox + 34, 106); x.lineTo(ox, 106); x.lineTo(ox + 36, 64); x.closePath(); x.fillStyle = "#e8322a"; x.fill(); }
  x.restore();
  return (CACHE[key] = texOf(c, { clamp: true }));
}

// ---- foliage atlas: palm frond, beach grass, hibiscus, leafy cluster (transparent background)
const AT = 1024;
const AR = (x, y, w, h) => ({ u0: x / AT, u1: (x + w) / AT, v0: 1 - (y + h) / AT, v1: 1 - y / AT });
const REG = { palm: AR(0, 0, 256, 1024), grass: AR(256, 0, 256, 256), hibiscus: AR(256, 256, 128, 128), cluster: AR(384, 256, 128, 128), frangi: AR(256, 384, 128, 128) };
function foliageAtlas() {
  if (CACHE.atlas) return CACHE.atlas;
  const c = cnv(AT), x = c.getContext("2d"), r = rng(123);
  const clip = (px, py, w, h, fn) => { x.save(); x.beginPath(); x.rect(px + 2, py + 2, w - 4, h - 4); x.clip(); x.translate(px, py); fn(w, h); x.restore(); };
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  clip(0, 0, 256, 1024, (w, h) => {
    const rib = (t) => [w / 2 + Math.sin(t * 2.2) * 6, h - 10 - t * (h - 30)];
    for (let i = 0; i < 110; i++) {
      const t = 0.03 + i / 110 * 0.95, [bx, by] = rib(t), len = 112 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.7) * (0.85 + r() * 0.2);
      for (const s of [-1, 1]) {
        const ang = 0.55 + t * 0.35 + (r() - 0.5) * 0.12, ex = bx + s * Math.cos(ang) * len, ey = by - Math.sin(ang) * len * 0.75;
        const hu = 88 + r() * 22, li = 34 + r() * 14 + t * 6;
        const g = x.createLinearGradient(bx, by, ex, ey); g.addColorStop(0, hsl(hu, 62, li - 8)); g.addColorStop(0.7, hsl(hu, 68, li + 8)); g.addColorStop(1, hsl(hu - 22 * (r() < 0.25), 64, li + 16));
        x.fillStyle = g; x.beginPath(); x.moveTo(bx, by - 4); x.quadraticCurveTo(bx + s * len * 0.5, by - len * 0.5 - 6, ex, ey); x.quadraticCurveTo(bx + s * len * 0.45, by - len * 0.32 + 4, bx, by + 5); x.fill();
      }
    }
    x.strokeStyle = "#b8c060"; x.lineCap = "round"; x.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const [px, py] = rib(t); x.lineWidth = 7 - t * 5; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  });
  clip(256, 0, 256, 256, (w, h) => {
    for (let i = 0; i < 60; i++) {
      const bx = w / 2 + (r() - 0.5) * 50, tx = w / 2 + (r() - 0.5) * 230, ty = 10 + r() * 120, hu = 62 + r() * 30, li = 40 + r() * 20;
      const g = x.createLinearGradient(0, h, 0, ty); g.addColorStop(0, hsl(hu, 45, li - 12)); g.addColorStop(1, hsl(hu - 10, 55, li + 16));
      x.fillStyle = g; x.beginPath(); x.moveTo(bx - 4, h); x.quadraticCurveTo(bx + (tx - bx) * 0.3, h - (h - ty) * 0.6, tx, ty); x.quadraticCurveTo(bx + (tx - bx) * 0.35, h - (h - ty) * 0.55, bx + 4, h); x.fill();
    }
  });
  clip(256, 256, 128, 128, (w, h) => {
    x.translate(w / 2, h / 2);
    for (let k = 0; k < 5; k++) { x.save(); x.rotate(k / 5 * Math.PI * 2); const g = x.createRadialGradient(0, -12, 2, 0, -26, 40); g.addColorStop(0, "#9a0030"); g.addColorStop(0.35, "#ff2a5a"); g.addColorStop(1, "#ff8aa0"); x.fillStyle = g; x.beginPath(); x.ellipse(0, -28, 25, 32, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
    x.strokeStyle = "#ffd23a"; x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(18, -26); x.stroke();
  });
  clip(384, 256, 128, 128, (w, h) => {
    for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 46, px = w / 2 + Math.cos(a) * d, py = h / 2 + Math.sin(a) * d; x.save(); x.translate(px, py); x.rotate(a + 1.2); x.fillStyle = hsl(92 + r() * 30, 55 + r() * 15, 26 + r() * 24); x.beginPath(); x.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
  });
  clip(256, 384, 128, 128, (w, h) => { // frangipani: white petals, yellow middle
    x.translate(w / 2, h / 2);
    for (let k = 0; k < 5; k++) { x.save(); x.rotate(k / 5 * Math.PI * 2); x.fillStyle = "#fffaf0"; x.beginPath(); x.ellipse(10, -26, 16, 30, 0.35, 0, Math.PI * 2); x.fill(); x.restore(); }
    const g = x.createRadialGradient(0, 0, 2, 0, 0, 26); g.addColorStop(0, "#ffc81e"); g.addColorStop(1, "rgba(255,220,80,0)"); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 26, 0, 7); x.fill();
  });
  return (CACHE.atlas = texOf(c, { clamp: true, aniso: 4 }));
}

// =====================================================================================================
// SHADERS
// =====================================================================================================
const NOISE_GLSL = `
float bh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(bh(i), bh(i+vec2(1,0)), f.x), mix(bh(i+vec2(0,1)), bh(i+vec2(1,1)), f.x), f.y); }
float bf(vec2 p){ return bn(p) * 0.55 + bn(p * 2.1 + 3.1) * 0.3 + bn(p * 4.3 + 7.7) * 0.15; }
`;

// The sea. One big flat shape; a small picture of the sea floor height (made from the land) tells the
// shader how deep the water is at each spot: turquoise in the shallows, deep blue further out, white
// foam lines that roll in toward the beach, and sparkles where the sun reflects off the waves.
function waterMat(heightTex, rect, sky) {
  const S = sky ? sky.S : null;
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
      time: { value: 0 }, hTex: { value: heightTex }, rect: { value: new THREE.Vector4(...rect) },
      sunDir: { value: sky ? sky.sunDir.clone() : new V3(0.4, 0.6, -0.6).normalize() }, sunCol: { value: new THREE.Color(S ? S.sunCol : 0xfff1d8) },
      skyCol: { value: new THREE.Color(0x9ccbee) },
    }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; uniform sampler2D hTex; uniform vec4 rect; uniform vec3 sunDir, sunCol, skyCol; varying vec3 vW;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      float wv(vec2 p, vec2 d, float k, float sp){ return sin(dot(p, d) * k + time * sp); }
      void main(){
        vec2 uv = (vW.xz - rect.xy) * rect.zw;
        float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
        float h = mix(-9.0, texture2D(hTex, clamp(uv, 0.0, 1.0)).r * 14.0 - 10.0, inside);
        float depth = max(0.0, -h);
        vec2 p = vW.xz;
        // wave normal: a few rolling swells + small ripples (analytic slopes)
        vec2 g = vec2(0.0);
        g += vec2(0.8, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 0.21 + time * 1.1) * 0.21 * 0.35;
        g += vec2(-0.4, 0.92) * cos(dot(p, vec2(-0.4, 0.92)) * 0.33 + time * 1.5) * 0.33 * 0.22;
        g += vec2(0.95, -0.3) * cos(dot(p, vec2(0.95, -0.3)) * 0.57 + time * 2.1) * 0.57 * 0.12;
        float e = 0.6, n0 = bf(p * 0.35 + time * vec2(0.18, 0.11));
        g += vec2(bf((p + vec2(e, 0.0)) * 0.35 + time * vec2(0.18, 0.11)) - n0, bf((p + vec2(0.0, e)) * 0.35 + time * vec2(0.18, 0.11)) - n0) / e * 0.9;
        float calm = mix(0.35, 1.0, smoothstep(0.0, 3.0, depth));
        vec3 N = normalize(vec3(-g.x * calm, 1.0, -g.y * calm));
        vec3 V = normalize(cameraPosition - vW);
        // colour by depth
        vec3 shallow = vec3(0.30, 0.86, 0.80), mid = vec3(0.06, 0.62, 0.72), deep = vec3(0.02, 0.30, 0.55), sandC = vec3(0.86, 0.80, 0.62);
        vec3 col = mix(shallow, mid, smoothstep(0.3, 2.2, depth));
        col = mix(col, deep, smoothstep(2.0, 7.5, depth));
        col = mix(sandC, col, smoothstep(0.0, 0.55, depth));
        // sunlight on the water + sky reflection (stronger at low angles)
        float dif = 0.75 + 0.25 * max(dot(N, sunDir), 0.0);
        col *= dif;
        float fr = 0.04 + 0.96 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        col = mix(col, skyCol, clamp(fr * 0.9, 0.0, 0.75));
        vec3 R = reflect(-V, N);
        col += sunCol * (pow(max(dot(R, sunDir), 0.0), 380.0) * 3.0 + pow(max(dot(R, sunDir), 0.0), 40.0) * 0.12);
        // foam: lines rolling toward the beach + a lacy edge right at the sand
        float nz = bf(p * 0.25 + vec2(time * 0.05, 0.0));
        float roll = fract(depth * 0.9 - time * 0.22 + nz * 0.5);
        float lines = smoothstep(0.86, 0.97, roll) * smoothstep(1.4, 0.15, depth);
        float edge = smoothstep(0.3, 0.02, depth + (nz - 0.5) * 0.25);
        float lace = smoothstep(0.45, 0.75, bf(p * 0.9 + vec2(time * 0.1, -time * 0.07))) * smoothstep(0.7, 0.1, depth);
        float foam = clamp(max(max(lines, edge), lace * 0.6) * inside, 0.0, 1.0);
        col = mix(col, vec3(0.97, 0.99, 1.0), foam * 0.88);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// leaves that sway in the wind (pivot = the point that stays still)
function foliageMat(map, pivot = [0, 0, 0], amt = 0.03, o = {}) {
  const m = new (o.lambert ? THREE.MeshLambertMaterial : THREE.MeshStandardMaterial)({ map, alphaTest: 0.42, side: THREE.DoubleSide, ...(o.lambert ? {} : { roughness: 0.72, metalness: 0 }) });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME; sh.uniforms.pivot = { value: new V3(...pivot) }; sh.uniforms.amt = { value: amt };
    sh.vertexShader = "uniform float time; uniform vec3 pivot; uniform float amt;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;
      #else
        float ph = 0.0;
      #endif
      float sw = length(position - pivot) * amt;
      transformed.x += sin(time * 1.6 + ph) * sw; transformed.z += cos(time * 1.2 + ph * 1.3) * sw * 0.6; transformed.y += sin(time * 2.4 + ph * 2.0) * sw * 0.35;
      `);
  };
  m.customProgramCacheKey = () => "bayFoliage" + (o.lambert ? "L" : "S") + pivot.join(",") + amt;
  return m;
}
// cloth that ripples (flags, bunting): the far edge (uv.x = 1 on flags) waves the most
function clothMat(map, o = {}) {
  const m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.8, alphaTest: o.alpha ? 0.5 : 0, transparent: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.vertexShader = "uniform float time;\nattribute float wave;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.31 + instanceMatrix[3].z * 0.17;
      #else
        float ph = position.x * 0.2;
      #endif
      transformed.z += sin(time * 6.0 + wave * 7.0 + ph) * 0.18 * wave + sin(time * 3.1 + ph) * 0.05 * wave;
      transformed.y += sin(time * 4.0 + wave * 5.0 + ph) * 0.06 * wave;
      `);
  };
  m.customProgramCacheKey = () => "bayCloth" + (o.alpha ? 1 : 0);
  return m;
}
// road + verge: wooden planks on the pier and on the jump ramp (up to 4 stretches of the lap)
function plankSwap(mat, plank, ranges, across, along, key) {
  const R = []; for (let k = 0; k < 4; k++) R.push(new THREE.Vector2(...(ranges[k] || [-10, -9])));
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.plankMap = { value: plank }; sh.uniforms.pR = { value: R }; sh.uniforms.uvM = { value: new THREE.Vector2(across, along) };
    sh.fragmentShader = "uniform sampler2D plankMap; uniform vec2 pR[4]; uniform vec2 uvM;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      float sAl = vMapUv.y * uvM.y; float onB = 0.0;
      for (int q = 0; q < 4; q++) onB += step(pR[q].x, sAl) * step(sAl, pR[q].y);
      if (onB > 0.5) { vec4 pk = texture2D(plankMap, vec2(vMapUv.x * uvM.x / 4.0, sAl / 4.0)); diffuseColor.rgb = pk.rgb * 0.92; }
      `);
  };
  mat.customProgramCacheKey = () => "bayPlank" + key;
}

// =====================================================================================================
// GEOMETRY HELPERS
// =====================================================================================================
function inRegion(g, Rg) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(Rg.u0, Rg.u1, uv.getX(i)), lerp(Rg.v0, Rg.v1, uv.getY(i))); return g; }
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
function place(g, pitch, yaw, x, y, z) { g.rotateX(-pitch); g.rotateY(yaw); g.translate(x, y, z); return g; }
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
// merge pieces, each with its own colour (vertex colours). Items: [geometry, colour] (extra attrs dropped)
function mergeColored(list) {
  const parts = list.map(([g, col]) => [g.index ? g.toNonIndexed() : g, new THREE.Color(col)]);
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let off = 0;
  for (const [g, col] of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count; P.set(g.attributes.position.array, off * 3); N.set(g.attributes.normal.array, off * 3); if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), off * 2);
    const vc = g.attributes.color;
    for (let i = 0; i < c; i++) { if (vc) { C[(off + i) * 3] = vc.getX(i) * col.r; C[(off + i) * 3 + 1] = vc.getY(i) * col.g; C[(off + i) * 3 + 2] = vc.getZ(i) * col.b; } else { C[(off + i) * 3] = col.r; C[(off + i) * 3 + 1] = col.g; C[(off + i) * 3 + 2] = col.b; } }
    off += c;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.setAttribute("color", new THREE.BufferAttribute(C, 3)); out.computeBoundingSphere();
  return out;
}
// many copies of one shape, grouped into map squares so off-screen squares are skipped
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
// matrix for a unit box/cylinder (along local z) stretched from point a to point b
function beamM(a, b, w, h) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1e-3;
  const Z = new V3(dx / len, dy / len, dz / len); let X = new V3(0, 1, 0).cross(Z); if (X.lengthSq() < 1e-6) X.set(1, 0, 0); X.normalize(); const Y = new V3().crossVectors(Z, X);
  const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(w), Y.multiplyScalar(h), Z.multiplyScalar(len)); m.setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return m;
}
// a strip that follows the track: sect(k) gives the cross-section [[d, y], ...] (d = sideways, + = right)
function ribbon(T, from, to, step, sect, o = {}) {
  const pos = [], uv = [], idx = []; let row = 0, R = 0;
  for (let i = from; i <= to; i += step) {
    const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], b = T.BANK[k];
    const pts = sect(k, i); R = pts.length;
    pts.forEach(([d, y], j) => { pos.push(T.X[k] + rx * d, T.Y[k] + d * b + y, T.Z[k] + rz * d); uv.push(o.u ? o.u(j, R) : j / (R - 1), i * T.ds / (o.vScale || 1)); });
    if (row) { const p0 = (row - 1) * R, p1 = row * R; for (let j = 0; j < R - 1; j++) o.flip ? idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j) : idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
    row++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// =====================================================================================================
// SHAPES
// =====================================================================================================
function palmShape(H, lean, seed) {
  const r = rng(seed), path = (t) => [lean * H * Math.pow(t, 1.7), H * t, Math.sin(t * 3) * 0.04 * H];
  const trunk = tube(path, (t) => (0.32 - 0.12 * t) * (t < 0.1 ? 1 + (0.1 - t) * 6 : 1), 12, 7, H / 2.2);
  const top = path(1), parts = [trunk];
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; parts.push(at(new THREE.SphereGeometry(0.22, 7, 5), top[0] + Math.cos(a) * 0.3, top[1] - 0.45, top[2] + Math.sin(a) * 0.3)); } // coconuts
  const fronds = [], n = 11;
  for (let i = 0; i < n; i++) {
    const yaw = i / n * Math.PI * 2 + (r() - 0.5) * 0.35, low = i % 2, len = 4.4 + r() * 1.6;
    fronds.push(place(leafStrip(len, 2.0, 1.2, 3.2 + low * 0.8, 7, REG.palm, 0.2), (low ? -0.05 : 0.32) + r() * 0.2, yaw, top[0], top[1], top[2]));
  }
  for (let i = 0; i < 3; i++) fronds.push(place(leafStrip(3.2, 1.4, 1.6, 0.9, 5, REG.palm, 0.15), 1.0 + r() * 0.2, i * 2.1 + r(), top[0], top[1], top[2]));
  return { trunk: mergeGeos(parts), crown: mergeGeos(fronds), top };
}
function crossQuads(w, h, Rg, n = 3) { const parts = []; for (let i = 0; i < n; i++) { const p = inRegion(new THREE.PlaneGeometry(w, h), Rg); p.translate(0, h / 2, 0); p.rotateY(i / n * Math.PI); parts.push(p); } return mergeGeos(parts); }
// a cloth quad (flag) of w x h that hangs from its left edge at the origin; "wave" grows to the right
function flagGeo(w, h, cell, segs = 8) {
  const g = new THREE.PlaneGeometry(w, h, segs, 2); g.translate(w / 2, -h / 2, 0);
  const uv = g.attributes.uv, wave = new Float32Array(uv.count);
  for (let i = 0; i < uv.count; i++) { wave[i] = uv.getX(i); uv.setXY(i, (cell + uv.getX(i)) / 4, 0.5 + uv.getY(i) * 0.5); }
  g.setAttribute("wave", new THREE.BufferAttribute(wave, 1)); return g;
}

// ---- a sailing ship (bow toward +z, waterline at y = 0). Returns geometries to share between copies.
function shipGeometry(design, seed) {
  const r = rng(seed), L = 34, B = 8.4, parts = [], hullCol = [[0x4a2e1a, 0x2a8ad0, 0xffd23a], [0x3a2416, 0xd8302a, 0xffffff], [0x4a2e1a, 0x1ea08a, 0xffd23a]][design];
  // hull: stations along the length; each a U-shaped section from the left rail, down the keel, to the right rail
  const NS = 22, NC = 12, pos = [], uv = [], col = [], idx = [];
  const halfW = (t) => B / 2 * Math.pow(Math.sin(Math.PI * clamp(0.04 + t * 0.92, 0, 1)), 0.55) * (t < 0.2 ? 0.92 + t * 0.4 : 1);
  const deckY = (t) => 3.0 + Math.pow(Math.abs(t - 0.45) * 2, 2) * 1.4 + (t < 0.18 ? (0.18 - t) * 9 : 0);
  const c0 = new THREE.Color(hullCol[0]), c1 = new THREE.Color(hullCol[1]), c2 = new THREE.Color(hullCol[2]), cw = new THREE.Color(0xf4efe2), tmp = new THREE.Color();
  for (let i = 0; i <= NS; i++) {
    const t = i / NS, z = (t - 0.5) * L, w = Math.max(0.12, halfW(t)), top = deckY(t), keel = -2.4 * Math.pow(Math.sin(Math.PI * clamp(t * 1.05, 0, 1)), 0.4);
    for (let j = 0; j <= NC; j++) {
      const a = j / NC * Math.PI; // 0 = left rail, PI/2 = keel, PI = right rail
      const sx = -Math.cos(a), sy = Math.sin(a), y = lerp(top, keel, Math.pow(sy, 1.6)), xx = sx * w * (1 - 0.18 * Math.pow(sy, 3)) * (y > 0 ? 1 + y * 0.012 : 1);
      pos.push(xx, y, z); uv.push(t * 6, y / 3);
      // colours: rail band, a painted stripe, dark wood, cream below the waterline (hidden)
      if (y > top - 0.45) tmp.copy(c2); else if (y > top - 1.6 && y < top - 0.7) tmp.copy(c1); else if (y < 0.2) tmp.copy(cw); else tmp.copy(c0);
      col.push(tmp.r, tmp.g, tmp.b);
    }
    if (i) for (let j = 0; j < NC; j++) { const a = (i - 1) * (NC + 1) + j, b = i * (NC + 1) + j; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const hull = new THREE.BufferGeometry(); hull.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hull.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); hull.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); hull.setIndex(idx); hull.computeVertexNormals();
  // the hull is seen from outside: make it double sided by adding a flipped copy (inside walls look like bulwarks)
  parts.push([hull, 0xffffff]);
  // deck: a flat plank floor slightly below the rail
  const deck = []; for (let i = 0; i <= NS; i++) { const t = i / NS, z = (t - 0.5) * L, w = Math.max(0.1, halfW(t) * 0.97), y = deckY(t) - 0.7; deck.push([w, y, z]); }
  { const dp = [], du = [], di = []; deck.forEach(([w, y, z], i) => { dp.push(-w, y, z, w, y, z); du.push(0, z / 3, 1.2, z / 3); if (i) { const a = (i - 1) * 2, b = i * 2; di.push(a, b, a + 1, a + 1, b, b + 1); } }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(du, 2)); g.setIndex(di); g.computeVertexNormals(); parts.push([g, 0xc8a070]); }
  // stern cabin (back = -z) with gold trim and windows (light boxes)
  parts.push([at(new THREE.BoxGeometry(B * 0.82, 2.6, 6.5), 0, deckY(0.1) + 0.2, -L * 0.5 + 4.6), hullCol[1]]);
  parts.push([at(new THREE.BoxGeometry(B * 0.9, 0.35, 7.0), 0, deckY(0.1) + 1.6, -L * 0.5 + 4.6), hullCol[2]]);
  for (let k = 0; k < 4; k++) parts.push([at(new THREE.BoxGeometry(0.9, 0.9, 0.1), (k - 1.5) * 1.6, deckY(0.1), -L * 0.5 + 1.3), 0xfff0b0]);
  // masts, yards (cross poles), crow's nest, bowsprit
  const masts = [[-6, 21], [3, 25], [11, 18]], sails = [], flags = [], rig = [];
  for (const [mz, mh] of masts) {
    const y0 = deckY(mz / L + 0.5) - 0.7;
    parts.push([at(new THREE.CylinderGeometry(0.22, 0.34, mh, 8), 0, y0 + mh / 2, mz), 0x7a5030]);
    parts.push([at(new THREE.CylinderGeometry(1.0, 0.8, 0.8, 10, 1, true), 0, y0 + mh * 0.72, mz), 0x6a4428]);
    const yards = [[0.32, 1.0], [0.56, 0.82], [0.8, 0.62]];
    yards.forEach(([f, wk], yi) => {
      const yy = y0 + mh * f, yw = 8.5 * wk;
      const yard = new THREE.CylinderGeometry(0.12, 0.12, yw, 6); yard.rotateZ(Math.PI / 2); yard.translate(0, yy + (yi < 2 ? mh * 0.2 : mh * 0.13), mz); parts.push([yard, 0x6a4428]);
      // sail hanging below the yard, billowing forward
      const sh = (yi < 2 ? mh * 0.2 : mh * 0.13) * 0.95, sw = yw * 0.94, sg = new THREE.PlaneGeometry(sw, sh, 6, 5), p = sg.attributes.position, u = sg.attributes.uv;
      for (let i = 0; i < p.count; i++) { const ux = p.getX(i) / sw * 2, vy = p.getY(i) / sh + 0.5; p.setZ(i, (1 - ux * ux) * (0.4 + 1.6 * Math.sin(Math.PI * vy * 0.9 + 0.1)) * 0.8); u.setX(i, (design + u.getX(i) * 0.98 + 0.01) / 3); }
      sg.computeVertexNormals(); sg.translate(0, yy + sh / 2, mz + 0.35); sails.push(sg);
    });
    // pennant flag on the top
    const fg = flagGeo(3.6, 1.8, (design + masts.indexOf(masts.find((m) => m[0] === mz))) % 4); fg.translate(0.15, y0 + mh + 0.4, mz); fg.rotateY(0); flags.push(fg);
    // rigging lines from the mast top to the rails
    for (const s of [-1, 1]) for (const dz of [-2.4, 0, 2.4]) rig.push(0, y0 + mh * 0.95, mz, s * halfW(clamp((mz + dz) / L + 0.5, 0, 1)) * 0.95, deckY((mz + dz) / L + 0.5) - 0.1, mz + dz);
  }
  const bs = new THREE.CylinderGeometry(0.14, 0.24, 10, 6); bs.rotateX(Math.PI / 2 - 0.35); bs.translate(0, deckY(1) + 1.4, L / 2 + 3.4); parts.push([bs, 0x7a5030]);
  rig.push(0, deckY(1) + 3.2, L / 2 + 8, 0, 25 + deckY(0.6), 3); rig.push(0, 25 + deckY(0.6), 3, 0, 21 + deckY(0.32), -6);
  // jib sail (triangle) in front
  { const jg = new THREE.BufferGeometry(); const top = [0, 25 + deckY(0.6) - 3, 4], a = [0, deckY(1) + 1.6, L / 2 + 6.5], b = [0, deckY(1) - 0.2, L / 2 - 1]; jg.setAttribute("position", new THREE.Float32BufferAttribute([...top, ...a, ...b], 3)); jg.setAttribute("uv", new THREE.Float32BufferAttribute([(design + 0.5) / 3, 0.95, (design + 0.95) / 3, 0.1, (design + 0.05) / 3, 0.1], 2)); jg.computeVertexNormals(); sails.push(jg); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rig, 3));
  return { body: mergeColored(parts), sails: mergeGeos(sails), flags: mergeGeos(flags), rig: rg, flagWave: true };
}

// =====================================================================================================
// TRACK SURFACE (called before build)
// =====================================================================================================
function featureRanges(T) {
  const coast = makeCoast(T.def.scale || 1), N = T.N, wet = new Uint8Array(N);
  for (let i = 0; i < N; i++) if (coast(T.X[i], T.Z[i])[0] < 10) wet[i] = 1;
  // grow each wet stretch a little so the pier reaches dry land at both ends
  const dock = new Uint8Array(N); for (let i = 0; i < N; i++) if (wet[i]) for (let k = -14; k <= 14; k++) dock[(i + k + N) % N] = 1;
  const ranges = []; let a = -1;
  for (let i = 0; i <= N; i++) { const on = i < N && dock[i]; if (on && a < 0) a = i; if (!on && a >= 0) { ranges.push([a * T.ds, i * T.ds]); a = -1; } }
  const j = T.jumps[0]; const jump = j ? [j.i0 * T.ds - 6, (j.i0 + j.len) * T.ds + 0.5] : [-10, -9];
  return { dock, docks: ranges, jump, coast };
}
export function surface(gfx, T) {
  const { docks, jump } = featureRanges(T), plank = plankTexture(), rep = 20;
  const A = TX.asphalt(gfx.scale);
  const roadMaterial = new THREE.MeshStandardMaterial({ map: A.map, normalMap: A.normalMap, roughnessMap: A.roughnessMap, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 1, metalness: 0, color: 0xfff2e4, envMapIntensity: 0.6 });
  plankSwap(roadMaterial, plank, [...docks.slice(0, 3), jump], T.halfWidth * 2, rep, "R");
  const sand = sandTextures();
  const vergeMaterial = new THREE.MeshStandardMaterial({ map: sand.map, normalMap: sand.normalMap, roughness: 0.95, color: 0xfff6ea });
  plankSwap(vergeMaterial, plank, docks.slice(0, 4), 8, 8, "V");
  return { roadMaterial, roadRepeat: rep, vergeMaterial, walls: false };
}

// =====================================================================================================
// BUILD THE WORLD
// =====================================================================================================
export function build(scene, T, terrain, gfx, sky) {
  const group = new THREE.Group(); scene.add(group);
  const r = rng(777), sc = T.def.scale || 1, P = (x, z) => [x * sc, z * sc];
  const L = T.length, F = {}, runMax = Math.max(...T.runoff);
  const hiQ = gfx.shadows >= 2048, dens = gfx.trees, lowQ = !gfx.shadows;
  const { dock, docks, jump, coast } = featureRanges(T);
  const onDock = (s) => dock[Math.floor(T.wrapS(s) / T.ds) % T.N] === 1;
  const sOf = (x, z) => T.atOf({ near: [x, z] }) * L;
  const iOf = (s) => Math.floor(T.wrapS(s) / T.ds) % T.N;
  const wallD = (s, side) => { const i = iOf(s); return T.HW[i] + (side < 0 ? T.runoff[0] : T.runoff[1]); };
  const trackDist = (x, z) => { const i = T.nearest(x, z, -1); return Math.hypot(x - T.X[i], z - T.Z[i]) - T.HW[i]; };

  // ---- bright seaside air
  if (scene.fog) { scene.fog.color.set(0xcfe6f4); scene.fog.near = 200; scene.fog.far = Math.min(scene.fog.far * 1.1, 2600); }
  if (sky && sky.hemi) { sky.hemi.groundColor.set(0x8a9a6a); }
  if (sky && sky.mat) { sky.mat.uniforms.hor.value.set(0xcfe8f6); }

  // =================================================================== RESHAPE THE LAND INTO A COAST
  const geo = terrain.mesh.geometry, pa = geo.attributes.position, nV = pa.count;
  const size = geo.parameters.width, res = geo.parameters.widthSegments, ox = terrain.mesh.position.x, oz = terrain.mesh.position.z;
  const heights = new Float32Array(nV), sandW = new Float32Array(nV), colA = geo.attributes.color;
  // features that need special ground: the cave hill (filled in later) — nothing here yet
  for (let i = 0; i < nV; i++) {
    const x = pa.getX(i) + ox, z = pa.getZ(i) + oz, h0 = pa.getY(i);
    const [D, W] = coast(x, z);
    let cap = D < 0 ? Math.max(-9, -0.45 + D * 0.12) : D < W ? 0.18 + (D / W) * 1.5 : 1.68 + (D - W) * 0.22;
    let h = Math.min(h0, cap);
    if (D > 1) h = Math.max(h, 0.2);
    // keep the ground under the road and fences (except on the pier, where the sea runs underneath)
    const ti = T.nearest(x, z, -1), dist = Math.hypot(x - T.X[ti], z - T.Z[ti]) - T.HW[ti];
    if (!dock[ti]) { const keep = 1 - sstep(runMax + 3, runMax + 16, dist); h = lerp(h, h0, keep); }
    heights[i] = h; pa.setY(i, h);
    // sand on the beaches (with a ragged edge), wet darker sand at the water line
    const edgeN = Math.sin(x * 0.11) * Math.cos(z * 0.09) * 3 + Math.sin(x * 0.03 + z * 0.04) * 4;
    const sw = 1 - sstep(W * 0.85 + edgeN, W * 1.35 + 6 + edgeN, D);
    sandW[i] = h < 6 ? sw : sw * clamp(1 - (h - 6) / 3, 0, 1);
    if (sandW[i] > 0) { const wet = 1 - sstep(0.0, 4, D); const cS = new THREE.Color(0xfff1d6).lerp(new THREE.Color(0xc8b08a), wet * 0.8); colA.setXYZ(i, lerp(colA.getX(i), cS.r, sandW[i]), lerp(colA.getY(i), cS.g, sandW[i]), lerp(colA.getZ(i), cS.b, sandW[i])); }
  }
  pa.needsUpdate = true; colA.needsUpdate = true; geo.setAttribute("sandw", new THREE.BufferAttribute(sandW, 1)); geo.computeVertexNormals(); geo.computeBoundingSphere();
  const heightAt = (x, z) => {
    const fx = ((x - ox) / size + 0.5) * res, fz = ((z - oz) / size + 0.5) * res;
    const ix = clamp(Math.floor(fx), 0, res - 1), iz = clamp(Math.floor(fz), 0, res - 1), tx = clamp(fx - ix, 0, 1), tz = clamp(fz - iz, 0, 1), Wd = res + 1;
    const a = heights[iz * Wd + ix], b = heights[iz * Wd + ix + 1], c = heights[(iz + 1) * Wd + ix], d = heights[(iz + 1) * Wd + ix + 1];
    return (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;
  };
  terrain.heightAt = heightAt;
  const groundAt = (x, z) => Math.max(heightAt(x, z), 0); // the sea surface counts as ground for floating things
  // terrain material: grass blended with sand where "sandw" says so
  {
    const sand = sandTextures(), mat = terrain.mesh.material, smap = sand.map.clone(); smap.repeat.copy(mat.map.repeat); smap.needsUpdate = true;
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.sandMap = { value: smap };
      sh.vertexShader = "attribute float sandw;\nvarying float vSand;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vSand = sandw;");
      sh.fragmentShader = "uniform sampler2D sandMap;\nvarying float vSand;\n" + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
        vec3 grassC = diffuseColor.rgb * 3.4; vec3 sandC = texture2D(sandMap, vMapUv * 1.7).rgb * 1.05;
        diffuseColor.rgb = mix(grassC, sandC, smoothstep(0.15, 0.85, vSand));
        `);
    };
    mat.customProgramCacheKey = () => "baySandTerrain"; mat.needsUpdate = true;
  }

  // =================================================================== THE SEA
  {
    const Wd = res + 1, data = new Uint8Array(Wd * Wd * 4);
    for (let i = 0; i < nV; i++) { const v = clamp((heights[i] + 10) / 14, 0, 1) * 255; data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255; }
    const ht = new THREE.DataTexture(data, Wd, Wd, THREE.RGBAFormat); ht.magFilter = ht.minFilter = THREE.LinearFilter; ht.needsUpdate = true;
    // texel centres: world x = ox - size/2 + ix * size/res  ->  uv = (ix + 0.5) / Wd
    const cell = size / res, x0 = ox - size / 2 - cell / 2, z0 = oz - size / 2 - cell / 2, span = cell * Wd;
    const wm = waterMat(ht, [x0, z0, 1 / span, 1 / span], sky);
    const g = new THREE.CircleGeometry(5200, 96); g.rotateX(-Math.PI / 2);
    const sea = new THREE.Mesh(g, wm); sea.position.set(ox, 0.0, oz); sea.renderOrder = -1; group.add(sea);
  }

  // =================================================================== MATERIALS
  const woodT = woodTexture(), rockT = rockTexture(), atlas = foliageAtlas(), hAtlas = houseAtlas();
  const mats = {
    wood: new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normalMap, roughness: 0.85 }),
    darkWood: new THREE.MeshStandardMaterial({ map: woodT.map, color: 0x8a7a6a, roughness: 0.9 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.6 }),
    rope: new THREE.MeshStandardMaterial({ color: 0xd2b47a, roughness: 0.95 }),
    rock: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.93, vertexColors: true }),
    rockD: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.93, vertexColors: true, side: THREE.DoubleSide }),
    boulder: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, roughness: 0.95 }),
    paint: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, vertexColors: true }),
    plain: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }),
    house: new THREE.MeshStandardMaterial({ map: hAtlas, vertexColors: true, roughness: 0.85, alphaTest: 0.4, side: THREE.DoubleSide }),
    roof: new THREE.MeshStandardMaterial({ map: roofTexture(), vertexColors: true, roughness: 0.75, side: THREE.DoubleSide }),
    palmTrunk: new THREE.MeshStandardMaterial({ color: 0x9a8064, roughness: 0.9 }),
    leaves: foliageMat(atlas, [0, 0, 0], 0.03),
    cards: foliageMat(atlas, [0, 0, 0], 0.006),
    far: foliageMat(atlas, [0, 0, 0], 0.0, { lambert: true }),
    glowWarm: new THREE.MeshStandardMaterial({ color: 0xfff0c0, emissive: 0xffc060, emissiveIntensity: 1.6, roughness: 0.4 }),
    cloth: clothMat(flagAtlas()),
    pennant: (() => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.8 }); m.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23; float wv = max(0.0, -position.y); transformed.z += sin(time * 5.0 + ph) * 0.35 * wv; transformed.x += sin(time * 3.3 + ph * 1.7) * 0.12 * wv;"); }; m.customProgramCacheKey = () => "bayPennant"; return m; })(),
  };
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const logGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); logGeo.rotateX(Math.PI / 2);
  const ropeGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 5); ropeGeo.rotateX(Math.PI / 2);

  // keep-out spots for plants and props: [x, z, radius]
  const avoid = [], caveTop = [];
  const blocked = (x, z, rad = 0) => { for (const a of avoid) if (Math.hypot(x - a[0], z - a[1]) < a[2] + rad) return true; return false; };

  // key places along the lap (metres from the start line)
  const sArch = sOf(299, -78), sCaveA = sOf(287, -128), sCaveB = sOf(236, -196);
  const inCave = (s) => { s = T.wrapS(s); return s > sCaveA - 2 && s < sCaveB + 2; };
  const nearStart = (s) => { s = T.wrapS(s); return s < 3 || s > L - 3; };

  // =================================================================== THE LONG PIER (road over the water)
  const postItems = [], railItems = [], ropeItems = [], pileItems = [], beamItems = [], lanternItems = [], ringItems = [], capItems = [];
  for (const [s0, s1] of docks) {
    // deck edge boards + underside
    const i0 = Math.floor(s0 / T.ds), i1 = Math.ceil(s1 / T.ds);
    const fas = ribbon(T, i0, i1, 2, (k) => { const dl = -(T.HW[k] + T.runoff[0] + 0.7), dr = T.HW[k] + T.runoff[1] + 0.7; return [[dl, 0.05], [dl, -0.75], [dr, -0.75], [dr, 0.05]]; }, { vScale: 4, u: (j) => [0, 0.2, 0.8, 1][j] });
    const fm = new THREE.Mesh(fas, new THREE.MeshStandardMaterial({ map: woodT.map, color: 0xb89a7a, roughness: 0.9, side: THREE.DoubleSide })); fm.receiveShadow = true; group.add(fm);
    for (let s = s0; s <= s1; s += 4) {
      const wl = wallD(s, -1) + 0.5, wr = wallD(s, 1) + 0.5;
      const a = T.frameAt(s, -wl), b = T.frameAt(s, wr);
      beamItems.push({ m: beamM([a.x, a.y - 0.95, a.z], [b.x, b.y - 0.95, b.z], 0.35, 0.4) });
      for (const d of [-wl, -wl * 0.45, wl * 0.45 * (wr / wl), wr]) {
        T.frameAt(s, d, F); const gy = heightAt(F.x, F.z);
        if (F.y - gy > 0.9) pileItems.push({ m: beamM([F.x, Math.min(gy, -0.5) - 1.5, F.z], [F.x, F.y - 0.7, F.z], 0.55, 0.55) });
      }
    }
  }

  // =================================================================== BARRIERS
  // on the pier and in the cave: chunky posts with two swinging ropes; on land: a white wooden fence
  const fenceRails = [];
  for (const side of [-1, 1]) {
    let prev = null, prevKind = null, n = 0;
    for (let s = 0; s <= L; s += 3) {
      const wd = wallD(s, side) + 0.3, f = T.frameAt(s, side * wd), kind = onDock(s) ? "dock" : inCave(s) ? "cave" : "land";
      if (nearStart(s)) { prev = null; continue; }
      const top = f.y + (kind === "land" ? 1.15 : 1.25);
      if (kind === "land") {
        const ground = Math.min(heightAt(f.x, f.z), f.y) - 0.4;
        postItems.push({ m: beamM([f.x, ground, f.z], [f.x, top, f.z], 0.22, 0.22) });
        if (prev && prevKind === "land") for (const h of [0.5, 0.98]) fenceRails.push({ m: beamM([prev[0], prev[1] + h, prev[2]], [f.x, f.y + h, f.z], 0.08, 0.2) });
      } else {
        if (n++ % 1 === 0) {
          const base = kind === "dock" ? f.y - 0.6 : f.y - 0.4;
          capItems.push({ m: beamM([f.x, base, f.z], [f.x, top, f.z], 0.36, 0.36) });
          capItems.push({ m: beamM([f.x, top, f.z], [f.x, top + 0.16, f.z], 0.46, 0.46) });
          if (prev && prevKind !== "land") for (const h of [0.55, 1.1]) {
            const seg = 4; for (let q = 0; q < seg; q++) { const t0 = q / seg, t1 = (q + 1) / seg, sag = (t) => -0.28 * 4 * t * (1 - t); const A = [lerp(prev[0], f.x, t0), lerp(prev[1], f.y, t0) + h + sag(t0), lerp(prev[2], f.z, t0)], B = [lerp(prev[0], f.x, t1), lerp(prev[1], f.y, t1) + h + sag(t1), lerp(prev[2], f.z, t1)]; ropeItems.push({ m: beamM(A, B, 0.09, 0.09) }); }
          }
          if (Math.floor(s / 3) % 6 === 0) lanternItems.push({ x: f.x, y: top + 0.5, z: f.z, s: 1 });
          if (kind === "dock" && Math.floor(s / 3) % 9 === 4) ringItems.push({ x: f.x - f.rx * side * 0.25, y: f.y + 0.7, z: f.z - f.rz * side * 0.25, ry: f.yaw + Math.PI / 2, s: 1 });
        }
      }
      prev = [f.x, f.y, f.z]; prevKind = kind;
    }
  }
  // chevron boards on the outside of the tighter corners
  const chevL = [], chevR = [];
  for (const side of [-1, 1]) for (let s = 0; s < L; s += 10) {
    const i = iOf(s), k = T.K[i]; if (Math.abs(k) < 0.012 || Math.sign(k) !== side || onDock(s) || inCave(s)) continue;
    const f = T.frameAt(s, side * (wallD(s, side) + 0.05));
    const N = new V3(-side * f.rx - f.tx * 0.45, 0, -side * f.rz - f.tz * 0.45).normalize(), Y = new V3(0, 1, 0), X = new V3().crossVectors(Y, N);
    const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(1.9), Y.multiplyScalar(0.95), N); m.setPosition(f.x, f.y + 1.1, f.z);
    (side > 0 ? chevR : chevL).push({ m });
  }
  const chevGeo = new THREE.PlaneGeometry(1, 1);
  for (const [list, flip] of [[chevL, false], [chevR, true]]) scatter(group, chevGeo, new THREE.MeshStandardMaterial({ map: chevronTexture(flip), roughness: 0.6, emissive: 0xffffff, emissiveMap: chevronTexture(flip), emissiveIntensity: 0.25 }), list, { cell: 600 });

  // =================================================================== START ARCH (two ship masts, a yard with the sign, flags, rope, bunting)
  const lights = [];
  const gantry = (() => {
    const f = T.frameAt(0, 0), half = T.HW[0] + runMax + 1.4;
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
    const parts = [];
    for (const s of [-1, 1]) {
      const x = s * half;
      parts.push([at(new THREE.CylinderGeometry(0.62, 0.82, 16, 12), x, 8, 0), 0x8a5a34]);
      parts.push([at(new THREE.CylinderGeometry(1.5, 1.7, 1.2, 12), x, 0.6, 0), 0x6a4428]);
      // painted bands + rope coils
      for (const [y, c] of [[2.4, 0x1e6ad0], [3.0, 0xffffff], [3.6, 0xd8302a]]) parts.push([at(new THREE.CylinderGeometry(0.86, 0.86, 0.5, 12), x, y, 0), c]);
      for (let k = 0; k < 6; k++) { const t = new THREE.TorusGeometry(0.78, 0.11, 6, 16); t.rotateX(Math.PI / 2); t.translate(x, 5.2 + k * 0.2, 0); parts.push([t, 0xd8b878]); }
      // crow's nest lookout basket on top
      const nest = new THREE.CylinderGeometry(1.5, 1.1, 1.3, 14, 1, true); nest.translate(x, 15.2, 0); parts.push([nest, 0x7a5030]);
      parts.push([at(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 14), x, 14.6, 0), 0x6a4428]);
      parts.push([at(new THREE.TorusGeometry(1.5, 0.12, 6, 18), x, 15.85, 0, Math.PI / 2), 0xffd23a]);
      parts.push([at(new THREE.CylinderGeometry(0.16, 0.2, 5, 8), x, 18.3, 0), 0x6a4428]);
      // life ring on each mast (red/white segments)
      for (let q = 0; q < 8; q++) { const t = new THREE.TorusGeometry(0.75, 0.2, 8, 4, Math.PI / 4); t.rotateZ(q * Math.PI / 4); t.translate(x - s * 0.0, 4.6, -0.95); parts.push([t, q % 2 ? 0xffffff : 0xe8322a]); }
    }
    // the yard (cross pole) and a second rope-wrapped beam
    const yard = new THREE.CylinderGeometry(0.42, 0.42, half * 2 + 3, 12); yard.rotateZ(Math.PI / 2); yard.translate(0, 12.6, 0); parts.push([yard, 0x7a5030]);
    const beam2 = new THREE.CylinderGeometry(0.3, 0.3, half * 2, 10); beam2.rotateZ(Math.PI / 2); beam2.translate(0, 7.7, 0); parts.push([beam2, 0x6a4428]);
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const t = new THREE.TorusGeometry(0.48, 0.09, 6, 12); t.rotateY(Math.PI / 2); t.translate(s * (half - 2.4 - k * 0.22), 12.6, 0); parts.push([t, 0xd8b878]); }
    const gm = new THREE.Mesh(mergeColored(parts), new THREE.MeshStandardMaterial({ map: woodT.map, vertexColors: true, roughness: 0.8 })); gm.castShadow = true; g.add(gm);
    // the big sign hanging from the yard on ropes
    const st = archSign(), signM = new THREE.MeshStandardMaterial({ map: st, roughness: 0.8, emissive: 0xffffff, emissiveMap: st, emissiveIntensity: 0.2 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(18, 4.5, 0.4), [mats.wood, mats.wood, mats.wood, mats.wood, signM, signM]); sign.position.set(0, 10.0, 0); sign.castShadow = true; g.add(sign);
    for (const s of [-1, 1]) { const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.6, 5), mats.rope); rp.position.set(s * 7.5, 12.4, 0); g.add(rp); }
    // flags on the mast tops (shader waves them)
    const fg = []; for (const s of [-1, 1]) { const q = flagGeo(4.2, 2.1, s > 0 ? 0 : 1); q.translate(s * half + 0.2, 20.6, 0); fg.push(q); }
    const fl = new THREE.Mesh(mergeGeos(fg), mats.cloth); g.add(fl);
    // five start lights in a wooden box under the sign, facing the grid
    const housing = new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.7 }), lamps = [];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.6; const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.5), housing); box.position.set(x, 6.55, -0.1); g.add(box);
      const col = [];
      for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 7.0 - j * 0.9, -0.37); l.rotation.y = Math.PI; g.add(l); col.push(l); }
      lamps.push(col);
    }
    g.updateMatrixWorld(true);
    avoid.push([f.x, f.z, half + 6]);
    return { set(n, go) { lamps.forEach((col, i) => col.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); })); } };
  })();

  // =================================================================== BUNTING across the road (village straight + pier)
  const pennants = [], buntRope = [], poleItems = [];
  const pennantGeo = (() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-0.6, 0, 0, 0.6, 0, 0, 0, -1.15, 0], 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2)); g.computeVertexNormals(); return g; })();
  const buntCols = [0xff3a3a, 0xffd23a, 0x2a9aff, 0x3ac85a, 0xff8ad0, 0xffffff];
  const bunting = (s, h0 = 8.2) => {
    const wl = wallD(s, -1) + 1.2, wr = wallD(s, 1) + 1.2, a = T.frameAt(s, -wl), b = T.frameAt(s, wr);
    for (const p of [a, b]) poleItems.push({ m: beamM([p.x, Math.min(heightAt(p.x, p.z), p.y) - 0.5, p.z], [p.x, p.y + h0 + 0.6, p.z], 0.22, 0.22) });
    const n = 22, yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, sag = (t) => -1.6 * 4 * t * (1 - t);
      const A = [lerp(a.x, b.x, t0), lerp(a.y, b.y, t0) + h0 + sag(t0), lerp(a.z, b.z, t0)], B = [lerp(a.x, b.x, t1), lerp(a.y, b.y, t1) + h0 + sag(t1), lerp(a.z, b.z, t1)];
      buntRope.push({ m: beamM(A, B, 0.04, 0.04) });
      pennants.push({ x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, z: (A[2] + B[2]) / 2, ry: yaw - Math.PI / 2, c: buntCols[k % buntCols.length], s: 1 });
    }
  };
  for (const s of [-150, -95, 45, 95, 150]) bunting(s);
  for (const [a, b] of docks) for (let s = a + 25; s < b - 15; s += 48) bunting(s, 7.4);
  scatter(group, pennantGeo, mats.pennant, pennants, { noCull: true });
  scatter(group, ropeGeo, mats.rope, buntRope, { cell: 2000 });

  // =================================================================== HELPERS FOR PLACING THINGS BESIDE THE ROAD
  // random spots in a band beside the track: d = metres beyond the physics wall
  const band = (count, dMin, dMax, o = {}) => {
    const out = []; let tries = 0;
    while (out.length < count && tries++ < count * 10) {
      const s = o.s0 !== undefined ? o.s0 + r() * (o.s1 - o.s0) : r() * L, side = o.side || (r() < 0.5 ? -1 : 1);
      const d = wallD(s, side) + dMin + Math.pow(r(), o.pow || 1) * (dMax - dMin);
      T.frameAt(s, side * d, F); const x = F.x, z = F.z;
      if (trackDist(x, z) < runMax + dMin * 0.9 || blocked(x, z, o.rad || 0)) continue;
      const [D] = coast(x, z); if (o.minD !== undefined && D < o.minD) continue; if (o.maxD !== undefined && D > o.maxD) continue;
      if (o.notDock && onDock(s)) continue; if (o.notCave && inCave(s)) continue;
      out.push({ x, z, y: heightAt(x, z) - 0.1, s, side, d, tx: F.tx, tz: F.tz, D });
    }
    return out;
  };

  // =================================================================== THE VILLAGE (colourful houses on the hill beside the start straight)
  const wallCols = [0xff8a7a, 0xffd36a, 0x7ad8c8, 0x9ad87a, 0xc8a8f0, 0xfff4e0, 0x7ab8f0, 0xffb07a, 0xff9ac8, 0xf4f0e6];
  const roofCols = [0xd8643a, 0xc8502e, 0x2a6ab8, 0x1e9a8a, 0xe07a3a, 0xb84a2a];
  const housePartsW = [], housePartsR = [], signItems = [];
  const quad = (Rg, w, h) => inRegion(new THREE.PlaneGeometry(w, h), Rg);
  const addHouse = (x, z, yaw, w, d, floors, k, shop) => {
    const hr = rng(k * 13 + 5), H = floors * 3.2 + 0.4, gy = Math.min(heightAt(x - 3, z - 3), heightAt(x + 3, z + 3), heightAt(x, z)) - 0.4;
    const xf = new THREE.Matrix4().compose(new V3(x, gy, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new V3(1, 1, 1));
    const wc = wallCols[Math.floor(hr() * wallCols.length)], rc = roofCols[Math.floor(hr() * roofCols.length)];
    const push = (list, g, c) => { g.applyMatrix4(xf); list.push([g, c]); };
    // walls (plaster uv) + stone plinth
    const body = new THREE.BoxGeometry(w, H, d); inRegion(body, HREG.plaster); body.translate(0, H / 2 + 0.6, 0); push(housePartsW, body, wc);
    const plinth = new THREE.BoxGeometry(w + 0.3, 0.8, d + 0.3); inRegion(plinth, HREG.stone); plinth.translate(0, 0.4, 0); push(housePartsW, plinth, 0xffffff);
    // gable roof along x (ridge parallel to the front)
    const oh = 0.55, rh = Math.min(w, d) * 0.32 + 0.6, y0 = H + 0.6;
    const drop = rh * oh / (d / 2), ang = Math.atan2(rh, d / 2), sl = Math.hypot(d / 2 + oh, rh + drop);
    for (const sz of [-1, 1]) { const g = new THREE.PlaneGeometry(w + oh * 2, sl); g.rotateX(-Math.PI / 2 + ang); if (sz < 0) g.rotateY(Math.PI); g.translate(0, y0 + (rh - drop) / 2, sz * (d / 2 + oh) / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w + oh * 2) / 4, uv.getY(i) * 2); push(housePartsR, g, rc); }
    for (const sx of [-1, 1]) { const tri = new THREE.BufferGeometry(); tri.setAttribute("position", new THREE.Float32BufferAttribute([sx * w / 2, y0, -d / 2, sx * w / 2, y0, d / 2, sx * w / 2, y0 + rh, 0], 3)); const u = HREG.plaster; tri.setAttribute("uv", new THREE.Float32BufferAttribute([u.u0, u.v0, u.u1, u.v0, (u.u0 + u.u1) / 2, u.v1], 2)); tri.computeVertexNormals(); push(housePartsW, tri, wc); }
    // chimney
    if (hr() < 0.5) { const ch = new THREE.BoxGeometry(0.8, 2.2, 0.8); inRegion(ch, HREG.plaster); ch.translate(w * 0.28, y0 + rh * 0.6 + 0.8, d * 0.1); push(housePartsW, ch, wc); }
    // windows (front = +z, back, sides) and a door on the front
    const wv = Math.floor(hr() * 4), cols = Math.max(1, Math.floor(w / 3.1));
    for (let fl = 0; fl < floors; fl++) for (let c = 0; c < cols; c++) {
      const xx = (c - (cols - 1) / 2) * (w / cols), yy = 0.6 + fl * 3.2 + 1.8;
      if (fl === 0 && c === Math.floor(cols / 2)) { const dr = quad(HREG.door[k % 2], 1.7, 2.9); dr.translate(xx, 0.6 + 1.45, d / 2 + 0.04); push(housePartsW, dr, 0xffffff); if (shop) { const aw = quad(HREG.awning[k % 2], Math.min(w - 0.4, 4.2), 1.6); aw.rotateX(-0.9); aw.translate(xx, 0.6 + 2.45, d / 2 + 0.6); push(housePartsW, aw, 0xffffff); } continue; }
      for (const sz of [1, -1]) { const q = quad(HREG.win[(wv + fl + c) % 4], 2.0, 1.9); if (sz < 0) q.rotateY(Math.PI); q.translate(xx, yy, sz * (d / 2 + 0.04)); push(housePartsW, q, 0xffffff); }
    }
    for (let fl = 0; fl < floors; fl++) for (const sx of [-1, 1]) { const q = quad(HREG.win[(wv + fl + 2) % 4], 2.0, 1.9); q.rotateY(sx * Math.PI / 2); q.translate(sx * (w / 2 + 0.04), 0.6 + fl * 3.2 + 1.8, 0); push(housePartsW, q, 0xffffff); }
    if (shop !== undefined && shop !== false) { const p = new V3(0, 0.6 + 3.5, d / 2 + 0.08).applyMatrix4(xf); signItems.push({ x: p.x, y: p.y, z: p.z, ry: yaw, k: shop }); }
    avoid.push([x, z, Math.max(w, d) * 0.75]);
  };
  {
    let k = 0, shopN = 0;
    // three rows up the hill on the village side (right of the start straight = +d)
    for (const [row, dOff, step] of [[0, 11, 12], [1, 25, 14], [2, 40, 17]]) {
      for (let s = -265 + row * 5; s < 175; s += step + r() * 2) {
        const side = 1, dd = wallD(s, side) + dOff + r() * 3;
        T.frameAt(s, side * dd, F); if (blocked(F.x, F.z, 3) || coast(F.x, F.z)[0] < 8 || (row > 0 && r() < 0.22)) continue;
        const yaw = Math.atan2(-side * F.rx, -side * F.rz) + (r() - 0.5) * 0.15; // front faces the road
        const w = 7 + r() * 3.5, d = 6.5 + r() * 2, floors = row === 0 ? (r() < 0.6 ? 2 : 1) : r() < 0.4 ? 2 : 1;
        const shop = row === 0 && r() < 0.55 && shopN < 8 ? shopN++ : false;
        addHouse(F.x, F.z, yaw, w, d, shop !== false ? 2 : floors, k++, shop);
      }
    }
    // a few cottages inside the loop by the harbour and near the hill
    for (const it of band(14, 14, 40, { side: -1, s0: sOf(60, -255), s1: sOf(12, -235) + L * 0 + 40, minD: 14 })) addHouse(it.x, it.z, Math.atan2(it.side * it.tz, -it.side * it.tx), 7 + r() * 2, 6.5, 1 + (r() < 0.4), k++, false);
  }
  { const mW = new THREE.Mesh(mergeColored(housePartsW), mats.house); mW.castShadow = hiQ; mW.receiveShadow = true; group.add(mW); const mR = new THREE.Mesh(mergeColored(housePartsR), mats.roof); mR.castShadow = hiQ; group.add(mR); }
  // shop signs (one atlas, each board picks its picture)
  {
    const sa = signAtlas(), parts = [];
    for (const it of signItems) { const q = new THREE.PlaneGeometry(3.6, 0.9); const uv = q.attributes.uv, k = it.k % 8, u0 = (k % 2) * 0.5, v0 = 1 - (Math.floor(k / 2) + 1) * 0.25; for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * 0.5, v0 + uv.getY(i) * 0.25); q.rotateY(it.ry); q.translate(it.x, it.y, it.z); parts.push(q); }
    if (parts.length) group.add(new THREE.Mesh(mergeGeos(parts), new THREE.MeshStandardMaterial({ map: sa, roughness: 0.7, emissive: 0xffffff, emissiveMap: sa, emissiveIntensity: 0.18 })));
  }

  // =================================================================== HARBOUR: promenade, stalls, lamps, jetties, ships
  // market stalls along the harbour side of the start straight
  const stallParts = [], crateItems = [], barrelItems = [], fruitItems = [];
  for (let s = -200; s < 140; s += 38) {
    const it = T.frameAt(s, -(wallD(s, -1) + 7.5)); if (blocked(it.x, it.z, 3)) continue;
    const yaw = it.yaw + Math.PI / 2, gy = heightAt(it.x, it.z) - 0.1, xf = new THREE.Matrix4().compose(new V3(it.x, gy, it.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw + Math.PI, 0)), new V3(1, 1, 1));
    const push = (g, c) => { g.applyMatrix4(xf); stallParts.push([g, c]); };
    for (const [px, pz] of [[-2, -1.2], [2, -1.2], [-2, 1.2], [2, 1.2]]) push(at(new THREE.BoxGeometry(0.16, 3.0, 0.16), px, 1.5, pz), 0x8a5a34);
    push(at(new THREE.BoxGeometry(4.2, 1.0, 1.6), 0, 0.5, 0.6), 0xa87a4a);
    const aw = inRegion(new THREE.PlaneGeometry(4.8, 3.0), HREG.awning[Math.floor(s / 38 + 10) % 2]); aw.rotateX(-Math.PI / 2 + 0.35); aw.translate(0, 3.25, 0); push(aw, 0xffffff);
    for (let q = 0; q < 10; q++) fruitItems.push({ x: it.x + (r() - 0.5) * 3.2 * Math.cos(yaw), y: gy + 1.12, z: it.z - (r() - 0.5) * 3.2 * Math.sin(yaw), s: 0.32 + r() * 0.1, c: [0xff9a1a, 0xffd23a, 0xe8322a, 0x7ad83a][q % 4] });
    crateItems.push({ x: it.x + Math.sin(yaw) * 2.6, y: gy + 0.35, z: it.z + Math.cos(yaw) * 2.6, s: 0.7, ry: r() });
    barrelItems.push({ x: it.x - Math.sin(yaw) * 2.8, y: gy + 0.55, z: it.z - Math.cos(yaw) * 2.8, s: 1 });
    avoid.push([it.x, it.z, 4]);
  }
  if (stallParts.length) { const m = new THREE.Mesh(mergeColored(stallParts), mats.house); m.castShadow = hiQ; group.add(m); }
  // lamp posts along both sides of the straight
  const lampParts = [];
  for (let s = -210; s < 150; s += 26) for (const side of [-1, 1]) {
    const f = T.frameAt(s + (side > 0 ? 13 : 0), side * (wallD(s, side) + 1.6)); const gy = Math.min(heightAt(f.x, f.z), f.y);
    lampParts.push(at(new THREE.CylinderGeometry(0.1, 0.16, 4.6, 8), f.x, gy + 2.3, f.z), at(new THREE.CylinderGeometry(0.28, 0.2, 0.3, 8), f.x, gy + 0.15, f.z));
    lanternItems.push({ x: f.x, y: gy + 4.9, z: f.z, s: 1.4 });
  }
  { const m = new THREE.Mesh(mergeGeos(lampParts), new THREE.MeshStandardMaterial({ color: 0x1e4a3a, metalness: 0.4, roughness: 0.5 })); group.add(m); }

  // jetties from the harbour's west shore, with ships moored alongside
  const shipSpots = [];
  const harbourShore = (zU) => { // walk east from the road until we reach water
    const z = zU * sc; let x = 20 * sc; while (coast(x, z)[0] > 2 && x < 200 * sc) x += 1; return [x, z];
  };
  const jettyDeck = [];
  [[-70, 0, 1], [5, 1, -1], [82, 2, 1]].forEach(([zU, design, sideZ]) => {
    const [sx0, sz0] = harbourShore(zU), len = 46, y = 1.25, x0 = sx0 - 10, x1 = sx0 + len;
    const g = new THREE.BoxGeometry(x1 - x0, 0.35, 4.2); g.translate((x0 + x1) / 2, y, sz0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 4, uv.getY(i)); jettyDeck.push(g);
    for (let x = x0 + 2; x < x1; x += 4) for (const e of [-2, 2]) { const gy = heightAt(x, sz0 + e); pileItems.push({ m: beamM([x, Math.min(gy, -0.4) - 1, sz0 + e], [x, y - 0.1, sz0 + e], 0.4, 0.4) }); if (x > sx0) capItems.push({ m: beamM([x, y, sz0 + e], [x, y + 1.0, sz0 + e], 0.28, 0.28) }); }
    for (let q = 0; q < 5; q++) (q % 2 ? barrelItems : crateItems).push({ x: x0 + 8 + r() * (len - 4), y: y + (q % 2 ? 0.7 : 0.55), z: sz0 + (r() - 0.5) * 2.4, s: q % 2 ? 1 : 0.9, ry: r() * 3 });
    shipSpots.push({ x: sx0 + len * 0.55, z: sz0 + sideZ * 8.2, yaw: Math.PI / 2 + (sideZ > 0 ? 0 : Math.PI), design });
    avoid.push([(x0 + x1) / 2, sz0, 4]);
  });
  { const m = new THREE.Mesh(mergeGeos(jettyDeck), new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: 0.85 })); m.receiveShadow = true; m.castShadow = hiQ; group.add(m); }

  // the sailing ships (3 moored + 1 sailing across the open sea)
  const shipGeos = [0, 1, 2].map((d) => shipGeometry(d, d * 7 + 3));
  const hullMat = new THREE.MeshStandardMaterial({ map: hullTexture(), vertexColors: true, roughness: 0.7, side: THREE.DoubleSide });
  const sailMat = new THREE.MeshStandardMaterial({ map: sailTexture(), roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: sailTexture(), emissiveIntensity: 0.12 });
  const rigMat = new THREE.LineBasicMaterial({ color: 0x3a2a1a });
  const ships = [];
  const makeShip = (design) => { const sg = shipGeos[design], g = new THREE.Group(); const b = new THREE.Mesh(sg.body, hullMat); b.castShadow = hiQ; b.receiveShadow = true; g.add(b); const sl = new THREE.Mesh(sg.sails, sailMat); sl.castShadow = hiQ; g.add(sl); g.add(new THREE.Mesh(sg.flags, mats.cloth)); g.add(new THREE.LineSegments(sg.rig, rigMat)); group.add(g); return g; };
  for (const sp of shipSpots) { const g = makeShip(sp.design); g.position.set(sp.x, 0, sp.z); g.rotation.y = sp.yaw; ships.push({ g, x: sp.x, z: sp.z, yaw: sp.yaw, ph: r() * 6 }); avoid.push([sp.x, sp.z, 20]); }
  const sailer = makeShip(1); sailer.scale.setScalar(1.1);
  const sailPath = { cx: 640 * sc, cz: -120 * sc, rx: 150 * sc, rz: 260 * sc, sp: 0.012 };

  // rowing boats + buoys bobbing in the harbour and along the beach
  const boatGeo = (() => { const g = new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); g.scale(1.05, 0.55, 2.6); const seat = new THREE.BoxGeometry(1.8, 0.1, 0.4); seat.translate(0, -0.12, 0); return mergeGeos([g, seat]); })();
  const boats = [], buoys = [];
  for (let k = 0; k < 40 && boats.length < 12; k++) { const x = (40 + r() * 140) * sc, z = (-100 + r() * 300) * sc, [D] = coast(x, z); if (D > -6 || D < -40 || blocked(x, z, 10) || trackDist(x, z) < 26) continue; boats.push({ x, y: 0.15, z, ry: r() * 6.28, s: 1, c: [0xffffff, 0xe8322a, 0x2a7ad0, 0xffd23a, 0x2aa86a][boats.length % 5] }); }
  for (let k = 0; k < 60 && buoys.length < 18; k++) { const x = (60 + r() * 380) * sc, z = (-200 + r() * 450) * sc, [D] = coast(x, z); if (D > -8 || D < -60 || blocked(x, z, 6) || trackDist(x, z) < 22) continue; buoys.push({ x, y: 0.1, z, s: 1, c: k % 2 ? 0xe8322a : 0xffd23a }); }
  const bobMat = (base) => { const m = base.clone(); m.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.11; transformed.y += sin(time * 1.4 + ph) * 0.12; transformed.y += transformed.x * sin(time * 1.1 + ph) * 0.05;"); }; m.customProgramCacheKey = () => "bayBob"; return m; };
  scatter(group, boatGeo, bobMat(mats.plain), boats, { cell: 3000 });
  scatter(group, mergeGeos([at(new THREE.CylinderGeometry(0.35, 0.6, 1.0, 10), 0, 0.3, 0), at(new THREE.ConeGeometry(0.3, 0.7, 10), 0, 1.15, 0)]), bobMat(mats.plain), buoys, { cell: 3000 });

  // =================================================================== NATURAL ROCK ARCH over the road
  const rockParts = [];
  const sweep = (pFn, rFn, rows, sides, seed) => { // a lumpy tube that follows a curved path (rings stand across the path)
    const rr = rng(seed), pos = [], uv = [], idx = [], up = new V3(0, 0, 1);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows, p = new V3(...pFn(t)), q = new V3(...pFn(Math.min(1, t + 0.01))).sub(new V3(...pFn(Math.max(0, t - 0.01)))).normalize();
      const X = new V3().crossVectors(q, up).normalize(), Y = new V3().crossVectors(X, q).normalize(), rad = rFn(t);
      for (let k = 0; k <= sides; k++) { const a = k / sides * Math.PI * 2, n = 1 + 0.16 * Math.sin(a * 3 + j * 0.9 + seed) + 0.1 * Math.sin(a * 7 + j * 1.7); const v = p.clone().addScaledVector(X, Math.cos(a) * rad * n).addScaledVector(Y, Math.sin(a) * rad * n * 0.85); pos.push(v.x, v.y, v.z); uv.push(k / sides * 3, t * 8); }
      if (j) for (let k = 0; k < sides; k++) { const a = (j - 1) * (sides + 1) + k, b = j * (sides + 1) + k; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); lumpy(g, 0.5, rr); return g;
  };
  const rockColor = (g, green = 0.6) => { // sandstone with grass on the up-facing tops
    g.computeVertexNormals(); const n = g.attributes.normal, p = g.attributes.position, c = new Float32Array(p.count * 3), sand = new THREE.Color(0xffe2c4), grass = new THREE.Color(0x6ab040), tmp = new THREE.Color();
    for (let i = 0; i < p.count; i++) { tmp.copy(sand).multiplyScalar(0.85 + 0.15 * Math.sin(p.getY(i) * 1.7)); tmp.lerp(grass, clamp((n.getY(i) - 0.72) * 4, 0, 1) * green); c[i * 3] = tmp.r; c[i * 3 + 1] = tmp.g; c[i * 3 + 2] = tmp.b; }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g;
  };
  {
    const f = T.frameAt(sArch, 0), span = Math.max(wallD(sArch, -1), wallD(sArch, 1)) + 8;
    const xf = new THREE.Matrix4().compose(new V3(f.x, f.y, f.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, f.yaw, 0)), new V3(1, 1, 1));
    const arch = sweep((t) => [-Math.cos(Math.PI * t) * span, -3 + 17.5 * Math.pow(Math.sin(Math.PI * t), 0.7), Math.sin(t * 7) * 0.8], (t) => 2.4 + 0.5 * Math.sin(t * 11) + 2.6 * Math.pow(1 - Math.sin(Math.PI * t), 1.6), 40, 14, 3); arch.scale(1, 1, 1);
    arch.applyMatrix4(xf); rockParts.push(rockColor(arch, 0.8));
    // big boulders around the feet so it grows out of the ground
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const b = lumpy(new THREE.IcosahedronGeometry(2.4 + r() * 2.4, 1), 1.1, r); b.scale(1, 0.7 + r() * 0.5, 1); b.translate(s * (span + 1 + r() * 5), -1 + r() * 2, (r() - 0.5) * 12); b.applyMatrix4(xf); rockParts.push(rockColor(b, 0.5)); }
    avoid.push([f.x, f.z, span + 10]);
  }
  // sea stacks off the beach and around the headland
  for (let k = 0, n = 0; k < 80 && n < 9; k++) {
    const x = (300 + r() * 130) * sc, z = (-170 + r() * 300) * sc, [D] = coast(x, z); if (D > -6 || D < -60 || blocked(x, z, 12)) continue;
    const Hs = 8 + r() * 14, st = sweep((t) => [x + Math.sin(t * 2) * 1.5, -3 + t * Hs, z], (t) => (4 + r() * 0.01) * (1 - t * 0.35) * (t > 0.92 ? 0.7 : 1), 8, 12, k + 7);
    rockParts.push(rockColor(st, 0.9)); n++; avoid.push([x, z, 9]);
  }

  // =================================================================== TREASURE CAVE (a rocky hill with a glittering tunnel through it)
  const crystalItems = [], chestParts = [], coinItems = [], glowSpots = [];
  {
    const i0 = Math.floor(sCaveA / T.ds), i1 = Math.ceil(sCaveB / T.ds), M = 16;
    const inner = (k, j, i) => { const a = Math.PI * (1 - j / M), w = T.HW[k] + T.runoff[0] + 4.2, n = 1 + 0.07 * Math.sin(i * 0.37 + j * 1.3) + 0.05 * Math.sin(i * 0.91 + j * 2.7); return [Math.cos(a) * w * n, -0.6 + Math.pow(Math.sin(a), 0.45) * 10.5 * n]; };
    const endF = (i) => Math.pow(Math.sin(Math.PI * clamp((i - i0) / (i1 - i0), 0, 1)), 0.5);
    const outer = (k, j, i) => { const a = Math.PI * (1 - j / M), e = endF(i), w = T.HW[k] + T.runoff[0] + 8 + 22 * e, n = 1 + 0.12 * Math.sin(i * 0.05 + j * 0.8) + 0.07 * Math.sin(i * 0.17 + j * 2.3) + 0.04 * Math.sin(i * 0.5 + j * 4.1); const [di, yi] = inner(k, j, i); let d = Math.cos(a) * w * n, y = -5 + Math.pow(Math.sin(a), 0.7) * (16 + 12 * e) * n; if (Math.abs(d) < Math.abs(di) + 2.5) d = Math.sign(di || 1) * (Math.abs(di) + 2.5); y = Math.max(y, yi + 2.5); return [d, y]; };
    const inG = ribbon(T, i0, i1, 2, (k, i) => Array.from({ length: M + 1 }, (_, j) => inner(k, j, i)), { vScale: 6, u: (j, R) => j / (R - 1) * 6 });
    const outG = ribbon(T, i0, i1, 2, (k, i) => Array.from({ length: M + 1 }, (_, j) => outer(k, j, i)), { vScale: 10, flip: true, u: (j, R) => j / (R - 1) * 9 });
    // the two portal faces join the inner and outer shapes
    const caps = [];
    for (const i of [i0, i1]) {
      const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], pos = [], uv = [], idx = [];
      for (let j = 0; j <= M; j++) for (const fn of [inner, outer]) { const [d, y] = fn(k, j, i); pos.push(T.X[k] + rx * d, T.Y[k] + y, T.Z[k] + rz * d); uv.push(d / 8, y / 8); }
      for (let j = 0; j < M; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); caps.push(g);
    }
    const dim = (g, k) => { const c = new Float32Array(g.attributes.position.count * 3).fill(k); g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
    const caveMat = mats.rockD.clone(); caveMat.emissive = new THREE.Color(0x6a4a30); caveMat.emissiveMap = rockT.map; caveMat.emissiveIntensity = 0.55;
    const caveIn = new THREE.Mesh(mergeColored([[dim(inG, 1), 0xb09a86]]), caveMat); caveIn.receiveShadow = true; group.add(caveIn);
    const hill = new THREE.Mesh(mergeColored([[rockColor(outG, 1.0), 0xffffff], ...caps.map((g) => [rockColor(g, 0.2), 0xffffff])]), mats.rockD); hill.castShadow = true; hill.receiveShadow = true; group.add(hill);
    // rocky floor beside the road inside the cave
    const fl = ribbon(T, i0, i1, 2, (k) => [[-(T.HW[k] + T.runoff[0] + 0.6), -0.06], [-(T.HW[k] + T.runoff[0] + 4.4), 0.1]], { vScale: 6 });
    const fr = ribbon(T, i0, i1, 2, (k) => [[T.HW[k] + T.runoff[1] + 0.6, -0.06], [T.HW[k] + T.runoff[1] + 4.4, 0.1]], { vScale: 6, flip: true });
    group.add(new THREE.Mesh(mergeGeos([fl, fr]), new THREE.MeshStandardMaterial({ map: rockT.map, color: 0x8a7866, roughness: 0.95, side: THREE.DoubleSide })));
    // crystals on the walls and ceiling, treasure chests and glowing gold in the alcoves
    const cCols = [0x40e8ff, 0xff4ad8, 0xffc830, 0x60ff9a, 0xa070ff];
    for (let i = i0 + 3; i < i1 - 2; i += 2) {
      const k = T.wrapI(i), s = i * T.ds;
      for (const side of [-1, 1]) {
        if (r() < 0.75) { const j = side < 0 ? 1 + Math.floor(r() * 5) : M - 1 - Math.floor(r() * 5), [d, y] = inner(k, j, i), f = T.frameAt(s, d * 0.97); const tilt = (r() - 0.5) * 0.6; crystalItems.push({ x: f.x, y: f.y + y * 0.97, z: f.z, ry: r() * 6.28, rz: -Math.sign(d) * (0.6 + r() * 0.5) + tilt, s: 0.8 + r() * 1.1, c: cCols[Math.floor(r() * cCols.length)] }); }
      }
      if (r() < 0.45) { const j = M / 2 + Math.floor((r() - 0.5) * 6), [d, y] = inner(k, j, i), f = T.frameAt(s, d); crystalItems.push({ x: f.x, y: f.y + y - 0.3, z: f.z, rx: Math.PI, ry: r() * 6.28, s: 0.7 + r() * 0.9, c: cCols[Math.floor(r() * cCols.length)] }); }
      if ((i - i0) % 14 === 7) { const c = cCols[Math.floor(r() * cCols.length)]; for (const side of [-1, 1]) glowSpots.push({ s, d: side * (T.HW[k] - 1.5), c }); }
    }
    for (const [frac, side] of [[0.22, 1], [0.48, -1], [0.75, 1]]) {
      const s = lerp(sCaveA, sCaveB, frac), d = side * (wallD(s, side) + 2.4), f = T.frameAt(s, d), yaw = f.yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      const xf = new THREE.Matrix4().compose(new V3(f.x, f.y - 0.1, f.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new V3(1, 1, 1));
      const push = (g, c) => { g.applyMatrix4(xf); chestParts.push([g, c]); };
      push(at(new THREE.BoxGeometry(1.8, 1.0, 1.1), 0, 0.5, 0), 0x8a4a22);
      const lid = new THREE.CylinderGeometry(0.55, 0.55, 1.8, 12, 1, false, 0, Math.PI); lid.rotateZ(Math.PI / 2); lid.rotateX(-1.1); lid.translate(0, 1.15, -0.75); push(lid, 0x7a3e1a);
      for (const bx of [-0.6, 0.6]) push(at(new THREE.BoxGeometry(0.16, 1.04, 1.14), bx, 0.5, 0), 0xffc830);
      for (let q = 0; q < 26; q++) coinItems.push({ x: f.x + (r() - 0.5) * 2.4, y: f.y + 0.02 + r() * 0.25, z: f.z + (r() - 0.5) * 2.4, rx: (r() - 0.5) * 0.6, rz: (r() - 0.5) * 0.6, s: 1 });
      const pile = at(new THREE.ConeGeometry(0.85, 0.5, 14), 0, 1.05, 0); push(pile, 0xffd040);
      glowSpots.push({ s, d: side * (wallD(s, side) - 0.5), c: 0xffc040 });
    }
    // three soft lights inside the cave (Medium and up; on Low the sun already lights it)
    if (gfx.shadows) for (const [frac, col] of [[0.18, 0xffb060], [0.5, 0x60d8ff], [0.82, 0xff80e0]]) { const f = T.frameAt(lerp(sCaveA, sCaveB, frac), 0); const pl = new THREE.PointLight(col, 90, 46, 1.3); pl.position.set(f.x, f.y + 7.5, f.z); group.add(pl); lights.push(pl); }
    // grass, palms and boulders on top of the cave hill
    for (let i = i0 + 4; i < i1 - 4; i += 6) for (let j = 3; j <= M - 3; j += 2) { const k = T.wrapI(i), [d, y] = outer(k, j, i), f = T.frameAt(i * T.ds, d); if (y < 8) continue; caveTop.push({ x: f.x, y: f.y + y - 0.6, z: f.z }); }
    const a = T.frameAt(sCaveA - 4, 0), b = T.frameAt(sCaveB + 4, 0); for (let q = 0; q <= 6; q++) avoid.push([lerp(a.x, b.x, q / 6), lerp(a.z, b.z, q / 6), 26]);
  }
  // crystals: hexagonal spikes, glowing in their own colour
  {
    const cl = [at(new THREE.DodecahedronGeometry(0.55, 0), 0, 0.1, 0, 0, 0, 0, [1.3, 0.5, 1.1])]; const rr = rng(4); for (let k = 0; k < 7; k++) { const h = 0.8 + rr() * 1.6, w = 0.2 + rr() * 0.16, g = mergeGeos([at(new THREE.CylinderGeometry(w, w, h, 6), 0, h / 2, 0), at(new THREE.ConeGeometry(w, w * 2.4, 6), 0, h + w * 1.2, 0)]); g.rotateZ((rr() - 0.5) * 1.1); g.rotateX((rr() - 0.5) * 1.1); g.translate((rr() - 0.5) * 0.6, 0, (rr() - 0.5) * 0.6); cl.push(g); }
    const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.1, flatShading: true });
    cm.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n #ifdef USE_INSTANCING_COLOR\n totalEmissiveRadiance = vColor.rgb * 0.85;\n #endif\n"); };
    cm.customProgramCacheKey = () => "bayCrystal";
    scatter(group, mergeGeos(cl), cm, crystalItems, { cell: 3000 });
    if (chestParts.length) { const m = new THREE.Mesh(mergeColored(chestParts), new THREE.MeshStandardMaterial({ map: woodT.map, vertexColors: true, roughness: 0.6, metalness: 0.2 })); group.add(m); }
    const coinG = new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10);
    scatter(group, coinG, new THREE.MeshStandardMaterial({ color: 0xffd040, metalness: 0.9, roughness: 0.25, emissive: 0xffa000, emissiveIntensity: 0.5 }), coinItems, { cell: 3000 });
    // soft coloured light pools on the cave floor (painted glow, no real lights)
    const gtex = TX.glowDot(), parts = [];
    for (const gs of glowSpots) { const f = T.frameAt(gs.s, gs.d), q = new THREE.PlaneGeometry(9, 9); q.rotateX(-Math.PI / 2); q.translate(f.x, f.y + 0.06, f.z); const c = new THREE.Color(gs.c), cc = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < cc.length; i += 3) { cc[i] = c.r; cc[i + 1] = c.g; cc[i + 2] = c.b; } q.setAttribute("color", new THREE.BufferAttribute(cc, 3)); parts.push(q); }
    if (parts.length) { const pm = new THREE.Mesh(mergeColored(parts.map((g) => [g, 0xffffff])), new THREE.MeshBasicMaterial({ map: gtex, vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); pm.renderOrder = 3; group.add(pm); }
  }
  { const rm = new THREE.Mesh(mergeColored(rockParts.map((g) => [g, 0xffffff])), mats.rock); rm.castShadow = true; rm.receiveShadow = true; group.add(rm); }

  // =================================================================== JUMP: a wooden ramp with flags
  {
    const j = T.jumps[0];
    if (j) {
      const s0 = j.i0 * T.ds - 6, s1 = (j.i0 + j.len) * T.ds;
      for (const side of [-1, 1]) { const f = T.frameAt(s1 - 1, side * (wallD(s1, side) + 1.2)); poleItems.push({ m: beamM([f.x, f.y - 1, f.z], [f.x, f.y + 6.5, f.z], 0.2, 0.2) }); const q = flagGeo(2.6, 1.4, side > 0 ? 2 : 3); q.rotateY(f.yaw + Math.PI / 2); q.translate(f.x, f.y + 6.4, f.z); group.add(new THREE.Mesh(q, mats.cloth)); }
      // ramp sides (wooden skirts) so the ramp looks built
      const i0 = Math.floor(s0 / T.ds), i1 = Math.ceil(s1 / T.ds) + 2;
      const sk = ribbon(T, i0, i1, 1, (k) => [[-(T.HW[k] + T.runoff[0] + 0.6), -1.2], [-(T.HW[k] + T.runoff[0] + 0.6), 0.02]], { vScale: 4 });
      const sk2 = ribbon(T, i0, i1, 1, (k) => [[T.HW[k] + T.runoff[1] + 0.6, -1.2], [T.HW[k] + T.runoff[1] + 0.6, 0.02]], { vScale: 4 });
      group.add(new THREE.Mesh(mergeGeos([sk, sk2]), new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: 0.85, side: THREE.DoubleSide })));
    }
  }

  // =================================================================== PALMS, BUSHES, FLOWERS, BEACH GRASS
  const tint = (lo = 0.85, hi = 1.12) => { const a = lo + r() * (hi - lo); return new THREE.Color(a * (0.92 + r() * 0.12), a, a * (0.85 + r() * 0.2)); };
  const palmShapes = [palmShape(10, 0.28, 5), palmShape(13, 0.18, 9), palmShape(8, 0.4, 13)];
  const palmLists = [[], [], []];
  const addPalm = (it, s) => palmLists[Math.floor(r() * 3)].push({ x: it.x, y: it.y - 0.1, z: it.z, ry: r() * 6.28, s: s ?? 0.8 + r() * 0.5 });
  for (const it of band(Math.round(260 * dens), 1.2, 12, { notDock: true, notCave: true, rad: 1 })) addPalm(it);
  for (const it of band(Math.round(420 * dens), 12, 110, { pow: 1.3, minD: 4 })) addPalm(it, 0.85 + r() * 0.55);
  for (const it of caveTop) if (r() < 0.25) addPalm(it, 0.7 + r() * 0.4);
  palmShapes.forEach((sh, k) => {
    const cm = foliageMat(atlas, sh.top, 0.02);
    scatter(group, sh.trunk, mats.palmTrunk, palmLists[k], { shadow: hiQ });
    scatter(group, sh.crown, cm, palmLists[k].map((p) => ({ ...p, c: tint() })), { shadow: hiQ });
  });
  // round tropical bushes with flowers, beach grass, small rocks
  const bushG = (() => { const r2 = rng(31), parts = []; for (const [x, y, z, s] of [[0, 0.8, 0, 1.0], [0.7, 0.6, 0.3, 0.75], [-0.6, 0.65, -0.3, 0.8]]) { const g = lumpy(new THREE.IcosahedronGeometry(s, 1), 0.22, r2); g.scale(1, 0.85, 1); g.translate(x, y, z); parts.push(g); } return mergeGeos(parts); })();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const bushes = [], flowers = [], grass = [], cards = [];
  for (const it of band(Math.round(520 * dens), 0.5, 16, { pow: 1.5, minD: 3, notCave: true })) {
    const s = 0.8 + r() * 0.7; bushes.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s, c: new THREE.Color().setHSL(0.28 + r() * 0.06, 0.55, 0.28 + r() * 0.08) });
    for (let k = 0; k < 4; k++) { const a = r() * 6.28; flowers.push({ x: it.x + Math.sin(a) * 0.9 * s, y: it.y + (1.0 + r() * 0.5) * s, z: it.z + Math.cos(a) * 0.9 * s, ry: a, rx: -0.6, s: (0.5 + r() * 0.4) * s, k: r() < 0.6 ? 0 : 1 }); }
  }
  for (let k = 0; k < Math.round(2200 * dens); k++) {
    const s = r() * L, side = r() < 0.5 ? -1 : 1; if (onDock(s) || inCave(s)) continue;
    const inV = r() < 0.4, d = inV ? T.HW[iOf(s)] + 1.6 + r() * 3.2 : wallD(s, side) + 0.4 + r() * 9; T.frameAt(s, side * d, F); if (blocked(F.x, F.z)) continue;
    grass.push({ x: F.x, y: (inV ? F.y - 0.05 : heightAt(F.x, F.z)) - 0.05, z: F.z, ry: r() * 6.28, s: inV ? 0.4 + r() * 0.3 : 0.6 + r() * 0.6, c: tint(0.9, 1.15) });
  }
  scatter(group, bushG, leafMat, bushes, { shadow: hiQ && gfx.shadows >= 4096, cell: 300 });
  scatter(group, inRegion(new THREE.PlaneGeometry(0.7, 0.7), REG.hibiscus), mats.cards, flowers.filter((f) => f.k === 0), { cell: 300 });
  scatter(group, inRegion(new THREE.PlaneGeometry(0.6, 0.6), REG.frangi), mats.cards, flowers.filter((f) => f.k === 1), { cell: 300 });
  scatter(group, crossQuads(1.5, 1.0, REG.grass), mats.leaves, grass, { cell: 300 });

  // =================================================================== THE BEACH: umbrellas, towels, surfboards, lifeguard hut, sandcastles
  const umbLists = [[], [], [], []], towels = [], boards = [], balls = [];
  const umbGeo = (ca, cb) => {
    const cone = new THREE.ConeGeometry(2.3, 0.9, 12, 1, true).toNonIndexed(), cc = new Float32Array(cone.attributes.position.count * 3), A = new THREE.Color(ca), B = new THREE.Color(cb);
    for (let i = 0; i < cone.attributes.position.count; i += 3) { const x = (cone.attributes.position.getX(i) + cone.attributes.position.getX(i + 1) + cone.attributes.position.getX(i + 2)) / 3, z = (cone.attributes.position.getZ(i) + cone.attributes.position.getZ(i + 1) + cone.attributes.position.getZ(i + 2)) / 3; const seg = Math.floor(((Math.atan2(z, x) + Math.PI) / (Math.PI * 2)) * 12 + 0.5) % 2; const c = seg ? A : B; for (let q = 0; q < 3; q++) { cc[(i + q) * 3] = c.r; cc[(i + q) * 3 + 1] = c.g; cc[(i + q) * 3 + 2] = c.b; } }
    cone.setAttribute("color", new THREE.BufferAttribute(cc, 3)); cone.translate(0, 2.65, 0);
    const pole = new THREE.CylinderGeometry(0.05, 0.05, 2.7, 6).toNonIndexed(); pole.translate(0, 1.35, 0); const pc = new Float32Array(pole.attributes.position.count * 3).fill(0.95); pole.setAttribute("color", new THREE.BufferAttribute(pc, 3));
    const g = mergeColored([[cone, 0xffffff], [pole, 0xffffff]]); return g;
  };
  const umbGeos = [umbGeo(0xe8322a, 0xffffff), umbGeo(0x1e6ad0, 0xffffff), umbGeo(0xffc81e, 0xff6a2a), umbGeo(0x2ab8a0, 0xffffff)];
  const beachSpots = band(Math.round(140 * Math.max(0.5, dens)), 4, 60, { minD: 3, maxD: 22, notDock: true, notCave: true, rad: 2 });
  for (const it of beachSpots) {
    const k = Math.floor(r() * 4), tilt = (r() - 0.5) * 0.25;
    umbLists[k].push({ x: it.x, y: it.y - 0.3, z: it.z, rx: tilt, rz: (r() - 0.5) * 0.25, ry: r() * 6, s: 1 });
    const a = r() * 6.28; towels.push({ x: it.x + Math.sin(a) * 1.6, y: it.y + 0.06, z: it.z + Math.cos(a) * 1.6, ry: a, s: 1, c: [0xff6a8a, 0x2a9aff, 0xffd23a, 0x3ac85a, 0xffffff, 0xa070ff][Math.floor(r() * 6)] });
    if (r() < 0.3) boards.push({ x: it.x + 2.4, y: it.y + 0.9, z: it.z - 0.8, ry: r() * 6.28, rx: 0.15, s: 1, c: [0xff7a1a, 0x1ec8d8, 0xffe23a, 0xff4a8a][Math.floor(r() * 4)] });
    if (r() < 0.2) balls.push({ x: it.x - 1.8, y: it.y + 0.3, z: it.z + 1.2, s: 1, ry: r() * 6 });
    avoid.push([it.x, it.z, 2.6]);
  }
  umbGeos.forEach((g, k) => scatter(group, g, mats.paint, umbLists[k], { shadow: hiQ, cell: 500 }));
  { const tg = new THREE.BoxGeometry(1.0, 0.04, 2.0); const tm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }); scatter(group, tg, tm, towels, { cell: 500 }); }
  { const bg = new THREE.CapsuleGeometry(0.28, 1.9, 4, 10); bg.scale(1, 1, 0.22); scatter(group, bg, mats.plain, boards, { cell: 500 }); }
  { const bg = new THREE.SphereGeometry(0.3, 12, 8).toNonIndexed(), cc = new Float32Array(bg.attributes.position.count * 3); for (let i = 0; i < bg.attributes.position.count; i += 3) { const a = Math.atan2(bg.attributes.position.getZ(i), bg.attributes.position.getX(i)); const c = new THREE.Color([0xe8322a, 0xffffff, 0x1e6ad0, 0xffd23a][Math.floor((a + Math.PI) / (Math.PI / 2)) % 4]); for (let q = 0; q < 3; q++) { cc[(i + q) * 3] = c.r; cc[(i + q) * 3 + 1] = c.g; cc[(i + q) * 3 + 2] = c.b; } } bg.setAttribute("color", new THREE.BufferAttribute(cc, 3)); scatter(group, bg, mats.paint, balls, { cell: 500 }); }
  // lifeguard hut on stilts and a couple of sandcastles beside the beach straight
  {
    const parts = [], spots = band(2, 16, 40, { s0: sOf(270, 120), s1: sOf(280, -30), minD: 6, maxD: 20, side: 1 }).concat(band(2, 16, 40, { s0: sOf(270, 120), s1: sOf(280, -30), minD: 6, maxD: 20, side: -1 }));
    spots.slice(0, 2).forEach((it) => {
      const xf = new THREE.Matrix4().compose(new V3(it.x, it.y, it.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), new V3(1, 1, 1)), push = (g, c) => { g.applyMatrix4(xf); parts.push([g, c]); };
      for (const [px, pz] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) push(at(new THREE.BoxGeometry(0.22, 3.4, 0.22), px, 1.7, pz), 0xffffff);
      push(at(new THREE.BoxGeometry(3.4, 0.25, 3.4), 0, 3.4, 0), 0xd8b080); push(at(new THREE.BoxGeometry(3.2, 1.8, 3.2), 0, 4.4, 0), 0xff4a3a);
      push(at(new THREE.ConeGeometry(2.8, 1.4, 4), 0, 6.0, 0, 0, Math.PI / 4), 0xffffff);
      for (let q = 0; q < 6; q++) push(at(new THREE.BoxGeometry(1.2, 0.12, 0.25), 0, 0.4 + q * 0.5, 2.1), 0xd8b080);
      avoid.push([it.x, it.z, 4]);
    });
    for (const it of band(3, 6, 30, { minD: 3, maxD: 14, notDock: true })) { const push = (g) => { g.translate(it.x, it.y - 0.05, it.z); parts.push([g, 0xf0d8a8]); }; push(new THREE.CylinderGeometry(1.1, 1.3, 0.8, 8)); push(at(new THREE.ConeGeometry(0.5, 1.1, 6), 0, 1.3, 0)); for (let q = 0; q < 4; q++) push(at(new THREE.CylinderGeometry(0.28, 0.32, 1.0, 6), Math.cos(q * 1.57) * 1.0, 0.8, Math.sin(q * 1.57) * 1.0)); }
    if (parts.length) group.add(new THREE.Mesh(mergeColored(parts), mats.paint));
  }

  // =================================================================== SHARED WOODEN PIECES + LANTERNS + LIFE RINGS
  scatter(group, boxGeo, mats.wood, [...postItems, ...beamItems, ...poleItems], { shadow: hiQ, cell: 500 });
  scatter(group, boxGeo, mats.white, fenceRails, { shadow: hiQ, cell: 500 });
  scatter(group, logGeo, mats.darkWood, [...pileItems.splice(0), ...capItems], { shadow: hiQ, cell: 500 });
  scatter(group, ropeGeo, mats.rope, ropeItems, { cell: 600 });
  scatter(group, boxGeo, mats.wood, crateItems, { shadow: hiQ, cell: 800 });
  scatter(group, new THREE.CylinderGeometry(0.45, 0.45, 1.1, 10), mats.darkWood, barrelItems, { shadow: hiQ, cell: 800 });
  scatter(group, new THREE.SphereGeometry(1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), fruitItems, { cell: 800 });
  scatter(group, mergeGeos([at(new THREE.BoxGeometry(0.34, 0.42, 0.34), 0, 0, 0), at(new THREE.ConeGeometry(0.3, 0.22, 4), 0, 0.32, 0, 0, Math.PI / 4)]), mats.glowWarm, lanternItems, { cell: 800 });
  { const rg = new THREE.TorusGeometry(0.42, 0.11, 8, 16).toNonIndexed(), cc = new Float32Array(rg.attributes.position.count * 3); for (let i = 0; i < rg.attributes.position.count; i++) { const a = Math.atan2(rg.attributes.position.getY(i), rg.attributes.position.getX(i)); const c = Math.floor((a + Math.PI) / (Math.PI / 4)) % 2 ? 1 : 0; cc[i * 3] = c ? 1 : 0.92; cc[i * 3 + 1] = c ? 1 : 0.2; cc[i * 3 + 2] = c ? 1 : 0.16; } rg.setAttribute("color", new THREE.BufferAttribute(cc, 3)); scatter(group, rg, mats.paint, ringItems, { cell: 800 }); }

  // =================================================================== FAR LAND: trees + far palms, little islands, green hills all around the land side
  {
    const farTree = (() => { const r2 = rng(55); const blobs = []; for (const [x, y, z, s] of [[0, 7, 0, 1], [2.4, 6.4, 1, 0.8], [-2.2, 6.6, -1.2, 0.85]]) { const g = lumpy(new THREE.IcosahedronGeometry(3.4 * s, 1), 0.7, r2); g.scale(1, 0.75, 1); g.translate(x, y, z); blobs.push(g); } return { blobs: mergeGeos(blobs), trunk: at(new THREE.CylinderGeometry(0.3, 0.5, 6, 5), 0, 3, 0) }; })();
    const farList = [], farPalm = [];
    let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; for (let i = 0; i < T.N; i += 10) { mnx = Math.min(mnx, T.X[i]); mxx = Math.max(mxx, T.X[i]); mnz = Math.min(mnz, T.Z[i]); mxz = Math.max(mxz, T.Z[i]); }
    const cx = (mnx + mxx) / 2, cz = (mnz + mxz) / 2, ext = Math.max(mxx - mnx, mxz - mnz) / 2 + Math.min(650, gfx.view * 0.55);
    const want = Math.round(1700 * dens); let tries = 0;
    while (farList.length + farPalm.length < want && tries++ < want * 8) {
      const x = cx + (r() - 0.5) * 2 * ext, z = cz + (r() - 0.5) * 2 * ext; if (trackDist(x, z) < runMax + 45 || blocked(x, z)) continue;
      const [D] = coast(x, z); if (D < 10) continue;
      const it = { x, z, y: heightAt(x, z) - 0.3, ry: r() * 6.28, s: 0.9 + r() * 0.8, c: new THREE.Color().setHSL(0.27 + r() * 0.07, 0.5, 0.26 + r() * 0.1) };
      (D < 45 || r() < 0.45 ? farPalm : farList).push(it);
    }
    // islands out in the sea
    const islandParts = [];
    for (const [ix, iz, ir] of [[560, 380, 60], [700, 120, 42], [-60, 640, 70], [980, -420, 90], [420, 720, 55]]) {
      const x = ix * sc, z = iz * sc, R = ir * sc; if (coast(x, z)[0] > -R * 0.6) continue;
      const g = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(R, R * 0.28, R * 0.8); lumpy(g, R * 0.05, r); g.translate(x, -2, z);
      const c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < g.attributes.position.count; i++) { const y = g.attributes.position.getY(i); const col = y < 1.2 ? new THREE.Color(0xf4e0b0) : new THREE.Color(0x4f9a3a).multiplyScalar(0.85 + r() * 0.2); c.set([col.r, col.g, col.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); islandParts.push([g, 0xffffff]);
      for (let k = 0; k < Math.round(16 * Math.max(0.5, dens)); k++) { const a = r() * 6.28, rr2 = Math.sqrt(r()) * 0.7; const px = x + Math.cos(a) * R * rr2, pz = z + Math.sin(a) * R * 0.8 * rr2; farPalm.push({ x: px, y: -2 + R * 0.28 * Math.sqrt(Math.max(0, 1 - rr2 * rr2)) - 0.5, z: pz, ry: r() * 6.28, s: 1 + r() * 0.5, c: new THREE.Color().setHSL(0.27, 0.5, 0.3) }); }
    }
    if (islandParts.length) group.add(new THREE.Mesh(mergeColored(islandParts), new THREE.MeshLambertMaterial({ vertexColors: true })));
    scatter(group, farTree.trunk, new THREE.MeshLambertMaterial({ color: 0x6a5240 }), farList, { cell: 700 });
    scatter(group, farTree.blobs, new THREE.MeshLambertMaterial({ color: 0xffffff }), farList, { cell: 700 });
    const fp = palmShape(11, 0.2, 21);
    scatter(group, fp.trunk, mats.palmTrunk, farPalm, { cell: 700 });
    scatter(group, fp.crown, mats.far, farPalm, { cell: 700 });
    // a ring of soft green hills, only where there is land (the sea stays open to the horizon)
    const Rr = Math.min(1200, gfx.view * 0.88), segs = 280, rows = 12, hr = rng(66);
    const peaks = []; for (let i = 0; i < 36; i++) peaks.push([hr() * Math.PI * 2, 0.07 + hr() * 0.12, 30 + hr() * 80]);
    const landAt = (a) => { let n = 0; for (const f of [0.8, 0.9, 1.0]) if (coast(cx + Math.sin(a) * Rr * f, cz + Math.cos(a) * Rr * f)[0] > 0) n++; return n / 3; };
    const ridge = (a) => { let H = 30; for (const [pa, w, ph] of peaks) { let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); H += ph * Math.exp(-((d / w) ** 2)); } return H + Math.abs(Math.sin(a * 41)) * 10; };
    const pos = [], col = [], idx = [], dark = new THREE.Color(0x2f6a2a), green = new THREE.Color(0x5a9a3a), haze = new THREE.Color(0xb8d8e8), c = new THREE.Color();
    const landS = []; for (let i = 0; i <= segs; i++) landS.push(landAt(i / segs * Math.PI * 2));
    for (let i = 0; i <= segs; i++) { const a = i / segs * Math.PI * 2; let lm = 0; for (let q = -6; q <= 6; q++) lm += landS[(i + q + segs) % segs]; lm /= 13; const H = ridge(a) * sstep(0.2, 0.8, lm); for (let j = 0; j <= rows; j++) { const t = j / rows, y = -20 + (H + 18) * Math.pow(t, 0.8) * (H > 1 ? 1 : 0.0), rad = Rr + (1 - t) * -120; pos.push(cx + Math.sin(a) * rad, y, cz + Math.cos(a) * rad); const st = Math.sin(a * 211 + j * 3.1) * 0.5 + 0.5; c.copy(dark).lerp(green, st * 0.6 + t * 0.3).lerp(haze, 0.45 + (1 - t) * 0.1); col.push(c.r, c.g, c.b); } }
    const W = rows + 1; for (let i = 0; i < segs; i++) for (let j = 0; j < rows; j++) { const a = i * W + j, b = a + 1, cc = a + W, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, emissive: 0x5a7a8a, emissiveIntensity: 0.2 })); m.renderOrder = -5; group.add(m);
  }

  // =================================================================== SEAGULLS (wings flap in the shader; the CPU moves them around circles)
  const gullGeo = (() => {
    const body = new THREE.CapsuleGeometry(0.16, 0.6, 2, 6); body.rotateX(Math.PI / 2);
    const head = at(new THREE.SphereGeometry(0.14, 8, 6), 0, 0.06, 0.42); const beak = at(new THREE.ConeGeometry(0.05, 0.18, 5), 0, 0.04, 0.6, Math.PI / 2);
    const wings = []; for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(1.2, 0.36); w.rotateX(-Math.PI / 2); w.translate(s * 0.7, 0.04, 0); wings.push(w); }
    return mergeGeos([body, head, beak, ...wings]);
  })();
  const gullMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.6, side: THREE.DoubleSide });
  gullMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\nvarying float vTip;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ax = abs(position.x); vTip = smoothstep(0.9, 1.3, ax); if (ax > 0.15) { float a = sin(time * 6.0 + float(gl_InstanceID) * 1.7) * 0.55 + 0.15; float bend = ax - 0.15; transformed.y += bend * sin(a) + bend * bend * 0.25 * sin(a * 1.5); transformed.x = sign(position.x) * (0.15 + bend * cos(a)); }"); sh.fragmentShader = "varying float vTip;\n" + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb *= mix(1.0, 0.25, vTip);"); };
  gullMat.customProgramCacheKey = () => "bayGull";
  const gulls = [];
  const flock = (x, z, R2, h, n) => { for (let k = 0; k < n; k++) gulls.push({ cx: x + (r() - 0.5) * 20, cz: z + (r() - 0.5) * 20, R: R2 * (0.6 + r() * 0.7), h: h + (r() - 0.5) * 8, sp: (7 + r() * 4) * (k % 3 ? 1 : -1), ph: r() * 6.28 }); };
  { const f = T.frameAt(0, 0); flock(f.x, f.z + 20, 40, f.y + 24, 6); }
  flock(...P(110, 20), 70, 26, 8); flock(...P(150, 230), 55, 20, 6); flock(...P(320, 30), 60, 22, 7); flock(...P(260, -160), 50, 40, 5); flock(...P(60, -200), 45, 22, 4);
  const gullIM = new THREE.InstancedMesh(gullGeo, gullMat, gulls.length); gullIM.frustumCulled = false; group.add(gullIM);
  const bp = new V3(), bq = new THREE.Quaternion(), be = new THREE.Euler(0, 0, 0, "YXZ"), bs = new V3(1.6, 1.6, 1.6), bm4 = new THREE.Matrix4();
  const moveGulls = (t) => {
    for (let i = 0; i < gulls.length; i++) {
      const b = gulls[i], a = b.ph + t * b.sp / b.R;
      bp.set(b.cx + Math.cos(a) * b.R, b.h + Math.sin(t * 0.5 + b.ph) * 2.5, b.cz + Math.sin(a) * b.R);
      be.set(0, Math.atan2(-Math.sin(a), Math.cos(a)) + (b.sp < 0 ? Math.PI : 0), (b.sp < 0 ? 0.35 : -0.35)); bq.setFromEuler(be); bm4.compose(bp, bq, bs); gullIM.setMatrixAt(i, bm4);
    }
    gullIM.instanceMatrix.needsUpdate = true;
  };
  // ships: the moored ones bob gently; one sails slowly around the open sea
  const moveShips = (t) => {
    for (const sh of ships) { sh.g.position.y = Math.sin(t * 0.9 + sh.ph) * 0.18 - 0.1; sh.g.rotation.z = Math.sin(t * 0.7 + sh.ph) * 0.02; sh.g.rotation.x = Math.sin(t * 0.55 + sh.ph * 2) * 0.012; }
    const a = t * sailPath.sp; sailer.position.set(sailPath.cx + Math.cos(a) * sailPath.rx, Math.sin(t * 0.8) * 0.25 - 0.1, sailPath.cz + Math.sin(a) * sailPath.rz);
    sailer.rotation.set(Math.sin(t * 0.6) * 0.02, Math.atan2(-Math.sin(a) * sailPath.rx, Math.cos(a) * sailPath.rz), Math.sin(t * 0.8) * 0.04 + 0.05);
  };
  moveGulls(10); moveShips(10);

  return {
    group, gantry, excite: { value: 0 }, people: 0, screen: null,
    update(t) { moveGulls(t); moveShips(t); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const l of lights) l.dispose && l.dispose(); },
  };
}
