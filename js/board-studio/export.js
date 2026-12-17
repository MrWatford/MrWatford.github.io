/* =========================================================
   Board Studio — export, printing, and the Physical Board Planner
   Everything happens in the browser. Files go to the student's
   own Downloads folder; nothing is uploaded.
   ========================================================= */
import { BOARD, PANELS, SECTIONS, SECTION_BY_KEY, RESEARCH_SWAPS, objName, clone } from "./model.js?v=3";
import { renderBoard, boardCanvas, drawObject, drawTextBox } from "./render.js?v=3";
import { whenImagesReady, BY_ID } from "./assets.js?v=3";
import { colorName } from "./color.js?v=3";
import { MATERIAL_BY_ID } from "./materials.js?v=3";

const VIRTUAL_NOTE = "Virtual practice design made in Science Fair Board Studio. This is a plan, not a finished physical board.";

export function safeName(s) { return (String(s || "board").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 50) || "board").toLowerCase(); }

export function download(blobOrUrl, filename) {
  const a = document.createElement("a");
  const url = typeof blobOrUrl === "string" ? blobOrUrl : URL.createObjectURL(blobOrUrl);
  a.href = url; a.download = filename; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
  if (typeof blobOrUrl !== "string") setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const toBlob = (canvas, type = "image/png", q) => new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error("This image is too big for this device. Try a smaller size.")), type, q));

/* Render twice: the first pass starts loading illustrations at this size, the second draws them. */
export async function renderReady(board, ppi, opt = {}) {
  boardCanvas(board, ppi, opt);
  await whenImagesReady();
  return boardCanvas(board, ppi, opt);
}

export const PNG_SIZES = [
  { id: "small", name: "Screen (1200 × 900)", ppi: 25 },
  { id: "large", name: "High resolution (2400 × 1800)", ppi: 50 },
  { id: "print", name: "Print quality (3840 × 2880)", ppi: 80 }
];

export async function exportPNG(board, ppi) {
  const c = await renderReady(board, ppi);
  download(await toBlob(c), safeName(board.name).replace(/-?board$/i, "") + "-board-" + c.width + "x" + c.height + ".png");
}

export async function exportPanel(board, panelKey, ppi = 60) {
  const p = PANELS.find(x => x.key === panelKey);
  const full = await renderReady(board, ppi);
  const c = document.createElement("canvas");
  c.width = Math.round(p.w * ppi); c.height = full.height;
  c.getContext("2d").drawImage(full, Math.round(p.x * ppi), 0, c.width, c.height, 0, 0, c.width, c.height);
  download(await toBlob(c), safeName(board.name) + "-" + p.key + "-panel.png");
}

/* A staged "presentation" picture of the folded board standing on a table. */
export async function presentationCanvas(board, opts = {}) {
  const ppi = opts.ppi || 30, angle = (opts.angle == null ? 32 : opts.angle) * Math.PI / 180;
  const flat = await renderReady(board, ppi);
  const W = opts.width || 2000, H = Math.round(W * 0.62);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  // wall + table
  const wall = g.createLinearGradient(0, 0, 0, H * 0.72); wall.addColorStop(0, "#f8eed6"); wall.addColorStop(1, "#efe0bd");
  g.fillStyle = wall; g.fillRect(0, 0, W, H * 0.72);
  g.fillStyle = "rgba(255,255,255,0.35)"; for (let x = 0; x < W; x += W / 24) g.fillRect(x, 0, W / 48, H * 0.72);
  const table = g.createLinearGradient(0, H * 0.72, 0, H); table.addColorStop(0, "#d39a5c"); table.addColorStop(1, "#a86f38");
  g.fillStyle = table; g.fillRect(0, H * 0.72, W, H * 0.28);
  g.fillStyle = "#26292b"; g.fillRect(0, H * 0.715, W, H * 0.018);
  // board geometry
  const boardH = H * 0.62, scale = boardH / flat.height;
  const cw = 24 * ppi * scale, sw = 12 * ppi * scale;
  const cx0 = W / 2 - cw / 2, baseY = H * 0.86, topY = baseY - boardH;
  // floor shadow
  const sh = g.createRadialGradient(W / 2, baseY, 10, W / 2, baseY, cw * 1.1);
  sh.addColorStop(0, "rgba(40,25,10,0.35)"); sh.addColorStop(1, "rgba(40,25,10,0)");
  g.fillStyle = sh; g.beginPath(); g.ellipse(W / 2, baseY + 8, cw * 1.05, H * 0.05, 0, 0, Math.PI * 2); g.fill();
  // wings drawn as thin vertical strips with simple perspective
  const persp = 2600;
  const drawWing = (side) => {
    const sx0 = side < 0 ? 0 : 36 * ppi, strips = 60;
    for (let i = 0; i < strips; i++) {
      const t0 = i / strips, t1 = (i + 1) / strips;
      // distance from the fold (0 at fold)
      const d0 = side < 0 ? 1 - t1 : t0, d1 = side < 0 ? 1 - t0 : t1;
      const X = (d) => sw * d * Math.cos(angle), Z = (d) => sw * d * Math.sin(angle);
      const f0 = persp / (persp + Z(side < 0 ? d1 : d0)), f1 = persp / (persp + Z(side < 0 ? d0 : d1));
      const xa = side < 0 ? cx0 - X(d1) : cx0 + cw + X(d0), xb = side < 0 ? cx0 - X(d0) : cx0 + cw + X(d1);
      const ha = boardH * f0, hb = boardH * f1;
      const srcX = sx0 + t0 * 12 * ppi, srcW = 12 * ppi / strips;
      const hMid = (ha + hb) / 2;
      g.drawImage(flat, srcX, 0, srcW + 0.6, flat.height, xa, baseY - hMid - (boardH - hMid) * 0.15, xb - xa + 0.6, hMid);
    }
    // shading for the angled wing
    const x1 = side < 0 ? cx0 - sw * Math.cos(angle) : cx0 + cw, x2 = side < 0 ? cx0 : cx0 + cw + sw * Math.cos(angle);
    const gr = g.createLinearGradient(x1, 0, x2, 0);
    if (side < 0) { gr.addColorStop(0, "rgba(0,0,0,0.04)"); gr.addColorStop(1, "rgba(0,0,0,0.16)"); }
    else { gr.addColorStop(0, "rgba(0,0,0,0.2)"); gr.addColorStop(1, "rgba(0,0,0,0.08)"); }
    g.fillStyle = gr; g.fillRect(x1, topY - 10, x2 - x1, boardH + 20);
  };
  g.save(); g.shadowColor = "rgba(0,0,0,0.3)"; g.shadowBlur = 30; g.shadowOffsetY = 14;
  g.fillStyle = "#ffffff"; g.fillRect(cx0, topY, cw, boardH); g.restore();
  drawWing(-1); drawWing(1);
  g.drawImage(flat, 12 * ppi, 0, 24 * ppi, flat.height, cx0, topY, cw, boardH);
  // board edge thickness
  g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(cx0, baseY - 3, cw, 3);
  return c;
}
export async function exportPresentation(board) {
  const c = await presentationCanvas(board, { width: 2400 });
  download(await toBlob(c), safeName(board.name) + "-presentation.png");
}

/* Editable project file (includes photos). */
export function exportFile(board) {
  const data = JSON.parse(JSON.stringify(board, (k, v) => k.startsWith("_") && k !== "_projectTitle" ? undefined : v));
  data.app = "board-studio"; data.exported = new Date().toISOString();
  download(new Blob([JSON.stringify(data)], { type: "application/json" }), safeName(board.name) + ".sfboard");
}

/* ---------- Physical Board Planner data ---------- */
const r4 = (v) => Math.round(v * 4) / 4;
function frac(v) {
  v = r4(v); const whole = Math.floor(v), f = v - whole;
  const s = f === 0.25 ? "¼" : f === 0.5 ? "½" : f === 0.75 ? "¾" : "";
  return (whole || !s ? whole : "") + s + " in.";
}
export const inch = frac;
export const letterHeight = (pt) => frac(Math.max(0.25, pt / 72 * 0.72));

export function plannerData(board) {
  const name = (k) => board.research && RESEARCH_SWAPS[k] ? RESEARCH_SWAPS[k] : (SECTION_BY_KEY[k] ? SECTION_BY_KEY[k].name : k);
  const sections = board.objects.filter(o => o.type === "section" && !o.hidden).map(o => {
    const cx = o.x + o.w / 2, p = PANELS.find(pp => cx >= pp.x && cx < pp.x + pp.w) || PANELS[1];
    return {
      id: o.id, key: o.key, name: o.key === "title" ? "Project Title" : (o.key === "custom" ? (o.heading || "Extra section") : name(o.key)),
      panel: p.name, fromLeft: frac(o.x - p.x), fromTop: frac(o.y), width: frac(o.w), height: frac(o.h),
      heading: o.key === "title" ? (o.heading || "") : o.heading,
      headingLetters: letterHeight(o.key === "title" ? (o._fitPt || o.style.headingSize) : o.style.headingSize),
      bodyLetters: letterHeight(o.style.bodySize), paper: o.style.paper, fill: o.style.fill, headerFill: o.style.headerFill
    };
  });
  // paper colors
  const colors = new Map();
  const addColor = (hex, area, use) => { if (!hex) return; const n = colorName(hex); const e = colors.get(n) || { name: n, hex, area: 0, uses: new Set() }; e.area += area; e.uses.add(use); colors.set(n, e); };
  board.objects.filter(o => o.type === "section" && !o.hidden).forEach(o => {
    if (o.style.paper !== "none" && o.style.fill.toLowerCase() !== "#ffffff") addColor(o.style.fill, o.w * o.h, "section backgrounds");
    if (["bar", "tab", "ribbon", "cutout"].includes(o.style.headerStyle) && o.key !== "title") addColor(o.style.headerFill, o.w * 2, "heading strips");
  });
  const paperList = [...colors.values()].map(e => ({ name: e.name, hex: e.hex, sheets: Math.max(1, Math.ceil(e.area / 108 * 1.2)), uses: [...e.uses].join(", ") }));
  // decorations
  const groups = {};
  board.objects.filter(o => o.type === "asset" && !o.hidden).forEach(o => {
    const a = BY_ID.get(o.assetId); const cat = a ? a.cat : "decoration";
    const label = a && a.kind === "art" ? "Printed or hand-drawn science pictures" : ({ tape: "Decorative tape strips", stickers: "Stickers", borders: "Border trim", corners: "Corner decorations", banners: "Banners and ribbons", frames: "Frames", labels: "Labels", dividers: "Divider strips", arrows: "Arrows (cut from paper)", stars: "Star cut-outs", shapes: "Paper shapes", cutouts: "Paper cut-outs", paper: "Layered paper", equipment: "Craft supplies (pins, clips)" }[cat] || "Decorations");
    (groups[label] = groups[label] || []).push(a ? a.name : o.assetId);
  });
  const decorList = Object.entries(groups).map(([label, items]) => ({ label, count: items.length, items: [...new Set(items)].slice(0, 6).join(", ") }));
  const photos = board.objects.filter(o => o.type === "photo" && !o.hidden).map(o => ({ size: frac(o.w) + " × " + frac(o.h), caption: o.caption || "(no caption yet)", has: !!o.photoId }));
  const charts = board.objects.filter(o => o.type === "chart" && !o.hidden).map(o => ({ name: objName(o), size: frac(o.w) + " × " + frac(o.h) }));
  const m = MATERIAL_BY_ID[board.background.material];
  return { sections, paperList, decorList, photos, charts, background: m ? m.name : "Board", backgroundColor: board.background.color };
}

export function defaultChecklist(board) {
  const list = [
    "Trifold board, 36 × 48 in.", "Ruler or yardstick", "Pencil (for light guide lines)", "Glue stick or double-sided tape",
    "Scissors (ask an adult for help)", "Printed headings", "Printed or hand-written section text", "Printed photos",
    "Printed graph and data table", "Markers for labels", "Logbook (at least 5 dated entries)", "Research paper", "Prototype or model"
  ];
  const d = plannerData(board);
  d.paperList.forEach(p => list.splice(4, 0, `${p.name} construction paper or cardstock (about ${p.sheets} sheet${p.sheets > 1 ? "s" : ""})`));
  d.decorList.forEach(g => list.push(`${g.label} (${g.count})`));
  return [...new Set(list)].map(text => ({ text, done: false }));
}

/* ---------- Print pages ---------- */
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
const page = (inner, land = false) => `<section class="bs-pp${land ? " land" : ""}">${inner}<footer class="bs-pp-foot">${esc(VIRTUAL_NOTE)}</footer></section>`;

function objectCanvas(board, o, ppi) {
  const c = document.createElement("canvas");
  const pad = 0.05;
  c.width = Math.max(1, Math.round((o.w + pad * 2) * ppi)); c.height = Math.max(1, Math.round((o.h + pad * 2) * ppi));
  const g = c.getContext("2d");
  const copy = Object.assign({}, o, { x: pad, y: pad, rot: 0 });
  drawObject(g, copy, ppi, 0, 0, { photos: board.photos });
  return c;
}

/* Heading strip at actual size (just the lettering, the way a student would cut it out). */
function headingCanvas(board, o, ppi) {
  const isTitle = o.key === "title";
  const text = isTitle ? (o.heading || "") : o.heading;
  const pt = isTitle ? (o._fitPt || o.style.headingSize) : o.style.headingSize;
  const px = pt / 72 * ppi;
  const meas = document.createElement("canvas").getContext("2d");
  meas.font = `${o.style.headingBold ? 700 : 400} ${px}px "${o.style.headingFont}"`;
  const lines = String(text).split("\n");
  const wIn = Math.min(46, Math.max(...lines.map(l => meas.measureText(l).width)) * 1.1 / ppi + 1.0);  // extra room so a heading never wraps
  const hIn = lines.length * pt / 72 * 1.25 + 0.4;
  const c = document.createElement("canvas"); c.width = Math.round(wIn * ppi); c.height = Math.round(hIn * ppi);
  const g = c.getContext("2d");
  const bar = ["bar", "tab", "ribbon"].includes(o.style.headerStyle) && !isTitle;
  g.fillStyle = bar ? o.style.headerFill : "#ffffff"; g.fillRect(0, 0, c.width, c.height);
  const color = bar ? o.style.headerColor : (isTitle ? (o.style.titleColor || o.style.bodyColor) : (o.style.headerFill === "#ffffff" ? o.style.bodyColor : o.style.headerFill));
  drawTextBox(g, text, { x: 0.3 * ppi, y: 0.2 * ppi, w: c.width - 0.6 * ppi, h: c.height - 0.4 * ppi }, { sizePx: px, font: o.style.headingFont, bold: o.style.headingBold, color, align: "center", lineHeight: 1.25, valign: "middle" });
  g.strokeStyle = "#999"; g.setLineDash([6, 6]); g.lineWidth = 1; g.strokeRect(0.5, 0.5, c.width - 1, c.height - 1);
  return { canvas: c, wIn, hIn };
}

/* Split a big actual-size canvas over letter pages (7.5 × 10 in. printable). */
function tilePages(canvas, ppi, label) {
  const tw = 7.5, th = 10, wIn = canvas.width / ppi, hIn = canvas.height / ppi;
  if (wIn <= tw && hIn <= th) {
    return page(`<h2>${esc(label)}</h2><p class="bs-pp-tag">ACTUAL SIZE · print at 100% (“Actual size”, not “Fit to page”)</p><img src="${canvas.toDataURL("image/png")}" style="width:${wIn}in;height:${hIn}in" alt="">`);
  }
  const cols = Math.ceil(wIn / tw), rows = Math.ceil((hIn) / (th - 0.6));
  const out = [];
  const pieceH = th - 0.6;
  for (let r = 0; r < rows; r++) for (let cI = 0; cI < cols; cI++) {
    const sx = cI * tw * ppi, sy = r * pieceH * ppi, sw = Math.min(tw * ppi, canvas.width - sx), sh = Math.min(pieceH * ppi, canvas.height - sy);
    const t = document.createElement("canvas"); t.width = Math.max(1, Math.round(sw)); t.height = Math.max(1, Math.round(sh));
    t.getContext("2d").drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
    out.push(page(`<p class="bs-pp-tag">ACTUAL SIZE · ${esc(label)} · piece ${r * cols + cI + 1} of ${rows * cols} (row ${r + 1}, column ${cI + 1}) · trim on the dashed line and tape pieces together</p><img class="bs-tile" src="${t.toDataURL("image/png")}" style="width:${sw / ppi}in;height:${sh / ppi}in" alt="">`));
  }
  return out.join("");
}

export async function buildPrint(board, what, opts = {}) {
  const parts = [];
  const projectLine = esc(board._projectTitle || board.customTitle || "");
  if (what === "board" || what === "plan") {
    const c = await renderReady(board, 22);
    parts.push(page(`<h2>${esc(board.name)}</h2><p class="bs-pp-sub">${projectLine}</p><p class="bs-pp-tag">SCALED TO FIT · about ${Math.round(10 / 48 * 100)}% of real size · real board is 48 in. wide × 36 in. tall</p><img src="${c.toDataURL("image/png")}" style="width:10in" alt="Whole board">`, true));
  }
  if (what === "panels") {
    const full = await renderReady(board, 30);
    PANELS.forEach(p => {
      const c = document.createElement("canvas"); c.width = p.w * 30; c.height = full.height;
      c.getContext("2d").drawImage(full, p.x * 30, 0, p.w * 30, full.height, 0, 0, c.width, c.height);
      const wIn = p.w === 24 ? 7.5 : 4.9;
      parts.push(page(`<h2>${esc(p.name)} <small>(${p.w} in. wide × 36 in. tall)</small></h2><p class="bs-pp-tag">SCALED · about ${Math.round(wIn / p.w * 100)}% of real size</p><img src="${c.toDataURL("image/png")}" style="width:${wIn}in" alt="${esc(p.name)}">`));
    });
  }
  if (what === "headings") {
    const ppi = 110;
    const secs = board.objects.filter(o => o.type === "section" && !o.hidden && (o.heading || "").trim());
    let stack = [], used = 0;
    const flush = () => { if (stack.length) parts.push(page(`<p class="bs-pp-tag">ACTUAL SIZE headings · print at 100% · cut on the dashed lines</p>${stack.join("")}`)); stack = []; used = 0; };
    for (const o of secs) {
      const h = headingCanvas(board, o, ppi);
      if (h.wIn > 7.5 || h.hIn > 9.4) { flush(); parts.push(tilePages(h.canvas, ppi, o.key === "title" ? "Project title" : o.heading)); continue; }
      if (used + h.hIn + 0.25 > 9.4) flush();
      stack.push(`<img src="${h.canvas.toDataURL("image/png")}" style="width:${h.wIn}in;height:${h.hIn}in;display:block;margin:0 0 .2in" alt="${esc(o.heading)}">`);
      used += h.hIn + 0.25;
    }
    flush();
  }
  if (what === "items") {
    const ppi = 110;
    await renderReady(board, ppi);
    const ids = opts.ids && opts.ids.length ? new Set(opts.ids) : null;
    const items = board.objects.filter(o => !o.hidden && (ids ? ids.has(o.id) : (o.type === "chart" || (o.type === "asset" && BY_ID.get(o.assetId) && BY_ID.get(o.assetId).kind === "art") || (o.type === "photo" && o.photoId))));
    if (!items.length) parts.push(page(`<h2>Nothing to print yet</h2><p>Add a graph, table, photo, or science illustration first.</p>`));
    items.forEach(o => parts.push(tilePages(objectCanvas(board, o, ppi), ppi, objName(o) + ` (${inch(o.w)} × ${inch(o.h)})`)));
  }
  if (what === "plan" || what === "checklist") {
    const d = plannerData(board);
    const list = board.checklist && board.checklist.length ? board.checklist : defaultChecklist(board);
    if (what === "plan") {
      parts.push(page(`<h2>Board measurements</h2><p class="bs-pp-tag">Measure from the top edge of the board and the left edge of each panel. Sizes are suggestions from your design, not official rules.</p>
        <table class="bs-pp-table"><thead><tr><th>Section</th><th>Panel</th><th>From left</th><th>From top</th><th>Size (w × h)</th><th>Heading letters</th><th>Text letters</th></tr></thead><tbody>
        ${d.sections.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.panel)}</td><td>${s.fromLeft}</td><td>${s.fromTop}</td><td>${s.width} × ${s.height}</td><td>${s.headingLetters}</td><td>${s.bodyLetters}</td></tr>`).join("")}
        </tbody></table>
        <h3>Paper colors</h3>${d.paperList.length ? `<ul>${d.paperList.map(p => `<li><span class="bs-sw" style="background:${p.hex}"></span> ${esc(p.name)} — about ${p.sheets} sheet${p.sheets > 1 ? "s" : ""} (9 × 12 in.) for ${esc(p.uses)}</li>`).join("")}</ul>` : "<p>White paper only.</p>"}
        <p>Board background: ${esc(d.background)}</p>
        ${d.decorList.length ? `<h3>Decorations</h3><ul>${d.decorList.map(g => `<li>${esc(g.label)}: ${g.count} (${esc(g.items)})</li>`).join("")}</ul>` : ""}
        ${d.photos.length ? `<h3>Photos to print</h3><ul>${d.photos.map(p => `<li>${p.size} — ${esc(p.caption)}${p.has ? "" : " (photo not added yet)"}</li>`).join("")}</ul>` : ""}`));
    }
    parts.push(page(`<h2>Assembly checklist</h2>
      <ol class="bs-pp-steps"><li>Lay the board flat. Lightly pencil the fold lines and a ½-inch margin.</li><li>Measure and mark where each section goes (use the measurement table).</li><li>Attach background paper first, then section papers, then headings.</li><li>Add text, photos, the data table, and the graph.</li><li>Add decorations last. Keep them away from the folds and words.</li><li>Stand the board up and read it from 3 feet away. Fix anything hard to read.</li><li>Set your logbook, research paper, and model in front of the board.</li></ol>
      <h3>Supplies</h3><ul class="bs-pp-check">${list.map(i => `<li><span class="bs-box">${i.done ? "✓" : ""}</span>${esc(i.text)}</li>`).join("")}</ul>`));
  }
  return parts.join("");
}

export async function printPages(html) {
  let host = document.getElementById("bs-print");
  if (!host) { host = document.createElement("div"); host.id = "bs-print"; document.body.appendChild(host); }
  host.innerHTML = html;
  const imgs = [...host.querySelectorAll("img")];
  await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  document.body.classList.add("bs-printing");
  const done = () => { document.body.classList.remove("bs-printing"); host.innerHTML = ""; window.removeEventListener("afterprint", done); };
  window.addEventListener("afterprint", done);
  setTimeout(() => window.print(), 60);
}
export { clone };
