/* =========================================================
   Board Studio — the editing canvas
   View (zoom/pan), selection, drag / resize / rotate with smart
   guides and snapping, marquee select, inline typing, keyboard
   shortcuts, and undo/redo history.
   ========================================================= */
import { BOARD, PANELS, FOLDS, SAFE_MARGIN, clone, uid } from "./model.js?v=3";
import { icon } from "./icons.js?v=3";
import { renderBoard, drawObject, hit, aabb, corners } from "./render.js?v=3";

const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) && !(el.tagName === "INPUT" && /^(button|checkbox|radio|range|color|file)$/.test(el.type));

export function createEditor(app) {
  const wrap = document.getElementById("bs-stage");
  const canvas = document.getElementById("bs-canvas");
  const overlay = document.getElementById("bs-overlay");
  const ctx = canvas.getContext("2d");
  const view = { ppi: 10, ox: 40, oy: 40, fitPpi: 10, w: 800, h: 600, dpr: 1 };
  const guides = Object.assign({ grid: false, snap: true, margins: false, folds: true, rulers: true, smart: true }, readGuides());
  let raf = 0, live = [], drag = null, spaceDown = false, editing = null;

  function readGuides() { try { return JSON.parse(localStorage.getItem("board-studio-guides") || "{}"); } catch (e) { return {}; } }
  function saveGuides() { try { localStorage.setItem("board-studio-guides", JSON.stringify(guides)); } catch (e) {} }

  /* ---------- view ---------- */
  function resize() {
    const r = wrap.getBoundingClientRect();
    view.dpr = Math.min(2.5, window.devicePixelRatio || 1);
    view.w = Math.max(50, r.width); view.h = Math.max(50, r.height);
    canvas.width = Math.round(view.w * view.dpr); canvas.height = Math.round(view.h * view.dpr);
    canvas.style.width = view.w + "px"; canvas.style.height = view.h + "px";
    const margin = view.w < 600 ? 22 : 56;
    view.fitPpi = Math.max(2, Math.min((view.w - margin * 2) / BOARD.w, (view.h - margin * 2) / BOARD.h));
    render();
  }
  function fit() {
    view.ppi = view.fitPpi;
    view.ox = (view.w - BOARD.w * view.ppi) / 2; view.oy = (view.h - BOARD.h * view.ppi) / 2 + (guides.rulers ? 6 : 0);
    render(); app.onZoom && app.onZoom();
  }
  function zoomAt(factor, sx = view.w / 2, sy = view.h / 2) {
    const np = Math.max(view.fitPpi * 0.4, Math.min(view.fitPpi * 8, view.ppi * factor));
    const bx = (sx - view.ox) / view.ppi, by = (sy - view.oy) / view.ppi;
    view.ppi = np; view.ox = sx - bx * np; view.oy = sy - by * np;
    render(); app.onZoom && app.onZoom();
  }
  const zoomPercent = () => Math.round(view.ppi / view.fitPpi * 100);
  function toBoard(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - view.ox) / view.ppi, (e.clientY - r.top - view.oy) / view.ppi]; }
  function focusObject(o) {
    const b = aabb(o), cx = (b.x + b.x2) / 2, cy = (b.y + b.y2) / 2;
    const want = Math.min(view.fitPpi * 3, Math.max(view.fitPpi, Math.min((view.w * 0.6) / (b.x2 - b.x), (view.h * 0.6) / (b.y2 - b.y))));
    view.ppi = want; view.ox = view.w / 2 - cx * want; view.oy = view.h / 2 - cy * want;
    render(); app.onZoom && app.onZoom();
  }
  function viewCenter() { return [Math.max(2, Math.min(BOARD.w - 2, (view.w / 2 - view.ox) / view.ppi)), Math.max(2, Math.min(BOARD.h - 2, (view.h / 2 - view.oy) / view.ppi))]; }

  /* ---------- render ---------- */
  function render() { if (!raf) raf = requestAnimationFrame(draw); }
  function draw() {
    raf = 0;
    const board = app.board; if (!board) return;
    ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    ctx.clearRect(0, 0, view.w, view.h);
    const filled = app.filledSections ? app.filledSections() : null;
    const skip = editing ? new Set() : null;
    renderBoard(ctx, board, view.ppi, view.ox, view.oy, { editor: true, boardShadow: true, guides, hints: app.hints, filled, skip, noHints: false });
    drawOverlay();
  }

  /* ---------- selection overlay (DOM) ---------- */
  function drawOverlay() {
    const sel = app.selected();
    let html = "";
    const single = sel.length === 1 ? sel[0] : null;
    for (const o of sel) {
      const sx = view.ox + o.x * view.ppi, sy = view.oy + o.y * view.ppi, w = o.w * view.ppi, h = o.h * view.ppi;
      const can = app.canTransform(o);
      html += `<div class="bs-sel${o.locked ? " locked" : ""}${!can ? " fixed" : ""}" style="left:${sx}px;top:${sy}px;width:${w}px;height:${h}px;transform:rotate(${o.rot || 0}deg)" data-id="${o.id}">`;
      if (single && can && !o.locked) {
        for (const d of ["nw", "n", "ne", "e", "se", "s", "sw", "w"]) html += `<span class="bs-h bs-h-${d}" data-h="${d}" aria-hidden="true"></span>`;
        html += `<span class="bs-h bs-rot" data-h="rot" aria-hidden="true"></span>`;
      }
      if (o.locked) html += `<span class="bs-lock-badge" aria-hidden="true">${icon("lock")}</span>`;
      html += `</div>`;
    }
    if (sel.length > 1) {
      const bs = sel.map(aabb), x = Math.min(...bs.map(b => b.x)), y = Math.min(...bs.map(b => b.y)), x2 = Math.max(...bs.map(b => b.x2)), y2 = Math.max(...bs.map(b => b.y2));
      html += `<div class="bs-sel-group" style="left:${view.ox + x * view.ppi}px;top:${view.oy + y * view.ppi}px;width:${(x2 - x) * view.ppi}px;height:${(y2 - y) * view.ppi}px"></div>`;
    }
    for (const g of live) html += g.v != null ? `<div class="bs-guide v" style="left:${view.ox + g.v * view.ppi}px"></div>` : `<div class="bs-guide hz" style="top:${view.oy + g.h * view.ppi}px"></div>`;
    if (drag && drag.kind === "marquee") {
      const x = Math.min(drag.sx, drag.cx), y = Math.min(drag.sy, drag.cy);
      html += `<div class="bs-marquee" style="left:${x}px;top:${y}px;width:${Math.abs(drag.cx - drag.sx)}px;height:${Math.abs(drag.cy - drag.sy)}px"></div>`;
    }
    if (single && drag && (drag.kind === "move" || drag.kind === "resize" || drag.kind === "rotate")) {
      const sx = view.ox + (single.x + single.w / 2) * view.ppi, sy = view.oy + (single.y + single.h) * view.ppi + 18;
      const txt = drag.kind === "rotate" ? Math.round(single.rot) + "°" : drag.kind === "resize" ? `${single.w.toFixed(1)} × ${single.h.toFixed(1)} in.` : `${single.x.toFixed(1)}, ${single.y.toFixed(1)} in.`;
      html += `<div class="bs-measure" style="left:${sx}px;top:${sy}px">${txt}</div>`;
    }
    overlay.innerHTML = html;
  }

  /* ---------- hit testing ---------- */
  function topAt(px, py) {
    const objs = app.board.objects;
    for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i]; if (!o.hidden && hit(o, px, py)) return o; }
    return null;
  }
  const groupOf = (o) => o.groupId ? app.board.objects.filter(x => x.groupId === o.groupId) : [o];

  /* ---------- snapping ---------- */
  function snapLines(exclude) {
    const xs = [0, BOARD.w, BOARD.w / 2, ...FOLDS], ys = [0, BOARD.h, BOARD.h / 2, SAFE_MARGIN, BOARD.h - SAFE_MARGIN];
    PANELS.forEach(p => { xs.push(p.x + p.w / 2, p.x + SAFE_MARGIN, p.x + p.w - SAFE_MARGIN); });
    for (const o of app.board.objects) {
      if (exclude.has(o.id) || o.hidden) continue;
      const b = aabb(o); xs.push(b.x, b.x2, (b.x + b.x2) / 2); ys.push(b.y, b.y2, (b.y + b.y2) / 2);
    }
    return { xs, ys };
  }
  function snapMove(dx, dy, start, lines) {
    live = [];
    const b = start.box, tol = 7 / view.ppi;
    let nx = dx, ny = dy;
    if (guides.smart) {
      let best = null;
      for (const cand of [b.x + dx, b.x2 + dx, (b.x + b.x2) / 2 + dx]) for (const L of lines.xs) { const d = L - cand; if (Math.abs(d) < tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, L }; }
      if (best) { nx = dx + best.d; live.push({ v: best.L }); }
      let bestY = null;
      for (const cand of [b.y + dy, b.y2 + dy, (b.y + b.y2) / 2 + dy]) for (const L of lines.ys) { const d = L - cand; if (Math.abs(d) < tol && (!bestY || Math.abs(d) < Math.abs(bestY.d))) bestY = { d, L }; }
      if (bestY) { ny = dy + bestY.d; live.push({ h: bestY.L }); }
      if (best && bestY) return [nx, ny];
    }
    if (guides.snap) {
      const step = 0.25;
      if (!live.some(g => g.v != null)) nx = Math.round((b.x + dx) / step) * step - b.x;
      if (!live.some(g => g.h != null)) ny = Math.round((b.y + dy) / step) * step - b.y;
    }
    return [nx, ny];
  }

  /* ---------- pointer handling ---------- */
  const pointers = new Map();
  function onDown(e) {
    if (editing) commitEdit();
    if (e.button === 2) return;
    wrap.focus({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture && overlay.setPointerCapture && wrap.setPointerCapture(e.pointerId);
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      drag = { kind: "pinch", d0: Math.hypot(a.x - b.x, a.y - b.y), ppi0: view.ppi, mid: [(a.x + b.x) / 2, (a.y + b.y) / 2], ox: view.ox, oy: view.oy };
      return;
    }
    const r = canvas.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    const [px, py] = toBoard(e);
    const handle = e.target.closest && e.target.closest("[data-h]");
    const sel = app.selected();
    if (handle && sel.length === 1) {
      const o = sel[0];
      drag = { kind: handle.dataset.h === "rot" ? "rotate" : "resize", dir: handle.dataset.h, o, o0: clone(o), sx, sy, moved: false };
      e.preventDefault(); return;
    }
    if (e.button === 1 || spaceDown) { drag = { kind: "pan", sx, sy, ox: view.ox, oy: view.oy }; wrap.classList.add("panning"); e.preventDefault(); return; }
    const o = topAt(px, py);
    if (o) {
      let ids = new Set(app.selection);
      const grp = groupOf(o).map(x => x.id);
      if (e.shiftKey || e.metaKey || e.ctrlKey) { const has = ids.has(o.id); grp.forEach(id => has ? ids.delete(id) : ids.add(id)); }
      else if (!ids.has(o.id)) ids = new Set(grp);
      app.select([...ids]);
      const moving = app.selected().filter(x => app.canTransform(x) && !x.locked);
      if (moving.length && !(e.shiftKey && !ids.has(o.id))) {
        const bs = moving.map(aabb);
        drag = { kind: "move", px, py, items: moving.map(x => ({ o: x, x: x.x, y: x.y })), box: { x: Math.min(...bs.map(b => b.x)), y: Math.min(...bs.map(b => b.y)), x2: Math.max(...bs.map(b => b.x2)), y2: Math.max(...bs.map(b => b.y2)) }, lines: snapLines(new Set(moving.map(x => x.id))), moved: false, sx, sy };
      } else if (moving.length === 0 && app.selected().some(x => !app.canTransform(x))) {
        drag = { kind: "noop", sx, sy, warned: false, o };
      }
      e.preventDefault();
    } else {
      if (e.pointerType === "touch") drag = { kind: "pan", sx, sy, ox: view.ox, oy: view.oy };
      else { drag = { kind: "marquee", sx, sy, cx: sx, cy: sy, add: e.shiftKey, base: new Set(e.shiftKey ? app.selection : []) }; if (!e.shiftKey) app.select([]); }
    }
  }
  function onMove(e) {
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    const r = canvas.getBoundingClientRect();
    const sx = e.clientX - r.left, sy = e.clientY - r.top;
    if (drag.kind === "pinch" && pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      const np = Math.max(view.fitPpi * 0.4, Math.min(view.fitPpi * 8, drag.ppi0 * d / drag.d0));
      const mx = drag.mid[0] - r.left, my = drag.mid[1] - r.top;
      const bx = (mx - drag.ox) / drag.ppi0, by = (my - drag.oy) / drag.ppi0;
      view.ppi = np; view.ox = mx - bx * np; view.oy = my - by * np; render(); app.onZoom && app.onZoom(); return;
    }
    if (drag.kind === "pan") { view.ox = drag.ox + sx - drag.sx; view.oy = drag.oy + sy - drag.sy; render(); return; }
    if (drag.kind === "marquee") {
      drag.cx = sx; drag.cy = sy;
      const x0 = (Math.min(drag.sx, sx) - view.ox) / view.ppi, x1 = (Math.max(drag.sx, sx) - view.ox) / view.ppi;
      const y0 = (Math.min(drag.sy, sy) - view.oy) / view.ppi, y1 = (Math.max(drag.sy, sy) - view.oy) / view.ppi;
      const ids = new Set(drag.base);
      app.board.objects.forEach(o => { if (o.hidden) return; const b = aabb(o); if (b.x >= x0 && b.x2 <= x1 && b.y >= y0 && b.y2 <= y1) groupOf(o).forEach(g => ids.add(g.id)); });
      app.select([...ids], true); render(); return;
    }
    if (drag.kind === "noop") {
      if (!drag.warned && Math.hypot(sx - drag.sx, sy - drag.sy) > 6) { drag.warned = true; app.explainFixed(drag.o); }
      return;
    }
    const [px, py] = toBoard(e);
    if (drag.kind === "move") {
      if (!drag.moved && Math.hypot(sx - drag.sx, sy - drag.sy) < 3) return;
      drag.moved = true;
      let dx = px - drag.px, dy = py - drag.py;
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      [dx, dy] = e.altKey ? [dx, dy] : snapMove(dx, dy, drag, drag.lines);
      drag.items.forEach(it => { it.o.x = it.x + dx; it.o.y = it.y + dy; });
      render(); return;
    }
    if (drag.kind === "rotate") {
      const o = drag.o, cx = o.x + o.w / 2, cy = o.y + o.h / 2;
      let a = Math.atan2(py - cy, px - cx) * 180 / Math.PI + 90;
      if (e.shiftKey) a = Math.round(a / 15) * 15;
      else { const near = Math.round(a / 45) * 45; if (Math.abs(near - a) < 4) a = near; }
      a = ((a + 540) % 360) - 180;
      o.rot = Math.round(a * 10) / 10; drag.moved = true; render(); app.refreshProps(true); return;
    }
    if (drag.kind === "resize") {
      const o = drag.o, o0 = drag.o0, dir = drag.dir;
      const dX = dir.includes("e") ? 1 : dir.includes("w") ? -1 : 0, dY = dir.includes("s") ? 1 : dir.includes("n") ? -1 : 0;
      const a = (o0.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
      const cx0 = o0.x + o0.w / 2, cy0 = o0.y + o0.h / 2;
      const lx = (px - cx0) * c + (py - cy0) * s, ly = -(px - cx0) * s + (py - cy0) * c;
      const min = 0.3;
      let nw = dX ? Math.max(min, lx * dX + o0.w / 2) : o0.w, nh = dY ? Math.max(min, ly * dY + o0.h / 2) : o0.h;
      if (guides.snap && !e.altKey && !o0.rot) { const st = 0.25; if (dX) nw = Math.max(min, Math.round(nw / st) * st); if (dY) nh = Math.max(min, Math.round(nh / st) * st); }
      const keep = app.keepsRatio(o) ? !e.shiftKey : e.shiftKey;
      if (keep && dX && dY) { const k = Math.max(nw / o0.w, nh / o0.h); nw = o0.w * k; nh = o0.h * k; }
      const ax = -dX * o0.w / 2, ay = -dY * o0.h / 2;
      const lcx = dX ? ax + dX * nw / 2 : 0, lcy = dY ? ay + dY * nh / 2 : 0;
      const wcx = cx0 + lcx * c - lcy * s, wcy = cy0 + lcx * s + lcy * c;
      o.w = nw; o.h = nh; o.x = wcx - nw / 2; o.y = wcy - nh / 2; drag.moved = true;
      render(); app.refreshProps(true);
    }
  }
  function onUp(e) {
    pointers.delete(e.pointerId);
    wrap.classList.remove("panning");
    if (!drag) return;
    const d = drag; drag = null; live = [];
    if (d.kind === "pinch") { if (pointers.size === 1) { /* finish gesture */ } render(); return; }
    if ((d.kind === "move" || d.kind === "resize" || d.kind === "rotate") && d.moved) { app.commit(d.kind === "move" ? "Move" : d.kind === "resize" ? "Resize" : "Rotate"); app.emit("object-moved"); }
    render(); app.refreshProps();
  }
  function onDbl(e) {
    const [px, py] = toBoard(e);
    const o = topAt(px, py);
    if (o && (o.type === "text" || o.type === "section")) startEdit(o);
    else if (o && o.type === "chart") app.openChart(o);
    else if (o && o.type === "photo") app.pickPhotoFor(o);
  }

  /* ---------- inline typing ---------- */
  function startEdit(o) {
    commitEdit();
    app.select([o.id]);
    const b = aabb(o);
    const ta = document.createElement("textarea");
    ta.className = "bs-inline";
    const field = o.type === "text" ? "text" : (o.key === "title" ? "heading" : "body");
    ta.value = o[field] || "";
    ta.setAttribute("aria-label", o.type === "text" ? "Type your text" : (o.key === "title" ? "Project title" : "Text for " + (o.heading || "section")));
    const pt = o.type === "text" ? o.size : o.key === "title" ? Math.min(60, o._fitPt || o.style.headingSize) : o.style.bodySize;
    const px = Math.max(13, Math.min(28, pt / 72 * view.ppi));
    const top = view.oy + b.y * view.ppi + (o.type === "section" && o.key !== "title" ? Math.min(b.y2 - b.y, o.style.headingSize / 72 * 1.7) * view.ppi : 0);
    Object.assign(ta.style, { left: Math.max(4, view.ox + b.x * view.ppi) + "px", top: Math.max(4, top) + "px", width: Math.max(180, (b.x2 - b.x) * view.ppi) + "px", height: Math.max(90, (b.y2 - b.y) * view.ppi - (top - (view.oy + b.y * view.ppi))) + "px", fontSize: px + "px", fontFamily: `"${o.type === "text" ? o.font : (o.key === "title" ? o.style.headingFont : o.style.bodyFont)}", sans-serif` });
    wrap.appendChild(ta);
    editing = { o, field, ta, before: ta.value };
    ta.addEventListener("input", () => { o[field] = ta.value.slice(0, 6000); render(); });
    ta.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { ev.preventDefault(); commitEdit(); wrap.focus(); } ev.stopPropagation(); });
    ta.addEventListener("blur", () => setTimeout(commitEdit, 0));
    ta.focus(); ta.select();
  }
  function commitEdit() {
    if (!editing) return;
    const e = editing; editing = null;
    e.ta.remove();
    if (e.o[e.field] !== e.before) { app.commit("Type"); app.emit("text-changed"); }
    app.refreshProps(); render();
  }

  /* ---------- keyboard ---------- */
  function onKey(e) {
    if (e.key === " " && !isTyping(e.target)) { if (wrap.contains(document.activeElement) || document.activeElement === document.body) { spaceDown = true; wrap.classList.add("can-pan"); } }
    if (isTyping(e.target)) return;
    if (document.querySelector("dialog[open], .bs3, .bs-tour-card")) { if (!document.querySelector(".bs-tour-card")) return; }
    const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    if (mod && k === "z" && !e.shiftKey) { e.preventDefault(); app.undo(); return; }
    if ((mod && k === "z" && e.shiftKey) || (mod && k === "y")) { e.preventDefault(); app.redo(); return; }
    if (mod && k === "s") { e.preventDefault(); app.saveNow(true); return; }
    if (mod && k === "a") { e.preventDefault(); app.select(app.board.objects.filter(o => !o.hidden).map(o => o.id)); return; }
    if (mod && k === "c") { if (app.selection.size) { e.preventDefault(); app.copy(); } return; }
    if (mod && k === "x") { if (app.selection.size) { e.preventDefault(); app.copy(); app.removeSelected(); } return; }
    if (mod && k === "v") { e.preventDefault(); app.paste(); return; }
    if (mod && k === "d") { e.preventDefault(); app.duplicate(); return; }
    if (mod && k === "g") { e.preventDefault(); e.shiftKey ? app.ungroup() : app.group(); return; }
    if (mod && (k === "=" || k === "+")) { e.preventDefault(); zoomAt(1.2); return; }
    if (mod && k === "-") { e.preventDefault(); zoomAt(1 / 1.2); return; }
    if (mod && k === "0") { e.preventDefault(); fit(); return; }
    if (!app.selection.size) return;
    if (k === "delete" || k === "backspace") { e.preventDefault(); app.removeSelected(); return; }
    if (k === "escape") { app.select([]); return; }
    if (k === "enter") { const s = app.selected(); if (s.length === 1 && (s[0].type === "text" || s[0].type === "section")) { e.preventDefault(); startEdit(s[0]); } return; }
    if (k === "tab" && wrap.contains(document.activeElement)) { e.preventDefault(); app.cycleSelection(e.shiftKey ? -1 : 1); return; }
    const arrows = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
    if (arrows) {
      e.preventDefault();
      const step = e.shiftKey ? 1 : 0.1;
      const items = app.selected().filter(o => app.canTransform(o) && !o.locked);
      if (!items.length) { app.explainFixed(app.selected()[0]); return; }
      items.forEach(o => { o.x += arrows[0] * step; o.y += arrows[1] * step; });
      render(); app.commitSoon("Nudge"); app.refreshProps(true);
    }
  }
  function onKeyUp(e) { if (e.key === " ") { spaceDown = false; wrap.classList.remove("can-pan"); } }

  /* ---------- drop from drawers ---------- */
  wrap.addEventListener("dragover", e => { if (e.dataTransfer && [...e.dataTransfer.types].includes("application/x-board-item")) { e.preventDefault(); e.dataTransfer.dropEffect = "copy"; } });
  wrap.addEventListener("drop", e => {
    const data = e.dataTransfer && e.dataTransfer.getData("application/x-board-item");
    if (!data) return;
    e.preventDefault();
    const [px, py] = toBoard(e);
    try { app.dropItem(JSON.parse(data), px, py); } catch (err) {}
  });

  wrap.addEventListener("pointerdown", onDown);
  wrap.addEventListener("pointermove", onMove);
  wrap.addEventListener("pointerup", onUp);
  wrap.addEventListener("pointercancel", onUp);
  wrap.addEventListener("dblclick", onDbl);
  wrap.addEventListener("wheel", e => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(Math.exp(-e.deltaY * 0.0022), e.clientX - r.left, e.clientY - r.top);
    else { view.ox -= e.shiftKey ? e.deltaY : e.deltaX; view.oy -= e.shiftKey ? 0 : e.deltaY; render(); }
  }, { passive: false });
  wrap.addEventListener("contextmenu", e => { e.preventDefault(); const [px, py] = toBoard(e); const o = topAt(px, py); if (o && !app.selection.has(o.id)) app.select(groupOf(o).map(x => x.id)); app.contextMenu(e.clientX, e.clientY); });
  document.addEventListener("keydown", onKey);
  document.addEventListener("keyup", onKeyUp);
  if ("ResizeObserver" in window) new ResizeObserver(() => { const keep = zoomPercent(); const c = viewCenter(); resize(); if (app.ready) { view.ppi = view.fitPpi * keep / 100; view.ox = view.w / 2 - c[0] * view.ppi; view.oy = view.h / 2 - c[1] * view.ppi; render(); } }).observe(wrap);
  else window.addEventListener("resize", resize);
  resize();

  return {
    view, guides, render, fit, zoomAt, zoomPercent, focusObject, viewCenter, startEdit, commitEdit, saveGuides,
    get editing() { return editing; }
  };
}
