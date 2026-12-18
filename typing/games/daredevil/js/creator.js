// Daredevil — Level Creator: project library, editor canvas, inspector, triggers, test and verification, sharing.
// All projects stay in this browser (localStorage 'daredevil.creator'). Nothing is uploaded or fetched.
import { Room, ROOM_W, ROOM_H } from './sim.js';
import { Renderer } from './render.js';
import { WORLDS } from './levels/index.js';
import { KINDS, KIND_LIST, WHEN, TEMPLATES, LIMITS, makeEnt, newId, cleanDraft, validateDraft, compile, smokeTest, playHash, verifyClear, checkVerified, encodeLevel, decodeLevel, fileJSON } from './levelcode.js';

const STORE_KEY = 'daredevil.creator';
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
let app = null;          // hooks from main.js
let smallNoted = false;   // the small-screen notice shows once per visit
let lib = null;          // { v, projects: { pid: { name, draft, updated, verified } }, tutorialSeen }
let cur = null;          // the open project
let R = null, cv = null, room = null;

// ------------------------------------------------------------------ library storage
function loadLib() {
  lib = { v: 1, projects: {}, tutorialSeen: false };
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (raw && raw.v === 1 && raw.projects && typeof raw.projects === 'object') {
      lib.tutorialSeen = !!raw.tutorialSeen;
      for (const [pid, p] of Object.entries(raw.projects)) {
        if (!/^p[0-9a-z]{1,16}$/.test(pid) || !p) continue;
        try { const d = cleanDraft(p.draft); lib.projects[pid] = { draft: d, updated: typeof p.updated === 'string' ? p.updated.slice(0, 30) : null, verified: p.verified && typeof p.verified === 'object' ? { hash: String(p.verified.hash), trace: String(p.verified.trace), frames: +p.verified.frames || 0, date: p.verified.date ? String(p.verified.date).slice(0, 30) : null } : null }; } catch (_) { /* a damaged project is skipped, never half-loaded */ }
      }
    }
  } catch (_) { /* unreadable: start empty, leave the stored text alone */ }
}
function saveLib() { try { localStorage.setItem(STORE_KEY, JSON.stringify(lib)); return true; } catch (_) { app.toast('Could not save: browser storage is full or blocked.'); return false; } }
const newPid = () => 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
// verification is re-simulated before it is shown; cache by room hash so the list stays fast
const verCache = new Map();
function isVerified(p) { if (!p?.verified) return false; const k = playHash(p.draft) + '|' + p.verified.trace.length; if (!verCache.has(k)) verCache.set(k, checkVerified(p.draft, p.verified)); return verCache.get(k); }

// ------------------------------------------------------------------ library screen
export function initCreator(hooks) { app = hooks; loadLib(); buildStatic(); }
export function openLibrary() {
  if (cur) closeEditor(true);
  app.setMode('creator');
  const list = $('#cr-list'); list.replaceChildren();
  const ps = Object.entries(lib.projects).sort((a, b) => String(b[1].updated).localeCompare(String(a[1].updated)));
  if (!ps.length) list.append(el('p', 'note', 'No rooms yet. Start from a blank room or a template below.'));
  for (const [pid, p] of ps) {
    const v = validateDraft(p.draft), ok = isVerified(p);
    const row = el('div', 'cr-row');
    const info = el('div'); info.append(el('b', null, p.draft.name), el('small', null, `${p.draft.ents.length} objects · ${p.draft.trig.length} triggers · ${p.updated ? new Date(p.updated).toLocaleString() : ''}`));
    const tag = el('span', 'tag' + (ok ? ' ok' : ''), ok ? 'Verified' : v.errors.length ? `${v.errors.length} problem${v.errors.length > 1 ? 's' : ''}` : 'Not verified');
    const open = el('button', 'btn small primary', 'Open'); open.onclick = () => openEditor(pid);
    const dup = el('button', 'btn small', 'Copy'); dup.onclick = () => { const id = newPid(); lib.projects[id] = { draft: structuredClone(p.draft), updated: new Date().toISOString(), verified: null }; lib.projects[id].draft.name = (p.draft.name + ' copy').slice(0, LIMITS.name); saveLib(); openLibrary(); };
    const del = el('button', 'btn small danger', 'Delete'); del.onclick = () => app.confirmBox(`Delete “${p.draft.name}”?`, 'This removes the room from this browser. It cannot be undone (a level code you copied earlier still works).', () => { delete lib.projects[pid]; saveLib(); openLibrary(); });
    const acts = el('div', 'cr-acts'); acts.append(open, dup, del);
    row.append(info, tag, acts); list.append(row);
  }
  const tl = $('#cr-templates'); tl.replaceChildren();
  for (const T of TEMPLATES) { const b = el('button', 'mode-card small'); b.append(el('b', null, T.name), el('span', 'mc-desc', T.desc)); b.onclick = () => { const id = newPid(); lib.projects[id] = { draft: T.make(), updated: new Date().toISOString(), verified: null }; saveLib(); openEditor(id); }; tl.append(b); }
  app.show('creator');
}

// ------------------------------------------------------------------ editor
const C = { band: '#22a99a', accent: '#f2802a', ink: '#17202c', trig: 'rgba(34,169,154,.16)', trigOn: 'rgba(242,128,42,.22)' };
function openEditor(pid) {
  const p = lib.projects[pid]; if (!p) return;
  cur = { pid, draft: structuredClone(p.draft), undo: [], redo: [], sel: new Set(), tool: 'select', trigSel: null, camX: 0, tab: 'object', grid: 20, drag: null, saved: true };
  app.setMode('editor'); app.show('editor');
  R = R || new Renderer(cv); fitCanvas();
  syncTop(); renderPalette(); changed({ keepInspector: false, noSave: true });
  if (!lib.tutorialSeen) { lib.tutorialSeen = true; saveLib(); tutorial(0); }
  else if (!smallNoted && (innerWidth < 900 || innerHeight < 520)) { smallNoted = true; app.toast('The Level Creator works best on a computer or tablet. Everything still works here.'); }
  setTimeout(() => cv.focus({ preventScroll: true }), 50);
}
export function reopenEditor() { if (!cur) return openLibrary(); app.setMode('editor'); app.show('editor'); fitCanvas(); changed({ noSave: true }); setTimeout(() => cv.focus({ preventScroll: true }), 50); }
function closeEditor(silent) { if (!cur) return; persist(); cur = null; $('#ed-tut').hidden = true; if (!silent) openLibrary(); }
export function editorBack() { if ($('#ed-tut').hidden === false) { $('#ed-tut').hidden = true; return; } closeEditor(false); }
function persist(manual) {
  if (!cur) return;
  const p = lib.projects[cur.pid]; p.draft = structuredClone(cur.draft); p.updated = new Date().toISOString();
  if (p.verified && p.verified.hash !== playHash(p.draft)) p.verified = null;   // gameplay changed: verification no longer applies
  if (saveLib()) { cur.saved = true; if (manual) { app.onSaved(); app.toast('Saved.'); } }
  status();
}
let autoT = 0;
function changed(o = {}) {
  if (!cur) return;
  try { room = new Room(compile(cur.draft)); } catch (_) { room = null; }
  if (!o.noSave) { cur.saved = false; clearTimeout(autoT); autoT = setTimeout(() => persist(), 700); }
  draw(); status();
  if (!o.keepInspector) renderInspector();
}
function mutate(fn, o) { cur.undo.push(JSON.stringify(cur.draft)); if (cur.undo.length > 100) cur.undo.shift(); cur.redo = []; fn(); changed(o); }
function undo() { if (!cur.undo.length) return; cur.redo.push(JSON.stringify(cur.draft)); cur.draft = JSON.parse(cur.undo.pop()); pruneSel(); syncTop(); changed(); }
function redo() { if (!cur.redo.length) return; cur.undo.push(JSON.stringify(cur.draft)); cur.draft = JSON.parse(cur.redo.pop()); pruneSel(); syncTop(); changed(); }
function pruneSel() { const ids = new Set(cur.draft.ents.map(e => e.id)); for (const id of [...cur.sel]) if (!ids.has(id)) cur.sel.delete(id); if (cur.trigSel && !cur.draft.trig.some(t => t.id === cur.trigSel)) cur.trigSel = null; }
const ent = id => cur.draft.ents.find(e => e.id === id);
const snapV = v => Math.round(v / cur.grid) * cur.grid;

function status() {
  if (!cur) return;
  const v = validateDraft(cur.draft), p = lib.projects[cur.pid];
  const ver = p.verified && p.verified.hash === playHash(cur.draft);
  $('#ed-status').textContent = `${cur.saved ? 'Saved' : 'Saving…'} · ${v.errors.length ? v.errors.length + ' problem' + (v.errors.length > 1 ? 's' : '') : ver ? 'Verified' : 'Not verified'}`;
  $('#ed-status').className = v.errors.length ? 'bad' : ver ? 'ok' : '';
  $('#ed-undo').disabled = !cur.undo.length; $('#ed-redo').disabled = !cur.redo.length;
}

// ---- static editor chrome (built once)
function buildStatic() {
  cv = $('#ed-canvas');
  $('#ed-theme').replaceChildren(...WORLDS.map(W => { const o = el('option', null, `Theme: ${W.name}`); o.value = W.id; return o; }));
  $('#ed-width').replaceChildren(...LIMITS.widths.map(w => { const o = el('option', null, w === 1280 ? 'One screen' : `${(w / 1280).toFixed(1).replace('.0', '')} screens wide`); o.value = w; return o; }));
  $('#ed-name').addEventListener('change', e => mutate(() => { cur.draft.name = e.target.value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, LIMITS.name) || 'Untitled room'; }, { keepInspector: true }));
  $('#ed-theme').addEventListener('change', e => mutate(() => { cur.draft.theme = +e.target.value; }));
  $('#ed-width').addEventListener('change', e => {
    const W = +e.target.value, far = cur.draft.ents.filter(x => x.x + x.w > W);
    const go = () => mutate(() => { const d = cur.draft, old = d.width; d.width = W;
      for (const x of d.ents) if (x.type === 'terrain' && x.x + x.w >= old - 1 && x.w >= old - 41) x.w = W - x.x;   // stretch full-width floors and ceilings
      for (const x of d.ents) if (x.type === 'terrain' && x.x === old - 40 && x.w === 40) x.x = W - 40;           // move the right wall
      d.ents = d.ents.filter(x => x.x < W); if (d.spawn.x > W - 60) d.spawn.x = 100; cur.camX = Math.min(cur.camX, W - ROOM_W); });
    if (far.length && W < cur.draft.width) app.confirmBox('Make the room narrower?', `${far.length} object(s) past the new edge will be removed or cut. You can undo this.`, () => { app.setMode('editor'); app.show('editor'); go(); syncTop(); }, () => syncTop());
    else go(); syncTop();
  });
  $('#ed-grid').addEventListener('change', e => { cur.grid = +e.target.value; draw(); });
  $('#ed-scroll').addEventListener('input', e => { cur.camX = +e.target.value; draw(); });
  $('#ed-undo').onclick = undo; $('#ed-redo').onclick = redo;
  $('#ed-test').onclick = test; $('#ed-save').onclick = () => persist(true);
  $('#ed-share').onclick = share; $('#ed-help').onclick = () => tutorial(0); $('#ed-close').onclick = () => closeEditor(false);
  $('#cr-import').onclick = () => importBox(); $('#cr-tutorial').onclick = () => { if (!Object.keys(lib.projects).length) { const id = newPid(); lib.projects[id] = { draft: TEMPLATES[0].make(), updated: new Date().toISOString(), verified: null }; saveLib(); openEditor(id); } else openEditor(Object.entries(lib.projects).sort((a, b) => String(b[1].updated).localeCompare(String(a[1].updated)))[0][0]); tutorial(0); };
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('resize', () => { if (cur) { fitCanvas(); draw(); } });
}
function syncTop() {
  const d = cur.draft;
  $('#ed-name').value = d.name; $('#ed-theme').value = d.theme; $('#ed-width').value = d.width; $('#ed-grid').value = cur.grid;
  const sc = $('#ed-scroll'); sc.hidden = d.width <= ROOM_W; sc.max = d.width - ROOM_W; sc.step = 40; cur.camX = Math.min(cur.camX, d.width - ROOM_W); sc.value = cur.camX;
}
function fitCanvas() { const r = cv.getBoundingClientRect(); if (!r.width) return; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * 9 / 16 * dpr); R.scale = cv.width / ROOM_W; }

// ---- palette
const TOOL_ICON = { select: '↖', terrain: '▬', spawn: '◉' };
function renderPalette() {
  const p = $('#ed-palette'); p.replaceChildren();
  const add = (tool, label, group) => {
    if (group && !p.querySelector(`[data-group="${group}"]`)) { const h = el('span', 'ed-group', group); h.dataset.group = group; p.append(h); }
    const b = el('button', 'ed-tool' + (cur.tool === tool ? ' on' : ''), label); b.dataset.tool = tool; b.setAttribute('aria-pressed', String(cur.tool === tool));
    b.title = tool === 'select' ? 'Select, move and resize (drag). Shift-click to select several.' : tool === 'terrain' ? 'Drag in the room to draw terrain.' : tool === 'spawn' ? 'Click to set where the runner starts.' : `Click in the room to place: ${label}`;
    b.onclick = () => { cur.tool = tool; renderPalette(); cv.focus({ preventScroll: true }); }; p.append(b);
  };
  add('select', 'Select'); add('terrain', 'Terrain', 'Build'); add('spawn', 'Start point');
  for (const k of KIND_LIST) if (k !== 'terrain') add(k, KINDS[k].name, KINDS[k].group);
  if (cur.tool === 'area') { const n = el('p', 'note', 'Drag in the room to draw the trigger area.'); p.prepend(n); }
}

// ---- canvas interaction
const toRoom = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * ROOM_W + cur.camX, y: (e.clientY - r.top) / r.height * ROOM_H }; };
const inRect = (p, r, pad = 0) => p.x >= r.x - pad && p.x <= r.x + r.w + pad && p.y >= r.y - pad && p.y <= r.y + r.h + pad;
function handles(e) {
  const K = KINDS[e.type], hs = [];
  if (K.size.includes('w')) hs.push({ k: 'w', x: e.x + e.w, y: e.y + e.h / 2 });
  if (K.size.includes('h')) hs.push({ k: 'h', x: e.x + e.w / 2, y: e.y + e.h });
  if (K.size === 'wh') hs.push({ k: 'wh', x: e.x + e.w, y: e.y + e.h });
  if (K.path) hs.push({ k: 'path', x: e.ex + e.w / 2, y: e.ey + e.h / 2 });
  return hs;
}
function hitEnt(p) {
  const es = cur.draft.ents;
  for (let i = es.length - 1; i >= 0; i--) if (es[i].type !== 'terrain' && inRect(p, es[i], 4)) return es[i];
  for (let i = es.length - 1; i >= 0; i--) if (es[i].type === 'terrain' && inRect(p, es[i])) return es[i];
  return null;
}
function down(e) {
  if (!cur || e.button > 0) return;
  cv.focus({ preventScroll: true }); cv.setPointerCapture(e.pointerId);
  const p = toRoom(e), snapshot = JSON.stringify(cur.draft);
  if (cur.tool === 'terrain' || cur.tool === 'area') { cur.drag = { kind: 'rect', x0: snapV(p.x), y0: snapV(p.y), x1: snapV(p.x), y1: snapV(p.y), snapshot }; return; }
  if (cur.tool === 'spawn') { mutate(() => { cur.draft.spawn = { x: snapV(p.x - 9), y: snapV(p.y - 12) }; }); cur.tool = 'select'; renderPalette(); return; }
  if (cur.tool !== 'select') {
    const K = KINDS[cur.tool], n = makeEnt(cur.draft, cur.tool, snapV(p.x - K.w / 2), snapV(p.y - K.h / 2));
    if (cur.draft.ents.length >= LIMITS.ents) return app.toast(`A room can hold ${LIMITS.ents} objects.`);
    if (cur.tool === 'exit' && cur.draft.ents.some(x => x.type === 'exit')) return app.toast('A room has one exit gate. Move the one you have.');
    dropToFloor(n);
    mutate(() => { cur.draft.ents.push(n); cur.sel = new Set([n.id]); cur.tab = 'object'; });
    if (!e.shiftKey) { cur.tool = 'select'; renderPalette(); }
    return;
  }
  // select tool: handles of a single selection first
  if (cur.sel.size === 1) { const s = ent([...cur.sel][0]); if (s) for (const h of handles(s)) if (Math.abs(p.x - h.x) < 12 && Math.abs(p.y - h.y) < 12) { cur.drag = { kind: 'handle', h: h.k, id: s.id, o: { ...s }, p, snapshot }; return; } }
  const sp = cur.draft.spawn;
  if (inRect(p, { x: sp.x, y: sp.y, w: 18, h: 24 }, 6)) { cur.drag = { kind: 'spawn', o: { ...sp }, p, snapshot }; return; }
  const hit = hitEnt(p);
  if (hit) {
    if (e.shiftKey) { cur.sel.has(hit.id) ? cur.sel.delete(hit.id) : cur.sel.add(hit.id); }
    else if (!cur.sel.has(hit.id)) cur.sel = new Set([hit.id]);
    cur.tab = 'object';
    cur.drag = { kind: 'move', p, orig: [...cur.sel].map(id => ({ ...ent(id) })), snapshot };
    draw(); renderInspector(); return;
  }
  if (!e.shiftKey) cur.sel.clear();
  cur.drag = { kind: 'marquee', x0: p.x, y0: p.y, x1: p.x, y1: p.y };
  draw(); renderInspector();
}
function move(e) {
  if (!cur || !cur.drag) { if (cur) hover(e); return; }
  const p = toRoom(e), g = cur.drag;
  if (g.kind === 'rect' || g.kind === 'marquee') { g.x1 = g.kind === 'rect' ? snapV(p.x) : p.x; g.y1 = g.kind === 'rect' ? snapV(p.y) : p.y; draw(); return; }
  const dx = snapV(p.x - g.p.x), dy = snapV(p.y - g.p.y);
  if (g.kind === 'move') for (const o of g.orig) { const x = ent(o.id); if (!x) continue; x.x = o.x + dx; x.y = o.y + dy; if (KINDS[x.type].path) { x.ex = o.ex + dx; x.ey = o.ey + dy; } }
  else if (g.kind === 'spawn') { cur.draft.spawn = { x: g.o.x + dx, y: g.o.y + dy }; }
  else if (g.kind === 'handle') {
    const x = ent(g.id);
    if (g.h.includes('w')) x.w = Math.max(cur.grid, g.o.w + dx);
    if (g.h.includes('h')) x.h = Math.max(cur.grid, g.o.h + dy);
    if (g.h === 'path') { x.ex = g.o.ex + dx; x.ey = g.o.ey + dy; }
  }
  try { room = new Room(compile(cur.draft)); } catch (_) { room = null; }
  draw();
}
function up(e) {
  if (!cur || !cur.drag) return;
  const g = cur.drag; cur.drag = null;
  if (g.kind === 'rect') {
    let x = Math.min(g.x0, g.x1), y = Math.min(g.y0, g.y1), w = Math.abs(g.x1 - g.x0), h = Math.abs(g.y1 - g.y0);
    if (cur.tool === 'terrain') { if (w < 10 || h < 10) { w = 160; h = 40; } mutate(() => { const n = { id: newId(cur.draft, 'terrain'), type: 'terrain', x, y, w, h }; cur.draft.ents.push(n); cur.sel = new Set([n.id]); }); }
    else { const t = cur.draft.trig.find(t => t.id === cur.trigSel); if (t && w >= 10 && h >= 10) mutate(() => { t.when.rect = [x, y, w, h]; cur.tab = 'triggers'; }); cur.tool = 'select'; renderPalette(); }
    return;
  }
  if (g.kind === 'marquee') {
    const r = { x: Math.min(g.x0, g.x1), y: Math.min(g.y0, g.y1), w: Math.abs(g.x1 - g.x0), h: Math.abs(g.y1 - g.y0) };
    if (r.w > 4 && r.h > 4) for (const x of cur.draft.ents) if (x.x >= r.x && x.y >= r.y && x.x + x.w <= r.x + r.w && x.y + x.h <= r.y + r.h) cur.sel.add(x.id);
    draw(); renderInspector(); return;
  }
  if (JSON.stringify(cur.draft) !== g.snapshot) { cur.undo.push(g.snapshot); cur.redo = []; changed(); } else draw();
}
// floor items settle onto the surface under them (within 80 u), so they do not float by accident
const FLOOR_KINDS = new Set(['exit', 'checkpoint', 'spikes', 'spring', 'plate', 'crate', 'lever', 'gate', 'roller', 'cylinder']);
function dropToFloor(n) {
  if (!FLOOR_KINDS.has(n.type) || (n.type === 'spikes' && n.dir === 'down')) return;
  let best = null;
  for (const t of cur.draft.ents) if ((t.type === 'terrain' || (t.type === 'block' && t.solid)) && t.x < n.x + n.w && t.x + t.w > n.x && t.y >= n.y + n.h - 30 && t.y <= n.y + n.h + 80 && (best == null || t.y < best)) best = t.y;
  if (best != null) n.y = best - n.h;
}
function hover(e) { const p = toRoom(e); cv.style.cursor = cur.tool !== 'select' ? 'crosshair' : hitEnt(p) ? 'move' : 'default'; }

// keyboard (main.js forwards keys while the editor is open). Returns true when handled.
export function editorKey(e) {
  if (!cur) return false;
  const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  const mod = e.ctrlKey || e.metaKey;
  if (e.code === 'Escape') { if (typing) { document.activeElement.blur(); return true; } if (cur.tool !== 'select') { cur.tool = 'select'; renderPalette(); return true; } if (cur.sel.size) { cur.sel.clear(); draw(); renderInspector(); return true; } return false; }
  if (typing) return true;
  if (mod && e.code === 'KeyZ') { e.preventDefault(); e.shiftKey ? redo() : undo(); return true; }
  if (mod && e.code === 'KeyY') { e.preventDefault(); redo(); return true; }
  if (mod && e.code === 'KeyS') { e.preventDefault(); persist(true); return true; }
  if (mod && e.code === 'KeyD') { e.preventDefault(); duplicate(); return true; }
  if (document.activeElement !== cv) return e.code === 'Space' ? false : true;
  if (e.code === 'Delete' || e.code === 'Backspace') { e.preventDefault(); remove(); return true; }
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  if (arrows[e.code] && cur.sel.size) { e.preventDefault(); const [dx, dy] = arrows[e.code], st = e.shiftKey ? cur.grid * 4 : cur.grid; mutate(() => { for (const id of cur.sel) { const x = ent(id); x.x += dx * st; x.y += dy * st; if (KINDS[x.type].path) { x.ex += dx * st; x.ey += dy * st; } } }); return true; }
  if (e.code === 'KeyT' && !mod) { test(); return true; }
  return true;
}
function duplicate() {
  if (!cur.sel.size) return;
  if (cur.draft.ents.length + cur.sel.size > LIMITS.ents) return app.toast(`A room can hold ${LIMITS.ents} objects.`);
  mutate(() => { const out = new Set(); for (const id of cur.sel) { const o = ent(id); if (!o || o.type === 'exit') continue; const c = { ...o, id: newId(cur.draft, o.type), x: o.x + cur.grid * 2, y: o.y + cur.grid * 2 }; if (KINDS[o.type].path) { c.ex += cur.grid * 2; c.ey += cur.grid * 2; } cur.draft.ents.push(c); out.add(c.id); } cur.sel = out; });
}
function remove() {
  if (!cur.sel.size) return;
  mutate(() => {
    cur.draft.ents = cur.draft.ents.filter(x => !cur.sel.has(x.id));
    // actions and watches pointing at removed objects go too, so the room stays valid
    for (const t of cur.draft.trig) t.do = t.do.filter(a => !cur.sel.has(a.t));
    cur.draft.trig = cur.draft.trig.filter(t => !(t.when.id && cur.sel.has(t.when.id)));
    cur.sel.clear(); pruneSel();
  });
}

// ---- drawing: the real renderer for the room, then editor overlays
function draw() {
  if (!cur || !R) return;
  const pal = (WORLDS[cur.draft.theme - 1] || WORLDS[0]).palette, g = R.g, s = R.scale, d = cur.draft;
  if (room) R.draw(room, 1, pal, 0, { snap: true, camX: cur.camX });
  else { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = pal.bg; g.fillRect(0, 0, cv.width, cv.height); }
  g.setTransform(s, 0, 0, s, -cur.camX * s, 0);
  // grid
  g.strokeStyle = 'rgba(23,32,44,.07)'; g.lineWidth = 1 / s; g.beginPath();
  for (let x = Math.floor(cur.camX / 40) * 40; x <= cur.camX + ROOM_W; x += 40) { g.moveTo(x, 0); g.lineTo(x, ROOM_H); }
  for (let y = 0; y <= ROOM_H; y += 40) { g.moveTo(cur.camX, y); g.lineTo(cur.camX + ROOM_W, y); }
  g.stroke();
  // trigger areas and their connections
  const centre = o => ({ x: o.x + o.w / 2, y: o.y + o.h / 2 });
  for (const t of d.trig) {
    const on = t.id === cur.trigSel, w = t.when;
    let from = null;
    if (w.rect) { const [x, y, ww, hh] = w.rect; g.fillStyle = on ? C.trigOn : C.trig; g.fillRect(x, y, ww, hh); g.strokeStyle = on ? C.accent : C.band; g.lineWidth = 2; g.setLineDash([8, 6]); g.strokeRect(x, y, ww, hh); g.setLineDash([]); from = { x: x + ww / 2, y: y + hh / 2 };
      g.fillStyle = on ? C.accent : C.band; g.font = '700 14px system-ui, sans-serif'; g.fillText(t.id, x + 6, y + 18); }
    else if (w.id && ent(w.id)) from = centre(ent(w.id));
    else if (w.type === 'event') { const src = d.ents.find(e => KINDS[e.type].emits && KINDS[e.type].emits(e.id).includes(w.name)); if (src) from = centre(src); }
    if (from) for (const a of t.do) { const o = a.t && ent(a.t); if (!o) continue; const to = centre(o); g.strokeStyle = on ? C.accent : 'rgba(34,169,154,.7)'; g.lineWidth = on ? 3 : 2; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(to.x, to.y); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(to.x, to.y, 5, 0, 7); g.fillStyle = g.strokeStyle; g.fill(); }
  }
  // objects: outlines for anything hidden, fake or tiny, labels for things triggers can point at
  for (const e of d.ents) {
    const K = KINDS[e.type];
    if (K.path) { g.strokeStyle = C.band; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(e.x + e.w / 2, e.y + e.h / 2); g.lineTo(e.ex + e.w / 2, e.ey + e.h / 2); g.stroke(); g.strokeRect(e.ex, e.ey, e.w, e.h); g.setLineDash([]); }
    if (e.hidden || e.solid === false || e.type === 'phase') { g.strokeStyle = C.ink; g.globalAlpha = .55; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(e.x, e.y, e.w, e.h); g.setLineDash([]); g.globalAlpha = 1;
      g.fillStyle = C.ink; g.font = '700 12px system-ui, sans-serif'; g.fillText(e.hidden ? 'hidden' : e.solid === false ? 'fake' : 'phase ' + e.group, e.x + 4, e.y - 5); }
    if (K.acts || K.emits) { g.fillStyle = 'rgba(23,32,44,.75)'; g.font = '700 12px system-ui, sans-serif'; g.fillText(e.id, e.x, e.y + e.h + 14); }
  }
  // start point
  const sp = d.spawn; g.strokeStyle = C.accent; g.lineWidth = 2; g.strokeRect(sp.x - 3, sp.y - 3, 24, 30); g.fillStyle = C.accent; g.font = '800 12px system-ui, sans-serif'; g.fillText('START', sp.x - 6, sp.y - 8);
  // selection
  for (const id of cur.sel) {
    const e = ent(id); if (!e) continue;
    g.strokeStyle = C.accent; g.lineWidth = 3; g.strokeRect(e.x - 2, e.y - 2, e.w + 4, e.h + 4);
    if (cur.sel.size === 1) for (const h of handles(e)) { g.fillStyle = '#fff'; g.strokeStyle = C.accent; g.lineWidth = 2; g.beginPath(); g.rect(h.x - 7, h.y - 7, 14, 14); g.fill(); g.stroke(); }
  }
  // drag rectangles
  const gd = cur.drag;
  if (gd && (gd.kind === 'rect' || gd.kind === 'marquee')) { const x = Math.min(gd.x0, gd.x1), y = Math.min(gd.y0, gd.y1); g.strokeStyle = cur.tool === 'area' ? C.band : C.accent; g.lineWidth = 2; g.setLineDash([6, 4]); g.strokeRect(x, y, Math.abs(gd.x1 - gd.x0), Math.abs(gd.y1 - gd.y0)); g.setLineDash([]); }
  // the start camera: what the runner sees first in a wide room
  if (d.width > ROOM_W) { const c0 = Math.max(0, Math.min(d.width - ROOM_W, sp.x - ROOM_W * 0.4)); g.strokeStyle = 'rgba(242,128,42,.55)'; g.lineWidth = 3; g.setLineDash([12, 8]); g.strokeRect(c0 + 2, 2, ROOM_W - 4, ROOM_H - 4); g.setLineDash([]); }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// ---- inspector
function renderInspector() {
  if (!cur) return;
  const tabs = $('#ed-tabs'); tabs.replaceChildren();
  for (const [k, n] of [['object', 'Object'], ['triggers', `Triggers (${cur.draft.trig.length})`], ['room', 'Room']]) { const b = el('button', null, n); b.role = 'tab'; b.setAttribute('aria-selected', String(cur.tab === k)); b.onclick = () => { cur.tab = k; renderInspector(); }; tabs.append(b); }
  const box = $('#ed-inspector'); box.replaceChildren();
  ({ object: inspObject, triggers: inspTriggers, room: inspRoom })[cur.tab](box);
}
function field(label, input) { const l = el('label', 'ed-field'); l.append(el('span', null, label), input); return l; }
function numIn(v, min, max, step, onset) { const i = el('input'); i.type = 'number'; i.min = min; i.max = max; i.step = step; i.value = v; i.addEventListener('change', () => { let x = +i.value; if (!Number.isFinite(x)) x = +min; x = Math.min(max, Math.max(min, x)); i.value = x; onset(x); }); return i; }
function selIn(v, opts, onset) { const s = el('select'); for (const [val, lab] of opts) { const o = el('option', null, lab); o.value = val; s.append(o); } s.value = v; s.addEventListener('change', () => onset(s.value)); return s; }
function chk(v, onset) { const c = el('input'); c.type = 'checkbox'; c.checked = !!v; c.addEventListener('change', () => onset(c.checked)); return c; }
function inspObject(box) {
  if (!cur.sel.size) { box.append(el('p', 'note', 'Pick a tool on the left and click the room to place it, or select something to edit it. Drag to move; drag the white squares to resize. Delete removes, Ctrl/Cmd+D duplicates, arrow keys nudge.')); return; }
  if (cur.sel.size > 1) {
    box.append(el('h3', null, `${cur.sel.size} objects selected`));
    const r = el('div', 'menu row'); const a = el('button', 'btn small', 'Duplicate'); a.onclick = duplicate; const b = el('button', 'btn small danger', 'Delete'); b.onclick = remove; r.append(a, b); box.append(r); return;
  }
  const e = ent([...cur.sel][0]); if (!e) return;
  const K = KINDS[e.type], set = (k, v) => mutate(() => { e[k] = v; }, { keepInspector: true });
  box.append(el('h3', null, K.name), el('p', 'ed-id', 'id: ' + e.id));
  const pos = el('div', 'ed-grid2');
  pos.append(field('x', numIn(e.x, -40, cur.draft.width + 40, cur.grid, v => set('x', v))), field('y', numIn(e.y, -40, ROOM_H + 40, cur.grid, v => set('y', v))));
  if (K.size.includes('w')) pos.append(field('width', numIn(e.w, 10, cur.draft.width, cur.grid, v => set('w', v))));
  if (K.size.includes('h')) pos.append(field('height', numIn(e.h, 10, ROOM_H, cur.grid, v => set('h', v))));
  if (K.path) pos.append(field('end x', numIn(e.ex, -40, cur.draft.width + 40, cur.grid, v => set('ex', v))), field('end y', numIn(e.ey, -40, ROOM_H + 40, cur.grid, v => set('ey', v))));
  box.append(pos);
  for (const f of K.f) {
    if (f.kind === 'num') box.append(field(`${f.label} (${f.min}–${f.max})`, numIn(e[f.k], f.min, f.max, f.step, v => set(f.k, v))));
    else if (f.kind === 'bool') { const l = el('label', 'tog'); l.append(chk(e[f.k], v => set(f.k, v)), document.createTextNode(' ' + f.label)); box.append(l); }
    else box.append(field(f.label, selIn(e[f.k], f.opts.map(o => [o, o]), v => set(f.k, v))));
  }
  if (K.emits) box.append(el('p', 'note', 'Sends events: ' + K.emits(e.id).join(', ') + '. Use them in a trigger’s “Event or switch” condition.'));
  const users = cur.draft.trig.filter(t => t.when.id === e.id || t.do.some(a => a.t === e.id)).map(t => t.id);
  if (users.length) box.append(el('p', 'note', 'Used by: ' + users.join(', ')));
  const r = el('div', 'menu row');
  if (K.acts || K.emits || WHEN.landOn.obj.includes(e.type)) { const t = el('button', 'btn small', K.acts ? 'New trigger for this' : 'New trigger from this'); t.onclick = () => newTrigger(e); r.append(t); }
  if (e.type !== 'exit') { const a = el('button', 'btn small', 'Duplicate'); a.onclick = duplicate; r.append(a); }
  const b = el('button', 'btn small danger', 'Delete'); b.onclick = remove; r.append(b); box.append(r);
}
function newTrigger(forEnt) {
  if (cur.draft.trig.length >= LIMITS.trig) return app.toast(`A room can hold ${LIMITS.trig} triggers.`);
  mutate(() => {
    const t = { id: newId(cur.draft, 'trig'), when: { type: 'enter' }, do: [], rearm: false };
    if (forEnt) {
      const K = KINDS[forEnt.type];
      if (forEnt.type === 'plate') t.when = { type: 'press', id: forEnt.id };
      else if (forEnt.type === 'lever') t.when = { type: 'event', name: 'on:' + forEnt.id };
      else if (K.acts) t.do.push({ t: forEnt.id, a: K.acts[0], d: 0 });
      else t.when = { type: 'landOn', id: forEnt.id };
    }
    cur.draft.trig.push(t); cur.trigSel = t.id; cur.tab = 'triggers';
  });
}
function inspTriggers(box) {
  const d = cur.draft;
  const list = el('div', 'ed-triglist');
  for (const t of d.trig) { const b = el('button', 'ed-trig' + (t.id === cur.trigSel ? ' on' : ''), `${t.id} · ${WHEN[t.when.type]?.name || '?'} → ${t.do.length} action${t.do.length === 1 ? '' : 's'}`); b.onclick = () => { cur.trigSel = t.id; renderInspector(); draw(); }; list.append(b); }
  const nb = el('button', 'btn small', '+ New trigger'); nb.onclick = () => newTrigger(null);
  box.append(list, nb);
  const t = d.trig.find(x => x.id === cur.trigSel);
  if (!t) { box.append(el('p', 'note', 'A trigger is “when this happens, do that”. Pick a condition, then add actions: open a door, release a ball, flip the room’s phase, or send an event that other triggers listen for.')); return; }
  const set = (fn, keep = false) => mutate(fn, { keepInspector: keep });
  const w = t.when, spec = WHEN[w.type];
  box.append(el('h3', null, 'Trigger ' + t.id));
  box.append(field('When', selIn(w.type, Object.entries(WHEN).map(([k, v]) => [k, v.name]), v => set(() => { const keep = w.rect; t.when = { type: v }; if (WHEN[v].area && keep) t.when.rect = keep; if (v === 'stand') t.when.time = 1; if (v === 'time') { t.when.at = 3; t.rearm = false; } if (v === 'event') t.when.name = ''; }))));
  if (spec.area) {
    const r = el('div', 'menu row');
    r.append(el('span', 'note', w.rect ? `Area ${w.rect.join(', ')}` : w.type === 'jump' || w.type === 'land' ? 'Anywhere in the room' : 'No area yet'));
    const da = el('button', 'btn small', 'Draw area'); da.onclick = () => { cur.tool = 'area'; renderPalette(); cv.focus(); app.toast('Drag in the room to draw the area.'); }; r.append(da);
    if (w.rect && (w.type === 'jump' || w.type === 'land')) { const c = el('button', 'btn small', 'Anywhere'); c.onclick = () => set(() => { delete w.rect; }); r.append(c); }
    box.append(r);
    if (w.type === 'enter') {
      box.append(field('Moving', selIn(String(w.dir ?? 0), [['0', 'Either way'], ['1', 'Rightwards only'], ['-1', 'Leftwards only']], v => set(() => { if (v === '0') delete w.dir; else w.dir = +v; }, true))));
      const l = el('label', 'tog'); l.append(chk(w.grounded, v => set(() => { if (v) w.grounded = true; else delete w.grounded; }, true)), document.createTextNode(' Only while on the ground')); box.append(l);
    }
    if (w.type === 'stand') box.append(field('Seconds standing still (0.2–10)', numIn(w.time ?? 1, 0.2, 10, 0.1, v => set(() => { w.time = v; }, true))));
  }
  if (spec.obj) { const opts = d.ents.filter(e => spec.obj.includes(e.type)).map(e => [e.id, `${e.id} (${KINDS[e.type].name})`]); box.append(field('Object', selIn(w.id ?? '', [['', '— choose —'], ...opts], v => set(() => { w.id = v || undefined; })))); }
  if (spec.event) {
    const names = [...new Set([...d.ents.flatMap(e => KINDS[e.type].emits ? KINDS[e.type].emits(e.id) : []), ...d.trig.flatMap(x => x.do.filter(a => a.emit).map(a => a.emit))])];
    const i = el('input'); i.value = w.name || ''; i.setAttribute('list', 'ed-events'); i.maxLength = 24; i.placeholder = 'on:lev1';
    const dl = el('datalist'); dl.id = 'ed-events'; for (const n of names) { const o = el('option'); o.value = n; dl.append(o); }
    i.addEventListener('change', () => set(() => { w.name = i.value.toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 24); }));
    box.append(field('Event name', i), dl);
  }
  if (spec.timer) box.append(field(`After how many seconds (0–${LIMITS.timer})`, numIn(w.at ?? 3, 0, LIMITS.timer, 0.5, v => set(() => { w.at = v; }, true))));
  if (!spec.timer) { const l = el('label', 'tog'); l.append(chk(t.rearm, v => set(() => { t.rearm = v; }, true)), document.createTextNode(' Can fire again (otherwise once per attempt)')); box.append(l); }
  const others = d.trig.filter(x => x !== t).map(x => [x.id, 'after ' + x.id]);
  box.append(field('Only', selIn(t.ifFired ?? '', [['', 'any time'], ...others], v => set(() => { if (v) t.ifFired = v; else delete t.ifFired; }, true))));
  // actions
  box.append(el('h4', null, 'Do'));
  const targets = [...d.ents.filter(e => KINDS[e.type].acts).map(e => [e.id, `${e.id} (${KINDS[e.type].name})`]), ['@phase', 'Room phase'], ['@emit', 'Send an event']];
  t.do.forEach((a, i) => {
    const row = el('div', 'ed-act');
    const tgt = a.emit !== undefined ? '@emit' : a.t;
    row.append(selIn(tgt ?? '', [['', '— target —'], ...targets], v => set(() => { if (v === '@emit') { delete a.t; delete a.a; a.emit = 'go'; } else { delete a.emit; a.t = v; a.a = v === '@phase' ? 'toggle' : KINDS[ent(v).type].acts[0]; delete a.p; } })));
    if (a.emit !== undefined) { const e2 = el('input'); e2.value = a.emit; e2.maxLength = 24; e2.setAttribute('aria-label', 'Event to send'); e2.addEventListener('change', () => set(() => { a.emit = e2.value.toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 24); })); row.append(e2); }
    else if (a.t === '@phase') row.append(el('span', 'note', 'switch a ↔ b'));
    else if (a.t && ent(a.t)) {
      row.append(selIn(a.a, KINDS[ent(a.t).type].acts.map(x => [x, x]), v => set(() => { a.a = v; if (v !== 'open') delete a.p; })));
    }
    if (row.children.length < 2) row.append(el('span'));
    const x = el('button', 'btn small', '×'); x.setAttribute('aria-label', 'Remove action'); x.title = 'Remove action'; x.onclick = () => set(() => { t.do.splice(i, 1); }); row.append(x);
    row.append(field('Delay (s)', numIn(a.d ?? 0, 0, LIMITS.delay, 0.1, v => set(() => { a.d = v; }, true))));
    if (a.t && ent(a.t)?.type === 'gate' && a.a === 'open') row.append(field('Close after (s, 0 = stays open)', numIn(a.p?.time ?? 0, 0, LIMITS.delay, 0.5, v => set(() => { if (v) a.p = { time: v }; else delete a.p; }, true))));
    box.append(row);
  });
  const r = el('div', 'menu row');
  const add = el('button', 'btn small', '+ Action'); add.disabled = t.do.length >= LIMITS.actions; add.onclick = () => set(() => { t.do.push({ t: '', a: '', d: 0 }); });
  const del = el('button', 'btn small danger', 'Delete trigger'); del.onclick = () => set(() => { d.trig = d.trig.filter(x => x !== t); for (const x of d.trig) if (x.ifFired === t.id) delete x.ifFired; cur.trigSel = null; });
  r.append(add, del); box.append(r);
  box.append(el('p', 'note', 'Delays are in seconds. Lines on the room show what each trigger affects.'));
}
function inspRoom(box) {
  const d = cur.draft, v = validateDraft(d), p = lib.projects[cur.pid], ver = p.verified && p.verified.hash === playHash(d);
  box.append(el('h3', null, d.name));
  box.append(el('p', 'note', `${d.ents.length}/${LIMITS.ents} objects · ${d.trig.length}/${LIMITS.trig} triggers · ${d.width}×${d.height}`));
  const st = el('p', 'ed-ver ' + (ver ? 'ok' : ''), ver ? `Verified: you cleared it from the start${p.verified.frames ? ' in ' + (p.verified.frames / 60).toFixed(2) + ' s' : ''}.` : 'Not verified. Test it and clear it in one go from the start to verify it. Any change to the layout or triggers clears verification.');
  box.append(st);
  if (v.errors.length) { box.append(el('h4', null, 'Problems (must fix)')); const ul = el('ul', 'ed-errs'); for (const x of v.errors) ul.append(el('li', null, x)); box.append(ul); }
  if (v.warnings.length) { box.append(el('h4', null, 'Notes')); const ul = el('ul', 'ed-warn'); for (const x of v.warnings) ul.append(el('li', null, x)); box.append(ul); }
  if (!v.errors.length && !v.warnings.length) box.append(el('p', 'note', 'No problems found.'));
  const r = el('div', 'menu row');
  for (const [lab, fn] of [['Test', test], ['Save', () => persist(true)], ['Share code…', share], ['Download file', download]]) { const b = el('button', 'btn small', lab); b.onclick = fn; r.append(b); }
  box.append(r);
}

// ---- test and verification
function test() {
  if (!cur) return;
  const v = validateDraft(cur.draft);
  if (v.errors.length) { cur.tab = 'room'; renderInspector(); app.toast(`Fix ${v.errors.length} problem${v.errors.length > 1 ? 's' : ''} first.`); return; }
  if (!smokeTest(cur.draft)) { app.toast('This room could not be built.'); return; }
  persist();
  app.startTest(compile(cur.draft), cur.draft.name);
}
// Called by main.js when a test run reaches the gate. Returns what the results screen should say.
export function testFinished(frames, fromStart) {
  const p = lib.projects[cur.pid];
  if (!fromStart) return { verified: false, note: 'Cleared from a checkpoint. To verify, clear it in one go from the start.' };
  const rec = verifyClear(cur.draft, frames);
  if (!rec) return { verified: false, note: 'The clear could not be replayed exactly, so it does not verify the room.' };
  const first = !(p.verified && p.verified.hash === rec.hash);
  if (!p.verified || p.verified.hash !== rec.hash || rec.frames < p.verified.frames) p.verified = rec;
  verCache.clear(); saveLib(); status();
  return { verified: true, first, note: `Verified: an independent replay of your inputs reached the gate (${(rec.frames / 60).toFixed(2)} s).` };
}

// ---- sharing: level codes and files (copied by the player; nothing is sent anywhere)
function share() {
  if (!cur) return;
  const v = validateDraft(cur.draft);
  if (v.errors.length) { cur.tab = 'room'; renderInspector(); app.toast('Fix the problems before sharing.'); return; }
  persist();
  const p = lib.projects[cur.pid], code = encodeLevel(cur.draft, p.verified);
  codeBox({ title: 'Share this room', note: `Copy this level code and give it to someone; they paste it into Level Creator → Import. ${isVerified(p) ? 'It includes your verified clear, which their game re-checks.' : 'It is not verified yet.'} ${code.length} characters.`, text: code, readOnly: true, go: ['Copy', async (t, msg) => { t.select(); try { await navigator.clipboard.writeText(t.value); msg('Copied.'); } catch (_) { msg('Select the text and copy it (Ctrl/Cmd + C).'); } }], extra: ['Download file', download], back: reopenEditor });
}
function download() {
  if (!cur) return; const v = validateDraft(cur.draft); if (v.errors.length) { app.toast('Fix the problems first.'); return; }
  const blob = new Blob([fileJSON(cur.draft, lib.projects[cur.pid].verified)], { type: 'application/json' });
  const a = el('a'); a.href = URL.createObjectURL(blob); a.download = (cur.draft.name.replace(/[^a-z0-9 _-]/gi, '').trim().replace(/\s+/g, '-') || 'room') + '.daredevil.json';
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importBox() {
  codeBox({ title: 'Import a room', note: 'Paste a level code (it starts with DD1.) or choose a .daredevil.json file. The room is checked before it is added; nothing in it can run code.', text: '', readOnly: false,
    go: ['Import', (t, msg) => doImport(t.value, msg)], file: true, back: openLibrary });
}
function doImport(text, msg) {
  const r = decodeLevel(text); if (r.error) { msg(r.error); return; }
  const id = newPid(); if (Object.values(lib.projects).some(p => p.draft.name === r.draft.name)) r.draft.name = (r.draft.name.slice(0, LIMITS.name - 11) + ' (imported)');
  lib.projects[id] = { draft: r.draft, updated: new Date().toISOString(), verified: r.verified };
  saveLib(); verCache.clear();
  app.toast(r.verified ? 'Imported: verified (its recorded clear replayed on this device).' : r.claimed ? 'Imported, not verified: its recorded clear did not replay.' : 'Imported. Not verified yet.');
  openLibrary();
}
let codeBack = null;
function codeBox({ title, note, text, readOnly, go, extra, file, back }) {
  app.setMode('edcode'); codeBack = back;
  $('#ec-title').textContent = title; $('#ec-note').textContent = note; $('#ec-msg').textContent = '';
  const t = $('#ec-text'); t.value = text; t.readOnly = readOnly;
  const msg = m => { $('#ec-msg').textContent = m; };
  $('#ec-go').textContent = go[0]; $('#ec-go').onclick = () => go[1](t, msg);
  $('#ec-extra').hidden = !extra; if (extra) { $('#ec-extra').textContent = extra[0]; $('#ec-extra').onclick = extra[1]; }
  $('#ec-file').hidden = !file;
  $('#ec-fileinput').onchange = e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; if (f.size > LIMITS.codeChars * 2) { msg('That file is too large to be a Daredevil room.'); return; } f.text().then(s => { t.value = s.trim().slice(0, LIMITS.codeChars + 10); msg('File loaded. Press Import.'); }, () => msg('The file could not be read.')); };
  $('#ec-close').onclick = () => closeCode();
  app.show('edcode'); setTimeout(() => (readOnly ? $('#ec-go') : t).focus(), 40);
}
export function closeCode() { const b = codeBack; codeBack = null; (b || openLibrary)(); }

// ---- beginner tutorial
const TUT = [
  ['Welcome to the Level Creator', 'The tools on the left place things; the panel on the right edits them. This short tour takes a minute. You can reopen it with the ? button.'],
  ['Build the shape', 'Choose Terrain and drag in the room to draw floors and walls. Choose Select to move things (drag) and resize them (drag the white squares).'],
  ['Start and finish', 'Every room needs one Start point (orange box) and one Exit gate. Use the Start point tool to move where the runner begins.'],
  ['Hazards and machines', 'Place spikes, crumbling floors, pistons or moving platforms, then tune them in the Object panel: speeds, delays, directions.'],
  ['Make it surprising', 'Triggers make things happen: “when the runner enters this area, release the ball”. Select an object and press “New trigger for this”, then Draw area.'],
  ['Test and verify', 'Press Test to play it. Clear it in one go from the start and it becomes Verified. Changing the layout later clears verification.'],
  ['Share', 'Share gives you a level code to copy. Someone else pastes it into Import. Rooms stay on this device unless you copy the code yourself.'],
];
function tutorial(i) {
  const box = $('#ed-tut');
  if (i >= TUT.length) { box.hidden = true; cv?.focus(); return; }
  box.replaceChildren(el('p', 'kicker', `Tutorial ${i + 1} of ${TUT.length}`), el('h3', null, TUT[i][0]), el('p', null, TUT[i][1]));
  const r = el('div', 'menu row'); const n = el('button', 'btn small primary', i === TUT.length - 1 ? 'Done' : 'Next'); n.onclick = () => tutorial(i + 1);
  const s = el('button', 'btn small', 'Close'); s.onclick = () => tutorial(TUT.length); r.append(n, s); box.append(r); box.hidden = false; setTimeout(() => n.focus(), 30);
}

export const creatorQA = () => ({ lib, cur, test, persist, mutate, draw, doImport, share, undo, redo });
