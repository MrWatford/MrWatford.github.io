/* =========================================================
   Board Studio — dialogs
   Start/project picker, My Boards, restore points, chart builder,
   Check My Board inspector, design inspiration, export, planner,
   import, shortcuts, and confirmations.
   ========================================================= */
import { SECTIONS, SECTION_BY_KEY, clone, makeChart, sampleChart, validateBoard, cleanText, SERIES_COLORS, uid, objName } from "./model.js?v=3";
import { boardCanvas } from "./render.js?v=3";
import { drawChart, CHART_KINDS, chartStats } from "./charts.js?v=3";
import { TEMPLATES, TEMPLATE_BY_ID, applyTemplate } from "./templates.js?v=3";
import { BY_ID, DECOR } from "./assets.js?v=3";
import { inspect, LEVELS, RULES } from "./inspector.js?v=3";
import * as store from "./storage.js?v=3";
import * as ex from "./export.js?v=3";
import { icon } from "./icons.js?v=3";
import { startTour } from "./tutorial.js?v=3";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Generic modal. Returns { el, body, close, done } */
function modal({ title, cls = "", body = "", foot = "", wide = false, onClose }) {
  const d = document.createElement("dialog");
  d.className = "bs-dlg " + cls + (wide ? " wide" : "");
  const tid = uid("dt");
  d.setAttribute("aria-labelledby", tid);
  d.innerHTML = `<div class="bs-dlg-head"><h2 id="${tid}">${title}</h2><button type="button" class="bs-dlg-x" aria-label="Close">${icon("close")}</button></div><div class="bs-dlg-body">${body}</div>${foot ? `<div class="bs-dlg-foot">${foot}</div>` : ""}`;
  document.body.appendChild(d);
  let resolve; const done = new Promise(r => { resolve = r; });
  const close = (v) => { if (!d.open) return; d.close(); };
  d.addEventListener("close", () => { if (onClose) onClose(); resolve(d.returnValue); setTimeout(() => d.remove(), 250); });
  d.querySelector(".bs-dlg-x").addEventListener("click", () => close());
  d.addEventListener("click", (e) => { if (e.target === d) close(); });
  d.showModal();
  return { el: d, body: d.querySelector(".bs-dlg-body"), close, done };
}

export function confirm(app, title, text, yes = "Yes", danger = true) {
  return new Promise(res => {
    const m = modal({ title: esc(title), body: `<p>${esc(text)}</p>`, foot: `<button type="button" class="bs-btn ghost" data-v="0">Cancel</button><button type="button" class="bs-btn ${danger ? "danger" : "primary"}" data-v="1">${esc(yes)}</button>`, cls: "small" });
    let v = false;
    m.el.querySelector(".bs-dlg-foot").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; v = b.dataset.v === "1"; m.close(); });
    m.done.then(() => res(v));
    m.el.querySelector('[data-v="0"]').focus();
  });
}

/* ---------- Start / pick a project ---------- */
export function startDialog(app, { first = false, newOnly = false } = {}) {
  const P = app.projectsList;
  const recent = store.readIndex().slice(0, 6);
  const m = modal({
    title: first ? "Welcome to the Science Fair Board Studio" : "Start a new board", wide: true, cls: "bs-start",
    body: `${first ? `<p class="bs-lead">Design, decorate, and practice your trifold board before you build the real one. Your designs stay on this device.</p>` : ""}
      ${recent.length && !newOnly ? `<h3>Continue a board</h3><div class="bs-recent">${recent.map(b => `<button type="button" class="bs-recentcard" data-open="${esc(b.id)}">${b.thumb ? `<img src="${b.thumb}" alt="">` : `<span class="bs-noimg">${icon("board")}</span>`}<strong>${esc(b.name)}</strong><small>${esc(b.projectTitle || "Custom project")}</small></button>`).join("")}</div>` : ""}
      <h3>Pick your project</h3>
      <div class="bs-pick"><input type="search" id="bs-pick-q" placeholder="Search all ${P.length} projects" aria-label="Search projects">
      <select id="bs-pick-level" aria-label="Difficulty"><option value="">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
      <div class="bs-picklist" id="bs-picklist" role="listbox" aria-label="Projects"></div>
      <details class="bs-custom"><summary>My project isn't on the list</summary>
        <label class="bs-f"><span>Project title</span><input type="text" id="bs-custom-title" maxlength="120" placeholder="Example: Which Cereal Stays Crunchy Longest?"></label>
        <label class="bs-check"><input type="checkbox" id="bs-custom-research"> This is a research-and-model project (no experiment)</label>
        <button type="button" class="bs-btn primary" id="bs-custom-go">Start my custom board</button></details>`
  });
  const list = $("#bs-picklist", m.el);
  const draw = () => {
    const q = $("#bs-pick-q", m.el).value.trim().toLowerCase(), lv = $("#bs-pick-level", m.el).value;
    const rows = P.filter(p => (!lv || p.difficulty === lv) && (!q || (p.title + " " + p.category + " " + p.keywords.join(" ")).toLowerCase().includes(q)));
    list.innerHTML = rows.map(p => `<button type="button" class="bs-pickrow" role="option" data-pid="${esc(p.id)}"><strong>${esc(p.title)}</strong><small>${esc(p.category)}</small><span class="bs-lvl ${p.difficulty.toLowerCase()}">${esc(p.difficulty)}</span></button>`).join("") || `<p class="bs-d-note">No projects match. Try another word.</p>`;
  };
  draw();
  $("#bs-pick-q", m.el).addEventListener("input", draw);
  $("#bs-pick-level", m.el).addEventListener("change", draw);
  m.el.addEventListener("click", async (e) => {
    const r = e.target.closest("[data-pid]"), o = e.target.closest("[data-open]");
    if (r) { m.close(); await app.startNew(P.find(p => p.id === r.dataset.pid)); app.maybeTour(); }
    if (o) { m.close(); await app.openSaved(o.dataset.open); app.maybeTour(); }
    if (e.target.id === "bs-custom-go") {
      const t = cleanText($("#bs-custom-title", m.el).value, 120).trim();
      if (!t) { $("#bs-custom-title", m.el).focus(); app.toast("Type your project title first."); return; }
      m.close(); await app.startNew(null, { customTitle: t, research: $("#bs-custom-research", m.el).checked }); app.maybeTour();
    }
  });
  setTimeout(() => $("#bs-pick-q", m.el).focus(), 50);
}

/* ---------- My Boards ---------- */
export async function boardsDialog(app) {
  const m = modal({ title: "My boards", wide: true, body: `<p class="bs-d-note">These boards are saved in this browser on this device. To use one on another computer, download its board file and open it there.</p><div id="bs-boardlist" class="bs-boardlist"><p>Loading…</p></div><div id="bs-quota" class="bs-d-note small"></div>`,
    foot: `<button type="button" class="bs-btn ghost" id="bs-bl-import">${icon("upload")} Open a board file</button><button type="button" class="bs-btn primary" id="bs-bl-new">${icon("plus")} New board</button>` });
  async function draw() {
    const list = await store.listBoards();
    const L = $("#bs-boardlist", m.el);
    L.innerHTML = list.length ? list.map(b => `<div class="bs-bcard${app.board && b.id === app.board.id ? " current" : ""}">
      ${b.thumb ? `<img src="${b.thumb}" alt="">` : `<span class="bs-noimg">${icon("board")}</span>`}
      <div><strong>${esc(b.name)}</strong><small>${esc(b.projectTitle || "Custom project")} · ${new Date(b.updated).toLocaleString()}${b.photos ? ` · ${b.photos} photo${b.photos > 1 ? "s" : ""}` : ""}</small></div>
      <div class="bs-bcard-acts">
        ${app.board && b.id === app.board.id ? `<em>Open now</em>` : `<button type="button" class="bs-btn small primary" data-a="open" data-id="${esc(b.id)}">Open</button>`}
        <button type="button" class="bs-btn small ghost" data-a="rename" data-id="${esc(b.id)}">Rename</button>
        <button type="button" class="bs-btn small ghost" data-a="dup" data-id="${esc(b.id)}">Duplicate</button>
        <button type="button" class="bs-btn small ghost" data-a="file" data-id="${esc(b.id)}">Download file</button>
        <button type="button" class="bs-btn small danger" data-a="del" data-id="${esc(b.id)}">Delete</button>
      </div></div>`).join("") : `<div class="bs-empty">${icon("folder")}<p>No saved boards yet.</p></div>`;
    const q = await store.storageInfo();
    $("#bs-quota", m.el).textContent = q.quota ? `Using ${(q.used / 1048576).toFixed(1)} MB of about ${(q.quota / 1048576).toFixed(0)} MB this browser allows.` : "";
  }
  draw();
  m.el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-a]");
    if (e.target.closest("#bs-bl-new")) { m.close(); startDialog(app, { newOnly: true }); return; }
    if (e.target.closest("#bs-bl-import")) { $("#bs-file-import").click(); m.close(); return; }
    if (!b) return;
    const id = b.dataset.id;
    if (b.dataset.a === "open") { m.close(); await app.openSaved(id); }
    if (b.dataset.a === "rename") {
      const raw = id === (app.board && app.board.id) ? app.board : await store.loadBoard(id);
      const name = window.prompt("New name for this board:", raw.name);
      if (name && name.trim()) { raw.name = cleanText(name, 80).trim(); if (raw === app.board) { $("#bs-board-name").value = raw.name; app.commit("Rename"); await app.saveNow(false); } else await store.saveBoard(raw, (store.readIndex().find(x => x.id === id) || {}).thumb); draw(); }
    }
    if (b.dataset.a === "dup") {
      if (app.board && id === app.board.id) await app.saveNow(false);
      const raw = await store.loadBoard(id); if (!raw) return;
      const copy = validateBoard(raw); copy.id = uid("b"); copy.name = copy.name + " (copy)"; copy.created = Date.now();
      try { await store.saveBoard(copy, (store.readIndex().find(x => x.id === id) || {}).thumb); app.toast("Copy made: " + copy.name, "ok"); } catch (err) { app.toast(err.message, "error"); }
      draw();
    }
    if (b.dataset.a === "file") { const raw = app.board && id === app.board.id ? app.board : await store.loadBoard(id); if (raw) ex.exportFile(raw); }
    if (b.dataset.a === "del") {
      const meta = store.readIndex().find(x => x.id === id) || { name: "this board" };
      const ok = await confirm(app, "Delete this board?", `“${meta.name}” and its photos will be removed from this device. This can't be undone. (Download its board file first if you want a backup.)`, "Delete forever");
      if (!ok) return;
      await store.deleteBoard(id);
      app.toast("Board deleted.");
      if (app.board && id === app.board.id) { m.close(); startDialog(app, { first: false }); return; }
      draw();
    }
  });
}

export async function versionsDialog(app) {
  await app.saveNow(false);
  const vs = await store.listVersions(app.board.id);
  const m = modal({ title: "Earlier saves of this board", body: vs.length ? `<p class="bs-d-note">Each time you press Save, Board Studio keeps a restore point (the last 6). Your work also saves itself as you go.</p><ul class="bs-vlist">${vs.map(v => `<li><span>${new Date(v.time).toLocaleString()}</span><button type="button" class="bs-btn small ghost" data-vid="${esc(v.vid)}">Go back to this</button></li>`).join("")}</ul>` : `<p>No restore points yet. Press <strong>Save</strong> to make one.</p>` });
  m.el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-vid]"); if (!b) return;
    const v = vs.find(x => x.vid === b.dataset.vid);
    try {
      const nb = validateBoard(v.board); nb.id = app.board.id;
      m.close(); await app.openBoard(nb); app.commit("Restore"); app.toast("Went back to the save from " + new Date(v.time).toLocaleTimeString() + ". Undo works if you change your mind.", "ok");
    } catch (err) { app.toast("That restore point is damaged.", "error"); }
  });
}

export async function resetDialog(app) {
  const ok = await confirm(app, "Reset this board?", "This starts the board over with the standard layout. Your photos stay in the Photos drawer. You can undo right after.", "Reset board");
  if (!ok) return;
  const fresh = app.newBoard(app.project, { customTitle: app.board.customTitle, research: app.board.research });
  fresh.photos = app.board.photos;
  Object.assign(app.board, { objects: fresh.objects, background: fresh.background, templateId: fresh.templateId, palette: fresh.palette, mode: "guided" });
  app.selection = new Set(); app.commit("Reset"); app.refreshProps(); app.refreshDrawer(); app.render();
  app.toast("Board reset. Press Ctrl+Z to undo.", "ok");
}

/* ---------- import / export ---------- */
export function exportFileNow(app) { ex.exportFile(app.board); app.toast("Board file downloaded. Open it on any device with “Open a board file.”", "ok"); }
export async function importFile(app, file) {
  if (file.size > 60 * 1024 * 1024) { app.toast("That file is too big to be a board file.", "error"); return; }
  if (!/\.(sfboard|json)$/i.test(file.name)) { app.toast("Choose a .sfboard file that was downloaded from Board Studio.", "error"); return; }
  let raw;
  try { raw = JSON.parse(await file.text()); } catch (e) { app.toast("That file isn't a readable Board Studio file.", "error"); return; }
  try {
    const b = validateBoard(raw);
    const exists = store.readIndex().some(m => m.id === b.id);
    if (exists) { b.id = uid("b"); b.name = b.name + " (imported)"; }
    if (app.board && app.dirty) await app.saveNow(false);
    await app.openBoard(b); await app.saveNow(false);
    app.toast("Opened “" + b.name + "”.", "ok");
  } catch (e) { app.toast("This file couldn't be opened safely: " + e.message, "error"); }
}

export function exportDialog(app) {
  const m = modal({ title: "Export your board", wide: true, cls: "bs-export",
    body: `<div class="bs-exgrid">
      <section><h3>${icon("photo")} Picture of the whole board</h3>${ex.PNG_SIZES.map(s => `<button type="button" class="bs-btn ghost wide" data-png="${s.ppi}">PNG · ${s.name}</button>`).join("")}</section>
      <section><h3>${icon("board")} Separate panels</h3>${["left", "center", "right"].map(p => `<button type="button" class="bs-btn ghost wide" data-panel="${p}">PNG · ${p[0].toUpperCase() + p.slice(1)} panel</button>`).join("")}</section>
      <section><h3>${icon("cube")} Presentation preview</h3><p class="bs-d-note">Your folded board standing on a table.</p><button type="button" class="bs-btn ghost wide" data-pres="1">PNG · Presentation picture</button></section>
      <section><h3>${icon("print")} PDF and printing</h3><p class="bs-d-note">Choose “Save as PDF” in the print window to make a PDF.</p>
        <button type="button" class="bs-btn ghost wide" data-print="board">Whole board (1 page, scaled)</button>
        <button type="button" class="bs-btn ghost wide" data-print="panels">Each panel (3 pages, scaled)</button>
        <button type="button" class="bs-btn ghost wide" data-print="plan">Planning sheet + checklist</button>
        <button type="button" class="bs-btn ghost wide" data-planner="1">More print options (actual size)…</button></section>
      <section><h3>${icon("file")} Editable board file</h3><p class="bs-d-note">Keeps everything, including photos. Use it to move your board to another device or keep a backup.</p><button type="button" class="bs-btn primary wide" data-file="1">Download .sfboard file</button></section>
    </div><p class="bs-d-note small">Exports are saved to your Downloads folder. Nothing is uploaded. Pictures are your virtual practice design, not a finished physical board.</p>` });
  m.el.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b || b.classList.contains("bs-dlg-x")) return;
    if (app.editor.editing) app.editor.commitEdit();
    const busy = (on) => { b.disabled = on; b.classList.toggle("busy", on); };
    try {
      busy(true);
      if (b.dataset.png) { await ex.exportPNG(app.board, +b.dataset.png); app.toast("Board picture downloaded.", "ok"); }
      if (b.dataset.panel) { await ex.exportPanel(app.board, b.dataset.panel); app.toast("Panel picture downloaded.", "ok"); }
      if (b.dataset.pres) { await ex.exportPresentation(app.board); app.toast("Presentation picture downloaded.", "ok"); }
      if (b.dataset.print) { m.close(); await ex.printPages(await ex.buildPrint(app.board, b.dataset.print)); }
      if (b.dataset.planner) { m.close(); plannerDialog(app); }
      if (b.dataset.file) exportFileNow(app);
      app.emit("exported");
    } catch (err) { app.toast(err.message || "Export didn't work on this device.", "error"); }
    finally { busy(false); }
  });
}

/* ---------- Physical Board Planner ---------- */
export function plannerDialog(app) {
  const b = app.board;
  if (!b.checklist || !b.checklist.length) b.checklist = ex.defaultChecklist(b);
  const d = ex.plannerData(b);
  const sel = app.selected();
  const m = modal({ title: "Physical Board Planner", wide: true, cls: "bs-planner",
    body: `<p class="bs-d-note">Turn your design into a real 36 × 48 in. board. Measurements come from your design and are suggestions, not official rules.</p>
      <div class="bs-plan-top"><canvas id="bs-plan-img" width="480" height="360" aria-label="Small picture of your board"></canvas>
        <div><h3>Panels</h3><ul><li>Left panel: 12 in. wide × 36 in. tall</li><li>Center panel: 24 in. wide × 36 in. tall</li><li>Right panel: 12 in. wide × 36 in. tall</li></ul>
        <h3>Paper colors</h3>${d.paperList.length ? `<ul>${d.paperList.map(p => `<li><span class="bs-sw" style="background:${p.hex}"></span> ${esc(p.name)}: about ${p.sheets} sheet${p.sheets > 1 ? "s" : ""}</li>`).join("")}</ul>` : "<p>White paper only.</p>"}</div></div>
      <h3>Where each section goes</h3>
      <div class="bs-tablewrap"><table class="bs-table"><thead><tr><th>Section</th><th>Panel</th><th>From left</th><th>From top</th><th>Size</th><th>Heading letters</th><th>Text letters</th></tr></thead>
      <tbody>${d.sections.map(s => `<tr><td>${esc(s.name)}</td><td>${esc(s.panel)}</td><td>${s.fromLeft}</td><td>${s.fromTop}</td><td>${s.width} × ${s.height}</td><td>${s.headingLetters}</td><td>${s.bodyLetters}</td></tr>`).join("")}</tbody></table></div>
      ${d.decorList.length ? `<h3>Decorations to make or buy</h3><ul>${d.decorList.map(g => `<li>${esc(g.label)}: ${g.count}</li>`).join("")}</ul>` : ""}
      <h3>Supply checklist <small>(you can change it)</small></h3>
      <ul class="bs-checklist" id="bs-checklist">${b.checklist.map((i, n) => `<li><label><input type="checkbox" data-ci="${n}" ${i.done ? "checked" : ""}> <span>${esc(i.text)}</span></label><button type="button" class="bs-mini" data-del="${n}" aria-label="Remove ${esc(i.text)}">${icon("close")}</button></li>`).join("")}</ul>
      <div class="bs-addrow"><input type="text" id="bs-ci-new" maxlength="120" placeholder="Add a supply" aria-label="Add a supply"><button type="button" class="bs-btn small ghost" id="bs-ci-add">${icon("plus")} Add</button></div>
      <h3>Print</h3>
      <div class="bs-printgrid">
        <button type="button" class="bs-btn ghost" data-print="plan">${icon("planner")} Planning sheet (board + measurements + checklist)</button>
        <button type="button" class="bs-btn ghost" data-print="board">${icon("board")} Whole board (scaled)</button>
        <button type="button" class="bs-btn ghost" data-print="panels">${icon("templates")} Each panel (scaled)</button>
        <button type="button" class="bs-btn ghost" data-print="headings">${icon("text")} All headings at ACTUAL size</button>
        <button type="button" class="bs-btn ghost" data-print="items">${icon("chart")} Graphs, tables, photos &amp; illustrations at ACTUAL size</button>
        ${sel.length ? `<button type="button" class="bs-btn ghost" data-print="selected">${icon("check")} Only what I selected (${sel.length}) at ACTUAL size</button>` : ""}
        <button type="button" class="bs-btn ghost" data-print="checklist">${icon("check")} Assembly checklist</button>
      </div>
      <p class="bs-d-note small">Big items are split over several letter-size pages with labels so you can tape them together. Print at 100% (“Actual size”) so measurements match.</p>` });
  const c = $("#bs-plan-img", m.el); c.getContext("2d").drawImage(boardCanvas(b, 10), 0, 0, 480, 360);
  const redrawList = () => { $("#bs-checklist", m.el).innerHTML = b.checklist.map((i, n) => `<li><label><input type="checkbox" data-ci="${n}" ${i.done ? "checked" : ""}> <span>${esc(i.text)}</span></label><button type="button" class="bs-mini" data-del="${n}" aria-label="Remove ${esc(i.text)}">${icon("close")}</button></li>`).join(""); };
  m.el.addEventListener("change", e => { const i = e.target.dataset.ci; if (i != null) { b.checklist[+i].done = e.target.checked; app.commitSoon("Checklist"); } });
  m.el.addEventListener("click", async e => {
    const t = e.target.closest("button"); if (!t) return;
    if (t.dataset.del != null) { b.checklist.splice(+t.dataset.del, 1); redrawList(); app.commit("Checklist"); }
    if (t.id === "bs-ci-add") { const v = cleanText($("#bs-ci-new", m.el).value, 120).trim(); if (v) { b.checklist.push({ text: v, done: false }); $("#bs-ci-new", m.el).value = ""; redrawList(); app.commit("Checklist"); } }
    if (t.dataset.print) {
      t.disabled = true;
      try { const what = t.dataset.print === "selected" ? "items" : t.dataset.print; const html = await ex.buildPrint(b, what, { ids: t.dataset.print === "selected" ? sel.map(o => o.id) : null }); m.close(); await ex.printPages(html); app.emit("printed"); }
      catch (err) { app.toast("Printing didn't work: " + err.message, "error"); }
      t.disabled = false;
    }
  });
  $("#bs-ci-new", m.el).addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); $("#bs-ci-add", m.el).click(); } });
}

/* ---------- Chart builder ---------- */
export function chartBuilder(app, obj, startChart) {
  const c = clone(obj ? obj.chart : startChart);
  const tips = app.config && app.config.graphs ? app.config.graphs : [];
  const m = modal({ title: obj ? "Edit graph or table" : "New graph or table", wide: true, cls: "bs-chartdlg",
    body: `<div class="bs-cb">
      <div class="bs-cb-left">
        <fieldset class="bs-fs"><legend>Type</legend><div class="bs-cb-kinds">${CHART_KINDS.map(k => `<label class="bs-cb-kind"><input type="radio" name="cbkind" value="${k.kind}" ${c.kind === k.kind ? "checked" : ""}><span><strong>${k.name}</strong><small>${k.when}</small></span></label>`).join("")}</div>
        ${tips.length ? `<p class="bs-tip"><strong>For your project:</strong> ${esc(tips[0].why)}</p>` : ""}</fieldset>
        <div class="bs-grid2"><label class="bs-f"><span>Title</span><input type="text" data-c="title" maxlength="120" value="${esc(c.title)}" placeholder="What does this show?"></label>
        <label class="bs-f"><span>Units</span><input type="text" data-c="unit" maxlength="24" value="${esc(c.unit)}" placeholder="cm, g, °C, s"></label></div>
        <div class="bs-grid2"><label class="bs-f"><span>X-axis / first column</span><input type="text" data-c="xLabel" maxlength="80" value="${esc(c.xLabel)}"></label>
        <label class="bs-f"><span>Y-axis label</span><input type="text" data-c="yLabel" maxlength="80" value="${esc(c.yLabel)}"></label></div>
        <div class="bs-cb-tablewrap"><table class="bs-cb-table" id="bs-cb-table"></table></div>
        <div class="bs-btnrow"><button type="button" class="bs-btn small ghost" data-cb="addrow">${icon("plus")} Row</button><button type="button" class="bs-btn small ghost" data-cb="addcol">${icon("plus")} Column</button>
          <label class="bs-check"><input type="checkbox" data-c="legend" ${c.legend ? "checked" : ""}> Legend</label><label class="bs-check"><input type="checkbox" data-c="showValues" ${c.showValues ? "checked" : ""}> Show numbers</label></div>
        <div class="bs-cb-sample">${c.sample ? `<p class="bs-warn">${icon("info")} This is SAMPLE data, stamped on the graph. <button type="button" class="bs-btn small" data-cb="clearsample">Clear sample data</button></p>` : `<button type="button" class="bs-btn small ghost" data-cb="sample">${icon("sparkle")} Show an example with sample data</button><small class="bs-d-note"> (stamped “SAMPLE DATA”, just to practice)</small>`}</div>
      </div>
      <div class="bs-cb-right"><canvas id="bs-cb-prev" width="640" height="460" aria-label="Preview of your graph"></canvas>
      <p class="bs-d-note small">Type only measurements you really collected. Every trial counts, even surprising ones.</p></div>
    </div>`,
    foot: `<button type="button" class="bs-btn ghost" data-cb="cancel">Cancel</button>${obj ? `<button type="button" class="bs-btn ghost" data-cb="print">${icon("print")} Print this graph</button>` : ""}<button type="button" class="bs-btn primary" data-cb="ok">${obj ? "Update board" : "Place on board"}</button>` });
  const prev = $("#bs-cb-prev", m.el);
  function table() {
    const t = $("#bs-cb-table", m.el);
    t.innerHTML = `<thead><tr><th scope="col">${esc(c.xLabel || "Group")}</th>${c.series.map((s, i) => `<th scope="col"><input type="text" data-sname="${i}" value="${esc(s.name)}" aria-label="Column ${i + 1} name" maxlength="80"><span class="bs-cb-colctl"><input type="color" data-scolor="${i}" value="${s.color}" aria-label="Column ${i + 1} color">${c.series.length > 1 ? `<button type="button" class="bs-mini" data-delcol="${i}" aria-label="Remove column ${i + 1}">${icon("close")}</button>` : ""}</span></th>`).join("")}<th></th></tr></thead>
      <tbody>${c.rows.map((r, ri) => `<tr><td><input type="text" data-rl="${ri}" value="${esc(r.label)}" aria-label="Row ${ri + 1} label" maxlength="60"></td>${r.values.map((v, vi) => `<td><input type="text" inputmode="decimal" data-rv="${ri},${vi}" value="${esc(v)}" aria-label="Row ${ri + 1}, ${esc(c.series[vi].name || "value")}" maxlength="24"></td>`).join("")}<td><button type="button" class="bs-mini" data-delrow="${ri}" aria-label="Remove row ${ri + 1}">${icon("close")}</button></td></tr>`).join("")}</tbody>`;
  }
  function preview() { const g = prev.getContext("2d"); g.clearRect(0, 0, prev.width, prev.height); drawChart(g, c, prev.width, prev.height, 1.1); }
  table(); preview();
  m.el.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.c) { c[t.dataset.c] = t.type === "checkbox" ? t.checked : cleanText(t.value, 120); if (t.dataset.c === "xLabel") $("#bs-cb-table thead th", m.el).textContent = t.value || "Group"; }
    if (t.dataset.sname != null) c.series[+t.dataset.sname].name = cleanText(t.value, 80);
    if (t.dataset.scolor != null) c.series[+t.dataset.scolor].color = t.value;
    if (t.dataset.rl != null) c.rows[+t.dataset.rl].label = cleanText(t.value, 60);
    if (t.dataset.rv) { const [r, v] = t.dataset.rv.split(",").map(Number); c.rows[r].values[v] = cleanText(t.value, 24); }
    if (t.name === "cbkind") { c.kind = t.value; if (c.kind === "table") c.legend = false; }
    preview();
  });
  m.el.addEventListener("change", e => { if (e.target.dataset.c === "legend" || e.target.dataset.c === "showValues") { c[e.target.dataset.c] = e.target.checked; preview(); } });
  m.el.addEventListener("click", async e => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.cb;
    if (b.dataset.delrow != null) { c.rows.splice(+b.dataset.delrow, 1); if (!c.rows.length) c.rows.push({ label: "", values: c.series.map(() => "") }); table(); preview(); return; }
    if (b.dataset.delcol != null) { const i = +b.dataset.delcol; c.series.splice(i, 1); c.rows.forEach(r => r.values.splice(i, 1)); table(); preview(); return; }
    if (a === "addrow") { if (c.rows.length < 40) c.rows.push({ label: "", values: c.series.map(() => "") }); table(); preview(); const ins = $$('[data-rl]', m.el); ins[ins.length - 1].focus(); }
    if (a === "addcol") { if (c.series.length < 8) { c.series.push({ name: "Trial " + (c.series.length + 1), color: SERIES_COLORS[c.series.length % 6] }); c.rows.forEach(r => r.values.push("")); } table(); preview(); }
    if (a === "sample") {
      const hasData = chartStats(c).numeric > 0;
      if (hasData && !(await confirm(app, "Replace your numbers with sample data?", "Sample data is only for practice and will be stamped SAMPLE DATA. Your own numbers in this graph will be replaced.", "Use sample data"))) return;
      const s = sampleChart(c.kind); Object.assign(c, s); m.close(); chartBuilder(app, obj, c); if (obj) { obj.chart = clone(c); app.commit("Sample data"); app.render(); } return;
    }
    if (a === "clearsample") { c.sample = false; c.title = ""; c.rows = c.rows.map(r => ({ label: "", values: c.series.map(() => "") })); m.close(); chartBuilder(app, obj, c); return; }
    if (a === "cancel") m.close();
    if (a === "print" && obj) { obj.chart = clone(c); m.close(); await ex.printPages(await ex.buildPrint(app.board, "items", { ids: [obj.id] })); }
    if (a === "ok") {
      if (obj) { obj.chart = clone(c); app.select([obj.id]); app.commit("Graph"); }
      else {
        const o = makeChart(clone(c), c.kind === "table" ? { w: 10, h: 6 } : { w: 10, h: 7.5 });
        const [cx, cy] = app.editor.viewCenter(); o.x = cx - o.w / 2; o.y = cy - o.h / 2;
        app.add(o, { label: "Graph" });
      }
      app.emit("chart-added"); app.render(); app.refreshDrawer(); m.close();
    }
  });
}

/* ---------- Check My Board ---------- */
export function inspectorPanel(app) {
  if (app.editor.editing) app.editor.commitEdit();
  app.render();
  requestAnimationFrame(() => {
    const r = inspect(app.board);
    const groups = ["required", "recommended", "optional"].map(l => ({ l, items: r.issues.filter(i => i.level === l) }));
    const allGood = !r.issues.length;
    const m = modal({ title: "Check My Board", cls: "bs-inspect",
      body: `<div class="bs-score${allGood ? " perfect" : ""}"><div class="bs-ring" style="--p:${r.score}"><span>${r.score}%</span></div>
        <div><strong>${allGood ? "Your design passes every check!" : r.issues.some(i => i.level === "required") ? "A few things to fix" : "Looking good!"}</strong>
        <p>${r.passed} of ${r.total} design checks pass.</p><p class="bs-d-note small">This percent only counts design checks. It is not a grade, and it can't check whether your science is correct.</p></div></div>
        ${allGood ? `<div class="bs-celebrate" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>` : ""}
        ${groups.map(g => g.items.length ? `<section class="bs-issues ${g.l}"><h3>${LEVELS[g.l].label} <span>${g.items.length}</span></h3><p class="bs-d-note small">${LEVELS[g.l].note}</p><ul>${g.items.map((it, i) => `<li><button type="button" class="bs-issue" data-l="${g.l}" data-i="${i}">${esc(it.msg)}${it.ids.length || it.fix ? `<span>${it.fix ? "Fix" : "Show me"}</span>` : ""}</button></li>`).join("")}</ul></section>` : "").join("")}
        <details class="bs-rules"><summary>How this check works</summary><ul>${RULES.map(([l, t]) => `<li><span class="bs-lvl-tag ${l}">${LEVELS[l].label.split(" ")[0]}</span> ${esc(t)}</li>`).join("")}</ul><p class="bs-d-note small">Required checks count 3 points, recommended 2, optional 1. Your teacher's rules and handouts always come first.</p></details>` });
    m.el.addEventListener("click", e => {
      const b = e.target.closest(".bs-issue"); if (!b) return;
      const it = groups.find(g => g.l === b.dataset.l).items[+b.dataset.i];
      if (it.fix === "restore") { m.close(); app.restoreSections(); return; }
      const ids = it.ids.filter(id => app.byId(id));
      if (!ids.length) return;
      m.close();
      app.select(ids);
      app.editor.focusObject(app.byId(ids[0]));
      app.live("Showing: " + it.msg);
    });
    app.emit("inspected", r);
  });
}

/* ---------- Design inspiration ---------- */
const STYLE_SETS = {
  professional: { name: "Make it professional", tpls: ["modern-research", "academic", "classic", "minimalist"], pals: [["#1d3f6e", "#1d8f8a", "#b8892c"], ["#163d24", "#2e7d4a", "#b6862c"], ["#2b2f4a", "#5b6c8f", "#c99a12"]] },
  colorful: { name: "Make it colorful", tpls: ["bold-colorful", "ocean-explorer", "classic", "nature-botany"], pals: [["#e94f37", "#2f6fc4", "#2e9e4a"], ["#7b4fb0", "#ec8a2e", "#1d8f8a"], ["#d6336c", "#f5a623", "#2f6fc4"]] },
  scientific: { name: "Make it scientific", tpls: ["lab-notebook", "chemistry-lab", "engineering-blueprint", "modern-research"], pals: [["#1d8f8a", "#2f6fc4", "#7b4fb0"], ["#2f6fc4", "#c6362c", "#2e7d4a"], ["#163a6b", "#2f6fc4", "#e0a400"]] },
  minimalist: { name: "Make it minimalist", tpls: ["minimalist", "modern-research", "blank-canvas"], pals: [["#1b1f1c", "#56625a", "#2e7d4a"], ["#22303c", "#5c6a75", "#2f6fc4"], ["#2b2b2b", "#6b6b6b", "#c6362c"]] },
  creative: { name: "Make it creative", tpls: ["nature-botany", "outer-space", "wildlife", "bold-colorful", "earth-geology"], pals: [["#6c4bd1", "#1d8f8a", "#e0a400"], ["#4f6b2d", "#8a5a2b", "#2e7d4a"], ["#e94f37", "#7b4fb0", "#1d8f8a"]] }
};
function makeIdeas(app, style) {
  const keys = style === "surprise" ? Object.keys(STYLE_SETS) : [style];
  const out = [], used = new Set();
  for (let i = 0; i < 3; i++) {
    const set = STYLE_SETS[keys[Math.floor(Math.random() * keys.length)]];
    let tpl; let tries = 0;
    do { tpl = set.tpls[Math.floor(Math.random() * set.tpls.length)]; tries++; } while (used.has(tpl) && tries < 8);
    used.add(tpl);
    const pal = i === 0 && app.config && style !== "minimalist" ? null : set.pals[Math.floor(Math.random() * set.pals.length)];
    const b = clone(app.board); b.photos = app.board.photos;
    const palette = pal ? { primary: pal[0], secondary: pal[1], accent: pal[2] } : (app.config ? app.config.palette : null);
    applyTemplate(b, tpl, { palette, art: (app.config && app.config.art || []).filter(a => BY_ID.has(a)) });
    if (style === "creative" || style === "surprise" || style === "colorful") {
      const stickers = DECOR.filter(d => d.cat === "stickers");
      if (stickers.length) [[0.15, 35.0], [46.4, 35.0]].forEach(([x, y]) => { const s = stickers[Math.floor(Math.random() * stickers.length)]; b.objects.push({ id: uid("a"), type: "asset", role: "template", assetId: s.id, x, y: y - 1.2, w: 1.4, h: 1.4, rot: Math.random() * 20 - 10, opacity: 1, locked: false, hidden: false, colors: null }); });
    }
    out.push({ board: b, tpl });
  }
  return out;
}
export function inspiration(app) {
  const m = modal({ title: "Design inspiration", wide: true, cls: "bs-inspire",
    body: `<p class="bs-d-note">Pick a style to see three ideas. Your words, photos, and data stay exactly the same. Everything can be undone.</p>
      <div class="bs-chips big" role="group" aria-label="Style">${Object.entries(STYLE_SETS).map(([k, v]) => `<button type="button" class="bs-chip" data-style="${k}">${v.name}</button>`).join("")}<button type="button" class="bs-chip surprise" data-style="surprise">${icon("sparkle")} Surprise me</button></div>
      <div class="bs-ideas" id="bs-ideas"><p class="bs-d-note">Choose a style above.</p></div>
      <div class="bs-ideaprev" id="bs-ideaprev" hidden><canvas width="960" height="720" aria-label="Larger preview"></canvas><div class="bs-btnrow"><button type="button" class="bs-btn ghost" data-back="1">Back to ideas</button><button type="button" class="bs-btn primary" data-apply="1">${icon("check")} Use this design</button></div></div>` });
  let ideas = [], chosen = null;
  const host = $("#bs-ideas", m.el), prev = $("#bs-ideaprev", m.el);
  m.el.addEventListener("click", e => {
    const s = e.target.closest("[data-style]");
    if (s) {
      $$("[data-style]", m.el).forEach(x => x.setAttribute("aria-pressed", String(x === s)));
      ideas = makeIdeas(app, s.dataset.style); prev.hidden = true; host.hidden = false;
      host.innerHTML = ideas.map((it, i) => `<button type="button" class="bs-idea" data-idea="${i}"><canvas width="360" height="270" aria-hidden="true"></canvas><strong>${esc(TEMPLATE_BY_ID[it.tpl].name)}</strong><small>Preview</small></button>`).join("");
      $$("[data-idea] canvas", m.el).forEach((c, i) => setTimeout(() => { c.getContext("2d").drawImage(boardCanvas(ideas[i].board, 7.5), 0, 0, 360, 270); }, i * 40));
      return;
    }
    const idea = e.target.closest("[data-idea]");
    if (idea) { chosen = ideas[+idea.dataset.idea]; host.hidden = true; prev.hidden = false; prev.querySelector("canvas").getContext("2d").drawImage(boardCanvas(chosen.board, 20), 0, 0, 960, 720); prev.querySelector("[data-apply]").focus(); return; }
    if (e.target.closest("[data-back]")) { prev.hidden = true; host.hidden = false; return; }
    if (e.target.closest("[data-apply]") && chosen) {
      const nb = chosen.board;
      Object.assign(app.board, { objects: nb.objects, background: nb.background, templateId: nb.templateId, palette: nb.palette });
      app.commit("Inspiration"); app.render(); app.refreshDrawer(); app.refreshProps();
      m.close(); app.toast("New design applied. Press Ctrl+Z to go back.", "ok"); app.emit("template-applied");
    }
  });
}

/* ---------- Help ---------- */
export function shortcutsDialog() {
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";
  const rows = [[`${mod} + Z`, "Undo"], [`${mod} + Shift + Z`, "Redo"], [`${mod} + C / V`, "Copy / paste"], [`${mod} + D`, "Duplicate"], [`${mod} + G`, "Group (Shift to ungroup)"], [`${mod} + A`, "Select everything"], [`${mod} + S`, "Save a restore point"],
    ["Delete or Backspace", "Delete selected"], ["Arrow keys", "Move ⅒ inch (Shift = 1 inch)"], ["Enter", "Type in the selected text or section"], ["Tab (on the board)", "Select the next item"], ["Escape", "Deselect / close"],
    ["Shift + drag", "Keep straight lines / free resize"], ["Alt + drag", "Turn off snapping"], ["Space + drag", "Move around the board"], [`${mod} + scroll or pinch`, "Zoom"], [`${mod} + 0`, "Fit board on screen"], ["F1", "Take the tour"]];
  modal({ title: "Keyboard shortcuts", body: `<table class="bs-table keys"><tbody>${rows.map(r => `<tr><td><kbd>${esc(r[0])}</kbd></td><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table><p class="bs-d-note small">Shortcuts don't run while you're typing in a box.</p>` });
}
export function savingDialog() {
  modal({ title: "How saving works", body: `<ul class="bs-tiplist"><li><strong>Automatic:</strong> your board saves itself a second after each change.</li><li><strong>This device only:</strong> boards are kept in this browser on this computer. No account, and nothing is uploaded.</li><li><strong>Save button:</strong> makes a restore point you can go back to (File → Go back to an earlier save).</li><li><strong>Moving to another device:</strong> use File → Download editable board file, then open it there.</li><li><strong>Careful:</strong> clearing your browser's history or site data, or using a private window, can erase boards. Download a backup file to be safe.</li><li>School Chromebooks may clear saved data when you sign out. Download your board file before you leave.</li></ul>` });
}
export function offerTour(app) {
  const m = modal({ title: "Want a quick tour?", cls: "small", body: `<p>It takes about a minute and shows you how to pick a template, change colors, add photos and graphs, check your board, and save.</p>`,
    foot: `<button type="button" class="bs-btn ghost" data-t="0">No thanks</button><button type="button" class="bs-btn primary" data-t="1">${icon("sparkle")} Show me</button>` });
  m.el.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (!b) return; try { localStorage.setItem("board-studio-tour", "done"); } catch (err) {} m.close(); if (b.dataset.t === "1") setTimeout(() => startTour(app), 200); });
}
export { modal };
