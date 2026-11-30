// Frostpeak Summit — everything you see around the road on the snowy mountain track.
// The road is dark asphalt with snow dusted along its edges (painted in code below). Around it: snowbanks
// along both sides, wooden rail fences and red/white padded barriers on the corners, a cozy alpine village
// (chalets with warm lit windows and chimney smoke, a little chapel, the big village pine with lights),
// a moving chair lift, an ice tunnel through a glacier, a cliffside road with a guard rail and a big drop,
// a frozen lake with skaters, snow-laden pine forests, huge snowy peaks all around, and gently falling snow.
// Speed tricks: every repeated thing (each tree, post, rock, chair) is an InstancedMesh, so thousands of
// copies cost one draw call. Buildings are merged into one mesh per material. Snow, smoke and the ice
// glow are done in shaders, so the computer does almost no work for them each frame.
import * as THREE from "../../lib/three.module.min.js";
import { TIME, at, mergeGeos, buildCrowd } from "../scenery.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }; // smooth 0..1 step
// 0 outside [a, d], rises a..b, 1 between b and c, falls c..d (used for "how much of this section are we in")
const win = (s, a, b, c, d) => (s <= a || s >= d ? 0 : s < b ? ss(a, b, s) : s > c ? 1 - ss(c, d, s) : 1);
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

// ---------------------------------------------------------------- the road
// u (canvas x) = across the road, v (canvas y) = along it. Dark cold asphalt, two cleaner tire tracks,
// snow dusted along both edges and in a thin streak down the middle, a few glossy ice patches, and the
// white edge lines peeking out from under the snow. A roughness picture makes the ice patches shiny.
function roadTextures(q = 1) {
  const key = "road" + (q >= 1 ? 1 : 0); if (CACHE[key]) return CACHE[key];
  const W = q >= 1 ? 512 : 256, H = W * 2, k = W / 512, r = rng(7);
  const n = fbm(W, H, 11), fine = vnoise(W, H, Math.round(160 * k), Math.round(320 * k), 3), streak = fbm(W, H, 23, [[3, 0.5], [6, 0.3], [12, 0.2]], 8), ice = fbm(W, H, 5, [[2, 0.6], [4, 0.4]]);
  const R = new Float32Array(W * H), G = new Float32Array(W * H), B = new Float32Array(W * H), Hh = new Float32Array(W * H), RO = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, u = x / W;
    const tr = Math.exp(-(((u - 0.29) / 0.075) ** 2)) + Math.exp(-(((u - 0.71) / 0.075) ** 2));
    let g = 0.37 + (n[i] - 0.5) * 0.08 + (fine[i] - 0.5) * 0.05 + (r() - 0.5) * 0.07 - tr * 0.05;
    // snow: thick at the very edge, patchy a little further in, a thin broken streak down the middle
    const edge = Math.max(0.1 - u, u - 0.9) / 0.1;
    let sn = edge * 1.25 + (streak[i] - 0.5) * 1.1 + (n[i] - 0.5) * 0.5;
    const mid = Math.exp(-(((u - 0.5) / 0.05) ** 2)) * (streak[i] * 1.5 - 0.35);
    sn = Math.max(sn, mid * 0.9);
    sn = ss(0.32, 0.7, sn) * (1 - tr * 0.9);
    const isIce = ice[i] > 0.66 && sn < 0.3 ? ss(0.66, 0.72, ice[i]) : 0;
    let rr = g * 255 * 0.94, gg = g * 255 * 0.98, bb = g * 255 * 1.08;
    // glossy ice patches are a little darker and bluer
    rr = lerp(rr, 52, isIce * 0.5); gg = lerp(gg, 62, isIce * 0.5); bb = lerp(bb, 80, isIce * 0.5);
    // painted edge lines (under the snow)
    const line = (u > 0.052 && u < 0.068) || (u > 0.932 && u < 0.948) ? 1 : 0;
    if (line) { const a = 0.85 * (1 - sn * 0.8); rr = lerp(rr, 226, a); gg = lerp(gg, 230, a); bb = lerp(bb, 232, a); }
    const sv = 0.86 + (fine[i] - 0.5) * 0.12 + (r() - 0.5) * 0.05;
    rr = lerp(rr, 222 * sv, sn); gg = lerp(gg, 230 * sv, sn); bb = lerp(bb, 244 * sv, sn);
    R[i] = rr; G[i] = gg; B[i] = bb;
    Hh[i] = sn * 0.8 + (r() - 0.5) * 0.25 + n[i] * 0.1;
    RO[i] = lerp(lerp(0.9, 0.74, tr), 0.3, isIce) * (1 - sn) + 0.85 * sn;
  }
  const map = texOf(writeRGB(W, H, R, G, B), { aniso: 16 });
  const normalMap = normalOf(Hh, W, H, 1.4);
  const RC = new Float32Array(W * H); for (let i = 0; i < RC.length; i++) RC[i] = RO[i] * 255;
  const roughnessMap = texOf(writeRGB(W, H, RC, RC, RC), { data: true });
  return (CACHE[key] = { map, normalMap, roughnessMap });
}

// clean snow: white with soft blue shading in the hollows and little wind ripples
function snowTextures() {
  if (CACHE.snow) return CACHE.snow;
  const S = 512, n = fbm(S, S, 31), fine = vnoise(S, S, 128, 128, 5), rip = fbm(S, S, 41, [[5, 0.6], [10, 0.4]], 0.35), r = rng(2);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) {
    const v = 0.93 + (n[k] - 0.5) * 0.12 + (fine[k] - 0.5) * 0.05 + (r() - 0.5) * 0.025;
    const hollow = clamp((0.45 - n[k]) * 3, 0, 1) * 0.5;
    R[k] = lerp(238, 196, hollow) * v; G[k] = lerp(242, 212, hollow) * v; B[k] = lerp(252, 240, hollow) * v;
    if (r() < 0.0015) { R[k] = G[k] = B[k] = 255; } // tiny glints
    Hh[k] = n[k] * 0.7 + Math.sin(rip[k] * 18) * 0.12 + fine[k] * 0.1;
  }
  return (CACHE.snow = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2.2) });
}

// granite: cool grey with layered bands and dark cracks
function rockTexture() {
  if (CACHE.rock) return CACHE.rock;
  const S = 512, n = fbm(S, S, 61), crack = fbm(S, S, 62, [[16, 0.6], [32, 0.4]], 0.25), fine = vnoise(S, S, 128, 128, 4), r = rng(5);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, band = 0.5 + 0.5 * Math.sin(y / S * Math.PI * 2 * 5 + n[k] * 6);
    const cr = crack[k] < 0.3 ? (0.3 - crack[k]) * 2.8 : 0;
    const l = (0.66 + band * 0.2 + (n[k] - 0.5) * 0.4 + (fine[k] - 0.5) * 0.14 + (r() - 0.5) * 0.05) * (1 - cr * 0.65);
    R[k] = 138 * l; G[k] = 142 * l; B[k] = 150 * l; Hh[k] = band * 0.5 + n[k] * 0.4 - cr * 0.9 + fine[k] * 0.2;
  }
  return (CACHE.rock = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 3.5) });
}

// chalet logs: stacked round logs (horizontal), warm brown
function logTexture() {
  if (CACHE.logs) return CACHE.logs;
  const S = 256, grain = fbm(S, S, 8, [[3, 0.5], [6, 0.3], [12, 0.2]], 8), r = rng(3), rows = 8, rh = S / rows;
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  const tone = []; for (let j = 0; j < rows; j++) tone.push(0.85 + r() * 0.25);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, j = Math.floor(y / rh), f = (y - j * rh) / rh, round = Math.sin(f * Math.PI);
    const l = tone[j] * (0.55 + round * 0.45) * (0.85 + (grain[k] - 0.5) * 0.35);
    R[k] = 150 * l; G[k] = 96 * l; B[k] = 56 * l; Hh[k] = round + grain[k] * 0.15;
  }
  return (CACHE.logs = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 3) });
}
// plain wood (fences, posts, beams)
function woodTexture() {
  if (CACHE.wood) return CACHE.wood;
  const S = 256, grain = fbm(S, S, 18, [[4, 0.5], [8, 0.3], [16, 0.2]], 6), r = rng(13);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const l = 0.72 + 0.2 * Math.sin(grain[k] * 30) + (r() - 0.5) * 0.06; R[k] = 132 * l; G[k] = 92 * l; B[k] = 60 * l; }
  return (CACHE.wood = texOf(writeRGB(S, S, R, G, B)));
}
// white plaster for the ground floors and the chapel
function plasterTexture() {
  if (CACHE.plaster) return CACHE.plaster;
  const S = 256, n = fbm(S, S, 71), fine = vnoise(S, S, 96, 96, 8), r = rng(4);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const l = 0.9 + (n[k] - 0.5) * 0.12 + (fine[k] - 0.5) * 0.06 + (r() - 0.5) * 0.03; R[k] = 236 * l; G[k] = 228 * l; B[k] = 212 * l; }
  return (CACHE.plaster = texOf(writeRGB(S, S, R, G, B)));
}
// field stone wall (foundations, chimneys, the arch base)
function stoneTexture() {
  if (CACHE.stone) return CACHE.stone;
  const S = 256, c = cnv(S), x = c.getContext("2d"), r = rng(21);
  x.fillStyle = "#5a5e66"; x.fillRect(0, 0, S, S);
  for (let row = 0; row < 8; row++) for (let i = -1; i < 7; i++) {
    const w = 30 + r() * 18, cx = i * 40 + (row % 2) * 20 + r() * 6, cy = row * 32 + 16, l = 105 + r() * 50;
    for (const ox of [-S, 0, S]) {
      const g = x.createRadialGradient(cx + ox - 6, cy - 6, 2, cx + ox, cy, w * 0.7); g.addColorStop(0, `rgb(${l + 20},${l + 22},${l + 26})`); g.addColorStop(1, `rgb(${l - 25},${l - 24},${l - 20})`);
      x.fillStyle = g; x.beginPath(); x.ellipse(cx + ox, cy, w / 2, 13 + r() * 2, (r() - 0.5) * 0.2, 0, Math.PI * 2); x.fill();
    }
  }
  return (CACHE.stone = texOf(c));
}
// a warm lit window: dark wood frame, cross bars, curtains, golden light inside (also used as glow)
function windowTexture(arched) {
  const key = "win" + (arched ? 1 : 0); if (CACHE[key]) return CACHE[key];
  const W = 128, H = 160, c = cnv(W, H), x = c.getContext("2d");
  x.fillStyle = "#2a1a10"; x.fillRect(0, 0, W, H);
  const shape = (p) => { x.beginPath(); if (arched) { x.moveTo(p, H - p); x.lineTo(p, 60); x.arc(W / 2, 60, W / 2 - p, Math.PI, 0); x.lineTo(W - p, H - p); x.closePath(); } else x.rect(p, p, W - 2 * p, H - 2 * p); };
  const g = x.createRadialGradient(W / 2, H * 0.55, 8, W / 2, H * 0.5, 100); g.addColorStop(0, "#fff2c0"); g.addColorStop(0.45, "#ffc868"); g.addColorStop(1, "#d07a30");
  x.fillStyle = g; shape(12); x.fill();
  x.save(); shape(12); x.clip();
  x.fillStyle = "rgba(170,40,30,.75)"; // curtains
  x.beginPath(); x.moveTo(12, 0); x.quadraticCurveTo(44, 70, 22, H); x.lineTo(12, H); x.fill();
  x.beginPath(); x.moveTo(W - 12, 0); x.quadraticCurveTo(W - 44, 70, W - 22, H); x.lineTo(W - 12, H); x.fill();
  x.restore();
  x.fillStyle = "#2a1a10"; x.fillRect(W / 2 - 4, 0, 8, H); x.fillRect(0, H * 0.52 - 4, W, 8);
  x.strokeStyle = "#3e2818"; x.lineWidth = 6; shape(9); x.stroke();
  x.fillStyle = "rgba(255,255,255,.9)"; x.fillRect(4, H - 14, W - 8, 10); // snow on the sill
  return (CACHE[key] = texOf(c, { clamp: true, aniso: 4 }));
}
// carved wooden sign with cream letters (shops, the start arch)
function woodSign(lines, W = 1024, H = 256, o = {}) {
  const c = cnv(W, H), x = c.getContext("2d"), r = rng(W + H + lines.length);
  for (let y = 0; y < H; y += H / 4) { x.fillStyle = `hsl(24,${38 + r() * 10}%,${20 + r() * 7}%)`; x.fillRect(0, y, W, H / 4); x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, y, W, 3); }
  for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(r() * W, r() * H, 30 + r() * 80, 1.5); }
  x.strokeStyle = "#140c06"; x.lineWidth = 14; x.strokeRect(7, 7, W - 14, H - 14);
  // snowflakes in the corners
  if (o.flakes) for (const fx of [H * 0.42, W - H * 0.42]) { x.save(); x.translate(fx, H / 2); x.strokeStyle = "#bfe4ff"; x.lineWidth = H * 0.035; x.lineCap = "round"; for (let k = 0; k < 6; k++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, H * 0.3); x.moveTo(0, H * 0.17); x.lineTo(H * 0.07, H * 0.24); x.moveTo(0, H * 0.17); x.lineTo(-H * 0.07, H * 0.24); x.stroke(); } x.restore(); }
  x.textAlign = "center"; x.textBaseline = "middle";
  lines.forEach((ln, i) => {
    let size = ln.size; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`;
    const maxW = W * (o.flakes ? 0.68 : 0.86), wd = x.measureText(ln.t).width; if (wd > maxW) { size = Math.floor(size * maxW / wd); x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; }
    const y = H * (lines.length > 1 ? (i + 0.62) / (lines.length + 0.25) : 0.54);
    x.lineWidth = size * 0.16; x.strokeStyle = "#0c2440"; x.strokeText(ln.t, W / 2, y); x.fillStyle = ln.color || "#fff4dc"; x.fillText(ln.t, W / 2, y);
  });
  // a cap of snow along the top edge
  x.fillStyle = "#f4f8ff"; x.beginPath(); x.moveTo(0, 0); for (let px = 0; px <= W; px += 16) x.lineTo(px, 8 + Math.abs(Math.sin(px * 0.05)) * 10 + r() * 4); x.lineTo(W, 0); x.fill();
  return texOf(c, { clamp: true });
}
// red/white padded barrier (corners) and the blue "APEX" panels
function barrierTextures() {
  if (CACHE.barrier) return CACHE.barrier;
  const W = 256, H = 128, a = cnv(W, H), x = a.getContext("2d");
  x.fillStyle = "#f4f4f2"; x.fillRect(0, 0, W, H);
  x.fillStyle = "#d81e2a"; for (let i = -H; i < W + H; i += 64) { x.beginPath(); x.moveTo(i, H); x.lineTo(i + 32, H); x.lineTo(i + 32 + H, 0); x.lineTo(i + H, 0); x.fill(); }
  const sh = x.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, "rgba(255,255,255,.25)"); sh.addColorStop(0.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = sh; x.fillRect(0, 0, W, H);
  const b = cnv(W, H), y = b.getContext("2d"), g = y.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1a5ad0"); g.addColorStop(1, "#0c3a96"); y.fillStyle = g; y.fillRect(0, 0, W, H);
  y.font = 'italic 64px "Russo One", "Arial Black", sans-serif'; y.textAlign = "center"; y.textBaseline = "middle"; y.fillStyle = "#fff"; y.fillText("APEX", W / 2, H / 2 + 4);
  y.fillStyle = "rgba(255,255,255,.85)"; y.fillRect(0, 6, W, 6); y.fillRect(0, H - 12, W, 6);
  return (CACHE.barrier = { stripe: texOf(a), apex: texOf(b) });
}
// blue chevron board with white arrows (glows a little); flip = arrows point the other way
function chevronTextures(flip) {
  const key = "chev" + flip; if (CACHE[key]) return CACHE[key];
  const W = 256, H = 128, c = cnv(W, H), x = c.getContext("2d"), e = cnv(W, H), ex = e.getContext("2d");
  x.fillStyle = "#123c9a"; x.fillRect(0, 0, W, H); x.strokeStyle = "#0a2050"; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
  ex.fillStyle = "#000"; ex.fillRect(0, 0, W, H);
  for (const ctx of [x, ex]) {
    ctx.save(); if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    for (let k = 0; k < 3; k++) { const ox = 40 + k * 62; ctx.beginPath(); ctx.moveTo(ox, 20); ctx.lineTo(ox + 34, 20); ctx.lineTo(ox + 72, 64); ctx.lineTo(ox + 34, 108); ctx.lineTo(ox, 108); ctx.lineTo(ox + 38, 64); ctx.closePath(); ctx.fillStyle = "#ffffff"; ctx.fill(); }
    ctx.restore();
  }
  x.fillStyle = "#f4f8ff"; x.fillRect(0, 0, W, 9); // snow on top
  return (CACHE[key] = { map: texOf(c, { clamp: true }), emissive: texOf(e, { clamp: true }) });
}
// blue and white curb blocks with a little snow
function curbTexture() {
  if (CACHE.curb) return CACHE.curb;
  const W = 64, H = 256, c = cnv(W, H), x = c.getContext("2d");
  for (let y = 0; y < H; y += 64) { x.fillStyle = "#1f5fd8"; x.fillRect(0, y, W, 32); x.fillStyle = "#f2f4f8"; x.fillRect(0, y + 32, W, 32); }
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "rgba(0,0,0,.18)"); g.addColorStop(0.5, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(0,0,0,.2)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = "rgba(240,246,255,.85)"; x.fillRect(W - 12, 0, 12, H);
  return (CACHE.curb = texOf(c));
}

// =====================================================================================================
// SHADERS
// =====================================================================================================
const NOISE_GLSL = `
float fh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float fn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(fh(i), fh(i+vec2(1,0)), f.x), mix(fh(i+vec2(0,1)), fh(i+vec2(1,1)), f.x), f.y); }
float ff(vec2 p){ return fn(p) * 0.55 + fn(p * 2.1 + 3.1) * 0.3 + fn(p * 4.3 + 7.7) * 0.15; }
`;

// Adds a snow layer to anything: surfaces facing up turn white (rocks, cliff ledges, roofs of props).
// `thr` = how flat a surface must be to hold snow (1 = only perfectly flat).
function snowify(mat, thr = 0.55, key = "a") {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.snowThr = { value: thr };
    sh.vertexShader = "varying vec3 vSnN; varying vec3 vSnP;\n" + sh.vertexShader
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>
      #ifdef USE_INSTANCING
        vSnN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
      #else
        vSnN = normalize(mat3(modelMatrix) * objectNormal);
      #endif
      `)
      .replace("#include <project_vertex>", `#include <project_vertex>
      vec4 snP4 = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        snP4 = instanceMatrix * snP4;
      #endif
      vSnP = (modelMatrix * snP4).xyz;
      `);
    sh.fragmentShader = "uniform float snowThr; varying vec3 vSnN; varying vec3 vSnP;\n" + NOISE_GLSL + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float snK = smoothstep(snowThr, snowThr + 0.14, normalize(vSnN).y + (fn(vSnP.xz * 0.7 + vSnP.y * 0.3) - 0.5) * 0.28);
      vec3 snC = vec3(0.86, 0.9, 0.97) * (0.94 + fn(vSnP.xz * 3.0) * 0.08);
      diffuseColor.rgb = mix(diffuseColor.rgb, snC, snK);
      `);
  };
  mat.customProgramCacheKey = () => "frostSnow" + key;
  return mat;
}

// a gentle wind sway for tree tops (only parts above `base` metres move)
function swayMat(mat, amt, key) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float swPh = instanceMatrix[3].x * 0.05 + instanceMatrix[3].z * 0.07;
      #else
        float swPh = 0.0;
      #endif
      float swK = max(0.0, position.y - 2.0) * ${amt.toFixed(4)};
      transformed.x += sin(time * 1.1 + swPh) * swK; transformed.z += cos(time * 0.9 + swPh * 1.3) * swK * 0.6;
      `);
  };
  mat.customProgramCacheKey = () => "frostSway" + key;
  return mat;
}

// camera-facing sprites drawn in one call (chimney smoke, lamp glow). Each instance: position + size.
// rise > 0: the sprite drifts upward, grows and fades out, then starts again (smoke).
function billboardMat(frag, o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 }, tint: { value: new THREE.Color(o.tint ?? 0xffffff) } }]),
    vertexShader: `uniform float time; varying vec2 vUv; varying float vSeed; varying float vLife;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
        vSeed = fract(wp.x * 0.1371 + wp.z * 0.3117 + float(gl_InstanceID) * 0.618);
        float life = fract(time * ${(o.speed ?? 0.1).toFixed(3)} + vSeed); vLife = life;
        float grow = 1.0;
        ${o.rise ? `wp.xyz += vec3(life * ${o.rise.toFixed(2)} * 0.45, life * ${o.rise.toFixed(2)}, life * ${o.rise.toFixed(2)} * 0.15); grow = 0.7 + life * 1.8;` : ""}
        vec4 mvPosition = viewMatrix * wp + vec4(position.x * sx * grow, position.y * sy * grow, 0.0, 0.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; uniform vec3 tint; varying vec2 vUv; varying float vSeed; varying float vLife;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){ ${frag}
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true, blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  m.uniforms.time = TIME;
  return m;
}
const SMOKE_FRAG = `
  vec2 p = vUv - 0.5; float d = length(p) * 2.0;
  float n = ff(vUv * 2.5 + vec2(vSeed * 9.0, -time * 0.2));
  float a = smoothstep(1.0, 0.2, d) * (0.5 + 0.5 * n) * smoothstep(0.0, 0.12, vLife) * (1.0 - vLife) * 0.55;
  gl_FragColor = vec4(tint * (0.9 + n * 0.12), a);`;
const GLOW_FRAG = `
  float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * (0.85 + 0.15 * sin(time * 3.0 + vSeed * 30.0));
  gl_FragColor = vec4(tint * a, 1.0);`;

// glowing ice for the tunnel: layered blue noise with bright veins and a soft rim (no lights needed)
function iceWallMat() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 } }]),
    vertexShader: `varying vec3 vW; varying vec3 vN;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
        vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; varying vec3 vW; varying vec3 vN;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){
        vec2 q = vec2(vW.x + vW.z, vW.y);
        float n1 = ff(q * 0.09 + vec2(0.0, time * 0.01));
        float n2 = ff(q * 0.35 + 4.0);
        float vein = smoothstep(0.035, 0.0, abs(fn(q * 0.22 + n1 * 1.6) - 0.5));
        vec3 deep = vec3(0.03, 0.17, 0.36), midc = vec3(0.12, 0.46, 0.74), pale = vec3(0.62, 0.88, 1.0);
        vec3 col = mix(deep, midc, smoothstep(0.25, 0.75, n1));
        col = mix(col, pale, smoothstep(0.62, 0.92, n2) * 0.6);
        col += vein * vec3(0.55, 0.85, 1.0) * 0.55;
        // light seems to come through the thinner ice higher up
        col *= 0.8 + 0.45 * smoothstep(1.0, 9.0, vW.y - floor(vW.y / 1000.0) * 1000.0 - 0.0);
        vec3 V = normalize(cameraPosition - vW); float rim = pow(1.0 - abs(dot(V, normalize(vN))), 2.5);
        col += rim * vec3(0.35, 0.65, 0.95) * 0.5;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    side: THREE.DoubleSide, fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// =====================================================================================================
// GEOMETRY HELPERS
// =====================================================================================================
// a strip that follows the track: sect(k) returns the cross-section as [[d, y], ...] (d = sideways)
function ribbon(T, from, to, step, sect, o = {}) {
  const pos = [], uv = [], idx = []; let row = 0, R = 0;
  const wallL = T.halfWidth + T.runoff[0], wallR = T.halfWidth + T.runoff[1];
  for (let i = from; i <= to; i += step) {
    const k = T.wrapI(Math.round(i)), rx = -T.TZ[k], rz = T.TX[k], b = T.BANK[k];
    const pts = sect(k, i); R = pts.length;
    pts.forEach(([d, y], j) => { pos.push(T.X[k] + rx * d, T.Y[k] + clamp(d, -wallL, wallR) * b + y, T.Z[k] + rz * d); const u0 = o.u ? o.u(j, R, d, y) : j / (R - 1), v0 = i * T.ds / (o.vScale || 1); if (o.swap) uv.push(v0, u0); else uv.push(u0, v0); });
    if (row) { const p0 = (row - 1) * R, p1 = row * R; for (let j = 0; j < R - 1; j++) idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
    row++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// make sure a mostly-flat surface faces up (or `toward` a point) — flips the triangle order if needed
function orient(g, test) {
  const n = g.attributes.normal; let sum = 0; for (let i = 0; i < n.count; i += 7) sum += test(i, n);
  if (sum >= 0) return g;
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); return g;
}
function lumpy(g, amt, r) { const p = g.attributes.position, map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + "," + p.getY(i).toFixed(3) + "," + p.getZ(i).toFixed(3); if (!map.has(k)) map.set(k, [(r() - 0.5) * amt, (r() - 0.5) * amt, (r() - 0.5) * amt]); const j = map.get(k); p.setXYZ(i, p.getX(i) + j[0], p.getY(i) + j[1], p.getZ(i) + j[2]); } g.computeVertexNormals(); return g; }
// merge pieces, giving each its own colour (vertex colours)
function mergeColored(list) {
  const parts = list.map(([g, col]) => [g.index ? g.toNonIndexed() : g, new THREE.Color(col)]);
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let off = 0;
  for (const [g, col] of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count; P.set(g.attributes.position.array, off * 3); N.set(g.attributes.normal.array, off * 3); if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), off * 2);
    for (let i = 0; i < c; i++) { C[(off + i) * 3] = col.r; C[(off + i) * 3 + 1] = col.g; C[(off + i) * 3 + 2] = col.b; }
    off += c;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.setAttribute("color", new THREE.BufferAttribute(C, 3)); out.computeBoundingSphere();
  return out;
}
// a box whose texture repeats every `tile` metres on every face (instead of stretching)
function boxUV(w, h, d, tile = 2) {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile); }
  return g;
}
function tri(a, b, c, tile = 2) { // one triangle (with uvs from x/y)
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([...a, ...b, ...c], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([a[0] / tile, a[1] / tile, b[0] / tile, b[1] / tile, c[0] / tile, c[1] / tile], 2)); g.computeVertexNormals(); return g;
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

// ---------------------------------------------------------------- snowy pine tree
// Tiers of dark green cones; each tier wears a flatter white "snow skirt" on its upper half.
// The trunk, needles and snow are one mesh with vertex colours, so a whole forest is one draw call.
function pineShape(H, tiers, rad, segs, seed) {
  const r = rng(seed), parts = [];
  parts.push([at(new THREE.CylinderGeometry(0.16 * H / 10, 0.32 * H / 10, H * 0.3, 6), 0, H * 0.15, 0), 0x4a3424]);
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1), y0 = H * (0.16 + 0.66 * f), R = rad * (1 - f * 0.8) * (0.92 + r() * 0.16), h = H * (0.34 - f * 0.12);
    const cone = new THREE.ConeGeometry(R, h, segs, 1, true); cone.translate(0, y0 + h / 2, 0);
    // droop the rim a little so the outline looks like branches instead of a perfect cone
    const p = cone.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < y0 + 0.01) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) - Math.abs(Math.sin(a * segs / 2)) * h * 0.18 - r() * h * 0.06); }
    cone.computeVertexNormals();
    const green = new THREE.Color().setHSL(0.38 + (r() - 0.5) * 0.03, 0.42, 0.12 + f * 0.03);
    parts.push([cone, green]);
    const cap = new THREE.ConeGeometry(R * 0.78, h * 0.5, segs, 1, true); cap.translate(0, y0 + h * 0.75 + 0.05, 0);
    const cp = cap.attributes.position; for (let i = 0; i < cp.count; i++) if (cp.getY(i) < y0 + h * 0.55) { const a = Math.atan2(cp.getZ(i), cp.getX(i)); cp.setY(i, cp.getY(i) - Math.abs(Math.sin(a * 3 + t)) * h * 0.1); }
    cap.computeVertexNormals();
    parts.push([cap, 0xe6ecf6]);
  }
  return mergeColored(parts);
}

// =====================================================================================================
// TRACK SURFACE (called before build)
// =====================================================================================================
export function surface(gfx, T) {
  const R = roadTextures(gfx.scale), S = snowTextures();
  const roadMaterial = new THREE.MeshStandardMaterial({ map: R.map, normalMap: R.normalMap, roughnessMap: R.roughnessMap, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 1, metalness: 0, color: 0xffffff, envMapIntensity: 0.35 });
  const vergeMaterial = new THREE.MeshStandardMaterial({ map: S.map, normalMap: S.normalMap, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.9, color: 0xe2e8f2 });
  const curbMaterial = new THREE.MeshStandardMaterial({ map: curbTexture(), roughness: 0.6 });
  return { roadMaterial, roadRepeat: 24, vergeMaterial, curbMaterial, walls: false };
}

// =====================================================================================================
// BUILD THE WORLD
// =====================================================================================================
export function build(scene, T, terrain, gfx, sky) {
  const group = new THREE.Group(); scene.add(group);
  const r = rng(1207), sc = T.def.scale || 1, P = (x, z) => [x * sc, z * sc];
  const L = T.length, F = {}, HW = T.halfWidth, runMax = Math.max(...T.runoff);
  const wallOf = (side) => HW + (side < 0 ? T.runoff[0] : T.runoff[1]);
  const hiQ = gfx.shadows >= 2048, dens = gfx.trees, lowQ = !gfx.shadows;
  const sOf = (x, z) => T.atOf({ near: [x, z] }) * L;
  const idx = (s) => T.wrapI(Math.round(T.wrapS(s) / T.ds));
  const lights = [];

  // ---- crisp winter light: deep blue sky, pale horizon, cool fog, snow bouncing light back up
  if (sky) {
    if (sky.mat) { const U = sky.mat.uniforms; U.top.value.set(0x2a62c4); U.hor.value.set(0xd8e6f6); U.bot.value.set(0xc4d2e2); U.sunCol.value.set(0xfff2e0); }
    if (sky.sun) { sky.sun.intensity = 3.5; sky.sun.color.set(0xfff4e8); }
    if (sky.hemi) { sky.hemi.color.set(0xcfe0ff); sky.hemi.groundColor.set(0xaab8cc); sky.hemi.intensity = 1.35; }
  }
  if (scene.fog) { scene.fog.color.set(0xd4e2f0); scene.fog.near = 280; }

  // ---- section positions along the lap (metres from the start line)
  const sT0 = sOf(252, 114), sT1 = sOf(256, 42);            // ice tunnel
  const sC0 = sOf(270, -20), sC1 = sOf(316, -126);           // cliffside road
  const sM0 = sOf(60, 200), sM1 = sOf(296, -186);            // mountainside (rock rises on the right)
  const sLift = sOf(5, 98);                                   // where the ski lift crosses the road
  const lake = T.def.lakes[0], LK = { x: lake[0] * sc, z: lake[1] * sc, rx: lake[2] * sc, rz: lake[3] * sc, y: lake[4] };
  const inLake = (x, z, m = 1) => ((x - LK.x) / LK.rx) ** 2 + ((z - LK.z) / LK.rz) ** 2 < m;
  const inTunnel = (s, m = 0) => { s = T.wrapS(s); return s > sT0 - m && s < sT1 + m; };
  const inCliff = (s, m = 0) => { s = T.wrapS(s); return s > sC0 - m && s < sC1 + m; };
  const lift = { A: P(48, 92), B: P(-240, 130) };
  const nearLift = (x, z, m) => { const ax = lift.A[0], az = lift.A[1], bx = lift.B[0] - ax, bz = lift.B[1] - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz), 0, 1); return Math.hypot(x - ax - bx * t, z - az - bz * t) < m; };

  // =================================================================== SHAPE THE MOUNTAINS (sculpt the ground)
  // The shared ground follows the road and rolls away into hills. Here we raise a glacier ridge over the
  // ice tunnel, a rock wall on the right of the mountain road, dig the drop on the left of the cliff road,
  // and pile up a big ski hill west of the village (where the chair lift goes).
  const tm = terrain.mesh, tg = tm.geometry, tp = tg.attributes.position, tcx = tm.position.x, tcz = tm.position.z;
  const tSize = tg.parameters.width, tRes = tg.parameters.widthSegments;
  const q = {}, heights = new Float32Array(tp.count);
  const hill = [P(-245, 140), 300, 92], hill2 = [P(420, 60), 340, 120], hill3 = [P(380, -260), 260, 70];
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i) + tcx, z = tp.getZ(i) + tcz; let h = tp.getY(i);
    T.query(x, z, -1, null, q);
    const ad = Math.abs(q.d), side = q.d < 0 ? -1 : 1, wall = q.hw + (side < 0 ? T.runoff[0] : T.runoff[1]), ry = q.centerY;
    const far = ss(wall + 10, wall + 90, ad);
    // big hills (ski hill, mountains east of the course)
    for (const [[hx, hz], hr, hh] of [hill, hill2, hill3]) { const dd = Math.hypot(x - hx, z - hz) / hr; if (dd < 1) h += hh * (1 - dd * dd) * (1 - dd * dd) * far; }
    // mountainside: rock rises on the right of the climb, tunnel and cliff road
    const wM = win(q.s, sM0 - 60, sM0 + 40, sM1 - 40, sM1 + 40);
    const raise = (add) => { if (add > 0.05) h = Math.max(h, ry - 1.2 + add); };
    if (wM > 0 && side > 0 && ad < 260) raise(wM * (6 * ss(wall + 12, wall + 30, ad) + 30 * ss(wall + 30, wall + 160, ad)) * (1 - ss(180, 260, ad)));
    // glacier ridge over the ice tunnel (both sides)
    const wT = win(q.s, sT0 - 30, sT0 + 4, sT1 - 4, sT1 + 30);
    if (wT > 0 && ad < 150) raise(wT * (14 * ss(wall + 22, wall + 40, ad) + 10 * ss(wall + 40, wall + 80, ad)) * (1 - ss(110, 150, ad)));
    // cliff road: tall rock wall on the right, a deep drop on the left toward the frozen lake
    const wC = win(q.s, sC0 - 40, sC0 + 10, sC1 - 10, sC1 + 40);
    if (wC > 0 && side > 0 && ad < 200) raise(wC * (16 * ss(wall + 10, wall + 18, ad) + 18 * ss(wall + 18, wall + 70, ad)) * (1 - ss(140, 200, ad)));
    if (wC > 0 && side < 0 && ad < 160) { const target = Math.max(ry - 34, LK.y + 0.8); h = Math.min(h, lerp(h, target, wC * ss(wall + 2, wall + 14, ad) * (1 - ss(90, 160, ad)))); }
    tp.setY(i, h); heights[i] = h;
  }
  tp.needsUpdate = true; tg.computeVertexNormals();
  // new height lookup that matches the sculpted ground exactly (same maths as the shared one)
  const heightAt = (x, z) => {
    const fx = ((x - tcx) / tSize + 0.5) * tRes, fz = ((z - tcz) / tSize + 0.5) * tRes;
    const ix = clamp(Math.floor(fx), 0, tRes - 1), iz = clamp(Math.floor(fz), 0, tRes - 1), tx = fx - ix, tz = fz - iz, Wd = tRes + 1;
    const a = heights[iz * Wd + ix], b = heights[iz * Wd + ix + 1], c = heights[(iz + 1) * Wd + ix], d = heights[(iz + 1) * Wd + ix + 1];
    return (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;
  };
  terrain.heightAt = heightAt;
  // repaint the ground: snow everywhere, grey rock on steep slopes (decided per pixel by the slope)
  const snowT = snowTextures(), rockT = rockTexture();
  {
    const col = tg.attributes.color, cc = new THREE.Color();
    for (let i = 0; i < tp.count; i++) { const x = tp.getX(i) + tcx, z = tp.getZ(i) + tcz, n = Math.sin(x * 0.021) * Math.cos(z * 0.017) * 0.5 + 0.5; cc.setRGB(0.9 + n * 0.08, 0.93 + n * 0.06, 1.0); col.setXYZ(i, cc.r, cc.g, cc.b); }
    col.needsUpdate = true;
    const map = snowT.map.clone(); map.repeat.set(tSize / 11, tSize / 11); map.needsUpdate = true;
    const nm = snowT.normalMap.clone(); nm.repeat.copy(map.repeat); nm.needsUpdate = true;
    const mat = new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.6, 0.6), vertexColors: true, roughness: 0.92, color: 0xe4eaf4 });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.rockMap = { value: rockT.map };
      sh.vertexShader = "varying vec3 vTW; varying vec3 vTN;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n vTW = (modelMatrix * vec4(transformed, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * objectNormal);\n");
      sh.fragmentShader = "uniform sampler2D rockMap; varying vec3 vTW; varying vec3 vTN;\n" + NOISE_GLSL + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
        float stp = smoothstep(0.82, 0.62, vTN.y + (fn(vTW.xz * 0.08) - 0.5) * 0.18);
        vec3 rk = texture2D(rockMap, vec2((vTW.x + vTW.z) * 0.03, vTW.y * 0.045)).rgb * vec3(0.72, 0.75, 0.82);
        diffuseColor.rgb = mix(diffuseColor.rgb, rk, stp);
        `);
    };
    mat.customProgramCacheKey = () => "frostGround";
    const old = tm.material; tm.material = mat; old.dispose();
  }

  // ---- shared materials
  const S = snowT, woodT = woodTexture(), logT = logTexture();
  const mats = {
    snow: new THREE.MeshStandardMaterial({ map: S.map, normalMap: S.normalMap, normalScale: new THREE.Vector2(0.7, 0.7), roughness: 0.88, color: 0xe6ecf6 }),
    rock: snowify(new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.92, color: 0xd0d4dc }), 0.5, "rock"),
    wood: new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.85 }),
    darkWood: new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.85, color: 0x8a6a58 }),
    logs: new THREE.MeshStandardMaterial({ map: logT.map, normalMap: logT.normalMap, roughness: 0.85 }),
    plaster: new THREE.MeshStandardMaterial({ map: plasterTexture(), roughness: 0.95 }),
    stone: new THREE.MeshStandardMaterial({ map: stoneTexture(), roughness: 0.92 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x4a3226, roughness: 0.8 }),
    paint: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.75, roughness: 0.35 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x30343c, metalness: 0.6, roughness: 0.45 }),
    window: (() => { const t = windowTexture(false); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.95, roughness: 0.4 }); })(),
    windowArch: (() => { const t = windowTexture(true); return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.95, roughness: 0.4 }); })(),
    lamp: new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc060, emissiveIntensity: 1.6, roughness: 0.4 }),
    ice: new THREE.MeshStandardMaterial({ color: 0xa8dcff, emissive: 0x2a6cb0, emissiveIntensity: 0.35, roughness: 0.12, metalness: 0.05, transparent: true, opacity: 0.88 }),
  };
  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const logGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); logGeo.rotateX(Math.PI / 2);

  // ---------------------------------------------------------------- places nothing else may stand on
  const avoid = []; // [x, z, radius]
  const blocked = (x, z, rad = 0) => { for (const a of avoid) if (Math.hypot(x - a[0], z - a[1]) < a[2] + rad) return true; return inLake(x, z, 1.35); };
  const trackDist = (x, z) => { const i = T.nearest(x, z, -1); return Math.hypot(x - T.X[i], z - T.Z[i]) - T.HW[i]; };
  // random spots in a band beside the track: dMin..dMax = metres beyond the physics wall
  const band = (count, dMin, dMax, o = {}) => {
    const out = []; let tries = 0;
    while (out.length < count && tries++ < count * 10) {
      const s = r() * L, side = r() < 0.5 ? -1 : 1, i = idx(s);
      const d = T.HW[i] + (side < 0 ? T.runoff[0] : T.runoff[1]) + dMin + Math.pow(r(), o.pow || 1) * (dMax - dMin);
      T.frameAt(s, side * d, F); const x = F.x, z = F.z;
      if (trackDist(x, z) < runMax + dMin * 0.9 || blocked(x, z, o.rad || 0)) continue;
      if (o.skip && o.skip(s, side, d - T.HW[i])) continue;
      out.push({ x, z, y: heightAt(x, z) - 0.2, s, side, d, tx: F.tx, tz: F.tz });
    }
    return out;
  };

  // =================================================================== SNOWBANKS (along both walls)
  // A soft ridge of ploughed snow right where the invisible wall is, so bumping the wall = bumping the bank.
  const bankH = (i) => 1 + 0.22 * Math.sin(i * 0.083) + 0.14 * Math.sin(i * 0.31 + 1.7) + 0.08 * Math.sin(i * 1.13);
  const bankParts = [];
  for (const side of [-1, 1]) {
    const dW = wallOf(side);
    const skip = (s) => inTunnel(s, 3) || (side < 0 && inCliff(s, -4));
    let a = -1;
    for (let i = 0; i <= T.N; i++) {
      const on = i < T.N && !skip(i * T.ds);
      if (on && a < 0) a = i;
      if ((!on || i === T.N) && a >= 0) {
        const b = on ? i : i - 1;
        if (b - a > 4) bankParts.push(orient(ribbon(T, a, b + (b === T.N - 1 ? 1 : 0), 1, (k, ii) => {
          const m = bankH(ii) * (side < 0 ? 1.05 : 1);
          return [[dW - 1.9, -0.06], [dW - 1.1, 0.26 * m], [dW - 0.4, 0.7 * m], [dW + 0.4, 1.0 * m], [dW + 1.4, 0.94 * m], [dW + 2.5, 0.55 * m], [dW + 3.6, 0.05], [dW + 4.4, -2.2]].map(([d, y]) => [side * d, y]);
        }, { vScale: 6, u: (j, R) => j / (R - 1) * 0.9 }), (i2, n) => n.getY(i2)));
        a = -1;
      }
    }
  }
  { const m = new THREE.Mesh(mergeGeos(bankParts), mats.snow); m.receiveShadow = true; m.castShadow = hiQ; group.add(m); }

  // =================================================================== FENCES, PADDED BARRIERS, GUARD RAIL, CHEVRONS
  const postItems = [], railItems = [], capItems = [], padStripe = [], padApex = [], grPost = [], grRail = [], reflItems = [], chevL = [], chevR = [];
  for (const side of [-1, 1]) {
    const dW = wallOf(side); let prev = null, n = 0;
    for (let s = 0; s <= L; s += 3.2) {
      const i = idx(s), k = T.K[i], f = T.frameAt(s, side * (dW + 2.1));
      const cornerOut = Math.abs(k) > 0.0085 && Math.sign(k) === side;
      if (Math.abs(s) < 4 || Math.abs(s - L) < 4 || inTunnel(s, 2)) { prev = null; continue; }
      if (side < 0 && inCliff(s, -2)) { // guard rail above the drop
        const g = T.frameAt(s, side * (dW + 0.15)), cur = [g.x, g.y, g.z];
        grPost.push({ m: beamM([g.x, g.y - 0.8, g.z], [g.x, g.y + 0.95, g.z], 0.16, 0.16) });
        if (prev) { grRail.push({ m: beamM([prev[0], prev[1] + 0.72, prev[2]], [cur[0], cur[1] + 0.72, cur[2]], 0.08, 0.34) }); if (n++ % 3 === 0) reflItems.push({ x: g.x - side * g.rx * 0.08, y: g.y + 0.72, z: g.z - side * g.rz * 0.08, ry: g.yaw, s: 1 }); }
        prev = cur; continue;
      }
      if (cornerOut) { // padded red/white barrier panels on the snowbank, facing the road
        const g = T.frameAt(s + 1.6, side * (dW + 0.75)), y0 = g.y + bankH(i) * 0.9;
        const ang = Math.atan2(g.tx, g.tz);
        (n++ % 5 === 2 ? padApex : padStripe).push({ x: g.x, y: y0 + 0.55, z: g.z, ry: ang, sx: 0.32, sy: 1.1, sz: 3.15 });
        prev = null; continue;
      }
      // wooden split-rail fence along the back of the snowbank
      const cur = [f.x, f.y + 0.55, f.z];
      postItems.push({ m: beamM([f.x, f.y - 0.2, f.z], [f.x, f.y + 2.05, f.z], 0.2, 0.2) });
      capItems.push({ x: f.x, y: f.y + 2.07, z: f.z, sx: 0.3, sy: 0.12, sz: 0.3, ry: f.yaw });
      if (prev) for (const h of [0.9, 1.6]) { railItems.push({ m: beamM([prev[0], prev[1] + h, prev[2]], [cur[0], cur[1] + h, cur[2]], 0.11, 0.17) }); capItems.push({ m: beamM([prev[0], prev[1] + h + 0.11, prev[2]], [cur[0], cur[1] + h + 0.11, cur[2]], 0.16, 0.07) }); }
      prev = cur;
    }
    // chevron boards on the outside of the sharper corners (the arrows point the way the road goes)
    for (let s = 0; s < L; s += 10) {
      const i = idx(s), k = T.K[i]; if (Math.abs(k) < 0.012 || Math.sign(k) !== side || inTunnel(s, 4) || (side < 0 && inCliff(s))) continue;
      const f = T.frameAt(s, side * (dW + 0.2));
      const N = new V3(-side * f.rx - f.tx * 0.45, 0, -side * f.rz - f.tz * 0.45).normalize(), Y = new V3(0, 1, 0), X = new V3().crossVectors(Y, N);
      const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(1.9), Y.multiplyScalar(0.95), N); m.setPosition(f.x, f.y + bankH(i) + 1.55, f.z);
      (side > 0 ? chevR : chevL).push({ m });
      postItems.push({ m: beamM([f.x, f.y, f.z - 0], [f.x, f.y + bankH(i) + 1.1, f.z], 0.12, 0.12) });
    }
  }
  scatter(group, boxGeo, mats.wood, [...postItems, ...railItems], { shadow: hiQ, cell: 500 });
  scatter(group, boxGeo, mats.snow, capItems, { cell: 500 });
  { const B = barrierTextures(); scatter(group, boxGeo, new THREE.MeshStandardMaterial({ map: B.stripe, roughness: 0.6 }), padStripe, { shadow: hiQ, cell: 500 }); scatter(group, boxGeo, new THREE.MeshStandardMaterial({ map: B.apex, roughness: 0.6 }), padApex, { shadow: hiQ, cell: 500 }); }
  scatter(group, boxGeo, mats.metal, [...grPost, ...grRail], { shadow: hiQ, cell: 500 });
  scatter(group, new THREE.BoxGeometry(0.06, 0.12, 0.22), new THREE.MeshStandardMaterial({ color: 0xff8a20, emissive: 0xff6a00, emissiveIntensity: 1.2 }), reflItems, { cell: 800 });
  const chevGeo = new THREE.PlaneGeometry(1, 1);
  for (const [list, flip] of [[chevL, false], [chevR, true]]) { const t = chevronTextures(flip); scatter(group, chevGeo, new THREE.MeshStandardMaterial({ map: t.map, emissive: 0xffffff, emissiveMap: t.emissive, emissiveIntensity: 0.55, roughness: 0.6 }), list, { cell: 600 }); }

  // =================================================================== CLIFFSIDE ROCK (wall on the right, drop on the left)
  {
    const rk = rng(77), noise = (i, j) => Math.sin(i * 0.21 + j * 1.7) * 0.6 + Math.sin(i * 0.057 + j * 2.9) * 0.9 + (rk() - 0.5) * 0.5;
    const i0 = idx(sC0 - 30), i1 = idx(sC1 + 30), parts = [];
    // right: a broken rock wall that rises in ledges above the road
    const wR = ribbon(T, i0, i1, 2, (k, i) => {
      const w = win(i * T.ds, sC0 - 30, sC0 + 8, sC1 - 8, sC1 + 30), dW = wallOf(1);
      return [[dW + 3.1, -0.4], [dW + 3.4, 1.6], [dW + 4.6, 3.4], [dW + 4.9, 6.2], [dW + 6.6, 7.6], [dW + 7.0, 10.8], [dW + 9.2, 12.4], [dW + 9.8, 15.6], [dW + 13, 17.5], [dW + 17, 20.5]].map(([d, y], j) => [d + noise(i, j) * 1.4, (y + (j > 0 ? noise(i + 7, j) * 1.1 : 0)) * w + (j > 0 ? -0.4 * (1 - w) : 0)]);
    }, { vScale: 7, u: (j, R, d, y) => y / 7, swap: true });
    parts.push(orient(wR, (i2, n) => { const x = wR.attributes.position.getX(i2), z = wR.attributes.position.getZ(i2), k = T.nearest(x, z, -1); return (T.X[k] - x) * n.getX(i2) + (T.Z[k] - z) * n.getZ(i2); }));
    // left: the rock face under the road edge, falling away toward the lake
    const wL = ribbon(T, i0, i1, 2, (k, i) => {
      const w = win(i * T.ds, sC0 - 30, sC0 + 8, sC1 - 8, sC1 + 30), dW = wallOf(-1);
      return [[dW + 1.6, -0.6], [dW + 2.6, -2.2], [dW + 3.0, -5.5], [dW + 5.2, -8], [dW + 5.8, -13], [dW + 8.6, -16], [dW + 9.4, -21.5], [dW + 14.5, -27.5], [dW + 19, -33]].map(([d, y], j) => [-(d + noise(i, j + 9) * 1.3), y * w - (j > 0 ? noise(i + 3, j) * 1.0 * w : 0)]);
    }, { vScale: 7, u: (j, R, d, y) => -y / 7, swap: true });
    parts.push(orient(wL, (i2, n) => { const x = wL.attributes.position.getX(i2), z = wL.attributes.position.getZ(i2), k = T.nearest(x, z, -1); return -((T.X[k] - x) * n.getX(i2) + (T.Z[k] - z) * n.getZ(i2)); }));
    const m = new THREE.Mesh(mergeGeos(parts), mats.rock); m.castShadow = hiQ; m.receiveShadow = true; group.add(m);
  }

  // =================================================================== ICE TUNNEL (through the glacier)
  const HH = 10.5;
  {
    const i0 = idx(sT0), i1 = idx(sT1);
    const arch = (k, e) => { // e = extra thickness outward
      const dl = -(wallOf(-1) + 0.4 + e), dr = wallOf(1) + 0.4 + e, mid = (dl + dr) / 2, half = (dr - dl) / 2, pts = [[dl, -0.8], [dl, 2.6]];
      for (let a = 1; a < 12; a++) { const t = Math.PI - a / 12 * Math.PI; pts.push([mid + Math.cos(t) * half, 2.6 + Math.sin(t) * (HH - 2.6 + e)]); }
      pts.push([dr, 2.6], [dr, -0.8]); return pts;
    };
    const shell = ribbon(T, i0, i1, 1, (k) => arch(k, 0), { vScale: 4 });
    const iceM = new THREE.Mesh(shell, iceWallMat()); iceM.castShadow = true; group.add(iceM);
    // outside: a glacier of snow and blue ice piled over the tunnel, with ice walls around both openings
    const Wm = wallOf(1) + 30, gn = (i, j) => (Math.sin(i * 0.13 + j * 1.9) * 1.2 + Math.sin(i * 0.041 + j * 0.7) * 1.6) * Math.sin(Math.PI * j / 14);
    const mound = (k, i) => { const out = []; for (let j = 0; j <= 14; j++) { const t = j / 14; out.push([lerp(-Wm, Wm, t) + gn(i + 5, j) * 0.8, -3 + (HH + 9) * Math.pow(Math.sin(Math.PI * t), 0.5) + gn(i, j)]); } return out; };
    const roof = ribbon(T, i0, i1, 1, mound, { vScale: 7, u: (j, R) => j / (R - 1) * 9 });
    orient(roof, (i2, n) => n.getY(i2));
    const caps = [];
    for (const [i, dir] of [[i0, -1], [i1, 1]]) {
      const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], b = T.BANK[k], wl = T.halfWidth + T.runoff[0], wr = T.halfWidth + T.runoff[1];
      const W = (d, y) => [T.X[k] + rx * d, T.Y[k] + clamp(d, -wl, wr) * b + y, T.Z[k] + rz * d];
      const A = arch(k, 0.3), M = mound(k, i), pos = [], uv = [], ix = [];
      for (let j = 0; j < 15; j++) { pos.push(...W(A[j][0], A[j][1]), ...W(M[j][0], M[j][1])); uv.push(j / 14 * 9, 0, j / 14 * 9, 2.5); if (j) { const a = (j - 1) * 2, c = j * 2; ix.push(a, c, a + 1, a + 1, c, c + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
      caps.push(orient(g, (i2, n) => (n.getX(i2) * T.TX[k] + n.getZ(i2) * T.TZ[k]) * dir));
    }
    const glacierMat = snowify(new THREE.MeshStandardMaterial({ map: S.map, color: 0x86c4f0, emissive: 0x0c3a70, emissiveIntensity: 0.35, roughness: 0.25 }), 0.6, "glacier");
    const rm = new THREE.Mesh(mergeGeos([roof, ...caps]), glacierMat); rm.castShadow = true; rm.receiveShadow = true; group.add(rm);
    // glowing light strips along both walls and the ceiling, plus brighter ice ribs every 12 m
    const strips = [];
    for (const side of [-1, 1]) strips.push(ribbon(T, i0 + 1, i1 - 1, 2, (k) => { const d = side * (wallOf(side) + 0.32); return [[d, 0.9], [d, 1.25]]; }));
    for (const dc of [-3.5, 3.5]) strips.push(ribbon(T, i0 + 1, i1 - 1, 2, () => [[dc - 0.35, HH - 0.12], [dc + 0.35, HH - 0.12]]));
    group.add(new THREE.Mesh(mergeGeos(strips), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xbff0ff).multiplyScalar(1.6), side: THREE.DoubleSide })));
    const ribs = [];
    for (let i = i0 + 6; i < i1 - 3; i += 12) ribs.push(ribbon(T, i, i + 1, 1, (k) => arch(k, -0.12).map(([d, y]) => [d * 0.995, y])));
    group.add(new THREE.Mesh(mergeGeos(ribs), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x8fd8ff).multiplyScalar(1.15), side: THREE.DoubleSide })));
    // portals: chunky ice blocks around both openings, snow on top, icicles hanging down
    const blocks = [], icicles = [], ir = rng(5);
    for (const [i, dir] of [[i0, -1], [i1, 1]]) {
      const f = T.frameAt(i * T.ds, 0), pts = arch(i, 0.6);
      for (let j = 1; j < pts.length - 1; j++) {
        const [d, y] = pts[j], x = f.x + f.rx * d + f.tx * dir * 0.6, z = f.z + f.rz * d + f.tz * dir * 0.6;
        for (let k = 0; k < 2; k++) blocks.push({ x: x + (ir() - 0.5) * 1.2, y: f.y + y + (ir() - 0.2) * 1.4 + k * 1.6, z: z + (ir() - 0.5) * 1.2, rx: ir() * 0.6, ry: f.yaw + (ir() - 0.5) * 0.8, rz: ir() * 0.6, sx: 2.2 + ir() * 1.8, sy: 1.8 + ir() * 1.6, sz: 2.4 + ir() * 2 });
        if (y > 3 && j % 1 === 0) for (let k = 0; k < 3; k++) { const dd = d + (ir() - 0.5) * 1.4, len = 0.8 + ir() * 2.2; icicles.push({ x: f.x + f.rx * dd + f.tx * dir * 0.2, y: f.y + y - 0.5 - len / 2, z: f.z + f.rz * dd + f.tz * dir * 0.2, sx: 0.22 + ir() * 0.1, sy: len, sz: 0.22 + ir() * 0.1 }); }
      }
      avoid.push([f.x, f.z, wallOf(1) + 14]);
    }
    const blockGeo = lumpy(new THREE.IcosahedronGeometry(0.62, 0), 0.25, rng(3));
    scatter(group, blockGeo, mats.ice, blocks, { cell: 2000 });
    const icG = new THREE.ConeGeometry(1, 1, 6); icG.rotateX(Math.PI);
    scatter(group, icG, mats.ice, icicles, { cell: 2000 });
    for (let i = i0; i <= i1; i += 10) { const k = T.wrapI(i); avoid.push([T.X[k], T.Z[k], T.HW[k] + runMax + 6]); }
  }

  // =================================================================== START ARCH (timber towers, snowy roof, sign, lights)
  const gantry = (() => {
    const f = T.frameAt(0, 0), half = wallOf(1) + 1.6;
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
    const logs = [], stones = [], snow = [], dark = [];
    for (const s of [-1, 1]) {
      const cx = s * half;
      stones.push(at(boxUV(3.4, 2.6, 3.4, 1.6), cx, 1.0, 0));
      for (const ox of [-1, 1]) for (const oz of [-1, 1]) logs.push(at(new THREE.CylinderGeometry(0.32, 0.36, 8.6, 8), cx + ox * 1.05, 6.4, oz * 1.05));
      for (const y of [4.2, 7.4]) for (const oz of [-1, 1]) logs.push(at(new THREE.CylinderGeometry(0.2, 0.2, 2.5, 6), cx, y, oz * 1.05, 0, 0, Math.PI / 2));
      for (const y of [4.2, 7.4]) for (const ox of [-1, 1]) logs.push(at(new THREE.CylinderGeometry(0.2, 0.2, 2.5, 6), cx + ox * 1.05, y, 0, Math.PI / 2, 0, 0));
      // little pointed roof on each tower
      const cap = new THREE.ConeGeometry(2.6, 2.8, 4); cap.rotateY(Math.PI / 4); cap.translate(cx, 12.3, 0); dark.push(cap);
      const capS = new THREE.ConeGeometry(2.45, 2.5, 4); capS.rotateY(Math.PI / 4); capS.translate(cx, 12.55, 0); snow.push(capS);
      stones.push(at(boxUV(3.0, 0.5, 3.0, 1.6), cx, 10.75, 0));
      snow.push(at(new THREE.BoxGeometry(3.6, 0.35, 3.6), cx, 2.45, 0));
    }
    // two big cross logs and the roof over the road
    logs.push(at(new THREE.CylinderGeometry(0.55, 0.55, half * 2 + 3, 10), 0, 9.3, -0.6, 0, 0, Math.PI / 2));
    logs.push(at(new THREE.CylinderGeometry(0.55, 0.55, half * 2 + 3, 10), 0, 9.3, 0.6, 0, 0, Math.PI / 2));
    const p = 0.5, rw = 2.4, rlen = half * 2 - 1.2;
    for (const s of [-1, 1]) {
      const rf = new THREE.BoxGeometry(rlen, 0.3, rw / Math.cos(p)); rf.rotateX(s * p); rf.translate(0, 10.6 + rw / 2 * Math.tan(p) * 0.5, s * rw / 4); dark.push(rf);
      const sn = new THREE.BoxGeometry(rlen - 0.2, 0.5, rw / Math.cos(p) - 0.1); sn.rotateX(s * p); sn.translate(0, 11.0 + rw / 2 * Math.tan(p) * 0.5, s * rw / 4 * 1.05); snow.push(sn);
    }
    const ridge = new THREE.CylinderGeometry(0.4, 0.4, rlen, 8); ridge.rotateZ(Math.PI / 2); ridge.translate(0, 11.55, 0); snow.push(ridge);
    const lm = new THREE.Mesh(mergeGeos(logs), mats.wood); lm.castShadow = true; g.add(lm);
    const sm = new THREE.Mesh(mergeGeos(stones), mats.stone); sm.castShadow = true; g.add(sm);
    const dm = new THREE.Mesh(mergeGeos(dark), mats.roof); dm.castShadow = true; g.add(dm);
    const nm = new THREE.Mesh(mergeGeos(snow), mats.snow); nm.castShadow = true; g.add(nm);
    // the big sign
    const signT = woodSign([{ t: "FROSTPEAK SUMMIT", size: 132 }], 2048, 256, { flakes: true });
    const signMat = new THREE.MeshStandardMaterial({ map: signT, roughness: 0.8, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.18 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(half * 2 - 3.2, 2.5, 0.35), [mats.darkWood, mats.darkWood, mats.darkWood, mats.darkWood, signMat, signMat]);
    sign.position.set(0, 7.5, 0); sign.castShadow = true; g.add(sign);
    // icicles under the roof edges, lanterns on the towers, a garland of tiny lights along the beam
    const ic = [], ir = rng(8);
    for (const zz of [-1.75, 1.75]) for (let x = -half + 1; x < half - 1; x += 0.55 + ir() * 0.4) { const len = 0.4 + ir() * 1.3; ic.push({ x, y: 10.35 - len / 2, z: zz, sx: 0.09, sy: len, sz: 0.09 }); }
    const icG = new THREE.ConeGeometry(1, 1, 5); icG.rotateX(Math.PI);
    scatter(g, icG, mats.ice, ic, { noCull: true });
    const bulbs = [];
    for (const zz of [-1.2, 1.2]) for (let x = -half + 0.5; x <= half - 0.5; x += 0.9) bulbs.push({ x, y: 8.55 - Math.abs(Math.sin(x * 0.7)) * 0.45, z: zz, s: 0.11, c: [0xffd070, 0xff5a4a, 0x5ad070, 0x6aa8ff][Math.round(x / 0.9 + 40) % 4] });
    scatter(g, new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6) }), bulbs, { noCull: true });
    const lanterns = [];
    for (const s of [-1, 1]) for (const zz of [-1.8, 1.8]) lanterns.push(at(new THREE.BoxGeometry(0.5, 0.75, 0.5), s * half, 5.6, zz));
    g.add(new THREE.Mesh(mergeGeos(lanterns), mats.lamp));
    // five start lights under the sign, facing the grid
    const housing = new THREE.MeshStandardMaterial({ color: 0x24180e, roughness: 0.7 }), lamps = [];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.6; const box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.5), housing); box.position.set(x, 5.05, -0.1); g.add(box);
      const col = [];
      for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 5.5 - j * 0.9, -0.37); l.rotation.y = Math.PI; g.add(l); col.push(l); }
      lamps.push(col);
    }
    for (let j = -2; j <= 2; j += 4) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 5), mats.darkMetal); rope.position.set(j * 1.6, 7.0, -0.1); g.add(rope); }
    avoid.push([f.x, f.z, half + 6]);
    return { set(n, go) { lamps.forEach((col, i) => col.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); })); } };
  })();

  // =================================================================== THE VILLAGE (chalets, chapel, village pine, lamps)
  const B = { plaster: [], logs: [], roof: [], snow: [], stone: [], win: [], winA: [], paint: [], wood: [] };
  const smokeSpots = [], icicleItems = [];
  // one chalet, built at the origin facing +z, then moved into place with the matrix M
  const chalet = (M, o, cr) => {
    const { w, d } = o, h1 = o.h1, h2 = o.h2, top = h1 + h2, p = o.pitch, ov = 1.0, rise = (w / 2) * Math.tan(p);
    const add = (list, g) => { g.applyMatrix4(M); list.push(g); };
    const addC = (g, col) => { g.applyMatrix4(M); B.paint.push([g, col]); };
    add(B.stone, at(boxUV(w + 0.3, 4.2, d + 0.3, 1.4), 0, -1.3, 0));
    add(B.plaster, at(boxUV(w, h1 - 0.8, d, 2), 0, 0.8 + (h1 - 0.8) / 2, 0));
    add(B.logs, at(boxUV(w + 0.12, h2, d + 0.12, 2.4), 0, h1 + h2 / 2, 0));
    for (const zz of [1, -1]) { const t = tri([-w / 2 - 0.06, top, zz * (d / 2 + 0.06)], [w / 2 + 0.06, top, zz * (d / 2 + 0.06)], [0, top + rise, zz * (d / 2 + 0.06)], 2.4); if (zz < 0) { const ix = [0, 2, 1]; const pa = t.attributes.position.array.slice(); const ua = t.attributes.uv.array.slice(); for (let v = 0; v < 3; v++) { t.attributes.position.setXYZ(v, pa[ix[v] * 3], pa[ix[v] * 3 + 1], pa[ix[v] * 3 + 2]); t.attributes.uv.setXY(v, ua[ix[v] * 2], ua[ix[v] * 2 + 1]); } t.computeVertexNormals(); } add(B.logs, t); }
    // roof: two dark slabs with a thick blanket of snow, wide overhangs
    const ex = w / 2 + ov, slab = ex / Math.cos(p);
    for (const s of [-1, 1]) {
      const rf = new THREE.BoxGeometry(slab, 0.28, d + ov * 2.2); rf.rotateZ(-s * p); rf.translate(s * ex / 2, top + rise - ex / 2 * Math.tan(p) + 0.2, 0); add(B.roof, rf);
      const sn = new THREE.BoxGeometry(slab - 0.1, 0.55, d + ov * 2.1); sn.rotateZ(-s * p); sn.translate(s * ex / 2 - s * Math.sin(p) * -0.4, top + rise - ex / 2 * Math.tan(p) + 0.2 + Math.cos(p) * 0.4, 0); add(B.snow, sn);
      // icicles along the eave
      for (let zz = -d / 2 - ov; zz < d / 2 + ov; zz += 0.5 + cr() * 0.5) { const len = 0.3 + cr() * 0.9; const v = new V3(s * (ex + 0.05), top + 0.2 - ov * Math.tan(p) - 0.1 - len / 2, zz).applyMatrix4(M); icicleItems.push({ x: v.x, y: v.y, z: v.z, sx: 0.08, sy: len, sz: 0.08 }); }
    }
    const rg = new THREE.CylinderGeometry(0.42, 0.42, d + ov * 2.1, 8); rg.rotateX(Math.PI / 2); rg.translate(0, top + rise + 0.45, 0); add(B.snow, rg);
    // balcony on the upper floor
    add(B.wood, at(new THREE.BoxGeometry(w + 0.4, 0.22, 1.4), 0, h1 + 0.05, d / 2 + 0.7));
    add(B.snow, at(new THREE.BoxGeometry(w + 0.3, 0.12, 1.3), 0, h1 + 0.22, d / 2 + 0.72));
    for (let x = -w / 2; x <= w / 2 + 0.01; x += w / Math.round(w / 0.55)) add(B.wood, at(new THREE.BoxGeometry(0.09, 1.0, 0.09), x, h1 + 0.65, d / 2 + 1.33));
    add(B.wood, at(new THREE.BoxGeometry(w + 0.4, 0.13, 0.16), 0, h1 + 1.15, d / 2 + 1.33));
    add(B.snow, at(new THREE.BoxGeometry(w + 0.4, 0.1, 0.2), 0, h1 + 1.26, d / 2 + 1.33));
    // windows with shutters, a door
    const shut = o.shutter;
    const winAt = (x, y, z, ry, sz = 1) => { add(B.win, at(new THREE.PlaneGeometry(1.05 * sz, 1.3 * sz), x, y, z, 0, ry, 0)); for (const e of [-1, 1]) { const off = new V3(e * 0.82 * sz, 0, 0).applyAxisAngle(new V3(0, 1, 0), ry); addC(at(new THREE.BoxGeometry(0.52 * sz, 1.32 * sz, 0.06), x + off.x, y, z + off.z, 0, ry, 0), shut); } };
    for (const e of [-1, 1]) { winAt(e * w * 0.27, 2.0, d / 2 + 0.03, 0); winAt(e * w * 0.27, h1 + 1.65, d / 2 + 0.09, 0); }
    winAt(0, top + rise * 0.38, d / 2 + 0.09, 0, 0.8);
    for (const e of [-1, 1]) for (const zz of [-d * 0.22, d * 0.22]) { winAt(e * (w / 2 + 0.03), 2.0, zz, e * Math.PI / 2); winAt(e * (w / 2 + 0.09), h1 + 1.5, zz, e * Math.PI / 2); }
    addC(at(new THREE.BoxGeometry(1.15, 2.15, 0.08), 0, 1.07 + 0.4, d / 2 + 0.03), 0x5a3a24);
    addC(at(new THREE.SphereGeometry(0.06, 6, 4), 0.38, 1.5, d / 2 + 0.1), 0xe0c060);
    // chimney (with smoke)
    const chx = w * 0.26, chz = -d * 0.18, chTop = top + rise - chx * Math.tan(p) + 1.8;
    add(B.stone, at(boxUV(0.9, chTop - top + 0.4, 0.9, 1.2), chx, (chTop + top - 0.4) / 2, chz));
    add(B.snow, at(new THREE.BoxGeometry(1.05, 0.22, 1.05), chx, chTop + 0.1, chz));
    smokeSpots.push(new V3(chx, chTop + 0.6, chz).applyMatrix4(M));
  };
  const homeAt = (x, z, faceX, faceZ, o) => {
    const y = heightAt(x, z), M = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.atan2(faceX, faceZ)), new V3(1, 1, 1));
    chalet(M, o, rng(Math.floor(x * 7 + z * 13)));
    avoid.push([x, z, Math.max(o.w, o.d) * 0.85 + 2]);
  };
  const shutters = [0x2f6a3a, 0x9a2a24, 0x2a4a8a, 0x3a6a5a, 0x8a5a2a];
  const signsWanted = [["HOT COCOA", "#ffd8a0"], ["SKI RENTAL", "#bfe4ff"], ["ALPINE BAKERY", "#ffe6b0"]], shopSigns = [];
  // the chapel and the village pine come first so the chalets leave room for them
  const chapelS = 78, chapel = T.frameAt(chapelS, -(wallOf(-1) + 30));
  const pineS = 28, plaza = T.frameAt(pineS, wallOf(1) + 26);
  avoid.push([chapel.x, chapel.z, 24], [plaza.x, plaza.z, 14]);
  {
    let n = 0;
    for (const side of [-1, 1]) for (let s = -232; s < 104; s += 24 + r() * 8) {
      for (const row of [0, 1]) {
        const d = side * (wallOf(side) + 12 + row * 21 + r() * 6), f = T.frameAt(s + (row ? 11 : 0), d);
        const o = { w: 7.5 + r() * 3, d: 8 + r() * 2.5, h1: 3.1, h2: 2.9 + r() * 0.6, pitch: 0.5 + r() * 0.12, shutter: shutters[Math.floor(r() * shutters.length)] };
        if (blocked(f.x, f.z, Math.max(o.w, o.d) * 0.7) || nearLift(f.x, f.z, 20) || trackDist(f.x, f.z) < runMax + 9) continue;
        const fx = -side * f.rx, fz = -side * f.rz; homeAt(f.x, f.z, fx, fz, o);
        if (row === 0 && n < signsWanted.length && s > -150 && (n === 0 ? side > 0 : true)) { shopSigns.push({ f, side, o, txt: signsWanted[n] }); n++; }
      }
    }
    // a few lonely cabins up on the slopes (more chimney smoke in the distance)
    for (const [x, z] of [[-150, 40], [-120, -150], [-300, 220], [80, 290], [340, 120], [120, -330], [-60, -330]]) { const [X, Z] = P(x, z); if (blocked(X, Z, 8) || trackDist(X, Z) < runMax + 20) continue; homeAt(X, Z, Math.sin(r() * 6.28), Math.cos(r() * 6.28), { w: 7 + r() * 2, d: 7.5 + r() * 2, h1: 3, h2: 2.8, pitch: 0.55, shutter: shutters[Math.floor(r() * 5)] }); }
  }
  // shop signs hanging over the front doors
  for (const ss2 of shopSigns) {
    const { f, side, o, txt } = ss2, t = woodSign([{ t: txt[0], size: 120, color: txt[1] }], 1024, 256);
    const yaw = Math.atan2(-side * f.rx, -side * f.rz), y = heightAt(f.x, f.z);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.12 }));
    m.position.set(f.x - side * f.rx * (o.d / 2 + 0.12), y + 3.0 + 0.02, f.z - side * f.rz * (o.d / 2 + 0.12)); m.rotation.y = yaw; group.add(m);
  }
  // the chapel: white walls, a steep snowy roof, a bell tower with a spire and a small cross, arched windows
  {
    const f = chapel, y = heightAt(f.x, f.z), yaw = Math.atan2(f.rx, f.rz) + Math.PI / 2 - Math.PI / 2; // long side along the road
    const M = new THREE.Matrix4().compose(new V3(f.x, y, f.z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.atan2(f.tx, f.tz)), new V3(1, 1, 1));
    const add = (list, g) => { g.applyMatrix4(M); list.push(g); };
    const w = 10, len = 17, h = 6.5, p = 0.85, rise = w / 2 * Math.tan(p);
    add(B.stone, at(boxUV(w + 0.4, 4, len + 0.4, 1.4), 0, -1.2, 0));
    add(B.plaster, at(boxUV(w, h - 0.8, len, 2), 0, 0.8 + (h - 0.8) / 2, 0));
    for (const zz of [1, -1]) { const t = tri([-w / 2, h, zz * len / 2 + zz * 0.01], [w / 2, h, zz * len / 2 + zz * 0.01], [0, h + rise, zz * len / 2 + zz * 0.01], 2); if (zz < 0) { const pa = t.attributes.position; const a0 = [pa.getX(1), pa.getY(1), pa.getZ(1)]; pa.setXYZ(1, pa.getX(2), pa.getY(2), pa.getZ(2)); pa.setXYZ(2, ...a0); t.computeVertexNormals(); } add(B.plaster, t); }
    const ex = w / 2 + 0.8, slab = ex / Math.cos(p);
    for (const s of [-1, 1]) {
      const rf = new THREE.BoxGeometry(slab, 0.3, len + 1.6); rf.rotateZ(-s * p); rf.translate(s * ex / 2, h + rise - ex / 2 * Math.tan(p) + 0.2, 0); add(B.roof, rf);
      const sn = new THREE.BoxGeometry(slab - 0.3, 0.5, len + 1.4); sn.rotateZ(-s * p); sn.translate(s * (ex / 2 + Math.sin(p) * 0.4), h + rise - ex / 2 * Math.tan(p) + 0.2 + Math.cos(p) * 0.4, 0); add(B.snow, sn);
    }
    // tower at the front (toward the start line)
    const tz = len / 2 + 1.6, th = 15;
    add(B.plaster, at(boxUV(4.2, th + 1, 4.2, 2), 0, th / 2 - 0.5, tz));
    add(B.roof, at(new THREE.BoxGeometry(4.6, 0.4, 4.6), 0, th, tz));
    for (const e of [-1, 1]) { B.paint.push([at(new THREE.BoxGeometry(1.3, 2.2, 0.1), 0, th - 2, tz + e * 2.12).applyMatrix4(M), 0x2a2018]); B.paint.push([at(new THREE.BoxGeometry(0.1, 2.2, 1.3), e * 2.12, th - 2, tz).applyMatrix4(M), 0x2a2018]); }
    const spire = new THREE.ConeGeometry(3.0, 9, 4); spire.rotateY(Math.PI / 4); spire.translate(0, th + 4.7, tz); add(B.roof, spire);
    const spS = new THREE.ConeGeometry(2.9, 8.2, 4, 1, true); spS.rotateY(Math.PI / 4); spS.translate(0, th + 4.4, tz); spS.scale(1, 1, 1); add(B.snow, at(new THREE.ConeGeometry(1.2, 1.6, 4), 0, th + 1.0, tz + 1.9, 0.5, Math.PI / 4, 0));
    B.paint.push([at(new THREE.BoxGeometry(0.16, 1.5, 0.16), 0, th + 9.8, tz).applyMatrix4(M), 0xe8c860], [at(new THREE.BoxGeometry(0.9, 0.16, 0.16), 0, th + 10.1, tz).applyMatrix4(M), 0xe8c860]);
    // arched windows along both long sides and a warm doorway
    for (const e of [-1, 1]) for (let z = -len / 2 + 2.5; z < len / 2 - 1; z += 4) { const g = at(new THREE.PlaneGeometry(1.4, 2.6), e * (w / 2 + 0.03), 3.2, z, 0, e * Math.PI / 2, 0); add(B.winA, g); }
    add(B.winA, at(new THREE.PlaneGeometry(1.8, 2.8), 0, 1.4 + 0.4, tz + 2.13));
    add(B.winA, at(new THREE.PlaneGeometry(1.2, 2.0), 0, 8.5, tz + 2.13));
    avoid.push([f.x, f.z, 22]);
  }
  // the big village pine with coloured lights and a golden star
  const bigPine = { x: plaza.x, z: plaza.z, y: heightAt(plaza.x, plaza.z) - 0.2 };
  const treeLights = [];
  {
    const H = 26, lr = rng(31);
    for (let k = 0; k < 150; k++) { const t = k / 150, h = 3 + t * (H - 5), rad = (1 - (h - 2) / (H - 1)) * 7.2 + 0.6, a = t * Math.PI * 2 * 7 + lr() * 0.3; treeLights.push({ x: bigPine.x + Math.cos(a) * rad, y: bigPine.y + h, z: bigPine.z + Math.sin(a) * rad, s: 0.2, c: [0xffd070, 0xff4a3a, 0x40d060, 0x5a9aff, 0xffffff][k % 5] }); }
  }
  {
    const gm = [], bulbs = [];
    // plaza: a ring of benches and lamps around the tree
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, x = bigPine.x + Math.cos(a) * 11, z = bigPine.z + Math.sin(a) * 11; gm.push({ x, z, y: heightAt(x, z), a }); }
    const lampPosts = [], lampHeads = [], glowItems = [];
    const lampAt = (x, z, y) => { lampPosts.push({ m: beamM([x, y - 0.2, z], [x, y + 3.6, z], 0.16, 0.16) }); lampHeads.push({ x, y: y + 3.9, z, sx: 0.45, sy: 0.6, sz: 0.45 }); glowItems.push({ x, y: y + 3.9, z, sx: 2.6, sy: 2.6 }); };
    for (const p of gm) if (p.a % 1 >= 0) { if (Math.round(p.a / (Math.PI / 4)) % 2) lampAt(p.x, p.z, p.y); }
    // street lamps along the village part of the road (both sides, behind the snowbank)
    for (const side of [-1, 1]) for (let s = -220; s < 100; s += 26) { if (Math.abs(s) < 12) continue; const f = T.frameAt(s, side * (wallOf(side) + 4.6)); if (blocked(f.x, f.z, 1)) continue; lampAt(f.x, f.z, heightAt(f.x, f.z)); }
    scatter(group, boxGeo, mats.darkMetal, lampPosts, { cell: 600 });
    scatter(group, boxGeo, mats.lamp, lampHeads, { cell: 600 });
    const glowMat = billboardMat(GLOW_FRAG, { tint: 0xffb050, additive: true });
    scatter(group, new THREE.PlaneGeometry(1, 1), glowMat, glowItems, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 4));
    // benches (with snow)
    const benches = []; for (const p of gm) if (Math.round(p.a / (Math.PI / 4)) % 2 === 0) benches.push({ x: p.x, y: p.y + 0.45, z: p.z, ry: -p.a, sx: 0.5, sy: 0.12, sz: 2.2 });
    scatter(group, boxGeo, mats.wood, benches, { cell: 2000 });
    scatter(group, boxGeo, mats.snow, benches.map((b) => ({ ...b, y: b.y + 0.1, sy: 0.08 })), { cell: 2000 });
    bulbs.push(...treeLights);
    scatter(group, new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.7, 1.7) }), bulbs, { noCull: true });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.4, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.8, 0.7) })); star.position.set(bigPine.x, bigPine.y + 27.2, bigPine.z); star.scale.set(1, 1.3, 0.5); group.add(star);
  }
  // easter egg sign near the end of the village
  {
    const f = T.frameAt(-150, -(wallOf(-1) + 5.5)), y = heightAt(f.x, f.z);
    const t = woodSign([{ t: "MR. WATFORD ARCADE", size: 70 }, { t: "this way to fun", size: 46, color: "#bfe4ff" }], 512, 256);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); sg.position.set(f.x, y + 2.3, f.z); sg.rotation.y = f.yaw + Math.PI / 2 + 0.6; group.add(sg);
    scatter(group, boxGeo, mats.wood, [{ m: beamM([f.x, y - 0.3, f.z], [f.x, y + 1.6, f.z], 0.16, 0.16) }], { cell: 2000 });
    avoid.push([f.x, f.z, 3]);
  }
  // villagers watching the race near the start (they cheer in the shader)
  const excite = { value: 0.3 };
  let people = 0;
  {
    const seats = [];
    for (const side of [-1, 1]) for (let s = -80; s < 70; s += 1.3) {
      if (Math.abs(s) < 8 || r() < 0.35) continue;
      const f = T.frameAt(s, side * (wallOf(side) + 3.6 + r() * 2.2)); if (blocked(f.x, f.z, 0.5)) continue;
      seats.push({ x: f.x, y: heightAt(f.x, f.z) - 0.05, z: f.z, yaw: Math.atan2(-side * f.rx, -side * f.rz) });
    }
    const keep = seats.filter(() => r() < Math.min(1, 0.85 * gfx.crowd));
    buildCrowd(group, keep, { seed: 9, excite, colors: [0xd8302a, 0x2a5ad8, 0x2a9a5a, 0xf0b020, 0xffffff, 0x8a3ab0, 0x1a2a4a, 0xe86a20] });
    people = keep.length;
  }
  // merge every village part into one mesh per material
  {
    const add = (list, mat, shadow = true) => { if (!list.length) return; const m = new THREE.Mesh(mergeGeos(list), mat); m.castShadow = shadow && !lowQ; m.receiveShadow = true; group.add(m); };
    add(B.stone, mats.stone); add(B.plaster, mats.plaster); add(B.logs, mats.logs); add(B.roof, mats.roof); add(B.snow, mats.snow); add(B.wood, mats.wood);
    add(B.win, mats.window, false); add(B.winA, mats.windowArch, false);
    if (B.paint.length) { const m = new THREE.Mesh(mergeColored(B.paint), mats.paint); m.castShadow = !lowQ; group.add(m); }
    const icG = new THREE.ConeGeometry(1, 1, 5); icG.rotateX(Math.PI);
    scatter(group, icG, mats.ice, icicleItems, { cell: 600 });
  }

  // =================================================================== SKI LIFT (moving chairs on a cable)
  const liftUpd = (() => {
    const [ax, az] = lift.A, [bx, bz] = lift.B, len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len, px = -uz, pz = ux;
    const n = Math.max(4, Math.round(len / 55)), towers = [];
    for (let k = 0; k <= n; k++) { const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; towers.push({ x, z, top: heightAt(x, z) + (k === 0 || k === n ? 6.5 : 12.5) }); }
    // the cable must stay well above the road where it crosses
    for (let pass = 0; pass < 6; pass++) for (let k = 0; k < n; k++) {
      const A = towers[k], Bt = towers[k + 1];
      for (let t = 0; t <= 1; t += 0.05) { const x = lerp(A.x, Bt.x, t), z = lerp(A.z, Bt.z, t), y = lerp(A.top, Bt.top, t), i = T.nearest(x, z, -1); if (Math.hypot(x - T.X[i], z - T.Z[i]) < T.HW[i] + runMax + 12 && y < T.Y[i] + 13) { const add = T.Y[i] + 13 - y + 0.5; if (k > 0) A.top += add; if (k + 1 < n) Bt.top += add; } }
    }
    const OFF = 2.6, poles = [], arms = [], cables = [];
    towers.forEach((tw, k) => {
      const g = heightAt(tw.x, tw.z);
      if (k > 0 && k < n) { poles.push({ m: beamM([tw.x, g - 0.5, tw.z], [tw.x, tw.top + 0.3, tw.z], 0.55, 0.55) }); arms.push({ x: tw.x, y: tw.top + 0.35, z: tw.z, ry: Math.atan2(px, pz), sx: OFF * 2 + 1.2, sy: 0.35, sz: 0.5 }); }
      avoid.push([tw.x, tw.z, k === 0 || k === n ? 14 : 4]);
    });
    // stations at both ends: a little hut with a snowy roof and the big wheel the cable turns around
    const st = [], stSnow = [], wheels = [];
    for (const k of [0, n]) {
      const tw = towers[k], g = heightAt(tw.x, tw.z), yaw = Math.atan2(ux, uz);
      const M = new THREE.Matrix4().compose(new V3(tw.x, g, tw.z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), yaw), new V3(1, 1, 1));
      st.push(at(boxUV(9, 4, 7, 2), 0, 0.5, k ? 4 : -4).applyMatrix4(M), at(new THREE.BoxGeometry(1.2, tw.top - g, 1.2), 0, (tw.top - g) / 2, 0).applyMatrix4(M));
      stSnow.push(at(new THREE.BoxGeometry(10, 0.6, 8), 0, 2.8, k ? 4 : -4).applyMatrix4(M), at(new THREE.BoxGeometry(OFF * 2 + 2.5, 0.35, 3.5), 0, tw.top + 1.3, 0).applyMatrix4(M));
      const wh = new THREE.TorusGeometry(OFF, 0.22, 6, 24); wh.rotateX(Math.PI / 2); wh.translate(0, tw.top, 0); wheels.push(wh.applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, 0)).applyMatrix4(new THREE.Matrix4().compose(new V3(tw.x, 0, tw.z), new THREE.Quaternion(), new V3(1, 1, 1))));
      const roofT = at(new THREE.BoxGeometry(OFF * 2 + 2.2, 0.25, 3.2), 0, tw.top + 1.05, 0).applyMatrix4(M); st.push(roofT);
    }
    const sm = new THREE.Mesh(mergeGeos(st), mats.wood); sm.castShadow = hiQ; group.add(sm);
    group.add(new THREE.Mesh(mergeGeos(stSnow), mats.snow));
    group.add(new THREE.Mesh(mergeGeos(wheels), mats.darkMetal));
    scatter(group, boxGeo, mats.metal, [...poles, ...arms], { shadow: hiQ, cell: 2000 });
    // the loop the chairs travel: up one side, round the top wheel, down the other side, round the bottom wheel
    const path = [];
    for (let k = 0; k <= n; k++) path.push([towers[k].x + px * OFF, towers[k].top, towers[k].z + pz * OFF]);
    for (let a = 1; a < 12; a++) { const t = a / 12 * Math.PI, c = Math.cos(t), s = Math.sin(t); path.push([towers[n].x + px * OFF * c + ux * OFF * s, towers[n].top, towers[n].z + pz * OFF * c + uz * OFF * s]); }
    for (let k = n; k >= 0; k--) path.push([towers[k].x - px * OFF, towers[k].top, towers[k].z - pz * OFF]);
    for (let a = 1; a < 12; a++) { const t = a / 12 * Math.PI, c = Math.cos(t), s = Math.sin(t); path.push([towers[0].x - px * OFF * c - ux * OFF * s, towers[0].top, towers[0].z - pz * OFF * c - uz * OFF * s]); }
    const cum = [0]; for (let i = 1; i <= path.length; i++) { const a = path[i - 1], b = path[i % path.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
    const total = cum[path.length];
    for (let i = 0; i < path.length; i++) { const a = path[i], b = path[(i + 1) % path.length]; cables.push({ m: beamM(a, b, 0.07, 0.07) }); }
    scatter(group, logGeo, mats.darkMetal, cables, { cell: 3000 });
    // chairs: hanger + bench + back + foot bar; some carry two little skiers
    const hang = mergeGeos([at(new THREE.BoxGeometry(0.08, 2.4, 0.08), 0, -1.2, 0), at(new THREE.BoxGeometry(0.08, 0.08, 1.0), 0, -2.4, 0.45), at(new THREE.BoxGeometry(1.7, 0.06, 0.06), 0, -2.0, 0.95)]);
    const seat = mergeGeos([at(new THREE.BoxGeometry(1.7, 0.14, 0.6), 0, -2.42, 0.6), at(new THREE.BoxGeometry(1.7, 0.7, 0.1), 0, -2.05, 0.28)]);
    const rider = mergeGeos([at(new THREE.CapsuleGeometry(0.24, 0.45, 2, 6), -0.42, -1.95, 0.62), at(new THREE.CapsuleGeometry(0.24, 0.45, 2, 6), 0.42, -1.95, 0.62), at(new THREE.SphereGeometry(0.2, 8, 6), -0.42, -1.38, 0.62), at(new THREE.SphereGeometry(0.2, 8, 6), 0.42, -1.38, 0.62), at(new THREE.BoxGeometry(0.12, 0.08, 1.6), -0.5, -2.75, 1.0, -0.4, 0, 0), at(new THREE.BoxGeometry(0.12, 0.08, 1.6), 0.5, -2.75, 1.0, -0.4, 0, 0)]);
    const count = Math.floor(total / 19), chairs = [], riderIdx = [];
    for (let i = 0; i < count; i++) { chairs.push(i * total / count); if (i % 3 !== 1) riderIdx.push(i); }
    const imH = new THREE.InstancedMesh(hang, mats.darkMetal, count), imS = new THREE.InstancedMesh(seat, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), count), imR = new THREE.InstancedMesh(rider, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), riderIdx.length);
    const seatCols = [0xd8302a, 0x2a5ad8, 0xf0b020], riderCols = [0xe84a2a, 0x3a7ae8, 0x2aa86a, 0xf0c020, 0x9a4ad8, 0xff7a20];
    for (let i = 0; i < count; i++) imS.setColorAt(i, _c.set(seatCols[i % 3]));
    riderIdx.forEach((ci, j) => imR.setColorAt(j, _c.set(riderCols[j % riderCols.length])));
    for (const im of [imH, imS, imR]) { im.frustumCulled = false; im.castShadow = hiQ; group.add(im); }
    const cp = new V3(), cq = new THREE.Quaternion(), cs = new V3(1, 1, 1), cm = new THREE.Matrix4(), up = new V3(0, 1, 0), riderOf = new Int32Array(count).fill(-1);
    riderIdx.forEach((ci, j) => (riderOf[ci] = j));
    let seg = new Int32Array(count);
    const update = (t) => {
      for (let i = 0; i < count; i++) {
        const u = (chairs[i] + t * 2.4) % total; let j = seg[i];
        while (cum[j + 1] < u) j = (j + 1) % path.length; while (cum[j] > u) j = (j - 1 + path.length) % path.length; seg[i] = j;
        const a = path[j], b = path[(j + 1) % path.length], f = (u - cum[j]) / (cum[j + 1] - cum[j] || 1);
        cp.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f);
        cq.setFromAxisAngle(up, Math.atan2(b[0] - a[0], b[2] - a[2]) + Math.PI);
        cm.compose(cp, cq, cs); imH.setMatrixAt(i, cm); imS.setMatrixAt(i, cm); if (riderOf[i] >= 0) imR.setMatrixAt(riderOf[i], cm);
      }
      imH.instanceMatrix.needsUpdate = true; imS.instanceMatrix.needsUpdate = true; imR.instanceMatrix.needsUpdate = true;
    };
    update(0);
    return update;
  })();

  // =================================================================== FROZEN LAKE (glossy ice with cracks, skaters)
  {
    const g = new THREE.CircleGeometry(1, 72); g.rotateX(-Math.PI / 2); g.scale(LK.rx * 1.08, 1, LK.rz * 1.08); g.translate(LK.x, LK.y + 0.06, LK.z);
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0.0, envMapIntensity: 1.2 });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.lc = { value: new THREE.Vector4(LK.x, LK.z, LK.rx * 1.08, LK.rz * 1.08) };
      sh.vertexShader = "varying vec3 vLW;\n" + sh.vertexShader.replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\n vLW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n");
      sh.fragmentShader = "uniform vec4 lc; varying vec3 vLW;\n" + NOISE_GLSL + `
        vec2 h2(vec2 p){ return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
        float cracks(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 r = g + h2(i + g) - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
          return sqrt(d2) - sqrt(d1); }
        ` + sh.fragmentShader
        .replace("#include <map_fragment>", `#include <map_fragment>
          vec2 lp = vLW.xz;
          float e = length((lp - lc.xy) / lc.zw);
          float n1 = ff(lp * 0.03), n2 = ff(lp * 0.11 + 5.0);
          vec3 ic = mix(vec3(0.38, 0.58, 0.74), vec3(0.7, 0.85, 0.95), n1);
          ic = mix(ic, vec3(0.14, 0.32, 0.48), smoothstep(0.5, 0.25, n2) * 0.7);   // clear dark ice
          float cr = smoothstep(0.05, 0.0, cracks(lp * 0.07 + n2 * 0.4)) * 0.85 + smoothstep(0.035, 0.0, cracks(lp * 0.28 + 3.0)) * 0.35;
          ic = mix(ic, vec3(0.94, 0.97, 1.0), cr);
          float snowP = smoothstep(0.58, 0.74, ff(lp * 0.045 + vec2(7.0, 3.0))) + smoothstep(0.8, 0.98, e);
          float rings = smoothstep(0.25, 0.0, abs(length(lp - lc.xy - vec2(-6.0, 4.0)) - 22.0)) + smoothstep(0.25, 0.0, abs(length(lp - lc.xy - vec2(10.0, -2.0)) - 30.0)); // skate marks
          ic = mix(ic, vec3(0.86, 0.92, 0.98), rings * 0.35);
          float iceSnow = clamp(snowP, 0.0, 1.0);
          diffuseColor.rgb = mix(ic, vec3(0.92, 0.95, 1.0), iceSnow);
          `)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(0.06, 0.85, iceSnow);\n");
    };
    m.customProgramCacheKey = () => "frostLake";
    const lm = new THREE.Mesh(g, m); lm.receiveShadow = true; group.add(lm);
  }
  // skaters gliding in loops on the ice
  const skaters = [];
  {
    const sk = rng(14);
    for (let i = 0; i < 10; i++) skaters.push({ cx: LK.x + (sk() - 0.5) * LK.rx * 0.7, cz: LK.z + (sk() - 0.5) * LK.rz * 0.6, R: 6 + sk() * 14, sp: (0.25 + sk() * 0.2) * (i % 3 === 0 ? -1 : 1), ph: sk() * 6.28, col: [0xd8302a, 0x2a5ad8, 0x2aa86a, 0xf0b020, 0x9a4ad8][i % 5] });
  }
  const skBody = mergeGeos([at(new THREE.CapsuleGeometry(0.28, 0.7, 2, 8), 0, 1.0, 0, 0.25, 0, 0), at(new THREE.SphereGeometry(0.22, 8, 6), 0, 1.78, 0.18)]);
  const skScarf = mergeGeos([at(new THREE.TorusGeometry(0.2, 0.08, 5, 10), 0, 1.55, 0.12, Math.PI / 2 + 0.25, 0, 0), at(new THREE.ConeGeometry(0.22, 0.3, 8), 0, 2.02, 0.2)]);
  const imSk = new THREE.InstancedMesh(skBody, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }), skaters.length), imSc = new THREE.InstancedMesh(skScarf, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), skaters.length);
  skaters.forEach((s, i) => { imSk.setColorAt(i, _c.set(s.col)); imSc.setColorAt(i, _c.set([0xffffff, 0xf0d020, 0xe03a3a, 0x3ad0e0][i % 4])); });
  for (const im of [imSk, imSc]) { im.frustumCulled = false; im.castShadow = hiQ; group.add(im); }
  const kp = new V3(), kq = new THREE.Quaternion(), ke = new THREE.Euler(0, 0, 0, "YXZ"), ks = new V3(1.25, 1.25, 1.25), km = new THREE.Matrix4();
  const moveSkaters = (t) => {
    for (let i = 0; i < skaters.length; i++) {
      const s = skaters[i], a = s.ph + t * s.sp; kp.set(s.cx + Math.cos(a) * s.R, LK.y + 0.06, s.cz + Math.sin(a) * s.R);
      ke.set(0, Math.atan2(-Math.sin(a) * Math.sign(s.sp), Math.cos(a) * Math.sign(s.sp)), -0.25 * Math.sign(s.sp)); kq.setFromEuler(ke); km.compose(kp, kq, ks);
      imSk.setMatrixAt(i, km); imSc.setMatrixAt(i, km);
    }
    imSk.instanceMatrix.needsUpdate = true; imSc.instanceMatrix.needsUpdate = true;
  };
  moveSkaters(0);
  // a little warming hut with smoke and a bench on the shore
  { const a = 2.3, x = LK.x + Math.cos(a) * LK.rx * 1.3, z = LK.z + Math.sin(a) * LK.rz * 1.3; if (!blocked(x, z, 6)) homeAt(x, z, LK.x - x, LK.z - z, { w: 6, d: 6, h1: 2.8, h2: 2.4, pitch: 0.6, shutter: 0x9a2a24 }); }

  // =================================================================== FORESTS, ROCKS, SNOW MOUNDS
  const pineA = pineShape(12, 6, 3.1, 9, 5), pineB = pineShape(9.5, 5, 3.4, 8, 9), pineFar = pineShape(11, 3, 3.2, 6, 13);
  const pineMat = swayMat(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 0.006, "p");
  const pineFarMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const tint = (lo = 0.85, hi = 1.08) => { const a = lo + r() * (hi - lo); return new THREE.Color(a, a, a * (0.98 + r() * 0.05)); };
  const skipTree = (s, side, dd) => (inCliff(s, 10) && ((side < 0 && dd < runMax + 40) || (side > 0 && dd < runMax + 14))) || (inTunnel(s, 10) && dd < runMax + 16);
  const lists = [[], []];
  for (const it of band(Math.round(520 * dens), 2.6, 14, { pow: 1.3, skip: skipTree })) if (!nearLift(it.x, it.z, 16)) lists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.75 + r() * 0.5, c: tint() });
  for (const it of band(Math.round(1500 * dens), 14, 110, { pow: 1.5, skip: skipTree })) if (!nearLift(it.x, it.z, 16)) lists[r() < 0.5 ? 0 : 1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.85 + r() * 0.7, c: tint() });
  // little young pines right behind the fences
  for (const it of band(Math.round(260 * dens), 1.2, 5, { skip: skipTree })) if (!nearLift(it.x, it.z, 10)) lists[1].push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.28 + r() * 0.25, c: tint() });
  [pineA, pineB].forEach((g, k) => scatter(group, g, pineMat, lists[k], { shadow: hiQ, cell: 360 }));
  // the big village pine (same shape, much bigger)
  scatter(group, pineA, pineMat, [{ x: bigPine.x, y: bigPine.y, z: bigPine.z, s: 2.25, ry: 0.4 }], { shadow: true, cell: 4000 });
  // far forest: out to the hills, simpler trees
  const farList = [];
  {
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity; for (let i = 0; i < T.N; i += 10) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, ext = Math.max(maxX - minX, maxZ - minZ) / 2 + Math.min(700, gfx.view * 0.55);
    const want = Math.round(3400 * dens); let tries = 0;
    while (farList.length < want && tries++ < want * 8) {
      // grow in groves: half the trees start next to an earlier one
      let x, z; if (farList.length > 20 && r() < 0.55) { const o = farList[Math.floor(r() * farList.length)]; x = o.x + (r() - 0.5) * 30; z = o.z + (r() - 0.5) * 30; } else { x = cx + (r() - 0.5) * 2 * ext; z = cz + (r() - 0.5) * 2 * ext; }
      if (trackDist(x, z) < runMax + 100 || blocked(x, z) || nearLift(x, z, 18)) continue;
      const y = heightAt(x, z); if (y > 150) continue;
      farList.push({ x, z, y: y - 0.3, ry: r() * 6.28, s: 0.9 + r() * 0.8, c: tint(0.8, 1.05) });
    }
  }
  scatter(group, pineFar, pineFarMat, farList, { cell: 600 });
  // rocks with snow on top, and soft snow mounds
  const rockG = lumpy(new THREE.IcosahedronGeometry(1, 1), 0.45, rng(9)), moundG = (() => { const g = lumpy(new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.15, rng(4)); return g; })();
  const rocks = [], mounds = [];
  for (const it of band(Math.round(240 * dens), 1.5, 30, { pow: 2 })) rocks.push({ x: it.x, y: it.y - 0.3, z: it.z, ry: r() * 6.28, rx: r() * 0.4, s: 0.6 + r() * 1.6, sy: 0.6 + r() * 0.4, c: tint(0.85, 1.05) });
  for (let k = 0; k < 40; k++) { const a = r() * 6.28, e = 1.1 + r() * 0.3, x = LK.x + Math.cos(a) * LK.rx * e, z = LK.z + Math.sin(a) * LK.rz * e; if (trackDist(x, z) < runMax + 2) continue; rocks.push({ x, z, y: heightAt(x, z) - 0.4, ry: r() * 6.28, s: 1 + r() * 2.2, sy: 0.6 + r() * 0.4, c: tint(0.85, 1.05) }); }
  // big boulders on the slopes around the cliff and tunnel
  for (const it of band(Math.round(90 * Math.max(0.5, dens)), 10, 60, { skip: (s) => !(inCliff(s, 40) || inTunnel(s, 30)) })) rocks.push({ x: it.x, y: it.y - 1, z: it.z, ry: r() * 6.28, rx: r(), s: 2.5 + r() * 4, sy: 0.7 + r() * 0.5, c: tint(0.85, 1.0) });
  for (const it of band(Math.round(420 * dens), 0.8, 9, { pow: 1.4, skip: (s, side) => side < 0 && inCliff(s, 5) })) mounds.push({ x: it.x, y: it.y - 0.1, z: it.z, ry: r() * 6.28, s: 0.6 + r() * 1.2, sy: 0.4 + r() * 0.3 });
  scatter(group, rockG, mats.rock, rocks, { shadow: hiQ, cell: 400 });
  scatter(group, moundG, mats.snow, mounds, { cell: 400 });

  // =================================================================== JUMP: flags at the lip
  {
    const j = T.jumps[0];
    if (j) {
      const sLip = (j.i0 + j.len) * T.ds, flagPoles = [], flags = [];
      for (const side of [-1, 1]) for (const ds of [-8, 0]) { const f = T.frameAt(sLip + ds, side * (wallOf(side) + 1.0)); flagPoles.push({ m: beamM([f.x, f.y, f.z], [f.x, f.y + 5.2, f.z], 0.1, 0.1) }); flags.push({ x: f.x, y: f.y + 4.4, z: f.z, ry: f.yaw + Math.PI / 2, c: ds ? 0x2a6ae0 : 0xe8402a }); }
      scatter(group, boxGeo, mats.darkMetal, flagPoles, { cell: 2000 });
      const fg = new THREE.PlaneGeometry(2.2, 1.4, 8, 1); fg.translate(1.1, 0, 0);
      const fm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, side: THREE.DoubleSide });
      fm.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.z += sin(time * 6.0 + position.x * 2.2 + float(gl_InstanceID)) * 0.16 * position.x;"); };
      fm.customProgramCacheKey = () => "frostFlag";
      scatter(group, fg, fm, flags, { cell: 2000, noCull: true });
    }
  }

  // =================================================================== CHIMNEY SMOKE
  {
    const items = []; for (const p of smokeSpots) for (let k = 0; k < 5; k++) items.push({ x: p.x + (r() - 0.5) * 0.3, y: p.y, z: p.z + (r() - 0.5) * 0.3, sx: 1.6, sy: 1.6 });
    const sm = billboardMat(SMOKE_FRAG, { tint: 0xe8ecf2, rise: 9, speed: 0.09 });
    scatter(group, new THREE.PlaneGeometry(1, 1), sm, items, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 3));
  }

  // =================================================================== SNOWY PEAKS ALL AROUND (own mountain rings)
  {
    let mx = 0, mz = 0; for (let i = 0; i < T.N; i++) { mx += T.X[i]; mz += T.Z[i]; } mx /= T.N; mz /= T.N;
    const sunD = sky && sky.sunDir ? sky.sunDir.clone() : new V3(0.45, 0.62, -0.64).normalize();
    const ring = (Rr, segs, rows, seed, hMin, hMax, nPeaks, snowLine, hazeAmt) => {
      const hr = rng(seed), k = Rr / 1400;
      // each peak: [angle, width, height]; a peak is a broad pyramid-ish bump, and the ridge line between
      // peaks gets jagged little notches so it reads as rock, not a smooth hill
      const peaks = []; for (let i = 0; i < nPeaks; i++) { const h = (hMin + hr() * (hMax - hMin)) * k; peaks.push([hr() * Math.PI * 2, (0.6 + hr() * 0.5) * h / Rr * 1.9, h]); }
      const ridge = (a) => { let H = hMin * 0.3 * k; for (const [pa, w, ph] of peaks) { let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); const pk = ph * Math.max(0, 1 - Math.pow(d / w, 1.15)); H = Math.max(H, pk + H * 0.3 * Math.max(0, 1 - d / (w * 2))); }
        return H * (1 + 0.05 * Math.sin(a * 61) + 0.05 * Math.abs(Math.sin(a * 137)) + 0.03 * Math.abs(Math.sin(a * 311))); };
      const pos = [], idx2 = [];
      const Hs = []; for (let i = 0; i <= segs; i++) Hs.push(ridge(i / segs * Math.PI * 2));
      for (let i = 0; i <= segs; i++) {
        const a = i / segs * Math.PI * 2, H = Hs[i];
        for (let j = 0; j <= rows; j++) {
          const t = j / rows, gully = (Math.sin(a * 97 + t * 3) * 0.55 + Math.sin(a * 251 + t * 7) * 0.3 + Math.sin(a * 523) * 0.15) * H * 0.07 * Math.sin(Math.PI * t);
          const y = -30 + (H + 30) * Math.pow(t, 1.15) + gully;
          const rad = Rr - (1 - t) * (H * 1.25 + 60 * k) + Math.sin(a * 17 + j * 1.3) * 10 * k * (1 - t);
          pos.push(mx + Math.sin(a) * rad, y, mz + Math.cos(a) * rad);
        }
      }
      const W = rows + 1; for (let i = 0; i < segs; i++) for (let j = 0; j < rows; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx2.push(a, b, c, b, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx2); g.computeVertexNormals();
      // colours: forest at the foot, grey rock on steep faces, lots of snow above the snow line, blue haze
      const nrm = g.attributes.normal, col = [], c = new THREE.Color(), snowC = new THREE.Color(0xf6f9ff), shadeC = new THREE.Color(0xa8bcd8), rockC = new THREE.Color(0x6a7280), forest = new THREE.Color(0x24382e), haze = new THREE.Color(0xc4d4e6);
      let flip = 1; { const i = Math.floor(segs / 4) * W + Math.floor(rows / 2); const nx = nrm.getX(i), nz = nrm.getZ(i), px2 = pos[i * 3] - mx, pz2 = pos[i * 3 + 2] - mz; if (nx * px2 + nz * pz2 > 0) flip = -1; }
      for (let i = 0; i <= segs; i++) for (let j = 0; j <= rows; j++) {
        const v = i * W + j, y = pos[v * 3 + 1], ny = nrm.getY(v) * flip, nx = nrm.getX(v) * flip, nz = nrm.getZ(v) * flip;
        const streak = Math.sin(i * 0.9 + j * 2.3) * 0.5 + 0.5, sl = snowLine * k + streak * 40 * k;
        const lit = clamp(nx * sunD.x + ny * sunD.y + nz * sunD.z, 0, 1);
        if (y < sl * 0.55) c.copy(forest).lerp(rockC, clamp((y - sl * 0.35) / (sl * 0.3), 0, 1) * 0.6);
        else if (ny < 0.42 && streak > 0.35) c.copy(rockC).multiplyScalar(0.75 + lit * 0.5);
        else c.copy(shadeC).lerp(snowC, 0.35 + lit * 0.65);
        if (y >= sl * 0.55 && y < sl) c.lerp(rockC, 0.35 * (1 - (y - sl * 0.55) / (sl * 0.45)));
        c.lerp(haze, hazeAmt + (1 - j / rows) * 0.12);
        col.push(c.r, c.g, c.b);
      }
      g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false })); m.renderOrder = -5; m.frustumCulled = false; group.add(m);
    };
    ring(Math.min(1700, gfx.view * 0.98), 400, 16, 66, 220, 470, 24, 150, 0.34);
    ring(Math.min(1250, gfx.view * 0.84), 320, 12, 23, 90, 190, 22, 110, 0.22);
  }

  // =================================================================== FALLING SNOW (near the camera, all in the shader)
  let snowPts = null;
  {
    const n = Math.round(1600 * gfx.particles);
    if (n > 0) {
      const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), sd = new Float32Array(n), sr = rng(99);
      for (let i = 0; i < n; i++) { p[i * 3] = (sr() - 0.5) * 50; p[i * 3 + 1] = sr() * 24; p[i * 3 + 2] = (sr() - 0.5) * 50; sd[i] = sr(); }
      g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("seed", new THREE.BufferAttribute(sd, 1));
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, fog: false, uniforms: { time: TIME },
        vertexShader: `uniform float time; attribute float seed; varying float vA;
          void main(){
            vec3 box = vec3(50.0, 24.0, 50.0);
            vec3 p = position;
            p.y -= time * (0.8 + seed * 0.6);
            p.x += time * 0.6 + sin(time * 0.7 + seed * 40.0) * 1.1;
            p.z += cos(time * 0.55 + seed * 30.0) * 1.1;
            vec3 c = cameraPosition + vec3(0.0, 6.0, 0.0);
            vec3 w = c + mod(p - c + box * 0.5, box) - box * 0.5;
            vec4 mv = modelViewMatrix * vec4(w, 1.0);
            float d = -mv.z;
            gl_PointSize = clamp((0.8 + seed * 0.9) * 260.0 / max(0.5, d), 1.0, 9.0);
            vA = smoothstep(25.0, 6.0, d) * smoothstep(0.4, 1.6, d) * 0.85;
            gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `varying float vA;
          void main(){ vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.12, length(q)) * vA; gl_FragColor = vec4(1.0, 1.0, 1.0, a); }`,
      });
      snowPts = new THREE.Points(g, mat); snowPts.frustumCulled = false; snowPts.renderOrder = 6; group.add(snowPts);
    }
  }

  return {
    group, gantry, excite, people, screen: null,
    update(t) { liftUpd(t); moveSkaters(t); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const l of lights) l.dispose && l.dispose(); },
  };
}
