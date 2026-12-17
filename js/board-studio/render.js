/* =========================================================
   Board Studio — renderer
   One drawing routine is used for the editor, thumbnails,
   3D preview panels, PNG export, and print pages, so what
   students see is exactly what they export.
   Board units are inches; sizes of letters are points (1/72 in).
   ========================================================= */
import { BOARD, FOLDS, PANELS, SAFE_MARGIN, SECTION_HINTS } from "./model.js?v=3";
import { drawBackground, fillPaper } from "./materials.js?v=3";
import { BY_ID, assetImage } from "./assets.js?v=3";
import { drawChart } from "./charts.js?v=3";
import { shade, rgba, readableOn } from "./color.js?v=3";

const fontStr = (family, sizePx, bold, italic) => `${italic ? "italic " : ""}${bold ? "700 " : "400 "}${Math.max(0.5, sizePx).toFixed(2)}px "${family}", "Nunito Sans", sans-serif`;

/* ---------- Text layout (shared with the inspector) ---------- */
export function applyCase(text, c) {
  if (c === "upper") return text.toUpperCase();
  if (c === "lower") return text.toLowerCase();
  if (c === "title") return text.replace(/\b([a-z])/g, (m) => m.toUpperCase());
  return text;
}
function measure(ctx, s, spacing) { return ctx.measureText(s).width + (spacing ? spacing * Math.max(0, [...s].length - 1) : 0); }

export function layoutLines(ctx, text, maxW, spacing = 0) {
  const out = [];
  String(text).split("\n").forEach(par => {
    if (par === "") { out.push(""); return; }
    const words = par.split(/(\s+)/);
    let line = "";
    for (const w of words) {
      const test = line + w;
      if (measure(ctx, test.trimEnd(), spacing) <= maxW || line === "") {
        if (line === "" && measure(ctx, w, spacing) > maxW && w.trim()) {
          // break a very long word
          let chunk = "";
          for (const ch of w) { if (measure(ctx, chunk + ch, spacing) > maxW && chunk) { out.push(chunk); chunk = ch; } else chunk += ch; }
          line = chunk;
        } else line = test;
      } else { out.push(line.trimEnd()); line = w.trimStart(); }
    }
    out.push(line.trimEnd());
  });
  return out;
}

function drawLine(ctx, s, x, y, align, spacing, stroke) {
  if (!spacing) {
    ctx.textAlign = align;
    if (stroke) ctx.strokeText(s, x, y);
    ctx.fillText(s, x, y);
    return;
  }
  const total = measure(ctx, s, spacing);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  ctx.textAlign = "left";
  for (const ch of s) {
    if (stroke) ctx.strokeText(ch, cx, y);
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + spacing;
  }
}

function roundRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

/* Deterministic little wobble for cut-paper effects */
const wob = (i, seed = 1) => { const v = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453; return v - Math.floor(v); };

/* Draws text letters on construction-paper squares */
function drawCutoutLine(ctx, s, x, y, align, sizePx, colors, spacing, ink) {
  const pad = sizePx * 0.12, gap = Math.max(spacing, sizePx * 0.08);
  const widths = [...s].map(ch => ch === " " ? sizePx * 0.35 : ctx.measureText(ch).width + pad * 2);
  const total = widths.reduce((a, b) => a + b, 0) + gap * Math.max(0, widths.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  [...s].forEach((ch, i) => {
    const w = widths[i];
    if (ch !== " ") {
      const col = colors[i % colors.length] || "#f5c431";
      ctx.save();
      ctx.translate(cx + w / 2, y);
      ctx.rotate((wob(i) - 0.5) * 0.16);
      const h = sizePx * 1.08;
      ctx.shadowColor = "rgba(0,0,0,0.22)"; ctx.shadowBlur = sizePx * 0.08; ctx.shadowOffsetY = sizePx * 0.04;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-w / 2 + wob(i, 2) * pad * 0.6, -h / 2);
      ctx.lineTo(w / 2 - wob(i, 3) * pad * 0.6, -h / 2 + wob(i, 4) * pad * 0.5);
      ctx.lineTo(w / 2, h / 2 - wob(i, 5) * pad * 0.4);
      ctx.lineTo(-w / 2 + wob(i, 6) * pad * 0.5, h / 2);
      ctx.closePath(); ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.fillStyle = ink || readableOn(col); ctx.textAlign = "center";
      ctx.fillText(ch, 0, sizePx * 0.02);
      ctx.restore();
    }
    cx += w + gap;
  });
}

/* Draw wrapped text into a box. Returns { overflow, lines, height }. */
export function drawTextBox(ctx, text, box, st, draw = true) {
  const { x, y, w, h } = box;
  const sizePx = st.sizePx;
  ctx.font = fontStr(st.font, sizePx, st.bold, st.italic);
  const spacing = (st.letterSpacing || 0) * sizePx;
  const cut = !!st.cutout;
  const lineH = sizePx * (st.lineHeight || 1.2) * (cut ? 1.18 : 1);
  const lines = layoutLines(ctx, applyCase(text, st.textCase), cut ? w * 0.86 : w, cut ? spacing + sizePx * 0.32 : spacing);
  const total = lines.length * lineH;
  const overflow = total > h + 0.5;
  if (!draw) return { overflow, lines, height: total };
  let ty = y + (st.valign === "middle" ? Math.max(0, (h - total) / 2) : 0) + lineH / 2;
  const ax = st.align === "center" ? x + w / 2 : st.align === "right" ? x + w : x;
  ctx.textBaseline = "middle";
  ctx.fillStyle = st.color;
  ctx.save();
  if (st.shadow) { ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = sizePx * 0.1; ctx.shadowOffsetX = sizePx * 0.04; ctx.shadowOffsetY = sizePx * 0.06; }
  if (st.outline && st.outlineW > 0) { ctx.strokeStyle = st.outline; ctx.lineWidth = st.outlineW * sizePx * 2; ctx.lineJoin = "round"; }
  for (const ln of lines) {
    if (ty - lineH / 2 > y + h + 1 && st.clip !== false) break;
    if (cut) drawCutoutLine(ctx, ln, ax, ty, st.align, sizePx, st.cutoutColors, spacing, st.cutoutInk);
    else drawLine(ctx, ln, ax, ty, st.align, spacing, st.outline && st.outlineW > 0);
    ty += lineH;
  }
  ctx.restore();
  return { overflow, lines, height: total };
}

/* Largest size (pt) at which text fits the box, down to minPt. */
export function fitSize(ctx, text, wPx, hPx, st, startPt, minPt, k) {
  let pt = startPt;
  for (let i = 0; i < 40 && pt > minPt; i++) {
    const r = drawTextBox(ctx, text, { x: 0, y: 0, w: wPx, h: hPx }, Object.assign({}, st, { sizePx: pt * k }), false);
    const widest = Math.max(0, ...r.lines.map(l => ctx.measureText(l).width));
    if (!r.overflow && widest <= wPx + 0.5 && (text.split(/\s+/).length > 1 || r.lines.length === 1)) break;
    pt = Math.max(minPt, pt * 0.92);
  }
  return pt;
}

/* ---------- Photos (brightness/contrast processed once and cached) ---------- */
const photoImgs = new Map(), photoProc = new Map();
let photoReady = () => {};
export function setPhotoReadyHandler(fn) { photoReady = fn; }
export function photoImage(photos, id) {
  if (!id || !photos || !photos[id]) return null;
  let e = photoImgs.get(id);
  if (!e || e.src !== photos[id]) {
    const img = new Image();
    e = { img, ready: false, src: photos[id] };
    img.onload = () => { e.ready = true; photoReady(); };
    img.src = photos[id];
    photoImgs.set(id, e);
  }
  return e.ready ? e.img : null;
}
function processedPhoto(img, id, b, c) {
  if (!b && !c) return img;
  const key = id + "|" + b.toFixed(2) + "|" + c.toFixed(2);
  if (photoProc.has(key)) return photoProc.get(key);
  const cv = document.createElement("canvas");
  const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
  cv.width = Math.max(1, Math.round(img.naturalWidth * scale)); cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const g = cv.getContext("2d"); g.drawImage(img, 0, 0, cv.width, cv.height);
  const d = g.getImageData(0, 0, cv.width, cv.height), p = d.data;
  const cf = (1 + c) / (1 - Math.min(0.95, c)), bo = b * 110;
  for (let i = 0; i < p.length; i += 4) for (let j = 0; j < 3; j++) p[i + j] = Math.max(0, Math.min(255, (p[i + j] - 128) * cf + 128 + bo));
  g.putImageData(d, 0, 0);
  photoProc.set(key, cv);
  if (photoProc.size > 40) photoProc.delete(photoProc.keys().next().value);
  return cv;
}

/* ---------- Object drawing ---------- */
function shadowOn(ctx, ppi, strong = 1) {
  ctx.shadowColor = `rgba(20,30,24,${0.22 * strong})`; ctx.shadowBlur = 0.22 * ppi * strong; ctx.shadowOffsetY = 0.07 * ppi * strong; ctx.shadowOffsetX = 0.02 * ppi;
}
function shadowOff(ctx) { ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; }

function drawSection(ctx, o, W, H, ppi, opt) {
  const s = o.style, k = ppi / 72, r = s.radius * ppi;
  const flag = { overflow: false };
  // card + shadow
  if (s.paper !== "none") {
    ctx.save();
    if (s.shadow) shadowOn(ctx, ppi);
    roundRect(ctx, 0, 0, W, H, r); ctx.fillStyle = s.fill; ctx.fill();
    ctx.restore();
    ctx.save(); roundRect(ctx, 0, 0, W, H, r); ctx.clip();
    if (s.paper !== "solid") { ctx.save(); ctx.scale(ppi, ppi); fillPaper(ctx, s.paper, s.fill, 0, 0, W / ppi, H / ppi); ctx.restore(); }
    ctx.restore();
  }
  ctx.save(); roundRect(ctx, 0, 0, W, H, r); ctx.clip();
  const pad = Math.min(0.32 * ppi, W * 0.06);
  let top = pad * 0.8;
  const hsz = s.headingSize * k;
  const isTitle = o.key === "title";
  if (!isTitle && s.headerStyle !== "none" && o.heading) {
    ctx.font = fontStr(s.headingFont, hsz, s.headingBold, false);
    const hs = s.headerStyle;
    if (hs === "bar") {
      const bh = hsz * 1.55;
      ctx.fillStyle = s.headerFill; ctx.fillRect(0, 0, W, bh);
      ctx.fillStyle = rgba("#ffffff", 0.12); ctx.fillRect(0, 0, W, bh * 0.45);
      drawTextBox(ctx, o.heading, { x: pad, y: (bh - hsz * 1.2) / 2, w: W - pad * 2, h: hsz * 1.3 }, { sizePx: hsz, font: s.headingFont, bold: s.headingBold, color: s.headerColor, align: s.align === "center" ? "center" : "left", lineHeight: 1.2 });
      top = bh + pad * 0.7;
    } else if (hs === "tab") {
      const tw = Math.min(W - pad, ctx.measureText(o.heading).width + pad * 2), bh = hsz * 1.5;
      ctx.fillStyle = s.headerFill; roundRect(ctx, pad * 0.5, pad * 0.5, tw, bh, bh * 0.3); ctx.fill();
      drawTextBox(ctx, o.heading, { x: pad * 1.5, y: pad * 0.5 + (bh - hsz * 1.2) / 2, w: tw - pad * 2, h: hsz * 1.3 }, { sizePx: hsz, font: s.headingFont, bold: s.headingBold, color: s.headerColor, align: "left" });
      top = pad * 0.5 + bh + pad * 0.6;
    } else if (hs === "ribbon") {
      const bh = hsz * 1.5, inset = pad * 0.3;
      ctx.fillStyle = shade(s.headerFill, -0.25);
      ctx.beginPath(); ctx.moveTo(inset, pad * 0.5 + bh * 0.2); ctx.lineTo(inset + bh * 0.6, pad * 0.5 + bh * 0.2); ctx.lineTo(inset + bh * 0.6, pad * 0.5 + bh * 1.2); ctx.lineTo(inset, pad * 0.5 + bh * 1.2); ctx.lineTo(inset + bh * 0.3, pad * 0.5 + bh * 0.7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W - inset, pad * 0.5 + bh * 0.2); ctx.lineTo(W - inset - bh * 0.6, pad * 0.5 + bh * 0.2); ctx.lineTo(W - inset - bh * 0.6, pad * 0.5 + bh * 1.2); ctx.lineTo(W - inset, pad * 0.5 + bh * 1.2); ctx.lineTo(W - inset - bh * 0.3, pad * 0.5 + bh * 0.7); ctx.fill();
      ctx.fillStyle = s.headerFill; ctx.fillRect(inset + bh * 0.35, pad * 0.5, W - inset * 2 - bh * 0.7, bh);
      drawTextBox(ctx, o.heading, { x: inset + bh * 0.5, y: pad * 0.5 + (bh - hsz * 1.2) / 2, w: W - inset * 2 - bh, h: hsz * 1.3 }, { sizePx: hsz, font: s.headingFont, bold: s.headingBold, color: s.headerColor, align: "center" });
      top = pad * 0.5 + bh * 1.25 + pad * 0.5;
    } else if (hs === "underline") {
      const res = drawTextBox(ctx, o.heading, { x: pad, y: pad * 0.6, w: W - pad * 2, h: hsz * 2.6 }, { sizePx: hsz, font: s.headingFont, bold: s.headingBold, color: s.headerFill === "#ffffff" ? s.bodyColor : s.headerFill, align: s.align, lineHeight: 1.15 });
      const yy = pad * 0.6 + res.height + hsz * 0.12;
      ctx.fillStyle = s.headerFill === "#ffffff" ? s.bodyColor : s.headerFill;
      ctx.fillRect(pad, yy, Math.min(W - pad * 2, Math.max(hsz * 3, W * 0.4)) * (s.align === "center" ? 1 : 1), Math.max(2, hsz * 0.09));
      top = yy + hsz * 0.5;
    } else if (hs === "cutout") {
      const res = drawTextBox(ctx, o.heading, { x: pad, y: pad * 0.7, w: W - pad * 2, h: hsz * 3 }, { sizePx: hsz, font: s.headingFont, bold: s.headingBold, color: s.headerColor, align: s.align === "left" ? "left" : "center", cutout: true, cutoutColors: [s.headerFill, shade(s.headerFill, 0.25), shade(s.headerFill, -0.15)], cutoutInk: s.headerColor, lineHeight: 1.1 });
      top = pad * 0.7 + res.height + pad * 0.4;
    }
  }
  // body
  const bsz = s.bodySize * k;
  if (isTitle) {
    const titleText = o.heading || "";
    const subSize = bsz;
    const sub = o.body || "";
    const subH = sub ? subSize * 1.3 * Math.min(3, Math.ceil(sub.length / 40) || 1) : 0;
    const inset = (s.titleInset || 0) * ppi, tw = W - pad * 2 - inset * 2, tx = pad + inset;
    const availH = H - pad * 2 - subH;
    let tpt = s.headingSize;
    const tst = { font: s.headingFont, bold: s.headingBold, color: s.headerFill === s.fill ? s.bodyColor : (s.titleColor || s.bodyColor), align: "center", lineHeight: 1.05 };
    if (s.titleColor) tst.color = s.titleColor;
    if (s.titleOutline) { tst.outline = s.titleOutline; tst.outlineW = 0.06; }
    if (s.titleCutout) { tst.cutout = true; tst.cutoutColors = s.titleCutout; tst.cutoutInk = s.titleCutoutInk || "#ffffff"; }
    if (s.titleShadow) tst.shadow = true;
    if (titleText && o.autoFit) tpt = fitSize(ctx, titleText, tw, availH, tst, s.headingSize, 36, k);
    o._fitPt = tpt;
    if (titleText) {
      const res = drawTextBox(ctx, titleText, { x: tx, y: pad, w: tw, h: availH }, Object.assign({}, tst, { sizePx: tpt * k }), false);
      const blockH = res.height + (sub ? subH + tpt * k * 0.15 : 0);
      const y0 = Math.max(pad * 0.6, (H - blockH) / 2);
      const r2 = drawTextBox(ctx, titleText, { x: tx, y: y0, w: tw, h: availH }, Object.assign({}, tst, { sizePx: tpt * k }));
      if (r2.overflow) flag.overflow = true;
      if (sub) drawTextBox(ctx, sub, { x: tx, y: y0 + res.height + tpt * k * 0.15, w: tw, h: subH + 2 }, { sizePx: subSize, font: s.bodyFont, bold: true, color: s.bodyColor, align: "center", lineHeight: 1.25 });
    } else if (opt.editor) {
      drawTextBox(ctx, "Type your project title", { x: pad, y: 0, w: W - pad * 2, h: H }, { sizePx: Math.min(64 * k, H * 0.25), font: s.headingFont, bold: true, color: rgba(s.bodyColor, 0.35), align: "center", valign: "middle" });
    }
  } else {
    const box = { x: pad, y: top, w: W - pad * 2, h: Math.max(0, H - top - pad * 0.8) };
    if (o.body) {
      const res = drawTextBox(ctx, o.body, box, { sizePx: bsz, font: s.bodyFont, color: s.bodyColor, align: s.align, lineHeight: 1.3 });
      if (res.overflow) flag.overflow = true;
    } else if (opt.editor && !opt.noHints) {
      const hint = (opt.hints && opt.hints[o.key]) || SECTION_HINTS[o.key] || "Type here";
      drawTextBox(ctx, hint, box, { sizePx: Math.min(bsz, 22 * k), font: s.bodyFont, italic: true, color: rgba(s.bodyColor, 0.42), align: s.align, lineHeight: 1.3 });
    }
  }
  ctx.restore();
  if (s.border && s.borderW > 0) { ctx.strokeStyle = s.border; ctx.lineWidth = s.borderW * ppi; roundRect(ctx, ctx.lineWidth / 2, ctx.lineWidth / 2, W - ctx.lineWidth, H - ctx.lineWidth, r); ctx.stroke(); }
  if (flag.overflow && opt.editor) overflowMark(ctx, W, H, ppi);
  o._overflow = flag.overflow;
}

function overflowMark(ctx, W, H, ppi) {
  const s = Math.max(10, 0.32 * ppi);
  ctx.fillStyle = "#c6362c"; ctx.beginPath(); ctx.moveTo(W - s * 2.2, H - s * 0.4); ctx.lineTo(W - s * 0.4, H - s * 0.4); ctx.lineTo(W - s * 1.3, H + s * 0.5 - s * 0.4); ctx.fill();
}

function drawTextObj(ctx, o, W, H, ppi, opt) {
  const k = ppi / 72, pad = o.padding * ppi, r = o.radius * ppi;
  if (o.bg) { ctx.save(); if (o.shadow && !o.cutout) shadowOn(ctx, ppi, 0.6); roundRect(ctx, 0, 0, W, H, r); ctx.fillStyle = o.bg; ctx.fill(); ctx.restore(); }
  if (o.border && o.borderW > 0) { ctx.strokeStyle = o.border; ctx.lineWidth = o.borderW * ppi; roundRect(ctx, ctx.lineWidth / 2, ctx.lineWidth / 2, W - ctx.lineWidth, H - ctx.lineWidth, r); ctx.stroke(); }
  let pt = o.size;
  const st = { font: o.font, bold: o.bold, italic: o.italic, textCase: o.textCase, align: o.align, color: o.color, letterSpacing: o.letterSpacing, lineHeight: o.lineHeight, outline: o.outline, outlineW: o.outlineW, shadow: o.shadow && !o.bg, cutout: o.cutout, cutoutColors: o.cutoutColors, valign: "middle" };
  if (o.autoFit && o.text) pt = fitSize(ctx, o.text, W - pad * 2, H - pad * 2, st, o.size, 8, k);
  const text = o.text || (opt.editor ? "Double-click to type" : "");
  if (!o.text) st.color = rgba(o.color, 0.4);
  const res = drawTextBox(ctx, text, { x: pad, y: pad, w: W - pad * 2, h: H - pad * 2 }, Object.assign(st, { sizePx: pt * k }));
  o._overflow = res.overflow && !!o.text;
  if (o._overflow && opt.editor) overflowMark(ctx, W, H, ppi);
}

function drawPhoto(ctx, o, W, H, ppi, opt) {
  const k = ppi / 72;
  const fr = o.frame;
  const m = fr === "none" || fr === "rounded" ? 0 : fr === "paper" ? Math.min(W, H) * 0.07 : Math.min(W, H) * 0.045;
  const capSize = o.captionSize * k;
  const capH = o.caption ? capSize * 1.6 : 0;
  const bottom = fr === "polaroid" ? Math.max(m * 3.2, capH + m) : (o.caption ? capH : 0);
  const ix = m, iy = m, iw = Math.max(1, W - m * 2), ih = Math.max(1, H - m - (fr === "polaroid" ? bottom : m + bottom));
  ctx.save();
  if (fr !== "none") {
    shadowOn(ctx, ppi, 0.8);
    ctx.fillStyle = fr === "paper" ? o.borderColor : "#ffffff";
    roundRect(ctx, 0, 0, W, fr === "polaroid" ? H : H - (o.caption ? capH : 0), fr === "rounded" ? 0.3 * ppi : 0.02 * ppi); ctx.fill();
    shadowOff(ctx);
  }
  const img = photoImage(opt.photos, o.photoId);
  ctx.save();
  roundRect(ctx, ix, iy, iw, ih, fr === "rounded" ? 0.3 * ppi : 0); ctx.clip();
  if (img) {
    const src = processedPhoto(img, o.photoId, o.brightness || 0, o.contrast || 0);
    const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight;
    let cx = o.crop.x * sw, cy = o.crop.y * sh, cw = o.crop.w * sw, ch = o.crop.h * sh;
    const target = iw / ih, have = cw / ch;
    if (have > target) { const nw = ch * target; cx += (cw - nw) / 2; cw = nw; } else { const nh = cw / target; cy += (ch - nh) / 2; ch = nh; }
    ctx.drawImage(src, cx, cy, cw, ch, ix, iy, iw, ih);
  } else {
    ctx.fillStyle = "#eef2ef"; ctx.fillRect(ix, iy, iw, ih);
    ctx.strokeStyle = "#9aa8a0"; ctx.setLineDash([0.15 * ppi, 0.1 * ppi]); ctx.lineWidth = Math.max(1, 0.03 * ppi); ctx.strokeRect(ix + 0.1 * ppi, iy + 0.1 * ppi, iw - 0.2 * ppi, ih - 0.2 * ppi); ctx.setLineDash([]);
    // camera icon
    const s = Math.min(iw, ih) * 0.22, cx0 = ix + iw / 2, cy0 = iy + ih / 2 - (opt.editor ? s * 0.4 : 0);
    ctx.fillStyle = "#9aa8a0"; roundRect(ctx, cx0 - s, cy0 - s * 0.6, s * 2, s * 1.3, s * 0.2); ctx.fill(); ctx.fillRect(cx0 - s * 0.35, cy0 - s * 0.8, s * 0.7, s * 0.3);
    ctx.fillStyle = "#eef2ef"; ctx.beginPath(); ctx.arc(cx0, cy0 + s * 0.05, s * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9aa8a0"; ctx.beginPath(); ctx.arc(cx0, cy0 + s * 0.05, s * 0.26, 0, Math.PI * 2); ctx.fill();
    if (opt.editor) drawTextBox(ctx, o.hint ? "Your photo: " + o.hint : "Add your photo", { x: ix + iw * 0.08, y: cy0 + s * 0.9, w: iw * 0.84, h: ih - (cy0 - iy) - s * 0.9 }, { sizePx: Math.max(9, Math.min(18 * k, iw * 0.06)), font: "Nunito Sans", bold: true, color: "#56625a", align: "center", lineHeight: 1.2 });
  }
  ctx.restore();
  if (fr === "tape") {
    const tw = Math.min(W, H) * 0.32, th = tw * 0.32;
    [[0, 0, -0.7], [W, 0, 0.7]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "rgba(245,226,160,0.78)"; ctx.fillRect(-tw / 2, -th / 2, tw, th); ctx.restore(); });
  }
  if (o.caption) {
    if (fr === "polaroid") {
      drawTextBox(ctx, o.caption, { x: m, y: H - bottom + m * 0.3, w: W - m * 2, h: bottom - m * 0.6 }, { sizePx: capSize, font: o.captionFont, color: "#2a2f2b", align: "center", valign: "middle", lineHeight: 1.1 });
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.94)"; ctx.fillRect(0, H - capH, W, capH);
      drawTextBox(ctx, o.caption, { x: 0.1 * ppi, y: H - capH, w: W - 0.2 * ppi, h: capH }, { sizePx: capSize, font: o.captionFont, color: "#2a2f2b", align: "center", valign: "middle", lineHeight: 1.05 });
    }
  }
  ctx.restore();
}

function drawAsset(ctx, o, W, H, ppi, opt) {
  const a = BY_ID.get(o.assetId);
  o._assetName = a ? a.name : o.assetId;
  const img = a ? assetImage(a, o.w, o.h, ppi * (opt.assetScale || 1), o.colors) : null;
  if (img) {
    ctx.save();
    if (o.flipX) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    ctx.drawImage(img, 0, 0, W, H);
    ctx.restore();
  } else if (opt.editor) {
    ctx.fillStyle = "rgba(46,125,74,0.08)"; ctx.fillRect(0, 0, W, H);
  }
}

function drawChartObj(ctx, o, W, H, ppi) {
  ctx.save();
  shadowOn(ctx, ppi, 0.6); ctx.fillStyle = o.chart.bg || "#ffffff"; ctx.fillRect(0, 0, W, H); shadowOff(ctx);
  drawChart(ctx, o.chart, W, H, ppi / 72);
  ctx.strokeStyle = "rgba(0,0,0,0.12)"; ctx.lineWidth = Math.max(1, 0.02 * ppi); ctx.strokeRect(0, 0, W, H);
  ctx.restore();
}

export function drawObject(ctx, o, ppi, ox, oy, opt = {}) {
  if (o.hidden) return;
  const W = o.w * ppi, H = o.h * ppi;
  ctx.save();
  ctx.translate(ox + (o.x + o.w / 2) * ppi, oy + (o.y + o.h / 2) * ppi);
  if (o.rot) ctx.rotate(o.rot * Math.PI / 180);
  ctx.translate(-W / 2, -H / 2);
  ctx.globalAlpha = o.opacity == null ? 1 : o.opacity;
  try {
    if (o.type === "section") drawSection(ctx, o, W, H, ppi, opt);
    else if (o.type === "text") drawTextObj(ctx, o, W, H, ppi, opt);
    else if (o.type === "photo") drawPhoto(ctx, o, W, H, ppi, opt);
    else if (o.type === "asset") drawAsset(ctx, o, W, H, ppi, opt);
    else if (o.type === "chart") drawChartObj(ctx, o, W, H, ppi);
  } catch (e) { /* one broken item never stops the rest of the board */ console.warn("Board Studio: could not draw", o.type, e); }
  ctx.restore();
}

/* Draw the whole board. ox, oy = pixel position of the board's top-left corner. */
export function renderBoard(ctx, board, ppi, ox = 0, oy = 0, opt = {}) {
  const W = BOARD.w * ppi, H = BOARD.h * ppi;
  if (opt.boardShadow) {
    ctx.save(); ctx.shadowColor = "rgba(20,35,25,0.35)"; ctx.shadowBlur = 0.9 * ppi; ctx.shadowOffsetY = 0.35 * ppi;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(ox, oy, W, H); ctx.restore();
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, W, H); if (!opt.noClip) ctx.clip();
  ctx.save(); ctx.translate(ox, oy); ctx.scale(ppi, ppi);
  drawBackground(ctx, board.background, 0, 0, BOARD.w, BOARD.h);
  ctx.restore();
  // creases where the board folds
  FOLDS.forEach(fx => {
    const x = ox + fx * ppi, gw = 0.35 * ppi;
    const g = ctx.createLinearGradient(x - gw, 0, x + gw, 0);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.48, "rgba(0,0,0,0.07)"); g.addColorStop(0.5, "rgba(0,0,0,0.16)"); g.addColorStop(0.52, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(x - gw, oy, gw * 2, H);
  });
  const objs = opt.only ? board.objects.filter(o => opt.only.has(o.id)) : board.objects;
  for (const o of objs) if (!(opt.skip && opt.skip.has(o.id))) drawObject(ctx, o, ppi, ox, oy, Object.assign({ photos: board.photos }, opt));
  ctx.restore();
  if (opt.guides) drawGuides(ctx, ppi, ox, oy, opt.guides);
}

export function drawGuides(ctx, ppi, ox, oy, g) {
  const W = BOARD.w * ppi, H = BOARD.h * ppi;
  ctx.save();
  if (g.grid) {
    ctx.strokeStyle = "rgba(47,111,196,0.13)"; ctx.lineWidth = 1;
    const step = ppi >= 14 ? 1 : 2;
    ctx.beginPath();
    for (let x = step; x < BOARD.w; x += step) { const px = Math.round(ox + x * ppi) + 0.5; ctx.moveTo(px, oy); ctx.lineTo(px, oy + H); }
    for (let y = step; y < BOARD.h; y += step) { const py = Math.round(oy + y * ppi) + 0.5; ctx.moveTo(ox, py); ctx.lineTo(ox + W, py); }
    ctx.stroke();
  }
  if (g.margins) {
    ctx.strokeStyle = "rgba(198,54,44,0.55)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.2;
    PANELS.forEach(p => ctx.strokeRect(ox + (p.x + SAFE_MARGIN) * ppi, oy + SAFE_MARGIN * ppi, (p.w - SAFE_MARGIN * 2) * ppi, (BOARD.h - SAFE_MARGIN * 2) * ppi));
    ctx.setLineDash([]);
  }
  if (g.folds) {
    ctx.strokeStyle = "rgba(22,61,36,0.6)"; ctx.setLineDash([10, 6]); ctx.lineWidth = 1.5;
    FOLDS.forEach(fx => { ctx.beginPath(); ctx.moveTo(ox + fx * ppi, oy - 6); ctx.lineTo(ox + fx * ppi, oy + H + 6); ctx.stroke(); });
    ctx.setLineDash([]);
  }
  if (g.rulers) {
    ctx.fillStyle = "rgba(22,61,36,0.85)"; ctx.font = "700 11px Nunito Sans, sans-serif"; ctx.textBaseline = "bottom"; ctx.textAlign = "center";
    const every = ppi > 20 ? 2 : ppi > 10 ? 4 : 6;
    for (let x = 0; x <= BOARD.w; x += every) ctx.fillText(x + "″", ox + x * ppi, oy - 4);
    ctx.textAlign = "right"; ctx.textBaseline = "middle";
    for (let y = 0; y <= BOARD.h; y += every) ctx.fillText(y + "″", ox - 5, oy + y * ppi);
  }
  ctx.restore();
}

/* ---------- Geometry ---------- */
export function corners(o) {
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = (o.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => { const dx = sx * o.w / 2, dy = sy * o.h / 2; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; });
}
export function aabb(o) {
  const p = corners(o), xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}
export function hit(o, px, py) {
  const cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = -(o.rot || 0) * Math.PI / 180;
  const dx = px - cx, dy = py - cy, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
  return Math.abs(lx) <= o.w / 2 && Math.abs(ly) <= o.h / 2;
}

/* Render the board to a new canvas (thumbnails, export, 3D panels). */
export function boardCanvas(board, ppi, opt = {}) {
  const c = document.createElement("canvas");
  c.width = Math.round(BOARD.w * ppi); c.height = Math.round(BOARD.h * ppi);
  const g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  renderBoard(g, board, ppi, 0, 0, opt);
  return c;
}
