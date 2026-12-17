/* =========================================================
   Board Studio — board backgrounds and paper textures
   Everything is drawn on a <canvas>; the context is already
   scaled so 1 unit = 1 inch on the real board.
   Textures are small tiles made once and repeated.
   ========================================================= */
import { shade, mix, rgba } from "./color.js?v=3";

const tileCache = new Map();

function rand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

/* Make (once) a repeating tile. px = tile size in pixels, inches = size it covers on the board. */
function tile(key, px, inches, draw) {
  let t = tileCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = c.height = px;
    draw(c.getContext("2d"), px);
    t = { canvas: c, px, inches };
    tileCache.set(key, t);
    if (tileCache.size > 120) tileCache.delete(tileCache.keys().next().value);
  }
  return t;
}
function pattern(ctx, t) {
  const p = ctx.createPattern(t.canvas, "repeat");
  if (p && p.setTransform) p.setTransform(new DOMMatrix().scale(t.inches / t.px));
  return p;
}
function fillTile(ctx, x, y, w, h, t) {
  const p = pattern(ctx, t);
  if (!p) return;
  ctx.save(); ctx.fillStyle = p; ctx.fillRect(x, y, w, h); ctx.restore();
}

/* ---------- Texture tiles ---------- */
function fiberTile(color, strength = 1) {
  return tile("fiber" + color + strength, 256, 6, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    const r = rand(7);
    for (let i = 0; i < 2200; i++) {
      const v = r();
      g.fillStyle = v > 0.5 ? rgba("#ffffff", 0.06 * strength) : rgba("#000000", 0.05 * strength);
      g.fillRect(r() * n, r() * n, 1 + r() * 1.6, 1 + r() * 1.6);
    }
    g.strokeStyle = rgba(shade(color, -0.25), 0.18 * strength); g.lineWidth = 0.7;
    for (let i = 0; i < 70; i++) {
      const x = r() * n, y = r() * n, a = r() * Math.PI * 2, l = 3 + r() * 8;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
  });
}
function noiseTile(color, amt = 0.03) {
  return tile("noise" + color + amt, 160, 3, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    const r = rand(11);
    for (let i = 0; i < 1600; i++) {
      g.fillStyle = r() > 0.5 ? rgba("#ffffff", amt) : rgba("#000000", amt * 0.8);
      g.fillRect(r() * n, r() * n, 1, 1);
    }
  });
}
function graphTile(paper, line) {
  return tile("graph" + paper + line, 200, 2, (g, n) => {
    g.fillStyle = paper; g.fillRect(0, 0, n, n);
    const step = n / 8;
    g.strokeStyle = rgba(line, 0.35); g.lineWidth = 1;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * step + 0.5, 0); g.lineTo(i * step + 0.5, n); g.stroke(); g.beginPath(); g.moveTo(0, i * step + 0.5); g.lineTo(n, i * step + 0.5); g.stroke(); }
    g.strokeStyle = rgba(line, 0.7); g.lineWidth = 2;
    g.beginPath(); g.moveTo(1, 0); g.lineTo(1, n); g.moveTo(0, 1); g.lineTo(n, 1); g.stroke();
  });
}
function notebookTile(paper, line) {
  return tile("note" + paper + line, 120, 0.75, (g, n) => {
    g.fillStyle = paper; g.fillRect(0, 0, n, n);
    g.strokeStyle = rgba(line, 0.55); g.lineWidth = 2;
    g.beginPath(); g.moveTo(0, n - 1); g.lineTo(n, n - 1); g.stroke();
  });
}
function woodTile(color) {
  return tile("wood" + color, 512, 14, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    const r = rand(23);
    for (let i = 0; i < 90; i++) {
      const y = r() * n, a = 1 + r() * 3;
      g.strokeStyle = rgba(r() > 0.5 ? shade(color, -0.25) : shade(color, 0.15), 0.18 + r() * 0.15);
      g.lineWidth = 0.6 + r() * 1.4;
      g.beginPath(); g.moveTo(0, y);
      for (let x = 0; x <= n; x += 16) g.lineTo(x, y + Math.sin(x / (40 + i)) * a + Math.sin(x / 9) * 0.6);
      g.stroke();
    }
    for (let k = 0; k < 2; k++) {
      const cx = r() * n, cy = r() * n;
      g.strokeStyle = rgba(shade(color, -0.35), 0.3);
      for (let j = 1; j < 6; j++) { g.beginPath(); g.ellipse(cx, cy, j * 5, j * 2, 0, 0, Math.PI * 2); g.stroke(); }
    }
  });
}
function corrugatedTile(color) {
  return tile("kraft" + color, 200, 4, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    for (let x = 0; x < n; x += 10) {
      const gr = g.createLinearGradient(x, 0, x + 10, 0);
      gr.addColorStop(0, rgba("#000000", 0.05)); gr.addColorStop(0.5, rgba("#ffffff", 0.06)); gr.addColorStop(1, rgba("#000000", 0.05));
      g.fillStyle = gr; g.fillRect(x, 0, 10, n);
    }
    const r = rand(31);
    for (let i = 0; i < 900; i++) { g.fillStyle = rgba(r() > 0.5 ? "#5a3a1a" : "#ffffff", 0.05); g.fillRect(r() * n, r() * n, 1.4, 1.4); }
  });
}
function blueprintTile(color) {
  return tile("bp" + color, 240, 3, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    g.strokeStyle = "rgba(255,255,255,0.12)"; g.lineWidth = 1;
    for (let i = 0; i <= 12; i++) { const p = i * n / 12 + 0.5; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, n); g.moveTo(0, p); g.lineTo(n, p); g.stroke(); }
    g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(0.8, 0); g.lineTo(0.8, n); g.moveTo(0, 0.8); g.lineTo(n, 0.8); g.stroke();
  });
}
function spaceTile(color) {
  return tile("space" + color, 512, 10, (g, n) => {
    g.fillStyle = color; g.fillRect(0, 0, n, n);
    const r = rand(41);
    for (let i = 0; i < 260; i++) {
      const s = r(); g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.7})`;
      g.beginPath(); g.arc(r() * n, r() * n, s > 0.97 ? 1.8 : s > 0.85 ? 1.1 : 0.6, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 6; i++) {
      const x = r() * n, y = r() * n; g.strokeStyle = "rgba(255,255,255,0.7)"; g.lineWidth = 0.8;
      g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke();
    }
  });
}
function botanicalTile(bg, leaf) {
  return tile("bot" + bg + leaf, 300, 6, (g, n) => {
    g.fillStyle = bg; g.fillRect(0, 0, n, n);
    const r = rand(53);
    for (let i = 0; i < 14; i++) {
      const s = 10 + r() * 14, x = s + r() * (n - 2 * s), y = s + r() * (n - 2 * s - 4), a = r() * Math.PI * 2;
      g.save(); g.translate(x, y); g.rotate(a);
      g.fillStyle = rgba(leaf, 0.13 + r() * 0.08);
      g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.7, 0, 0, s); g.quadraticCurveTo(-s * 0.7, 0, 0, -s); g.fill();
      g.strokeStyle = rgba(leaf, 0.2); g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s + 4); g.stroke();
      g.restore();
      // wrap copies so tiles join seamlessly
    }
  });
}
function geoTile(bg, ink) {
  return tile("geo" + bg + ink, 240, 3, (g, n) => {
    g.fillStyle = bg; g.fillRect(0, 0, n, n);
    const pts = [[0.25, 0.3], [0.5, 0.18], [0.72, 0.36], [0.68, 0.66], [0.42, 0.74], [0.24, 0.58]].map(([a, b]) => [a * n, b * n]);
    g.strokeStyle = rgba(ink, 0.16); g.lineWidth = 3;
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(pts[2][0], pts[2][1]); g.lineTo(n * 0.92, n * 0.22); g.moveTo(pts[4][0], pts[4][1]); g.lineTo(n * 0.36, n * 0.93); g.stroke();
    g.fillStyle = rgba(ink, 0.2);
    pts.concat([[n * 0.92, n * 0.22], [n * 0.36, n * 0.93]]).forEach(([x, y], i) => { g.beginPath(); g.arc(x, y, i > 5 ? 9 : 6, 0, Math.PI * 2); g.fill(); });
  });
}
function dotsTile(bg, dot) {
  return tile("dots" + bg + dot, 120, 1.5, (g, n) => {
    g.fillStyle = bg; g.fillRect(0, 0, n, n); g.fillStyle = rgba(dot, 0.5);
    [[n * 0.25, n * 0.25], [n * 0.75, n * 0.75]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, n * 0.09, 0, Math.PI * 2); g.fill(); });
  });
}
function stripeTile(bg, stripe) {
  return tile("stripe" + bg + stripe, 120, 2, (g, n) => {
    g.fillStyle = bg; g.fillRect(0, 0, n, n); g.fillStyle = rgba(stripe, 0.22);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(n / 2, 0); g.lineTo(0, n / 2); g.fill();
    g.beginPath(); g.moveTo(n, 0); g.lineTo(n, n / 2); g.lineTo(n / 2, n); g.lineTo(0, n); g.fill();
  });
}
function ginghamTile(bg, c) {
  return tile("ging" + bg + c, 120, 1.6, (g, n) => {
    g.fillStyle = bg; g.fillRect(0, 0, n, n); g.fillStyle = rgba(c, 0.25);
    g.fillRect(0, 0, n / 2, n); g.fillRect(0, 0, n, n / 2);
  });
}

function metallic(ctx, x, y, w, h, c) {
  const gr = ctx.createLinearGradient(x, y, x + w, y + h);
  gr.addColorStop(0, shade(c, -0.15)); gr.addColorStop(0.3, shade(c, 0.45)); gr.addColorStop(0.5, shade(c, 0.05));
  gr.addColorStop(0.72, shade(c, 0.35)); gr.addColorStop(1, shade(c, -0.2));
  ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
  fillTile(ctx, x, y, w, h, noiseTile("rgba(0,0,0,0)", 0.025));
}

/* ---------- Board background materials ---------- */
export const MATERIALS = [
  { id: "white", name: "White foam board", colors: ["#ffffff"], fixed: true,
    draw: (ctx, x, y, w, h) => { ctx.fillStyle = "#fdfdfb"; ctx.fillRect(x, y, w, h); fillTile(ctx, x, y, w, h, noiseTile("#fdfdfb", 0.018)); } },
  { id: "black", name: "Black foam board", colors: ["#1e2220"], fixed: true,
    draw: (ctx, x, y, w, h) => { ctx.fillStyle = "#1e2220"; ctx.fillRect(x, y, w, h); fillTile(ctx, x, y, w, h, noiseTile("#1e2220", 0.03)); } },
  { id: "color", name: "Colored poster board", colors: ["#2f6fc4"],
    draw: (ctx, x, y, w, h, c) => { ctx.fillStyle = c[0]; ctx.fillRect(x, y, w, h); fillTile(ctx, x, y, w, h, noiseTile(c[0], 0.02)); } },
  { id: "construction", name: "Construction paper", colors: ["#2e7d4a"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, fiberTile(c[0], 1.2)) },
  { id: "cardstock", name: "Cardstock", colors: ["#fff8e1"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, noiseTile(c[0], 0.03)) },
  { id: "kraft", name: "Kraft cardboard", colors: ["#c49a6c"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, corrugatedTile(c[0])) },
  { id: "graph", name: "Graph paper", colors: ["#fbfdff", "#5b8fd1"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, graphTile(c[0], c[1])) },
  { id: "notebook", name: "Notebook paper", colors: ["#fffef8", "#7fb0e0"],
    draw: (ctx, x, y, w, h, c) => {
      fillTile(ctx, x, y, w, h, notebookTile(c[0], c[1]));
      ctx.strokeStyle = rgba("#e05a5a", 0.6); ctx.lineWidth = 0.05; ctx.beginPath();
      [x + 1.6, x + 13.6, x + 37.6].forEach(px => { if (px < x + w) { ctx.moveTo(px, y); ctx.lineTo(px, y + h); } }); ctx.stroke();
    } },
  { id: "wood", name: "Light wood", colors: ["#d9b37c"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, woodTile(c[0])) },
  { id: "blueprint", name: "Blueprint", colors: ["#1f4f8f"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, blueprintTile(c[0])) },
  { id: "space", name: "Outer space", colors: ["#141a3a"],
    draw: (ctx, x, y, w, h, c) => {
      fillTile(ctx, x, y, w, h, spaceTile(c[0]));
      const gr = ctx.createRadialGradient(x + w * 0.7, y + h * 0.3, 1, x + w * 0.7, y + h * 0.3, w * 0.6);
      gr.addColorStop(0, "rgba(120,90,200,0.25)"); gr.addColorStop(1, "rgba(120,90,200,0)");
      ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
    } },
  { id: "botanical", name: "Botanical leaves", colors: ["#f3f8f4", "#2e7d4a"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, botanicalTile(c[0], c[1])) },
  { id: "geometric", name: "Molecule hexagons", colors: ["#f4f7fb", "#2f6fc4"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, geoTile(c[0], c[1])) },
  { id: "dots", name: "Polka dots", colors: ["#fff8e1", "#f5c431"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, dotsTile(c[0], c[1])) },
  { id: "stripes", name: "Diagonal stripes", colors: ["#ffffff", "#2e7d4a"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, stripeTile(c[0], c[1])) },
  { id: "gingham", name: "Gingham", colors: ["#ffffff", "#c6362c"],
    draw: (ctx, x, y, w, h, c) => fillTile(ctx, x, y, w, h, ginghamTile(c[0], c[1])) },
  { id: "metallic", name: "Metallic paper", colors: ["#c9a43a"],
    draw: (ctx, x, y, w, h, c) => metallic(ctx, x, y, w, h, c[0]) },
  { id: "gradient", name: "Soft color fade", colors: ["#e6f2e9", "#a9cdf0"],
    draw: (ctx, x, y, w, h, c) => { const g = ctx.createLinearGradient(x, y, x, y + h); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); } }
];
export const MATERIAL_BY_ID = Object.fromEntries(MATERIALS.map(m => [m.id, m]));

export function drawBackground(ctx, bg, x, y, w, h) {
  const m = MATERIAL_BY_ID[bg.material] || MATERIALS[0];
  const c = [bg.color || m.colors[0], bg.color2 || m.colors[1] || m.colors[0]];
  m.draw(ctx, x, y, w, h, m.fixed ? m.colors : c);
}

/* ---------- Section paper fills ---------- */
export const PAPERS = [
  { id: "solid", name: "Plain" }, { id: "construction", name: "Construction paper" }, { id: "cardstock", name: "Cardstock" },
  { id: "notebook", name: "Notebook paper" }, { id: "graph", name: "Graph paper" }, { id: "kraft", name: "Kraft paper" },
  { id: "metallic", name: "Metallic" }, { id: "none", name: "See-through" }
];
export function fillPaper(ctx, paper, color, x, y, w, h) {
  switch (paper) {
    case "none": return;
    case "construction": fillTile(ctx, x, y, w, h, fiberTile(color, 1)); return;
    case "cardstock": fillTile(ctx, x, y, w, h, noiseTile(color, 0.025)); return;
    case "notebook": fillTile(ctx, x, y, w, h, notebookTile(color, "#7fb0e0")); return;
    case "graph": fillTile(ctx, x, y, w, h, graphTile(color, "#5b8fd1")); return;
    case "kraft": fillTile(ctx, x, y, w, h, fiberTile(mix(color, "#c49a6c", 0.55), 0.9)); return;
    case "metallic": metallic(ctx, x, y, w, h, color); return;
    default: ctx.fillStyle = color; ctx.fillRect(x, y, w, h);
  }
}
