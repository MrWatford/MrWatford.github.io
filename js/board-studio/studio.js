/* =========================================================
   Science Fair Board Studio — main app
   One reusable app for the Project Center collection (and custom projects).
   Loaded only on science/board-studio.html.
   Modules: model, render, editor, templates, assets, charts,
   storage, inspector, export, showcase, dialogs, tutorial.
   ========================================================= */
import { BOARD, PANELS, SECTIONS, SECTION_BY_KEY, SECTION_HELP, SECTION_HINTS, RESEARCH_SWAPS, FONTS, DATA_VERSION,
  uid, clone, makeSection, makeText, makeAsset, makePhoto, makeChart, blankChart, cleanText, validateBoard, objName } from "./model.js?v=3";
import { boardCanvas, aabb, setPhotoReadyHandler } from "./render.js?v=3";
import { loadAssets, ART, DECOR, BY_ID, ART_CATEGORIES, DECOR_CATEGORIES, DIAGRAM_IDS, assetRatio, assetThumbURL, searchAssets, setAssetReadyHandler } from "./assets.js?v=3";
import { TEMPLATES, TEMPLATE_BY_ID, applyTemplate, recommendTemplates } from "./templates.js?v=3";
import { MATERIALS, MATERIAL_BY_ID, PAPERS } from "./materials.js?v=3";
import { createEditor } from "./editor.js?v=3";
import * as store from "./storage.js?v=3";
import { icon } from "./icons.js?v=3";
import { CHART_KINDS } from "./charts.js?v=3";
import * as dialogs from "./dialogs.js?v=3";
import { startTour, tourNotify } from "./tutorial.js?v=3";
import { openShowcase } from "./showcase.js?v=3";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduceMotion = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

const PROJECTS_LIST = (typeof PROJECTS !== "undefined" ? PROJECTS : []);
let CONFIGS = {};

/* ================= app state ================= */
const app = {
  board: null, project: null, config: null, selection: new Set(), ready: false,
  history: [], hIndex: -1, clipboard: null, dirty: false, lastSaved: 0, hints: {},
  tab: "templates", from: "", projectsList: PROJECTS_LIST
};
window.__boardStudio = app;     // handy for testing in the browser console

app.selected = () => app.board ? app.board.objects.filter(o => app.selection.has(o.id)) : [];
app.byId = (id) => app.board.objects.find(o => o.id === id);
app.emit = (evt, data) => { tourNotify(evt, data); };
app.isRequired = (o) => o && o.type === "section" && o.key !== "custom";
app.canTransform = (o) => !(app.board.mode === "guided" && app.isRequired(o));
app.keepsRatio = (o) => o.type === "photo" || (o.type === "asset" && BY_ID.get(o.assetId) && BY_ID.get(o.assetId).kind === "art");

app.select = (ids, quiet) => {
  app.selection = new Set(ids.filter(id => app.byId(id)));
  if (!quiet) { renderProps(); app.render(); }
  else app.render();
  const s = app.selected();
  if (s.length === 1) live(objName(s[0]) + " selected" + (s[0].locked ? ", locked" : ""));
  if (s.length === 1 && s[0].type === "section") app.emit("section-selected");
};

/* ---------- history (undo / redo) ---------- */
const snap = () => JSON.stringify({ objects: app.board.objects, background: app.board.background, templateId: app.board.templateId, palette: app.board.palette, mode: app.board.mode, name: app.board.name, research: app.board.research, checklist: app.board.checklist }, (k, v) => k.startsWith("_") ? undefined : v);
function resetHistory() { app.history = [snap()]; app.hIndex = 0; updateUndo(); }
app.commit = (label) => {
  clearTimeout(app._soon);
  const s = snap();
  if (app.history[app.hIndex] === s) return;
  app.history = app.history.slice(0, app.hIndex + 1); app.history.push(s);
  if (app.history.length > 120) app.history.shift();
  app.hIndex = app.history.length - 1;
  updateUndo(); markDirty();
};
app.commitSoon = (label) => { clearTimeout(app._soon); app._soon = setTimeout(() => app.commit(label), 450); };
function restore(s) {
  const d = JSON.parse(s);
  Object.assign(app.board, d);
  app.selection = new Set([...app.selection].filter(id => app.byId(id)));
  renderProps(); refreshDrawer(); app.render(); updateUndo(); markDirty(); updateModeUI();
}
app.undo = () => { if (app.editor.editing) app.editor.commitEdit(); clearTimeout(app._soon); if (app.history[app.hIndex] !== snap()) app.commit(); if (app.hIndex > 0) { app.hIndex--; restore(app.history[app.hIndex]); live("Undone"); } };
app.redo = () => { if (app.hIndex < app.history.length - 1) { app.hIndex++; restore(app.history[app.hIndex]); live("Redone"); } };
function updateUndo() { $("#bs-undo").disabled = app.hIndex <= 0; $("#bs-redo").disabled = app.hIndex >= app.history.length - 1; }

/* ---------- saving ---------- */
function markDirty() { app.dirty = true; setStatus("pending"); clearTimeout(app._save); app._save = setTimeout(() => app.saveNow(false), 1200); }
function setStatus(kind, msg) {
  const el = $("#bs-status");
  el.dataset.state = kind;
  el.textContent = msg || { pending: "Saving soon…", saving: "Saving…", saved: "Saved on this device", error: "Not saved", idle: "" }[kind] || "";
}
function thumb() { try { const c = boardCanvas(app.board, 5); return c.toDataURL("image/jpeg", 0.7); } catch (e) { return ""; } }
app.saveNow = async (manual) => {
  clearTimeout(app._save);
  if (!app.board) return;
  if (app.editor && app.editor.editing) app.editor.commitEdit();
  setStatus("saving");
  try {
    app.board._projectTitle = app.project ? app.project.title : (app.board.customTitle || "");
    await store.saveBoard(app.board, thumb());
    if (manual) { await store.saveVersion(app.board, "Saved"); toast("Saved! You can find this board under My Boards.", "ok"); app.emit("saved"); }
    app.dirty = false; app.lastSaved = Date.now(); setStatus("saved");
  } catch (e) {
    setStatus("error", "Not saved");
    toast((e && e.message) || "Couldn't save on this device.", "error", { action: "Export a backup", run: () => dialogs.exportDialog(app) });
  }
};
window.addEventListener("beforeunload", (e) => { if (app.dirty) { app.saveNow(false); e.preventDefault(); e.returnValue = ""; } });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && app.dirty) app.saveNow(false); });

/* ---------- messages ---------- */
function live(msg) { const l = $("#bs-live"); l.textContent = ""; setTimeout(() => { l.textContent = msg; }, 20); }
function toast(msg, kind = "info", act) {
  const t = document.createElement("div");
  t.className = "bs-toast " + kind; t.setAttribute("role", kind === "error" ? "alert" : "status");
  t.innerHTML = `<span>${esc(msg)}</span>` + (act ? `<button type="button">${esc(act.action)}</button>` : "") + `<button type="button" class="x" aria-label="Dismiss">${icon("close")}</button>`;
  if (act) t.querySelector("button").addEventListener("click", () => { act.run(); t.remove(); });
  t.querySelector(".x").addEventListener("click", () => t.remove());
  $("#bs-toasts").appendChild(t);
  setTimeout(() => t.classList.add("out"), kind === "error" ? 9000 : 3800);
  setTimeout(() => t.remove(), kind === "error" ? 9400 : 4200);
}
app.toast = toast; app.live = live; app.esc = esc;

/* ================= board creation ================= */
export async function loadConfigs() {
  try { CONFIGS = (await import("./project-configs.js?v=4")).PROJECT_CONFIGS || {}; } catch (e) { CONFIGS = {}; }
  return CONFIGS;
}
export function projectConfig(project) {
  if (!project) return null;
  return CONFIGS[project.id] || null;
}
function hintsFor(project, config, research) {
  const h = Object.assign({}, SECTION_HINTS);
  if (project) {
    h.question = "What are you trying to find out? Why? (Your project asks about " + project.title.toLowerCase() + ".)";
    if (config && config.vocab) h.background = "Explain the science in 1–2 short paragraphs. Key words to define: " + config.vocab.slice(0, 4).join(", ") + ".";
  }
  if (research) { h.hypothesis = "List the questions your research answers."; h.variables = "Add labeled diagrams that show how it works."; h.data = "Key facts, and how your model works."; }
  return h;
}
app.filledSections = () => {
  const set = new Set();
  const secs = app.board.objects.filter(o => o.type === "section");
  for (const o of app.board.objects) {
    if (o.type === "section" || o.role === "template" || o.hidden) continue;
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    for (const s of secs) if (cx > s.x && cx < s.x + s.w && cy > s.y && cy < s.y + s.h) set.add(s.id);
  }
  return set;
};

export function newBoard(project, opts = {}) {
  const config = projectConfig(project);
  const board = {
    app: "board-studio", v: DATA_VERSION, id: uid("b"),
    name: opts.name || (project ? project.title + " board" : (opts.customTitle ? opts.customTitle + " board" : "My Science Fair Board")),
    projectId: project ? project.id : "", customTitle: opts.customTitle || "", mode: "guided", templateId: "classic",
    research: !!opts.research, background: { material: "white", color: "#ffffff", color2: "#2e7d4a" },
    objects: [], photos: {}, checklist: null, created: Date.now(), updated: Date.now()
  };
  SECTIONS.forEach(s => board.objects.push(makeSection(s.key, s.key === "title" ? { heading: project ? project.title : (opts.customTitle || "") } : {})));
  if (board.research) board.objects.forEach(o => { if (o.type === "section" && RESEARCH_SWAPS[o.key]) o.heading = RESEARCH_SWAPS[o.key]; });
  // starter data table (the project's real column names, empty values — never made-up numbers)
  const tbl = blankChart("table", project); tbl.title = project && project.tables && project.tables[0] ? project.tables[0].title : "Data table";
  board.objects.push(makeChart(tbl, { x: 37.0, y: 2.25, w: 10.0, h: 7.0 }));
  if (!board.research) {
    const kind = (config && config.graphs && config.graphs[0] && config.graphs[0].kind) || "bar";
    const g = blankChart(kind === "table" ? "bar" : kind, project); g.title = "";
    // graph the result (last) column only; students can add more columns in the graph builder
    if (config && config.graphSetup) { Object.assign(g, clone(config.graphSetup)); }
    else if (g.series.length > 1) { const last = g.series.length - 1; g.series = [g.series[last]]; g.rows.forEach(r => { r.values = [r.values[last]]; }); g.legend = false; }
    board.objects.push(makeChart(g, { x: 37.0, y: 11.45, w: 10.0, h: 7.6 }));
  }
  const photos = (config && config.photos) || ["your setup", "a measurement in progress"];
  board.objects.push(makePhoto(null, { x: 13.2, y: 24.7, w: 7.2, h: 9.6, frame: "polaroid", hint: photos[0] }));
  board.objects.push(makePhoto(null, { x: 21.0, y: 24.7, w: 7.2, h: 9.6, frame: "polaroid", hint: photos[1] || photos[0] }));
  const artId = config && config.art && config.art.find(id => BY_ID.has(id) && DIAGRAM_IDS.includes(id)) || (config && config.art && config.art.find(id => BY_ID.has(id)));
  if (artId) { const a = BY_ID.get(artId), r = assetRatio(a); let w = 6.2, h = 6.2; if (r > 1) h = w / r; else w = h * r; board.objects.push(makeAsset(artId, { x: 28.9 + (6.2 - w) / 2, y: 25.6 + (7.6 - h) / 2, w, h })); }
  const tpl = recommendTemplates(project, config)[0] || "classic";
  applyTemplate(board, tpl, { palette: config && config.template === tpl ? config.palette : null, art: (config && config.art || []).filter(id => BY_ID.has(id) && id !== artId) });
  return board;
}

/* ================= opening a board ================= */
async function openBoard(board, project) {
  app.board = board;
  app.project = project || PROJECTS_LIST.find(p => p.id === board.projectId) || null;
  app.config = projectConfig(app.project);
  app.hints = hintsFor(app.project, app.config, board.research);
  app.selection = new Set();
  $("#bs-board-name").value = board.name;
  $("#bs-project-label").textContent = app.project ? app.project.title + " · " + app.project.difficulty + " · " + app.project.category : (board.customTitle ? "Custom project: " + board.customTitle : "Custom project");
  document.title = (app.project ? app.project.title : "My board") + " | Science Fair Board Studio | Mr. Watford";
  const ret = $("#bs-return");
  if (app.project) { ret.href = "project-center.html#project-" + encodeURIComponent(app.project.id); ret.querySelector("span").textContent = "Return to Project"; }
  else { ret.href = "project-center.html#board"; ret.querySelector("span").textContent = "Display Your Project"; }
  if (app.from === "board") ret.href = "project-center.html#board";
  const url = new URL(location.href); url.searchParams.set("board", board.id); if (board.projectId) url.searchParams.set("project", board.projectId); else url.searchParams.delete("project");
  history.replaceState(null, "", url);
  resetHistory(); updateModeUI(); refreshDrawer(); renderProps();
  app.editor.fit();
  app.render();
  setStatus("saved");
}
app.openBoard = openBoard;

app.startNew = async (project, opts = {}) => {
  if (app.board && app.dirty) await app.saveNow(false);
  const b = newBoard(project, opts);
  await openBoard(b, project);
  await app.saveNow(false);
  intro();
};
app.openSaved = async (id) => {
  if (app.board && app.dirty) await app.saveNow(false);
  const raw = await store.loadBoard(id);
  if (!raw) { toast("That board couldn't be found on this device.", "error"); return false; }
  try { await openBoard(validateBoard(raw)); return true; }
  catch (e) { toast("That saved board is damaged and couldn't be opened. (" + e.message + ")", "error"); return false; }
};

function intro() {
  if (reduceMotion()) return;
  const st = $("#bs-stage");
  st.classList.remove("bs-intro"); void st.offsetWidth; st.classList.add("bs-intro");
}

/* ================= object operations ================= */
app.add = (o, { select = true, label = "Add" } = {}) => {
  app.board.objects.push(o);
  if (select) app.select([o.id]);
  app.commit(label); app.render(); app.emit("object-added", o);
  return o;
};
function placeAt(o, cx, cy) { o.x = cx - o.w / 2; o.y = cy - o.h / 2; return o; }
app.addAsset = (id, at) => {
  const a = BY_ID.get(id); if (!a) return;
  const r = assetRatio(a), base = a.kind === "art" ? 5 : (a.cat === "borders" || a.cat === "corners" ? 9 : a.cat === "stickers" ? 2.6 : 4);
  let w = base, h = base;
  if (r >= 1) h = w / r; else w = h * r;
  if (a.cat === "dividers" || a.cat === "tape") { w = Math.min(10, base * r); h = w / r; }
  const o = makeAsset(id, { w, h });
  const [cx, cy] = at || app.editor.viewCenter();
  placeAt(o, cx, cy);
  app.add(o, { label: "Add " + a.name });
  live(a.name + " added to the board");
};
app.addText = (preset, at) => {
  const o = makeText(preset.text, preset.props);
  const [cx, cy] = at || app.editor.viewCenter();
  placeAt(o, cx, cy); app.add(o, { label: "Add text" });
  setTimeout(() => app.editor.startEdit(o), 30);
};
app.dropItem = (d, px, py) => {
  if (d.kind === "asset") app.addAsset(d.id, [px, py]);
  else if (d.kind === "text") app.addText(TEXT_PRESETS[d.i], [px, py]);
  else if (d.kind === "photo") app.addPhotoObject(d.id, [px, py]);
};
app.removeSelected = async () => {
  const sel = app.selected();
  if (!sel.length) return;
  const req = sel.filter(app.isRequired);
  if (req.length && app.board.mode === "guided") {
    toast("Required sections can't be deleted in Guided mode. Switch to Creative mode if you really want to rearrange them.", "info");
    if (req.length === sel.length) return;
  } else if (req.length) {
    const ok = await dialogs.confirm(app, "Delete a required section?", `“${objName(req[0])}”${req.length > 1 ? ` and ${req.length - 1} more` : ""} ${req.length > 1 ? "are" : "is"} required on every board. Your board will be missing it until you use “Restore Required Sections.” You can also undo.`, "Delete it");
    if (!ok) return;
  }
  const kill = new Set(sel.filter(o => !(app.board.mode === "guided" && app.isRequired(o))).map(o => o.id));
  app.board.objects = app.board.objects.filter(o => !kill.has(o.id));
  app.selection = new Set(); app.commit("Delete"); renderProps(); app.render(); refreshDrawer();
  live(kill.size + " item" + (kill.size > 1 ? "s" : "") + " deleted. Press Ctrl+Z to undo.");
};
app.copy = () => { app.clipboard = clone(app.selected().filter(o => !app.isRequired(o))); if (!app.clipboard.length) toast("Required sections can't be copied. Copy decorations, text, photos, and graphs instead."); else live("Copied"); };
app.paste = () => {
  if (!app.clipboard || !app.clipboard.length) return;
  const gmap = {};
  const items = clone(app.clipboard).map(o => { o.id = uid(); o.x += 0.5; o.y += 0.5; if (o.role === "template") o.role = "user"; if (o.groupId) o.groupId = gmap[o.groupId] = gmap[o.groupId] || uid("g"); return o; });
  app.board.objects.push(...items);
  app.clipboard = clone(items);
  app.select(items.map(o => o.id)); app.commit("Paste"); live("Pasted");
};
app.duplicate = () => {
  const sel = app.selected().filter(o => !app.isRequired(o));
  if (!sel.length) { toast("Required sections can't be duplicated."); return; }
  app.clipboard = clone(sel); app.paste();
};
app.group = () => { const s = app.selected(); if (s.length < 2) return; const g = uid("g"); s.forEach(o => { o.groupId = g; }); app.commit("Group"); renderProps(); toast("Grouped " + s.length + " items. They move together now."); };
app.ungroup = () => { const s = app.selected(); s.forEach(o => { delete o.groupId; }); app.commit("Ungroup"); renderProps(); live("Ungrouped"); };
app.order = (how) => {
  const objs = app.board.objects, sel = app.selected();
  if (!sel.length) return;
  const ids = new Set(sel.map(o => o.id));
  const rest = objs.filter(o => !ids.has(o.id));
  let at;
  if (how === "front") at = rest.length;
  else if (how === "back") at = 0;
  else {
    const first = objs.findIndex(o => ids.has(o.id)), last = objs.length - 1 - [...objs].reverse().findIndex(o => ids.has(o.id));
    at = how === "forward" ? Math.min(rest.length, objs.slice(0, last + 1).filter(o => !ids.has(o.id)).length + 1) : Math.max(0, objs.slice(0, first).filter(o => !ids.has(o.id)).length - 1);
  }
  rest.splice(at, 0, ...sel);
  app.board.objects = rest; app.commit("Arrange"); app.render(); renderProps();
};
app.align = (how) => {
  const sel = app.selected().filter(o => app.canTransform(o) && !o.locked);
  if (!sel.length) return;
  let box;
  if (sel.length === 1) { const o = sel[0], cx = o.x + o.w / 2, p = PANELS.find(pp => cx >= pp.x && cx < pp.x + pp.w) || PANELS[1]; box = { x: p.x + 0.5, y: 0.5, x2: p.x + p.w - 0.5, y2: BOARD.h - 0.5 }; }
  else { const bs = sel.map(aabb); box = { x: Math.min(...bs.map(b => b.x)), y: Math.min(...bs.map(b => b.y)), x2: Math.max(...bs.map(b => b.x2)), y2: Math.max(...bs.map(b => b.y2)) }; }
  sel.forEach(o => {
    const b = aabb(o);
    if (how === "left") o.x += box.x - b.x; if (how === "right") o.x += box.x2 - b.x2; if (how === "center") o.x += (box.x + box.x2) / 2 - (b.x + b.x2) / 2;
    if (how === "top") o.y += box.y - b.y; if (how === "bottom") o.y += box.y2 - b.y2; if (how === "middle") o.y += (box.y + box.y2) / 2 - (b.y + b.y2) / 2;
  });
  if (how === "distH" || how === "distV") {
    const h = how === "distH"; const sorted = sel.slice().sort((a, b) => h ? aabb(a).x - aabb(b).x : aabb(a).y - aabb(b).y);
    if (sorted.length > 2) {
      const sizes = sorted.map(o => { const b = aabb(o); return h ? b.x2 - b.x : b.y2 - b.y; });
      const total = (h ? box.x2 - box.x : box.y2 - box.y) - sizes.reduce((a, b) => a + b, 0), gap = total / (sorted.length - 1);
      let pos = h ? box.x : box.y;
      sorted.forEach((o, i) => { const b = aabb(o); if (h) o.x += pos - b.x; else o.y += pos - b.y; pos += sizes[i] + gap; });
    }
  }
  app.commit("Align"); app.render(); renderProps();
};
app.cycleSelection = (dir) => {
  const objs = app.board.objects.filter(o => !o.hidden); if (!objs.length) return;
  const cur = app.selected()[0]; let i = cur ? objs.indexOf(cur) : -1;
  i = (i + dir + objs.length) % objs.length; app.select([objs[i].id]);
};
app.explainFixed = (o) => { if (o && app.isRequired(o)) toast("In Guided mode the required sections stay in the official layout. You can still type in them and change their colors. Switch to Creative mode to move or resize them.", "info"); else if (o && o.locked) toast("This item is locked. Unlock it in the panel on the right to move it."); };
app.restoreSections = () => {
  const have = new Set(app.board.objects.filter(o => o.type === "section").map(o => o.key));
  const missing = SECTIONS.filter(s => !have.has(s.key));
  if (!missing.length) { toast("All 13 required sections are already on your board."); return; }
  const tmp = { objects: missing.map(s => makeSection(s.key)), background: {} };
  applyTemplate(tmp, app.board.templateId, { palette: app.board.palette });
  const lastSection = app.board.objects.reduce((m, o, i) => o.type === "section" ? i : m, -1);
  app.board.objects.splice(lastSection + 1, 0, ...tmp.objects.filter(o => o.type === "section"));
  if (app.board.research) tmp.objects.forEach(o => { if (RESEARCH_SWAPS[o.key]) o.heading = RESEARCH_SWAPS[o.key]; });
  app.commit("Restore sections"); app.render(); refreshDrawer();
  toast(`Restored ${missing.length} section${missing.length > 1 ? "s" : ""} in their standard places.`, "ok");
};
app.resetLayout = () => {
  app.board.objects.forEach(o => { if (o.type === "section" && SECTION_BY_KEY[o.key]) { const [x, y, w, h] = SECTION_BY_KEY[o.key].rect; Object.assign(o, { x, y, w, h, rot: 0 }); } });
  app.commit("Standard layout"); app.render(); toast("Sections moved back to the standard layout.", "ok");
};
app.setResearch = (on) => {
  app.board.research = on;
  app.board.objects.forEach(o => {
    if (o.type !== "section" || !RESEARCH_SWAPS[o.key]) return;
    if (on && o.heading === SECTION_BY_KEY[o.key].name) o.heading = RESEARCH_SWAPS[o.key];
    if (!on && o.heading === RESEARCH_SWAPS[o.key]) o.heading = SECTION_BY_KEY[o.key].name;
  });
  app.hints = hintsFor(app.project, app.config, on);
  app.commit("Project type"); app.render(); refreshDrawer();
};
app.applyTemplate = (id) => {
  const cfg = app.config, keepPal = $("#bs-use-project-colors") ? $("#bs-use-project-colors").checked : true;
  applyTemplate(app.board, id, { palette: keepPal && cfg ? cfg.palette : null, art: (cfg && cfg.art || []).filter(a => BY_ID.has(a)).filter(a => !app.board.objects.some(o => o.assetId === a && o.role !== "template")) });
  app.commit("Template"); app.render(); refreshDrawer(); renderProps();
  live(TEMPLATE_BY_ID[id].name + " template applied. Your words, photos, and data were kept.");
  app.emit("template-applied");
};
app.setMode = (m) => {
  if (m === "showcase") { app.showcase(); return; }
  if (app.board.mode === m) return;
  app.board.mode = m; app.commit("Mode"); updateModeUI(); renderProps(); app.render();
  toast(m === "guided" ? "Guided mode: the 13 required sections stay in the official layout." : "Creative mode: move, resize, and restyle anything. The checker still watches for required sections.", "info");
};
function updateModeUI() {
  $$(".bs-mode").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mode === app.board.mode)));
  document.body.dataset.mode = app.board.mode;
}
app.showcase = async () => {
  if (app.editor.editing) app.editor.commitEdit();
  $$(".bs-mode").forEach(b => b.setAttribute("aria-checked", String(b.dataset.mode === "showcase")));
  try { await openShowcase(app.board, { onClose: () => { updateModeUI(); $("#bs-stage").focus(); } }); app.emit("showcase"); }
  catch (e) { updateModeUI(); toast("The 3D preview couldn't open on this device.", "error"); }
};

/* ---------- photos ---------- */
const MAX_UPLOAD = 15 * 1024 * 1024, MAX_PHOTOS = 24;
async function readPhoto(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error(`“${file.name}” isn't a JPEG, PNG, or WebP photo.`);
  if (file.size > MAX_UPLOAD) throw new Error(`“${file.name}” is bigger than 15 MB. Try a smaller photo.`);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`“${file.name}” couldn't be opened as a photo.`)); i.src = url; });
    const max = 1600, s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(img.naturalWidth * s)); c.height = Math.max(1, Math.round(img.naturalHeight * s));
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
    // re-encoding drops hidden data (like location tags) from the original file
    return { data: c.toDataURL("image/jpeg", 0.84), w: c.width, h: c.height };
  } finally { URL.revokeObjectURL(url); }
}
app.uploadPhotos = async (files, target) => {
  const list = [...files];
  for (const f of list) {
    if (Object.keys(app.board.photos).length >= MAX_PHOTOS) { toast(`A board can hold up to ${MAX_PHOTOS} photos. Delete some to add more.`, "error"); break; }
    try {
      const p = await readPhoto(f);
      const id = uid("ph"); app.board.photos[id] = p.data;
      if (target && target.type === "photo") { target.photoId = id; target.crop = { x: 0, y: 0, w: 1, h: 1 }; app.select([target.id]); app.commit("Photo"); target = null; }
      else app.addPhotoObject(id, null, p.w / p.h);
      app.emit("photo-added");
    } catch (e) { toast(e.message, "error"); }
  }
  refreshDrawer(); app.render(); markDirty();
};
app.addPhotoObject = (photoId, at, ratio) => {
  if (!ratio) { const img = new Image(); img.src = app.board.photos[photoId]; ratio = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 4 / 3; }
  const w = ratio >= 1 ? 7 : 5.4, h = w / ratio + 1.4;
  const o = makePhoto(photoId, { w, h, frame: "white" });
  const [cx, cy] = at || app.editor.viewCenter(); placeAt(o, cx, cy);
  app.add(o, { label: "Add photo" });
};
app.pickPhotoFor = (o) => { app._photoTarget = o; $("#bs-file-photo").click(); };

/* ---------- charts ---------- */
app.openChart = (o) => dialogs.chartBuilder(app, o);
app.newChart = (kind) => {
  const c = blankChart(kind, app.project);
  if (kind !== "table") c.title = "";
  dialogs.chartBuilder(app, null, c);
};

/* ---------- context menu ---------- */
app.contextMenu = (x, y) => {
  const sel = app.selected(); if (!sel.length) return;
  const m = $("#bs-ctx");
  const one = sel.length === 1 ? sel[0] : null;
  const items = [
    ["copy", "Copy", "Ctrl+C", () => app.copy()], ["copy", "Duplicate", "Ctrl+D", () => app.duplicate()],
    ["top", "Bring to front", "", () => app.order("front")], ["bottom", "Send to back", "", () => app.order("back")],
    sel.length > 1 ? ["group", "Group", "Ctrl+G", () => app.group()] : (one && one.groupId ? ["group", "Ungroup", "Ctrl+Shift+G", () => app.ungroup()] : null),
    one ? [one.locked ? "unlock" : "lock", one.locked ? "Unlock" : "Lock", "", () => { one.locked = !one.locked; app.commit("Lock"); renderProps(); app.render(); }] : null,
    one && (one.type === "chart") ? ["chart", "Edit graph data", "", () => app.openChart(one)] : null,
    one && (one.type === "photo") ? ["photo", "Choose photo", "", () => app.pickPhotoFor(one)] : null,
    one && one.type === "section" ? ["help", "How to fill this section", "", () => { app.tab = "sections"; refreshDrawer(); setTimeout(() => { const d = $(`#bs-help-${one.key}`); if (d) { d.open = true; d.scrollIntoView({ block: "nearest" }); } }, 30); }] : null,
    ["trash", "Delete", "Del", () => app.removeSelected()]
  ].filter(Boolean);
  m.innerHTML = items.map((it, i) => `<button type="button" role="menuitem" data-i="${i}">${icon(it[0])}<span>${it[1]}</span><kbd>${it[2]}</kbd></button>`).join("");
  m.hidden = false;
  const r = m.getBoundingClientRect();
  m.style.left = Math.min(x, innerWidth - r.width - 8) + "px"; m.style.top = Math.min(y, innerHeight - r.height - 8) + "px";
  m.querySelector("button").focus();
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; m.hidden = true; items[+b.dataset.i][3](); };
  m.onkeydown = (e) => { if (e.key === "Escape") { m.hidden = true; $("#bs-stage").focus(); } if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const bs = $$("button", m); const i = bs.indexOf(document.activeElement); bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length].focus(); } };
};
document.addEventListener("pointerdown", (e) => { const m = $("#bs-ctx"); if (m && !m.hidden && !m.contains(e.target)) m.hidden = true; });

/* ================= left drawers ================= */
const TABS = [
  ["templates", "Templates", "templates"], ["background", "Board", "background"], ["sections", "Sections", "sections"],
  ["text", "Text", "text"], ["photos", "Photos", "photo"], ["art", "Science art", "art"], ["shapes", "Shapes", "shapes"],
  ["stickers", "Stickers", "sticker"], ["borders", "Borders", "border"], ["graphs", "Graphs", "chart"],
  ["diagrams", "Diagrams", "diagram"], ["craft", "Craft table", "craft"]
];
const TEXT_PRESETS = [
  { name: "Big title", text: "Big Title", props: { w: 18, h: 4, font: "Fredoka", size: 96, bold: true, color: "#163d24" } },
  { name: "Heading", text: "Heading", props: { w: 10, h: 2, font: "Fredoka", size: 44, bold: true, color: "#163d24" } },
  { name: "Subheading", text: "Subheading", props: { w: 10, h: 1.6, font: "Montserrat", size: 32, bold: true, color: "#2e7d4a" } },
  { name: "Paragraph", text: "Type your text here in your own words.", props: { w: 10, h: 4, font: "Nunito Sans", size: 22, bold: false, align: "left", color: "#222a24" } },
  { name: "Label", text: "Label", props: { w: 4.5, h: 1.2, font: "Nunito Sans", size: 22, bold: true, color: "#ffffff", bg: "#2e7d4a", radius: 0.5 } },
  { name: "Caption", text: "Caption", props: { w: 7, h: 1.1, font: "Patrick Hand", size: 22, bold: false, color: "#2a2f2b" } },
  { name: "Cut-out letters", text: "WOW!", props: { w: 10, h: 2.8, font: "Fredoka", size: 64, bold: true, cutout: true, color: "#ffffff", cutoutColors: ["#e94f37", "#2f6fc4", "#2e9e4a", "#f5c431", "#7b4fb0"] } },
  { name: "Outlined", text: "Outlined", props: { w: 12, h: 2.6, font: "Bebas Neue", size: 80, bold: false, color: "#f5c431", outline: "#163d24", outlineW: 0.06 } },
  { name: "Shadow title", text: "Shadow", props: { w: 12, h: 2.6, font: "Baloo 2", size: 72, bold: true, color: "#2f6fc4", shadow: true } },
  { name: "Marker note", text: "Did you know?", props: { w: 7, h: 2.2, font: "Permanent Marker", size: 34, bold: false, color: "#c6362c", rot: -4 } },
  { name: "Sticky note", text: "Remember to label units!", props: { w: 5, h: 4, font: "Kalam", size: 26, bold: false, color: "#3b3415", bg: "#fff176", radius: 0.08, shadow: true, rot: 3, align: "left", padding: 0.35 } },
  { name: "Notebook", text: "Observation:", props: { w: 8, h: 3, font: "Caveat", size: 40, bold: true, color: "#1f2a44", align: "left" } }
];
app.TEXT_PRESETS = TEXT_PRESETS;

function tile(a, extra = "") {
  return `<button type="button" class="bs-tile${extra}" draggable="true" data-asset="${esc(a.id)}" title="${esc(a.name)}"><img src="${assetThumbURL(a, 96)}" alt="" loading="lazy" decoding="async"><span class="sr-only">${esc(a.name)}</span></button>`;
}
function catChips(cats, active, list) {
  const has = new Set(list.map(a => a.cat));
  return `<div class="bs-chips" role="group" aria-label="Categories"><button type="button" class="bs-chip" data-cat="" aria-pressed="${!active}">All</button>${cats.filter(c => has.has(c[0])).map(c => `<button type="button" class="bs-chip" data-cat="${c[0]}" aria-pressed="${active === c[0]}">${c[1]}</button>`).join("")}</div>`;
}
const drawerState = { art: { q: "", cat: "" }, shapes: { q: "" }, craft: { q: "", cat: "" }, borders: { cat: "" } };

function drawerHTML(tab) {
  const b = app.board, cfg = app.config, proj = app.project;
  switch (tab) {
    case "templates": {
      const rec = recommendTemplates(proj, cfg);
      const order = [...rec, ...TEMPLATES.map(t => t.id).filter(id => !rec.includes(id))];
      return `<h2>Templates</h2><p class="bs-d-note">Changing templates keeps your words, photos, and data. You can always undo.</p>
        ${cfg ? `<label class="bs-switch"><input type="checkbox" id="bs-use-project-colors" checked> Use my project's colors${cfg.palette ? ` <span class="bs-pal">${["primary", "secondary", "accent"].map(k => `<i style="background:${cfg.palette[k]}"></i>`).join("")}</span>` : ""}</label>` : ""}
        <button type="button" class="bs-btn wide" id="bs-inspire">${icon("wand")} Design inspiration</button>
        <div class="bs-tpls">${order.map(id => { const t = TEMPLATE_BY_ID[id]; return `<button type="button" class="bs-tpl${b.templateId === id ? " on" : ""}" data-tpl="${id}" aria-pressed="${b.templateId === id}"><canvas width="192" height="144" data-thumb="${id}" aria-hidden="true"></canvas><strong>${esc(t.name)}${rec.indexOf(id) === 0 ? ' <em class="bs-rec">Best match</em>' : rec.includes(id) ? ' <em class="bs-rec alt">Good fit</em>' : ""}</strong><small>${esc(t.desc)}</small></button>`; }).join("")}</div>`;
    }
    case "background": {
      const m = MATERIAL_BY_ID[b.background.material] || MATERIALS[0];
      return `<h2>Board background</h2><div class="bs-mats">${MATERIALS.map(x => `<button type="button" class="bs-mat${b.background.material === x.id ? " on" : ""}" data-mat="${x.id}" aria-pressed="${b.background.material === x.id}"><canvas width="96" height="72" data-mat-thumb="${x.id}" aria-hidden="true"></canvas><span>${esc(x.name)}</span></button>`).join("")}</div>
        ${m.fixed ? "" : `<div class="bs-row"><label>Color <input type="color" id="bs-bg-c1" value="${b.background.color || m.colors[0]}"></label>${m.colors.length > 1 ? `<label>Second color <input type="color" id="bs-bg-c2" value="${b.background.color2 || m.colors[1]}"></label>` : ""}</div>`}
        <h3>Quick colors</h3><div class="bs-swatches">${["#ffffff", "#1e2220", "#2e7d4a", "#163d24", "#2f6fc4", "#1d2f5e", "#f5c431", "#ec8a2e", "#c6362c", "#7b4fb0", "#1d8f8a", "#c49a6c", "#fff8e1", "#e6f2e9", "#a9cdf0", "#ef8fb3"].map(c => `<button type="button" class="bs-sw" data-bgcolor="${c}" style="background:${c}" aria-label="Board color ${c}"></button>`).join("")}</div>
        <p class="bs-d-note">Real boards come in white, black, and a few colors. You can also cover a board with construction paper.</p>`;
    }
    case "sections": {
      const have = new Map(b.objects.filter(o => o.type === "section").map(o => [o.key, o]));
      const tips = (cfg && cfg.tips) || {};
      return `<h2>Required sections</h2><p class="bs-d-note">Every board needs all 13 sections (from the Display Your Project guide). Click one to find it.</p>
        <label class="bs-switch"><input type="checkbox" id="bs-research" ${b.research ? "checked" : ""}> Research-and-model project (no experiment)</label>
        ${b.research ? `<p class="bs-d-note small">Swaps from the guide: Hypothesis → Research Questions, Variables → Labeled Diagrams, Data and Results → Key Facts and How My Model Works. Never make up data.</p>` : ""}
        <ol class="bs-seclist">${SECTIONS.map(s => {
          const o = have.get(s.key); const name = b.research && RESEARCH_SWAPS[s.key] ? RESEARCH_SWAPS[s.key] : s.name; const help = SECTION_HELP[s.key];
          return `<li class="${o ? "" : "missing"}"><button type="button" class="bs-secbtn" data-sec="${s.key}" ${o ? "" : "disabled"}><span class="bs-dot" aria-hidden="true"></span><span>${esc(name)}</span><small>${o ? esc(PANELS.find(p => p.key === s.panel).name) : "Missing"}</small></button>
          <details class="bs-help" id="bs-help-${s.key}"><summary>How to fill this section</summary>
            <p><strong>What belongs here:</strong> ${esc(help.belongs)}</p><p><strong>Why it matters:</strong> ${esc(help.why)}</p>
            <p><strong>What to collect:</strong> ${esc(help.collect)}</p>
            ${tips[s.key] ? `<p class="bs-tip"><strong>For your project:</strong> ${esc(tips[s.key])}</p>` : ""}
            ${s.key === "background" && cfg && cfg.vocab ? `<p><strong>Words to research:</strong> ${cfg.vocab.map(esc).join(", ")}</p>` : ""}
            ${help.mistakes.length ? `<p><strong>Common mistakes:</strong></p><ul>${help.mistakes.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
            <p><strong>Formatting:</strong> ${esc(help.format)}</p>
            ${help.questions.length ? `<p><strong>Questions to think about:</strong></p><ul>${help.questions.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
            <p class="bs-d-note small">Board Studio never writes your answers. Use your own words and your real results.</p>
          </details></li>`;
        }).join("")}</ol>
        <button type="button" class="bs-btn wide" id="bs-restore">${icon("restore")} Restore Required Sections</button>
        <button type="button" class="bs-btn wide ghost" id="bs-relayout">${icon("templates")} Move sections back to the standard layout</button>
        <h3>Extra headings and text</h3>
        <button type="button" class="bs-btn wide ghost" id="bs-add-custom">${icon("plus")} Add an extra section</button>`;
    }
    case "text":
      return `<h2>Text and lettering</h2><p class="bs-d-note">Click or drag a style onto your board, then double-click it to type.</p>
        <div class="bs-textpresets">${TEXT_PRESETS.map((p, i) => `<button type="button" class="bs-tp" draggable="true" data-text="${i}" style="font-family:'${p.props.font}';${p.props.cutout ? "" : `color:${p.props.bg ? p.props.color : p.props.color}`};${p.props.bg ? `background:${p.props.bg}` : ""}${p.props.outline ? `;-webkit-text-stroke:1px ${p.props.outline}` : ""}${p.props.shadow && !p.props.bg ? ";text-shadow:2px 3px 3px rgba(0,0,0,.3)" : ""}">${p.props.cutout ? [...p.text].map((ch, j) => `<span class="bs-cut" style="background:${p.props.cutoutColors[j % p.props.cutoutColors.length]}">${esc(ch)}</span>`).join("") : esc(p.name)}</button>`).join("")}</div>
        <h3>Fonts</h3><div class="bs-fonts">${FONTS.map(f => `<button type="button" class="bs-font" data-font="${esc(f.family)}" style="font-family:'${esc(f.family)}'">${esc(f.label)}</button>`).join("")}</div>`;
    case "photos": {
      const ids = Object.keys(b.photos);
      const ideas = (cfg && cfg.photos) || ["your materials laid out", "your setup ready to test", "taking a measurement", "your results (not faces)"];
      return `<h2>Your photos</h2>
        <button type="button" class="bs-btn wide primary" id="bs-upload">${icon("upload")} Upload photos</button>
        <p class="bs-d-note">JPEG, PNG, or WebP, up to 15 MB each. Photos are shrunk and kept only in this browser. They are never uploaded to the internet.</p>
        ${ids.length ? `<div class="bs-grid photos">${ids.map(id => `<button type="button" class="bs-tile photo" draggable="true" data-photo="${id}" title="Add this photo"><img src="${b.photos[id]}" alt="Your uploaded photo"></button>`).join("")}</div>` : `<div class="bs-empty">${icon("photo")}<p>No photos yet. Take pictures of your real materials, setup, and measurements.</p></div>`}
        <h3>Photo ideas for this project</h3><ul class="bs-photoideas">${ideas.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
        <p class="bs-d-note small">Tip: leave faces out of photos unless your teacher says it's OK.</p>
        <button type="button" class="bs-btn wide ghost" id="bs-add-slot">${icon("plus")} Add an empty photo spot</button>`;
    }
    case "art": {
      const st = drawerState.art;
      const rec = cfg && cfg.art ? cfg.art.map(id => BY_ID.get(id)).filter(Boolean) : [];
      let list = ART; if (st.cat) list = list.filter(a => a.cat === st.cat);
      list = searchAssets(list, st.q);
      return `<h2>Science illustrations</h2>
        <input type="search" class="bs-search" data-q="art" placeholder="Search (e.g. magnet, leaf, beaker)" value="${esc(st.q)}" aria-label="Search illustrations">
        ${rec.length && !st.q && !st.cat ? `<h3>For your project</h3><div class="bs-grid">${rec.map(a => tile(a, " rec")).join("")}</div>` : ""}
        ${catChips(ART_CATEGORIES, st.cat, ART)}
        <div class="bs-grid">${list.map(a => tile(a)).join("") || `<p class="bs-d-note">No illustrations match.</p>`}</div>`;
    }
    case "shapes": {
      const st = drawerState.shapes;
      const list = searchAssets(DECOR.filter(a => ["shapes", "arrows", "stars"].includes(a.cat)), st.q);
      return `<h2>Shapes, arrows, and stars</h2><input type="search" class="bs-search" data-q="shapes" placeholder="Search shapes" value="${esc(st.q)}" aria-label="Search shapes">
        ${["shapes", "arrows", "stars"].map(c => { const l = list.filter(a => a.cat === c); return l.length ? `<h3>${DECOR_CATEGORIES.find(x => x[0] === c)[1]}</h3><div class="bs-grid">${l.map(a => tile(a)).join("")}</div>` : ""; }).join("")}
        <p class="bs-d-note">Select a shape to change its colors in the panel on the right.</p>`;
    }
    case "stickers":
      return `<h2>Stickers</h2><div class="bs-grid big">${DECOR.filter(a => a.cat === "stickers").map(a => tile(a)).join("")}</div>
        <h3>Award ribbons and badges</h3><div class="bs-grid">${DECOR.filter(a => a.cat === "banners" && /badge|rosette|award|ribbon/i.test(a.id + a.name)).map(a => tile(a)).join("")}${ART.filter(a => /trophy|ribbon-award/.test(a.id)).map(a => tile(a)).join("")}</div>`;
    case "borders": {
      const st = drawerState.borders;
      const cats = [["borders", "Borders"], ["frames", "Frames"], ["corners", "Corners"]];
      return `<h2>Borders, frames, and corners</h2><p class="bs-d-note">Stretch a border around a section or the whole panel. It keeps its shape.</p>
        ${cats.map(([c, n]) => `<h3>${n}</h3><div class="bs-grid wide">${DECOR.filter(a => a.cat === c).map(a => tile(a)).join("")}</div>`).join("")}`;
    }
    case "graphs": {
      const charts = b.objects.filter(o => o.type === "chart");
      const rec = cfg && cfg.graphs ? cfg.graphs : [];
      return `<h2>Graphs and data tables</h2><p class="bs-d-note">Type your own measurements. Board Studio never makes up results.</p>
        ${rec.length ? `<h3>Suggested for your project</h3><ul class="bs-recgraphs">${rec.map(g => `<li><button type="button" class="bs-btn ghost" data-newchart="${g.kind}">${icon("chart")} ${esc((CHART_KINDS.find(k => k.kind === g.kind) || {}).name || g.kind)}</button><small>${esc(g.why)}</small></li>`).join("")}</ul>` : ""}
        <h3>Which graph should I use?</h3><div class="bs-kinds">${CHART_KINDS.map(k => `<button type="button" class="bs-kind" data-newchart="${k.kind}"><canvas width="120" height="80" data-kind-thumb="${k.kind}" aria-hidden="true"></canvas><strong>${k.name}</strong><small>${k.when}</small></button>`).join("")}</div>
        ${charts.length ? `<h3>On your board</h3><ul class="bs-onboard">${charts.map(o => `<li><button type="button" class="bs-btn ghost" data-editchart="${o.id}">${icon("chart")} ${esc(objName(o))}${o.chart.sample ? ' <em class="bs-flag">sample data</em>' : ""}</button></li>`).join("")}</ul>` : ""}`;
    }
    case "diagrams": {
      const diag = DIAGRAM_IDS.map(id => BY_ID.get(id)).filter(Boolean);
      const recIds = new Set(cfg && cfg.art || []);
      diag.sort((x, y) => (recIds.has(y.id) ? 1 : 0) - (recIds.has(x.id) ? 1 : 0));
      return `<h2>Diagrams</h2><p class="bs-d-note">Add a diagram, then use arrows and labels to point out the important parts.</p>
        <div class="bs-grid">${diag.map(a => tile(a, recIds.has(a.id) ? " rec" : "")).join("")}</div>
        <h3>Arrows and labels</h3><div class="bs-grid">${DECOR.filter(a => a.cat === "arrows" || a.cat === "labels").map(a => tile(a)).join("")}</div>
        <button type="button" class="bs-btn wide ghost" data-text="4">${icon("text")} Add a label</button>`;
    }
    case "craft": {
      const st = drawerState.craft;
      const cats = ["tape", "cutouts", "paper", "banners", "labels", "dividers", "equipment"];
      let list = DECOR.filter(a => cats.includes(a.cat)); if (st.cat) list = list.filter(a => a.cat === st.cat);
      list = searchAssets(list, st.q);
      return `<h2>Craft table</h2><p class="bs-d-note">Tape, paper cut-outs, ribbons, and supplies, like a real craft table.</p>
        <input type="search" class="bs-search" data-q="craft" placeholder="Search tape, ribbon, paper…" value="${esc(st.q)}" aria-label="Search craft supplies">
        ${catChips(DECOR_CATEGORIES.filter(c => cats.includes(c[0])), st.cat, DECOR.filter(a => cats.includes(a.cat)))}
        <div class="bs-grid">${list.map(a => tile(a)).join("")}</div>`;
    }
  }
  return "";
}

function refreshDrawer() {
  if (!app.board) return;
  const d = $("#bs-drawer");
  const scroll = d.scrollTop;
  d.innerHTML = `<div class="bs-drawer-in">${drawerHTML(app.tab)}</div>`;
  d.scrollTop = scroll;
  $$(".bs-railbtn").forEach(b => { const on = b.dataset.tab === app.tab; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
  d.setAttribute("aria-labelledby", "bs-tab-" + app.tab);
  // thumbnails
  requestAnimationFrame(() => drawThumbs(d));
}
app.refreshDrawer = refreshDrawer;

function drawThumbs(root) {
  $$("canvas[data-thumb]", root).forEach((c, i) => setTimeout(() => {
    const tmp = clone(app.board); tmp.photos = app.board.photos;
    applyTemplate(tmp, c.dataset.thumb, { palette: ($("#bs-use-project-colors") || {}).checked !== false && app.config ? app.config.palette : null, art: (app.config && app.config.art || []).filter(a => BY_ID.has(a)) });
    const g = c.getContext("2d"); const src = boardCanvas(tmp, 4);
    g.fillStyle = "#e8ece9"; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
  }, i * 25));
  $$("canvas[data-mat-thumb]", root).forEach(c => {
    const m = MATERIAL_BY_ID[c.dataset.matThumb]; const g = c.getContext("2d");
    g.save(); g.scale(c.width / 6, c.width / 6); m.draw(g, 0, 0, 6, 4.5, m.colors); g.restore();
  });
  $$("canvas[data-kind-thumb]", root).forEach(c => import("./charts.js?v=3").then(({ drawChart }) => {
    const kind = c.dataset.kindThumb; const g = c.getContext("2d");
    import("./model.js?v=3").then(({ sampleChart }) => { const s = sampleChart(kind); s.sample = false; s.title = ""; s.xLabel = ""; s.yLabel = ""; s.showValues = false; s.legend = false; drawChart(g, s, c.width, c.height, 0.5); });
  }));
}

function bindDrawer() {
  const d = $("#bs-drawer");
  d.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-tpl]"); if (!t) return;
    if (t.dataset.asset) app.addAsset(t.dataset.asset);
    else if (t.dataset.tpl) app.applyTemplate(t.dataset.tpl);
    else if (t.dataset.mat) { const m = MATERIAL_BY_ID[t.dataset.mat]; app.board.background = { material: m.id, color: m.colors[0], color2: m.colors[1] || m.colors[0] }; app.commit("Background"); app.render(); refreshDrawer(); app.emit("background-changed"); }
    else if (t.dataset.bgcolor) { const bg = app.board.background; if ((MATERIAL_BY_ID[bg.material] || {}).fixed) bg.material = "color"; bg.color = t.dataset.bgcolor; app.commit("Background"); app.render(); refreshDrawer(); app.emit("background-changed"); }
    else if (t.dataset.sec) { const o = app.board.objects.find(x => x.type === "section" && x.key === t.dataset.sec); if (o) { app.select([o.id]); app.editor.focusObject(o); } }
    else if (t.dataset.text != null) app.addText(TEXT_PRESETS[+t.dataset.text]);
    else if (t.dataset.font) app.addText({ text: t.dataset.font, props: { font: t.dataset.font, w: 12, h: 2.4, size: 56, bold: false } });
    else if (t.dataset.photo) app.addPhotoObject(t.dataset.photo);
    else if (t.dataset.newchart) { app.newChart(t.dataset.newchart); }
    else if (t.dataset.editchart) { const o = app.byId(t.dataset.editchart); if (o) { app.select([o.id]); app.openChart(o); } }
    else if (t.dataset.cat != null) { const st = drawerState[app.tab]; if (st) { st.cat = t.dataset.cat; refreshDrawer(); } }
    else if (t.id === "bs-inspire") dialogs.inspiration(app);
    else if (t.id === "bs-restore") app.restoreSections();
    else if (t.id === "bs-relayout") { if (app.board.mode === "guided") app.resetLayout(); else dialogs.confirm(app, "Move sections back?", "This puts all 13 sections back in the standard layout. Your words stay. You can undo.", "Move them back").then(ok => ok && app.resetLayout()); }
    else if (t.id === "bs-add-custom") { const o = makeSection("pictures", { heading: "Extra section" }); o.key = "custom"; o.role = "user"; o.style = clone(app.board.objects.find(x => x.type === "section" && x.key !== "title").style); o.w = 9; o.h = 7; const [cx, cy] = app.editor.viewCenter(); placeAt(o, cx, cy); app.add(o, { label: "Extra section" }); }
    else if (t.id === "bs-upload") { app._photoTarget = null; $("#bs-file-photo").click(); }
    else if (t.id === "bs-add-slot") { const o = makePhoto(null, { frame: "white", w: 6, h: 6.5, hint: "" }); const [cx, cy] = app.editor.viewCenter(); placeAt(o, cx, cy); app.add(o); }
  });
  d.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "bs-use-project-colors") { app.applyTemplate(app.board.templateId); }
    if (t.id === "bs-research") app.setResearch(t.checked);
  });
  d.addEventListener("input", (e) => {
    const t = e.target;
    if (t.id === "bs-bg-c1" || t.id === "bs-bg-c2") { app.board.background[t.id === "bs-bg-c1" ? "color" : "color2"] = t.value; app.render(); app.commitSoon("Background color"); app.emit("background-changed"); }
    if (t.dataset.q) { const st = drawerState[t.dataset.q]; st.q = t.value; clearTimeout(app._q); app._q = setTimeout(() => { refreshDrawer(); const s = $(`input[data-q="${t.dataset.q}"]`); if (s) { s.focus(); s.setSelectionRange(s.value.length, s.value.length); } }, 220); }
  });
  d.addEventListener("dragstart", (e) => {
    const t = e.target.closest("[draggable=true]"); if (!t) return;
    const data = t.dataset.asset ? { kind: "asset", id: t.dataset.asset } : t.dataset.text != null ? { kind: "text", i: +t.dataset.text } : t.dataset.photo ? { kind: "photo", id: t.dataset.photo } : null;
    if (!data) return;
    e.dataTransfer.setData("application/x-board-item", JSON.stringify(data)); e.dataTransfer.effectAllowed = "copy";
  });
}

/* ================= right properties panel ================= */
const num = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d);
const field = (label, inner, cls = "") => `<label class="bs-f ${cls}"><span>${label}</span>${inner}</label>`;
const fontSelect = (name, val) => `<select data-p="${name}">${FONTS.map(f => `<option value="${esc(f.family)}"${f.family === val ? " selected" : ""} style="font-family:'${esc(f.family)}'">${esc(f.label)}</option>`).join("")}</select>`;
const colorIn = (name, val, allowNone) => `<span class="bs-color"><input type="color" data-p="${name}" value="${val && val.length === 7 ? val : "#ffffff"}">${allowNone ? `<button type="button" class="bs-none${val ? "" : " on"}" data-none="${name}" aria-label="No color">${val ? "None" : "None ✓"}</button>` : ""}</span>`;
const sel = (name, val, opts) => `<select data-p="${name}">${opts.map(([v, l]) => `<option value="${v}"${String(v) === String(val) ? " selected" : ""}>${l}</option>`).join("")}</select>`;
const range = (name, val, min, max, step) => `<input type="range" data-p="${name}" min="${min}" max="${max}" step="${step}" value="${val}">`;
const chk = (name, val, label) => `<label class="bs-check"><input type="checkbox" data-p="${name}" ${val ? "checked" : ""}> ${label}</label>`;

function geometryHTML(o, fixed) {
  return `<fieldset class="bs-fs"><legend>Position and size <small>(inches)</small></legend>
    ${fixed ? `<p class="bs-d-note small">${icon("lock")} Kept in the official layout in Guided mode.</p>` : ""}
    <div class="bs-grid4">${field("X", `<input type="number" step="0.1" data-p="x" value="${num(o.x)}" ${fixed ? "disabled" : ""}>`)}${field("Y", `<input type="number" step="0.1" data-p="y" value="${num(o.y)}" ${fixed ? "disabled" : ""}>`)}
    ${field("Width", `<input type="number" step="0.1" min="0.3" data-p="w" value="${num(o.w)}" ${fixed ? "disabled" : ""}>`)}${field("Height", `<input type="number" step="0.1" min="0.3" data-p="h" value="${num(o.h)}" ${fixed ? "disabled" : ""}>`)}</div>
    <div class="bs-grid2">${field("Rotate", `<input type="number" step="1" data-p="rot" value="${num(o.rot, 1)}" ${fixed ? "disabled" : ""}>`)}${field("Opacity", range("opacity", o.opacity, 0.1, 1, 0.05))}</div>
    ${fixed ? "" : `<div class="bs-nudge" role="group" aria-label="Move without dragging"><button type="button" data-nudge="0,-1" aria-label="Move up">${icon("up")}</button><button type="button" data-nudge="-1,0" aria-label="Move left">${icon("back")}</button><button type="button" data-nudge="1,0" aria-label="Move right" style="transform:scaleX(-1)">${icon("back")}</button><button type="button" data-nudge="0,1" aria-label="Move down">${icon("down")}</button><small>Arrow keys move ⅒ in. (Shift = 1 in.)</small></div>`}
  </fieldset>`;
}
function actionsHTML(o, multi) {
  const req = !multi && app.isRequired(o);
  return `<fieldset class="bs-fs"><legend>Arrange</legend>
    <div class="bs-iconrow">
      <button type="button" data-act="front" title="Bring to front">${icon("top")}<span class="sr-only">Bring to front</span></button>
      <button type="button" data-act="forward" title="Bring forward">${icon("up")}<span class="sr-only">Bring forward</span></button>
      <button type="button" data-act="backward" title="Send backward">${icon("down")}<span class="sr-only">Send backward</span></button>
      <button type="button" data-act="back" title="Send to back">${icon("bottom")}<span class="sr-only">Send to back</span></button>
    </div>
    <div class="bs-iconrow">${["left", "center", "right", "top", "middle", "bottom"].map((a, i) => `<button type="button" data-align="${a}" title="Align ${a}${multi ? "" : " in its panel"}">${icon(["alignL", "alignC", "alignR", "alignT", "alignM", "alignB"][i])}<span class="sr-only">Align ${a}</span></button>`).join("")}</div>
    ${multi ? `<div class="bs-iconrow"><button type="button" data-align="distH" title="Space evenly across">${icon("distH")}<span class="sr-only">Distribute horizontally</span></button><button type="button" data-align="distV" title="Space evenly down">${icon("distV")}<span class="sr-only">Distribute vertically</span></button><button type="button" data-act="group" title="Group">${icon("group")}<span class="sr-only">Group</span></button></div>` : ""}
    <div class="bs-btnrow">
      ${!multi && o.groupId ? `<button type="button" class="bs-btn small ghost" data-act="ungroup">${icon("group")} Ungroup</button>` : ""}
      ${req ? "" : `<button type="button" class="bs-btn small ghost" data-act="duplicate">${icon("copy")} Duplicate</button>`}
      ${multi ? "" : `<button type="button" class="bs-btn small ghost" data-act="lock" aria-pressed="${o.locked}">${icon(o.locked ? "unlock" : "lock")} ${o.locked ? "Unlock" : "Lock"}</button>`}
      ${req && app.board.mode === "guided" ? "" : `<button type="button" class="bs-btn small danger" data-act="delete">${icon("trash")} Delete</button>`}
    </div></fieldset>`;
}

function sectionHTML(o) {
  const s = o.style, title = o.key === "title";
  const help = SECTION_HELP[o.key];
  const tip = app.config && app.config.tips && app.config.tips[o.key];
  return `<h2 class="bs-p-title">${esc(objName(o))}</h2>
    ${title ? field("Title", `<textarea data-p="heading" rows="2" maxlength="200">${esc(o.heading)}</textarea>`) + field("Subtitle (optional)", `<input type="text" data-p="body" maxlength="200" value="${esc(o.body)}">`) :
      field("Heading", `<input type="text" data-p="heading" maxlength="120" value="${esc(o.heading)}">`) + field("Your writing", `<textarea data-p="body" rows="6" maxlength="6000" placeholder="${esc(app.hints[o.key] || "")}">${esc(o.body)}</textarea>`)}
    ${help ? `<details class="bs-help"><summary>${icon("info")} How to fill this section</summary><p>${esc(help.belongs)}</p>${tip ? `<p class="bs-tip"><strong>For your project:</strong> ${esc(tip)}</p>` : ""}<p><strong>Formatting:</strong> ${esc(help.format)}</p><p class="bs-d-note small">Use your own words and real results.</p></details>` : ""}
    <fieldset class="bs-fs"><legend>${title ? "Title style" : "Heading style"}</legend>
      ${title ? "" : field("Heading look", sel("style.headerStyle", s.headerStyle, [["bar", "Color bar"], ["tab", "Tab"], ["ribbon", "Ribbon"], ["underline", "Underline"], ["cutout", "Cut-out letters"], ["none", "No heading"]]))}
      <div class="bs-grid2">${field(title ? "Title color" : "Heading color", colorIn(title ? "style.titleColor" : "style.headerFill", title ? (s.titleColor || s.bodyColor) : s.headerFill))}${title ? "" : field("Heading letters", colorIn("style.headerColor", s.headerColor))}</div>
      ${field("Font", fontSelect("style.headingFont", s.headingFont))}
      <div class="bs-grid2">${field(title ? "Largest size (pt)" : "Size (pt)", `<input type="number" min="12" max="300" data-p="style.headingSize" value="${s.headingSize}">`)}${chk("style.headingBold", s.headingBold, "Bold")}</div>
      ${title ? chk("autoFit", o.autoFit, "Shrink to fit the box") + chk("style.titleShadow", s.titleShadow, "Shadow") : ""}
      ${!title ? "" : `<p class="bs-d-note small">Real size: letters about ${((o._fitPt || s.headingSize) / 72 * 0.72).toFixed(1)} in. tall.</p>`}
    </fieldset>
    <fieldset class="bs-fs"><legend>Card and text</legend>
      <div class="bs-grid2">${field("Card color", colorIn("style.fill", s.fill))}${field("Text color", colorIn("style.bodyColor", s.bodyColor))}</div>
      ${field("Paper", sel("style.paper", s.paper, PAPERS.map(p => [p.id, p.name])))}
      <div class="bs-grid2">${field("Border", colorIn("style.border", s.border, true))}${field("Border width", range("style.borderW", s.borderW, 0, 0.3, 0.01))}</div>
      <div class="bs-grid2">${field("Corners", range("style.radius", s.radius, 0, 1.5, 0.05))}${chk("style.shadow", s.shadow, "Soft shadow")}</div>
      ${title ? "" : field("Text font", fontSelect("style.bodyFont", s.bodyFont))}
      <div class="bs-grid2">${field(title ? "Subtitle size (pt)" : "Text size (pt)", `<input type="number" min="8" max="120" data-p="style.bodySize" value="${s.bodySize}">`)}${field("Align", sel("style.align", s.align, [["left", "Left"], ["center", "Center"], ["right", "Right"]]))}</div>
      ${title ? "" : `<p class="bs-d-note small">Text about ${(s.bodySize / 72 * 0.72).toFixed(2)} in. tall. 18 pt or bigger is easy to read standing up.</p>`}
    </fieldset>`;
}
function textHTML(o) {
  return `<h2 class="bs-p-title">Text</h2>
    ${field("Text", `<textarea data-p="text" rows="3" maxlength="3000">${esc(o.text)}</textarea>`)}
    <fieldset class="bs-fs"><legend>Lettering</legend>
      ${field("Font", fontSelect("font", o.font))}
      <div class="bs-grid2">${field("Size (pt)", `<input type="number" min="6" max="400" data-p="size" value="${o.size}">`)}${field("Color", colorIn("color", o.color))}</div>
      <div class="bs-iconrow text">${chk("bold", o.bold, "<b>B</b>")}${chk("italic", o.italic, "<i>I</i>")}${sel("textCase", o.textCase, [["none", "Aa as typed"], ["upper", "UPPERCASE"], ["lower", "lowercase"], ["title", "Title Case"]])}</div>
      ${field("Align", sel("align", o.align, [["left", "Left"], ["center", "Center"], ["right", "Right"]]))}
      <div class="bs-grid2">${field("Letter spacing", range("letterSpacing", o.letterSpacing, -0.05, 0.6, 0.01))}${field("Line spacing", range("lineHeight", o.lineHeight, 0.8, 2.2, 0.05))}</div>
      ${chk("autoFit", o.autoFit, "Shrink to fit the box")}
    </fieldset>
    <fieldset class="bs-fs"><legend>Effects</legend>
      <div class="bs-grid2">${field("Outline", colorIn("outline", o.outline, true))}${field("Outline width", range("outlineW", o.outlineW, 0, 0.2, 0.01))}</div>
      ${chk("shadow", o.shadow, "Drop shadow")}${chk("cutout", o.cutout, "Construction-paper letters")}
      ${o.cutout ? `<div class="bs-cutcolors">${o.cutoutColors.map((c, i) => `<input type="color" data-cut="${i}" value="${c}" aria-label="Paper color ${i + 1}">`).join("")}</div>` : ""}
      <div class="bs-grid2">${field("Background", colorIn("bg", o.bg, true))}${field("Border", colorIn("border", o.border, true))}</div>
      <div class="bs-grid2">${field("Corners", range("radius", o.radius, 0, 1.5, 0.05))}${field("Padding", range("padding", o.padding, 0, 1, 0.05))}</div>
    </fieldset>`;
}
function assetHTML(o) {
  const a = BY_ID.get(o.assetId);
  if (!a) return `<h2 class="bs-p-title">Decoration</h2><p>This decoration isn't available.</p>`;
  return `<h2 class="bs-p-title">${esc(a.name)}</h2>
    ${a.kind === "decor" ? `<fieldset class="bs-fs"><legend>Colors</legend><div class="bs-grid3">${a.colors.map((c, i) => field(["Main", "Second", "Accent"][i] || "Color", `<input type="color" data-col="${i}" value="${(o.colors && o.colors[i]) || c}">`)).join("")}</div>
      <button type="button" class="bs-btn small ghost" data-act="resetcolors">${icon("restore")} Original colors</button></fieldset>` : `<p class="bs-d-note small">Science illustration. Add arrows and labels to point out important parts.</p>`}
    <button type="button" class="bs-btn small ghost" data-act="flip">${icon("flip")} Flip</button>`;
}
function photoHTML(o) {
  return `<h2 class="bs-p-title">Photo</h2>
    <button type="button" class="bs-btn wide primary" data-act="pickphoto">${icon("upload")} ${o.photoId ? "Replace photo" : "Choose a photo"}</button>
    ${o.hint && !o.photoId ? `<p class="bs-d-note">Idea: ${esc(o.hint)}</p>` : ""}
    ${field("Caption", `<input type="text" data-p="caption" maxlength="300" value="${esc(o.caption)}" placeholder="What does this photo show?">`)}
    <div class="bs-grid2">${field("Caption font", fontSelect("captionFont", o.captionFont))}${field("Size (pt)", `<input type="number" min="8" max="80" data-p="captionSize" value="${o.captionSize}">`)}</div>
    <fieldset class="bs-fs"><legend>Frame</legend>${field("Style", sel("frame", o.frame, [["none", "No frame"], ["white", "White border"], ["polaroid", "Instant photo"], ["tape", "Taped corners"], ["paper", "Paper mat"], ["rounded", "Rounded corners"]]))}
      ${o.frame === "paper" ? field("Mat color", colorIn("borderColor", o.borderColor)) : ""}</fieldset>
    ${o.photoId ? `<fieldset class="bs-fs"><legend>Adjust</legend>
      ${field("Zoom (crop)", range("cropZoom", (1 / o.crop.w).toFixed(2), 1, 4, 0.05))}
      <div class="bs-grid2">${field("Slide left–right", range("cropX", o.crop.w < 1 ? (o.crop.x / (1 - o.crop.w)).toFixed(2) : 0.5, 0, 1, 0.01))}${field("Slide up–down", range("cropY", o.crop.h < 1 ? (o.crop.y / (1 - o.crop.h)).toFixed(2) : 0.5, 0, 1, 0.01))}</div>
      <div class="bs-grid2">${field("Brightness", range("brightness", o.brightness, -0.6, 0.6, 0.05))}${field("Contrast", range("contrast", o.contrast, -0.6, 0.6, 0.05))}</div>
      <button type="button" class="bs-btn small ghost" data-act="rot90">${icon("restore")} Rotate 90°</button></fieldset>` : ""}`;
}
function chartHTML(o) {
  const c = o.chart;
  return `<h2 class="bs-p-title">${c.kind === "table" ? "Data table" : "Graph"}</h2>
    <button type="button" class="bs-btn wide primary" data-act="editchart">${icon("chart")} Edit data and labels</button>
    ${c.sample ? `<p class="bs-warn">${icon("info")} This shows SAMPLE data. Replace it with your own measurements.</p>` : ""}
    ${field("Type", sel("chart.kind", c.kind, CHART_KINDS.map(k => [k.kind, k.name])))}
    ${field("Title", `<input type="text" data-p="chart.title" maxlength="120" value="${esc(c.title)}">`)}
    ${c.kind === "pie" || c.kind === "table" ? "" : `<div class="bs-grid2">${field("X-axis label", `<input type="text" data-p="chart.xLabel" maxlength="80" value="${esc(c.xLabel)}">`)}${field("Y-axis label", `<input type="text" data-p="chart.yLabel" maxlength="80" value="${esc(c.yLabel)}">`)}</div>`}
    ${field("Units", `<input type="text" data-p="chart.unit" maxlength="24" value="${esc(c.unit)}" placeholder="cm, g, °C, seconds…">`)}
    <div class="bs-grid2">${chk("chart.legend", c.legend, "Legend")}${chk("chart.showValues", c.showValues, "Show numbers")}</div>
    ${field("Font", fontSelect("chart.font", c.font))}`;
}
function boardHTML() {
  const b = app.board, g = app.editor.guides;
  const cfg = app.config, p = app.project;
  return `<h2 class="bs-p-title">Your board</h2>
    ${field("Board name", `<input type="text" data-board="name" maxlength="80" value="${esc(b.name)}">`)}
    <p class="bs-d-note">Real size: 48 in. wide × 36 in. tall, folded into a 12 in. left panel, 24 in. center panel, and 12 in. right panel (from the Science Project Guide).</p>
    ${p ? `<div class="bs-projcard"><strong>${esc(p.title)}</strong><small>${esc(p.category)} · ${esc(p.difficulty)}</small><p>${esc(p.question)}</p>${cfg && cfg.motif ? `<p class="bs-d-note small">Design idea: ${esc(cfg.motif)}</p>` : ""}</div>` : ""}
    <fieldset class="bs-fs"><legend>Guides</legend>
      ${["folds:Fold lines", "rulers:Rulers (inches)", "grid:Grid", "margins:Safe margins (½ in.)", "snap:Snap to grid", "smart:Smart alignment guides"].map(s => { const [k, l] = s.split(":"); return `<label class="bs-check"><input type="checkbox" data-guide="${k}" ${g[k] ? "checked" : ""}> ${l}</label>`; }).join("")}
    </fieldset>
    <fieldset class="bs-fs"><legend>Tips</legend><ul class="bs-tiplist"><li>Click anything to select it. Double-click to type.</li><li>Drag the corner handles to resize; the round handle rotates.</li><li>Hold Space and drag (or use two fingers) to move around.</li><li>Ctrl/⌘ + Z undoes. Your work saves itself on this device.</li></ul></fieldset>`;
}
function multiHTML(list) {
  return `<h2 class="bs-p-title">${list.length} items selected</h2><p class="bs-d-note">Move them together, line them up, or group them.</p>`;
}

function renderProps(quiet) {
  const panel = $("#bs-props");
  if (!app.board) return;
  if (quiet && panel.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
    // only refresh number fields while dragging
    const o = app.selected()[0]; if (!o) return;
    ["x", "y", "w", "h", "rot"].forEach(k => { const i = panel.querySelector(`[data-p="${k}"]`); if (i && i !== document.activeElement) i.value = num(o[k], k === "rot" ? 1 : 2); });
    return;
  }
  const list = app.selected();
  let html;
  if (!list.length) html = boardHTML();
  else if (list.length > 1) html = multiHTML(list) + geometryHTMLMulti(list) + actionsHTML(null, true);
  else {
    const o = list[0], fixed = !app.canTransform(o);
    const body = o.type === "section" ? sectionHTML(o) : o.type === "text" ? textHTML(o) : o.type === "asset" ? assetHTML(o) : o.type === "photo" ? photoHTML(o) : chartHTML(o);
    html = body + geometryHTML(o, fixed || o.locked) + actionsHTML(o, false);
  }
  const scroll = panel.scrollTop;
  panel.innerHTML = `<div class="bs-props-in">${html}</div>`;
  panel.scrollTop = list.length ? scroll : 0;
  panel.classList.toggle("has-sel", list.length > 0);
}
function geometryHTMLMulti() { return ""; }
app.refreshProps = renderProps;

function setPath(o, path, val) { const ks = path.split("."); let t = o; for (let i = 0; i < ks.length - 1; i++) t = t[ks[i]]; t[ks[ks.length - 1]] = val; }
function bindProps() {
  const panel = $("#bs-props");
  const apply = (e, final) => {
    const t = e.target;
    if (t.dataset.board) { app.board.name = cleanText(t.value, 80) || "My Science Fair Board"; $("#bs-board-name").value = app.board.name; app.commitSoon("Rename"); return; }
    if (t.dataset.guide) { app.editor.guides[t.dataset.guide] = t.checked; app.editor.saveGuides(); app.render(); return; }
    const o = app.selected()[0]; if (!o) return;
    if (t.dataset.col != null) { const a = BY_ID.get(o.assetId); o.colors = (o.colors || a.colors.slice()).slice(); o.colors[+t.dataset.col] = t.value; app.render(); app.commitSoon("Color"); app.emit("color-changed"); return; }
    if (t.dataset.cut != null) { o.cutoutColors[+t.dataset.cut] = t.value; app.render(); app.commitSoon("Color"); return; }
    const p = t.dataset.p; if (!p) return;
    let v = t.type === "checkbox" ? t.checked : t.type === "number" || t.type === "range" ? parseFloat(t.value) : t.value;
    if ((t.type === "number" || t.type === "range") && !Number.isFinite(v)) return;
    if (p === "cropZoom" || p === "cropX" || p === "cropY") {
      const z = p === "cropZoom" ? v : 1 / o.crop.w;
      const fx = p === "cropX" ? v : (o.crop.w < 1 ? o.crop.x / (1 - o.crop.w) : 0.5), fy = p === "cropY" ? v : (o.crop.h < 1 ? o.crop.y / (1 - o.crop.h) : 0.5);
      const cw = 1 / z; o.crop = { w: cw, h: cw, x: (1 - cw) * fx, y: (1 - cw) * fy };
    } else if (p === "w" || p === "h") { v = Math.max(0.3, v); o[p] = v; }
    else if (typeof v === "string" && t.tagName !== "SELECT" && t.type !== "color") setPath(o, p, cleanText(v, 6000));
    else setPath(o, p, v);
    if (p === "chart.kind" && v === "table") o.chart.legend = false;
    if (p.startsWith("style.") || p === "color" || p === "bg") app.emit("color-changed");
    if (p === "heading" || p === "text" || p === "body") app.emit("text-changed");
    app.render();
    if (final || t.tagName === "SELECT" || t.type === "checkbox") { app.commit("Edit"); if (t.tagName === "SELECT" || t.type === "checkbox") renderProps(); }
    else app.commitSoon("Edit");
  };
  panel.addEventListener("input", (e) => apply(e, false));
  panel.addEventListener("change", (e) => apply(e, true));
  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const o = app.selected()[0];
    if (b.dataset.none && o) { setPath(o, b.dataset.none, ""); if (b.dataset.none === "outline") o.outlineW = 0; app.commit("Color"); renderProps(); app.render(); return; }
    if (b.dataset.nudge && o) { const [dx, dy] = b.dataset.nudge.split(",").map(Number); app.selected().forEach(x => { if (app.canTransform(x) && !x.locked) { x.x += dx * 0.25; x.y += dy * 0.25; } }); app.render(); app.commitSoon("Nudge"); renderProps(true); return; }
    if (b.dataset.align) { app.align(b.dataset.align); return; }
    const a = b.dataset.act; if (!a) return;
    if (a === "front" || a === "back" || a === "forward" || a === "backward") app.order(a);
    else if (a === "group") app.group(); else if (a === "ungroup") app.ungroup();
    else if (a === "duplicate") app.duplicate(); else if (a === "delete") app.removeSelected();
    else if (a === "lock" && o) { o.locked = !o.locked; app.commit("Lock"); renderProps(); app.render(); live(o.locked ? "Locked" : "Unlocked"); }
    else if (a === "flip" && o) { o.flipX = !o.flipX; app.commit("Flip"); app.render(); }
    else if (a === "resetcolors" && o) { o.colors = null; app.commit("Colors"); renderProps(); app.render(); }
    else if (a === "pickphoto" && o) app.pickPhotoFor(o);
    else if (a === "rot90" && o) { o.rot = ((o.rot || 0) + 90) % 360; app.commit("Rotate"); app.render(); renderProps(); }
    else if (a === "editchart" && o) app.openChart(o);
  });
}

/* ================= top bar ================= */
function menu(btn, items) {
  const m = $("#bs-menu");
  if (!m.hidden && m._for === btn) { m.hidden = true; btn.setAttribute("aria-expanded", "false"); return; }
  m._for = btn;
  m.innerHTML = items.map((it, i) => it === "-" ? `<hr>` : `<button type="button" role="menuitem" data-i="${i}">${icon(it[0])}<span>${esc(it[1])}</span>${it[2] ? `<small>${esc(it[2])}</small>` : ""}</button>`).join("");
  m.hidden = false; btn.setAttribute("aria-expanded", "true");
  const r = btn.getBoundingClientRect(), mr = m.getBoundingClientRect();
  m.style.top = (r.bottom + 6) + "px"; m.style.left = Math.max(8, Math.min(r.left, innerWidth - mr.width - 8)) + "px";
  m.querySelector("button").focus();
  m.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; m.hidden = true; btn.setAttribute("aria-expanded", "false"); items[+b.dataset.i][3](); };
  m.onkeydown = (e) => {
    if (e.key === "Escape") { m.hidden = true; btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const bs = $$("button", m); const i = bs.indexOf(document.activeElement); bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length].focus(); }
  };
}
document.addEventListener("pointerdown", (e) => { const m = $("#bs-menu"); if (m && !m.hidden && !m.contains(e.target) && !(m._for && m._for.contains(e.target))) { m.hidden = true; m._for.setAttribute("aria-expanded", "false"); } });

function bindTop() {
  $("#bs-undo").addEventListener("click", app.undo);
  $("#bs-redo").addEventListener("click", app.redo);
  $("#bs-save").addEventListener("click", () => app.saveNow(true));
  $("#bs-zoom-in").addEventListener("click", () => app.editor.zoomAt(1.25));
  $("#bs-zoom-out").addEventListener("click", () => app.editor.zoomAt(0.8));
  $("#bs-zoom-fit").addEventListener("click", () => app.editor.fit());
  $("#bs-check").addEventListener("click", () => dialogs.inspectorPanel(app));
  $("#bs-board-name").addEventListener("input", (e) => { app.board.name = cleanText(e.target.value, 80); app.commitSoon("Rename"); });
  $("#bs-board-name").addEventListener("change", (e) => { if (!e.target.value.trim()) { app.board.name = "My Science Fair Board"; e.target.value = app.board.name; } app.commit("Rename"); });
  $$(".bs-mode").forEach(b => b.addEventListener("click", () => app.setMode(b.dataset.mode)));
  $(".bs-modes").addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const bs = $$(".bs-mode"), i = bs.indexOf(document.activeElement); const n = bs[(i + (e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length]; n.focus();
  });
  $("#bs-return").addEventListener("click", async (e) => { if (app.dirty) { e.preventDefault(); await app.saveNow(false); location.href = e.currentTarget.href; } });
  $("#bs-file").addEventListener("click", (e) => menu(e.currentTarget, [
    ["new", "New board", "Pick a project", () => dialogs.startDialog(app, { newOnly: true })],
    ["folder", "My boards", "Open, rename, copy, delete", () => dialogs.boardsDialog(app)],
    "-",
    ["save", "Save a restore point", "Ctrl+S", () => app.saveNow(true)],
    ["restore", "Go back to an earlier save", "", () => dialogs.versionsDialog(app)],
    "-",
    ["export", "Download editable board file", ".sfboard (move to another device)", () => dialogs.exportFileNow(app)],
    ["upload", "Open a board file", "", () => $("#bs-file-import").click()],
    "-",
    ["trash", "Reset this board", "Start over (you can undo)", () => dialogs.resetDialog(app)]
  ]));
  $("#bs-export").addEventListener("click", () => dialogs.exportDialog(app));
  $("#bs-plan").addEventListener("click", () => dialogs.plannerDialog(app));
  $("#bs-full").addEventListener("click", () => {
    const d = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen && document.exitFullscreen();
    else if (d.requestFullscreen) d.requestFullscreen().catch(() => toast("Full screen isn't available here."));
    else toast("Full screen isn't available in this browser.");
  });
  document.addEventListener("fullscreenchange", () => $("#bs-full").setAttribute("aria-pressed", String(!!document.fullscreenElement)));
  $("#bs-help").addEventListener("click", (e) => menu(e.currentTarget, [
    ["sparkle", "Take the quick tour", "", () => startTour(app)],
    ["help", "Keyboard shortcuts", "", () => dialogs.shortcutsDialog(app)],
    ["info", "How saving works", "", () => dialogs.savingDialog(app)],
    ["board", "Board requirements", "Display Your Project guide", () => { window.open("project-center.html#board", "_blank", "noopener"); }]
  ]));
  $("#bs-file-photo").addEventListener("change", (e) => { const f = e.target.files; if (f && f.length) app.uploadPhotos(f, app._photoTarget); app._photoTarget = null; e.target.value = ""; });
  $("#bs-file-import").addEventListener("change", (e) => { const f = e.target.files && e.target.files[0]; if (f) dialogs.importFile(app, f); e.target.value = ""; });
  // rail
  const rail = $("#bs-rail");
  rail.innerHTML = TABS.map(([id, label, ic]) => `<button type="button" role="tab" class="bs-railbtn" id="bs-tab-${id}" data-tab="${id}" aria-controls="bs-drawer" aria-selected="false" tabindex="-1">${icon(ic)}<span>${label}</span></button>`).join("");
  rail.addEventListener("click", (e) => {
    const b = e.target.closest("[data-tab]"); if (!b) return;
    const same = app.tab === b.dataset.tab && !document.body.classList.contains("bs-drawer-closed");
    app.tab = b.dataset.tab;
    document.body.classList.toggle("bs-drawer-closed", same && innerWidth < 1100 ? true : false);
    refreshDrawer(); app.emit("tab-" + app.tab);
  });
  rail.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault(); const bs = $$(".bs-railbtn"), i = bs.indexOf(document.activeElement);
    const n = bs[(i + (e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : -1) + bs.length) % bs.length]; n.focus(); n.click();
  });
  $("#bs-drawer-toggle").addEventListener("click", () => document.body.classList.toggle("bs-drawer-closed"));
  $("#bs-props-toggle").addEventListener("click", () => document.body.classList.toggle("bs-props-open"));
}

app.onZoom = () => { $("#bs-zoom-fit").textContent = app.editor.zoomPercent() + "%"; };

/* ================= Science Fair Workshop handoff =================
   Only an explicitly selected, same-project board receives the transfer.
   Native charts accept exact numerical values only, otherwise the Data Studio
   sends a bounded PNG. Nothing is fetched or uploaded.
   The existing board schema is unchanged.
 */
async function receiveWorkshopGraph(params) {
  const nonce = params.get("workshopGraph");
  if (!nonce || !/^[\w-]{1,80}$/.test(nonce)) return false;
  const key = "science-fair-workshop-graph-handoff-v1";
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw.length > 4 * 1024 * 1024) throw Error("No valid graph transfer found. Use the PNG download from Data Studio instead.");
    const packet = JSON.parse(raw);
    if (!packet || packet.v !== 1 || packet.nonce !== nonce || packet.projectId !== app.board.projectId || packet.projectId !== params.get("project") ||
        !Number.isFinite(packet.created) || Date.now() - packet.created > 15 * 60 * 1000 || packet.created > Date.now() + 60000 ||
        (packet.dest === "new" ? params.get("new") !== "1" : packet.dest !== app.board.id || packet.dest !== params.get("board"))) {
      throw Error("The graph belongs to a different project or board, or the transfer expired. No graph was added.");
    }
    if (app.board.objects.length >= 599) throw Error("This board is full. Save a separate board and try the transfer again.");
    let obj, label, photoId, newPhoto;
    if (packet.chart) {
      const c = packet.chart;
      const exact = v => typeof v === "string" && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(v) && Number.isFinite(Number(v)) && Math.abs(Number(v)) < 1e7;
      if (!["bar","line","scatter"].includes(c.kind) || c.sample !== false || !Array.isArray(c.series) || c.series.length < 1 || c.series.length > 8 ||
          c.series.some(x => !x || typeof x.name !== "string" || x.name.length > 80 || !/^#[0-9a-f]{6}$/i.test(x.color)) ||
          !Array.isArray(c.rows) || c.rows.length < 1 || c.rows.length > 40 || c.rows.some(r => !r || typeof r.label !== "string" || r.label.length > 60 ||
          !Array.isArray(r.values) || r.values.length !== c.series.length || !r.values.every(exact)) ||
          (c.kind !== "bar" && !c.rows.every(r => exact(r.label)))) throw Error("This graph contains incompatible or nonnumeric data. Download and upload its accurate PNG instead.");
      const chart = {kind:c.kind, title:cleanText(c.title,120), xLabel:cleanText(c.xLabel,80), yLabel:cleanText(c.yLabel,80),
        unit:cleanText(c.unit,24), series:c.series.map(x=>({name:cleanText(x.name,80),color:x.color})),
        rows:c.rows.map(r=>({label:cleanText(r.label,60),values:r.values.slice()})), sample:false, legend:!!c.legend, showValues:false,
        font:"Nunito Sans",bg:"#ffffff"};
      obj = makeChart(chart,{x:37,y:11.45,w:10,h:7.6});
      label = "Imported editable Data Studio graph";
    } else if (typeof packet.image === "string" && /^data:image\/png;base64,[a-zA-Z0-9+/=]+$/.test(packet.image) && packet.image.length < 3 * 1024 * 1024 &&
               Number.isFinite(packet.ratio) && packet.ratio > 0.15 && packet.ratio < 15) {
      if (Object.keys(app.board.photos).length >= MAX_PHOTOS) throw Error("This board has no room for another image. Download the graph PNG and choose another board.");
      // Decode before attaching to board; reject corrupted image bytes.
      await new Promise((resolve,reject)=>{ const im=new Image(); im.onload=()=>im.naturalWidth>0&&im.naturalWidth<=2200&&im.naturalHeight<=2200?resolve():reject(Error("The transferred graph image is too large.")); im.onerror=()=>reject(Error("The transferred graph image is damaged.")); im.src=packet.image; });
      photoId=uid("ph");newPhoto=packet.image;
      const w=Math.min(10,7.25 * packet.ratio),h=w/packet.ratio;
      obj=makePhoto(photoId,{x:37+(10-w)/2,y:11.45,w,h,frame:"none",caption:"",hint:"Real student data graph from the Science Fair Workshop"});
      label = "Imported Data Studio graph image";
    } else throw Error("That graph couldn't be opened. Download its PNG from Data Studio instead.");
    // Only a genuinely blank starter graph on an expressly new board is
    // replaced. On an existing board retain every object (including blanks).
    // The inserted, selected object is movable and can be undone.
    const starter = packet.dest==="new" ? app.board.objects.find(o=>o.type==="chart"&&o.chart.kind!=="table"&&o.chart.rows.every(r=>r.values.every(v=>v===""))) : null;
    if(starter)app.board.objects=app.board.objects.filter(o=>o.id!==starter.id);
    if(photoId)app.board.photos[photoId]=newPhoto;
    app.add(obj,{label:"Import graph from Science Fair Workshop"});
    await app.saveNow(false);
    if(app.dirty)throw Error("The graph was opened but the board could not be saved. Download a board backup to keep it.");
    localStorage.removeItem(key);
    const url=new URL(location.href);url.searchParams.delete("workshopGraph");url.searchParams.delete("new");history.replaceState(null,"",url);
    toast(label+". Your original experiment data stays in Data Studio. Move the selected graph into position.","ok");
    return true;
  }catch(e){toast(e.message||"The Data Studio graph transfer could not finish.","error");return false;}
}

/* ================= start-up ================= */
async function init() {
  $$("[data-ic]").forEach(s => { s.outerHTML = icon(s.dataset.ic); });
  if (innerWidth < 760) document.body.classList.add("bs-drawer-closed");
  app.editor = createEditor(app);
  app.render = app.editor.render;
  setAssetReadyHandler(() => app.render());
  setPhotoReadyHandler(() => app.render());
  bindTop(); bindDrawer(); bindProps();
  const params = new URLSearchParams(location.search);
  app.from = params.get("from") || "";
  await loadConfigs();
  await loadAssets();
  // Add the new project-specific diagrams to the SAME asset registry without changing existing assets or saves.
  try {
    const extra = (await import("./project-expansion-art.js?v=1")).default || [];
    for (const a of extra) if (a && a.id && !BY_ID.has(a.id)) {
      const item = Object.assign({ kind: "art" }, a);
      ART.push(item); BY_ID.set(item.id, item); DIAGRAM_IDS.push(item.id);
    }
  } catch(e) { console.warn("Optional project diagrams could not load."); }
  if (document.fonts && document.fonts.load) {
    await Promise.race([Promise.all(FONTS.map(f => document.fonts.load(`700 20px "${f.family}"`).catch(() => 0))), new Promise(r => setTimeout(r, 2500))]);
    document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", () => app.render());
  }
  app.ready = true;
  const boardId = params.get("board"), projectId = params.get("project"), custom = params.get("custom");
  let opened = false;
  if (boardId) opened = await app.openSaved(boardId);
  if (!opened && projectId) {
    const project = PROJECTS_LIST.find(p => p.id === projectId);
    if (project) {
      const existing = store.readIndex().filter(m => m.projectId === project.id).sort((a, b) => b.updated - a.updated)[0];
      if (existing && params.get("new") !== "1") opened = await app.openSaved(existing.id);
      if (!opened) { await app.startNew(project); opened = true; }
    } else toast("That project wasn't found. Pick a project to start.", "error");
  }
  if (!opened && custom) { await app.startNew(null, { customTitle: cleanText(custom, 120) }); opened = true; }
  if (!opened) {
    const recent = store.readIndex()[0];
    if (recent && params.get("start") !== "1") opened = await app.openSaved(recent.id);
  }
  document.body.classList.remove("bs-loading");
  $("#bs-loader").remove();
  if (!opened) { app.board = newBoard(null, {}); await openBoard(app.board, null); app.dirty = false; dialogs.startDialog(app, { first: true }); }
  else { const graphImported = await receiveWorkshopGraph(params); if (!graphImported) maybeTour(); }
  window.addEventListener("keydown", (e) => { if (e.key === "F1") { e.preventDefault(); startTour(app); } });
}
function maybeTour() {
  let seen = false; try { seen = localStorage.getItem("board-studio-tour") === "done"; } catch (e) {}
  if (!seen) setTimeout(() => dialogs.offerTour(app), 700);
}
app.maybeTour = maybeTour;
app.newBoard = newBoard;

if (document.getElementById("bs-stage")) init().catch(err => {
  console.error(err);
  const l = $("#bs-loader"); if (l) l.innerHTML = `<div class="bs-loader-card"><h1>Board Studio couldn't start</h1><p>Please reload the page. If it keeps happening, try another browser (Chrome works best).</p><p class="bs-d-note">${esc(err && err.message)}</p></div>`;
});
