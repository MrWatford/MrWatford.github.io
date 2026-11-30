// Lost Oasis — everything you see around the road on the desert track.
// The road is packed sand (painted in code below), paved with sandstone flagstones through the town and
// half-buried by a sand drift on the dune jump. Around it: low sandstone walls and wooden posts with rope,
// a mud-brick desert town with striped awnings and market stalls, a clear turquoise oasis pool ringed by
// palm trees and grass, the carved Great Sun Arch, huge smooth sand dunes with wind ripples, tall layered
// sandstone mesas, a narrow canyon and a hidden tunnel through a mesa (with a carved gateway), the ruins of
// an old colonnade, distant red desert ranges, a camel caravan, circling falcons and drifting sand.
// Speed tricks: every repeated thing (palm, post, house, column, camel) is an InstancedMesh, so many copies
// cost one draw call. Wind, water, flames, cloth and walking legs move in shaders (no CPU work per frame).
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "../textures.js";
import { TIME, at, mergeGeos } from "../scenery.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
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
    const nx = (get(x - 1, y) - get(x + 1, y)) * strength, ny = (get(x, y - 1) - get(x, y + 1)) * strength, L = Math.hypot(nx, ny, 1);
    const i = (y * W + x) * 4; img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return texOf(c, { data: true, clamp: clampEdges });
}
function writeRGB(W, H, R, G, B) { const c = cnv(W, H), ctx = c.getContext("2d"), img = ctx.createImageData(W, H); for (let k = 0; k < W * H; k++) { img.data[k * 4] = clamp(R[k], 0, 255); img.data[k * 4 + 1] = clamp(G[k], 0, 255); img.data[k * 4 + 2] = clamp(B[k], 0, 255); img.data[k * 4 + 3] = 255; } ctx.putImageData(img, 0, 0); return c; }

// ---------------------------------------------------------------- packed-sand road
// u (canvas x) = across the road, v (canvas y) = along it. Warm tan, two darker tire ruts, streaks along the
// driving direction, small pebbles, and pale wind-blown sand drifting in from both edges.
function roadTextures(q = 1) {
  const key = "road" + (q >= 1 ? 1 : 0); if (CACHE[key]) return CACHE[key];
  const S = q >= 1 ? 1024 : 512, k = S / 1024, r = rng(41);
  const n = fbm(S, S, 11), streak = fbm(S, S, 23, [[8, 0.5], [16, 0.3], [32, 0.2]], 10), fine = vnoise(S, S, 256, 256, 5), drift = fbm(S, S, 3, [[3, 0.55], [6, 0.3], [12, 0.15]]);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, u = x / S;
    const rut = Math.exp(-(((u - 0.3) / 0.06) ** 2)) + Math.exp(-(((u - 0.7) / 0.06) ** 2));
    const t = clamp(n[i] * 1.3 - 0.15, 0, 1), st = streak[i];
    let rr = lerp(176, 214, t), gg = lerp(128, 166, t), bb = lerp(84, 116, t);
    const m = (0.88 + st * 0.22) * (1 - rut * 0.13) + (r() - 0.5) * 0.07 + (fine[i] - 0.5) * 0.09;
    rr *= m; gg *= m; bb *= m;
    const stri = rut * (0.5 + 0.5 * Math.sin(x * 1.7 / k + st * 8)) * 0.06; rr *= 1 - stri; gg *= 1 - stri; bb *= 1 - stri;
    // pale loose sand blown in from the edges (wavy edge)
    const edgeL = 0.1 + (drift[i] - 0.5) * 0.16, edgeR = 0.9 - (drift[(i + S * 300) % (S * S)] - 0.5) * 0.16;
    const sd = clamp((edgeL - u) / 0.05 + 0.5, 0, 1) + clamp((u - edgeR) / 0.05 + 0.5, 0, 1);
    const patch = clamp((drift[i] - 0.68) * 6, 0, 1) * (1 - rut) * 0.7; // a few drifts across the middle too
    const sand = clamp(sd + patch, 0, 1);
    const rip = 0.94 + 0.06 * Math.sin((y / k) * 0.9 + drift[i] * 30);
    rr = lerp(rr, 236 * rip, sand * 0.85); gg = lerp(gg, 200 * rip, sand * 0.85); bb = lerp(bb, 150 * rip, sand * 0.85);
    R[i] = rr; G[i] = gg; B[i] = bb;
    Hh[i] = n[i] * 0.45 + st * 0.22 - rut * 0.3 + fine[i] * 0.12 + sand * 0.4 + (rip - 0.94) * 2 * sand;
  }
  const stamp = (cx, cy, rad, lum, warm) => {
    const R0 = Math.ceil(rad + 1);
    for (let dy = -R0; dy <= R0; dy++) for (let dx = -R0; dx <= R0; dx++) {
      const d = Math.hypot(dx, dy * 1.15) / rad; if (d > 1) continue;
      const x = (cx + dx + S) % S, y = (cy + dy + S) % S, i = y * S + x;
      const shade = 1 + (-dx - dy) / rad * 0.25, a = d > 0.8 ? (1 - d) / 0.2 : 1;
      R[i] = lerp(R[i], lum * (1 + warm) * shade, a); G[i] = lerp(G[i], lum * 0.9 * shade, a); B[i] = lerp(B[i], lum * (1 - warm) * 0.8 * shade, a);
      Hh[i] += (1 - d * d) * 0.5 * Math.min(1, rad / 3);
    }
  };
  const count = Math.round(1700 * k * k);
  for (let p = 0; p < count; p++) {
    const x = Math.floor(r() * S), y = Math.floor(r() * S), u = x / S;
    const rut = Math.exp(-(((u - 0.3) / 0.07) ** 2)) + Math.exp(-(((u - 0.7) / 0.07) ** 2)); if (r() < rut * 0.85) continue;
    stamp(x, y, (r() < 0.03 ? 3.5 + r() * 2.5 : 1 + r() * 1.6) * k * (S >= 1024 ? 1 : 1.6), 130 + r() * 80, 0.1 + r() * 0.15);
  }
  return (CACHE[key] = { map: texOf(writeRGB(S, S, R, G, B), { aniso: 16 }), normalMap: normalOf(Hh, S, S, 3) });
}

// sandstone flagstones for the town street (texture = 5 m x 5 m)
function paveTexture() {
  if (CACHE.pave) return CACHE.pave;
  const S = 512, r = rng(77), n = fbm(S, S, 9), fine = vnoise(S, S, 128, 128, 3);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S);
  const rows = []; let y = 0;
  while (y < S) { const h = Math.round(lerp(52, 92, r())); rows.push([y, Math.min(S, y + h)]); y += h; }
  rows[rows.length - 1][1] = S; // last row ends exactly at the edge so the picture tiles
  const tone = () => { const c = [[232, 198, 150], [214, 174, 124], [226, 186, 140], [204, 160, 116], [238, 210, 168]][Math.floor(r() * 5)]; const v = 0.9 + r() * 0.16; return c.map((q) => q * v); };
  for (const [y0, y1] of rows) {
    let x = Math.floor(r() * 60) - 60;
    while (x < S) {
      const w = Math.round(lerp(70, 150, r())), col = tone(), x0 = x, x1 = x + w;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) {
        const px = (xx + S) % S, i = yy * S + px;
        const edge = Math.min(xx - x0, x1 - 1 - xx, yy - y0, y1 - 1 - yy);
        const j = edge < 3 ? 0.42 : edge < 6 ? 0.82 + (edge - 3) * 0.05 : 1; // sandy joint + worn bevel
        const l = (0.9 + (n[i] - 0.5) * 0.3 + (fine[i] - 0.5) * 0.12) * j;
        R[i] = edge < 3 ? 196 : col[0] * l; G[i] = edge < 3 ? 160 : col[1] * l; B[i] = edge < 3 ? 112 : col[2] * l;
      }
      x = x1;
    }
  }
  for (let p = 0; p < 40; p++) { let cx = r() * S, cy = r() * S; for (let s = 0; s < 24; s++) { cx += (r() - 0.5) * 3; cy += 1.2; const i = (Math.floor(cy) % S) * S + (Math.floor(cx) + S) % S; R[i] *= 0.6; G[i] *= 0.6; B[i] *= 0.6; } }
  return (CACHE.pave = texOf(writeRGB(S, S, R, G, B), { aniso: 16 }));
}

// rippled sand: a near-white grainy picture (the ground colour comes from the material) + a ripple normal map
function sandTextures() {
  if (CACHE.sand) return CACHE.sand;
  const S = 512, r = rng(5), n = fbm(S, S, 17, [[3, 0.6], [6, 0.4]]), warp = fbm(S, S, 18, [[2, 0.6], [4, 0.4]]), fine = vnoise(S, S, 256, 256, 6);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, g = r();
    const l = 0.93 + (n[i] - 0.5) * 0.12 + (fine[i] - 0.5) * 0.08 + (g - 0.5) * 0.08;
    const dark = g > 0.985 ? 0.7 : 1; // dark sand grains
    R[i] = 248 * l * dark; G[i] = 240 * l * dark; B[i] = 228 * l * dark;
    // wind ripples: slightly asymmetric waves that wander (14 ripples across the picture)
    const ph = (y / S * 14 + warp[i] * 3 + Math.sin(x / S * Math.PI * 2 * 2) * 0.15) % 1;
    const saw = ph < 0.7 ? ph / 0.7 : (1 - ph) / 0.3;
    Hh[i] = saw * 0.9 + fine[i] * 0.15;
  }
  return (CACHE.sand = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2.6) });
}

// layered rock for mesas and canyon walls: horizontal bands, vertical erosion streaks, cracks (neutral colour;
// the red/orange strata come from vertex colours)
function rockTexture() {
  if (CACHE.rock) return CACHE.rock;
  const S = 512, n = fbm(S, S, 61), streak = fbm(S, S, 62, [[16, 0.6], [32, 0.4]], 0.12), crack = fbm(S, S, 63, [[16, 0.6], [32, 0.4]], 0.3), fine = vnoise(S, S, 128, 128, 4), r = rng(5);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x;
    const band = 0.5 + 0.5 * Math.sin(y / S * Math.PI * 2 * 9 + n[k] * 4);
    const cr = crack[k] < 0.28 ? (0.28 - crack[k]) * 3 : 0;
    const l = (0.8 + band * 0.14 + (n[k] - 0.5) * 0.3 + (streak[k] - 0.5) * 0.25 + (fine[k] - 0.5) * 0.1 + (r() - 0.5) * 0.05) * (1 - cr * 0.5);
    R[k] = 236 * l; G[k] = 226 * l; B[k] = 214 * l;
    Hh[k] = band * 0.45 + n[k] * 0.4 - cr * 0.9 + fine[k] * 0.2 + streak[k] * 0.3;
  }
  return (CACHE.rock = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 3.2) });
}

// cut sandstone blocks (arch, gate towers, walls). Texture = 4 m x 4 m: 5 rows of blocks, staggered joints.
function masonryTexture() {
  if (CACHE.mas) return CACHE.mas;
  const S = 512, r = rng(31), n = fbm(S, S, 71), fine = vnoise(S, S, 128, 128, 8);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  const rows = 5, rh = S / rows;
  for (let j = 0; j < rows; j++) {
    let x = Math.floor(r() * 80); const xs = [];
    while (x < S + 200) { xs.push(x); x += Math.round(lerp(90, 190, r())); }
    const tones = xs.map(() => 0.88 + r() * 0.2);
    const y0 = Math.round(j * rh), y1 = Math.round((j + 1) * rh), hh = y1 - y0;
    for (let y = y0; y < y1; y++) for (let px = 0; px < S; px++) {
      let b = 0; while (b < xs.length - 1 && xs[b + 1] <= px) b++;
      const bx0 = b === 0 && px < xs[0] ? xs[xs.length - 1] - S - 200 : xs[b], bx1 = xs[b + 1] ?? S + 200, ly = y - y0;
      const edge = Math.min(px - bx0, bx1 - 1 - px, ly, hh - 1 - ly);
      const k = y * S + px, j2 = edge < 2 ? 0.55 : edge < 5 ? 0.85 : 1;
      const l = (tones[b] + (n[k] - 0.5) * 0.25 + (fine[k] - 0.5) * 0.1) * j2;
      R[k] = 240 * l; G[k] = 226 * l; B[k] = 206 * l;
      Hh[k] = (edge < 2 ? 0 : edge < 6 ? edge / 6 : 1) * 0.8 + n[k] * 0.3 + fine[k] * 0.15;
    }
  }
  return (CACHE.mas = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2.5) });
}

// mud plaster for the houses (light, smudgy, a few patches where the bricks show). Texture = 4 m x 4 m.
function plasterTexture() {
  if (CACHE.plaster) return CACHE.plaster;
  const S = 512, r = rng(13), n = fbm(S, S, 91), blot = fbm(S, S, 92, [[3, 0.6], [6, 0.4]]), fine = vnoise(S, S, 128, 128, 2);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const l = 0.9 + (n[k] - 0.5) * 0.18 + (fine[k] - 0.5) * 0.08 + (r() - 0.5) * 0.04 - (blot[k] > 0.62 ? 0.06 : 0); R[k] = 250 * l; G[k] = 244 * l; B[k] = 232 * l; Hh[k] = n[k] * 0.5 + fine[k] * 0.3; }
  for (let p = 0; p < 7; p++) { // exposed mud bricks
    const cx = Math.floor(r() * S), cy = Math.floor(r() * S), w = 40 + r() * 60, h = 30 + r() * 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const e = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)); if (e > 1 - fine[(y * 7 + x) % (S * S)] * 0.3) continue;
      const px = (cx + x) % S, py = (cy + y) % S, k = py * S + px, row = Math.floor(py / 10), joint = py % 10 < 2 || (px + (row % 2) * 12) % 24 < 2;
      const l = joint ? 0.62 : 0.8 + fine[k] * 0.1; R[k] = 220 * l; G[k] = 190 * l; B[k] = 160 * l; Hh[k] = joint ? 0 : 0.4;
    }
  }
  return (CACHE.plaster = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 1.6) });
}

function woodTexture() {
  if (CACHE.wood) return CACHE.wood;
  const S = 256, grain = fbm(S, S, 8, [[4, 0.5], [8, 0.3], [16, 0.2]], 6), r = rng(3);
  const R = new Float32Array(S * S), G = new Float32Array(S * S), B = new Float32Array(S * S), Hh = new Float32Array(S * S);
  for (let k = 0; k < S * S; k++) { const g = grain[k], l = 0.75 + 0.35 * Math.sin(g * 30) * 0.5 + (r() - 0.5) * 0.08; R[k] = 150 * l; G[k] = 110 * l; B[k] = 72 * l; Hh[k] = Math.sin(g * 30) * 0.3; }
  return (CACHE.wood = { map: texOf(writeRGB(S, S, R, G, B)), normalMap: normalOf(Hh, S, S, 2) });
}

// cloth atlas: top row = 4 striped awnings, bottom row = 4 woven rugs (each cell 256 x 256)
function clothTexture() {
  if (CACHE.cloth) return CACHE.cloth;
  const c = cnv(1024, 512), x = c.getContext("2d"), r = rng(7);
  const stripes = [["#c8322a", "#f4ead8"], ["#1f5aa8", "#f2eee2"], ["#e89a1e", "#c8462a"], ["#2a8a6a", "#f0e6cc"]];
  stripes.forEach(([a, b], i) => { for (let k = 0; k < 8; k++) { x.fillStyle = k % 2 ? b : a; x.fillRect(i * 256 + k * 32, 0, 32, 256); } x.fillStyle = a; for (let k = 0; k < 8; k++) { x.beginPath(); x.moveTo(i * 256 + k * 32, 236); x.lineTo(i * 256 + k * 32 + 16, 256); x.lineTo(i * 256 + k * 32 + 32, 236); x.fill(); } });
  const rugCols = [["#8a1e22", "#e8b04a", "#1e2a5a"], ["#1e3a6a", "#d8c8a0", "#a82a2a"], ["#a8521e", "#f0dca0", "#2a4a2a"], ["#5a1e4a", "#e8a03a", "#f0e8d8"]];
  rugCols.forEach(([a, b, d], i) => {
    const ox = i * 256, oy = 256; x.fillStyle = a; x.fillRect(ox, oy, 256, 256);
    x.strokeStyle = b; x.lineWidth = 10; x.strokeRect(ox + 14, oy + 14, 228, 228); x.strokeStyle = d; x.lineWidth = 5; x.strokeRect(ox + 28, oy + 28, 200, 200);
    for (let k = 0; k < 3; k++) { const cy = oy + 70 + k * 58; x.fillStyle = k % 2 ? d : b; x.beginPath(); x.moveTo(ox + 128, cy - 26); x.lineTo(ox + 168, cy); x.lineTo(ox + 128, cy + 26); x.lineTo(ox + 88, cy); x.fill(); }
    for (let k = 0; k < 10; k++) { x.fillStyle = b; x.fillRect(ox + 40 + k * 18, oy + 38, 8, 8); x.fillRect(ox + 40 + k * 18, oy + 210, 8, 8); }
    for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(ox + r() * 256, oy + r() * 256, 2, 2); }
  });
  return (CACHE.cloth = texOf(c, { clamp: true, aniso: 4 }));
}

// painted wooden sign with big letters
function woodSign(lines, W = 1024, H = 256, o = {}) {
  const c = cnv(W, H), x = c.getContext("2d"), r = rng(W + H + (o.seed || 0));
  for (let y = 0; y < H; y += H / 4) { x.fillStyle = `hsl(28,${40 + r() * 10}%,${o.light ? 62 + r() * 8 : 28 + r() * 8}%)`; x.fillRect(0, y, W, H / 4); x.fillStyle = "rgba(0,0,0,.3)"; x.fillRect(0, y, W, 3); }
  for (let i = 0; i < 600; i++) { x.fillStyle = `rgba(0,0,0,${r() * 0.1})`; x.fillRect(r() * W, r() * H, 30 + r() * 80, 1.5); }
  x.strokeStyle = o.frame || "#3a1e0c"; x.lineWidth = 14; x.strokeRect(7, 7, W - 14, H - 14);
  x.textAlign = "center"; x.textBaseline = "middle";
  lines.forEach((ln, i) => {
    let size = ln.size; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`;
    const wd = x.measureText(ln.t).width; if (wd > W * 0.86) { size = Math.floor(size * W * 0.86 / wd); x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; }
    const y = H * (lines.length > 1 ? (i + 0.62) / (lines.length + 0.25) : 0.54);
    x.lineWidth = size * 0.16; x.strokeStyle = ln.stroke || "#3a1a08"; x.strokeText(ln.t, W / 2, y); x.fillStyle = ln.color || "#ffd23a"; x.fillText(ln.t, W / 2, y);
  });
  return c;
}
// four shop signs on one picture (one draw call for all of them)
function shopSigns() {
  if (CACHE.signs) return CACHE.signs;
  const c = cnv(1024, 512), x = c.getContext("2d");
  const list = [
    [[{ t: "OASIS MARKET", size: 92, color: "#ffe08a" }, { t: "fresh dates & figs", size: 50, color: "#f4d6a8" }], 0],
    [[{ t: "DATE PALM CAFE", size: 84, color: "#ffffff" }, { t: "cold lemonade", size: 50, color: "#bfe8ff" }], 1],
    [[{ t: "CARAVAN REST", size: 90, color: "#ffd23a" }, { t: "camels welcome", size: 50, color: "#f4d6a8" }], 2],
    [[{ t: "MR. WATFORD ARCADE", size: 74, color: "#7ae0ff" }, { t: "this way to fun", size: 50, color: "#ffe08a" }], 3],
  ];
  for (const [lines, k] of list) x.drawImage(woodSign(lines, 512, 256, { seed: k * 7 }), (k % 2) * 512, Math.floor(k / 2) * 256);
  return (CACHE.signs = texOf(c, { clamp: true }));
}

// carved relief for the Great Sun Arch: a sun disc with rays, a zig-zag border and two palm trees
function reliefTextures() {
  if (CACHE.relief) return CACHE.relief;
  const W = 1024, H = 512, col = cnv(W, H), x = col.getContext("2d"), hc = cnv(W, H), hx = hc.getContext("2d");
  const mas = masonryTexture().map.image; for (let i = 0; i < 2; i++) x.drawImage(mas, i * 512, 0, 512, 512);
  hx.fillStyle = "#808080"; hx.fillRect(0, 0, W, H);
  const draw = (ctx, raise) => {
    ctx.fillStyle = raise; ctx.strokeStyle = raise;
    // frame + zig-zag band
    ctx.fillRect(0, 0, W, 30); ctx.fillRect(0, H - 30, W, 30); ctx.fillRect(0, 0, 30, H); ctx.fillRect(W - 30, 0, 30, H);
    ctx.lineWidth = 9; ctx.beginPath(); for (let k = 0; k <= 32; k++) { const px = 40 + k * (W - 80) / 32; ctx.lineTo(px, k % 2 ? 46 : 70); } ctx.stroke();
    ctx.beginPath(); for (let k = 0; k <= 32; k++) { const px = 40 + k * (W - 80) / 32; ctx.lineTo(px, k % 2 ? H - 46 : H - 70); } ctx.stroke();
    // sun disc and rays
    ctx.beginPath(); ctx.arc(W / 2, H / 2 + 10, 92, 0, Math.PI * 2); ctx.fill();
    for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; ctx.save(); ctx.translate(W / 2 + Math.cos(a) * 140, H / 2 + 10 + Math.sin(a) * 140); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); ctx.moveTo(-14, 26); ctx.lineTo(0, -30); ctx.lineTo(14, 26); ctx.fill(); ctx.restore(); }
    // palm trees either side
    for (const s of [-1, 1]) {
      const bx = W / 2 + s * 330; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(bx, H - 80); ctx.quadraticCurveTo(bx + s * 20, H / 2, bx - s * 10, 170); ctx.stroke();
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.48; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx - s * 10, 170); ctx.quadraticCurveTo(bx - s * 10 + Math.cos(a) * 70, 170 + Math.sin(a) * 70 - 20, bx - s * 10 + Math.cos(a) * 120, 170 + Math.sin(a) * 60 + 40); ctx.stroke(); }
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(bx - s * 10 + (k - 1) * 14, 192, 9, 0, 7); ctx.fill(); }
    }
  };
  hx.filter = "blur(2px)"; draw(hx, "#e8e8e8"); hx.filter = "none";
  x.globalAlpha = 0.35; draw(x, "#fff6dc"); x.globalAlpha = 1;
  // darker grooves around raised parts
  x.globalCompositeOperation = "multiply"; x.filter = "blur(3px)"; x.globalAlpha = 0.25; draw(x, "#6a4a2a"); x.globalAlpha = 1; x.filter = "none"; x.globalCompositeOperation = "source-over";
  x.globalAlpha = 0.3; draw(x, "#fff2d0"); x.globalAlpha = 1;
  const d = hx.getImageData(0, 0, W, H).data, Hh = new Float32Array(W * H); for (let k = 0; k < W * H; k++) Hh[k] = d[k * 4] / 255;
  return (CACHE.relief = { map: texOf(col, { clamp: true }), normalMap: normalOf(Hh, W, H, 7, true) });
}

// painted arrow board for corners (arrow points to +u, or left when flip)
function chevronTextures(flip) {
  const key = "chev" + flip; if (CACHE[key]) return CACHE[key];
  const W = 256, H = 128, c = cnv(W, H), x = c.getContext("2d"), e = cnv(W, H), ex = e.getContext("2d");
  for (let y = 0; y < H; y += 32) { x.fillStyle = y % 64 ? "#6a4426" : "#7a5030"; x.fillRect(0, y, W, 32); }
  x.strokeStyle = "#3a2210"; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
  ex.fillStyle = "#000"; ex.fillRect(0, 0, W, H);
  for (const ctx of [x, ex]) {
    ctx.save(); if (flip) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    for (let k = 0; k < 3; k++) {
      const ox = 40 + k * 62; ctx.beginPath(); ctx.moveTo(ox, 20); ctx.lineTo(ox + 34, 20); ctx.lineTo(ox + 72, 64); ctx.lineTo(ox + 34, 108); ctx.lineTo(ox, 108); ctx.lineTo(ox + 38, 64); ctx.closePath();
      if (ctx === x) { ctx.fillStyle = "#ff7a1a"; ctx.fill(); ctx.strokeStyle = "#ffe0b0"; ctx.lineWidth = 4; ctx.stroke(); } else { ctx.fillStyle = "#fff"; ctx.fill(); }
    }
    ctx.restore();
  }
  return (CACHE[key] = { map: texOf(c, { clamp: true }), emissive: texOf(e, { clamp: true }) });
}

// ---------------------------------------------------------------- foliage atlas (palm fronds, grasses, shrubs)
const AT = 1024;
const RG = (x, y, w, h) => ({ u0: x / AT, u1: (x + w) / AT, v0: 1 - (y + h) / AT, v1: 1 - y / AT });
const REG = {
  palm: RG(0, 0, 256, 1024), grass: RG(256, 0, 256, 256), dry: RG(256, 256, 256, 256), reed: RG(256, 512, 256, 512),
  shrub: RG(512, 0, 256, 256), bloom: RG(512, 256, 256, 256), agave: RG(768, 0, 256, 512), date: RG(512, 512, 128, 128),
};
function foliageAtlas() {
  if (CACHE.atlas) return CACHE.atlas;
  const c = cnv(AT), x = c.getContext("2d"), r = rng(123);
  const clip = (px, py, w, h, fn) => { x.save(); x.beginPath(); x.rect(px + 2, py + 2, w - 4, h - 4); x.clip(); x.translate(px, py); fn(w, h); x.restore(); };
  const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
  // date-palm frond: a central rib with long stiff leaflets
  clip(0, 0, 256, 1024, (w, h) => {
    const rib = (t) => [w / 2 + Math.sin(t * 2.2) * 6, h - 10 - t * (h - 30)];
    for (let i = 0; i < 120; i++) {
      const t = 0.03 + i / 120 * 0.95, [bx, by] = rib(t), len = 108 * Math.pow(Math.sin(Math.PI * (0.06 + t * 0.9)), 0.6) * (0.85 + r() * 0.2);
      for (const s of [-1, 1]) {
        const ang = 0.6 + t * 0.3 + (r() - 0.5) * 0.12, ex = bx + s * Math.cos(ang) * len, ey = by - Math.sin(ang) * len * 0.8;
        const hu = 78 + r() * 22, li = 30 + r() * 12 + t * 6, dry = r() < 0.08;
        x.strokeStyle = dry ? hsl(38, 45, 48) : hsl(hu, 48, li); x.lineWidth = 4.2 - t * 1.5; x.lineCap = "round";
        x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * len * 0.5, by - len * 0.5, ex, ey); x.stroke();
        x.strokeStyle = hsl(hu, 40, li + 16, 0.5); x.lineWidth = 1; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + s * len * 0.48, by - len * 0.48, ex, ey); x.stroke();
      }
    }
    x.strokeStyle = "#b0a860"; x.lineCap = "round"; x.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const [px, py] = rib(t); x.lineWidth = 7 - t * 5; t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  });
  // green grass tuft, dry golden grass tuft
  for (const [py, hu0, li0, sat] of [[0, 82, 30, 55], [256, 40, 50, 45]]) clip(256, py, 256, 256, (w, h) => {
    for (let i = 0; i < 80; i++) {
      const bx = w / 2 + (r() - 0.5) * 60, tx = w / 2 + (r() - 0.5) * 230, ty = 10 + r() * 130, hu = hu0 + r() * 18, li = li0 + r() * 18;
      const g = x.createLinearGradient(0, h, 0, ty); g.addColorStop(0, hsl(hu, sat, li - 12)); g.addColorStop(1, hsl(hu - 8, sat + 10, li + 16));
      x.fillStyle = g; x.beginPath(); x.moveTo(bx - 3, h); x.quadraticCurveTo(bx + (tx - bx) * 0.3, h - (h - ty) * 0.6, tx, ty); x.quadraticCurveTo(bx + (tx - bx) * 0.35, h - (h - ty) * 0.55, bx + 3, h); x.fill();
    }
  });
  // tall reeds with brown seed heads
  clip(256, 512, 256, 512, (w, h) => {
    for (let i = 0; i < 46; i++) {
      const bx = w / 2 + (r() - 0.5) * 120, tx = bx + (r() - 0.5) * 70, ty = 20 + r() * 200, hu = 75 + r() * 25;
      x.strokeStyle = hsl(hu, 45, 30 + r() * 20); x.lineWidth = 3 + r() * 3; x.beginPath(); x.moveTo(bx, h); x.quadraticCurveTo(bx, (h + ty) / 2, tx, ty); x.stroke();
      if (r() < 0.4) { x.fillStyle = hsl(25, 50, 28); x.beginPath(); x.ellipse(tx, ty + 18, 5, 18, (tx - bx) * 0.004, 0, 7); x.fill(); }
    }
  });
  // round desert shrub (small grey-green leaves on twigs)
  clip(512, 0, 256, 256, (w, h) => {
    x.strokeStyle = "#6a5440"; x.lineWidth = 3; for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6; x.beginPath(); x.moveTo(w / 2, h - 6); x.lineTo(w / 2 + Math.cos(a) * 100 * r(), h - 6 + Math.sin(a) * 110); x.stroke(); }
    for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()), px = w / 2 + Math.cos(a) * d * 110, py = h * 0.52 + Math.sin(a) * d * 95; if (py > h - 8) continue; x.fillStyle = hsl(70 + r() * 30, 22 + r() * 18, 30 + r() * 22); x.beginPath(); x.ellipse(px, py, 5, 3, a, 0, 7); x.fill(); }
  });
  // flowering shrub (oleander pink)
  clip(512, 256, 256, 256, (w, h) => {
    for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()), px = w / 2 + Math.cos(a) * d * 110, py = h * 0.52 + Math.sin(a) * d * 95; if (py > h - 8) continue; x.fillStyle = hsl(95 + r() * 25, 45, 24 + r() * 18); x.beginPath(); x.ellipse(px, py, 8, 3, a, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.9, px = w / 2 + Math.cos(a) * d * 105, py = h * 0.5 + Math.sin(a) * d * 85; x.fillStyle = r() < 0.7 ? "#ff6aa8" : "#fff0f4"; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(px + Math.cos(k * 1.26) * 5, py + Math.sin(k * 1.26) * 5, 4, 0, 7); x.fill(); } }
  });
  // spiky agave / aloe leaf
  clip(768, 0, 256, 512, (w, h) => {
    x.beginPath(); x.moveTo(w / 2 - 40, h); x.quadraticCurveTo(w / 2 - 30, h * 0.4, w / 2, 10); x.quadraticCurveTo(w / 2 + 30, h * 0.4, w / 2 + 40, h); x.closePath();
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, "#4a6a50"); g.addColorStop(0.5, "#86a888"); g.addColorStop(1, "#3e5a44"); x.fillStyle = g; x.fill();
    x.fillStyle = "#c8b070"; for (let y = 40; y < h - 20; y += 22) { const t = y / h, hw = 40 * Math.pow(t, 0.9) * 0.85; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2 + s * hw, y); x.lineTo(w / 2 + s * (hw + 7), y - 6); x.lineTo(w / 2 + s * hw, y - 8); x.fill(); } }
  });
  // date cluster (orange-brown)
  clip(512, 512, 128, 128, (w, h) => { for (let i = 0; i < 60; i++) { const px = w / 2 + (r() - 0.5) * 80, py = 20 + r() * 90; x.fillStyle = hsl(20 + r() * 20, 70, 32 + r() * 18); x.beginPath(); x.ellipse(px, py, 6, 8, 0, 0, 7); x.fill(); } });
  return (CACHE.atlas = texOf(c, { clamp: true, aniso: 4 }));
}

// =====================================================================================================
// SHADER MATERIALS
// =====================================================================================================
// NOTE: every bit of GLSL we glue onto a three.js shader ends with a newline (otherwise it breaks).
const NOISE_GLSL = `
float oh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float on(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(oh(i), oh(i+vec2(1,0)), f.x), mix(oh(i+vec2(0,1)), oh(i+vec2(1,1)), f.x), f.y); }
float of(vec2 p){ return on(p) * 0.55 + on(p * 2.1 + 3.1) * 0.3 + on(p * 4.3 + 7.7) * 0.15; }
`;
const OUT_GLSL = "#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n";

// rippled sand that is mapped by world position (so it never stretches on dunes of any size).
// o.oasis = {c:[x,z], r:[rx,rz]}: grass ring and damp sand around the pool (for the ground only).
function sandMaterial(o = {}) {
  const S = sandTextures();
  const m = new THREE.MeshStandardMaterial({ map: S.map, normalMap: S.normalMap, normalScale: new THREE.Vector2(o.ns ?? 0.7, o.ns ?? 0.7), roughness: 0.97, metalness: 0, color: o.color ?? 0xffffff, vertexColors: !!o.vertexColors, envMapIntensity: 0.3 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.oasisC = { value: new THREE.Vector2(...(o.oasis ? o.oasis.c : [1e6, 1e6])) };
    sh.uniforms.oasisR = { value: new THREE.Vector2(...(o.oasis ? o.oasis.r : [1, 1])) };
    sh.uniforms.darkR = { value: new THREE.Vector2(...(o.dark || [-10, -9])) };
    sh.vertexShader = "varying vec3 vSW; varying float vAlong;\n" + sh.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>
      { vec4 sw = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        sw = instanceMatrix * sw;
      #endif
        sw = modelMatrix * sw; vSW = sw.xyz; vAlong = uv.y * 8.0;
        vMapUv = sw.xz / 9.0; vNormalMapUv = sw.xz / 4.5; }
`);
    sh.fragmentShader = "uniform vec2 oasisC; uniform vec2 oasisR; uniform vec2 darkR; varying vec3 vSW; varying float vAlong;\n" + NOISE_GLSL + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      { vec2 P = vSW.xz;
        float big = of(P * 0.004), mid = of(P * 0.035);
        diffuseColor.rgb *= mix(0.84, 1.08, big) * mix(0.95, 1.04, mid);
        diffuseColor.rgb *= mix(0.92, 1.06, texture2D(map, P / 37.0).r);
        float e = length((P - oasisC) / oasisR), n = of(P * 0.09);
        float wet = 1.0 - smoothstep(1.0, 1.22 + n * 0.12, e);
        diffuseColor.rgb *= 1.0 - wet * 0.38;
        float gr = smoothstep(1.06, 1.16, e + n * 0.12) * (1.0 - smoothstep(1.45, 2.0, e + n * 0.55));
        vec3 grass = mix(vec3(0.06, 0.13, 0.025), vec3(0.15, 0.22, 0.05), of(P * 0.35));
        diffuseColor.rgb = mix(diffuseColor.rgb, grass, gr * 0.9);
        float dk = smoothstep(darkR.x - 4.0, darkR.x + 8.0, vAlong) * (1.0 - smoothstep(darkR.y - 8.0, darkR.y + 4.0, vAlong));
        diffuseColor.rgb *= 1.0 - dk * 0.38; }
`);
  };
  m.customProgramCacheKey = () => "oasisSand" + (o.vertexColors ? "V" : "");
  return m;
}

// leaves that sway in the wind; `pivot` = the point that stays still (e.g. the top of a palm trunk)
function foliageMat(map, pivot = [0, 0, 0], amt = 0.03) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.75, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME; sh.uniforms.pivot = { value: new V3(...pivot) }; sh.uniforms.amt = { value: amt };
    sh.vertexShader = "uniform float time; uniform vec3 pivot; uniform float amt;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        float ph = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;
      #else
        float ph = 0.0;
      #endif
      float sw = length(position - pivot) * amt;
      transformed.x += sin(time * 1.6 + ph) * sw; transformed.z += cos(time * 1.2 + ph * 1.3) * sw * 0.6; transformed.y += sin(time * 2.4 + ph * 2.0) * sw * 0.3;
`);
  };
  m.customProgramCacheKey = () => "oasisFoliage";
  return m;
}

// road: sandstone paving in town, a sand drift over the dune jump, darker inside the tunnel
function roadSwap(mat, o) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.paveMap = { value: o.pave }; sh.uniforms.sandMap = { value: o.sand };
    sh.uniforms.paveR = { value: new THREE.Vector4(...o.paveR) }; sh.uniforms.sandR = { value: new THREE.Vector2(...o.sandR) }; sh.uniforms.darkR = { value: new THREE.Vector2(...o.darkR) };
    sh.uniforms.uvM = { value: new THREE.Vector2(o.across, o.along) };
    sh.fragmentShader = "uniform sampler2D paveMap; uniform sampler2D sandMap; uniform vec4 paveR; uniform vec2 sandR; uniform vec2 darkR; uniform vec2 uvM;\n" + NOISE_GLSL + sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      { float sAl = vMapUv.y * uvM.y; float acr = vMapUv.x * uvM.x;
        float pv = smoothstep(paveR.x, paveR.x + 3.0, sAl) * (1.0 - smoothstep(paveR.y - 3.0, paveR.y, sAl)) + smoothstep(paveR.z, paveR.z + 3.0, sAl) * (1.0 - smoothstep(paveR.w - 3.0, paveR.w, sAl));
        float edge = smoothstep(0.0, 0.07, vMapUv.x) * smoothstep(1.0, 0.93, vMapUv.x);
        vec3 pk = texture2D(paveMap, vec2(acr / 5.0, sAl / 5.0)).rgb;
        diffuseColor.rgb = mix(diffuseColor.rgb, pk, clamp(pv * (0.25 + 0.75 * edge + of(vec2(acr, sAl) * 0.4) * 0.3), 0.0, 1.0));
        float wob = (of(vec2(acr * 0.15, sAl * 0.05)) - 0.5) * 8.0;
        float sd = smoothstep(sandR.x - 8.0, sandR.x, sAl + wob) * (1.0 - smoothstep(sandR.y, sandR.y + 8.0, sAl + wob));
        vec3 sn = texture2D(sandMap, vec2(acr / 6.0, sAl / 6.0)).rgb * vec3(0.93, 0.76, 0.54);
        diffuseColor.rgb = mix(diffuseColor.rgb, sn, sd * 0.92);
        float dk = smoothstep(darkR.x - 4.0, darkR.x + 8.0, sAl) * (1.0 - smoothstep(darkR.y - 8.0, darkR.y + 4.0, sAl));
        diffuseColor.rgb *= 1.0 - dk * 0.38; }
`);
  };
  mat.customProgramCacheKey = () => "oasisRoad";
}

// camera-facing sprites drawn in one call (flames). Each instance: position + size (scale x/y).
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
  float n = of(vec2(uv.x * 3.0 + vSeed * 7.0, uv.y * 2.4 - t));
  float w = (1.0 - uv.y) * 0.42 + 0.04;
  float dx = abs(uv.x - 0.5 + (n - 0.5) * 0.35 * uv.y);
  float body = smoothstep(w, w * 0.2, dx) * smoothstep(1.0, 0.35, uv.y + (n - 0.5) * 0.5) * smoothstep(0.0, 0.1, uv.y);
  vec3 col = mix(vec3(1.0, 0.22, 0.02), vec3(1.0, 0.72, 0.18), smoothstep(0.15, 0.7, body));
  col = mix(col, vec3(1.0, 0.96, 0.75), smoothstep(0.75, 1.0, body) * (1.0 - uv.y));
  gl_FragColor = vec4(col * body * 2.6, body);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
`;

// drifting sand: soft streaks that blow along the wind direction and fade in/out (all in the shader)
function dustMat() {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 } }]),
    vertexShader: `uniform float time; varying vec2 vUv; varying float vA;
      #include <fog_pars_vertex>
      void main(){
        vUv = uv;
        vec3 base = instanceMatrix[3].xyz;
        float seed = fract(base.x * 0.1371 + base.z * 0.3117);
        float sp = 0.05 + seed * 0.05;
        float ph = fract(time * sp + seed * 7.0);
        vec3 wind = vec3(0.8, 0.0, 0.6);
        vec3 wp = base + wind * (ph - 0.5) * 46.0 + vec3(0.0, sin(time * 0.7 + seed * 20.0) * 0.4 + ph * 1.2, 0.0);
        vA = sin(ph * 3.14159);
        vec4 c = viewMatrix * vec4(wp, 1.0);
        float sx = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
        vec4 mvPosition = c + vec4(position.x * sx, position.y * sy, 0.0, 0.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; varying vec2 vUv; varying float vA;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){
        vec2 p = vUv - 0.5; float d = length(p * vec2(1.0, 2.2)) * 2.0;
        float n = of(vUv * vec2(6.0, 2.0) + vec2(time * 0.6, 0.0));
        float a = smoothstep(1.0, 0.0, d) * (0.35 + 0.65 * n) * vA * 0.34;
        gl_FragColor = vec4(vec3(0.95, 0.84, 0.66), a);
        ${OUT_GLSL}
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// clear oasis water: bright turquoise over the sandy shallows, deeper teal in the middle, sparkles + sky sheen
function waterMat(c, rr) {
  const m = new THREE.ShaderMaterial({
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { time: { value: 0 }, cen: { value: new THREE.Vector2(...c) }, rad: { value: new THREE.Vector2(...rr) } }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float time; uniform vec2 cen; uniform vec2 rad; varying vec3 vW;
      #include <fog_pars_fragment>
      ${NOISE_GLSL}
      void main(){
        vec2 p = vW.xz; float e = length((p - cen) / rad);
        float n1 = of(p * 0.06 + vec2(time * 0.05, time * 0.03));
        float n2 = of(p * 0.35 + vec2(-time * 0.25, time * 0.18));
        float n3 = on(p * 1.4 + vec2(time * 0.9, -time * 0.6));
        float depth = smoothstep(1.02, 0.25, e + (n1 - 0.5) * 0.15);
        vec3 shallow = vec3(0.36, 0.86, 0.78), deep = vec3(0.02, 0.38, 0.50);
        vec3 col = mix(shallow, deep, depth);
        // light ripples dancing on the sandy bottom (caustics)
        float ca = smoothstep(0.62, 0.9, n2 * 0.6 + n3 * 0.5) * (1.0 - depth * 0.7);
        col += ca * vec3(0.20, 0.30, 0.24);
        vec3 V = normalize(cameraPosition - vW); float fr = pow(1.0 - clamp(V.y, 0.0, 1.0), 4.0);
        col = mix(col, vec3(0.62, 0.78, 0.92), fr * 0.5);
        col += pow(n3, 10.0) * 1.4 * vec3(1.0, 0.97, 0.88);
        float foam = smoothstep(0.88, 0.99, e + (n2 - 0.5) * 0.08);
        col = mix(col, vec3(0.95, 0.97, 0.92), foam * 0.55);
        float a = mix(0.55, 0.95, depth);
        gl_FragColor = vec4(col, a);
        ${OUT_GLSL}
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
  m.uniforms.time = TIME; return m;
}

// =====================================================================================================
// GEOMETRY HELPERS
// =====================================================================================================
function inRegion(g, Rg) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(Rg.u0, Rg.u1, uv.getX(i)), lerp(Rg.v0, Rg.v1, uv.getY(i))); return g; }
// a bent leaf: starts at the origin, grows along +z, rises then droops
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
function place(g, pitch, yaw, x, y, z, roll = 0) { if (roll) g.rotateZ(roll); g.rotateX(-pitch); g.rotateY(yaw); g.translate(x, y, z); return g; }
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
// "box" texture mapping: each face gets uv from its position in metres (so blocks/plaster never stretch)
function boxUV(g, tile = 4) {
  if (g.index) g = g.toNonIndexed();
  g.computeVertexNormals();
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    let u, v; if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (ax >= az) { u = p.getZ(i); v = p.getY(i); } else { u = p.getX(i); v = p.getY(i); }
    uv[i * 2] = u / tile; uv[i * 2 + 1] = v / tile;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return g;
}
// merge pieces and give each a colour (vertex colours)
function mergeColored(list, o = {}) {
  const r = rng(o.seed || 1), parts = list.map(([g, col]) => [g.index ? g.toNonIndexed() : g, new THREE.Color(col)]);
  let n = 0; for (const [g] of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let off = 0;
  const tmp = new THREE.Color();
  for (const [g, col] of parts) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const c = g.attributes.position.count; P.set(g.attributes.position.array, off * 3); N.set(g.attributes.normal.array, off * 3); if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), off * 2);
    const vary = o.vary === false ? 1 : 0.92 + r() * 0.14;
    const gc = g.attributes.color;
    for (let i = 0; i < c; i++) { if (gc) tmp.setRGB(gc.getX(i), gc.getY(i), gc.getZ(i)); else tmp.copy(col).multiplyScalar(vary); C[(off + i) * 3] = tmp.r; C[(off + i) * 3 + 1] = tmp.g; C[(off + i) * 3 + 2] = tmp.b; }
    off += c;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.setAttribute("color", new THREE.BufferAttribute(C, 3)); out.computeBoundingSphere();
  return out;
}
// draw many copies of one shape. Each item: {x, y, z, s, sx, sy, sz, rx, ry, rz, c} or {m: Matrix4, c}.
// Copies are grouped into map squares (`cell` metres) so off-screen squares are skipped.
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new V3(), _s = new V3(), _c = new THREE.Color();
function matOf(it, out = _m) { if (it.m) return out.copy(it.m); _e.set(it.rx || 0, it.ry || 0, it.rz || 0, "YXZ"); _q.setFromEuler(_e); const s = it.s ?? 1; _s.set(s * (it.sx ?? 1), s * (it.sy ?? 1), s * (it.sz ?? 1)); _p.set(it.x, it.y, it.z); return out.compose(_p, _q, _s); }
function scatter(group, geo, mat, list, o = {}) {
  if (!list.length) return [];
  const cell = o.cell || 600, buckets = new Map(), out = [];
  for (const it of list) { const x = it.m ? it.m.elements[12] : it.x, z = it.m ? it.m.elements[14] : it.z; const k = Math.floor(x / cell) + "," + Math.floor(z / cell); if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(it); }
  const colored = list.some((it) => it.c !== undefined);
  for (const items of buckets.values()) {
    const im = new THREE.InstancedMesh(geo, mat, items.length);
    items.forEach((it, i) => { im.setMatrixAt(i, matOf(it)); if (colored) im.setColorAt(i, _c.set(it.c ?? 0xffffff)); });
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
// a strip that follows the track: sect(k, i) gives the cross-section as [[d, y], ...] (d = sideways, y = up
// from the road). uv: u = metres across the section / 12, v = metres along the track / 12.
function ribbon(T, from, to, step, sect, o = {}) {
  const pos = [], uv = [], idx = []; let row = 0, R = 0;
  for (let i = from; i <= to; i += step) {
    const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], b = T.BANK[k], pts = sect(k, i); R = pts.length;
    let acc = 0;
    pts.forEach(([d, y], j) => {
      if (j) acc += Math.hypot(d - pts[j - 1][0], y - pts[j - 1][1]);
      pos.push(T.X[k] + rx * d, T.Y[k] + d * b * (o.noBank ? 0 : 1) + y, T.Z[k] + rz * d);
      if (o.swapUV) uv.push(i * T.ds / (o.tile || 12), acc / (o.tile || 12)); else uv.push(o.uAcross ? j / (R - 1) : acc / (o.tile || 12), i * T.ds / (o.tile || 12));
    });
    if (row) { const p0 = (row - 1) * R, p1 = row * R; for (let j = 0; j < R - 1; j++) o.flip ? idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j) : idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
    row++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// sandstone strata: colour every vertex by its height (red / orange / cream bands that wander a little)
const STRATA = [0xc9764a, 0xd98f5c, 0xb8603c, 0xe4b07c, 0xcf7e50, 0xa9573a, 0xdca070, 0xc06848];
function strataColors(g, o = {}) {
  const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color(), cream = new THREE.Color(0xe8c49a), sand = new THREE.Color(0xe0b47e);
  const bandH = o.bandH || 3.4, base = o.base ?? 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.sin(x * 0.021 + z * 0.013) * 1.3 + Math.sin(x * 0.07 - z * 0.05) * 0.4;
    const b = Math.floor((y - base + w) / bandH), idx = ((b % STRATA.length) + STRATA.length) % STRATA.length;
    c.set(STRATA[idx]).multiplyScalar(0.92 + 0.1 * Math.sin(b * 2.7));
    if (n && n.getY(i) > 0.75) c.lerp(cream, 0.55); // flat tops are paler, dusted with sand
    if (y - base < (o.foot ?? 3)) c.lerp(sand, clamp(((o.foot ?? 3) - (y - base)) / 4, 0, 0.8)); // sand piled at the foot
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
}
function crossQuads(w, h, Rg, n = 3) { const parts = []; for (let i = 0; i < n; i++) { const p = inRegion(new THREE.PlaneGeometry(w, h), Rg); p.translate(0, h / 2, 0); p.rotateY(i / n * Math.PI); parts.push(p); } return mergeGeos(parts); }

// =====================================================================================================
// SHAPES
// =====================================================================================================
// date palm: slightly curved ringed trunk, a crown of stiff fronds, a few date clusters
function palmShape(H, lean, seed) {
  const r = rng(seed), path = (t) => [lean * H * Math.pow(t, 1.8), H * t, Math.sin(t * 3) * 0.03 * H];
  const trunk = tube(path, (t) => (0.36 - 0.1 * t) * (t < 0.08 ? 1 + (0.08 - t) * 7 : 1), 12, 7, H / 1.6);
  const top = path(1), parts = [trunk];
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; parts.push(at(new THREE.ConeGeometry(0.22, 0.9, 5), top[0] + Math.cos(a) * 0.3, top[1] - 0.3, top[2] + Math.sin(a) * 0.3, Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6)); }
  const fronds = [], n = 16;
  for (let i = 0; i < n; i++) {
    const yaw = i / n * Math.PI * 2 + (r() - 0.5) * 0.3, tier = i % 3, len = 4.4 + r() * 1.4;
    fronds.push(place(leafStrip(len, 1.9, 1.0 + tier * 0.3, 2.2 + (2 - tier) * 0.9, 7, REG.palm, 0.18), [0.0, 0.3, 0.6][tier] + r() * 0.15, yaw, top[0], top[1], top[2]));
  }
  for (let i = 0; i < 4; i++) fronds.push(place(leafStrip(3.0, 1.3, 1.6, 0.6, 5, REG.palm, 0.15), 1.1 + r() * 0.2, i * 1.6 + r(), top[0], top[1], top[2]));
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4, p = inRegion(new THREE.PlaneGeometry(0.9, 0.9), REG.date); p.rotateY(a); p.translate(top[0] + Math.sin(a) * 0.5, top[1] - 0.9, top[2] + Math.cos(a) * 0.5); fronds.push(p); }
  return { trunk: mergeGeos(parts), crown: mergeGeos(fronds), top };
}
function agaveShape(seed) {
  const r = rng(seed), parts = [];
  for (let i = 0; i < 14; i++) parts.push(place(leafStrip(1.0 + r() * 0.5, 0.32, 0.9 + r() * 0.4, 0.4 + r() * 0.3, 4, REG.agave, 0.1), 0.6 + r() * 0.6, i / 14 * Math.PI * 2 + r() * 0.3, 0, 0, 0));
  return mergeGeos(parts);
}
// a sand dune (barchan): gentle windward slope, a crisp curved crest, a steep slip face, horns pointing
// downwind (+z). Unit size: x and z go from -1 to 1, height 1. Scaled per copy.
function duneGeo(seed, res = 40) {
  const r = rng(seed), ph = r() * 6, pos = [], idx = [];
  const hAt = (x, z) => {
    const w = clamp(1 - x * x, 0, 1), zc = 0.12 - 0.5 * x * x + Math.sin(x * 3 + ph) * 0.04;
    let h;
    if (z < zc) { const t = clamp((z + 1) / (zc + 1), 0, 1); h = Math.pow(t * t * (3 - 2 * t), 1.15); }
    else { const t = clamp((z - zc) / 0.32, 0, 1); h = 1 - t * t * (3 - 2 * t) * 0.98; h *= 1 - t; }
    return h * Math.pow(w, 0.9) * (0.65 + 0.35 * (1 - x * x)) + Math.sin(x * 9 + ph) * Math.sin(z * 7) * 0.012 * w;
  };
  for (let j = 0; j <= res; j++) for (let i = 0; i <= res; i++) { const x = i / res * 2 - 1, z = j / res * 2 - 1; pos.push(x, hAt(x, z) - 0.03, z); }
  for (let j = 0; j < res; j++) for (let i = 0; i < res; i++) { const a = j * (res + 1) + i, b = a + 1, c = a + res + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// a mesa / butte: tiers of near-vertical cliffs with ledges, a wide sandy foot, a flat top
function mesaGeo(cx, cz, rx, rz, H, baseY, seed, o = {}) {
  const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6, r() * 6];
  const prof = o.spire
    ? [[-3, 1.35], [0.08, 1.12], [0.14, 1.0], [0.45, 0.93], [0.5, 0.98], [0.53, 0.86], [0.9, 0.8], [0.96, 0.86], [1.0, 0.84]]
    : [[-4, 1.22], [0.06, 1.08], [0.12, 1.0], [0.42, 0.97], [0.46, 1.0], [0.49, 0.94], [0.86, 0.92], [0.9, 0.95], [0.94, 0.95], [1.0, 0.93]];
  const M = o.M || 56, per = Math.PI * (rx + rz), pos = [], uv = [], idx = [];
  const radAt = (th, j) => {
    const e = (rx * rz) / Math.hypot(rz * Math.sin(th), rx * Math.cos(th));
    return e * (1 + 0.1 * Math.sin(2 * th + ph[0]) + 0.08 * Math.sin(3 * th + ph[3]) + 0.06 * Math.sin(7 * th + ph[1] + j * 0.35) + 0.035 * Math.sin(13 * th + ph[2] + j * 0.2) + 0.02 * Math.sin(31 * th + ph[3] + j));
  };
  prof.forEach(([t, f], j) => {
    const y = t < 0 ? baseY + t : baseY + 4 + t * H;
    for (let m = 0; m <= M; m++) { const th = m / M * Math.PI * 2, rad = radAt(th, j) * f + (t < 0 ? 6 : 0); pos.push(cx + Math.sin(th) * rad, y, cz + Math.cos(th) * rad); uv.push(m / M * per / 12, y / 12); }
    if (j) for (let m = 0; m < M; m++) { const a = (j - 1) * (M + 1) + m, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  });
  // flat top
  const c0 = pos.length / 3, yTop = baseY + 4 + H, last = (prof.length - 1) * (M + 1); pos.push(cx, yTop + 0.4, cz); uv.push(cx / 300, cz / 300);
  for (let m = 0; m <= M; m++) { const q = (last + m) * 3; pos.push(pos[q], pos[q + 1], pos[q + 2]); uv.push(pos[q] / 300, pos[q + 2] / 300); }
  for (let m = 0; m < M; m++) idx.push(c0, c0 + 1 + m, c0 + 2 + m);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals(); // flat-ish facets read as broken rock
  return strataColors(ng, { base: baseY, bandH: o.bandH || 3.6 + r() * 1.5, foot: 5 });
}
// camel (local +z = forward). attribute "leg": +1 / -1 for the left / right legs (they swing in the shader)
function camelGeo() {
  const parts = [], legs = [];
  const add = (g, leg = 0) => { const n = g.index ? g.toNonIndexed() : g; const a = new Float32Array(n.attributes.position.count).fill(leg); n.setAttribute("leg", new THREE.BufferAttribute(a, 1)); (leg ? legs : parts).push(n); };
  add(at(new THREE.SphereGeometry(1, 14, 10), 0, 2.15, 0, 0, 0, 0, [0.62, 0.55, 1.15]));
  add(at(new THREE.SphereGeometry(1, 12, 9), 0, 2.75, 0.05, 0, 0, 0, [0.45, 0.48, 0.55]));
  add(at(new THREE.CylinderGeometry(0.16, 0.24, 1.5, 8), 0, 2.85, 1.25, 0.75, 0, 0));
  add(at(new THREE.SphereGeometry(1, 10, 8), 0, 3.4, 1.72, 0, 0, 0, [0.2, 0.22, 0.42]));
  add(at(new THREE.SphereGeometry(1, 8, 6), 0, 3.32, 2.05, 0, 0, 0, [0.13, 0.13, 0.17]));
  for (const s of [-1, 1]) add(at(new THREE.ConeGeometry(0.05, 0.16, 4), s * 0.12, 3.6, 1.62));
  add(at(new THREE.CylinderGeometry(0.04, 0.06, 0.8, 5), 0, 2.0, -1.2, -0.4, 0, 0));
  // blanket + saddle bags (coloured separately below)
  const blanket = at(new THREE.BoxGeometry(1.34, 0.08, 1.2), 0, 2.62, -0.35, 0.1, 0, 0);
  for (const [lx, lz] of [[0.32, 0.72], [-0.32, 0.72], [0.32, -0.72], [-0.32, -0.72]]) add(at(new THREE.CylinderGeometry(0.11, 0.075, 1.75, 6), lx, 0.9, lz), lx > 0 ? 1 : -1);
  const body = mergeGeos(parts), legG = mergeGeos(legs);
  const all = [body, legG, mergeGeos([blanket])];
  const lc = [new Float32Array(body.attributes.position.count).fill(0), new Float32Array(legG.attributes.position.count), new Float32Array(all[2].attributes.position.count).fill(0)];
  // legs: mark left (+1) / right (-1) by x position
  const lp = legG.attributes.position; for (let i = 0; i < lp.count; i++) lc[1][i] = lp.getX(i) > 0 ? 1 : -1;
  const out = mergeColored([[body, 0xc89a64], [legG, 0xb88a58], [all[2], 0xb8322a]], { vary: false });
  const legA = new Float32Array(out.attributes.position.count); legA.set(lc[0], 0); legA.set(lc[1], lc[0].length); legA.set(lc[2], lc[0].length + lc[1].length);
  out.setAttribute("leg", new THREE.BufferAttribute(legA, 1));
  return out;
}

// =====================================================================================================
// TRACK SECTIONS (metres along the lap)
// =====================================================================================================
function sections(T) {
  const L = T.length, sOf = (x, z) => T.atOf({ near: [x, z] }) * L;
  const j = T.jumps[0];
  return {
    L, sOf,
    town: [sOf(36, -238), sOf(2, 80) + 30],       // paved market street (wraps over the start line)
    arch: sOf(0, 66),                               // the Great Sun Arch
    dunes: [sOf(12, 130), sOf(240, 138)],           // open dunes (rope barriers)
    jump: j ? [j.i0 * T.ds, (j.i0 + j.len) * T.ds] : [-10, -9],
    canyon: [sOf(242, 122), sOf(259, -36)],
    tunnel: [sOf(259, -36), sOf(259, -112)],
    ruins: [sOf(212, -194), sOf(64, -210)],
  };
}
function inR(s, a, b, L) { s = ((s % L) + L) % L; return a <= b ? s >= a && s <= b : s >= a || s <= b; }

// =====================================================================================================
// TRACK SURFACE (called before build)
// =====================================================================================================
export function surface(gfx, T) {
  const Sx = sections(T), D = roadTextures(gfx.scale), rep = 20;
  const roadMaterial = new THREE.MeshStandardMaterial({ map: D.map, normalMap: D.normalMap, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.95, metalness: 0, color: 0xfff6ee, envMapIntensity: 0.3 });
  roadSwap(roadMaterial, { pave: paveTexture(), sand: sandTextures().map, paveR: [Sx.town[0], Sx.L + 2, -2, Sx.town[1]], sandR: [Sx.jump[0] - 4, Sx.jump[1] + 2], darkR: Sx.tunnel, across: T.halfWidth * 2, along: rep });
  const vergeMaterial = sandMaterial({ color: 0xf0cc98, ns: 0.6, dark: Sx.tunnel });
  return { roadMaterial, roadRepeat: rep, vergeMaterial, walls: false, curbs: false };
}

// =====================================================================================================
// BUILD THE WORLD
// =====================================================================================================
export function build(scene, T, terrain, gfx, sky) {
  const group = new THREE.Group(); scene.add(group);
  const rockT = rockTexture();
  const r = rng(4242), sc = T.def.scale || 1, P = (x, z) => [x * sc, z * sc];
  const Sx = sections(T), L = T.length, F = {}, runMax = Math.max(...T.runoff), wallD = (i, side) => T.HW[i] + (side < 0 ? T.runoff[0] : T.runoff[1]);
  const hiQ = gfx.shadows >= 2048, dens = gfx.trees, lights = [];
  const lake = (T.def.lakes || [])[0], LK = lake ? [lake[0] * sc, lake[1] * sc, lake[2] * sc, lake[3] * sc, lake[4]] : null;
  const iOf = (s) => Math.floor(T.wrapS(s) / T.ds) % T.N;

  // ---- warm desert air
  if (scene.fog) { scene.fog.color.set(0xeed8b4); scene.fog.near = 160; }
  if (sky && sky.hemi) { sky.hemi.groundColor.set(0xc89a64); }
  if (sky && sky.mat) { sky.mat.uniforms.top.value.set(0x2a68cc); sky.mat.uniforms.hor.value.set(0xe9e2d0); }

  // ---- the ground: rippled sand everywhere, with a grass ring and damp sand around the oasis
  if (terrain && terrain.mesh) {
    terrain.mesh.material.dispose();
    terrain.mesh.material = sandMaterial({ vertexColors: true, ns: 0.75, oasis: LK ? { c: [LK[0], LK[1]], r: [LK[2], LK[3]] } : null });
  }

  // ---- materials
  const masT = masonryTexture(), plT = plasterTexture(), woodT = woodTexture(), atlas = foliageAtlas();
  const mats = {
    rock: new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.3, 1.3), roughness: 0.94, vertexColors: true }),
    mas: new THREE.MeshStandardMaterial({ map: masT.map, normalMap: masT.normalMap, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 0.9, vertexColors: true }),
    plaster: new THREE.MeshStandardMaterial({ map: plT.map, normalMap: plT.normalMap, roughness: 0.93, vertexColors: true }),
    wood: new THREE.MeshStandardMaterial({ map: woodT.map, normalMap: woodT.normalMap, roughness: 0.85 }),
    woodV: new THREE.MeshStandardMaterial({ map: woodT.map, roughness: 0.85, vertexColors: true }),
    rope: new THREE.MeshStandardMaterial({ color: 0xc8a870, roughness: 0.95 }),
    plain: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, vertexColors: true }),
    palmTrunk: null, foliage: foliageMat(atlas, [0, 0, 0], 0.03),
  };
  { // ringed palm bark
    const S = 256, c = cnv(S), x = c.getContext("2d"), rr = rng(19);
    x.fillStyle = "#7a6248"; x.fillRect(0, 0, S, S);
    for (let row = 0; row < 9; row++) for (let i = -1; i < 9; i++) { const cx = i * 32 + (row % 2) * 16, cy = row * 32 - 6; const g = x.createLinearGradient(0, cy, 0, cy + 34); g.addColorStop(0, "#a48a68"); g.addColorStop(0.7, "#806848"); g.addColorStop(1, "#46362a"); x.fillStyle = g; x.beginPath(); x.ellipse(cx + 16, cy + 18, 19, 16, 0, 0, Math.PI); x.fill(); }
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? "40,30,20" : "220,200,160"},${rr() * 0.15})`; x.fillRect(rr() * S, rr() * S, 2, 2); }
    mats.palmTrunk = new THREE.MeshStandardMaterial({ map: texOf(c), roughness: 0.9 });
  }

  // ---------------------------------------------------------------- free-space bookkeeping
  const avoid = []; // [x, z, radius]: no plants / dunes / houses here
  const blobs = []; // mesa footprints [x, z, rx, rz]
  const inLake = (x, z, m = 1) => LK && ((x - LK[0]) / LK[2]) ** 2 + ((z - LK[1]) / LK[3]) ** 2 < m;
  const inMesa = (x, z, m = 1) => { for (const b of blobs) if (((x - b[0]) / b[2]) ** 2 + ((z - b[1]) / b[3]) ** 2 < m) return true; return false; };
  const blocked = (x, z, rad = 0) => { for (const a of avoid) if (Math.hypot(x - a[0], z - a[1]) < a[2] + rad) return true; return inLake(x, z, 1.15) || inMesa(x, z, 1.05); };
  const trackDist = (x, z) => { const i = T.nearest(x, z, -1); return Math.hypot(x - T.X[i], z - T.Z[i]) - T.HW[i]; };
  const sNear = (x, z) => T.query(x, z, -1).s;
  const band = (count, dMin, dMax, o = {}) => { // random spots beside the track, d = metres beyond the barrier
    const out = []; let tries = 0;
    while (out.length < count && tries++ < count * 10) {
      const s = o.range ? lerp(o.range[0], o.range[1] < o.range[0] ? o.range[1] + L : o.range[1], r()) : r() * L, side = o.side || (r() < 0.5 ? -1 : 1), i = iOf(s);
      const d = wallD(i, side) + dMin + Math.pow(r(), o.pow || 1) * (dMax - dMin);
      T.frameAt(s, side * d, F); const x = F.x, z = F.z;
      if (trackDist(x, z) < runMax + dMin * 0.9 || blocked(x, z, o.rad || 0)) continue;
      if (o.skip && o.skip(T.wrapS(s), x, z)) continue;
      out.push({ x, z, y: terrain.heightAt(x, z) - 0.1, s: T.wrapS(s), side, d, tx: F.tx, tz: F.tz, rx: F.rx, rz: F.rz });
    }
    return out;
  };
  const faceRoad = (it) => Math.atan2(-it.side * it.rx, -it.side * it.rz); // yaw that turns local +z toward the road
  const inTown = (s) => inR(s, Sx.town[0], Sx.town[1], L), inCanyon = (s) => inR(s, Sx.canyon[0] - 10, Sx.tunnel[1] + 10, L), inRuins = (s) => inR(s, Sx.ruins[0], Sx.ruins[1], L);
  const inTunnel = (s) => inR(s, Sx.tunnel[0], Sx.tunnel[1], L);
  { const f = T.frameAt(Sx.arch, 0); avoid.push([f.x, f.z, 34]); const g = T.frameAt(0, 0); avoid.push([g.x, g.z, 22]); }

  const flameItems = [], glowItems = [], rockParts = [], masParts = [], woodItems = [], plainParts = [];
  const boxGeo = new THREE.BoxGeometry(1, 1, 1), logGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8); logGeo.rotateX(Math.PI / 2);

  // =================================================================== MESAS, BUTTES AND SPIRES
  const mesaDefs = [ // [x, z, rx, rz, height, seed, spire]  (track units, before scale)
    [130, 20, 52, 78, 46, 1], [360, 70, 60, 92, 54, 2], [380, -120, 52, 46, 40, 3], [-210, 230, 70, 46, 48, 4],
    [-230, -250, 60, 52, 58, 5], [420, -300, 46, 40, 44, 6], [80, 430, 90, 40, 52, 7], [330, 380, 52, 46, 62, 8],
    [-330, 30, 42, 60, 44, 9], [150, -400, 80, 40, 50, 10], [-80, -430, 46, 42, 38, 11], [540, 120, 70, 90, 70, 12],
    [175, -110, 16, 14, 34, 13, true], [70, 110, 12, 11, 26, 14, true], [-150, 120, 14, 12, 30, 15, true], [300, 250, 13, 12, 32, 16, true],
  ];
  for (const [x0, z0, rx0, rz0, H, seed, spire] of mesaDefs) {
    const [cx, cz] = P(x0, z0), rx = rx0 * sc, rz = rz0 * sc;
    // keep clear of the road: shrink until the footprint is at least 14 m from the barrier
    let k = 1; for (let tries = 0; tries < 12; tries++) { let ok = true; for (let a = 0; a < 24 && ok; a++) { const th = a / 24 * Math.PI * 2; const px = cx + Math.sin(th) * rx * k * 1.3, pz = cz + Math.cos(th) * rz * k * 1.3; if (trackDist(px, pz) < runMax + 14) ok = false; } if (ok) break; k *= 0.88; }
    if (k < 0.3) continue;
    const baseY = Math.min(terrain.heightAt(cx, cz), terrain.heightAt(cx + rx * k, cz), terrain.heightAt(cx - rx * k, cz), terrain.heightAt(cx, cz + rz * k), terrain.heightAt(cx, cz - rz * k)) - 1;
    rockParts.push(mesaGeo(cx, cz, rx * k, rz * k, H * (spire ? 1 : 0.85 + k * 0.15), baseY, seed * 17, { spire, M: spire ? 28 : 56 }));
    blobs.push([cx, cz, rx * k * 1.3, rz * k * 1.3]);
  }

  // =================================================================== CANYON WALLS + TUNNEL THROUGH THE MESA
  const [cA, cB] = Sx.canyon, [tA, tB] = Sx.tunnel, iA = Math.round(cA / T.ds), iT0 = Math.round(tA / T.ds), iT1 = Math.round(tB / T.ds);
  const HH = 9.5, TOP = 24;
  {
    const hn = (i, side) => { const s = i * T.ds; return 0.5 + 0.5 * Math.sin(s * 0.045 + side * 2) * 0.6 + 0.4 * Math.sin(s * 0.13 + side * 5) * 0.5; };
    for (const side of [-1, 1]) {
      const hsh = (i, j) => { const v = Math.sin(i * 12.9898 + j * 78.233 + side * 3.1) * 43758.5453; return v - Math.floor(v) - 0.5; };
      const g = ribbon(T, iA - 30, iT0 + 1, 3, (k, i) => {
        const env = smooth(iA - 30, iA + 25, i), H = (TOP - 4) * env * (0.62 + 0.5 * hn(i, side) + 0.12 * Math.sin(i * 0.31)) + 2, d0 = side * (wallD(k, side) + 2.4 + (1 - env) * 6);
        const w = Math.sin(i * 0.21 + side) * 0.8 + Math.sin(i * 0.067) * 1.4, sd = side, J = (j, a) => hsh(i, j) * a;
        const top = 8 + Math.sin(i * 0.05 + side) * 5 + J(20, 3);
        return [[d0, -2.5], [d0 + sd * (0.4 + w * 0.2 + J(1, 0.5)), H * 0.16], [d0 + sd * (1.2 + w * 0.3 + J(2, 1.0)), H * 0.33 + J(3, 1)], [d0 + sd * (0.5 + w * 0.2 + J(4, 0.8)), H * 0.42], [d0 + sd * (1.8 + w * 0.4 + J(5, 1.2)), H * 0.5 + J(6, 1)], [d0 + sd * (2.4 + w * 0.3 + J(7, 1.4)), H * 0.72], [d0 + sd * (2.0 + w * 0.3 + J(8, 1.0)), H * 0.84], [d0 + sd * (3.2 + w * 0.4 + J(9, 1.5)), H + J(10, 1.2)], [d0 + sd * top, H + 1.0 + J(11, 1.5)], [d0 + sd * (top + 12 + J(12, 6)), H * (0.85 + J(13, 0.2))], [d0 + sd * (top + 16 + J(14, 4)), H * 0.55], [d0 + sd * (top + 30), -3]];
      }, { flip: side > 0, swapUV: true });
      const ng = g.toNonIndexed(); ng.computeVertexNormals();
      rockParts.push(strataColors(ng, { base: T.Y[iA] - 2, foot: 2.5 }));
    }
    // the mesa above the tunnel (one block following the road) + the rough tunnel inside
    const dL = (k) => -(wallD(k, -1) + 0.8), dR = (k) => wallD(k, 1) + 0.8;
    const body = ribbon(T, iT0 - 1, iT1 + 1, 3, (k, i) => { const a = Math.sin(i * 0.05) * 6, b = Math.sin(i * 0.037 + 2) * 7, h = Math.sin(i * 0.08) * 2.5; return [[-48 - a, -3], [-46 - a, TOP * 0.55], [-42 - a * 0.5, TOP - 1 + h], [-20, TOP + 1.5 + h], [20, TOP + 1.2 - h], [42 + b * 0.5, TOP - 1 - h], [46 + b, TOP * 0.55], [48 + b, -3]]; }, { flip: true, swapUV: true });
    { const bg = body.toNonIndexed(); bg.computeVertexNormals(); rockParts.push(strataColors(bg, { base: T.Y[iT0] - 2 })); }
    const inner = ribbon(T, iT0, iT1, 2, (k, i) => {
      const a = dL(k), b = dR(k), j = (q) => Math.sin(i * 0.37 + q * 1.7) * 0.35 + Math.sin(i * 0.11 + q) * 0.25;
      return [[a, -0.8], [a - 0.3 + j(1), 3], [a + 0.6 + j(2), 6.2], [a * 0.62 + j(3), HH - 0.6], [j(4) * 0.5, HH + 0.2], [b * 0.62 + j(5), HH - 0.6], [b - 0.6 + j(6), 6.2], [b + 0.3 + j(7), 3], [b, -0.8]];
    }, { swapUV: true });
    const ig = inner.toNonIndexed(); ig.computeVertexNormals();
    { const p = ig.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color(); for (let q = 0; q < p.count; q++) { c.set(p.getY(q) - T.Y[iT0] > 7 ? 0xb08068 : 0xd0a080).multiplyScalar(0.85 + 0.15 * Math.sin(p.getY(q) * 1.3 + p.getX(q) * 0.2)); col[q * 3] = c.r; col[q * 3 + 1] = c.g; col[q * 3 + 2] = c.b; } ig.setAttribute("color", new THREE.BufferAttribute(col, 3)); }
    // the inside of the tunnel is lit warmly by the torches (a gentle glow baked into the material)
    const tm = new THREE.Mesh(ig, new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, normalScale: new THREE.Vector2(1.4, 1.4), roughness: 0.95, vertexColors: true, emissive: 0x5a3018, emissiveIntensity: 0.4 }));
    tm.receiveShadow = true; group.add(tm);
    // portal faces with an arched opening (entrance faces the karts, exit faces away)
    for (const [i, dir] of [[iT0, -1], [iT1, 1]]) {
      const k = T.wrapI(i), f = T.frameAt(k * T.ds, 0), a = dL(k), b = dR(k), sh = new THREE.Shape();
      sh.moveTo(-48, -3); sh.lineTo(48, -3); sh.lineTo(46, TOP * 0.6); sh.lineTo(44, TOP); sh.lineTo(20, TOP + 1.2); sh.lineTo(-20, TOP + 1.5); sh.lineTo(-44, TOP); sh.lineTo(-46, TOP * 0.6); sh.closePath();
      const hole = new THREE.Path(); hole.moveTo(a, -0.8); hole.lineTo(a - 0.3, 3); hole.lineTo(a + 0.6, 6.2); hole.lineTo(a * 0.62, HH - 0.6); hole.lineTo(0, HH + 0.2); hole.lineTo(b * 0.62, HH - 0.6); hole.lineTo(b - 0.6, 6.2); hole.lineTo(b + 0.3, 3); hole.lineTo(b, -0.8); hole.closePath();
      sh.holes.push(hole);
      const g = new THREE.ShapeGeometry(sh, 4);
      { const uv = g.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) / 12, uv.getY(q) / 12); }
      const X = new V3(f.rx, 0, f.rz).multiplyScalar(dir < 0 ? 1 : -1), Y = new V3(0, 1, 0), Z = new V3().crossVectors(X, Y);
      const m = new THREE.Matrix4().makeBasis(X, Y, Z); m.setPosition(f.x - f.tx * dir * 0.3, f.y, f.z - f.tz * dir * 0.3);
            g.applyMatrix4(m); const ng = g.toNonIndexed(); ng.computeVertexNormals();
      rockParts.push(strataColors(ng, { base: f.y - 2 }));
      // carved gateway around the entrance: two columns, a lintel with a frieze, a stepped top
      if (dir < 0) {
        const gp = [], half = (b - a) / 2 + 1.6, put = (geo, lx, ly, lz, col = 0xf0d4a8) => { geo.translate(lx, ly, lz); gp.push([boxUV(geo.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(f.x - f.tx * dir * 0.3, f.y, f.z - f.tz * dir * 0.3)), 4), col]); };
        for (const s2 of [-1, 1]) {
          put(new THREE.BoxGeometry(3.2, 1.2, 2.2), s2 * half, 0.0, 1.0);
          put(new THREE.CylinderGeometry(1.05, 1.15, 11.5, 16), s2 * half, 6.4, 1.0);
          put(new THREE.BoxGeometry(2.8, 1.0, 2.6), s2 * half, 12.6, 1.0);
        }
        put(new THREE.BoxGeometry(half * 2 + 5, 2.2, 2.0), 0, 14.2, 1.0);
        put(new THREE.BoxGeometry(half * 2 + 6, 0.6, 2.6), 0, 15.6, 1.0, 0xe8c89a);
        for (let q = -3; q <= 3; q++) put(new THREE.BoxGeometry(2.2, 1.2 + (3 - Math.abs(q)) * 0.7, 1.4), q * 3.4, 16.4 + (3 - Math.abs(q)) * 0.35, 1.0, 0xe4c294);
        masParts.push(...gp);
        // torches either side of the gateway
        for (const s2 of [-1, 1]) { const p = new V3(s2 * (half + 2.6), 4.2, 2.0).applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(f.x - f.tx * dir * 0.3, f.y, f.z - f.tz * dir * 0.3)); woodItems.push({ m: beamM([p.x, p.y - 4.4, p.z], [p.x, p.y, p.z], 0.25, 0.25) }); flameItems.push({ x: p.x, y: p.y, z: p.z, sx: 1.5, sy: 2.4 }); glowItems.push({ x: p.x, y: p.y + 1, z: p.z, s: 5 }); }
      }
    }
    // lanterns along the tunnel walls
    for (let i = iT0 + 8; i < iT1 - 4; i += 12) for (const side of [-1, 1]) {
      const k = T.wrapI(i), d = side > 0 ? dR(k) - 0.4 : dL(k) + 0.4, f = T.frameAt(k * T.ds, d);
      flameItems.push({ x: f.x, y: f.y + 4.6, z: f.z, sx: 1.0, sy: 1.6 }); glowItems.push({ x: f.x, y: f.y + 5.2, z: f.z, s: 2.6 });
      woodItems.push({ m: beamM([f.x, f.y + 3.2, f.z], [f.x, f.y + 4.6, f.z], 0.22, 0.22) });
    }
    { const fm = T.frameAt(((iT0 + iT1) / 2) * T.ds, 0); rockParts.push(mesaGeo(fm.x, fm.z, 30, 38, 9, fm.y + TOP - 6, 99, { M: 40 })); }
    for (let i = iA - 30; i <= iT1; i += 6) { const f = T.frameAt(T.wrapI(i) * T.ds, 0); avoid.push([f.x, f.z, T.HW[T.wrapI(i)] + 40]); }
  }
  if (masParts.length) { const gm = new THREE.Mesh(mergeColored(masParts, { seed: 21 }), mats.mas); gm.castShadow = hiQ; gm.receiveShadow = true; group.add(gm); }
  const rockMesh = new THREE.Mesh(mergeColored(rockParts.map((g) => [g, 0xffffff])), mats.rock); rockMesh.castShadow = hiQ; rockMesh.receiveShadow = true; group.add(rockMesh);

  // =================================================================== BARRIERS
  // low sandstone walls in town, the canyon and the ruins; wooden posts with rope out in the dunes
  const wallParts = [], postItems = [], ropeItems = [], chevL = [], chevR = [];
  const wallType = (s) => inTunnel(s) ? 0 : (inTown(s) || inCanyon(s) || inRuins(s)) ? 1 : 2;
  for (const side of [-1, 1]) {
    // walls: find continuous runs of wall type 1
    let run0 = -1;
    for (let i = 0; i <= T.N; i++) {
      const on = i < T.N && wallType(i * T.ds) === 1 && Math.abs(i * T.ds) > 3 && Math.abs(i * T.ds - L) > 3;
      if (on && run0 < 0) run0 = i;
      if (!on && run0 >= 0) {
        const g = ribbon(T, run0, i - 1, 1, (k) => { const w0 = side * (wallD(k, side) + 0.05), w1 = side * (wallD(k, side) + 0.85), sd = side; return [[w0, -1.2], [w0, 0.62], [w0, 0.62], [w0 - sd * 0.08, 0.7], [w0 - sd * 0.08, 0.7], [w0 - sd * 0.08, 0.95], [w0 - sd * 0.08, 0.95], [w1 + sd * 0.08, 0.95], [w1 + sd * 0.08, 0.95], [w1 + sd * 0.08, 0.7], [w1 + sd * 0.08, 0.7], [w1, 0.62], [w1, 0.62], [w1, -1.2]]; }, { flip: side > 0, uAcross: false, tile: 4 });
        const ng = g.toNonIndexed(); ng.computeVertexNormals();
        const cc = new Float32Array(ng.attributes.position.count * 3), c = new THREE.Color(); for (let q = 0; q < ng.attributes.position.count; q++) { c.set(ng.attributes.normal.getY(q) > 0.7 ? 0xf2d8b0 : 0xe2b888); cc[q * 3] = c.r; cc[q * 3 + 1] = c.g; cc[q * 3 + 2] = c.b; } ng.setAttribute("color", new THREE.BufferAttribute(cc, 3));
        wallParts.push(ng); run0 = -1;
      }
    }
    // posts + rope (out in the dunes)
    let prev = null;
    for (let s = 0; s <= L; s += 4) {
      if (wallType(s) !== 2) { prev = null; continue; }
      const i = iOf(s), d = side * (wallD(i, side) + 0.35), f = T.frameAt(s, d), ground = Math.min(terrain.heightAt(f.x, f.z), f.y) - 0.4;
      postItems.push({ m: beamM([f.x, ground, f.z], [f.x, f.y + 1.15, f.z], 0.24, 0.24) });
      const cur = [f.x, f.y, f.z];
      if (prev) for (const h of [0.55, 1.0]) { const mid = [(prev[0] + cur[0]) / 2, (prev[1] + cur[1]) / 2 + h - 0.12, (prev[2] + cur[2]) / 2]; ropeItems.push({ m: beamM([prev[0], prev[1] + h, prev[2]], mid, 0.06, 0.06) }, { m: beamM(mid, [cur[0], cur[1] + h, cur[2]], 0.06, 0.06) }); }
      prev = cur;
    }
    // arrow boards on the outside of corners (dunes + canyon)
    for (let s = 0; s < L; s += 9) {
      const i = iOf(s), k = T.K[i]; if (Math.abs(k) < 0.011 || Math.sign(k) !== side || inTown(s) || inTunnel(s)) continue;
      const f = T.frameAt(s, side * (wallD(i, side) + 1.0));
      const N = new V3(-side * f.rx - f.tx * 0.45, 0, -side * f.rz - f.tz * 0.45).normalize(), Y = new V3(0, 1, 0), X = new V3().crossVectors(Y, N);
      const m = new THREE.Matrix4().makeBasis(X.multiplyScalar(1.9), Y.multiplyScalar(0.95), N); m.setPosition(f.x, f.y + 1.6, f.z);
      (side > 0 ? chevR : chevL).push({ m });
      woodItems.push({ m: beamM([f.x - N.x * 0.1, f.y - 0.3, f.z - N.z * 0.1], [f.x - N.x * 0.1, f.y + 2.1, f.z - N.z * 0.1], 0.14, 0.14) });
    }
  }
  { const wm = new THREE.Mesh(mergeColored(wallParts.map((g) => [g, 0xffffff])), mats.mas); wm.castShadow = hiQ; wm.receiveShadow = true; group.add(wm); }
  scatter(group, boxGeo, mats.wood, postItems, { shadow: hiQ });
  scatter(group, logGeo, mats.rope, ropeItems, {});
  { const chevGeo = new THREE.PlaneGeometry(1, 1); for (const [list, flip] of [[chevL, false], [chevR, true]]) { const t = chevronTextures(flip); scatter(group, chevGeo, new THREE.MeshStandardMaterial({ map: t.map, emissive: 0xff8a30, emissiveMap: t.emissive, emissiveIntensity: 0.9, roughness: 0.7, side: THREE.DoubleSide }), list, {}); } }

  // =================================================================== THE GREAT SUN ARCH
  {
    const f = T.frameAt(Sx.arch, 0), i = iOf(Sx.arch), inner = Math.max(wallD(i, -1), wallD(i, 1)) + 1.0, pw = 7.5, dep = 8, Ht = 27, oh = 17;
    const g = new THREE.Group(); g.position.set(f.x, f.y - 0.5, f.z); g.rotation.y = f.yaw; group.add(g);
    // the arch body: a wall with a round-topped opening, cut out with a shape and pushed out to its depth
    const sh = new THREE.Shape(), W2 = inner + pw;
    const cyA = oh - inner * 0.55;
    sh.moveTo(-W2, 0); sh.lineTo(-inner, 0); sh.lineTo(-inner, cyA); sh.absellipse(0, cyA, inner, inner * 0.55, Math.PI, 0, true); sh.lineTo(inner, 0); sh.lineTo(W2, 0); sh.lineTo(W2, Ht); sh.lineTo(-W2, Ht); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: dep, bevelEnabled: false, curveSegments: 28 }); eg.translate(0, 0, -dep / 2);
    const ng = eg.toNonIndexed(); { const uv = ng.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) / 4, uv.getY(q) / 4); }
    const parts = [[ng, 0xf4d6a6]], ar = rng(99);
    const blk = (w, h, d, x, y, z, col = 0xf0cc98) => parts.push([boxUV(at(new THREE.BoxGeometry(w, h, d), x, y, z), 4), col]);
    blk(W2 * 2 + 1.6, 1.4, dep + 1.4, 0, Ht + 0.7, 0, 0xe8c08c); // cornice
    blk(W2 * 2 + 0.6, 0.8, dep + 0.6, 0, Ht - 0.4, 0, 0xe2b480);
    for (let q = -6; q <= 6; q++) blk(2.4, 1.6, dep - 1, q * 3.9, Ht + 2.2, 0, 0xecc898); // stepped crenellations
    blk(13, 4.5, dep - 1, 0, Ht + 3.6, 0, 0xf0d0a0);
    for (const s of [-1, 1]) {
      blk(pw + 2, 1.6, dep + 2, s * (inner + pw / 2), 0.8, 0, 0xdcae7a); // plinth
      for (const z of [-1, 1]) { // engaged columns on the pier faces
        parts.push([at(new THREE.CylinderGeometry(0.9, 1.0, oh - 2.5, 16), s * (inner + pw / 2), (oh - 2.5) / 2 + 1.6, z * (dep / 2 + 0.55)), 0xf2d2a2]);
        blk(2.6, 1.0, 1.6, s * (inner + pw / 2), oh - 0.4, z * (dep / 2 + 0.5), 0xe8c494);
      }
      blk(1.0, 0.7, dep + 0.5, s * (inner + 0.2), oh - inner * 0.55, 0, 0xe2b888); // impost blocks where the curve starts
      // obelisk beside each pier
      const ox = s * (W2 + 6.5);
      blk(3.2, 1.4, 3.2, ox, 0.7, -dep / 2 - 3, 0xdcae7a);
      parts.push([at(new THREE.CylinderGeometry(0.75, 1.25, 15, 4, 1), ox, 8.9, -dep / 2 - 3, 0, Math.PI / 4, 0), 0xeccb9a]);
      parts.push([at(new THREE.ConeGeometry(0.78, 1.8, 4), ox, 17.3, -dep / 2 - 3, 0, Math.PI / 4, 0), 0xd8a868]);
      // fallen blocks
      for (let q = 0; q < 3; q++) blk(1.4 + ar() * 1.4, 0.9 + ar() * 0.6, 1.2 + ar(), s * (W2 + 2 + ar() * 5), 0.4, 6 + ar() * 6, 0xe0b888);
    }
    const am = new THREE.Mesh(mergeColored(parts, { seed: 5 }), mats.mas); am.castShadow = true; am.receiveShadow = true; g.add(am);
    // the carved sun relief, front and back, above the opening
    const rl = reliefTextures(), rm = new THREE.MeshStandardMaterial({ map: rl.map, normalMap: rl.normalMap, normalScale: new THREE.Vector2(1.6, 1.6), roughness: 0.9, color: 0xf6dcb0 });
    for (const zz of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(22, 8.5), rm); p.position.set(0, oh + (Ht - oh) / 2 + 0.6, zz * (dep / 2 + 0.03)); if (zz < 0) p.rotation.y = Math.PI; g.add(p); }
    // hanging lanterns under the opening edge
    g.updateMatrixWorld(true);
    for (const s of [-1, 1]) for (const z of [-1, 1]) { const p = new V3(s * (inner + pw / 2), 19.5, z * (dep / 2 + 0.6)).applyMatrix4(g.matrixWorld); flameItems.push({ x: p.x, y: p.y, z: p.z, sx: 1.8, sy: 2.8 }); glowItems.push({ x: p.x, y: p.y + 1.2, z: p.z, s: 6 }); }
  }

  // =================================================================== START GATE (two sandstone towers, carved beam, sign, lights)
  const gantry = (() => {
    const f = T.frameAt(0, 0), half = T.HW[0] + runMax + 3.2;
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
    const parts = [], blk = (w, h, d, x, y, z, col = 0xf0cc98) => parts.push([boxUV(at(new THREE.BoxGeometry(w, h, d), x, y, z), 4), col]);
    for (const s of [-1, 1]) {
      const x = s * half;
      blk(6, 1.2, 6, x, 0.2, 0, 0xd8a870); blk(5, 12, 5, x, 6.6, 0); blk(5.6, 0.8, 5.6, x, 12.9, 0, 0xe8c08a);
      blk(4.2, 3, 4.2, x, 14.8, 0, 0xf2d2a2); blk(4.8, 0.6, 4.8, x, 16.5, 0, 0xe2b480);
      for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) blk(1.1, 1.2, 1.1, x + cx * 1.85, 17.4, cz * 1.85, 0xecc898);
      blk(0.12, 1.6, 0.8, x + -s * 2.53, 9.5, -1.2, 0x2a1a10); blk(0.12, 1.6, 0.8, x + -s * 2.53, 9.5, 1.2, 0x2a1a10); // little windows
      // fire bowl on top
      parts.push([at(new THREE.CylinderGeometry(1.2, 0.6, 0.9, 12), x, 17.5, 0), 0x8a6a48]);
      const wp = new V3(x, 18.0, 0).applyAxisAngle(new V3(0, 1, 0), f.yaw);
      flameItems.push({ x: f.x + wp.x, y: f.y + wp.y, z: f.z + wp.z, sx: 2.6, sy: 3.6 }, { x: f.x + wp.x + 0.3, y: f.y + wp.y, z: f.z + wp.z, sx: 1.7, sy: 2.6 });
      glowItems.push({ x: f.x + wp.x, y: f.y + wp.y + 1.4, z: f.z + wp.z, s: 8 });
    }
    blk(half * 2 + 2, 1.6, 2.2, 0, 11.6, 0, 0xe8c08a); // stone lintel
    const gm = new THREE.Mesh(mergeColored(parts, { seed: 3 }), mats.mas); gm.castShadow = true; gm.receiveShadow = true; g.add(gm);
    // painted sign on the lintel, both faces
    const signT = texOf(woodSign([{ t: "LOST OASIS", size: 150, color: "#ffd23a" }], 1024, 256, { light: false }), { clamp: true });
    const sm = new THREE.MeshStandardMaterial({ map: signT, roughness: 0.8, emissive: 0xffffff, emissiveMap: signT, emissiveIntensity: 0.18 });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(18, 3.4, 0.4), [mats.wood, mats.wood, mats.wood, mats.wood, sm, sm]); sign.position.set(0, 8.8, 0); sign.castShadow = true; g.add(sign);
    for (const s of [-1, 1]) { const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.3, 5), mats.rope); rope.position.set(s * 7.5, 10.9, 0); g.add(rope); }
    // five start lights under the sign
    const housing = new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: 0.7 }), lamps = [];
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.6, box = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.05, 0.5), housing); box.position.set(x, 6.0, -0.1); g.add(box);
      const col = [];
      for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 6.45 - j * 0.9, -0.37); l.rotation.y = Math.PI; g.add(l); col.push(l); }
      lamps.push(col);
    }
    return { set(n, go) { lamps.forEach((col, i) => col.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); })); } };
  })();

  // =================================================================== THE TOWN (mud-brick houses, awnings, market stalls)
  const houseVariants = (() => {
    const out = [], dark = 0x2a1a12, beam = 0x6a4a30, trim = [0x2a7a9a, 0x3a6a4a, 0x9a3a2a, 0x2a4a8a];
    const mk = (fn) => { const parts = []; const blk = (w, h, d, x, y, z, col = 0xffffff) => parts.push([boxUV(lumpy(new THREE.BoxGeometry(w, h, d, 2, 2, 2), 0.06, rng(w * 13 + h)).translate(x, y, z), 4), col]); fn(blk, parts); return mergeColored(parts, { vary: false }); };
    const windows = (blk, w, d, y, n, col) => { for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * (w / n); blk(0.9, 1.1, 0.14, x, y, d / 2 + 0.04, dark); blk(1.2, 0.14, 0.24, x, y - 0.62, d / 2 + 0.06, 0xf4e8d4); if (col) { blk(0.28, 1.15, 0.1, x - 0.62, y, d / 2 + 0.06, col); blk(0.28, 1.15, 0.1, x + 0.62, y, d / 2 + 0.06, col); } } };
    const vigas = (blk, w, d, y) => { for (let x = -w / 2 + 0.6; x < w / 2; x += 1.1) blk(0.22, 0.22, 0.7, x, y, d / 2 + 0.3, beam); };
    const parapet = (blk, w, d, y) => { blk(w + 0.2, 0.6, 0.35, 0, y, d / 2 - 0.1); blk(w + 0.2, 0.6, 0.35, 0, y, -d / 2 + 0.1); blk(0.35, 0.6, d, -w / 2 + 0.05, y, 0); blk(0.35, 0.6, d, w / 2 - 0.05, y, 0); };
    out.push(mk((blk) => { blk(7, 4.2, 6, 0, 2.0, 0); parapet(blk, 7, 6, 4.3); blk(1.3, 2.3, 0.2, -1.6, 1.1, 3.02, 0x7a4a2a); windows(blk, 7, 6, 2.4, 1, trim[0]); vigas(blk, 7, 6, 3.6); }));
    out.push(mk((blk) => { blk(8, 4, 7, 0, 1.9, 0); blk(5, 3.2, 4.6, -1.2, 5.4, -0.9); parapet(blk, 5, 4.6, 7.1); blk(1.4, 2.4, 0.2, 1.8, 1.2, 3.52, 0x2a5a7a); windows(blk, 8, 7, 2.6, 2, null); vigas(blk, 8, 7, 3.6); for (let q = 0; q < 6; q++) blk(1.2, 0.5, 0.6, 3.4, 0.25 + q * 0.65, 3.0 - q * 0.6); blk(1.0, 1.0, 0.14, -1.2, 5.6, 1.42, dark); }));
    out.push(mk((blk) => { blk(5, 9, 5, 0, 4.4, 0); for (const [x, z] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9], [0, 1.9], [0, -1.9], [1.9, 0], [-1.9, 0]]) blk(0.9, 0.8, 0.9, x, 9.2, z); blk(1.2, 2.2, 0.2, 0, 1.1, 2.52, 0x6a3a1e); for (const y of [4.2, 6.8]) blk(0.7, 0.9, 0.14, 0, y, 2.53, dark); for (let x = -2.1; x < 2.4; x += 0.85) blk(0.2, 0.2, 0.6, x, 8.4, 2.7, beam); }));
    out.push(mk((blk, parts) => { blk(6.5, 3.8, 6.5, 0, 1.8, 0); parts.push([boxUV(at(new THREE.CylinderGeometry(2.6, 2.7, 0.8, 20), 0, 4.1, 0), 4), 0xffffff], [boxUV(at(new THREE.SphereGeometry(2.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0, 4.5, 0), 4), 0xfff4e8]); blk(1.4, 2.4, 0.2, 0, 1.2, 3.27, 0x2a6a8a); windows(blk, 6.5, 6.5, 2.4, 2, trim[1]); }));
    out.push(mk((blk) => { blk(11, 3.6, 5, 0, 1.7, 0); parapet(blk, 11, 5, 3.7); for (const x of [-3.5, 0, 3.5]) blk(1.3, 2.3, 0.2, x, 1.1, 2.52, x ? 0x7a4a2a : 0x9a3a2a); windows(blk, 11, 5, 2.4, 3, null); vigas(blk, 11, 5, 3.1); }));
    return out;
  })();
  const houseLists = houseVariants.map(() => []), awnings = [], stalls = [], townPalms = [], crates = [], pots = [], rugs = [], lanterns = [];
  const plasterTones = [0xffffff, 0xfff0dc, 0xf6dcc0, 0xffe8d0, 0xf0d2b0, 0xffd8c0, 0xe8c8a8];
  const awnM = (hm, w, y, z, out = 2.2, drop = 0.7) => { const X = new V3(w, 0, 0), Y = new V3(0, drop, -out), Z = new V3().crossVectors(X, Y).normalize(); const m = new THREE.Matrix4().makeBasis(X, Y, Z); m.setPosition(0, y, z); return new THREE.Matrix4().multiplyMatrices(hm, m); };
  {
    // rows of houses along both sides of the market street (left = the town side, right = only away from the oasis)
    for (const side of [-1, 1]) for (const [dMin, dMax, gap] of [[4, 9, 11], [16, 24, 13], [29, 42, 15]]) {
      for (let s = Sx.town[0] - 30; s < Sx.town[1] + L + 30; s += gap * (0.8 + r() * 0.5)) {
        const ss = T.wrapS(s), i = iOf(ss); if (!inR(ss, Sx.town[0] - 40, Sx.town[1] + 30, L)) continue;
        const d = side * (wallD(i, side) + dMin + r() * (dMax - dMin)), f = T.frameAt(ss, d);
        if (blocked(f.x, f.z, 6) || inLake(f.x, f.z, 2.8) || trackDist(f.x, f.z) < runMax + 3.5) continue;
        const v = Math.floor(r() * houseVariants.length), yaw = Math.atan2(-side * f.rx, -side * f.rz) + (r() - 0.5) * 0.15 * (dMin > 10 ? 3 : 1), sca = 0.9 + r() * 0.3;
        const y = terrain.heightAt(f.x, f.z) - 0.3, hm = matOf({ x: f.x, y, z: f.z, ry: yaw, s: sca }, new THREE.Matrix4());
        houseLists[v].push({ m: hm, c: plasterTones[Math.floor(r() * plasterTones.length)] });
        avoid.push([f.x, f.z, 6.5 * sca]);
        const W = [7, 8, 5, 6.5, 11][v], D = [6, 7, 5, 6.5, 5][v];
        if (dMin < 20 && v !== 2 && r() < 0.8) awnings.push({ m: awnM(hm, W * 0.7, 3.3, D / 2), v: Math.floor(r() * 4) });
        if (dMin < 10 && r() < 0.5) lanterns.push(new V3(W * 0.42, 3.0, D / 2 + 0.5).applyMatrix4(hm));
      }
    }
    // market stalls right behind the wall on the town side (+ a few on the right before the oasis)
    for (let s = -190; s < Sx.arch - 30; s += 11 + r() * 4) {
      const side = s > -60 && s < 90 ? -1 : (r() < 0.5 ? -1 : 1), i = iOf(s), d = side * (wallD(i, side) + 3.2), f = T.frameAt(s, d);
      if (blocked(f.x, f.z, 2.5)) continue;
      const yaw = Math.atan2(-side * f.rx, -side * f.rz), y = terrain.heightAt(f.x, f.z) - 0.1, hm = matOf({ x: f.x, y, z: f.z, ry: yaw }, new THREE.Matrix4());
      stalls.push({ m: hm });
      awnings.push({ m: awnM(hm, 4.2, 2.75, -1.3, 2.9, 0.55), v: Math.floor(r() * 4) });
      // goods on the counter: crates, jars, a rug hanging at the back
      for (let k = 0; k < 3; k++) crates.push({ m: new THREE.Matrix4().multiplyMatrices(hm, matOf({ x: -1.3 + k * 1.3, y: 1.25, z: 0.3, ry: (r() - 0.5) * 0.3, sx: 1.0, sy: 0.45, sz: 0.7 }, new THREE.Matrix4())), c: [0xff8a2a, 0xffd23a, 0x8ac83a, 0xd83a2a, 0xa86a3a][Math.floor(r() * 5)] });
      for (let k = 0; k < 2; k++) pots.push({ m: new THREE.Matrix4().multiplyMatrices(hm, matOf({ x: (r() - 0.5) * 3.6, y: 0, z: 1.6 + r() * 0.6, s: 0.7 + r() * 0.5 }, new THREE.Matrix4())) });
      rugs.push({ m: new THREE.Matrix4().multiplyMatrices(hm, matOf({ x: 0, y: 2.55, z: -1.2, sx: 2.4, sy: 1.7 }, new THREE.Matrix4())), v: 4 + Math.floor(r() * 4) });
      lanterns.push(new V3(1.9, 2.4, 1.2).applyMatrix4(hm));
      avoid.push([f.x, f.z, 3.2]);
    }
    // palms along the street and between the houses
    for (const it of band(Math.round(70 * Math.max(0.5, dens)), 1.2, 30, { range: [Sx.town[0] - 30, Sx.town[1] + 20], pow: 1.6 })) townPalms.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.8 + r() * 0.4 });
  }
  houseVariants.forEach((geo, v) => scatter(group, geo, mats.plaster, houseLists[v], { shadow: hiQ }));
  // stall frame: four posts, a counter, a back board
  const stallGeo = mergeColored([
    ...[[-2, -1.4], [2, -1.4], [-2, 1.2], [2, 1.2]].map(([x, z]) => [at(new THREE.BoxGeometry(0.16, z < 0 ? 2.9 : 2.4, 0.16), x, z < 0 ? 1.45 : 1.2, z), 0x8a6040]),
    [at(new THREE.BoxGeometry(4.2, 0.12, 1.6), 0, 1.0, 0.4), 0xa87a50], [at(new THREE.BoxGeometry(4.2, 0.9, 0.1), 0, 0.5, 1.15), 0x8a6040], [at(new THREE.BoxGeometry(4.2, 2.0, 0.08), 0, 1.5, -1.3), 0x7a5434],
  ], { vary: false });
  scatter(group, stallGeo, mats.woodV, stalls, { shadow: hiQ });
  // fruit / spice crates: a wooden crate with a heap of colour on top
  { scatter(group, at(new THREE.BoxGeometry(1, 0.6, 1), 0, 0.3, 0), mats.wood, crates.map((c) => ({ m: c.m })), {}); scatter(group, lumpy(at(new THREE.SphereGeometry(0.48, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.55, 0, 0, 0, 0, [1, 0.7, 1]), 0.08, rng(3)), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 }), crates, {}); }
  // clay jars (one shape, many copies)
  { const jar = new THREE.LatheGeometry([[0, 0], [0.32, 0.05], [0.46, 0.4], [0.42, 0.75], [0.2, 0.95], [0.2, 1.08], [0.27, 1.12]].map(([a, b]) => new THREE.Vector2(a, b)), 14); scatter(group, jar, new THREE.MeshStandardMaterial({ color: 0xc0704a, roughness: 0.8 }), pots, { shadow: hiQ }); }
  // awnings + rugs: one cloth picture with 8 patterns; each copy picks its pattern (attribute "variant")
  {
    const clothMat = new THREE.MeshStandardMaterial({ map: clothTexture(), roughness: 0.9, side: THREE.DoubleSide });
    clothMat.onBeforeCompile = (sh) => {
      sh.uniforms.time = TIME;
      sh.vertexShader = "uniform float time; attribute float variant;\n" + sh.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>
        vMapUv = vec2((uv.x + mod(variant, 4.0)) * 0.25, (uv.y + (variant < 3.5 ? 1.0 : 0.0)) * 0.5);
`).replace("#include <begin_vertex>", `#include <begin_vertex>
        transformed.z += sin(time * 3.2 + position.x * 2.0 + instanceMatrix[3].x * 0.3) * 0.06 * (-position.y);
`);
    };
    clothMat.customProgramCacheKey = () => "oasisCloth";
    const cloth = [...awnings, ...rugs];
    const pg = new THREE.PlaneGeometry(1, 1, 4, 3); pg.translate(0, -0.5, 0); // top edge at y = 0 (fixed), hangs down
    const im = new THREE.InstancedMesh(pg, clothMat, cloth.length), va = new Float32Array(cloth.length);
    cloth.forEach((c, i) => { im.setMatrixAt(i, c.m); va[i] = c.v; });
    pg.setAttribute("variant", new THREE.InstancedBufferAttribute(va, 1)); im.castShadow = hiQ; im.receiveShadow = true; group.add(im);
  }
  // shop signs (4 on one picture): placed above stalls near the start
  {
    const tex = shopSigns(), parts = [], picks = stalls.filter((_, i) => i % 3 === 1).slice(0, 4);
    picks.forEach((st, k) => { const p = new THREE.PlaneGeometry(3.4, 1.7); const uv = p.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setXY(q, ((k % 2) + uv.getX(q)) * 0.5, uv.getY(q) * 0.5 + (k < 2 ? 0.5 : 0)); p.translate(0, 3.55, 1.2); p.applyMatrix4(st.m); parts.push(p); });
    if (parts.length) group.add(new THREE.Mesh(mergeGeos(parts), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.12 })));
  }
  for (const p of lanterns) glowItems.push({ x: p.x, y: p.y, z: p.z, s: 1.6, warm: true });

  // =================================================================== THE OASIS POOL
  const palmLists = [[], []], grassItems = [], reedItems = [], shrubItems = [], bloomItems = [], dryItems = [], agaveItems = [], rockItems = [];
  if (LK) {
    const [lx, lz, lrx, lrz, lv] = LK;
    const wg = new THREE.CircleGeometry(1, 64); wg.rotateX(-Math.PI / 2); wg.scale(lrx * 1.06, 1, lrz * 1.06); wg.translate(lx, lv + 0.05, lz);
    const wm = new THREE.Mesh(wg, waterMat([lx, lz], [lrx, lrz])); wm.renderOrder = 2; group.add(wm);
    // lily pads
    const pads = []; for (let k = 0; k < 40; k++) { const a = r() * 6.28, e = 0.55 + r() * 0.4, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e; pads.push({ x, y: lv + 0.09, z, ry: r() * 6.28, s: 0.35 + r() * 0.4, c: r() < 0.08 ? 0xf0a0c0 : 0x3a6a22 }); }
    scatter(group, at(new THREE.CircleGeometry(1, 10, 0.3, Math.PI * 2 - 0.5), 0, 0, 0, -Math.PI / 2, 0, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), pads, {});
    // palms all around (a dense ring), grass, reeds at the water's edge, flowering bushes
    for (let k = 0; k < Math.round(90 * Math.max(0.5, dens)); k++) {
      const a = r() * 6.28, e = 1.12 + Math.pow(r(), 1.5) * 0.9, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e;
      if (trackDist(x, z) < runMax + 2.5) continue;
      palmLists[r() < 0.5 ? 0 : 1].push({ x, y: terrain.heightAt(x, z) - 0.2, z, ry: r() * 6.28, s: 0.85 + r() * 0.45, near: true });
    }
    for (let k = 0; k < Math.round(500 * dens); k++) { const a = r() * 6.28, e = 1.04 + r() * 0.8, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e; if (trackDist(x, z) < runMax + 0.5) continue; grassItems.push({ x, y: terrain.heightAt(x, z) - 0.05, z, ry: r() * 6.28, s: 0.7 + r() * 0.7, c: 0xffffff }); }
    for (let k = 0; k < Math.round(260 * dens); k++) { const a = r() * 6.28, e = 0.93 + r() * 0.14, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e; reedItems.push({ x, y: Math.max(terrain.heightAt(x, z), lv - 0.4), z, ry: r() * 6.28, s: 0.8 + r() * 0.6 }); }
    for (let k = 0; k < Math.round(70 * dens); k++) { const a = r() * 6.28, e = 1.2 + r() * 0.6, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e; if (trackDist(x, z) < runMax + 1) continue; bloomItems.push({ x, y: terrain.heightAt(x, z) - 0.1, z, ry: r() * 6.28, s: 1.2 + r() * 0.8 }); }
    for (let k = 0; k < 40; k++) { const a = r() * 6.28, e = 0.98 + r() * 0.12, x = lx + Math.cos(a) * lrx * e, z = lz + Math.sin(a) * lrz * e; rockItems.push({ x, y: lv - 0.2, z, ry: r() * 6.28, rx: r(), s: 0.5 + r() * 1.0, sy: 0.5 + r() * 0.4, c: 0xd8b088 }); }
    // a little wooden jetty into the pool
    { const a = 0.4, x0 = lx + Math.cos(a) * lrx * 1.05, z0 = lz + Math.sin(a) * lrz * 1.05, x1 = lx + Math.cos(a) * lrx * 0.72, z1 = lz + Math.sin(a) * lrz * 0.72; const nx = -(z1 - z0), nz = x1 - x0, nl = Math.hypot(nx, nz); for (let q = 0; q <= 14; q++) { const t = q / 14, x = lerp(x0, x1, t), z = lerp(z0, z1, t); woodItems.push({ m: beamM([x - nx / nl * 1.4, lv + 0.6, z - nz / nl * 1.4], [x + nx / nl * 1.4, lv + 0.6, z + nz / nl * 1.4], 0.55, 0.12) }); if (q % 4 === 0) for (const e of [-1.3, 1.3]) woodItems.push({ m: beamM([x + nx / nl * e, lv - 1.5, z + nz / nl * e], [x + nx / nl * e, lv + 0.9, z + nz / nl * e], 0.2, 0.2) }); } }
    avoid.push([lx, lz, 0]);
  }

  // =================================================================== THE OLD COLONNADE (ruins on the way home)
  {
    const parts = [], cr = rng(77), [ra, rb] = Sx.ruins;
    for (const side of [-1, 1]) for (const [dd, rowN] of [[8, 0]]) {
      let prevTop = null;
      for (let s = ra + 14 + (side > 0 ? 3 : 0); s < rb - 10; s += 6.5) {
        const i = iOf(s), f = T.frameAt(s, side * (wallD(i, side) + dd)), y = terrain.heightAt(f.x, f.z) - 0.2;
        if (blocked(f.x, f.z, 1)) { prevTop = null; continue; }
        const broken = cr() < 0.35, Hc = broken ? 1.5 + cr() * 4 : 8.2;
        parts.push([at(new THREE.BoxGeometry(1.8, 0.6, 1.8), f.x, y + 0.3, f.z, 0, f.yaw, 0), 0xe0b888]);
        parts.push([at(new THREE.CylinderGeometry(0.62, 0.7, Hc, 14), f.x, y + 0.6 + Hc / 2, f.z, broken ? (cr() - 0.5) * 0.1 : 0, 0, broken ? (cr() - 0.5) * 0.1 : 0), 0xf0d0a0]);
        if (!broken) {
          parts.push([at(new THREE.CylinderGeometry(0.95, 0.65, 0.6, 14), f.x, y + 0.6 + Hc + 0.3, f.z), 0xe8c494], [at(new THREE.BoxGeometry(2.0, 0.5, 2.0), f.x, y + 0.6 + Hc + 0.85, f.z, 0, f.yaw, 0), 0xe4c08e]);
          const top = [f.x, y + 0.6 + Hc + 1.1, f.z];
          if (prevTop && cr() < 0.75) { const a = prevTop, b = top, m = beamM([a[0], a[1] + 0.5, a[2]], [b[0], b[1] + 0.5, b[2]], 1.6, 1.0); const g2 = boxGeo.clone(); g2.applyMatrix4(m); parts.push([g2, 0xecc898]); }
          prevTop = top;
        } else {
          prevTop = null;
          // fallen drums lying nearby
          const a = cr() * 6.28; for (let q = 0; q < 2; q++) parts.push([at(new THREE.CylinderGeometry(0.62, 0.62, 1.4, 12), f.x + Math.cos(a) * (2 + q * 1.6), y + 0.45, f.z + Math.sin(a) * (2 + q * 1.6), Math.PI / 2, a + cr() * 0.4, 0), 0xe8c494]);
        }
        avoid.push([f.x, f.z, 2.4]);
      }
      // the stone platform (stylobate) under each row
      const g = ribbon(T, Math.round((ra + 6) / T.ds), Math.round((rb - 6) / T.ds), 2, (k) => { const d0 = side * (wallD(k, side) + dd - 1.6), d1 = side * (wallD(k, side) + dd + 1.6); return [[d0, -1.2], [d0, -0.15], [d1, -0.15], [d1, -1.2]]; }, { flip: side > 0, noBank: true });
      parts.push([g.toNonIndexed(), 0xdcae7a]);
    }
    const cm = new THREE.Mesh(mergeColored(parts.map(([g, c]) => [g.attributes.uv ? g : g, c]), { seed: 9 }), mats.mas); cm.castShadow = hiQ; cm.receiveShadow = true; group.add(cm);
  }

  // =================================================================== SAND DUNES
  {
    const shapes = [duneGeo(1), duneGeo(2), duneGeo(3)], lists = [[], [], []];
    const tryDune = (x, z, sx, sz, h, yaw, minGap) => {
      // the whole footprint must stay clear of the road, the town, the oasis and the mesas
      const c = Math.cos(yaw), s = Math.sin(yaw);
      for (let a = 0; a < 12; a++) { const lx = Math.cos(a / 12 * 6.28) * sx, lz = Math.sin(a / 12 * 6.28) * sz * (a > 6 ? 0.5 : 1); const px = x + lx * c + lz * s, pz = z - lx * s + lz * c; if (trackDist(px, pz) < runMax + minGap || inLake(px, pz, 2.2) || blocked(px, pz, 0)) return false; }
      let y = Infinity; for (const [ox, oz] of [[0, 0], [sx * 0.7, 0], [-sx * 0.7, 0], [0, sz * 0.7], [0, -sz * 0.7]]) y = Math.min(y, terrain.heightAt(x + ox * c + oz * s, z - ox * s + oz * c));
      lists[Math.floor(r() * 3)].push({ x, y: y - 0.3, z, ry: yaw, sx, sy: h, sz }); return true;
    };
    // the dune the jump crosses: two halves either side of the road, crest running across the road
    const banks = [];
    {
      const sc0 = (Sx.jump[0] + Sx.jump[1]) / 2, i0 = Math.round((sc0 - 70) / T.ds), i1 = Math.round((sc0 + 60) / T.ds);
      const ridge = (s) => { const u = s - sc0; return 7.5 * (u < 0 ? Math.exp(-((u / 30) ** 2)) : Math.exp(-((u / 13) ** 2))); };
      for (const side of [-1, 1]) {
        const g = ribbon(T, i0, i1, 1, (k, i) => { const w = wallD(k, side) + 0.6, h = ridge(i * T.ds), out = []; for (let q = 0; q <= 14; q++) { const t = q / 14, d = w + t * 75, pr = Math.sin(Math.min(1, t * 4.5) * Math.PI / 2) * (1 - smooth(0.25, 1, t)); out.push([side * d, -0.7 + h * pr - (1 - pr) * 0.4 * (q ? 1 : 0) - t * 1.5]); } return out; }, { flip: side > 0, noBank: true });
        banks.push(g);
        for (let s2 = sc0 - 60; s2 < sc0 + 50; s2 += 4) { const f = T.frameAt(s2, side * (wallD(iOf(s2), side) + 30)); avoid.push([f.x, f.z, 26]); }
      }
    }
    const wind = 0.9; // dunes all face roughly the same way (the wind)
    const near = Math.round(70 * Math.max(0.5, dens)), far = Math.round(160 * Math.max(0.5, dens));
    let n = 0, tries = 0;
    while (n < near && tries++ < 4000) { const s = r() * L; if (inTown(s) || inCanyon(s)) continue; const side = r() < 0.5 ? -1 : 1, sx = 18 + r() * 30, f = T.frameAt(s, side * (wallD(iOf(s), side) + 8 + sx + r() * 40)); if (tryDune(f.x, f.z, sx, sx * (0.8 + r() * 0.5), sx * (0.13 + r() * 0.08), wind + (r() - 0.5) * 0.5, 4)) n++; }
    n = 0; tries = 0;
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity; for (let i = 0; i < T.N; i += 10) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, ext = Math.max(maxX - minX, maxZ - minZ) / 2 + Math.min(650, gfx.view * 0.55);
    while (n < far && tries++ < 6000) { const x = cx + (r() - 0.5) * 2 * ext, z = cz + (r() - 0.5) * 2 * ext, sx = 50 + r() * 120; if (tryDune(x, z, sx, sx * (0.8 + r() * 0.5), sx * (0.1 + r() * 0.09), wind + (r() - 0.5) * 0.6, 30)) n++; }
    const dm = sandMaterial({ color: 0xeec089, ns: 0.8 });
    shapes.forEach((g, k) => scatter(group, g, dm, lists[k], { shadow: hiQ, cell: 700 }));
    const bm = new THREE.Mesh(mergeGeos(banks), dm); bm.receiveShadow = true; group.add(bm);
  }

  // =================================================================== DESERT PLANTS + ROCKS beside the road
  for (const it of band(Math.round(260 * dens), 0.5, 26, { pow: 1.8, skip: (s) => inTunnel(s) })) (inTown(it.s) ? grassItems : dryItems).push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.6 + r() * 0.7, c: 0xffffff });
  for (const it of band(Math.round(140 * dens), 1, 34, { pow: 1.5, skip: (s) => inTunnel(s) })) shrubItems.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.9 + r() * 0.9 });
  for (const it of band(Math.round(60 * dens), 1, 20, { pow: 1.5, skip: (s) => inTunnel(s) || inTown(s) })) agaveItems.push({ x: it.x, y: it.y, z: it.z, ry: r() * 6.28, s: 0.9 + r() * 0.8 });
  for (const it of band(Math.round(150 * dens), 0.8, 30, { pow: 2, skip: (s) => inTunnel(s) || inTown(s) })) rockItems.push({ x: it.x, y: it.y - 0.3, z: it.z, ry: r() * 6.28, rx: r() * 0.4, s: 0.6 + r() * 2.2, sy: 0.5 + r() * 0.5, c: [0xd89a68, 0xc8804e, 0xe8b88a][Math.floor(r() * 3)] });
  // boulders at the foot of the mesas and canyon walls
  for (const b of blobs) for (let k = 0; k < 10; k++) { const a = r() * 6.28, e = 0.95 + r() * 0.25, x = b[0] + Math.sin(a) * b[2] * e, z = b[1] + Math.cos(a) * b[3] * e; if (trackDist(x, z) < runMax + 2) continue; rockItems.push({ x, y: terrain.heightAt(x, z) - 0.5, z, ry: r() * 6.28, rx: r(), s: 1.5 + r() * 3, sy: 0.6 + r() * 0.4, c: 0xc87a4e }); }
  for (let s = Sx.canyon[0]; s < Sx.tunnel[0]; s += 7) for (const side of [-1, 1]) { if (r() < 0.4) continue; const i = iOf(s), f = T.frameAt(s, side * (wallD(i, side) + 1.6 + r() * 1.2)); rockItems.push({ x: f.x, y: f.y - 0.6, z: f.z, ry: r() * 6.28, rx: r(), s: 0.5 + r() * 1.1, sy: 0.6 + r() * 0.4, c: 0xc8804e }); }
  // palms: oasis ring + town + a few near the ruins well
  for (const p of townPalms) palmLists[r() < 0.5 ? 0 : 1].push(p);
  { const [ra, rb] = Sx.ruins, f = T.frameAt((ra + rb) / 2, -(wallD(iOf((ra + rb) / 2), -1) + 24)); for (let k = 0; k < 7; k++) { const x = f.x + (r() - 0.5) * 22, z = f.z + (r() - 0.5) * 22; if (!blocked(x, z, 1) && trackDist(x, z) > runMax + 4) palmLists[k % 2].push({ x, y: terrain.heightAt(x, z) - 0.2, z, ry: r() * 6.28, s: 0.8 + r() * 0.4 }); } }
  const palmShapes = [palmShape(10, 0.22, 5), palmShape(13, 0.12, 9)];
  palmShapes.forEach((sh, k) => {
    scatter(group, sh.trunk, mats.palmTrunk, palmLists[k], { shadow: hiQ });
    scatter(group, sh.crown, foliageMat(atlas, sh.top, 0.02), palmLists[k].map((p) => ({ ...p, c: new THREE.Color().setHSL(0.2 + r() * 0.04, 0.35, 0.55 + r() * 0.12) })), { shadow: hiQ });
  });
  scatter(group, crossQuads(1.6, 1.0, REG.grass), mats.foliage, grassItems, { cell: 400 });
  scatter(group, crossQuads(1.5, 0.9, REG.dry), mats.foliage, dryItems, { cell: 400 });
  scatter(group, crossQuads(1.2, 2.4, REG.reed), mats.foliage, reedItems, { cell: 400 });
  scatter(group, crossQuads(2.0, 1.6, REG.shrub), mats.foliage, shrubItems, { cell: 400 });
  scatter(group, crossQuads(2.2, 2.0, REG.bloom), mats.foliage, bloomItems, { cell: 400 });
  scatter(group, agaveShape(3), mats.foliage, agaveItems, { cell: 400 });
  scatter(group, lumpy(new THREE.IcosahedronGeometry(1, 1), 0.45, rng(9)), new THREE.MeshStandardMaterial({ map: rockT.map, normalMap: rockT.normalMap, roughness: 0.95 }), rockItems, { shadow: hiQ, cell: 500 });

  // shared wood pieces (jetty, torches, sign posts)
  scatter(group, boxGeo, mats.wood, woodItems, { shadow: hiQ, cell: 2000 });

  // =================================================================== FLAMES + GLOWS (one draw call each)
  const flameGeo = new THREE.PlaneGeometry(1, 1); flameGeo.translate(0, 0.5, 0);
  scatter(group, flameGeo, billboardMat(FLAME_FRAG, { additive: true, fog: false }), flameItems, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 5));
  {
    const gm = new THREE.SpriteMaterial({ map: TX.glowDot(), color: 0xff9a40, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
    for (const gI of glowItems) { const sp = new THREE.Sprite(gm); sp.position.set(gI.x, gI.y, gI.z); sp.scale.set(gI.s, gI.s, 1); group.add(sp); }
  }

  // =================================================================== DISTANT RED DESERT RANGES (flat-topped)
  {
    let mx = 0, mz = 0; for (let i = 0; i < T.N; i++) { mx += T.X[i]; mz += T.Z[i]; } mx /= T.N; mz /= T.N;
    const Rr = Math.min(1250, gfx.view * 0.86), segs = 320, rows = 14, hr = rng(66);
    const peaks = []; for (let i = 0; i < 34; i++) peaks.push([hr() * Math.PI * 2, 0.05 + hr() * 0.12, 30 + hr() * 110, hr() < 0.6]);
    const ridge = (a) => { let H = 30; for (const [pa, w, ph, flat] of peaks) { let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); H = Math.max(H, 30 + ph * (flat ? Math.exp(-((d / w) ** 10)) : Math.exp(-((d / w) ** 2)) * 0.8)); } return H + Math.abs(Math.sin(a * 37)) * 5 + Math.sin(a * 91) * 3; };
    const pos = [], col = [], idx = [], foot = new THREE.Color(0xd8a070), rockC = new THREE.Color(0xb8643e), band2 = new THREE.Color(0xc87a50), haze = new THREE.Color(0xeccfa6), c = new THREE.Color();
    for (let i = 0; i <= segs; i++) { const a = i / segs * Math.PI * 2, H = ridge(a); for (let j = 0; j <= rows; j++) { const t = j / rows, y = -30 + H * Math.pow(t, 0.7), rad = Rr + (1 - t) * -150 + Math.sin(a * 13 + j) * 8; pos.push(mx + Math.sin(a) * rad, y, mz + Math.cos(a) * rad); const st = Math.floor((y + Math.sin(a * 40) * 4) / 14) % 2; c.copy(foot).lerp(st ? rockC : band2, clamp(t * 1.4, 0, 1)); c.lerp(haze, 0.5 - t * 0.12); col.push(c.r, c.g, c.b); } }
    const W = rows + 1; for (let i = 0; i < segs; i++) for (let j = 0; j < rows; j++) { const a = i * W + j, b = a + 1, cc = a + W, d = cc + 1; idx.push(a, b, cc, b, d, cc); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, emissive: 0x8a5a3a, emissiveIntensity: 0.25 })); m.renderOrder = -5; group.add(m);
  }

  // =================================================================== DRIFTING SAND
  {
    const items = [], n = Math.round(320 * gfx.particles);
    for (let k = 0; k < n; k++) { const s = r() * L, side = r() < 0.5 ? -1 : 1, i = iOf(s); if (inTunnel(s)) continue; T.frameAt(s, side * r() * (wallD(i, side) + 25), F); items.push({ x: F.x, y: Math.max(F.y, terrain.heightAt(F.x, F.z)) + 0.25 + r() * 0.8, z: F.z, sx: 5 + r() * 7, sy: 1.0 + r() * 1.0 }); }
    const g = new THREE.PlaneGeometry(1, 1);
    scatter(group, g, dustMat(), items, { noCull: true, receive: false }).forEach((m) => (m.renderOrder = 4));
  }

  // =================================================================== WILDLIFE: camel caravan + falcons
  const camelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, vertexColors: true });
  camelMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time; attribute float leg;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n if (abs(leg) > 0.5) { float sw = sin(time * 3.4 + float(gl_InstanceID) * 0.9) * leg; transformed.z += sw * (1.75 - position.y) * 0.32; transformed.y += max(0.0, sw) * 0.08 * (1.75 - position.y); }\n"); };
  camelMat.customProgramCacheKey = () => "oasisCamel";
  const camelG = camelGeo();
  // the caravan walks slowly along an oval path out in the dunes north of the track (seen from the dune section)
  const caravan = [];
  {
    const f = T.frameAt((Sx.dunes[0] + Sx.dunes[1]) / 2 - 60, 0), out = T.frameAt((Sx.dunes[0] + Sx.dunes[1]) / 2 - 60, -(T.HW[0] + 70));
    const cx = out.x, cz = out.z, A = 90, B = 40, yaw0 = Math.atan2(f.tx, f.tz);
    for (let k = 0; k < 6; k++) caravan.push({ k, cx, cz, A, B, yaw0 });
  }
  const camelIM = new THREE.InstancedMesh(camelG, camelMat, caravan.length + 4); camelIM.frustumCulled = false; camelIM.castShadow = hiQ; group.add(camelIM);
  // a few camels resting by the oasis (they stand still but their legs shuffle a little)
  const restCamels = [];
  if (LK) for (let k = 0; k < 4; k++) { const a = 2.2 + k * 0.35, x = LK[0] + Math.cos(a) * LK[2] * 1.55, z = LK[1] + Math.sin(a) * LK[3] * 1.55; if (trackDist(x, z) > runMax + 5) restCamels.push({ x, z, y: terrain.heightAt(x, z) - 0.1, yaw: a + Math.PI / 2 + k }); }
  const cm4 = new THREE.Matrix4(), cq = new THREE.Quaternion(), cp = new V3(), cs = new V3(1.05, 1.05, 1.05), cY = new V3(0, 1, 0);
  restCamels.forEach((c, i) => { cq.setFromAxisAngle(cY, c.yaw); cm4.compose(cp.set(c.x, c.y, c.z), cq, cs); camelIM.setMatrixAt(caravan.length + i, cm4); });
  camelIM.count = caravan.length + restCamels.length;
  const moveCamels = (t) => {
    for (let i = 0; i < caravan.length; i++) {
      const c = caravan[i], a = t * 0.022 - c.k * 0.075, ca = Math.cos(a), sa = Math.sin(a), cy = Math.cos(c.yaw0), sy = Math.sin(c.yaw0);
      const lx = ca * c.A, lz = sa * c.B, x = c.cx + lx * cy + lz * sy, z = c.cz - lx * sy + lz * cy;
      const dx = -sa * c.A, dz = ca * c.B, wx = dx * cy + dz * sy, wz = -dx * sy + dz * cy;
      cq.setFromAxisAngle(cY, Math.atan2(wx, wz)); cm4.compose(cp.set(x, terrain.heightAt(x, z) - 0.1, z), cq, cs); camelIM.setMatrixAt(i, cm4);
    }
    camelIM.instanceMatrix.needsUpdate = true;
  };
  moveCamels(10);
  // falcons: body + wings that flap and glide in the shader; the CPU only moves them around their circles
  const birdGeo = (() => {
    const body = new THREE.OctahedronGeometry(0.3, 0); body.scale(0.8, 0.7, 2.4);
    const tail = new THREE.PlaneGeometry(0.4, 0.8); tail.rotateX(-Math.PI / 2); tail.translate(0, 0, -0.9);
    const wings = []; for (const s of [-1, 1]) { const w = new THREE.PlaneGeometry(1.6, 0.6); w.rotateX(-Math.PI / 2); w.translate(s * 0.9, 0.05, 0.05); wings.push(w); }
    return mergeGeos([body, tail, ...wings]);
  })();
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.7, side: THREE.DoubleSide });
  birdMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ax = abs(position.x); if (ax > 0.13) { float fl = sin(time * 7.0 + float(gl_InstanceID) * 1.7); float a = fl * 0.6 * step(0.0, sin(time * 0.6 + float(gl_InstanceID))); transformed.y += (ax - 0.13) * sin(a); transformed.x = sign(position.x) * (0.13 + (ax - 0.13) * cos(a)); }\n"); };
  birdMat.customProgramCacheKey = () => "oasisBird";
  const birds = [];
  const flock = (x, z, R2, h, n) => { for (let k = 0; k < n; k++) birds.push({ cx: x + (r() - 0.5) * 30, cz: z + (r() - 0.5) * 30, R: R2 * (0.7 + r() * 0.6), h: h + (r() - 0.5) * 12, sp: 7 + r() * 4, ph: r() * 6.28 }); };
  { const f = T.frameAt((Sx.canyon[0] + Sx.tunnel[0]) / 2, 0); flock(f.x, f.z, 50, f.y + 45, 4); }
  if (LK) flock(LK[0], LK[1], 45, 40, 3);
  flock(...P(130, 20), 70, 90, 3);
  const birdIM = new THREE.InstancedMesh(birdGeo, birdMat, birds.length); birdIM.frustumCulled = false; group.add(birdIM);
  const bp = new V3(), bq = new THREE.Quaternion(), be = new THREE.Euler(0, 0, 0, "YXZ"), bs = new V3(2.4, 2.4, 2.4), bm4 = new THREE.Matrix4();
  const moveBirds = (t) => {
    for (let i = 0; i < birds.length; i++) {
      const b = birds[i], a = b.ph + t * b.sp / b.R;
      bp.set(b.cx + Math.cos(a) * b.R, b.h + Math.sin(t * 0.4 + b.ph) * 3, b.cz + Math.sin(a) * b.R);
      be.set(0, Math.atan2(-Math.sin(a), Math.cos(a)), -0.3); bq.setFromEuler(be); bm4.compose(bp, bq, bs); birdIM.setMatrixAt(i, bm4);
    }
    birdIM.instanceMatrix.needsUpdate = true;
  };
  moveBirds(10);

  return {
    group, gantry, excite: { value: 0 }, people: 0, screen: null,
    update(t) { moveBirds(t); moveCamels(t); },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); for (const l of lights) l.dispose && l.dispose(); },
  };
}
