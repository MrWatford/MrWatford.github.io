// Builds a dense foliage atlas in memory from the Poly Haven leaf and bark photos (CC0):
// three quarters hold leafy branch sprays, the last quarter (u > 0.5, v < 0.5) holds bark.
// Mipmaps keep the same leaf coverage, so distant trees do not go thin and see-through.
import * as THREE from '../../lib/three.module.min.js';

// single leaves in the photo (1024 px): centre x, y, half length, half width, angle in degrees (stem end on the right)
const LEAVES = [[125, 97, 64, 34, 22], [107, 240, 74, 40, -20], [310, 218, 58, 28, 0], [302, 326, 52, 31, 20], [137, 373, 70, 42, -8], [328, 468, 76, 41, 4], [345, 594, 72, 42, -12], [120, 658, 74, 40, -20], [152, 790, 70, 42, -12], [348, 825, 72, 40, 5], [370, 948, 74, 43, -5], [136, 930, 55, 33, -8]];
const img = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
function rng(s) { s >>>= 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export const LEAF_CELLS = [[0, 0.5], [0.5, 0.5], [0, 0]]; // lower-left uv of each spray (each 0.5 wide)
export const BARK_CELL = [0.52, 0.02, 0.46]; // u, v, size

export async function foliageAtlas(leafUrl, barkUrl, size = 1024, anisotropy = 4) {
  const [leaf, bark] = await Promise.all([img(leafUrl), img(barkUrl)]);
  // cut each leaf out along a clean leaf outline (the photo's own mask has stray streaks)
  const cut = LEAVES.map(([cx, cy, a, b, deg]) => {
    const c = document.createElement('canvas'); c.width = Math.ceil(a * 2); c.height = Math.ceil(b * 2); const x = c.getContext('2d');
    x.translate(a, b); x.beginPath(); x.moveTo(-a, 0); x.bezierCurveTo(-a * 0.6, -b * 1.2, a * 0.45, -b * 1.15, a, 0); x.bezierCurveTo(a * 0.45, b * 1.15, -a * 0.6, b * 1.2, -a, 0); x.clip();
    x.rotate(-deg * Math.PI / 180); x.drawImage(leaf, -cx, -cy); return c;
  });
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d', { willReadFrequently: true }); const S = size / 2;
  [[0, 0], [S, 0], [0, S]].forEach(([ox, oy], cell) => {
    const R = rng(77 + cell * 131); g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, S - 4, S - 4); g.clip(); g.translate(ox + S / 2, oy + S - 4); g.scale(S / 512, S / 512);
    // twigs: one main stem and side shoots, leaves gathered along them
    const spots = []; const stem = [];
    const shoot = (x, y, a, len, w, depth) => { const n = Math.ceil(len / 11); const pts = [[x, y]];
      for (let i = 0; i < n; i++) { a += (R() - 0.5) * 0.22; x += Math.sin(a) * 11; y -= Math.cos(a) * 11; pts.push([x, y]); const f = i / n;
        if (depth || f > 0.25) for (const sd of [-1, 1]) if (R() < 0.8) spots.push([x, y, a + sd * (0.7 + R() * 0.7), R()]);
        if (depth < 2 && i > 1 && R() < (depth ? 0.22 : 0.6)) shoot(x, y, a + (R() < 0.5 ? -1 : 1) * (0.55 + R() * 0.6), len * (0.5 - depth * 0.12) * (1.15 - f * 0.6), w * 0.55, depth + 1); }
      spots.push([x, y, a, R()]); stem.push([pts, w]); };
    shoot(0, 0, (R() - 0.5) * 0.15, 430, 6, 0);
    if (cell !== 1) { shoot(0, -40, -0.75, 290, 4, 1); shoot(0, -40, 0.75, 290, 4, 1); }
    g.lineCap = 'round'; g.strokeStyle = '#4a4128'; stem.forEach(([p, w]) => { g.lineWidth = w; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); });
    spots.sort((p, q) => p[3] - q[3]);
    spots.forEach(([x, y, a, z]) => { const L = cut[Math.floor(R() * cut.length)], len = 19 + R() * 13, k = len / L.width; g.save(); g.translate(x, y); g.rotate(a - Math.PI / 2 + Math.PI);
      g.filter = `brightness(${(0.55 + z * 0.7).toFixed(2)}) saturate(1.1)`; g.scale(1, 0.75 + R() * 0.35); g.drawImage(L, -len, -L.height * k / 2, len, L.height * k); g.restore(); });
    g.restore();
  });
  g.drawImage(bark, S, S, S, S);

  let w = size, d = g.getImageData(0, 0, size, size).data;
  // average leaf colour behind the gaps, so edges never pick up a dark or pale rim
  let r0 = 0, g0 = 0, b0 = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && !((i / 4) % size >= S && Math.floor(i / 4 / size) >= S)) { r0 += d[i]; g0 += d[i + 1]; b0 += d[i + 2]; n++; }
  r0 /= n; g0 /= n; b0 /= n;
  let base = new Uint8Array(d.length); // flipped so v = 0 is the bottom
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const s = (y * w + x) * 4, t = ((w - 1 - y) * w + x) * 4, a = d[s + 3] / 255; base[t] = d[s] * a + r0 * (1 - a); base[t + 1] = d[s + 1] * a + g0 * (1 - a); base[t + 2] = d[s + 2] * a + b0 * (1 - a); base[t + 3] = d[s + 3]; }
  const CUT = 0.45 * 255, cover = (p, k) => { let c = 0; for (let i = 3; i < p.length; i += 4) if (p[i] * k > CUT) c++; return c / (p.length / 4); };
  const want = cover(base, 1), mips = [{ data: base, width: w, height: w }]; let cur = base;
  while (w > 1) { const h = w >> 1, o = new Uint8Array(h * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) for (let c = 0; c < 4; c++) { const i = (y * 2 * w + x * 2) * 4 + c; o[(y * h + x) * 4 + c] = (cur[i] + cur[i + 4] + cur[i + w * 4] + cur[i + w * 4 + 4]) / 4; }
    cur = o; w = h; const out = o.slice(); let lo = 0.5, hi = 6; for (let k = 0; k < 9; k++) { const m = (lo + hi) / 2; if (cover(o, m) < want) lo = m; else hi = m; }
    for (let i = 3; i < out.length; i += 4) out[i] = Math.min(255, out[i] * hi); mips.push({ data: out, width: w, height: w }); }
  const t = new THREE.DataTexture(base, size, size, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = anisotropy; t.needsUpdate = true; return t;
}
