/* =========================================================
   Board Studio — decoration library (recolorable SVG)
   Each item: { id, name, cat, tags, ratio, colors, draw(w, h, c) }
   draw() returns inner SVG markup for viewBox "0 0 w h", where the
   shorter side is 100. c[0] main, c[1] secondary, c[2] accent.
   Borders, frames, tape, dividers and banners compute their geometry
   from w and h so they never look stretched.
   ========================================================= */

/* ---------- palette ---------- */
const P = {
  forest: "#12301e", g900: "#163d24", g700: "#2e7d4a", g600: "#36905a", g500: "#43a267",
  g200: "#cfe6d6", g100: "#e6f2e9", g50: "#f3f8f4", y: "#f5c431", y50: "#fff8e1",
  blue: "#2f6fc4", red: "#c6362c", wall: "#f8eed6", stripe: "#f1e3c3", wood: "#c98a4b",
  woodD: "#a86f38", ctr: "#26292b", bg: "#fbf8f1", ink: "#222a24", muted: "#5c6a60"
};
const OL = "#163d24";          // outline ink
const WH = "#ffffff";
const METAL = "#c9d2cd";       // neutral metal grey

/* ---------- small helpers ---------- */
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hexRGB(c) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(c || "").trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, "$&$&");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const A = hexRGB(a), B = hexRGB(b);
  if (!A || !B) return a;
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
const dk = (c, t = 0.25) => mix(c, "#000000", t);
const lt = (c, t = 0.45) => mix(c, "#ffffff", t);
const D2R = Math.PI / 180;
const pts = a => a.map(p => p[0] + "," + p[1]).join(" ");
const polyD = a => "M" + a.map(p => p[0] + " " + p[1]).join("L") + "Z";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function fit(w, h, vw, vh, inner) {
  const k = Math.min(w / vw, h / vh);
  return `<g transform="translate(${(w - vw * k) / 2} ${(h - vh * k) / 2}) scale(${k})">${inner}</g>`;
}
/* draw along the long side: fn(L, T) is drawn horizontally, rotated when the box is tall */
function along(w, h, fn) {
  return w >= h ? fn(w, h, false) : `<g transform="translate(${w} 0) rotate(90)">${fn(h, w, true)}</g>`;
}
/* same motif in all four corners (motif drawn for the top-left corner) */
function corners4(w, h, inner) {
  return `<g>${inner}</g><g transform="translate(${w} 0) scale(-1 1)">${inner}</g>` +
    `<g transform="translate(${w} ${h}) scale(-1 -1)">${inner}</g><g transform="translate(0 ${h}) scale(1 -1)">${inner}</g>`;
}
/* shadowed group: mk(k) where k maps a colour (shadow pass maps everything to OL) */
const shd = (mk, dx = 2, dy = 3, op = 0.16) =>
  `<g opacity="${op}" transform="translate(${dx} ${dy})">${mk(() => OL)}</g>${mk(x => x)}`;
const shadowD = (d, dx = 2.5, dy = 3.5, op = 0.18) =>
  `<path d="${d}" fill="${OL}" opacity="${op}" fill-rule="evenodd" transform="translate(${dx} ${dy})"/>`;

const rectD = (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;
function rrect(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  if (r <= 0) return rectD(x, y, w, h);
  return `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}
const ellD = (cx, cy, rx, ry) => `M${cx - rx} ${cy}A${rx} ${ry} 0 1 0 ${cx + rx} ${cy}A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
const dot = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

function roundPoly(Pp, r) {
  const n = Pp.length; let d = "";
  for (let i = 0; i < n; i++) {
    const a = Pp[(i - 1 + n) % n], b = Pp[i], c = Pp[(i + 1) % n];
    const l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1;
    const rr = Math.min(r, l1 / 2, l2 / 2);
    const p1 = [b[0] + (a[0] - b[0]) * rr / l1, b[1] + (a[1] - b[1]) * rr / l1];
    const p2 = [b[0] + (c[0] - b[0]) * rr / l2, b[1] + (c[1] - b[1]) * rr / l2];
    d += (i ? "L" : "M") + p1[0] + " " + p1[1] + "Q" + b[0] + " " + b[1] + " " + p2[0] + " " + p2[1];
  }
  return d + "Z";
}
function starPts(cx, cy, R, r, n, rot = -90, sx = 1, sy = 1) {
  const out = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R, a = (rot + i * 180 / n) * D2R;
    out.push([cx + Math.cos(a) * rad * sx, cy + Math.sin(a) * rad * sy]);
  }
  return out;
}
const starD = (cx, cy, R, r = R * 0.45, n = 5, rot = -90) => polyD(starPts(cx, cy, R, r, n, rot));
function hexPts(x0, y0, x1, y1) {
  const q = Math.min((y1 - y0) * 0.2887, (x1 - x0) * 0.45), cy = (y0 + y1) / 2;
  return [[x0, cy], [x0 + q, y0], [x1 - q, y0], [x1, cy], [x1 - q, y1], [x0 + q, y1]];
}
/* bumps around an ellipse (clouds, scallops). flatY flattens the bottom. */
function bumpyD(cx, cy, rx, ry, n, bulge = 0.56, rot = 0, flatY = null) {
  let d = "", prev = null;
  for (let i = 0; i <= n; i++) {
    const a = (rot + i * 360 / n) * D2R;
    let p = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    if (flatY !== null && p[1] > flatY) p[1] = flatY;
    if (!prev) d += `M${p[0]} ${p[1]}`;
    else { const r = Math.hypot(p[0] - prev[0], p[1] - prev[1]) * bulge; d += `A${r} ${r} 0 0 1 ${p[0]} ${p[1]}`; }
    prev = p;
  }
  return d + "Z";
}
/* the four sides of an inset rectangle, clockwise: [x, y, dx, dy, outX, outY, length] */
function sides(w, h, m) {
  return [[m, m, 1, 0, 0, -1, w - 2 * m], [w - m, m, 0, 1, 1, 0, h - 2 * m],
    [w - m, h - m, -1, 0, 0, 1, w - 2 * m], [m, h - m, 0, -1, -1, 0, h - 2 * m]];
}
/* call fn at evenly spaced points round the rectangle */
function walk(w, h, m, step, fn, offset = 0) {
  let out = "";
  sides(w, h, m).forEach(([x, y, dx, dy, ox, oy, L], k) => {
    const n = Math.max(1, Math.round(L / step)), s = L / n;
    for (let i = 0; i < n; i++) { const t = (i + offset) * s; out += fn(x + dx * t, y + dy * t, dx, dy, ox, oy, s, i, k); }
  });
  return out;
}
/* evenly spaced points along each side, keeping clear of the corners */
function walkIn(w, h, m, step, clear, fn) {
  let out = "";
  sides(w, h, m).forEach(([x, y, dx, dy, ox, oy, L], k) => {
    const span = L - 2 * clear; if (span <= 0) return;
    const n = Math.max(1, Math.round(span / step));
    for (let i = 0; i < n; i++) { const t = clear + span * (i + 0.5) / n; out += fn(x + dx * t, y + dy * t, dx, dy, ox, oy, span / n, i, k); }
  });
  return out;
}
function scallopPath(w, h, m, step) {
  let d = `M${m} ${m}`;
  for (const [x, y, dx, dy, , , L] of sides(w, h, m)) {
    const n = Math.max(1, Math.round(L / step)), s = L / n;
    for (let i = 1; i <= n; i++) d += `A${s / 2} ${s / 2} 0 0 1 ${x + dx * s * i} ${y + dy * s * i}`;
  }
  return d + "Z";
}
function zigPath(w, h, m, step, amp) {
  let d = `M${m} ${m}`;
  for (const [x, y, dx, dy, ox, oy, L] of sides(w, h, m)) {
    const n = Math.max(1, Math.round(L / step)), s = L / n;
    for (let i = 1; i <= n; i++) {
      d += `L${x + dx * s * (i - 0.5) + ox * amp} ${y + dy * s * (i - 0.5) + oy * amp}L${x + dx * s * i} ${y + dy * s * i}`;
    }
  }
  return d + "Z";
}
/* jagged (torn) outline: mask says which sides tear */
function jagPts(w, h, m, step, amp, seed, mask = [1, 1, 1, 1]) {
  const R = rng(seed), out = [];
  sides(w, h, m).forEach(([x, y, dx, dy, ox, oy, L], k) => {
    const n = Math.max(1, Math.round(L / step)), s = L / n;
    for (let i = 0; i < n; i++) {
      const t = i * s, a = mask[k] ? (R() * 2 - 1) * amp * (i === 0 ? 0.3 : 1) : 0;
      out.push([x + dx * t + ox * a, y + dy * t + oy * a, ox, oy, k]);
    }
  });
  return out;
}
const jagGrow = (Pp, amt, seed, mask = [1, 1, 1, 1]) => {
  const R = rng(seed);
  return Pp.map(p => { const g = mask[p[4]] ? amt * (0.5 + R()) : 0; return [p[0] + p[2] * g, p[1] + p[3] * g]; });
};
/* evenly dashed straight line */
function dashLine(x1, y1, x2, y2, dash, gap, attrs) {
  const L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round((L + gap) / (dash + gap)));
  const g = n > 1 ? (L - n * dash) / (n - 1) : L;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-dasharray="${dash} ${Math.max(0.5, g)}" ${attrs}/>`;
}
/* Sutherland-Hodgman clip of a polygon to a rectangle */
function clipRect(poly, x0, y0, x1, y1) {
  const tests = [
    [p => p[0] >= x0, (a, b) => [x0, a[1] + (x0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
    [p => p[0] <= x1, (a, b) => [x1, a[1] + (x1 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
    [p => p[1] >= y0, (a, b) => [a[0] + (y0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y0]],
    [p => p[1] <= y1, (a, b) => [a[0] + (y1 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), y1]]
  ];
  for (const [inside, inter] of tests) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const cur = poly[i], prev = poly[(i + poly.length - 1) % poly.length];
      if (inside(cur)) { if (!inside(prev)) out.push(inter(prev, cur)); out.push(cur); }
      else if (inside(prev)) out.push(inter(prev, cur));
    }
    poly = out;
    if (!poly.length) break;
  }
  return poly;
}
/* diagonal stripes clipped to a rectangle, as one path */
function diagStripes(x0, y0, x1, y1, period, width, slant) {
  let d = "";
  const hgt = y1 - y0;
  for (let x = x0 - hgt * Math.abs(slant) - period; x < x1 + period; x += period) {
    const poly = clipRect([[x, y0], [x + width, y0], [x + width + hgt * slant, y1], [x + hgt * slant, y1]], x0, y0, x1, y1);
    if (poly.length > 2) d += polyD(poly);
  }
  return d;
}
/* arrow head (filled triangle) at tip, pointing along ang */
function headAt(tx, ty, ang, len, wid) {
  const ca = Math.cos(ang), sa = Math.sin(ang), bx = tx - ca * len, by = ty - sa * len;
  return { pts: [[tx, ty], [bx - sa * wid, by + ca * wid], [bx + sa * wid, by - ca * wid]], bx, by, ca, sa };
}
const headM = (hd, col) => `<polygon points="${pts(hd.pts)}" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
/* curve point on a quadratic */
const qPt = (p0, p1, p2, t) => [(1 - t) * (1 - t) * p0[0] + 2 * t * (1 - t) * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * t * (1 - t) * p1[1] + t * t * p2[1]];
const qTan = (p0, p1, p2, t) => Math.atan2(2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]));
/* leaf shape at origin pointing +x, length 1 (scale it) */
const leafAt = (x, y, ang, len, col, vein) =>
  `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${len})"><path d="M0 0C.25 -.38 .7 -.36 1 0C.7 .36 .25 .38 0 0Z" fill="${col}"/>` +
  (vein ? `<path d="M.08 0H.8" stroke="${vein}" stroke-width="${0.06}" stroke-linecap="round"/>` : "") + `</g>`;
/* a wavy stem from p0 to p1 with leaves */
function vineSeg(x0, y0, x1, y1, amp, half, stemCol, leafCol, berryCol, leafLen) {
  const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L, nx = -dy, ny = dx;
  const n = Math.max(2, Math.round(L / half)), s = L / n;
  let d = `M${x0} ${y0}`, leaves = "", berries = "";
  const ang = Math.atan2(dy, dx) / D2R;
  for (let i = 0; i < n; i++) {
    const sg = i % 2 ? -1 : 1;
    const cx = x0 + dx * s * (i + 0.5) + nx * amp * 2 * sg, cy = y0 + dy * s * (i + 0.5) + ny * amp * 2 * sg;
    const ex = x0 + dx * s * (i + 1), ey = y0 + dy * s * (i + 1);
    d += `Q${cx} ${cy} ${ex} ${ey}`;
    const px = x0 + dx * s * (i + 0.5) + nx * amp * sg, py = y0 + dy * s * (i + 0.5) + ny * amp * sg;
    leaves += leafAt(px, py, ang + sg * 50 + (i % 4 < 2 ? 0 : 180) * 0, leafLen, i % 3 === 2 && berryCol ? leafCol : leafCol, null);
    if (berryCol && i % 3 === 1) berries += dot(px - nx * amp * sg * 2.2, py - ny * amp * sg * 2.2, leafLen * 0.18);
  }
  return { stem: d, leaves, berries };
}
/* mini lab glassware for chains/dividers (centred at x,y, about 16 tall) */
function miniFlask(x, y, liq) {
  return `<path d="M${x - 2.2} ${y - 7.5}H${x + 2.2}V${y - 2.8}L${x + 6.2} ${y + 5.4}Q${x + 6.8} ${y + 7.5} ${x + 4.8} ${y + 7.5}H${x - 4.8}Q${x - 6.8} ${y + 7.5} ${x - 6.2} ${y + 5.4}L${x - 2.2} ${y - 2.8}Z" fill="${WH}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>` +
    `<path d="M${x - 3.9} ${y + 1.8}H${x + 3.9}L${x + 5.5} ${y + 5.3}Q${x + 5.8} ${y + 6.5} ${x + 4.6} ${y + 6.5}H${x - 4.6}Q${x - 5.8} ${y + 6.5} ${x - 5.5} ${y + 5.3}Z" fill="${liq}"/>` +
    `<path d="M${x - 3.2} ${y - 7.5}H${x + 3.2}" stroke="${OL}" stroke-width="1.3" stroke-linecap="round"/>`;
}
function miniTube(x, y, liq) {
  return `<path d="M${x - 3} ${y - 8}V${y + 4.5}A3 3 0 0 0 ${x + 3} ${y + 4.5}V${y - 8}" fill="${WH}" stroke="${OL}" stroke-width="1.3"/>` +
    `<path d="M${x - 2.35} ${y - 0.5}H${x + 2.35}V${y + 4.5}A2.35 2.35 0 0 1 ${x - 2.35} ${y + 4.5}Z" fill="${liq}"/>` +
    `<path d="M${x - 4.2} ${y - 8}H${x + 4.2}" stroke="${OL}" stroke-width="1.3" stroke-linecap="round"/>`;
}

/* =========================================================
   SHAPES
   ========================================================= */
const SP = 6;
function shapeItem(id, name, tags, ratio, colors, dfn, opt = {}) {
  return {
    id, name, cat: "shapes", tags, ratio, colors,
    draw: (w, h, c) => {
      const d = dfn(w, h);
      let s = shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round" fill-rule="evenodd"/>`;
      if (opt.inner !== false) {
        const ins = opt.ins || 8, bw = w - 2 * SP, bh = h - 2 * SP;
        const sx = 1 - 2 * ins / bw, sy = 1 - 2 * ins / bh;
        s += `<path d="${d}" fill="none" stroke="${c[1]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"` +
          (opt.inner === "dots" ? ` stroke-dasharray="0.1 6.5"` : opt.inner === "dash" ? ` stroke-dasharray="8 6"` : "") +
          ` transform="translate(${w / 2} ${h / 2}) scale(${sx} ${sy}) translate(${-w / 2} ${-h / 2})"/>`;
      }
      if (opt.gloss) {
        const g = opt.gloss(w, h);
        s += `<path d="${g}" fill="${WH}" opacity="0.32"/>`;
      }
      return s;
    }
  };
}
const glossTL = (w, h) => {
  const x0 = SP + (w - 2 * SP) * 0.16, y0 = SP + (h - 2 * SP) * 0.3, x1 = SP + (w - 2 * SP) * 0.34, y1 = SP + (h - 2 * SP) * 0.15;
  return `M${x0} ${y0}Q${x0} ${y1} ${x1} ${y1}Q${x0 + (x1 - x0) * 0.35} ${y1 + (y0 - y1) * 0.35} ${x0} ${y0}Z`;
};

const shapes = [
  shapeItem("shape-circle", "Circle", ["circle", "round", "dot", "oval"], 1, [P.g700, P.g200],
    (w, h) => ellD(w / 2, h / 2, w / 2 - SP, h / 2 - SP), { inner: "dots", gloss: glossTL }),
  shapeItem("shape-rounded-square", "Rounded square", ["square", "rectangle", "box", "card"], 1, [P.blue, "#cfe0f5"],
    (w, h) => rrect(SP, SP, w - 2 * SP, h - 2 * SP, 18), { inner: "dash" }),
  shapeItem("shape-star", "Star", ["star", "five point"], 1, [P.y, P.y50],
    (w, h) => { const ry = (h - 2 * SP) / 1.809, rx = (w - 2 * SP) / 1.902; return roundPoly(starPts(w / 2, SP + ry, 1, 0.48, 5, -90, rx, ry), 3); },
    { ins: 10 }),
  shapeItem("shape-hexagon", "Hexagon", ["hexagon", "honeycomb", "six sides", "chemistry"], 1.15, [P.g500, P.g100],
    (w, h) => roundPoly(hexPts(SP, SP, w - SP, h - SP), 6), { inner: "solid" }),
  shapeItem("shape-triangle", "Triangle", ["triangle", "three sides", "prism"], 1.1, [P.red, "#f6d2ce"],
    (w, h) => roundPoly([[w / 2, SP], [w - SP, h - SP], [SP, h - SP]], 8), { ins: 12 }),
  shapeItem("shape-diamond", "Diamond", ["diamond", "rhombus", "kite"], 1, [P.blue, P.y],
    (w, h) => roundPoly([[w / 2, SP], [w - SP, h / 2], [w / 2, h - SP], [SP, h / 2]], 7), { ins: 12, inner: "dots" }),
  shapeItem("shape-speech-bubble", "Speech bubble", ["speech", "talk", "bubble", "quote", "callout"], 1.3, [WH, P.g200],
    (w, h) => {
      const x0 = SP, y0 = SP, x1 = w - SP, T = 18, y1 = h - SP - T, r = Math.min(16, (x1 - x0) / 2, (y1 - y0) / 2);
      const t1 = x0 + Math.max(r + 2, (x1 - x0) * 0.2), t2 = t1 + 20, tx = t1 - 4;
      return `M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${t2}L${tx} ${h - SP}L${t1} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`;
    }, { inner: false, gloss: (w, h) => { const x = SP + 10, y = SP + 22; return `M${x} ${y}Q${x} ${SP + 9} ${x + 16} ${SP + 9}Q${x + 5} ${SP + 13} ${x} ${y}Z`; } }),
  shapeItem("shape-thought-cloud", "Thought cloud", ["thought", "cloud", "think", "idea", "wonder"], 1.4, [WH, P.g200],
    (w, h) => {
      const bw = w - 2 * SP, bh = h - 2 * SP - 20, rx = bw / 2 - 10, ry = bh / 2 - 10;
      const n = Math.max(8, Math.round(Math.PI * (rx + ry) / 30));
      return bumpyD(w / 2, SP + bh / 2, rx, ry, n, 0.56, 200) +
        ellD(SP + bw * 0.22, h - SP - 12, 7, 6) + ellD(SP + bw * 0.13, h - SP - 3.5, 4, 3.5);
    }, { inner: false }),
  shapeItem("shape-burst", "Starburst", ["burst", "starburst", "pow", "explosion", "seal"], 1, [P.y, P.red],
    (w, h) => polyD(starPts(w / 2, h / 2, 1, 0.8, 16, -90, (w - 2 * SP) / 2, (h - 2 * SP) / 2)), { ins: 14, inner: "dash" }),
  shapeItem("shape-pill", "Pill", ["pill", "capsule", "rounded", "button"], 2.2, [P.g600, P.g100],
    (w, h) => rrect(SP, SP, w - 2 * SP, h - 2 * SP, (Math.min(w, h) - 2 * SP) / 2), { inner: "solid", gloss: glossTL }),
  {
    id: "shape-ring", name: "Ring", cat: "shapes", tags: ["ring", "donut", "circle", "outline", "orbit"], ratio: 1, colors: [P.blue, P.y50],
    draw: (w, h, c) => {
      const rx = w / 2 - SP, ry = h / 2 - SP, t = 20;
      const d = ellD(w / 2, h / 2, rx, ry) + ellD(w / 2, h / 2, rx - t, ry - t);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="2.5"/>` +
        `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${rx - t / 2}" ry="${ry - t / 2}" fill="none" stroke="${c[1]}" stroke-width="2.6" stroke-dasharray="0.1 7" stroke-linecap="round"/>`;
    }
  },
  shapeItem("shape-half-circle", "Half circle", ["half circle", "semicircle", "dome", "arch", "protractor"], 2, [P.y, P.y50],
    (w, h) => `M${SP} ${h - SP}A${(w - 2 * SP) / 2} ${h - 2 * SP} 0 0 1 ${w - SP} ${h - SP}Z`, { ins: 10, inner: "dash" }),
  shapeItem("shape-arrow-block", "Block arrow", ["arrow", "block", "direction", "next"], 2, [P.g700, P.g200],
    (w, h) => {
      const cy = h / 2, sh = (h - 2 * SP) * 0.24, hl = Math.min((h - 2 * SP) * 0.75, (w - 2 * SP) * 0.5);
      return roundPoly([[SP, cy - sh], [w - SP - hl, cy - sh], [w - SP - hl, SP], [w - SP, cy], [w - SP - hl, h - SP], [w - SP - hl, cy + sh], [SP, cy + sh]], 4);
    }, { inner: false }),
  shapeItem("shape-scalloped-circle", "Scalloped circle", ["scallop", "circle", "badge", "seal", "flower"], 1, [P.red, P.y50],
    (w, h) => bumpyD(w / 2, h / 2, w / 2 - SP - 5, h / 2 - SP - 5, 18, 0.56), { ins: 13, inner: "dots" })
];

/* =========================================================
   ARROWS
   ========================================================= */
function strokeArrow(id, name, tags, ratio, colors, build) {
  return { id, name, cat: "arrows", tags, ratio, colors, draw: (w, h, c) => shd(k => build(w, h, c, k), 2, 3, 0.15) };
}
const sPath = (d, col, sw, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
function curveTo(start, cp1, tip, angDeg, ext, hl, hw) {
  const a = angDeg * D2R, hd = headAt(tip[0], tip[1], a, hl, hw);
  const bx = hd.bx + hd.ca * 2, by = hd.by + hd.sa * 2;
  const cp2 = [hd.bx - hd.ca * ext, hd.by - hd.sa * ext];
  return { d: `M${start[0]} ${start[1]}C${cp1[0]} ${cp1[1]} ${cp2[0]} ${cp2[1]} ${bx} ${by}`, hd };
}
const arrows = [
  strokeArrow("arrow-straight", "Straight arrow", ["arrow", "straight", "right", "point"], 3, [P.g700, P.g200],
    (w, h, c, k) => {
      const y = h / 2, hd = headAt(w - 8, y, 0, 26, 17);
      return sPath(`M10 ${y}H${hd.bx + 2}`, k(c[0]), 11) + headM(hd, k(c[0])) +
        sPath(`M14 ${y - 1.8}H${hd.bx - 6}`, k(c[1]), 2.6, `opacity="0.85"`);
    }),
  strokeArrow("arrow-curved", "Curved arrow", ["arrow", "curve", "arc", "bend"], 1.6, [P.blue, P.y],
    (w, h, c, k) => {
      const a = curveTo([12, h - 14], [w * 0.22, 6], [w - 10, h * 0.66], 62, h * 0.4, 24, 16);
      return sPath(a.d, k(c[0]), 10) + headM(a.hd, k(c[0])) + `<circle cx="12" cy="${h - 14}" r="7" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="3"/>`;
    }),
  strokeArrow("arrow-swoop", "Hand-drawn swoop", ["arrow", "loop", "swoop", "sketch", "hand drawn"], 2.2, [P.red, P.red],
    (w, h, c, k) => {
      const tip = [w - 10, h * 0.26], a = -32 * D2R, ca = Math.cos(a), sa = Math.sin(a);
      const B = [tip[0] - ca * 4, tip[1] - sa * 4], cp2 = [B[0] - ca * w * 0.18, B[1] - sa * w * 0.18];
      const d = `M10 ${h * 0.7}C${w * 0.2} ${h * 0.96} ${w * 0.42} ${h * 0.92} ${w * 0.47} ${h * 0.55}C${w * 0.51} ${h * 0.14} ${w * 0.31} ${h * 0.12} ${w * 0.34} ${h * 0.46}C${w * 0.38} ${h * 0.84} ${cp2[0]} ${cp2[1]} ${B[0]} ${B[1]}`;
      const L = 22, sp = 30 * D2R;
      const h1 = [tip[0] - Math.cos(a - sp) * L, tip[1] - Math.sin(a - sp) * L], h2 = [tip[0] - Math.cos(a + sp) * L, tip[1] - Math.sin(a + sp) * L];
      return sPath(d, k(c[0]), 6) + sPath(`M${h1[0]} ${h1[1]}L${tip[0]} ${tip[1]}L${h2[0]} ${h2[1]}`, k(c[0]), 6) +
        sPath(d, k(c[1]), 2, `opacity="0.45" transform="translate(2 -2.5)"`);
    }),
  strokeArrow("arrow-double", "Double-headed arrow", ["arrow", "double", "both ways", "compare", "measure"], 3.5, [P.g700, P.y],
    (w, h, c, k) => {
      const y = h / 2, a = headAt(w - 8, y, 0, 24, 16), b = headAt(8, y, Math.PI, 24, 16);
      return sPath(`M${b.bx - 2} ${y}H${a.bx + 2}`, k(c[0]), 9) + headM(a, k(c[0])) + headM(b, k(c[0])) +
        `<circle cx="${w / 2}" cy="${y}" r="7" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="3"/>`;
    }),
  strokeArrow("arrow-elbow", "Elbow arrow", ["arrow", "elbow", "turn", "corner", "step"], 1.5, [P.blue, P.g200],
    (w, h, c, k) => {
      const hd = headAt(w - 24, h - 8, Math.PI / 2, 24, 16);
      return sPath(`M14 22H${w - 40}Q${w - 24} 22 ${w - 24} 38V${hd.by + 2}`, k(c[0]), 10) + headM(hd, k(c[0])) +
        `<circle cx="14" cy="22" r="8" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="3"/>`;
    }),
  {
    id: "arrow-circular", name: "Cycle arrows", cat: "arrows", tags: ["cycle", "circular", "repeat", "loop", "recycle", "life cycle"], ratio: 1, colors: [P.g700, P.blue],
    draw: (w, h, c) => fit(w, h, 100, 100, shd(k => {
      const r = 33, cx = 50, cy = 50, P2 = a => [cx + Math.cos(a * D2R) * r, cy + Math.sin(a * D2R) * r];
      const arc = (a0, a1, col) => {
        const s = P2(a0), e = P2(a1), tip = P2(a1 + 26);
        const ang = Math.atan2(tip[1] - e[1], tip[0] - e[0]);
        const hd = headAt(tip[0], tip[1], ang, 17, 12);
        return sPath(`M${s[0]} ${s[1]}A${r} ${r} 0 0 1 ${e[0]} ${e[1]}`, col, 9) + headM(hd, col);
      };
      return arc(200, 302, k(c[0])) + arc(20, 122, k(c[1]));
    }))
  },
  strokeArrow("arrow-dashed-path", "Dashed path arrow", ["arrow", "dashed", "path", "route", "trajectory"], 3, [P.ink, P.y],
    (w, h, c, k) => {
      const a = curveTo([14, h - 22], [w * 0.42, h + 4], [w - 8, 22], -18, w * 0.3, 20, 13);
      return sPath(a.d, k(c[0]), 5, `stroke-dasharray="11 9"`) + headM(a.hd, k(c[0])) +
        `<circle cx="14" cy="${h - 22}" r="8" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="3"/>`;
    }),
  {
    id: "arrow-chunky", name: "Chunky 3D arrow", cat: "arrows", tags: ["arrow", "3d", "block", "bold", "big"], ratio: 2.4, colors: [P.y, P.y50],
    draw: (w, h, c) => {
      const p = 6, cy = (h - 8) / 2, sh = (h - 8 - 2 * p) * 0.22, hl = Math.min((h - 8 - 2 * p) * 0.8, (w - 2 * p) * 0.45);
      const poly = roundPoly([[p, cy - sh], [w - p - hl, cy - sh], [w - p - hl, p], [w - p, cy], [w - p - hl, h - 8 - p], [w - p - hl, cy + sh], [p, cy + sh]], 5);
      return `<path d="${poly}" fill="${OL}" opacity="0.18" transform="translate(3 10)"/>` +
        `<path d="${poly}" fill="${dk(c[0], 0.3)}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round" transform="translate(0 7)"/>` +
        `<path d="${poly}" fill="${c[0]}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<path d="M${p + 8} ${cy - sh + 6}H${w - p - hl + 2}" stroke="${c[1]}" stroke-width="4" stroke-linecap="round" opacity="0.9"/>`;
    }
  },
  strokeArrow("arrow-thin-pointer", "Thin pointer", ["pointer", "label line", "thin", "callout", "leader"], 4, [P.ink, P.red],
    (w, h, c, k) => {
      const y = h / 2;
      return sPath(`M16 ${y}H${w - 10}`, k(c[0]), 3) + sPath(`M${w - 24} ${y - 10}L${w - 9} ${y}L${w - 24} ${y + 10}`, k(c[0]), 3.5) +
        `<circle cx="14" cy="${y}" r="7" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="2.5"/>`;
    }),
  strokeArrow("arrow-zigzag", "Zigzag arrow", ["zigzag", "arrow", "path", "bounce"], 3, [P.g600, P.y],
    (w, h, c, k) => {
      const n = Math.max(3, Math.round((w - 50) / 38)), x0 = 12, x1 = w - 34, pts2 = [];
      for (let i = 0; i <= n; i++) pts2.push([x0 + (x1 - x0) * i / n, i % 2 ? h * 0.3 : h * 0.7]);
      const last = pts2[pts2.length - 1], ang = 0, hd = headAt(w - 8, last[1], ang, 24, 16);
      pts2.push([hd.bx + 2, last[1]]);
      return sPath("M" + pts2.map(p => p.join(" ")).join("L"), k(c[0]), 9) + headM(hd, k(c[0])) +
        pts2.slice(1, -2).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="${k(c[1])}"/>`).join("");
    })
];

/* =========================================================
   STARS
   ========================================================= */
const sparkleD = (cx, cy, r, pinch = 0.12) =>
  `M${cx} ${cy - r}Q${cx + r * pinch} ${cy - r * pinch} ${cx + r} ${cy}Q${cx + r * pinch} ${cy + r * pinch} ${cx} ${cy + r}Q${cx - r * pinch} ${cy + r * pinch} ${cx - r} ${cy}Q${cx - r * pinch} ${cy - r * pinch} ${cx} ${cy - r}Z`;
const stars = [
  {
    id: "star-5point", name: "Faceted star", cat: "stars", tags: ["star", "five point", "gold", "award"], ratio: 1, colors: [P.y, P.y50],
    draw: (w, h, c) => fit(w, h, 100, 100, (() => {
      const S = starPts(50, 53, 46, 20, 5), d = polyD(S);
      let f = "";
      for (let i = 0; i < 10; i += 2) f += `<polygon points="${pts([[50, 53], S[i], S[(i + 1) % 10]])}" fill="${c[1]}" opacity="0.55"/>`;
      return shadowD(d) + `<path d="${d}" fill="${c[0]}"/>` + f + `<path d="${d}" fill="none" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>`;
    })())
  },
  {
    id: "star-sparkle", name: "Sparkle", cat: "stars", tags: ["sparkle", "shine", "twinkle", "new"], ratio: 1, colors: [P.y, P.blue],
    draw: (w, h, c) => fit(w, h, 100, 100, shd(k =>
      `<path d="${sparkleD(46, 54, 42)}" fill="${k(c[0])}" stroke="${k(OL)}" stroke-width="2.2" stroke-linejoin="round"/>` +
      `<path d="${sparkleD(46, 54, 16, 0.2)}" fill="${k(WH)}" opacity="0.6"/>` +
      `<path d="${sparkleD(84, 16, 12)}" fill="${k(c[1])}"/>`, 2, 3, 0.15))
  },
  {
    id: "star-twinkle-cluster", name: "Twinkle cluster", cat: "stars", tags: ["twinkle", "sparkles", "cluster", "magic", "shine"], ratio: 1.3, colors: [P.y, P.blue, P.red],
    draw: (w, h, c) => fit(w, h, 130, 100, shd(k =>
      `<path d="${sparkleD(56, 56, 36)}" fill="${k(c[0])}" stroke="${k(OL)}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="${sparkleD(106, 26, 15)}" fill="${k(c[1])}"/><path d="${sparkleD(104, 80, 11)}" fill="${k(c[2])}"/>` +
      `<path d="${sparkleD(18, 20, 10)}" fill="${k(c[1])}"/><circle cx="20" cy="84" r="4" fill="${k(c[2])}"/>` +
      `<circle cx="88" cy="52" r="3" fill="${k(c[0])}"/><circle cx="34" cy="10" r="2.6" fill="${k(c[0])}"/>`, 2, 3, 0.14))
  },
  {
    id: "star-shooting", name: "Shooting star", cat: "stars", tags: ["shooting star", "comet", "space", "wish", "trail"], ratio: 2.5, colors: [P.y, P.blue, P.g500],
    draw: (w, h, c) => fit(w, h, 250, 100, shd(k => {
      const trail = (y, x0, col, wd) => `<path d="M196 ${y - wd}L${x0} ${y - 1}Q${x0 - 5} ${y} ${x0} ${y + 1}L196 ${y + wd}Z" fill="${k(col)}"/>`;
      return trail(36, 40, c[1], 5) + trail(52, 14, c[0], 7) + trail(68, 52, c[2], 5) +
        `<path d="${roundPoly(starPts(196, 54, 38, 17, 5, -80), 3)}" fill="${k(c[0])}" stroke="${k(OL)}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<circle cx="186" cy="46" r="4" fill="${k(WH)}" opacity="0.7"/>`;
    }, 2, 3, 0.14))
  },
  {
    id: "star-glow-dots", name: "Glow dots", cat: "stars", tags: ["glow", "dots", "night sky", "stars", "space"], ratio: 1.5, colors: [P.y, P.blue],
    draw: (w, h, c) => fit(w, h, 150, 100, (() => {
      const D = [[30, 34, 9], [96, 24, 6], [120, 70, 10], [60, 76, 5], [16, 82, 4], [140, 18, 4], [78, 50, 3]];
      return D.map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${i % 2 ? c[1] : c[0]}" opacity="0.15"/>` +
        `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="${i % 2 ? c[1] : c[0]}" opacity="0.25"/>` +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? c[1] : c[0]}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.35}" fill="${WH}" opacity="0.7"/>`).join("") +
        `<path d="${sparkleD(56, 22, 9)}" fill="${c[0]}"/><path d="${sparkleD(100, 90, 7)}" fill="${c[1]}"/>`;
    })())
  },
  {
    id: "star-burst-badge", name: "Starburst badge", cat: "stars", tags: ["badge", "seal", "burst", "award", "winner"], ratio: 1, colors: [P.red, P.y50, P.y],
    draw: (w, h, c) => fit(w, h, 100, 100, (() => {
      const d = polyD(starPts(50, 50, 47, 41, 24));
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<circle cx="50" cy="50" r="34" fill="${c[1]}" stroke="${OL}" stroke-width="1.8"/>` +
        `<circle cx="50" cy="50" r="29" fill="none" stroke="${c[0]}" stroke-width="1.8" stroke-dasharray="4 3"/>` +
        `<path d="${roundPoly(starPts(50, 52, 18, 8, 5), 1.5)}" fill="${c[2]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
    })())
  },
  {
    id: "star-chubby", name: "Chubby star", cat: "stars", tags: ["star", "rounded", "cute", "soft"], ratio: 1, colors: [P.g500, P.y],
    draw: (w, h, c) => fit(w, h, 100, 100, (() => {
      const d = starD(50, 55, 38, 18);
      return `<path d="${d}" fill="${OL}" stroke="${OL}" stroke-width="18" stroke-linejoin="round" opacity="0.18" transform="translate(2.5 3.5)"/>` +
        `<path d="${d}" fill="${OL}" stroke="${OL}" stroke-width="18" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="${c[0]}" stroke="${c[0]}" stroke-width="13" stroke-linejoin="round"/>` +
        `<path d="${starD(50, 56, 20, 9.5)}" fill="${c[1]}" stroke="${c[1]}" stroke-width="5" stroke-linejoin="round"/>` +
        `<ellipse cx="34" cy="38" rx="6" ry="3.5" fill="${WH}" opacity="0.4" transform="rotate(-35 34 38)"/>`;
    })())
  },
  {
    id: "star-garland", name: "Star garland", cat: "stars", tags: ["garland", "string", "stars", "hanging", "celebrate"], ratio: 3.5, colors: [P.y, P.blue, P.red],
    draw: (w, h, c) => {
      const y0 = h / 2 - 34, sag = Math.min(16, w * 0.08), p0 = [4, y0], p1 = [w / 2, y0 + sag * 2], p2 = [w - 4, y0];
      const n = Math.max(2, Math.round((w - 20) / 66));
      let s = `<path d="M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}" fill="none" stroke="${P.muted}" stroke-width="2"/>`;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, q = qPt(p0, p1, p2, t), len = 10 + (i % 2) * 12, cy = q[1] + len + 20, col = c[i % 3];
        const d = roundPoly(starPts(q[0], cy, 21, 9.5, 5), 2);
        s += `<line x1="${q[0]}" y1="${q[1]}" x2="${q[0]}" y2="${cy - 18}" stroke="${P.muted}" stroke-width="1.4"/>` +
          shadowD(d, 1.5, 2.5, 0.16) + `<path d="${d}" fill="${col}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`;
      }
      return s;
    }
  }
];

/* =========================================================
   BORDERS (hug the edge of the whole box)
   ========================================================= */
const bandRect = (w, h, a, b, ra = 0, rb = 0) => rrect(a, a, w - 2 * a, h - 2 * a, ra) + rrect(b, b, w - 2 * b, h - 2 * b, rb);
const borders = [
  {
    id: "border-dashed", name: "Dashed border", cat: "borders", tags: ["dashed", "border", "frame", "cut line"], ratio: 1.4, colors: [P.g700, P.y],
    draw: (w, h, c) => {
      const m = 7, a = `stroke="${c[0]}" stroke-width="4.5" stroke-linecap="round"`;
      return dashLine(m, m, w - m, m, 12, 9, a) + dashLine(w - m, m, w - m, h - m, 12, 9, a) + dashLine(w - m, h - m, m, h - m, 12, 9, a) + dashLine(m, h - m, m, m, 12, 9, a) +
        [[m, m], [w - m, m], [w - m, h - m], [m, h - m]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c[1]}" stroke="${c[0]}" stroke-width="2"/>`).join("");
    }
  },
  {
    id: "border-double", name: "Double-line border", cat: "borders", tags: ["double", "line", "border", "classic", "formal"], ratio: 1.4, colors: [P.g900, P.y],
    draw: (w, h, c) => `<path d="${rrect(4, 4, w - 8, h - 8, 10)}" fill="none" stroke="${c[0]}" stroke-width="5"/>` +
      `<path d="${rrect(13, 13, w - 26, h - 26, 5)}" fill="none" stroke="${c[1]}" stroke-width="2.2"/>`
  },
  {
    id: "border-dotted", name: "Dotted border", cat: "borders", tags: ["dots", "dotted", "border", "polka"], ratio: 1.4, colors: [P.blue, P.y],
    draw: (w, h, c) => walk(w, h, 7, 12, (x, y, dx, dy, ox, oy, s, i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 2.8 : 4}" fill="${i % 2 ? c[1] : c[0]}"/>`)
  },
  {
    id: "border-scallop", name: "Scalloped border", cat: "borders", tags: ["scallop", "border", "wavy", "cute"], ratio: 1.4, colors: [P.g600, P.y50],
    draw: (w, h, c) => `<path d="${scallopPath(w, h, 9, 16) + rectD(17, 17, w - 34, h - 34)}" fill="${c[0]}" fill-rule="evenodd"/>` +
      `<path d="${walk(w, h, 9, 16, (x, y, dx, dy, ox, oy) => dot(x + ox * 2.5, y + oy * 2.5, 1.8), 0.5)}" fill="${c[1]}"/>` +
      `<path d="${rectD(13, 13, w - 26, h - 26)}" fill="none" stroke="${c[1]}" stroke-width="1.4" stroke-dasharray="3 3"/>`
  },
  {
    id: "border-zigzag", name: "Zigzag border", cat: "borders", tags: ["zigzag", "pinking", "border", "teeth"], ratio: 1.4, colors: [P.red, P.y],
    draw: (w, h, c) => `<path d="${zigPath(w, h, 9, 12, 7) + rectD(15, 15, w - 30, h - 30)}" fill="${c[0]}" fill-rule="evenodd"/>` +
      `<path d="${rectD(19, 19, w - 38, h - 38)}" fill="none" stroke="${c[1]}" stroke-width="2.2"/>`
  },
  {
    id: "border-rope", name: "Rope border", cat: "borders", tags: ["rope", "twine", "nautical", "border", "string"], ratio: 1.4, colors: [P.wood, P.stripe],
    draw: (w, h, c) => `<path d="${rrect(7, 7, w - 14, h - 14, 6)}" fill="none" stroke="${dk(c[0], 0.35)}" stroke-width="10"/>` +
      `<path d="${rrect(7, 7, w - 14, h - 14, 6)}" fill="none" stroke="${c[0]}" stroke-width="7.5"/>` +
      `<path d="${walk(w, h, 7, 6.5, (x, y, dx, dy, ox, oy) => `M${x - dx * 2.4 - ox * 3.6} ${y - dy * 2.4 - oy * 3.6}L${x + dx * 2.4 + ox * 3.6} ${y + dy * 2.4 + oy * 3.6}`, 0.5)}" stroke="${dk(c[0], 0.4)}" stroke-width="1.5" stroke-linecap="round"/>` +
      `<path d="${walk(w, h, 7, 6.5, (x, y, dx, dy, ox, oy) => `M${x + dx * 0.2 - ox * 2.2} ${y + dy * 0.2 - oy * 2.2}L${x + dx * 2 + ox * 0.6} ${y + dy * 2 + oy * 0.6}`, 0.5)}" stroke="${c[1]}" stroke-width="1.3" stroke-linecap="round" opacity="0.85"/>`
  },
  {
    id: "border-stitched", name: "Stitched felt border", cat: "borders", tags: ["stitched", "sewing", "felt", "craft", "border"], ratio: 1.4, colors: [P.g700, P.g200],
    draw: (w, h, c) => `<path d="${bandRect(w, h, 3, 18, 10, 4)}" fill="${c[1]}" fill-rule="evenodd" stroke="${dk(c[1], 0.15)}" stroke-width="1"/>` +
      `<path d="${rrect(10.5, 10.5, w - 21, h - 21, 7)}" fill="none" stroke="${c[0]}" stroke-width="2.6" stroke-dasharray="7 5" stroke-linecap="round"/>`
  },
  {
    id: "border-ribbon", name: "Ribbon border", cat: "borders", tags: ["ribbon", "satin", "border", "fancy"], ratio: 1.4, colors: [P.red, P.y50],
    draw: (w, h, c) => `<path d="${bandRect(w, h, 4, 17)}" fill="${c[0]}" fill-rule="evenodd"/>` +
      `<path d="${rectD(6.8, 6.8, w - 13.6, h - 13.6) + rectD(14.2, 14.2, w - 28.4, h - 28.4)}" fill="none" stroke="${c[1]}" stroke-width="1.2" opacity="0.85"/>` +
      corners4(w, h, `<polygon points="4,4 17,4 17,17" fill="${dk(c[0], 0.2)}"/><line x1="4" y1="4" x2="17" y2="17" stroke="${dk(c[0], 0.4)}" stroke-width="1.2"/>`)
  },
  {
    id: "border-checkered", name: "Checkered border", cat: "borders", tags: ["checkered", "checker", "racing", "border", "squares"], ratio: 1.4, colors: [P.ctr, P.bg],
    draw: (w, h, c) => {
      const a = 3, t = 8;
      let d = "";
      const row = (x0, y0, L, horiz) => {
        const n = Math.max(1, Math.round(L / t)), s = L / n;
        for (let i = 0; i < n; i++) for (let r = 0; r < 2; r++) if ((i + r) % 2 === 0)
          d += horiz ? rectD(x0 + i * s, y0 + r * t, s, t) : rectD(x0 + r * t, y0 + i * s, t, s);
      };
      row(a, a, w - 2 * a, true); row(a, h - a - 2 * t, w - 2 * a, true);
      row(a, a + 2 * t, h - 2 * a - 4 * t, false); row(w - a - 2 * t, a + 2 * t, h - 2 * a - 4 * t, false);
      return `<path d="${bandRect(w, h, a, a + 2 * t)}" fill="${c[1]}" fill-rule="evenodd"/><path d="${d}" fill="${c[0]}"/>` +
        `<path d="${bandRect(w, h, a, a + 2 * t)}" fill="none" stroke="${OL}" stroke-width="1" opacity="0.35"/>`;
    }
  },
  {
    id: "border-gingham", name: "Gingham border", cat: "borders", tags: ["gingham", "picnic", "plaid", "fabric", "border"], ratio: 1.4, colors: [P.red, P.bg],
    draw: (w, h, c) => {
      const a = 3, t = 16, st = 4;
      let perp = "", par = "";
      sides(w, h, a).forEach(([x, y, dx, dy, ox, oy, L], k) => {
        // band along this side (top/bottom full length, left/right between)
        const horiz = k % 2 === 0;
        const bx = horiz ? a : (k === 1 ? w - a - t : a), by = horiz ? (k === 0 ? a : h - a - t) : a + t;
        const BL = horiz ? w - 2 * a : h - 2 * a - 2 * t;
        const n = Math.max(1, Math.round(BL / 8)), s = BL / n;
        for (let i = 0; i < n; i += 2) perp += horiz ? rectD(bx + i * s, by, s, t) : rectD(bx, by + i * s, t, s);
        for (let j = 0; j < 2; j++) par += horiz ? rectD(bx, by + j * 8 + 2, BL, st) : rectD(bx + j * 8 + 2, by, st, BL);
      });
      return `<path d="${bandRect(w, h, a, a + t)}" fill="${c[1]}" fill-rule="evenodd"/>` +
        `<path d="${perp}" fill="${c[0]}" opacity="0.45"/><path d="${par}" fill="${c[0]}" opacity="0.45"/>` +
        `<path d="${bandRect(w, h, a, a + t)}" fill="none" stroke="${dk(c[0], 0.2)}" stroke-width="1.2"/>`;
    }
  },
  {
    id: "border-film-strip", name: "Film strip border", cat: "borders", tags: ["film", "movie", "camera", "photo", "border"], ratio: 1.4, colors: [P.ctr, P.bg],
    draw: (w, h, c) => `<path d="${rrect(1, 1, w - 2, h - 2, 4) + rectD(16, 16, w - 32, h - 32)}" fill="${c[0]}" fill-rule="evenodd"/>` +
      `<path d="${walk(w, h, 8.5, 10, (x, y, dx, dy) => dx ? rrect(x - 2.4, y - 3, 4.8, 6, 1.2) : rrect(x - 3, y - 2.4, 6, 4.8, 1.2), 0.5)}" fill="${c[1]}"/>` +
      `<path d="${rectD(16, 16, w - 32, h - 32)}" fill="none" stroke="${lt(c[0], 0.3)}" stroke-width="1.2"/>`
  },
  {
    id: "border-vine", name: "Leafy vine border", cat: "borders", tags: ["vine", "leaves", "nature", "plants", "garden", "botany"], ratio: 1.4, colors: [P.g700, P.g500, P.red],
    draw: (w, h, c) => {
      const m = 10;
      let stem = "", leaves = "", berries = "";
      const S = [[m, m, w - m, m], [w - m, m, w - m, h - m], [w - m, h - m, m, h - m], [m, h - m, m, m]];
      for (const [a, b, e, f] of S) { const v = vineSeg(a, b, e, f, 2.6, 14, c[0], c[1], c[2], 10); stem += v.stem; leaves += v.leaves; berries += v.berries; }
      return `<path d="${stem}" fill="none" stroke="${c[0]}" stroke-width="2.4" stroke-linecap="round"/>` + leaves + `<path d="${berries}" fill="${c[2]}"/>`;
    }
  },
  {
    id: "border-beaker-chain", name: "Lab glassware border", cat: "borders", tags: ["beaker", "flask", "chemistry", "lab", "test tube", "border"], ratio: 1.4, colors: [P.blue, P.g500, P.y],
    draw: (w, h, c) => {
      let s = `<path d="${rrect(11, 11, w - 22, h - 22, 4)}" fill="none" stroke="${c[0]}" stroke-width="2" stroke-dasharray="2 4" stroke-linecap="round"/>`;
      s += walkIn(w, h, 11, 30, 10, (x, y, dx, dy, ox, oy, sl, i, k) => (i + k) % 2 ? miniTube(x, y, c[(i + k) % 3 === 1 ? 1 : 2]) : miniFlask(x, y, c[0]));
      s += [[11, 11], [w - 11, 11], [w - 11, h - 11], [11, h - 11]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c[2]}" stroke="${OL}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="1.8" fill="${OL}"/>`).join("");
      return s;
    }
  },
  {
    id: "border-ruler", name: "Ruler border", cat: "borders", tags: ["ruler", "measure", "math", "inches", "border"], ratio: 1.4, colors: [P.y, P.red],
    draw: (w, h, c) => {
      const a = 2, t = 15;
      const ticks = walk(w, h, a, 4, (x, y, dx, dy, ox, oy, s, i) => {
        if (i === 0) return "";
        const L = i % 10 === 0 ? 9 : i % 5 === 0 ? 6.5 : 3.8;
        return `M${x} ${y}L${x - ox * L} ${y - oy * L}`;
      });
      return `<path d="${bandRect(w, h, a, a + t)}" fill="${c[0]}" fill-rule="evenodd" stroke="${dk(c[0], 0.35)}" stroke-width="1.2"/>` +
        `<path d="${ticks}" stroke="${OL}" stroke-width="0.9"/>` +
        `<path d="${rectD(a + t - 2.5, a + t - 2.5, w - 2 * (a + t - 2.5), h - 2 * (a + t - 2.5))}" fill="none" stroke="${c[1]}" stroke-width="2"/>`;
    }
  }
];

/* =========================================================
   CORNERS (motif drawn once, mirrored into all four corners)
   ========================================================= */
const cornerItem = (id, name, tags, colors, motif, ratio = 1.4) => ({ id, name, cat: "corners", tags, ratio, colors, draw: (w, h, c) => corners4(w, h, motif(c)) });
const corners = [
  cornerItem("corner-photo", "Photo corners", ["photo corners", "scrapbook", "album", "corners"], [P.ctr, P.g200],
    c => `<polygon points="3,3 40,3 3,40" fill="${OL}" opacity="0.18" transform="translate(1.5 2)"/>` +
      `<polygon points="3,3 40,3 3,40" fill="${c[0]}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>` +
      `<line x1="9" y1="30" x2="30" y2="9" stroke="${c[1]}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`),
  cornerItem("corner-flourish", "Flourish corners", ["flourish", "swirl", "fancy", "elegant", "corners"], [P.g700, P.g500, P.y],
    c => `<g transform="scale(0.85)"><path d="M6 46C6 22 22 6 46 6C56 6 60 14 54 18C49 21 45 15 49 13M6 46C6 56 14 60 18 54C21 49 15 45 13 49" fill="none" stroke="${c[0]}" stroke-width="3" stroke-linecap="round"/>` +
      leafAt(17, 17, 45, 15, c[1]) + leafAt(30, 8.5, 20, 9, c[1]) + leafAt(8.5, 30, 70, 9, c[1]) + `<circle cx="8" cy="8" r="3.2" fill="${c[2]}"/></g>`),
  cornerItem("corner-brackets", "Bracket corners", ["brackets", "focus", "viewfinder", "corners", "modern"], [P.g700, P.y],
    c => `<path d="M5 34V12Q5 5 12 5H34" fill="none" stroke="${c[0]}" stroke-width="6" stroke-linecap="round"/>` +
      `<path d="M15 27V15H27" fill="none" stroke="${c[1]}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`),
  cornerItem("corner-leaf", "Leaf sprig corners", ["leaves", "sprig", "nature", "plant", "corners"], [P.g600, P.g500, P.y],
    c => {
      const p0 = [3, 44], p1 = [5, 5], p2 = [44, 3];
      let s = `<path d="M${p0}Q${p1} ${p2}" fill="none" stroke="${c[0]}" stroke-width="2.4" stroke-linecap="round"/>`.replace(/,/g, " ");
      [0.18, 0.36, 0.64, 0.82].forEach((t, i) => {
        const q = qPt(p0, p1, p2, t), a = qTan(p0, p1, p2, t) / D2R;
        s += leafAt(q[0], q[1], a + 50, 13 - Math.abs(t - 0.5) * 6, i % 2 ? c[1] : c[0], WH);
      });
      return s + `<circle cx="10" cy="10" r="4" fill="${c[2]}" stroke="${OL}" stroke-width="1"/>`;
    }),
  cornerItem("corner-circuit", "Circuit trace corners", ["circuit", "electricity", "tech", "electronics", "corners"], [P.g700, P.y, P.blue],
    c => `<path d="M0 15H17L29 27H44M15 0V17L27 29V42M0 29H7L14 36V46M29 0V7L36 14H46" fill="none" stroke="${c[0]}" stroke-width="2.4" stroke-linejoin="round"/>` +
      [[44, 27], [27, 42], [14, 46], [46, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c[1]}" stroke="${c[0]}" stroke-width="1.8"/>`).join("") +
      `<rect x="3" y="3" width="8" height="8" rx="1.5" fill="${c[2]}" stroke="${c[0]}" stroke-width="1.4"/>`),
  cornerItem("corner-halftone", "Halftone dot corners", ["dots", "halftone", "pop art", "corners"], [P.blue, P.y],
    c => {
      let s = "";
      for (let i = 0; i < 7; i++) for (let j = 0; i + j < 7; j++) {
        const r = 3.3 * (1 - (i + j) / 7.5);
        s += `<circle cx="${5 + i * 7.5}" cy="${5 + j * 7.5}" r="${r}" fill="${(i + j) % 3 === 2 ? c[1] : c[0]}"/>`;
      }
      return s;
    }),
  cornerItem("corner-stars", "Star cluster corners", ["stars", "sparkle", "space", "corners"], [P.y, P.blue, P.red],
    c => `<path d="${roundPoly(starPts(13, 14, 10, 4.5, 5), 1)}" fill="${c[0]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="${sparkleD(32, 9, 6)}" fill="${c[1]}"/><path d="${sparkleD(9, 33, 6)}" fill="${c[1]}"/>` +
      `<path d="${roundPoly(starPts(28, 27, 5, 2.3, 5), 0.6)}" fill="${c[2]}"/><circle cx="42" cy="16" r="1.8" fill="${c[0]}"/><circle cx="17" cy="41" r="1.8" fill="${c[0]}"/>`),
  cornerItem("corner-tape", "Taped corners", ["tape", "washi", "scrapbook", "corners", "taped"], [P.g500, P.y50],
    c => `<g transform="translate(15 15) rotate(-45)">` +
      `<path d="${polyD([[-22, -7], [22, -7], [20, -4], [22, -1], [20, 2], [22, 5], [22, 7], [-22, 7], [-20, 4], [-22, 1], [-20, -2], [-22, -5]])}" fill="${c[0]}" opacity="0.85"/>` +
      `<path d="M-15 -7V7M-7 -7V7M1 -7V7M9 -7V7M17 -7V7" stroke="${c[1]}" stroke-width="2.6" opacity="0.7"/></g>`)
];

/* =========================================================
   TAPE (runs along the long side)
   ========================================================= */
function tapeOutline(L, T, kind, seed) {
  const a = 3, R = rng(seed);
  const top = a, bot = T - a, k = Math.max(3, Math.round((bot - top) / 9));
  const end = right => {
    const out = [];
    for (let i = 0; i <= k; i++) {
      const y = right ? top + (bot - top) * i / k : bot - (bot - top) * i / k;
      let off;
      if (kind === "zig") off = i % 2 ? 6 : 1;
      else if (kind === "torn") off = 1 + R() * 7;
      else off = (right ? (i / k) : (1 - i / k)) * 5 + 1;
      out.push([right ? L - off : off, y]);
    }
    return out;
  };
  return polyD([...end(true).map(p => p), ...end(false)].map(p => p)).replace(/^M/, "M");
}
const tapeShape = (L, T, kind, seed) => {
  const a = 3, R = rng(seed), k = Math.max(3, Math.round((T - 2 * a) / 9));
  const rightPts = [], leftPts = [];
  for (let i = 0; i <= k; i++) {
    const y = a + (T - 2 * a) * i / k;
    const off = kind === "zig" ? (i % 2 ? 6 : 1) : kind === "torn" ? 1 + R() * 7 : 1 + 5 * (i / k);
    rightPts.push([L - off, y]);
  }
  for (let i = k; i >= 0; i--) {
    const y = a + (T - 2 * a) * i / k;
    const off = kind === "zig" ? (i % 2 ? 6 : 1) : kind === "torn" ? 1 + R() * 7 : 1 + 5 * (1 - i / k);
    leftPts.push([off, y]);
  }
  return polyD([...rightPts, ...leftPts]);
};
function tapeItem(id, name, tags, colors, kind, deco, op = 0.92, ratio = 3.5) {
  return {
    id, name, cat: "tape", tags, ratio, colors,
    draw: (w, h, c) => along(w, h, (L, T) => {
      const d = tapeShape(L, T, kind, 11);
      return `<path d="${d}" fill="${OL}" opacity="0.1" transform="translate(1.5 2.5)"/>` +
        `<g opacity="${op}"><path d="${d}" fill="${c[0]}"/>${deco(L, T, c)}</g>`;
    })
  };
}
const tapes = [
  tapeItem("tape-masking", "Masking tape", ["masking tape", "tape", "beige", "craft"], [P.stripe, P.woodD], "zig",
    (L, T, c) => {
      const R = rng(5); let d = "";
      for (let i = 0; i < 6; i++) { const y = 10 + R() * (T - 20), x = 10 + R() * L * 0.3; d += `M${x} ${y}H${x + L * (0.3 + R() * 0.4)}`; }
      return `<path d="${d}" stroke="${c[1]}" stroke-width="0.9" opacity="0.25"/>` +
        `<path d="M7 4.2H${L - 7}M7 ${T - 4.2}H${L - 7}" stroke="${dk(c[0], 0.15)}" stroke-width="1.2" opacity="0.6"/>`;
    }),
  tapeItem("tape-washi-stripes", "Washi tape — stripes", ["washi", "stripes", "tape", "decorative"], [P.g200, P.g600], "zig",
    (L, T, c) => `<path d="${diagStripes(7, 3, L - 7, T - 3, 22, 9, 0.45)}" fill="${c[1]}" opacity="0.8"/>`, 0.88),
  tapeItem("tape-washi-dots", "Washi tape — dots", ["washi", "polka dots", "tape", "cute"], [P.y50, P.red], "zig",
    (L, T, c) => {
      let d = ""; const sp = 20, r = 5.2;
      for (let row = 0, y = 14; y <= T - 12; row++, y += sp * 0.86)
        for (let x = 16 + (row % 2) * sp / 2; x <= L - 14; x += sp) d += dot(x, y, r);
      return `<path d="${d}" fill="${c[1]}" opacity="0.85"/>`;
    }, 0.92),
  tapeItem("tape-clear", "Clear tape", ["clear tape", "transparent", "scotch", "tape"], [P.g100, WH], "flat",
    (L, T, c) => `<rect x="8" y="${T * 0.18}" width="${L - 16}" height="${T * 0.14}" fill="${c[1]}" opacity="0.55"/>` +
      `<path d="M4 4H${L - 4}M4 ${T - 4}H${L - 4}" stroke="${dk(c[0], 0.25)}" stroke-width="1.4" opacity="0.6"/>`, 0.6),
  tapeItem("tape-duct", "Duct tape", ["duct tape", "silver", "strong", "tape", "repair"], [P.muted, P.g200], "torn",
    (L, T, c) => {
      let d = "";
      for (let y = 8; y < T - 5; y += 5) d += `M9 ${y}H${L - 9}`;
      let e = "";
      for (let x = 12; x < L - 9; x += 5) e += `M${x} 4V${T - 4}`;
      return `<path d="${d}" stroke="${c[1]}" stroke-width="0.7" opacity="0.3"/><path d="${e}" stroke="${c[1]}" stroke-width="0.5" opacity="0.18"/>` +
        `<rect x="8" y="${T * 0.15}" width="${L - 16}" height="${T * 0.08}" fill="${WH}" opacity="0.18"/>`;
    }, 1),
  tapeItem("tape-torn", "Torn paper tape", ["torn", "paper tape", "kraft", "tape"], [P.wood, P.y50], "torn",
    (L, T, c) => `<rect x="10" y="${T / 2 - 3}" width="${L - 20}" height="6" fill="${c[1]}" opacity="0.7"/>` +
      `<path d="M9 5H${L - 9}M9 ${T - 5}H${L - 9}" stroke="${lt(c[0], 0.3)}" stroke-width="1.5" opacity="0.7"/>`, 0.95),
  tapeItem("tape-caution", "Caution stripe tape", ["caution", "safety", "warning", "stripes", "lab safety"], [P.y, P.ctr], "flat",
    (L, T, c) => `<path d="${diagStripes(7, 3, L - 7, T - 3, 30, 14, -0.7)}" fill="${c[1]}"/>` +
      `<path d="M6 5H${L - 6}M6 ${T - 5}H${L - 6}" stroke="${c[1]}" stroke-width="2.4"/>`, 1),
  tapeItem("tape-grid", "Grid washi tape", ["grid", "graph", "washi", "tape", "math"], [P.g50, P.blue], "zig",
    (L, T, c) => {
      let d = "";
      for (let x = 16; x < L - 9; x += 12) d += `M${x} 3V${T - 3}`;
      for (let y = 9; y < T - 3; y += 12) d += `M8 ${y}H${L - 8}`;
      return `<path d="${d}" stroke="${c[1]}" stroke-width="1.1" opacity="0.55"/>`;
    }, 0.9)
];

/* =========================================================
   CUTOUTS
   ========================================================= */
const paperShadow = d => `<path d="${d}" fill="${OL}" opacity="0.14" fill-rule="evenodd" transform="translate(2.5 3.5)"/>`;
const cutouts = [
  {
    id: "cutout-torn-scrap", name: "Torn paper scrap", cat: "cutouts", tags: ["torn", "paper", "scrap", "rough"], ratio: 1.3, colors: [P.y50, P.g200],
    draw: (w, h, c) => {
      const J = jagPts(w, h, 9, 6, 2.5, 7), inner = polyD(J), outer = polyD(jagGrow(J, 3, 9));
      return paperShadow(outer) + `<path d="${outer}" fill="${WH}"/><path d="${inner}" fill="${c[0]}"/>` +
        `<path d="${inner}" fill="none" stroke="${c[1]}" stroke-width="1" opacity="0.7"/>`;
    }
  },
  {
    id: "cutout-notebook", name: "Notebook paper scrap", cat: "cutouts", tags: ["notebook", "lined paper", "school", "notes"], ratio: 1.2, colors: [P.bg, P.blue, P.red],
    draw: (w, h, c) => {
      const J = jagPts(w, h, 6, 6, 2.5, 21, [1, 0, 0, 0]);
      let holes = "";
      for (let y = 26; y < h - 12; y += 32) holes += dot(14, y, 4);
      const d = polyD(J) + holes;
      let lines = "";
      for (let y = 26; y < h - 8; y += 11) lines += `M6 ${y}H${w - 6}`;
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.25"/>` +
        `<path d="${lines}" stroke="${c[1]}" stroke-width="0.9" opacity="0.5"/><path d="M26 7V${h - 6}" stroke="${c[2]}" stroke-width="1.2" opacity="0.7"/>`;
    }
  },
  {
    id: "cutout-sticky-note", name: "Sticky note", cat: "cutouts", tags: ["sticky note", "note", "reminder", "memo"], ratio: 1, colors: [P.y, P.y50],
    draw: (w, h, c) => {
      const p = 5, cu = 18, x1 = w - p, y1 = h - p;
      const body = `M${p} ${p}H${x1}V${y1 - cu}Q${x1 - cu * 0.25} ${y1 - cu * 0.25} ${x1 - cu} ${y1}H${p}Z`;
      const flap = `M${x1} ${y1 - cu}Q${x1 - cu * 0.9} ${y1 - cu * 0.75} ${x1 - cu} ${y1}Q${x1 - cu * 0.25} ${y1 - cu * 0.25} ${x1} ${y1 - cu}Z`;
      return paperShadow(body) + `<path d="${body}" fill="${c[0]}"/><rect x="${p}" y="${p}" width="${w - 2 * p}" height="14" fill="${dk(c[0], 0.07)}"/>` +
        `<path d="${flap}" fill="${OL}" opacity="0.15" transform="translate(-2 2)"/><path d="${flap}" fill="${lt(c[0], 0.35)}"/>` +
        `<path d="${body}" fill="none" stroke="${dk(c[0], 0.2)}" stroke-width="0.8"/>`;
    }
  },
  {
    id: "cutout-index-card", name: "Index card", cat: "cutouts", tags: ["index card", "note card", "ruled", "study"], ratio: 1.6, colors: [P.bg, P.blue, P.red],
    draw: (w, h, c) => {
      const p = 5, d = rrect(p, p, w - 2 * p, h - 2 * p, 3);
      let lines = "";
      for (let y = p + 34; y < h - p - 6; y += 11) lines += `M${p + 3} ${y}H${w - p - 3}`;
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.3"/>` +
        `<path d="${lines}" stroke="${c[1]}" stroke-width="0.9" opacity="0.5"/><path d="M${p + 3} ${p + 22}H${w - p - 3}" stroke="${c[2]}" stroke-width="1.4" opacity="0.8"/>`;
    }
  },
  {
    id: "cutout-scalloped-circle", name: "Scalloped paper circle", cat: "cutouts", tags: ["scallop", "circle", "paper punch", "doily"], ratio: 1, colors: [P.g500, P.y50],
    draw: (w, h, c) => {
      const rx = w / 2 - 10, ry = h / 2 - 10, n = Math.max(14, Math.round(Math.PI * (rx + ry) / 22));
      const outer = bumpyD(w / 2, h / 2, rx + 2.5, ry + 2.5, n, 0.56), inner = bumpyD(w / 2, h / 2, rx - 1, ry - 1, n, 0.56);
      return paperShadow(outer) + `<path d="${outer}" fill="${WH}"/><path d="${inner}" fill="${c[0]}"/>` +
        `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${rx - 12}" ry="${ry - 12}" fill="none" stroke="${c[1]}" stroke-width="2" stroke-dasharray="5 4" stroke-linecap="round"/>`;
    }
  },
  {
    id: "cutout-paper-strip", name: "Paper strip", cat: "cutouts", tags: ["strip", "paper", "title strip", "label"], ratio: 5, colors: [P.g200, P.g700],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const R = rng(31), n = Math.max(2, Math.round(L / 30));
      const top = [], bot = [];
      for (let i = 0; i <= n; i++) { const x = 6 + (L - 12) * i / n; top.push([x + (i === 0 ? 3 : 0), 12 + R() * 2.5]); bot.unshift([x - (i === n ? 3 : 0), T - 12 - R() * 2.5]); }
      const d = polyD([...top, ...bot]);
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}"/>` + `<path d="M14 18H${L - 14}M14 ${T - 18}H${L - 14}" stroke="${c[1]}" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.6"/>`;
    })
  },
  {
    id: "cutout-dog-eared", name: "Dog-eared note", cat: "cutouts", tags: ["note", "dog ear", "folded", "page"], ratio: 0.85, colors: [P.g50, P.g500, P.y],
    draw: (w, h, c) => {
      const p = 5, f = 22, x1 = w - p, y1 = h - p;
      const body = `M${p} ${p}H${x1 - f}L${x1} ${p + f}V${y1}H${p}Z`;
      let lines = "";
      for (let y = p + 40; y < y1 - 8; y += 12) lines += `M${p + 10} ${y}H${x1 - 10}`;
      return paperShadow(body) + `<path d="${body}" fill="${c[0]}" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.3"/>` +
        `<rect x="${p + 10}" y="${p + 14}" width="${Math.min(60, w * 0.4)}" height="9" rx="4.5" fill="${c[2]}" opacity="0.85"/>` +
        `<path d="${lines}" stroke="${c[1]}" stroke-width="1" opacity="0.45"/>` +
        `<path d="M${x1 - f} ${p}L${x1 - f + 3} ${p + f + 1}L${x1} ${p + f}Z" fill="${OL}" opacity="0.15"/>` +
        `<path d="M${x1 - f} ${p}V${p + f - 3}Q${x1 - f} ${p + f} ${x1 - f + 3} ${p + f}H${x1}Z" fill="${dk(c[0], 0.1)}" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.3"/>`;
    }
  },
  {
    id: "cutout-graph-scrap", name: "Graph paper scrap", cat: "cutouts", tags: ["graph paper", "grid", "math", "data"], ratio: 1.2, colors: [P.bg, P.blue],
    draw: (w, h, c) => {
      const J = jagPts(w, h, 6, 6, 2.6, 41, [0, 0, 1, 0]), d = polyD(J);
      let g = "", G = "";
      for (let x = 6, i = 0; x <= w - 6; x += 8, i++) (i % 5 ? (g += `M${x} 6V${h - 10}`) : (G += `M${x} 6V${h - 10}`));
      for (let y = 6, i = 0; y <= h - 10; y += 8, i++) (i % 5 ? (g += `M6 ${y}H${w - 6}`) : (G += `M6 ${y}H${w - 6}`));
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}"/><path d="${g}" stroke="${c[1]}" stroke-width="0.5" opacity="0.35"/>` +
        `<path d="${G}" stroke="${c[1]}" stroke-width="0.9" opacity="0.55"/><path d="${d}" fill="none" stroke="${OL}" stroke-width="0.7" stroke-opacity="0.25"/>`;
    }
  },
  {
    id: "cutout-kraft-tag", name: "Kraft gift tag", cat: "cutouts", tags: ["tag", "kraft", "label", "gift tag", "string"], ratio: 0.62, colors: [P.wood, P.bg, P.red],
    draw: (w, h, c) => {
      const p = 5, top = 26, cut = Math.min(20, (w - 2 * p) * 0.3), cx = w / 2, hy = top + 13;
      const body = polyD([[p + cut, top], [w - p - cut, top], [w - p, top + cut], [w - p, h - p], [p, h - p], [p, top + cut]]) + dot(cx, hy, 4);
      return `<path d="M${cx} ${hy}C${cx - 4} ${top - 14} ${cx - 22} ${6} ${cx - 10} 4C${cx + 2} 2 ${cx + 6} ${top - 6} ${cx} ${hy}" fill="none" stroke="${c[2]}" stroke-width="2"/>` +
        paperShadow(body) + `<path d="${body}" fill="${c[0]}" fill-rule="evenodd" stroke="${dk(c[0], 0.3)}" stroke-width="1"/>` +
        `<circle cx="${cx}" cy="${hy}" r="7.5" fill="none" stroke="${c[1]}" stroke-width="3.5"/>` +
        `<path d="M${cx} ${hy}C${cx + 6} ${hy - 12} ${cx + 18} ${top - 8} ${cx + 22} 4" fill="none" stroke="${c[2]}" stroke-width="2"/>`;
    }
  },
  {
    id: "cutout-cloud", name: "Cloud cutout", cat: "cutouts", tags: ["cloud", "sky", "weather", "paper"], ratio: 1.6, colors: [P.blue, P.g100],
    draw: (w, h, c) => {
      const rx = w / 2 - 16, ry = h / 2 - 14, n = Math.max(9, Math.round(Math.PI * (rx + ry) / 30)), fy = h / 2 + ry * 0.55;
      const outer = bumpyD(w / 2, h / 2 + 4, rx + 3, ry + 3, n, 0.56, 180, fy + 3), inner = bumpyD(w / 2, h / 2 + 4, rx, ry, n, 0.56, 180, fy);
      return paperShadow(outer) + `<path d="${outer}" fill="${WH}"/><path d="${inner}" fill="${c[0]}"/>` +
        `<path d="M${w / 2 - rx * 0.5} ${h / 2 - ry * 0.35}Q${w / 2 - rx * 0.3} ${h / 2 - ry * 0.75} ${w / 2} ${h / 2 - ry * 0.6}" fill="none" stroke="${c[1]}" stroke-width="3" stroke-linecap="round" opacity="0.8"/>`;
    }
  }
];

/* =========================================================
   FRAMES (centre left open for a photo or text)
   ========================================================= */
const frames = [
  {
    id: "frame-polaroid", name: "Instant photo frame", cat: "frames", tags: ["photo", "snapshot", "picture", "frame", "polaroid"], ratio: 0.85, colors: [P.bg, P.g500],
    draw: (w, h, c) => {
      const p = 4, s = 8, bot = Math.min(28, (h - 2 * p) * 0.25);
      const hole = rectD(p + s, p + s, w - 2 * (p + s), h - 2 * p - s - bot), outer = rrect(p, p, w - 2 * p, h - 2 * p, 2);
      const tw = Math.min(40, w * 0.35);
      return shadowD(outer + hole) + `<path d="${outer + hole}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.3"/>` +
        `<path d="${hole}" fill="none" stroke="${OL}" stroke-width="1.2" opacity="0.3"/>` +
        `<rect x="${w / 2 - tw / 2}" y="0" width="${tw}" height="12" fill="${c[1]}" opacity="0.8" transform="rotate(-3 ${w / 2} 6)"/>`;
    }
  },
  {
    id: "frame-rounded", name: "Rounded frame", cat: "frames", tags: ["rounded", "frame", "soft", "picture"], ratio: 1.3, colors: [P.g700, P.y],
    draw: (w, h, c) => {
      const d = bandRect(w, h, 4, 18, 20, 10);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.5"/>` +
        `<path d="${rrect(11, 11, w - 22, h - 22, 15)}" fill="none" stroke="${c[1]}" stroke-width="2" stroke-dasharray="0.1 5.5" stroke-linecap="round"/>`;
    }
  },
  {
    id: "frame-scalloped", name: "Scalloped frame", cat: "frames", tags: ["scallop", "frame", "cute", "picture"], ratio: 1.3, colors: [P.red, P.y50],
    draw: (w, h, c) => {
      const outer = scallopPath(w, h, 10, 18);
      return shadowD(outer + rectD(22, 22, w - 44, h - 44)) + `<path d="${outer + rectD(22, 22, w - 44, h - 44)}" fill="${c[0]}" fill-rule="evenodd"/>` +
        `<path d="${rectD(18.5, 18.5, w - 37, h - 37)}" fill="none" stroke="${c[1]}" stroke-width="3"/>` +
        `<path d="${walk(w, h, 10, 18, (x, y, dx, dy, ox, oy) => dot(x + ox * 2.5, y + oy * 2.5, 2.2), 0.5)}" fill="${c[1]}"/>`;
    }
  },
  {
    id: "frame-film", name: "Film frame", cat: "frames", tags: ["film", "movie", "photo", "frame", "camera"], ratio: 1.4, colors: [P.ctr, P.bg],
    draw: (w, h, c) => {
      const wide = w >= h, T = 20, t = 7;
      const hole = wide ? rectD(t, T, w - 2 * t, h - 2 * T) : rectD(T, t, w - 2 * T, h - 2 * t);
      let holes = "";
      if (wide) { const n = Math.max(3, Math.round((w - 10) / 13)), s = (w - 10) / n; for (let i = 0; i < n; i++) { const x = 5 + s * (i + 0.5); holes += rrect(x - 3, 6.5, 6, 7, 1.5) + rrect(x - 3, h - 13.5, 6, 7, 1.5); } }
      else { const n = Math.max(3, Math.round((h - 10) / 13)), s = (h - 10) / n; for (let i = 0; i < n; i++) { const y = 5 + s * (i + 0.5); holes += rrect(6.5, y - 3, 7, 6, 1.5) + rrect(w - 13.5, y - 3, 7, 6, 1.5); } }
      return shadowD(rrect(1, 1, w - 2, h - 2, 3) + hole) + `<path d="${rrect(1, 1, w - 2, h - 2, 3) + hole}" fill="${c[0]}" fill-rule="evenodd"/><path d="${holes}" fill="${c[1]}"/>` +
        `<path d="${hole}" fill="none" stroke="${lt(c[0], 0.35)}" stroke-width="1.2"/>`;
    }
  },
  {
    id: "frame-notched", name: "Notched frame", cat: "frames", tags: ["notched", "frame", "ticket", "vintage"], ratio: 1.4, colors: [P.blue, P.y50],
    draw: (w, h, c) => {
      const notch = (a, n) => polyD([[a + n, a], [w - a - n, a], [w - a - n, a + n], [w - a, a + n], [w - a, h - a - n], [w - a - n, h - a - n], [w - a - n, h - a], [a + n, h - a], [a + n, h - a - n], [a, h - a - n], [a, a + n], [a + n, a + n]]);
      const outer = notch(4, 12);
      return shadowD(outer + rectD(19, 19, w - 38, h - 38)) + `<path d="${outer + rectD(19, 19, w - 38, h - 38)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<path d="${notch(11, 8)}" fill="none" stroke="${c[1]}" stroke-width="1.8" stroke-linejoin="round"/>`;
    }
  },
  {
    id: "frame-circle", name: "Circle frame", cat: "frames", tags: ["circle", "round", "oval", "frame", "portrait"], ratio: 1, colors: [P.g600, P.y],
    draw: (w, h, c) => {
      const rx = w / 2 - 5, ry = h / 2 - 5, t = 14;
      const d = ellD(w / 2, h / 2, rx, ry) + ellD(w / 2, h / 2, rx - t, ry - t);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.5"/>` +
        `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${rx - t / 2}" ry="${ry - t / 2}" fill="none" stroke="${c[1]}" stroke-width="2.4" stroke-dasharray="0.1 6" stroke-linecap="round"/>`;
    }
  },
  {
    id: "frame-hexagon", name: "Hexagon frame", cat: "frames", tags: ["hexagon", "honeycomb", "frame", "chemistry"], ratio: 1.15, colors: [P.y, P.g700],
    draw: (W, H, c) => along(W, H, (w, h) => {
      const outer = roundPoly(hexPts(4, 4, w - 4, h - 4), 6), inner = roundPoly(hexPts(19, 17, w - 19, h - 17), 4), mid = roundPoly(hexPts(11.5, 10.5, w - 11.5, h - 10.5), 5);
      return shadowD(outer + inner) + `<path d="${outer + inner}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>` +
        `<path d="${mid}" fill="none" stroke="${c[1]}" stroke-width="1.8" stroke-dasharray="6 4"/>`;
    })
  },
  {
    id: "frame-binder-clip", name: "Clipped frame", cat: "frames", tags: ["binder clip", "clip", "frame", "office", "photo"], ratio: 1.3, colors: [P.ctr, P.bg, METAL],
    draw: (w, h, c) => {
      const top = 16, outer = rrect(4, top, w - 8, h - top - 4, 3), hole = rectD(14, top + 10, w - 28, h - top - 24);
      const cx = w / 2;
      return shadowD(outer + hole) + `<path d="${outer + hole}" fill="${c[1]}" fill-rule="evenodd" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.35"/>` +
        `<path d="${hole}" fill="none" stroke="${OL}" stroke-width="1" opacity="0.25"/>` +
        `<path d="M${cx - 13} ${top + 4}L${cx - 9} 2H${cx + 9}L${cx + 13} ${top + 4}" fill="none" stroke="${c[2]}" stroke-width="2.6" stroke-linejoin="round"/>` +
        `<path d="M${cx - 13} ${top + 4}L${cx - 9} 2H${cx + 9}L${cx + 13} ${top + 4}" fill="none" stroke="${OL}" stroke-width="0.6" opacity="0.5" stroke-linejoin="round"/>` +
        `<path d="${polyD([[cx - 20, top + 12], [cx + 20, top + 12], [cx + 16, top - 2], [cx - 16, top - 2]])}" fill="${c[0]}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>` +
        `<rect x="${cx - 15}" y="${top - 1}" width="30" height="2.5" fill="${WH}" opacity="0.25"/>`;
    }
  },
  {
    id: "frame-pushpin-note", name: "Pinned note card", cat: "frames", tags: ["pushpin", "note", "bulletin board", "pinned", "card"], ratio: 1.3, colors: [P.red, P.y50, P.g500],
    draw: (w, h, c) => {
      const card = rrect(5, 12, w - 10, h - 17, 3), cx = w / 2;
      return shadowD(card, 3, 4.5, 0.18) + `<path d="${card}" fill="${c[1]}" stroke="${OL}" stroke-width="0.8" stroke-opacity="0.3"/>` +
        `<path d="${rrect(11, 18, w - 22, h - 29, 2)}" fill="none" stroke="${c[2]}" stroke-width="1.5" opacity="0.6"/>` +
        `<ellipse cx="${cx + 2}" cy="${16}" rx="7" ry="3" fill="${OL}" opacity="0.2"/>` +
        `<circle cx="${cx}" cy="11" r="8" fill="${c[0]}" stroke="${OL}" stroke-width="1.3"/><circle cx="${cx}" cy="11" r="4.5" fill="${lt(c[0], 0.25)}"/>` +
        `<circle cx="${cx - 2.5}" cy="8.5" r="2" fill="${WH}" opacity="0.7"/>`;
    }
  },
  {
    id: "frame-double-mat", name: "Double mat frame", cat: "frames", tags: ["mat", "gallery", "museum", "frame", "classic"], ratio: 1.3, colors: [P.g900, P.bg, P.y],
    draw: (w, h, c) => shadowD(bandRect(w, h, 3, 23)) + `<path d="${bandRect(w, h, 3, 13)}" fill="${c[0]}" fill-rule="evenodd"/>` +
      `<path d="${bandRect(w, h, 13, 23)}" fill="${c[1]}" fill-rule="evenodd"/>` +
      `<path d="${rectD(23, 23, w - 46, h - 46)}" fill="none" stroke="${c[2]}" stroke-width="2"/>` +
      `<path d="M3 3L13 13M${w - 3} 3L${w - 13} 13M${w - 3} ${h - 3}L${w - 13} ${h - 13}M3 ${h - 3}L13 ${h - 13}" stroke="${lt(c[0], 0.25)}" stroke-width="1"/>` +
      `<path d="${rectD(13, 13, w - 26, h - 26)}" fill="none" stroke="${OL}" stroke-width="0.8" opacity="0.35"/>`
  }
];

/* =========================================================
   LABELS
   ========================================================= */
const LP = 5;
const labels = [
  {
    id: "label-tag", name: "Tag label", cat: "labels", tags: ["tag", "price tag", "label"], ratio: 2.6, colors: [P.g700, P.y],
    draw: (w, h, c) => {
      const x0 = LP, x1 = w - LP, y0 = LP, y1 = h - LP, cy = h / 2, pt = Math.min((y1 - y0) * 0.5, 34);
      const d = roundPoly([[x0, cy], [x0 + pt, y0], [x1, y0], [x1, y1], [x0 + pt, y1]], 7), hx = x0 + pt * 0.7;
      return shadowD(d) + `<path d="${d + dot(hx, cy, 5)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<circle cx="${hx}" cy="${cy}" r="8.5" fill="none" stroke="${c[1]}" stroke-width="3"/>` +
        `<path d="${roundPoly([[x0 + 10, cy], [x0 + pt + 3, y0 + 7], [x1 - 7, y0 + 7], [x1 - 7, y1 - 7], [x0 + pt + 3, y1 - 7]], 4)}" fill="none" stroke="${WH}" stroke-width="1.6" stroke-dasharray="5 4" opacity="0.7"/>`;
    }
  },
  {
    id: "label-pill", name: "Pill label", cat: "labels", tags: ["pill", "rounded", "label", "button"], ratio: 3.2, colors: [P.blue, P.g100, P.y],
    draw: (w, h, c) => {
      const r = (h - 2 * LP) / 2, d = rrect(LP, LP, w - 2 * LP, h - 2 * LP, r);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2"/>` +
        `<path d="${rrect(LP + 6, LP + 6, w - 2 * LP - 12, h - 2 * LP - 12, r - 6)}" fill="none" stroke="${c[1]}" stroke-width="2"/>` +
        `<circle cx="${LP + r}" cy="${h / 2}" r="${Math.min(12, r * 0.35)}" fill="${c[2]}" stroke="${OL}" stroke-width="1.5"/>`;
    }
  },
  {
    id: "label-bracket", name: "Bracket label", cat: "labels", tags: ["bracket", "label", "highlight", "modern"], ratio: 3.2, colors: [P.g700, P.g100],
    draw: (w, h, c) => {
      const b = Math.min(18, w * 0.15);
      return `<rect x="${LP + 4}" y="${LP + 4}" width="${w - 2 * LP - 8}" height="${h - 2 * LP - 8}" fill="${c[1]}"/>` +
        `<path d="M${LP + b} ${LP}H${LP}V${h - LP}H${LP + b}M${w - LP - b} ${LP}H${w - LP}V${h - LP}H${w - LP - b}" fill="none" stroke="${c[0]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  },
  {
    id: "label-arrow", name: "Arrow label", cat: "labels", tags: ["arrow", "label", "sign", "next step"], ratio: 3.2, colors: [P.red, P.y50],
    draw: (w, h, c) => {
      const x0 = LP, x1 = w - LP, y0 = LP, y1 = h - LP, cy = h / 2, pt = Math.min((y1 - y0) * 0.5, (x1 - x0) * 0.3), nt = pt * 0.55;
      const d = roundPoly([[x0, y0], [x1 - pt, y0], [x1, cy], [x1 - pt, y1], [x0, y1], [x0 + nt, cy]], 4);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="${roundPoly([[x0 + 10, y0 + 7], [x1 - pt - 2, y0 + 7], [x1 - 9, cy], [x1 - pt - 2, y1 - 7], [x0 + 10, y1 - 7], [x0 + nt + 7, cy]], 3)}" fill="none" stroke="${c[1]}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    }
  },
  {
    id: "label-specimen", name: "Specimen label", cat: "labels", tags: ["specimen", "museum", "collection", "label", "card"], ratio: 1.8, colors: [P.g900, P.bg, P.muted],
    draw: (w, h, c) => {
      const d = rectD(LP, LP, w - 2 * LP, h - 2 * LP);
      let lines = "";
      for (let y = LP + 40; y < h - LP - 8; y += 14) lines += `M${LP + 14} ${y}H${w - LP - 14}`;
      return shadowD(d) + `<path d="${d}" fill="${c[1]}" stroke="${c[0]}" stroke-width="2.5"/>` +
        `<path d="${rectD(LP + 5, LP + 5, w - 2 * LP - 10, h - 2 * LP - 10)}" fill="none" stroke="${c[0]}" stroke-width="1"/>` +
        `<rect x="${LP + 5}" y="${LP + 5}" width="${w - 2 * LP - 10}" height="16" fill="${c[0]}"/>` +
        `<path d="${lines}" stroke="${c[2]}" stroke-width="1" opacity="0.5" stroke-dasharray="2 2"/>`;
    }
  },
  {
    id: "label-hanging", name: "Hanging sign label", cat: "labels", tags: ["hanging", "sign", "label", "door sign"], ratio: 1.3, colors: [P.wood, P.y50, P.red],
    draw: (w, h, c) => {
      const ty = 30, cx = w / 2, d = rrect(LP, ty, w - 2 * LP, h - ty - LP, 8), hx1 = LP + 16, hx2 = w - LP - 16;
      return `<path d="M${hx1} ${ty + 9}L${cx} 7L${hx2} ${ty + 9}" fill="none" stroke="${P.muted}" stroke-width="2"/>` +
        shadowD(d) + `<path d="${d + dot(hx1, ty + 9, 3) + dot(hx2, ty + 9, 3)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="2"/>` +
        `<path d="${rrect(LP + 7, ty + 17, w - 2 * LP - 14, h - ty - LP - 24, 4)}" fill="none" stroke="${c[1]}" stroke-width="1.8" stroke-dasharray="6 4"/>` +
        `<circle cx="${cx}" cy="7" r="5" fill="${c[2]}" stroke="${OL}" stroke-width="1.3"/>`;
    }
  },
  {
    id: "label-flag", name: "Flag label", cat: "labels", tags: ["flag", "label", "pennant", "milestone"], ratio: 2.6, colors: [P.g600, P.y50, P.wood],
    draw: (w, h, c) => {
      const px = LP + 4, fx0 = px + 5, fx1 = w - LP, fy0 = LP + 6, fy1 = h - LP - 14, notch = Math.min(18, (fx1 - fx0) * 0.15);
      const d = polyD([[fx0, fy0], [fx1, fy0], [fx1 - notch, (fy0 + fy1) / 2], [fx1, fy1], [fx0, fy1]]);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M${fx0 + 6} ${fy0 + 6}H${fx1 - 8}" stroke="${c[1]}" stroke-width="2" opacity="0.7" stroke-linecap="round"/>` +
        `<rect x="${px - 3}" y="${LP + 2}" width="6" height="${h - 2 * LP - 2}" rx="3" fill="${c[2]}" stroke="${OL}" stroke-width="1.5"/>` +
        `<circle cx="${px}" cy="${LP + 2}" r="4.5" fill="${c[2]}" stroke="${OL}" stroke-width="1.5"/>`;
    }
  },
  {
    id: "label-ribbon", name: "Ribbon label", cat: "labels", tags: ["ribbon", "label", "banner", "notched"], ratio: 3.8, colors: [P.blue, P.y50],
    draw: (w, h, c) => {
      const y0 = h * 0.2, y1 = h * 0.8, cy = h / 2, n = Math.min(14, w * 0.08);
      const d = polyD([[LP, y0], [w - LP, y0], [w - LP - n, cy], [w - LP, y1], [LP, y1], [LP + n, cy]]);
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="M${LP + n + 4} ${y0 + 5}H${w - LP - n - 4}M${LP + n + 4} ${y1 - 5}H${w - LP - n - 4}" stroke="${c[1]}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
    }
  }
];

/* =========================================================
   DIVIDERS (horizontal line; turns vertical when tall)
   ========================================================= */
const divItem = (id, name, tags, colors, fn, ratio = 6) => ({ id, name, cat: "dividers", tags, ratio, colors, draw: (w, h, c) => along(w, h, (L, T, rot) => fn(L, T, c, rot)) });
function waveD(x0, x1, y, amp, half) {
  const n = Math.max(2, Math.round((x1 - x0) / half)), s = (x1 - x0) / n;
  let d = `M${x0} ${y}`;
  for (let i = 0; i < n; i++) d += `Q${x0 + s * (i + 0.5)} ${y + (i % 2 ? amp * 2 : -amp * 2)} ${x0 + s * (i + 1)} ${y}`;
  return d;
}
const dividers = [
  divItem("divider-dots", "Line with dots", ["line", "dots", "divider", "separator"], [P.g700, P.y],
    (L, T, c) => {
      const y = T / 2, cx = L / 2;
      return `<path d="M12 ${y}H${cx - 26}M${cx + 26} ${y}H${L - 12}" stroke="${c[0]}" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="8" cy="${y}" r="4.5" fill="${c[0]}"/><circle cx="${L - 8}" cy="${y}" r="4.5" fill="${c[0]}"/>` +
        `<circle cx="${cx - 17}" cy="${y}" r="3" fill="${c[0]}"/><circle cx="${cx + 17}" cy="${y}" r="3" fill="${c[0]}"/>` +
        `<path d="M${cx} ${y - 9}L${cx + 9} ${y}L${cx} ${y + 9}L${cx - 9} ${y}Z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2" stroke-linejoin="round"/>`;
    }),
  divItem("divider-wave", "Wave divider", ["wave", "wavy", "water", "sound", "divider"], [P.blue, P.g500],
    (L, T, c) => `<path d="${waveD(8, L - 8, T / 2, 6, 18)}" fill="none" stroke="${c[0]}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="${waveD(8, L - 8, T / 2 + 9, 4, 18)}" fill="none" stroke="${c[1]}" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`),
  divItem("divider-dashed", "Dashed divider", ["dashed", "cut line", "divider", "line"], [P.ink, P.red],
    (L, T, c) => dashLine(20, T / 2, L - 20, T / 2, 12, 8, `stroke="${c[0]}" stroke-width="4" stroke-linecap="round"`) +
      `<circle cx="9" cy="${T / 2}" r="5.5" fill="${c[1]}"/><circle cx="${L - 9}" cy="${T / 2}" r="5.5" fill="${c[1]}"/>`),
  divItem("divider-beaker", "Beaker divider", ["beaker", "flask", "chemistry", "lab", "divider"], [P.g700, P.blue],
    (L, T, c, rot) => {
      const y = T / 2, cx = L / 2;
      return `<path d="M8 ${y}H${cx - 30}M${cx + 30} ${y}H${L - 8}" stroke="${c[0]}" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="${cx - 38}" cy="${y}" r="3.5" fill="${c[1]}"/><circle cx="${cx + 38}" cy="${y}" r="3.5" fill="${c[1]}"/>` +
        `<g transform="rotate(${rot ? -90 : 0} ${cx} ${y})"><g transform="translate(${cx} ${y + 3}) scale(2.1) translate(${-cx} ${-y})">${miniFlask(cx, y, c[1])}</g>` +
        `<circle cx="${cx - 3}" cy="${y - 22}" r="2.6" fill="none" stroke="${c[1]}" stroke-width="1.5"/><circle cx="${cx + 4}" cy="${y - 29}" r="3.4" fill="none" stroke="${c[1]}" stroke-width="1.5"/></g>`;
    }),
  divItem("divider-leaf-vine", "Leaf vine divider", ["vine", "leaves", "nature", "plant", "divider"], [P.g700, P.g500, P.red],
    (L, T, c) => { const v = vineSeg(8, T / 2, L - 8, T / 2, 3, 16, c[0], c[1], c[2], 13); return `<path d="${v.stem}" fill="none" stroke="${c[0]}" stroke-width="2.6" stroke-linecap="round"/>${v.leaves}<path d="${v.berries}" fill="${c[2]}"/>`; }),
  divItem("divider-double-rule", "Double rule", ["double line", "rule", "classic", "divider"], [P.g900, P.y],
    (L, T, c) => {
      const y = T / 2, cx = L / 2;
      return `<path d="M8 ${y - 4}H${L - 8}" stroke="${c[0]}" stroke-width="4"/><path d="M8 ${y + 4}H${L - 8}" stroke="${c[0]}" stroke-width="1.5"/>` +
        `<path d="M${cx} ${y - 12}L${cx + 12} ${y}L${cx} ${y + 12}L${cx - 12} ${y}Z" fill="${c[1]}" stroke="${c[0]}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<circle cx="${cx}" cy="${y}" r="3" fill="${c[0]}"/>`;
    }),
  divItem("divider-zigzag", "Zigzag divider", ["zigzag", "chevron", "divider", "line"], [P.red, P.y],
    (L, T, c) => {
      const y = T / 2, n = Math.max(4, Math.round((L - 16) / 12)), s = (L - 16) / n;
      let d = `M8 ${y + 5}`, dots = "";
      for (let i = 1; i <= n; i++) { const yy = i % 2 ? y - 5 : y + 5; d += `L${8 + s * i} ${yy}`; if (i % 2 === 0 && i < n) dots += dot(8 + s * i, y + 12, 1.8); }
      return `<path d="${d}" fill="none" stroke="${c[0]}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/><path d="${dots}" fill="${c[1]}"/>`;
    }),
  divItem("divider-atom", "Atom divider", ["atom", "science", "physics", "chemistry", "divider"], [P.g700, P.blue, P.y],
    (L, T, c) => {
      const y = T / 2, cx = L / 2;
      return `<path d="M10 ${y}H${cx - 32}M${cx + 32} ${y}H${L - 10}" stroke="${c[0]}" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="7" cy="${y}" r="4" fill="${c[0]}"/><circle cx="${L - 7}" cy="${y}" r="4" fill="${c[0]}"/>` +
        `<g fill="none" stroke="${c[1]}" stroke-width="2.4"><ellipse cx="${cx}" cy="${y}" rx="24" ry="8.5"/><ellipse cx="${cx}" cy="${y}" rx="24" ry="8.5" transform="rotate(60 ${cx} ${y})"/><ellipse cx="${cx}" cy="${y}" rx="24" ry="8.5" transform="rotate(-60 ${cx} ${y})"/></g>` +
        `<circle cx="${cx}" cy="${y}" r="5" fill="${c[2]}" stroke="${OL}" stroke-width="1.3"/><circle cx="${cx + 24}" cy="${y}" r="2.6" fill="${c[0]}"/><circle cx="${cx - 12}" cy="${y - 20.8}" r="2.6" fill="${c[0]}"/>`;
    })
];

/* =========================================================
   BANNERS & RIBBONS
   ========================================================= */
const banners = [
  {
    id: "banner-ribbon", name: "Wavy ribbon banner", cat: "banners", tags: ["ribbon", "banner", "wavy", "title"], ratio: 4, colors: [P.red, P.y50],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const bh = Math.min(T * 0.56, 64), yt = (T - bh) / 2, A = Math.min(T * 0.14, 12), n = 12, x0 = 6, x1 = L - 6;
      const top = `C${x0 + L * 0.33} ${yt - A} ${x0 + L * 0.66} ${yt + A} ${x1} ${yt}`;
      const d = `M${x0} ${yt}${top}L${x1 - n} ${yt + bh / 2}L${x1} ${yt + bh}C${x0 + L * 0.66} ${yt + bh + A} ${x0 + L * 0.33} ${yt + bh - A} ${x0} ${yt + bh}L${x0 + n} ${yt + bh / 2}Z`;
      const line = off => `M${x0 + n} ${yt + off}C${x0 + L * 0.33} ${yt + off - A} ${x0 + L * 0.66} ${yt + off + A} ${x1 - n} ${yt + off}`;
      return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="${line(6) + line(bh - 6)}" fill="none" stroke="${c[1]}" stroke-width="1.6" opacity="0.8"/>`;
    })
  },
  {
    id: "banner-bunting", name: "Pennant bunting", cat: "banners", tags: ["bunting", "pennant", "flags", "party", "celebrate"], ratio: 4, colors: [P.g500, P.y, P.blue],
    draw: (w, h, c) => {
      const rows = Math.max(1, Math.floor(h / 95)), rh = h / rows;
      let s = "";
      for (let r = 0; r < rows; r++) {
        const y0 = r * rh + 8, sag = Math.min(14, w * 0.06), n = Math.max(2, Math.round((w - 16) / 38)), fw = (w - 16) / n;
        const yAt = x => { const t = (x - 4) / (w - 8); return y0 + 4 * sag * t * (1 - t); };
        const fl = Math.min(rh - 24, fw * 1.15, 52);
        s += `<path d="M4 ${y0}Q${w / 2} ${y0 + 2 * sag} ${w - 4} ${y0}" fill="none" stroke="${P.muted}" stroke-width="1.8"/>`;
        for (let i = 0; i < n; i++) {
          const xa = 8 + i * fw + fw * 0.07, xb = xa + fw * 0.86, ya = yAt(xa), yb = yAt(xb), tip = [(xa + xb) / 2, (ya + yb) / 2 + fl];
          const d = polyD([[xa, ya], [xb, yb], tip]);
          s += shadowD(d, 1.5, 2.5, 0.14) + `<path d="${d}" fill="${c[(i + r) % 3]}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>` +
            `<path d="${polyD([[xa + 3, ya + 2], [(xa + xb) / 2, (ya + yb) / 2 + 1.5], [tip[0] - 1, tip[1] - 6]])}" fill="${WH}" opacity="0.2"/>`;
        }
      }
      return s;
    }
  },
  {
    id: "banner-scroll", name: "Scroll banner", cat: "banners", tags: ["scroll", "parchment", "history", "banner", "title"], ratio: 3.5, colors: [P.wall, P.wood],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const bh = Math.min(T * 0.66, 72), yt = (T - bh) / 2, rw = 15, x0 = 4, x1 = L - 4;
      const body = rectD(x0 + rw / 2, yt, x1 - x0 - rw, bh);
      const roll = x => `<rect x="${x}" y="${yt - 6}" width="${rw}" height="${bh + 12}" rx="${rw / 2}" fill="${c[1]}" stroke="${OL}" stroke-width="1.8"/>` +
        `<rect x="${x + 3}" y="${yt - 2}" width="3" height="${bh + 4}" rx="1.5" fill="${WH}" opacity="0.35"/>` +
        `<circle cx="${x + rw / 2}" cy="${yt - 6 + rw / 2}" r="3.5" fill="none" stroke="${dk(c[1], 0.3)}" stroke-width="1.4"/>`;
      return shadowD(rectD(x0, yt - 6, x1 - x0, bh + 12)) + `<path d="${body}" fill="${c[0]}" stroke="${OL}" stroke-width="1.8"/>` +
        `<path d="M${x0 + rw + 6} ${yt + 7}H${x1 - rw - 6}M${x0 + rw + 6} ${yt + bh - 7}H${x1 - rw - 6}" stroke="${dk(c[0], 0.15)}" stroke-width="1.2"/>` +
        roll(x0) + roll(x1 - rw);
    })
  },
  {
    id: "banner-flag", name: "Waving flag", cat: "banners", tags: ["flag", "waving", "pole", "goal", "milestone"], ratio: 1.4, colors: [P.g700, P.y, P.wood],
    draw: (w, h, c) => {
      const px = 10, fx = px + 4, fy = 12, fw = w - fx - 6, fh = Math.min((h - 18) * 0.62, fw * 0.75), A = Math.min(8, fh * 0.12);
      const top = `C${fx + fw * 0.33} ${fy - A} ${fx + fw * 0.66} ${fy + A} ${fx + fw} ${fy}`;
      const d = `M${fx} ${fy}${top}V${fy + fh}C${fx + fw * 0.66} ${fy + fh + A} ${fx + fw * 0.33} ${fy + fh - A} ${fx} ${fy + fh}Z`;
      const mid = fy + fh / 2, sb = fh * 0.12;
      const stripe = `M${fx} ${mid - sb}C${fx + fw * 0.33} ${mid - sb - A} ${fx + fw * 0.66} ${mid - sb + A} ${fx + fw} ${mid - sb}V${mid + sb}C${fx + fw * 0.66} ${mid + sb + A} ${fx + fw * 0.33} ${mid + sb - A} ${fx} ${mid + sb}Z`;
      return shadowD(d) + `<path d="${d}" fill="${c[0]}"/><path d="${stripe}" fill="${c[1]}"/><path d="${d}" fill="none" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<rect x="${px - 3}" y="8" width="6" height="${h - 12}" rx="3" fill="${c[2]}" stroke="${OL}" stroke-width="1.5"/><circle cx="${px}" cy="7" r="5" fill="${c[1]}" stroke="${OL}" stroke-width="1.5"/>`;
    }
  },
  {
    id: "banner-arrow", name: "Arrow sign banner", cat: "banners", tags: ["arrow", "sign", "banner", "direction", "this way"], ratio: 3.5, colors: [P.blue, P.y50, P.y],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const bh = Math.min(T * 0.7, 80), y0 = (T - bh) / 2 - 3, y1 = y0 + bh, cy = (y0 + y1) / 2, pt = Math.min(bh * 0.5, L * 0.25), nt = pt * 0.45;
      const d = roundPoly([[5, y0], [L - 5 - pt, y0], [L - 5, cy], [L - 5 - pt, y1], [5, y1], [5 + nt, cy]], 5);
      return `<path d="${d}" fill="${OL}" opacity="0.15" transform="translate(2 9)"/><path d="${d}" fill="${dk(c[0], 0.3)}" stroke="${OL}" stroke-width="2" stroke-linejoin="round" transform="translate(0 6)"/>` +
        `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="${roundPoly([[13, y0 + 8], [L - 7 - pt, y0 + 8], [L - 15, cy], [L - 7 - pt, y1 - 8], [13, y1 - 8], [13 + nt * 0.6, cy]], 3)}" fill="none" stroke="${c[1]}" stroke-width="2"/>` +
        `<circle cx="${12 + nt + 6}" cy="${cy}" r="3.5" fill="${c[2]}" stroke="${OL}" stroke-width="1.2"/>`;
    })
  },
  {
    id: "banner-rosette", name: "Award rosette", cat: "banners", tags: ["rosette", "award", "ribbon", "prize", "first place", "winner"], ratio: 0.72, colors: [P.blue, P.y, P.y50],
    draw: (w, h, c) => fit(w, h, 100, 140, (() => {
      const tail = (x, rot) => `<path d="${polyD([[x - 13, 60], [x + 13, 60], [x + 13, 132], [x, 122], [x - 13, 132]])}" fill="${c[0]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round" transform="rotate(${rot} ${x} 60)"/>`;
      const ros = bumpyD(50, 50, 40, 40, 22, 0.56);
      return `<g opacity="0.18" transform="translate(2.5 3.5)"><path d="${ros}" fill="${OL}"/></g>` + tail(36, 14) + tail(64, -14) +
        `<path d="${ros}" fill="${c[0]}" stroke="${OL}" stroke-width="1.8"/>` +
        `<path d="${bumpyD(50, 50, 31, 31, 18, 0.56)}" fill="${lt(c[0], 0.3)}"/>` +
        `<circle cx="50" cy="50" r="24" fill="${c[1]}" stroke="${OL}" stroke-width="1.8"/><circle cx="50" cy="50" r="19" fill="none" stroke="${c[2]}" stroke-width="1.6" stroke-dasharray="3 2.5"/>` +
        `<path d="${roundPoly(starPts(50, 51, 11, 5, 5), 1)}" fill="${c[2]}"/>`;
    })())
  },
  {
    id: "banner-circle-badge", name: "Circle badge", cat: "banners", tags: ["badge", "circle", "seal", "emblem", "laurel"], ratio: 1, colors: [P.g700, P.y50, P.y],
    draw: (w, h, c) => fit(w, h, 100, 100, (() => {
      let leaves = "";
      for (let i = 0; i < 6; i++) {
        const a = 115 + i * 17, x = 50 + Math.cos(a * D2R) * 34, y = 50 + Math.sin(a * D2R) * 34;
        leaves += leafAt(x, y, a + 90 + 30, 10, c[2]) + leafAt(100 - x, y, 180 - (a + 90 + 30), 10, c[2]);
      }
      return shadowD(ellD(50, 50, 47, 47)) + `<circle cx="50" cy="50" r="47" fill="${c[0]}" stroke="${OL}" stroke-width="2"/>` +
        `<circle cx="50" cy="50" r="41" fill="none" stroke="${c[1]}" stroke-width="1.6" stroke-dasharray="0.1 4.5" stroke-linecap="round"/>` +
        `<circle cx="50" cy="50" r="30" fill="${c[1]}" stroke="${OL}" stroke-width="1.5"/>` + leaves +
        `<path d="${roundPoly(starPts(50, 13, 6, 2.6, 5), 0.6)}" fill="${c[2]}"/>`;
    })())
  },
  {
    id: "banner-plaque", name: "Title plaque", cat: "banners", tags: ["plaque", "title", "sign", "award", "nameplate"], ratio: 3, colors: [P.g900, P.y, P.y],
    draw: (w, h, c) => {
      const o = rrect(4, 4, w - 8, h - 8, 12), i = rrect(17, 17, w - 34, h - 34, 6);
      return shadowD(o) + `<path d="${o}" fill="${c[0]}" stroke="${OL}" stroke-width="2"/>` +
        `<path d="${rrect(8, 8, w - 16, h - 16, 9)}" fill="none" stroke="${lt(c[0], 0.25)}" stroke-width="1.2"/>` +
        `<path d="${i}" fill="${lt(c[0], 0.12)}" stroke="${c[1]}" stroke-width="2.2"/>` +
        [[10.5, 10.5], [w - 10.5, 10.5], [w - 10.5, h - 10.5], [10.5, h - 10.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${c[2]}" stroke="${OL}" stroke-width="0.9"/><path d="M${x - 1.8} ${y - 1.8}L${x + 1.8} ${y + 1.8}" stroke="${OL}" stroke-width="0.9"/>`).join("");
    }
  },
  {
    id: "banner-folded", name: "Folded ribbon banner", cat: "banners", tags: ["ribbon", "banner", "folded", "classic", "title"], ratio: 4, colors: [P.g600, P.y50],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const d0 = 12, bh = Math.min(T * 0.56, 62), yt = (T - bh - d0) / 2, e = Math.min(26, L * 0.12), A = 5 + e, nt = 10;
      const tailL = polyD([[4, yt + d0], [A, yt + d0], [A, yt + bh + d0], [4, yt + bh + d0], [4 + nt, yt + d0 + bh / 2]]);
      const tailR = polyD([[L - 4, yt + d0], [L - A, yt + d0], [L - A, yt + bh + d0], [L - 4, yt + bh + d0], [L - 4 - nt, yt + d0 + bh / 2]]);
      const front = rectD(A, yt, L - 2 * A, bh);
      const fold = (x, s) => `<path d="${polyD([[x, yt + bh], [x + s * 10, yt + bh], [x, yt + bh + d0]])}" fill="${dk(c[0], 0.4)}" stroke="${OL}" stroke-width="1.5" stroke-linejoin="round"/>`;
      return shadowD(front + tailL + tailR) +
        `<path d="${tailL + tailR}" fill="${dk(c[0], 0.18)}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>` + fold(A, -1).replace("", "") + fold(L - A, 1) +
        `<path d="${front}" fill="${c[0]}" stroke="${OL}" stroke-width="1.8"/>` +
        `<path d="M${A + 5} ${yt + 5}H${L - A - 5}M${A + 5} ${yt + bh - 5}H${L - A - 5}" stroke="${c[1]}" stroke-width="1.5" opacity="0.8"/>`;
    })
  },
  {
    id: "banner-hanging", name: "Hanging banner", cat: "banners", tags: ["hanging", "banner", "pennant", "wall", "vertical"], ratio: 0.7, colors: [P.blue, P.y50, P.wood],
    draw: (w, h, c) => {
      const ry = 16, x0 = 12, x1 = w - 12, vb = Math.min(22, (x1 - x0) * 0.3);
      const cloth = polyD([[x0, ry], [x1, ry], [x1, h - 4], [w / 2, h - 4 - vb], [x0, h - 4]]);
      const inner = polyD([[x0 + 7, ry + 8], [x1 - 7, ry + 8], [x1 - 7, h - 15], [w / 2, h - 15 - vb * 0.9], [x0 + 7, h - 15]]);
      return `<path d="M8 ${ry}L${w / 2} 3L${w - 8} ${ry}" fill="none" stroke="${P.muted}" stroke-width="1.8"/>` +
        shadowD(cloth) + `<path d="${cloth}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
        `<path d="${inner}" fill="none" stroke="${c[1]}" stroke-width="1.8" stroke-dasharray="6 4" stroke-linejoin="round"/>` +
        `<rect x="4" y="${ry - 4}" width="${w - 8}" height="8" rx="4" fill="${c[2]}" stroke="${OL}" stroke-width="1.5"/>` +
        `<circle cx="${w / 2}" cy="3.5" r="3" fill="${c[2]}" stroke="${OL}" stroke-width="1.2"/>`;
    }
  }
];

/* =========================================================
   LAYERED PAPER
   ========================================================= */
const sheet = (x, y, sw, sh, rot, fill, extra = "") => {
  const cx = x + sw / 2, cy = y + sh / 2, d = rectD(x, y, sw, sh);
  return `<g transform="rotate(${rot} ${cx} ${cy})">${paperShadow(d)}<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="0.7" stroke-opacity="0.25"/>${extra}</g>`;
};
const smallRot = (w, h, k = 1) => Math.atan(7 / Math.max(w, h)) / D2R * k;
const papers = [
  {
    id: "paper-stack-2", name: "Two-sheet stack", cat: "paper", tags: ["layered", "paper", "stack", "background"], ratio: 1.3, colors: [P.y50, P.g500],
    draw: (w, h, c) => sheet(12, 10, w - 20, h - 18, smallRot(w, h), c[1]) + sheet(6, 6, w - 20, h - 18, -smallRot(w, h, 0.4), c[0])
  },
  {
    id: "paper-stack-3", name: "Three-sheet stack", cat: "paper", tags: ["layered", "paper", "stack", "background", "colorful"], ratio: 1.3, colors: [P.bg, P.y, P.blue],
    draw: (w, h, c) => sheet(14, 11, w - 24, h - 20, smallRot(w, h, 1.2), c[2]) + sheet(9, 8, w - 22, h - 18, -smallRot(w, h, 0.8), c[1]) + sheet(6, 6, w - 20, h - 17, 0, c[0])
  },
  {
    id: "paper-deckle", name: "Deckle-edge sheet", cat: "paper", tags: ["deckle", "handmade", "paper", "rough edge", "vintage"], ratio: 0.8, colors: [P.wall, P.wood],
    draw: (w, h, c) => {
      const J = jagPts(w, h, 7, 3.5, 1.6, 51), d = polyD(J), R = rng(52);
      let f = "";
      for (let i = 0; i < Math.min(30, w * h / 600); i++) { const x = 12 + R() * (w - 24), y = 12 + R() * (h - 24), a = R() * 6; f += `M${x} ${y}q${a} ${-2} ${4 + a} 1`; }
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}"/><path d="${f}" fill="none" stroke="${c[1]}" stroke-width="0.6" opacity="0.35"/>` +
        `<path d="${d}" fill="none" stroke="${dk(c[0], 0.12)}" stroke-width="1.4"/>`;
    }
  },
  {
    id: "paper-construction", name: "Construction paper", cat: "paper", tags: ["construction paper", "craft", "colored paper", "background"], ratio: 1.3, colors: [P.g600, P.y],
    draw: (w, h, c) => {
      const J = jagPts(w, h, 5, 5, 0.7, 61), d = polyD(J), R = rng(62);
      let a = "", b = "";
      const n = Math.min(180, Math.round(w * h / 110));
      for (let i = 0; i < n; i++) { const x = 8 + R() * (w - 16), y = 8 + R() * (h - 16), r = 0.4 + R() * 0.8; (i % 3 ? (a += dot(x, y, r)) : (b += dot(x, y, r))); }
      return paperShadow(d) + `<path d="${d}" fill="${c[0]}"/><path d="${a}" fill="${dk(c[0], 0.25)}" opacity="0.35"/><path d="${b}" fill="${c[1]}" opacity="0.5"/>`;
    }
  },
  {
    id: "paper-folded-corner", name: "Folded-corner sheet", cat: "paper", tags: ["folded", "page curl", "paper", "sheet"], ratio: 0.8, colors: [P.bg, P.g200],
    draw: (w, h, c) => {
      const p = 5, f = Math.min(30, Math.min(w, h) * 0.28), x1 = w - p, y1 = h - p;
      const body = `M${p} ${p}H${x1}V${y1 - f}L${x1 - f} ${y1}H${p}Z`;
      return paperShadow(body) + `<path d="${body}" fill="${c[0]}" stroke="${OL}" stroke-width="0.7" stroke-opacity="0.25"/>` +
        `<path d="M${x1} ${y1 - f}Q${x1 - f * 0.55} ${y1 - f * 0.6} ${x1 - f * 0.85} ${y1 - f * 0.95}L${x1 - f} ${y1}Z" fill="${OL}" opacity="0.12" transform="translate(-2 -1)"/>` +
        `<path d="M${x1} ${y1 - f}Q${x1 - f * 0.55} ${y1 - f * 0.6} ${x1 - f * 0.85} ${y1 - f * 0.95}Q${x1 - f * 0.65} ${y1 - f * 0.4} ${x1 - f} ${y1}Z" fill="${c[1]}" stroke="${OL}" stroke-width="0.7" stroke-opacity="0.3"/>`;
    }
  },
  {
    id: "paper-stacked-cards", name: "Fanned cards", cat: "paper", tags: ["cards", "stack", "index cards", "fan", "layered"], ratio: 1.4, colors: [P.red, P.y, P.blue],
    draw: (w, h, c) => {
      const cw = w - 30, ch = h - 26;
      const card = (x, y, rot, col) => sheet(x, y, cw, ch, rot, P.bg, `<rect x="${x}" y="${y}" width="${cw}" height="12" fill="${col}"/>`);
      return card(24, 18, smallRot(w, h, 1.3), c[2]) + card(15, 11, smallRot(w, h, 0.4), c[1]) + card(6, 5, -smallRot(w, h, 0.5), c[0]);
    }
  },
  {
    id: "paper-layered-torn", name: "Torn layered paper", cat: "paper", tags: ["torn", "layered", "paper", "collage"], ratio: 1.3, colors: [P.g500, P.y50],
    draw: (w, h, c) => {
      const base = rectD(6, 6, w - 12, h - 12);
      const R = rng(71), n = Math.max(6, Math.round((w - 12) / 6)), ty = h * 0.58;
      const top = [[6, 6], [w - 6, 6]], edge = [];
      for (let i = n; i >= 0; i--) edge.push([6 + (w - 12) * i / n, ty + (R() * 2 - 1) * 4]);
      const torn = polyD([...top, ...edge]), white = polyD([...top, ...edge.map(p => [p[0], p[1] + 2 + R() * 2])]);
      return paperShadow(base) + `<path d="${base}" fill="${c[1]}"/><path d="${white}" fill="${OL}" opacity="0.12" transform="translate(0 2)"/>` +
        `<path d="${white}" fill="${WH}"/><path d="${torn}" fill="${c[0]}"/>`;
    }
  },
  {
    id: "paper-clipped-stack", name: "Clipped papers", cat: "paper", tags: ["paperclip", "clipped", "stack", "notes", "papers"], ratio: 0.85, colors: [P.bg, P.g200, P.blue],
    draw: (w, h, c) => {
      const s1 = sheet(13, 14, w - 22, h - 22, smallRot(w, h, 1), c[1]), s2 = sheet(6, 8, w - 22, h - 22, 0, c[0]);
      let lines = "";
      for (let y = 34; y < h - 20; y += 11) lines += `M16 ${y}H${w - 26}`;
      const clip = `<path d="M24 26V6A4.5 4.5 0 0 1 33 6V28A6.5 6.5 0 0 1 20 28V9" fill="none" stroke="${c[2]}" stroke-width="2.6" stroke-linecap="round"/>`;
      return s1 + s2 + `<path d="${lines}" stroke="${c[2]}" stroke-width="0.8" opacity="0.35"/>` + clip;
    }
  }
];

/* =========================================================
   STICKERS (die-cut, white edge, soft shadow) — 100 x 100
   ========================================================= */
function stickerBase(kind, c) {
  let die, col;
  if (kind === "square") { die = rrect(4, 4, 92, 92, 22); col = rrect(10, 10, 80, 80, 17); }
  else if (kind === "scallop") { die = bumpyD(50, 50, 40, 40, 14, 0.56); col = bumpyD(50, 50, 34, 34, 14, 0.56); }
  else if (kind === "hex") { die = roundPoly(starPts(50, 50, 48, 48, 3, 0), 9); col = roundPoly(starPts(50, 50, 41, 41, 3, 0), 7); }
  else { die = ellD(50, 50, 46, 46); col = ellD(50, 50, 40, 40); }
  return `<path d="${die}" fill="${OL}" opacity="0.22" transform="translate(2 3.5)"/><path d="${die}" fill="${WH}" stroke="#dfe5e0" stroke-width="0.8"/>` +
    `<path d="${col}" fill="${c[0]}"/>` +
    `<path d="${col}" fill="none" stroke="${lt(c[0], 0.35)}" stroke-width="1.4" stroke-dasharray="3 3" transform="translate(50 50) scale(0.88) translate(-50 -50)" opacity="0.8"/>`;
}
const gloss = `<path d="M24 40Q26 24 42 20Q30 28 28 42Z" fill="${WH}" opacity="0.3"/>`;
const stk = (id, name, tags, kind, colors, icon) => ({
  id, name, cat: "stickers", tags: [...tags, "sticker"], ratio: 1, colors,
  draw: (w, h, c) => fit(w, h, 100, 100, stickerBase(kind, c) + icon(c) + gloss)
});
const stickers = [
  stk("sticker-atom", "Atom sticker", ["atom", "science", "physics", "chemistry"], "circle", [P.blue, P.y50, P.y],
    c => `<g fill="none" stroke="${c[1]}" stroke-width="3.2"><ellipse cx="50" cy="50" rx="27" ry="10"/><ellipse cx="50" cy="50" rx="27" ry="10" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="27" ry="10" transform="rotate(-60 50 50)"/></g>` +
      `<circle cx="50" cy="50" r="6" fill="${c[2]}" stroke="${OL}" stroke-width="1.2"/><circle cx="77" cy="50" r="3" fill="${c[2]}"/><circle cx="36.5" cy="26.6" r="3" fill="${c[2]}"/><circle cx="36.5" cy="73.4" r="3" fill="${c[2]}"/>`),
  stk("sticker-beaker", "Beaker sticker", ["beaker", "chemistry", "lab", "experiment"], "square", [P.g700, P.y50, P.y],
    c => `<path d="M36 26V64Q36 76 48 76H52Q64 76 64 64V26" fill="${WH}" fill-opacity="0.25" stroke="${c[1]}" stroke-width="3.5" stroke-linejoin="round"/>` +
      `<path d="M38 50H62V64Q62 74 52 74H48Q38 74 38 64Z" fill="${c[2]}"/><path d="M31 26H69" stroke="${c[1]}" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="M44 34H52M44 42H50" stroke="${c[1]}" stroke-width="2" stroke-linecap="round"/><circle cx="46" cy="60" r="2.5" fill="${c[1]}"/><circle cx="54" cy="56" r="1.8" fill="${c[1]}"/><circle cx="52" cy="66" r="2" fill="${c[1]}"/>`),
  stk("sticker-magnifier", "Magnifier sticker", ["magnifying glass", "observe", "research", "look closer"], "circle", [P.y, P.ink, P.wood],
    c => `<circle cx="45" cy="45" r="16" fill="${WH}" fill-opacity="0.45" stroke="${c[1]}" stroke-width="5.5"/><path d="M57 57L71 71" stroke="${c[2]}" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M57 57L61 61" stroke="${c[1]}" stroke-width="6" stroke-linecap="round"/><path d="M36 40Q38 33 45 32" fill="none" stroke="${WH}" stroke-width="2.5" stroke-linecap="round"/>`),
  stk("sticker-lightbulb", "Light bulb sticker", ["light bulb", "idea", "bright", "electricity", "invent"], "scallop", [P.g700, P.y50, P.y],
    c => `<path d="M50 24C38 24 32 33 32 41C32 49 38 53 41 58V63H59V58C62 53 68 49 68 41C68 33 62 24 50 24Z" fill="${c[2]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>` +
      `<rect x="41" y="63" width="18" height="10" rx="2" fill="${c[1]}" stroke="${OL}" stroke-width="1.5"/><path d="M41 67H59M41 70.5H59" stroke="${OL}" stroke-width="1" opacity="0.6"/><path d="M46 73H54L52 77H48Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.2"/>` +
      `<path d="M45 58V46L50 50L55 46V58" fill="none" stroke="${dk(c[2], 0.35)}" stroke-width="1.6" stroke-linejoin="round"/><path d="M40 36Q42 30 48 29" fill="none" stroke="${WH}" stroke-width="2.4" stroke-linecap="round"/>`),
  stk("sticker-leaf", "Leaf sticker", ["leaf", "plant", "nature", "botany", "green"], "circle", [P.g500, P.y50, P.g900],
    c => `<path d="M28 72C26 44 46 27 74 26C75 54 58 73 28 72Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.6"/><path d="M28 72Q48 54 66 34M40 60L39 48M48 52L48 40M55 45L58 36M40 60L52 61M48 52L60 53" fill="none" stroke="${c[2]}" stroke-width="2" stroke-linecap="round"/><path d="M28 72L23 77" stroke="${c[2]}" stroke-width="3" stroke-linecap="round"/>`),
  stk("sticker-rocket", "Rocket sticker", ["rocket", "space", "launch", "astronomy"], "circle", [P.blue, P.y50, P.red],
    c => `<g transform="rotate(40 50 50)"><circle cx="44" cy="80" r="4" fill="${WH}" opacity="0.8"/><circle cx="54" cy="82" r="5" fill="${WH}" opacity="0.8"/><circle cx="50" cy="76" r="4.5" fill="${WH}" opacity="0.9"/>` +
      `<path d="M41 58L32 68V72L41 66ZM59 58L68 68V72L59 66Z" fill="${c[2]}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<path d="M50 18C60 26 62 44 59 68H41C38 44 40 26 50 18Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>` +
      `<path d="M44 26Q50 18 56 26Z" fill="${c[2]}"/><circle cx="50" cy="40" r="6" fill="${c[0]}" stroke="${OL}" stroke-width="1.8"/><rect x="44" y="68" width="12" height="4" fill="${OL}" opacity="0.6"/></g>`),
  stk("sticker-planet", "Planet sticker", ["planet", "ringed planet", "space", "astronomy"], "circle", [P.ctr, P.y50, P.y],
    c => `<g transform="rotate(-20 50 50)"><path d="M20 50A30 9 0 0 1 80 50" fill="none" stroke="${c[1]}" stroke-width="3.5"/></g>` +
      `<circle cx="50" cy="50" r="17" fill="${c[2]}" stroke="${OL}" stroke-width="1.4"/><path d="M35 44Q50 40 65 45M34 54Q50 50 66 55" fill="none" stroke="${dk(c[2], 0.2)}" stroke-width="2.4"/>` +
      `<g transform="rotate(-20 50 50)"><path d="M80 50A30 9 0 0 1 20 50" fill="none" stroke="${c[1]}" stroke-width="3.5"/></g>` +
      `<circle cx="27" cy="28" r="1.6" fill="${c[1]}"/><circle cx="73" cy="72" r="1.4" fill="${c[1]}"/><circle cx="72" cy="26" r="1.2" fill="${c[1]}"/>`),
  stk("sticker-gear", "Gear sticker", ["gear", "engineering", "machine", "build"], "hex", [P.muted, P.y50, P.y],
    c => {
      const T = [];
      for (let i = 0; i < 8; i++) { const a = i * 45; [-14, -7, 7, 14].forEach((o, j) => { const r = j === 0 || j === 3 ? 20 : 27; T.push([50 + Math.cos((a + o) * D2R) * r, 50 + Math.sin((a + o) * D2R) * r]); }); }
      return `<path d="${roundPoly(T, 1.5) + dot(50, 50, 8)}" fill="${c[1]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.5"/><circle cx="50" cy="50" r="13" fill="none" stroke="${c[2]}" stroke-width="2.4"/>`;
    }),
  stk("sticker-magnet", "Magnet sticker", ["magnet", "magnetism", "attract", "force"], "square", [P.blue, P.y50, P.red],
    c => `<path d="M36 30V50A14 14 0 0 0 64 50V30" fill="none" stroke="${OL}" stroke-width="15.5"/><path d="M36 30V50A14 14 0 0 0 64 50V30" fill="none" stroke="${c[2]}" stroke-width="12"/>` +
      `<path d="M36 24V34M64 24V34" stroke="${OL}" stroke-width="15.5"/><path d="M36 25.2V33M64 25.2V33" stroke="${c[1]}" stroke-width="12"/>` +
      `<path d="M28 18Q36 12 44 18M56 18Q64 12 72 18" fill="none" stroke="${c[1]}" stroke-width="2" stroke-linecap="round"/>`),
  stk("sticker-helix", "Double helix sticker", ["dna", "double helix", "biology", "genetics", "cells"], "circle", [P.g700, P.y50, P.y],
    c => {
      let s1 = "", s2 = "", rungs = "";
      for (let i = 0; i <= 28; i++) {
        const y = 22 + i * 2, a = i / 28 * Math.PI * 2.2, x1 = 50 + Math.sin(a) * 14, x2 = 50 - Math.sin(a) * 14;
        s1 += (i ? "L" : "M") + x1 + " " + y; s2 += (i ? "L" : "M") + x2 + " " + y;
        if (i % 3 === 1) rungs += `M${x1} ${y}L${x2} ${y}`;
      }
      return `<path d="${rungs}" stroke="${c[1]}" stroke-width="2" opacity="0.8"/><path d="${s1}" fill="none" stroke="${c[1]}" stroke-width="4" stroke-linecap="round"/><path d="${s2}" fill="none" stroke="${c[2]}" stroke-width="4" stroke-linecap="round"/>`;
    }),
  stk("sticker-microscope", "Microscope sticker", ["microscope", "biology", "cells", "lab", "observe"], "circle", [P.y, P.ctr, P.blue],
    c => `<rect x="30" y="70" width="40" height="7" rx="3" fill="${c[1]}"/><path d="M60 70V62Q68 54 64 40" fill="none" stroke="${c[1]}" stroke-width="5.5" stroke-linecap="round"/>` +
      `<rect x="34" y="55" width="26" height="4" rx="1.5" fill="${c[1]}"/><g transform="rotate(-28 50 36)"><rect x="44" y="18" width="11" height="28" rx="2" fill="${c[1]}"/><rect x="42" y="14" width="15" height="6" rx="2" fill="${c[2]}"/><rect x="46.5" y="46" width="6" height="6" fill="${c[2]}"/></g>` +
      `<circle cx="64" cy="40" r="4" fill="${c[2]}" stroke="${c[1]}" stroke-width="2"/>`),
  stk("sticker-thermometer", "Thermometer sticker", ["thermometer", "temperature", "heat", "weather"], "square", [P.red, P.bg, P.red],
    c => `<rect x="43" y="20" width="14" height="48" rx="7" fill="${c[1]}" stroke="${OL}" stroke-width="1.6"/><circle cx="50" cy="70" r="11" fill="${c[1]}" stroke="${OL}" stroke-width="1.6"/>` +
      `<rect x="43.8" y="44" width="12.4" height="24" fill="${c[1]}"/><circle cx="50" cy="70" r="7.5" fill="${c[2]}"/><rect x="47.5" y="36" width="5" height="32" rx="2.5" fill="${c[2]}"/>` +
      `<path d="M60 28H65M60 36H63M60 44H65M60 52H63" stroke="${c[1]}" stroke-width="2" stroke-linecap="round"/><circle cx="47" cy="67" r="2" fill="${WH}" opacity="0.6"/>`),
  stk("sticker-lightning", "Lightning sticker", ["lightning", "electricity", "energy", "power", "storm"], "circle", [P.ctr, P.y50, P.y],
    c => `<polygon points="57,18 33,54 47,54 41,82 68,42 53,42 61,18" fill="${c[2]}" stroke="${c[1]}" stroke-width="3" stroke-linejoin="round"/><path d="M52 26L42 44" stroke="${WH}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`),
  stk("sticker-water-drop", "Water drop sticker", ["water", "drop", "rain", "liquid", "water cycle"], "circle", [P.blue, P.g100, P.y50],
    c => `<path d="M50 20C50 20 30 45 30 58A20 20 0 0 0 70 58C70 45 50 20 50 20Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.6"/><path d="M40 58Q40 50 46 44" fill="none" stroke="${WH}" stroke-width="3.5" stroke-linecap="round"/><circle cx="58" cy="64" r="3" fill="${c[2]}" opacity="0.9"/>`),
  stk("sticker-compass", "Compass sticker", ["compass", "direction", "navigation", "magnet", "north"], "scallop", [P.g600, P.bg, P.red],
    c => {
      let ticks = "";
      for (let i = 0; i < 8; i++) { const a = i * 45 * D2R, r1 = i % 2 ? 19 : 17; ticks += `M${50 + Math.cos(a) * r1} ${50 + Math.sin(a) * r1}L${50 + Math.cos(a) * 22} ${50 + Math.sin(a) * 22}`; }
      return `<circle cx="50" cy="50" r="25" fill="${c[1]}" stroke="${OL}" stroke-width="2"/><path d="${ticks}" stroke="${OL}" stroke-width="1.6" opacity="0.6"/>` +
        `<path d="M50 32L56 50H44Z" fill="${c[2]}"/><path d="M50 68L56 50H44Z" fill="${P.muted}"/><circle cx="50" cy="50" r="3" fill="${OL}"/>`;
    }),
  stk("sticker-star", "Star sticker", ["star", "great job", "gold star", "award"], "scallop", [P.blue, P.y50, P.y],
    c => `<path d="${roundPoly(starPts(50, 52, 25, 11, 5), 2)}" fill="${c[2]}" stroke="${c[1]}" stroke-width="2.4" stroke-linejoin="round"/><path d="M42 42L50 30" stroke="${WH}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>`),
  stk("sticker-check", "Check mark sticker", ["check", "done", "correct", "complete", "yes"], "circle", [P.g600, P.y50],
    c => `<path d="M31 52L45 66L70 36" fill="none" stroke="${OL}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" opacity="0.25" transform="translate(1 2)"/><path d="M31 52L45 66L70 36" fill="none" stroke="${c[1]}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`),
  stk("sticker-question", "Question mark sticker", ["question", "wonder", "ask", "hypothesis", "curious"], "square", [P.blue, P.y50, P.y],
    c => `<path d="M38 38C38 26 62 25 62 38C62 48 50 48 50 59" fill="none" stroke="${c[1]}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="72" r="5.2" fill="${c[1]}"/><circle cx="70" cy="28" r="3" fill="${c[2]}"/><circle cx="28" cy="70" r="2.4" fill="${c[2]}"/>`),
  stk("sticker-idea-burst", "Idea burst sticker", ["idea", "burst", "aha", "eureka", "discover"], "scallop", [P.red, P.y50, P.y],
    c => `<path d="${polyD(starPts(50, 50, 27, 17, 12))}" fill="${c[2]}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><circle cx="50" cy="50" r="12" fill="${c[1]}"/><circle cx="50" cy="50" r="5" fill="${c[0]}"/>`),
  stk("sticker-heart", "Heart sticker", ["heart", "love", "care", "kindness"], "circle", [P.y50, P.red, P.y],
    c => `<path d="M50 76C22 58 24 30 40 30C46 30 50 36 50 40C50 36 54 30 60 30C76 30 78 58 50 76Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M37 42Q38 36 43 35" fill="none" stroke="${WH}" stroke-width="3" stroke-linecap="round" opacity="0.7"/><circle cx="72" cy="28" r="2.6" fill="${c[2]}"/>`)
];

/* =========================================================
   CRAFT TABLE (equipment)
   ========================================================= */
const equip = (id, name, tags, ratio, colors, vw, vh, art) => ({ id, name, cat: "equipment", tags, ratio, colors, draw: (w, h, c) => fit(w, h, vw, vh, art(c)) });
const equipment = [
  equip("equip-pushpin", "Pushpin", ["pushpin", "pin", "bulletin board", "map pin"], 0.75, [P.red], 60, 80,
    c => `<ellipse cx="34" cy="77" rx="10" ry="2.5" fill="${OL}" opacity="0.18"/><path d="M30 52L30 77" stroke="#9aa39d" stroke-width="2.4" stroke-linecap="round"/>` +
      `<ellipse cx="30" cy="50" rx="18" ry="5.5" fill="${dk(c[0], 0.2)}" stroke="${OL}" stroke-width="1.4"/><path d="M19 48Q30 53 41 48L36 26H24Z" fill="${c[0]}" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>` +
      `<ellipse cx="30" cy="22" rx="15" ry="8.5" fill="${lt(c[0], 0.12)}" stroke="${OL}" stroke-width="1.4"/><ellipse cx="25" cy="20" rx="5" ry="2.5" fill="${WH}" opacity="0.5"/><path d="M27 30L28.5 45" stroke="${WH}" stroke-width="2" opacity="0.4" stroke-linecap="round"/>`),
  equip("equip-paperclip", "Paperclip", ["paperclip", "clip", "office", "attach"], 0.4, [P.blue], 40, 100,
    c => { const d = "M15 32V76A6 6 0 0 0 27 76V22A10 10 0 0 0 7 22V84A13 13 0 0 0 33 84V30"; return `<path d="${d}" fill="none" stroke="${OL}" stroke-width="4.5" stroke-linecap="round" opacity="0.18" transform="translate(1.5 2)"/><path d="${d}" fill="none" stroke="${c[0]}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WH}" stroke-width="1" stroke-linecap="round" opacity="0.45" transform="translate(-0.8 -0.6)"/>`; }),
  equip("equip-binder-clip", "Binder clip", ["binder clip", "clip", "office", "hold"], 0.9, [P.ctr, METAL], 80, 90,
    c => `<path d="M26 46L20 8H60L54 46" fill="none" stroke="${OL}" stroke-width="5" stroke-linejoin="round" opacity="0.5"/><path d="M26 46L20 8H60L54 46" fill="none" stroke="${c[1]}" stroke-width="3.4" stroke-linejoin="round"/>` +
      `<path d="${roundPoly([[10, 84], [70, 84], [60, 42], [20, 42]], 3)}" fill="${OL}" opacity="0.18" transform="translate(2 3)"/><path d="${roundPoly([[10, 84], [70, 84], [60, 42], [20, 42]], 3)}" fill="${c[0]}" stroke="${OL}" stroke-width="1.4"/>` +
      `<path d="M22 47H58" stroke="${WH}" stroke-width="2" opacity="0.25"/><path d="M24 52L16 80" stroke="${WH}" stroke-width="2.5" opacity="0.15" stroke-linecap="round"/>`),
  equip("equip-pencil", "Pencil", ["pencil", "write", "school", "draw"], 7, [P.y, METAL, P.red], 300, 40,
    c => `<path d="M40 9H250V33H40Z" fill="${OL}" opacity="0.15" transform="translate(2 3)"/><path d="M40 8L10 20L40 32Z" fill="${P.stripe}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 20L20 16V24Z" fill="${P.ink}"/>` +
      `<rect x="40" y="8" width="212" height="24" fill="${c[0]}" stroke="${OL}" stroke-width="1.3"/><rect x="40" y="8" width="212" height="6" fill="${WH}" opacity="0.3"/><rect x="40" y="26" width="212" height="6" fill="${OL}" opacity="0.12"/>` +
      `<path d="M40 8Q36 12 40 14Q36 17 40 20Q36 23 40 26Q36 29 40 32" fill="${c[0]}" stroke="${OL}" stroke-width="1"/>` +
      `<rect x="252" y="7" width="20" height="26" fill="${c[1]}" stroke="${OL}" stroke-width="1.3"/><path d="M257 7V33M262 7V33M267 7V33" stroke="${OL}" stroke-width="0.8" opacity="0.4"/>` +
      `<path d="M272 7H286Q292 7 292 13V27Q292 33 286 33H272Z" fill="${c[2]}" stroke="${OL}" stroke-width="1.3"/><rect x="275" y="10" width="12" height="4" rx="2" fill="${WH}" opacity="0.3"/>`),
  equip("equip-glue-stick", "Glue stick", ["glue", "glue stick", "craft", "paste"], 0.42, [P.g600, P.bg, P.y], 50, 120,
    c => `<rect x="9" y="12" width="36" height="106" rx="6" fill="${OL}" opacity="0.15"/><path d="M8 40H42V108H8Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.4"/>` +
      `<rect x="8" y="54" width="34" height="38" fill="${c[2]}" stroke="${OL}" stroke-width="1.2"/><path d="M14 62H36M14 70H30M14 78H34" stroke="${OL}" stroke-width="1.6" opacity="0.35" stroke-linecap="round"/>` +
      `<path d="M10 108H40V114Q40 117 37 117H13Q10 117 10 114Z" fill="${c[0]}" stroke="${OL}" stroke-width="1.3"/>` +
      `<path d="M7 40V12Q7 4 15 4H35Q43 4 43 12V40Z" fill="${c[0]}" stroke="${OL}" stroke-width="1.4"/><rect x="12" y="9" width="5" height="26" rx="2.5" fill="${WH}" opacity="0.3"/><rect x="12" y="44" width="4" height="60" rx="2" fill="${WH}" opacity="0.4"/>`),
  equip("equip-scissors", "Scissors (closed)", ["scissors", "cut", "craft", "safety scissors"], 2.2, [P.red, METAL, P.y], 130, 60,
    c => `<path d="M46 26L120 29.5Q126 31 120 32.5L46 37Z" fill="${OL}" opacity="0.15" transform="translate(2 3)"/>` +
      `<path d="M46 25L119 29.6Q125 31 119 32.4L46 37Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><path d="M50 31.2L118 31" stroke="${OL}" stroke-width="0.8" opacity="0.5"/><path d="M52 27.5L110 30" stroke="${WH}" stroke-width="1.2" opacity="0.6"/>` +
      `<path d="${ellD(26, 19, 16, 11) + ellD(26, 19, 10, 6)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.3"/><path d="${ellD(26, 43, 16, 11) + ellD(26, 43, 10, 6)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.3"/>` +
      `<path d="M40 24L50 28V34L40 38Z" fill="${c[0]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="52" cy="31" r="3.5" fill="${c[2]}" stroke="${OL}" stroke-width="1.2"/>`),
  equip("equip-ruler", "Ruler", ["ruler", "measure", "length", "math"], 7, [P.wood, P.g700], 300, 44,
    c => {
      let t = "";
      for (let x = 14, i = 0; x <= 266; x += 6, i++) t += `M${x} 7V${7 + (i % 10 === 0 ? 13 : i % 5 === 0 ? 9 : 5)}`;
      const body = rrect(4, 6, 292, 32, 3);
      return `<path d="${body}" fill="${OL}" opacity="0.15" transform="translate(2 3)"/><path d="${body + dot(283, 24, 4.5)}" fill="${c[0]}" fill-rule="evenodd" stroke="${OL}" stroke-width="1.3"/>` +
        `<path d="${t}" stroke="${OL}" stroke-width="1"/><rect x="4" y="31" width="292" height="3" fill="${c[1]}" opacity="0.8"/><rect x="6" y="8" width="288" height="3" fill="${WH}" opacity="0.25"/>`;
    }),
  {
    id: "equip-tack-row", name: "Row of thumbtacks", cat: "equipment", tags: ["thumbtacks", "tacks", "pins", "bulletin board"], ratio: 5, colors: [P.red, P.y, P.blue],
    draw: (w, h, c) => along(w, h, (L, T) => {
      const n = Math.max(1, Math.round(L / 55)), s = L / n, r = Math.min(T * 0.38, s * 0.4), y = T / 2;
      let o = "";
      for (let i = 0; i < n; i++) {
        const x = s * (i + 0.5), col = c[i % 3];
        o += `<circle cx="${x + 2}" cy="${y + 3}" r="${r}" fill="${OL}" opacity="0.18"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${OL}" stroke-width="1.3"/>` +
          `<circle cx="${x}" cy="${y}" r="${r * 0.6}" fill="${lt(col, 0.2)}" stroke="${dk(col, 0.2)}" stroke-width="0.8"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.22}" fill="${WH}" opacity="0.6"/>`;
      }
      return o;
    })
  }
];

/* =========================================================
   EXTRAS (one or two more per category)
   ========================================================= */
function blobD(cx, cy, rx, ry, k = [1, 0.86, 1.04, 0.9, 1, 0.84, 1.02, 0.92]) {
  const n = k.length, Pp = k.map((s, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s]; });
  let d = `M${Pp[0][0]} ${Pp[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = Pp[(i - 1 + n) % n], p1 = Pp[i], p2 = Pp[(i + 1) % n], p3 = Pp[(i + 2) % n];
    d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
}
shapes.push(
  shapeItem("shape-blob", "Organic blob", ["blob", "organic", "cell", "splash", "background"], 1.2, [P.g200, P.g600],
    (w, h) => blobD(w / 2, h / 2, w / 2 - SP - 1, h / 2 - SP - 1), { ins: 11, inner: "dash" }),
  shapeItem("shape-parallelogram", "Parallelogram", ["parallelogram", "slanted", "skewed", "banner shape"], 2, [P.blue, P.y],
    (w, h) => { const sk = Math.min((h - 2 * SP) * 0.4, (w - 2 * SP) * 0.25); return roundPoly([[SP + sk, SP], [w - SP, SP], [w - SP - sk, h - SP], [SP, h - SP]], 5); }, { inner: false, gloss: null })
);
arrows.push(strokeArrow("arrow-u-turn", "U-turn arrow", ["u-turn", "arrow", "return", "loop back", "turn around"], 1.2, [P.red, P.y50],
  (w, h, c, k) => {
    const r = Math.min((w - 52) / 2, h * 0.38), x0 = 16, x1 = x0 + 2 * r, top = 12 + r, hd = headAt(x1, h - 8, Math.PI / 2, 22, 15);
    return sPath(`M${x0} ${h - 14}V${top}A${r} ${r} 0 0 1 ${x1} ${top}V${hd.by + 2}`, k(c[0]), 10) + headM(hd, k(c[0])) +
      `<circle cx="${x0}" cy="${h - 14}" r="7" fill="${k(c[1])}" stroke="${k(c[0])}" stroke-width="3"/>`;
  }));
borders.push(
  {
    id: "border-wavy", name: "Wavy line border", cat: "borders", tags: ["wavy", "waves", "ocean", "border", "sound"], ratio: 1.4, colors: [P.blue, P.g500],
    draw: (w, h, c) => {
      const line = (m, amp, phase) => {
        let d = `M${m} ${m}`;
        for (const [x, y, dx, dy, ox, oy, L] of sides(w, h, m)) {
          const n = Math.max(2, Math.round(L / 14)), s = L / n;
          for (let i = 0; i < n; i++) { const sg = (i + phase) % 2 ? -1 : 1; d += `Q${x + dx * s * (i + 0.5) + ox * amp * 2 * sg} ${y + dy * s * (i + 0.5) + oy * amp * 2 * sg} ${x + dx * s * (i + 1)} ${y + dy * s * (i + 1)}`; }
        }
        return d + "Z";
      };
      return `<path d="${line(9, 3.2, 0)}" fill="none" stroke="${c[0]}" stroke-width="3.2" stroke-linejoin="round"/>` +
        `<path d="${line(16, 2.2, 1)}" fill="none" stroke="${c[1]}" stroke-width="2" stroke-linejoin="round"/>`;
    }
  },
  {
    id: "border-stars", name: "Star border", cat: "borders", tags: ["stars", "space", "night", "border", "celebrate"], ratio: 1.4, colors: [P.y, P.blue, P.red],
    draw: (w, h, c) => {
      let a = "", b = "";
      walkIn(w, h, 10, 22, 12, (x, y, dx, dy, ox, oy, s, i) => { const d = polyD(starPts(x, y, 6.5, 2.9, 5)); (i % 2 ? (b += d) : (a += d)); return ""; });
      const cs = [[10, 10], [w - 10, 10], [w - 10, h - 10], [10, h - 10]].map(([x, y]) => roundPoly(starPts(x, y + 0.5, 9.5, 4.3, 5), 1)).join("");
      return `<path d="${a}" fill="${c[0]}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="${b}" fill="${c[1]}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>` +
        `<path d="${cs}" fill="${c[2]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`;
    }
  }
);
dividers.push(divItem("divider-sparkle", "Sparkle divider", ["sparkle", "stars", "divider", "shine"], [P.y, P.blue],
  (L, T, c) => {
    const y = T / 2, cx = L / 2;
    return `<path d="M12 ${y}H${cx - 22}M${cx + 22} ${y}H${L - 12}" stroke="${c[1]}" stroke-width="2.2" stroke-linecap="round"/>` +
      `<path d="${sparkleD(cx, y, 17)}" fill="${c[0]}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>` +
      `<path d="${sparkleD(cx - 30, y - 9, 6) + sparkleD(cx + 30, y + 9, 6) + sparkleD(6, y, 6) + sparkleD(L - 6, y, 6)}" fill="${c[0]}"/>`;
  }));
labels.push({
  id: "label-folder-tab", name: "Folder tab label", cat: "labels", tags: ["folder", "tab", "file", "label", "organize"], ratio: 2.6, colors: [P.y, P.wall],
  draw: (w, h, c) => {
    const tb = 16, tw = Math.min(w * 0.4, 90);
    const d = roundPoly([[LP, LP], [LP + tw, LP], [LP + tw + 12, LP + tb], [w - LP, LP + tb], [w - LP, h - LP], [LP, h - LP]], 5);
    return shadowD(d) + `<path d="${d}" fill="${c[0]}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="${rrect(LP + 8, LP + tb + 8, w - 2 * LP - 16, h - 2 * LP - tb - 16, 4)}" fill="${c[1]}" stroke="${dk(c[0], 0.25)}" stroke-width="1.2"/>`;
  }
});
stickers.push(stk("sticker-seedling", "Seedling sticker", ["seedling", "sprout", "plant", "grow", "botany"], "circle", [P.wood, P.g500, P.y50],
  c => `<path d="M50 60V40" stroke="${c[1]}" stroke-width="3.5" stroke-linecap="round"/>` +
    `<path d="M50 44C48 32 38 28 28 30C30 40 38 46 50 44Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.4"/><path d="M50 40C52 28 62 22 72 24C71 34 62 41 50 40Z" fill="${c[1]}" stroke="${OL}" stroke-width="1.4"/>` +
    `<path d="M34 58H66L62 78H38Z" fill="${c[2]}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><rect x="32" y="56" width="36" height="7" rx="2" fill="${c[2]}" stroke="${OL}" stroke-width="1.6"/>`));

/* =========================================================
   export — wrap draw() so colours fall back to defaults and
   numbers are trimmed to two decimals (smaller SVG text)
   ========================================================= */
const ALL = [...shapes, ...arrows, ...stars, ...borders, ...corners, ...tapes, ...cutouts, ...frames, ...labels, ...dividers, ...banners, ...papers, ...stickers, ...equipment];
export default ALL.map(it => {
  const raw = it.draw;
  return Object.assign({}, it, {
    draw: (w, h, c) => {
      w = +w > 0 ? +w : 100; h = +h > 0 ? +h : 100;
      const cc = [0, 1, 2].map(i => (c && c[i]) || it.colors[i] || it.colors[0]);
      return raw(w, h, cc).replace(/(\d+\.\d\d)\d+/g, "$1");
    }
  });
});
