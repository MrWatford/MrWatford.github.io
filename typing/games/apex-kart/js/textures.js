// Apex Kart Racing — textures painted in code (no image files): asphalt, grass, curbs, banners, decals.
// Each "material" texture also gets a matching bump (normal) map made from its height, so light catches
// the little bumps in the road and grass.
import * as THREE from "../lib/three.module.min.js";

// ---------- noise helpers ----------
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function valueNoise(size, cells, seed) { // tileable smooth noise grid
  const r = rng(seed), g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const fx = x / size * cells, fy = y / size * cells, x0 = Math.floor(fx), y0 = Math.floor(fy);
    let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
    const a = g[(y0 % cells) * cells + x0 % cells], b = g[(y0 % cells) * cells + (x0 + 1) % cells];
    const c = g[((y0 + 1) % cells) * cells + x0 % cells], d = g[((y0 + 1) % cells) * cells + (x0 + 1) % cells];
    out[y * size + x] = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * ty;
  }
  return out;
}
function fbm(size, seed, octaves = [[4, 0.5], [8, 0.25], [16, 0.15], [32, 0.1]]) {
  const out = new Float32Array(size * size);
  octaves.forEach(([c, w], i) => { const n = valueNoise(size, c, seed + i * 77); for (let k = 0; k < out.length; k++) out[k] += n[k] * w; });
  return out;
}
function canvas(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = o.aniso ?? 8; t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (o.repeat) t.repeat.set(o.repeat[0], o.repeat[1]);
  t.needsUpdate = true; return t;
}
function normalFromHeight(h, size, strength = 2) {
  const c = canvas(size), ctx = c.getContext("2d"), img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const l = h[y * size + (x - 1 + size) % size], r = h[y * size + (x + 1) % size];
    const u = h[((y - 1 + size) % size) * size + x], d = h[((y + 1) % size) * size + x];
    let nx = (l - r) * strength, ny = (u - d) * strength, nz = 1; const L = Math.hypot(nx, ny, nz);
    const i = (y * size + x) * 4; img.data[i] = (nx / L * 0.5 + 0.5) * 255; img.data[i + 1] = (ny / L * 0.5 + 0.5) * 255; img.data[i + 2] = (nz / L * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); return c;
}

const cache = {};

// Asphalt for the road. u = across the road (0 = left edge, 1 = right edge), v = along the road.
// Painted: white edge lines, darker tire-worn racing grooves, patches, cracks and fine stones.
export function asphalt(q = 1) {
  if (cache.asphalt) return cache.asphalt;
  const S = q >= 1 ? 1024 : 512;
  const n = fbm(S, 11), fine = valueNoise(S, 256, 5), r = rng(9);
  const h = new Float32Array(S * S);
  const c = canvas(S), ctx = c.getContext("2d"), img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x, u = x / S;
    const stone = fine[k] > 0.72 ? (fine[k] - 0.72) * 2.2 : 0;
    let v = 0.34 + (n[k] - 0.5) * 0.1 + (r() - 0.5) * 0.07 + stone * 0.12;
    // tire wear: two dark grooves where karts usually drive, and a lighter (less used) center
    const groove = Math.exp(-(((u - 0.3) / 0.07) ** 2)) + Math.exp(-(((u - 0.7) / 0.07) ** 2)) + 0.6 * Math.exp(-(((u - 0.5) / 0.05) ** 2));
    v -= groove * 0.05 * (0.6 + n[k]);
    h[k] = 0.5 + stone * 0.25 + (r() - 0.5) * 0.22 + (n[k] - 0.5) * 0.2;
    const i = k * 4; const g = Math.max(0, Math.min(1, v));
    img.data[i] = g * 255 * 0.97; img.data[i + 1] = g * 255 * 0.98; img.data[i + 2] = g * 255 * 1.03; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  // repair patches and cracks
  for (let p = 0; p < 7; p++) { ctx.fillStyle = `rgba(${30 + r() * 20},${30 + r() * 20},${34 + r() * 20},${0.25 + r() * 0.2})`; const w = 40 + r() * 140, hh = 60 + r() * 200; ctx.fillRect(S * (0.15 + r() * 0.6), r() * S, w, hh); }
  ctx.strokeStyle = "rgba(15,15,18,.55)"; ctx.lineWidth = 1.3;
  for (let p = 0; p < 18; p++) { ctx.beginPath(); let x = r() * S, y = r() * S; ctx.moveTo(x, y); for (let s = 0; s < 8; s++) { x += (r() - 0.5) * 40; y += r() * 30; ctx.lineTo(x, y); } ctx.stroke(); }
  // painted edge lines (slightly worn)
  for (const ux of [0.035, 0.965]) {
    for (let y = 0; y < S; y += 2) { const a = 0.82 + (r() - 0.5) * 0.3; ctx.fillStyle = `rgba(238,240,236,${a})`; ctx.fillRect(ux * S - S * 0.008, y, S * 0.016, 2); }
  }
  const map = tex(c, { aniso: 16 });
  const nrm = tex(normalFromHeight(h, S, 3.2), { data: true, aniso: 16 });
  // roughness: grooves are polished (shinier), patches rougher
  const rc = canvas(256), rx = rc.getContext("2d"), ri = rx.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const u = x / 256; const groove = Math.exp(-(((u - 0.3) / 0.07) ** 2)) + Math.exp(-(((u - 0.7) / 0.07) ** 2)); const v = 0.85 - groove * 0.25 + (r() - 0.5) * 0.08; const i = (y * 256 + x) * 4; ri.data[i] = ri.data[i + 1] = ri.data[i + 2] = v * 255; ri.data[i + 3] = 255; }
  rx.putImageData(ri, 0, 0);
  const rough = tex(rc, { data: true });
  return (cache.asphalt = { map, normalMap: nrm, roughnessMap: rough });
}

// Stadium grass with mowed stripes (light/dark bands) and small clumps
export function grass(stripes = true) {
  const key = "grass" + stripes; if (cache[key]) return cache[key];
  const S = 512, n = fbm(S, 21), fine = valueNoise(S, 128, 3), r = rng(4);
  const c = canvas(S), ctx = c.getContext("2d"), img = ctx.createImageData(S, S), h = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = y * S + x; const band = stripes ? (Math.floor(y / (S / 4)) % 2 ? 1.08 : 0.92) : 1;
    const blade = r();
    const g = (0.36 + (n[k] - 0.5) * 0.22 + (blade - 0.5) * 0.14) * band;
    h[k] = blade * 0.7 + fine[k] * 0.3;
    const i = k * 4; img.data[i] = (g * 0.42 + (fine[k] - 0.5) * 0.05) * 255; img.data[i + 1] = g * 0.95 * 255; img.data[i + 2] = g * 0.3 * 255; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return (cache[key] = { map: tex(c), normalMap: tex(normalFromHeight(h, S, 1.6), { data: true }) });
}

// Racing curb: red and white blocks with a soft bevel shading
export function curb() {
  if (cache.curb) return cache.curb;
  const c = canvas(128, 256), ctx = c.getContext("2d");
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? "#f2f2ee" : "#d4202a"; ctx.fillRect(0, i * 64, 128, 64); }
  const g = ctx.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "rgba(0,0,0,.35)"); g.addColorStop(0.25, "rgba(255,255,255,.08)"); g.addColorStop(1, "rgba(0,0,0,.15)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 256);
  const r = rng(3); for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(0,0,0,${r() * 0.12})`; ctx.fillRect(r() * 128, r() * 256, 2, 2); }
  return (cache.curb = tex(c));
}

export function checker(cols = 8, rows = 2) {
  const c = canvas(512, 128), ctx = c.getContext("2d"), w = 512 / cols, h = 128 / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { ctx.fillStyle = (x + y) % 2 ? "#111" : "#f5f5f5"; ctx.fillRect(x * w, y * h, w, h); }
  return tex(c, { clamp: true });
}

// Glowing chevron boost pad (scrolls forward in the game)
export function boostPad() {
  if (cache.pad) return cache.pad;
  const c = canvas(128, 256), ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, "#ff7a00"); g.addColorStop(0.5, "#ffd23a"); g.addColorStop(1, "#ff7a00");
  ctx.fillStyle = "#1a0f02"; ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = g;
  for (let i = 0; i < 2; i++) { const y = i * 128; ctx.beginPath(); ctx.moveTo(8, y + 110); ctx.lineTo(64, y + 30); ctx.lineTo(120, y + 110); ctx.lineTo(120, y + 80); ctx.lineTo(64, y + 4); ctx.lineTo(8, y + 80); ctx.closePath(); ctx.fill(); }
  return (cache.pad = tex(c));
}

// Banner / ad board with a gradient background and bold text. Text must be original.
export function banner(lines, o = {}) {
  const W = o.w || 1024, H = o.h || 256;
  const c = canvas(W, H), ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H); (o.bg || ["#0b3a9c", "#1466ff"]).forEach((col, i, a) => g.addColorStop(i / Math.max(1, a.length - 1), col));
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (o.stripes) { ctx.fillStyle = "rgba(255,255,255,.12)"; for (let x = -H; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 30, H); ctx.lineTo(x + 30 + H, 0); ctx.lineTo(x + H, 0); ctx.fill(); } }
  if (o.checker) { const s = H / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) { ctx.fillStyle = (x + y) % 2 ? "#111" : "#fff"; ctx.fillRect(W - 3 * s + x * s, y * s, s, s); } }
  ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
  const n = lines.length;
  lines.forEach((ln, i) => {
    const size = ln.size || (H * (n > 1 ? 0.42 : 0.6));
    ctx.font = `${ln.italic === false ? "" : "italic "}${size}px "Russo One", "Arial Black", sans-serif`;
    const y = H * (n > 1 ? (i + 0.6) / (n + 0.2) : 0.53), x = o.align === "left" ? W * 0.05 : (o.checker ? (W - H * 0.75) / 2 : W / 2);
    if (ln.stroke !== false) { ctx.lineWidth = size * 0.1; ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.strokeText(ln.t, x, y + size * 0.04); }
    ctx.fillStyle = ln.color || "#fff"; ctx.fillText(ln.t, x, y);
  });
  return tex(c, { clamp: !o.repeat, aniso: 8 });
}

// Number plate / decal for karts
export function numberDecal(num, color = "#fff", bg = "#111") {
  const c = canvas(128), ctx = c.getContext("2d");
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 8; ctx.strokeStyle = color; ctx.stroke();
  ctx.fillStyle = color; ctx.font = 'italic 72px "Russo One", "Arial Black", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(num), 64, 68);
  return tex(c, { clamp: true });
}

// Tire tread (dark rubber with grooves) for the tire band
export function tread() {
  if (cache.tread) return cache.tread;
  const c = canvas(64, 256), ctx = c.getContext("2d");
  ctx.fillStyle = "#1b1b1e"; ctx.fillRect(0, 0, 64, 256);
  ctx.strokeStyle = "#0a0a0b"; ctx.lineWidth = 5;
  for (let y = 0; y < 256; y += 21) { ctx.beginPath(); ctx.moveTo(4, y); ctx.lineTo(32, y + 10); ctx.lineTo(60, y); ctx.stroke(); }
  ctx.fillStyle = "#0c0c0d"; ctx.fillRect(30, 0, 4, 256);
  const h = new Float32Array(64 * 256); const id = ctx.getImageData(0, 0, 64, 256).data;
  for (let i = 0; i < h.length; i++) h[i] = id[i * 4] / 255;
  // normal map (non-square: build on a square canvas and stretch)
  const t = tex(c); t.wrapS = THREE.ClampToEdgeWrapping;
  return (cache.tread = t);
}

// Face for the cartoon drivers: eyes, brows, smile drawn on a small texture wrapped on the head front
export function face(o = {}) {
  const c = canvas(256, 128), ctx = c.getContext("2d");
  ctx.fillStyle = o.skin || "#f2c9a0"; ctx.fillRect(0, 0, 256, 128);
  const eye = (x) => {
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x, 62, 16, 21, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = o.eyes || "#2a6fd6"; ctx.beginPath(); ctx.ellipse(x + 2, 65, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#111"; ctx.beginPath(); ctx.ellipse(x + 2, 66, 6, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + 6, 59, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(40,20,10,.55)"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, 62, 16, 21, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  };
  eye(100); eye(156);
  ctx.strokeStyle = o.brow || "#7a5a20"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(86, 32); ctx.quadraticCurveTo(100, 26, 114, 31); ctx.stroke(); ctx.beginPath(); ctx.moveTo(142, 31); ctx.quadraticCurveTo(156, 26, 170, 32); ctx.stroke();
  ctx.strokeStyle = "#8a3a2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(128, 90, 15, 0.25, Math.PI - 0.25); ctx.stroke();
  ctx.fillStyle = "rgba(230,120,110,.35)"; ctx.beginPath(); ctx.arc(78, 86, 10, 0, 7); ctx.arc(178, 86, 10, 0, 7); ctx.fill();
  return tex(c, { clamp: true });
}

export function glowDot() { // soft round sprite for sparks and lights
  if (cache.dot) return cache.dot;
  const c = canvas(64), ctx = c.getContext("2d"), g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,255,255,.8)"); g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64); return (cache.dot = tex(c, { clamp: true }));
}
export function smokePuff() {
  if (cache.smoke) return cache.smoke;
  const S = 128, n = fbm(S, 31, [[4, 0.6], [8, 0.3], [16, 0.1]]), c = canvas(S), ctx = c.getContext("2d"), img = ctx.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const d = Math.hypot(x - S / 2, y - S / 2) / (S / 2); const a = Math.max(0, 1 - d) ** 1.5 * (0.5 + n[y * S + x]); const i = (y * S + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = Math.min(255, a * 255); }
  ctx.putImageData(img, 0, 0); return (cache.smoke = tex(c, { clamp: true }));
}

// Crowd stand seats texture (rows of seats with people colours baked in for far LOD)
export function seats() {
  if (cache.seats) return cache.seats;
  const c = canvas(256), ctx = c.getContext("2d"), r = rng(12);
  ctx.fillStyle = "#2a3242"; ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { ctx.fillStyle = "#3a4458"; ctx.fillRect(0, y, 256, 3); for (let x = 0; x < 256; x += 8) { ctx.fillStyle = ["#1d5fd6", "#2a76ff", "#c8d4e8"][Math.floor(r() * 3)]; ctx.fillRect(x + 1, y + 5, 6, 8); } }
  return (cache.seats = tex(c));
}

// Concrete/metal panels for buildings
export function panels(base = "#cfd6e0", seam = "#8d97a6", windows = false) {
  const c = canvas(256), ctx = c.getContext("2d"), r = rng(base.length * 7 + (windows ? 3 : 1));
  ctx.fillStyle = base; ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) { ctx.fillStyle = `rgba(0,0,0,${r() * 0.05})`; ctx.fillRect(r() * 256, r() * 256, 3, 3); }
  ctx.strokeStyle = seam; ctx.lineWidth = 2; for (let x = 0; x <= 256; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
  for (let y = 0; y <= 256; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  if (windows) for (let y = 20; y < 256; y += 128) for (let x = 8; x < 256; x += 64) { const gw = ctx.createLinearGradient(0, y, 0, y + 70); gw.addColorStop(0, "#9fc8ff"); gw.addColorStop(1, "#2b4f86"); ctx.fillStyle = gw; ctx.fillRect(x, y, 48, 70); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(x + 4, y + 4, 10, 62); }
  return tex(c);
}
