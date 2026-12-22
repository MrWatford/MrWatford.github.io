// Roblux — every surface texture is painted in code (no image files): flagstones, cobbles, grass, wood,
// bark, cliff rock, roof tiles, sand, metal trim, cloth. Each comes with a matching normal map made from a
// height field, so the sun catches bevels, grout lines and grain. Results are cached and shared.
import * as THREE from "../../lib/three.module.min.js";

// ---------- helpers ----------
export function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function valueNoise(size, cells, seed) { // tileable smooth noise
  const r = rng(seed), g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, x0 = Math.floor(fx), y0 = Math.floor(fy);
    let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const x1 = (x0 + 1) % cells, y1 = (y0 + 1) % cells, xa = x0 % cells, ya = y0 % cells;
    const a = g[ya * cells + xa], b = g[ya * cells + x1], c = g[y1 * cells + xa], d = g[y1 * cells + x1];
    out[y * size + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
  }
  return out;
}
function fbm(size, seed, oct = [[4, 0.5], [8, 0.25], [16, 0.15], [32, 0.1]]) {
  const out = new Float32Array(size * size);
  oct.forEach(([c, w], i) => { const n = valueNoise(size, c, seed + i * 77); for (let k = 0; k < out.length; k++) out[k] += n[k] * w; });
  return out;
}
function canvas(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = o.aniso ?? 8; t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.needsUpdate = true; return t;
}
function normalFromHeight(h, size, strength = 2) {
  const c = canvas(size), ctx = c.getContext("2d"), img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const l = h[y * size + (x - 1 + size) % size], r = h[y * size + (x + 1) % size];
    const u = h[((y - 1 + size) % size) * size + x], d = h[((y + 1) % size) * size + x];
    const nx = (l - r) * strength, ny = (d - u) * strength, L = Math.hypot(nx, ny, 1);
    const i = (y * size + x) * 4; img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (1 / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return c;
}
function paint(S, fn) { // fn(x,y,k) -> [r,g,b] 0..1
  const c = canvas(S), ctx = c.getContext("2d"), img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, v = fn(x, y, k), i = k * 4; img.data[i] = Math.max(0, Math.min(255, v[0] * 255)); img.data[i + 1] = Math.max(0, Math.min(255, v[1] * 255)); img.data[i + 2] = Math.max(0, Math.min(255, v[2] * 255)); img.data[i + 3] = 255; }
  ctx.putImageData(img, 0, 0); return c;
}
const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

// Tileable Voronoi (irregular stones). Returns per-pixel cell id, edge distance.
function voronoi(S, cells, seed, jitter = 0.8) {
  const r = rng(seed), pts = [];
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) pts.push([(i + 0.5 + (r() - 0.5) * jitter) / cells, (j + 0.5 + (r() - 0.5) * jitter) / cells]);
  const id = new Int32Array(S * S), edge = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = x / S, v = y / S, ci = Math.floor(u * cells), cj = Math.floor(v * cells);
    let d1 = 9, d2 = 9, best = 0;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const ii = (ci + di + cells) % cells, jj = (cj + dj + cells) % cells, p = pts[jj * cells + ii];
      const px = p[0] + Math.floor((ci + di) / cells) * 1 + ((ci + di) < 0 ? 0 : 0), py = p[1] + Math.floor((cj + dj) / cells);
      const dx = px - u, dy = py - v, d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; best = jj * cells + ii; } else if (d < d2) d2 = d;
    }
    id[y * S + x] = best; edge[y * S + x] = (Math.sqrt(d2) - Math.sqrt(d1)) * cells; // ~0 at borders
  }
  return { id, edge };
}

const cache = new Map();
function cached(key, make) { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); }
export function disposeTextures() { for (const v of cache.values()) for (const t of Object.values(v)) if (t && t.dispose) t.dispose(); cache.clear(); }

let SIZE = 512;
export function setTextureQuality(q) { SIZE = q === "low" ? 256 : 512; }

// ---------- surfaces ----------
// Plaza flagstones: irregular polished slabs with soft grout, warm/cool variation (like a sunny old square).
export function flagstone(tint = 0xb8b2c4) {
  return cached("flag" + tint, () => {
    const S = SIZE, { id, edge } = voronoi(S, 7, 31, 0.9), n = fbm(S, 4), r = rng(7);
    const cellTone = Array.from({ length: 49 }, () => [0.82 + r() * 0.22, (r() - 0.5) * 0.06]);
    const base = hex(tint), h = new Float32Array(S * S);
    const map = paint(S, (x, y, k) => {
      const e = edge[k], ct = cellTone[id[k]], grout = Math.min(1, e / 0.06);
      const bevel = Math.min(1, e / 0.22);
      h[k] = grout * (0.6 + bevel * 0.4) + n[k] * 0.08;
      const t = ct[0] * (0.92 + n[k] * 0.16) * (0.7 + 0.3 * bevel);
      const c = [base[0] * t + ct[1], base[1] * t, base[2] * t - ct[1]];
      return grout < 1 ? c.map((v) => mix(v * 0.55, v, grout)) : c;
    });
    return { map: tex(map), normalMap: tex(normalFromHeight(h, S, 5), { data: true }) };
  });
}
// Small cobbles for paths
export function cobble(tint = 0xb39f86) {
  return cached("cob" + tint, () => {
    const S = SIZE, { id, edge } = voronoi(S, 14, 91, 0.7), n = fbm(S, 9), r = rng(3), tone = Array.from({ length: 196 }, () => 0.78 + r() * 0.3), base = hex(tint), h = new Float32Array(S * S);
    const map = paint(S, (x, y, k) => {
      const e = edge[k], round = Math.min(1, e / 0.35); h[k] = Math.sqrt(round) + n[k] * 0.1;
      const t = tone[id[k]] * (0.86 + n[k] * 0.2) * (0.55 + 0.45 * round);
      return e < 0.06 ? [0.32, 0.3, 0.27] : base.map((v) => v * t);
    });
    return { map: tex(map), normalMap: tex(normalFromHeight(h, S, 4), { data: true }) };
  });
}
// Lush grass seen from above: blades, clover patches, tiny flowers.
export function grass(tint = 0x5fae3e) {
  return cached("grass" + tint, () => {
    const S = SIZE, n = fbm(S, 21), f = valueNoise(S, 128, 3), r = rng(5), base = hex(tint), h = new Float32Array(S * S);
    const c = paint(S, (x, y, k) => { const t = 0.78 + n[k] * 0.42 + (f[k] - 0.5) * 0.18; h[k] = f[k] * 0.5 + n[k] * 0.5; return [base[0] * t * (0.95 + n[k] * 0.1), base[1] * t, base[2] * t * 0.9]; });
    const ctx = c.getContext("2d");
    for (let i = 0; i < S * 5; i++) { const x = r() * S, y = r() * S, l = 2 + r() * 5; ctx.strokeStyle = `rgba(${r() < 0.5 ? "200,240,120" : "40,90,30"},${0.18 + r() * 0.2})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 2, y - l); ctx.stroke(); }
    for (let i = 0; i < S / 12; i++) { ctx.fillStyle = ["#fff6d8", "#ffd54a", "#f7a6d0"][i % 3]; ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.arc(r() * S, r() * S, 1.2 + r(), 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 2.5), { data: true }) };
  });
}
// Wooden planks (u = across planks). Warm, with grain, knots and nail heads.
export function planks(tint = 0x9a6a40) {
  return cached("planks" + tint, () => {
    const S = SIZE, n = valueNoise(S, 32, 8), r = rng(11), base = hex(tint), rows = 6, h = new Float32Array(S * S), tones = Array.from({ length: rows }, () => 0.8 + r() * 0.3);
    const c = paint(S, (x, y, k) => {
      const row = Math.floor(y / S * rows), fy = (y / S * rows) % 1, gap = fy < 0.04 || fy > 0.96;
      const grain = Math.sin((x / S * 40 + n[k] * 6 + row * 3)) * 0.5 + 0.5;
      h[k] = gap ? 0 : 0.7 + grain * 0.15;
      const t = tones[row] * (0.85 + grain * 0.18);
      return gap ? [0.18, 0.11, 0.06] : base.map((v) => v * t);
    });
    const ctx = c.getContext("2d");
    for (let i = 0; i < rows; i++) for (const xx of [0.06, 0.94]) { ctx.fillStyle = "rgba(60,50,45,.8)"; ctx.beginPath(); ctx.arc(xx * S, (i + 0.5) / rows * S, 2.2, 0, 7); ctx.fill(); }
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 3), { data: true }) };
  });
}
// Bark for trunks (vertical ridges).
export function bark(tint = 0x6e4a30) {
  return cached("bark" + tint, () => {
    const S = 256, n = valueNoise(S, 16, 2), m = valueNoise(S, 64, 6), base = hex(tint), h = new Float32Array(S * S);
    const c = paint(S, (x, y, k) => { const ridge = Math.abs(Math.sin((x / S) * 22 + n[k] * 5)); h[k] = ridge * 0.8 + m[k] * 0.2; const t = 0.6 + ridge * 0.5 + (m[k] - 0.5) * 0.2; return base.map((v) => v * t); });
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 4), { data: true }) };
  });
}
// Cliff rock with layered strata and moss on top-facing parts (moss is painted in the upper texture rows).
export function cliff(tint = 0x8e8a96, moss = 0x5f9a3c) {
  return cached("cliff" + tint + moss, () => {
    const S = SIZE, n = fbm(S, 41), v = voronoi(S, 6, 13, 1), base = hex(tint), mo = hex(moss), h = new Float32Array(S * S);
    const c = paint(S, (x, y, k) => {
      const strata = Math.sin(y / S * 30 + n[k] * 6) * 0.5 + 0.5, crack = Math.min(1, v.edge[k] / 0.06);
      h[k] = crack * (0.6 + strata * 0.3) + n[k] * 0.3;
      let t = (0.72 + strata * 0.22 + (n[k] - 0.5) * 0.3) * (0.55 + 0.45 * crack);
      let col = base.map((q) => q * t);
      const mossAmt = Math.max(0, (n[k] - 0.52) * 4) * (y < S * 0.5 ? 1 : 0.2);
      return col.map((q, i) => mix(q, mo[i] * (0.8 + n[k] * 0.4), Math.min(1, mossAmt)));
    });
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 5), { data: true }) };
  });
}
// Rounded clay roof tiles (rows of scallops).
export function roofTiles(tint = 0x3a55a8) {
  return cached("roof" + tint, () => {
    const S = 256, n = valueNoise(S, 16, 4), base = hex(tint), rows = 8, cols = 8, h = new Float32Array(S * S);
    const c = paint(S, (x, y, k) => {
      const fy = (y / S * rows) % 1, row = Math.floor(y / S * rows), fx = ((x / S * cols) + (row % 2) * 0.5) % 1;
      const d = Math.hypot(fx - 0.5, fy * 0.9) * 2, tile = d < 1 ? 1 - d * d : 0; h[k] = fy * 0.6 + tile * 0.4;
      const t = 0.6 + fy * 0.4 + (n[k] - 0.5) * 0.18; return base.map((q) => q * t);
    });
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 3), { data: true }) };
  });
}
// Smooth cream plaster / stone blocks for walls (ashlar pattern).
export function ashlar(tint = 0xe8dcc6) {
  return cached("ash" + tint, () => {
    const S = SIZE, n = fbm(S, 12), r = rng(19), base = hex(tint), rows = 8, h = new Float32Array(S * S), tones = Array.from({ length: 64 }, () => 0.88 + r() * 0.14);
    const c = paint(S, (x, y, k) => {
      const fy = y / S * rows, row = Math.floor(fy), fx = x / S * 4 + (row % 2) * 0.5, col = Math.floor(fx);
      const ey = Math.min(fy % 1, 1 - fy % 1), ex = Math.min(fx % 1, 1 - fx % 1) * 0.5, e = Math.min(ey, ex);
      const mortar = e < 0.03; h[k] = mortar ? 0 : Math.min(1, e / 0.12) * 0.8 + n[k] * 0.2;
      const t = tones[(row * 5 + col) % 64] * (0.92 + n[k] * 0.14);
      return mortar ? base.map((q) => q * 0.62) : base.map((q) => q * t);
    });
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 3.5), { data: true }) };
  });
}
// Sand / dirt path
export function sand(tint = 0xd9c49a) {
  return cached("sand" + tint, () => {
    const S = 256, n = fbm(S, 61), f = valueNoise(S, 128, 8), base = hex(tint), h = new Float32Array(S * S);
    const c = paint(S, (x, y, k) => { h[k] = n[k] * 0.6 + f[k] * 0.4; const t = 0.85 + n[k] * 0.2 + (f[k] - 0.5) * 0.14; return base.map((q) => q * t); });
    return { map: tex(c), normalMap: tex(normalFromHeight(h, S, 2), { data: true }) };
  });
}
// Gentle water ripple normal map (animated by scrolling offsets in the water material).
export function waterNormal() {
  return cached("water", () => {
    const S = 256, a = fbm(S, 71, [[4, 0.5], [8, 0.3], [16, 0.2]]);
    return { normalMap: tex(normalFromHeight(a, S, 6), { data: true }) };
  });
}
// Waterfall streaks (vertical, scrolling)
export function waterfallTex() {
  return cached("fall", () => {
    const S = 256, n = valueNoise(S, 32, 3), m = valueNoise(S, 8, 9);
    const c = paint(S, (x, y, k) => { const s = Math.pow(Math.abs(Math.sin(x / S * 60 + m[k] * 8)), 6) * 0.6 + n[k] * 0.3; const v = 0.62 + s * 0.4; return [v * 0.84, v * 0.95, v]; });
    return { map: tex(c) };
  });
}
// Fabric banner with the sunburst emblem
export function banner(color = "#b8323f", trim = "#f3c45a") {
  return cached("ban" + color + trim, () => {
    const W = 128, H = 256, c = canvas(W, H), x = c.getContext("2d");
    x.fillStyle = color; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "rgba(0,0,0,.25)"); g.addColorStop(0.5, "rgba(255,255,255,.08)"); g.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = trim; x.lineWidth = 6; x.strokeRect(10, 6, W - 20, H - 40);
    drawEmblem(x, W / 2, H * 0.42, 34, trim);
    x.fillStyle = trim; x.beginPath(); x.moveTo(0, H - 30); x.lineTo(W / 2, H); x.lineTo(W, H - 30); x.lineTo(W, H - 34); x.lineTo(W / 2, H - 6); x.lineTo(0, H - 34); x.fill();
    return { map: tex(c, { clamp: true }) };
  });
}
// The game's emblem: a sunburst ring around a four-point portal star (original mark).
export function drawEmblem(x, cx, cy, R, col = "#f3c45a", inner = null) {
  x.save(); x.translate(cx, cy); x.fillStyle = col; x.strokeStyle = col;
  for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(-R * 0.07, -R * 0.78); x.lineTo(0, -R * (i % 2 ? 1.0 : 1.18)); x.lineTo(R * 0.07, -R * 0.78); x.fill(); }
  x.lineWidth = R * 0.12; x.beginPath(); x.arc(0, 0, R * 0.66, 0, 7); x.stroke();
  x.fillStyle = inner || col; x.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? R * 0.16 : R * 0.48; x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  x.fill(); x.restore();
}
// Painted sign board text
export function signTexture(lines, opt = {}) {
  const W = opt.texW || 512, H = opt.texH || 256, c = canvas(W, H), x = c.getContext("2d");
  x.fillStyle = opt.bg || "#183056"; x.fillRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = opt.trim || "#f3c45a"; x.lineWidth = 10; x.strokeRect(12, 12, W - 24, H - 24);
  x.fillStyle = opt.fg || "#fff4dc"; x.textAlign = "center"; x.textBaseline = "middle";
  const k = H / 256, sizes = (opt.sizes || [64, 34, 30]).map((s) => s * Math.max(0.8, k) * 1.55);
  // shrink each line to the sign width, then shrink the whole stack if it is too tall, and centre it
  const font = (i, fs) => `${i ? 700 : 800} ${fs}px "Baloo 2", "Trebuchet MS", system-ui, sans-serif`;
  let fit = lines.map((l, i) => { let fs = sizes[i] || 28; x.font = font(i, fs); while (x.measureText(l).width > W - 60 && fs > 12) { fs -= 2; x.font = font(i, fs); } return fs; });
  const tall = fit.reduce((a, fs) => a + fs * 0.98, 0), room = H - 44; if (tall > room) fit = fit.map((fs) => fs * room / tall);
  let y = H / 2 - fit.reduce((a, fs) => a + fs * 0.98, 0) / 2; lines.forEach((l, i) => { const h = fit[i] * 0.98; x.font = font(i, fit[i]); x.fillText(l, W / 2, y + h / 2 + fit[i] * 0.05); y += h; });
  const t = tex(c, { clamp: true }); return t;
}
// Soft round sprite for particles/glows
export function glowSprite() {
  return cached("glow", () => {
    const S = 64, c = canvas(S), x = c.getContext("2d"), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.fillRect(0, 0, S, S); return { map: tex(c, { clamp: true }) };
  });
}
// Soft cloud puff sprite
export function cloudSprite() {
  return cached("cloud", () => {
    const S = 128, c = canvas(S), x = c.getContext("2d"), r = rng(4);
    for (let i = 0; i < 14; i++) { const px = S * (0.25 + r() * 0.5), py = S * (0.35 + r() * 0.35), rr = S * (0.12 + r() * 0.16); const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
    return { map: tex(c, { clamp: true }) };
  });
}
