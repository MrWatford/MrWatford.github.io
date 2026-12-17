/* =========================================================
   Board Studio — graph and table drawing
   drawChart(ctx, chart, w, h, k) draws in pixels at the current
   origin. k = pixels per point (1/72 in) so sizes match the real board.
   Students type their own measurements; sample data is always stamped.
   ========================================================= */
import { SERIES_COLORS } from "./model.js?v=3";
import { shade, readableOn } from "./color.js?v=3";

export const CHART_KINDS = [
  { kind: "bar", name: "Bar graph", when: "Compare separate groups or categories (brands, soil types, colors)." },
  { kind: "line", name: "Line graph", when: "Show change over time, or how a measurement changes as an amount goes up." },
  { kind: "scatter", name: "Scatter plot", when: "Look for a pattern between two measured numbers (each dot is one trial)." },
  { kind: "comparison", name: "Comparison bars", when: "Compare several trials side by side for each group." },
  { kind: "pie", name: "Pie chart", when: "Only for parts of one whole that add up to 100% (rare in experiments)." },
  { kind: "table", name: "Data table", when: "Show every trial and its units. Every board needs one!" }
];

export const toNum = (v) => { const n = parseFloat(String(v == null ? "" : v).replace(/,/g, "").replace(/[^\d.\-eE]/g, "")); return Number.isFinite(n) ? n : null; };

function niceTicks(min, max, count = 5) {
  if (min === max) { max = min + 1; }
  const span = max - min, step0 = span / count, mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const err = step0 / mag, step = (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1) * mag;
  const lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step;
  const ticks = []; for (let v = lo; v <= hi + step * 0.5; v += step) ticks.push(+v.toFixed(10));
  return { lo, hi, ticks, step };
}
const fmt = (v) => Math.abs(v) >= 1000 ? v.toLocaleString() : String(+v.toFixed(3));

function fitText(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  let t = text; while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}

export function chartStats(c) {
  let numeric = 0, empty = 0;
  c.rows.forEach(r => r.values.forEach(v => { if (toNum(v) != null) numeric++; else empty++; }));
  return { numeric, empty };
}

export function drawChart(ctx, c, W, H, k) {
  const font = c.font || "Nunito Sans";
  const ink = "#1f2a22", muted = "#56625a";
  ctx.save();
  // card
  ctx.fillStyle = c.bg || "#ffffff";
  ctx.fillRect(0, 0, W, H);
  const pad = Math.min(W, H) * 0.05;
  const base = Math.max(10 * k, Math.min(W, H) * 0.05);       // label size scales with the chart
  const titleSize = base * 1.25;
  let top = pad;

  if (c.title) {
    ctx.fillStyle = ink; ctx.font = `700 ${titleSize}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillText(fitText(ctx, c.title, W - pad * 2), W / 2, top);
    top += titleSize * 1.35;
  }
  const series = c.series.length ? c.series : [{ name: "Value", color: SERIES_COLORS[0] }];
  const colorOf = (i) => series[i] ? series[i].color : SERIES_COLORS[i % SERIES_COLORS.length];

  if (c.kind === "table") { drawTable(ctx, c, pad, top, W - pad * 2, H - top - pad, base, font); stamp(ctx, c, W, H, base, font); ctx.restore(); return; }

  // legend
  const showLegend = c.legend && (series.length > 1 || c.kind === "pie");
  let legendH = 0;
  if (showLegend && c.kind !== "pie") {
    ctx.font = `600 ${base * 0.85}px "${font}"`; ctx.textBaseline = "middle"; ctx.textAlign = "left";
    let x = pad; const sw = base * 0.8;
    series.forEach((s, i) => {
      const label = s.name || ("Series " + (i + 1)), wl = ctx.measureText(label).width + sw + base * 1.2;
      if (x + wl > W - pad && x > pad) { x = pad; legendH += base * 1.3; }
      ctx.fillStyle = colorOf(i); ctx.fillRect(x, top + legendH + base * 0.15, sw, sw);
      ctx.fillStyle = ink; ctx.fillText(label, x + sw + base * 0.35, top + legendH + base * 0.55);
      x += wl;
    });
    legendH += base * 1.4; top += legendH;
  }

  if (c.kind === "pie") { drawPie(ctx, c, pad, top, W - pad * 2, H - top - pad, base, font, ink); stamp(ctx, c, W, H, base, font); ctx.restore(); return; }

  const yLabel = c.yLabel ? (c.unit && !c.yLabel.includes(c.unit) ? `${c.yLabel} (${c.unit})` : c.yLabel) : (c.unit ? `(${c.unit})` : "");
  const horizontal = c.kind === "comparison";
  const labelSize = base * 0.82;
  ctx.font = `600 ${labelSize}px "${font}"`;

  // value range
  const vals = []; c.rows.forEach(r => r.values.forEach(v => { const n = toNum(v); if (n != null) vals.push(n); }));
  const numericX = (c.kind === "line" || c.kind === "scatter") && c.rows.length > 0 && c.rows.every(r => toNum(r.label) != null);
  let yMin = Math.min(0, ...(vals.length ? vals : [0])), yMax = Math.max(...(vals.length ? vals : [10]));
  if (c.kind === "scatter" || c.kind === "line") { if (vals.length) { yMin = Math.min(...vals) >= 0 ? 0 : Math.min(...vals); } }
  const yT = niceTicks(yMin, yMax);
  const tickW = Math.max(...yT.ticks.map(t => ctx.measureText(fmt(t)).width));
  const axisTitle = base * 0.95;

  // plot area
  let L = pad + (yLabel && !horizontal ? axisTitle * 1.4 : 0) + (horizontal ? Math.max(...c.rows.map(r => ctx.measureText(r.label || "").width), 10) + base * 0.4 : tickW + base * 0.5);
  L = Math.min(L, W * 0.45);
  const R = W - pad;
  const B = H - pad - (c.xLabel ? axisTitle * 1.5 : 0) - labelSize * 1.6;
  const T = top + base * 0.4;
  if (R - L < 20 || B - T < 20) { ctx.restore(); return; }

  ctx.strokeStyle = "#cfd6d0"; ctx.lineWidth = Math.max(1, k * 0.8);
  ctx.fillStyle = muted; ctx.textBaseline = "middle";
  const yPos = (v) => B - (v - yT.lo) / (yT.hi - yT.lo) * (B - T);
  const xPosH = (v) => L + (v - yT.lo) / (yT.hi - yT.lo) * (R - L);
  // grid
  yT.ticks.forEach(t => {
    ctx.beginPath();
    if (horizontal) { const x = xPosH(t); ctx.moveTo(x, T); ctx.lineTo(x, B); ctx.stroke(); ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(fmt(t), x, B + base * 0.3); }
    else { const y = yPos(t); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke(); ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(fmt(t), L - base * 0.3, y); }
  });
  // axes
  ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, k * 1.4);
  ctx.beginPath(); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.lineTo(R, B); ctx.stroke();

  const n = c.rows.length || 1;
  if (c.kind === "bar" || c.kind === "comparison") {
    const groupSpan = (horizontal ? (B - T) : (R - L)) / n;
    const barSpan = groupSpan * 0.72 / series.length;
    c.rows.forEach((r, ri) => {
      const g0 = (horizontal ? T : L) + groupSpan * ri + groupSpan * 0.14;
      r.values.forEach((v, si) => {
        const num = toNum(v); if (num == null) return;
        ctx.fillStyle = colorOf(si);
        if (horizontal) {
          const x0 = xPosH(Math.max(0, yT.lo)), x1 = xPosH(num), y = g0 + barSpan * si;
          ctx.fillRect(Math.min(x0, x1), y, Math.abs(x1 - x0), barSpan * 0.92);
          if (c.showValues) { ctx.fillStyle = ink; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.font = `700 ${labelSize * 0.9}px "${font}"`; ctx.fillText(fmt(num), x1 + base * 0.2, y + barSpan * 0.46); }
        } else {
          const y0 = yPos(Math.max(0, yT.lo)), y1 = yPos(num), x = g0 + barSpan * si;
          const grd = ctx.createLinearGradient(x, 0, x + barSpan, 0);
          grd.addColorStop(0, colorOf(si)); grd.addColorStop(1, shade(colorOf(si), -0.12));
          ctx.fillStyle = grd;
          ctx.fillRect(x, Math.min(y0, y1), barSpan * 0.92, Math.abs(y1 - y0));
          if (c.showValues) { ctx.fillStyle = ink; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.font = `700 ${labelSize * 0.9}px "${font}"`; ctx.fillText(fmt(num), x + barSpan * 0.46, y1 - base * 0.15); }
        }
      });
      ctx.font = `600 ${labelSize}px "${font}"`; ctx.fillStyle = ink;
      if (horizontal) { ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(fitText(ctx, r.label || "", L - pad - base * 0.3), L - base * 0.3, g0 + groupSpan * 0.36); }
      else { ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(fitText(ctx, r.label || "", groupSpan * 0.98), L + groupSpan * (ri + 0.5), B + base * 0.3); }
    });
  } else {
    // line or scatter
    let xs;
    if (numericX) {
      const xv = c.rows.map(r => toNum(r.label)), xt = niceTicks(Math.min(...xv, c.kind === "scatter" ? Math.min(...xv) : 0), Math.max(...xv));
      xs = (v) => L + (v - xt.lo) / (xt.hi - xt.lo) * (R - L);
      ctx.fillStyle = ink; ctx.font = `600 ${labelSize}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "top";
      xt.ticks.forEach(t => { ctx.fillText(fmt(t), xs(t), B + base * 0.3); ctx.strokeStyle = "#e3e8e4"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xs(t), T); ctx.lineTo(xs(t), B); ctx.stroke(); });
    } else {
      const span = (R - L) / n; xs = (i) => L + span * (i + 0.5);
      ctx.fillStyle = ink; ctx.font = `600 ${labelSize}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "top";
      c.rows.forEach((r, i) => ctx.fillText(fitText(ctx, r.label || "", span * 0.98), xs(i), B + base * 0.3));
    }
    series.forEach((s, si) => {
      const pts = c.rows.map((r, i) => { const y = toNum(r.values[si]); return y == null ? null : [numericX ? xs(toNum(r.label)) : xs(i), yPos(y), y]; }).filter(Boolean);
      ctx.strokeStyle = colorOf(si); ctx.fillStyle = colorOf(si); ctx.lineWidth = Math.max(2, k * 2.6);
      if (c.kind === "line" && pts.length > 1) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
      const r = Math.max(3, base * (c.kind === "scatter" ? 0.32 : 0.26));
      pts.forEach(p => {
        ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, k); ctx.stroke(); ctx.strokeStyle = colorOf(si);
        if (c.showValues) { ctx.fillStyle = ink; ctx.font = `700 ${labelSize * 0.85}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(fmt(p[2]), p[0], p[1] - r * 1.4); ctx.fillStyle = colorOf(si); }
      });
    });
  }

  // axis titles
  ctx.fillStyle = ink; ctx.font = `700 ${axisTitle}px "${font}"`;
  if (horizontal) {
    if (yLabel) { ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(fitText(ctx, yLabel, R - L), (L + R) / 2, H - pad); }
  } else {
    if (c.xLabel) { ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(fitText(ctx, c.xLabel, R - L), (L + R) / 2, H - pad * 0.7); }
    if (yLabel) { ctx.save(); ctx.translate(pad + axisTitle * 0.55, (T + B) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(fitText(ctx, yLabel, B - T), 0, 0); ctx.restore(); }
  }
  if (!vals.length) {
    ctx.fillStyle = muted; ctx.font = `italic 600 ${base}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("Type your measurements to see the graph", (L + R) / 2, (T + B) / 2);
  }
  stamp(ctx, c, W, H, base, font);
  ctx.restore();
}

function drawPie(ctx, c, x, y, w, h, base, font, ink) {
  const vals = c.rows.map(r => Math.max(0, toNum(r.values[0]) || 0));
  const total = vals.reduce((a, b) => a + b, 0);
  const legendW = Math.min(w * 0.42, base * 9);
  const rad = Math.max(4, Math.min((w - legendW) / 2, h / 2) * 0.92);
  const cx = x + (w - legendW) / 2, cy = y + h / 2;
  if (!total) {
    ctx.strokeStyle = "#cfd6d0"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#56625a"; ctx.font = `italic 600 ${base * 0.9}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Type your values", cx, cy);
  }
  let a = -Math.PI / 2;
  const colors = c.rows.map((_, i) => SERIES_COLORS[i % SERIES_COLORS.length]);
  if (c.series[0] && c.series[0].color) colors[0] = c.series[0].color;
  vals.forEach((v, i) => {
    if (!total || !v) return;
    const da = v / total * Math.PI * 2;
    ctx.fillStyle = colors[i]; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rad, a, a + da); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1.5, base * 0.12); ctx.stroke();
    if (da > 0.3) {
      const m = a + da / 2; ctx.fillStyle = readableOn(colors[i]); ctx.font = `800 ${base * 0.85}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(Math.round(v / total * 100) + "%", cx + Math.cos(m) * rad * 0.62, cy + Math.sin(m) * rad * 0.62);
    }
    a += da;
  });
  ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.font = `600 ${base * 0.82}px "${font}"`;
  const lx = x + w - legendW + base * 0.4; let ly = cy - (c.rows.length * base * 1.3) / 2;
  c.rows.forEach((r, i) => {
    ctx.fillStyle = colors[i]; ctx.fillRect(lx, ly, base * 0.7, base * 0.7);
    ctx.fillStyle = ink; ctx.fillText(fitText(ctx, (r.label || "—") + (toNum(r.values[0]) != null ? ` (${fmt(toNum(r.values[0]))}${c.unit ? " " + c.unit : ""})` : ""), legendW - base * 1.3), lx + base, ly + base * 0.36);
    ly += base * 1.3;
  });
}

function drawTable(ctx, c, x, y, w, h, base, font) {
  const head = [c.xLabel || "Group", ...c.series.map(s => s.name || "Measurement")];
  const rows = c.rows.length ? c.rows : [{ label: "", values: c.series.map(() => "") }];
  const nr = rows.length + 1, rowH = Math.min(h / nr, base * 2.2), colW = w / head.length;
  const size = Math.min(base * 0.9, rowH * 0.42);
  const headColor = (c.series[0] && c.series[0].color) || "#2e7d4a";
  ctx.fillStyle = headColor; ctx.fillRect(x, y, w, rowH);
  ctx.font = `800 ${size}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = readableOn(headColor);
  head.forEach((t, i) => ctx.fillText(fitText(ctx, t, colW * 0.94), x + colW * (i + 0.5), y + rowH / 2));
  rows.forEach((r, ri) => {
    const ry = y + rowH * (ri + 1);
    ctx.fillStyle = ri % 2 ? "#f3f6f4" : "#ffffff"; ctx.fillRect(x, ry, w, rowH);
    ctx.fillStyle = "#1f2a22"; ctx.font = `700 ${size}px "${font}"`;
    ctx.fillText(fitText(ctx, r.label || "", colW * 0.94), x + colW * 0.5, ry + rowH / 2);
    ctx.font = `600 ${size}px "${font}"`;
    r.values.forEach((v, i) => ctx.fillText(fitText(ctx, String(v || ""), colW * 0.94), x + colW * (i + 1.5), ry + rowH / 2));
  });
  ctx.strokeStyle = "#9aa8a0"; ctx.lineWidth = Math.max(1, base * 0.06);
  ctx.strokeRect(x, y, w, rowH * nr);
  ctx.beginPath();
  for (let i = 1; i < head.length; i++) { ctx.moveTo(x + colW * i, y); ctx.lineTo(x + colW * i, y + rowH * nr); }
  for (let j = 1; j < nr; j++) { ctx.moveTo(x, y + rowH * j); ctx.lineTo(x + w, y + rowH * j); }
  ctx.stroke();
}

function stamp(ctx, c, W, H, base, font) {
  if (!c.sample) return;
  ctx.save();
  ctx.translate(W * 0.5, H * 0.52); ctx.rotate(-0.18);
  const s = Math.max(base * 1.4, Math.min(W, H) * 0.11);
  ctx.font = `800 ${s}px "${font}"`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const tw = ctx.measureText("SAMPLE DATA").width;
  ctx.globalAlpha = 0.85; ctx.fillStyle = "rgba(255,255,255,0.78)"; ctx.fillRect(-tw / 2 - s * 0.35, -s * 0.75, tw + s * 0.7, s * 1.5);
  ctx.strokeStyle = "#c6362c"; ctx.lineWidth = Math.max(2, s * 0.08); ctx.strokeRect(-tw / 2 - s * 0.35, -s * 0.75, tw + s * 0.7, s * 1.5);
  ctx.fillStyle = "#c6362c"; ctx.fillText("SAMPLE DATA", 0, -s * 0.08);
  ctx.font = `700 ${s * 0.32}px "${font}"`; ctx.fillText("Replace with your own measurements", 0, s * 0.5);
  ctx.restore();
}
