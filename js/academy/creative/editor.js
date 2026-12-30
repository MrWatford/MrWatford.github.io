/* Watford Creative Studio — the editor screen (canvas, tools, panels, layers, menus).
   var ed = WCS.editor(element, {
     key: "lesson-3",            where the project is saved on this device (IndexedDB)
     name: "my-photo",           file name for downloads
     start: function () -> doc,  the starting project (also used by "Start over")
     tools: [..], show: [..],    which tools / setting groups beginners see (leave out for everything)
     restart: true,              forget the saved copy and begin again
     onChange: fn                called after every change (and once when ready)
   });
   ed.ready is a Promise. ed.doc() gives the live project. ed.exports lists downloads. ed.used lists things tried. */
(function () {
  "use strict";
  var E = window.WCS, A = window.WCSAssets;
  var TOOLS = [
    { id: "move", name: "Move", key: "V", hint: "Click something to choose it. Drag to move it. Drag a corner to resize.", d: "M12 2v20M2 12h20M12 2l-3 3M12 2l3 3M12 22l-3-3M12 22l3-3M2 12l3-3M2 12l3 3M22 12l-3-3M22 12l-3 3" },
    { id: "hand", name: "Pan", key: "H", hint: "Drag to slide around the canvas when you are zoomed in.", d: "M7 12V6a1.500 1.500 0 0 1 3 0v5M10 10V4a1.500 1.500 0 0 1 3 0v6M13 10V5a1.500 1.500 0 0 1 3 0v7M16 9a1.500 1.500 0 0 1 3 0v6c0 4-2.500 7-6.500 7-3 0-4.500-1.500-6-4l-3-5c-.7-1.500 1.200-2.600 2.300-1.400L7 13" },
    { id: "crop", name: "Crop", key: "C", hint: "Drag the corners of the box around the part you want to keep. Then choose Apply crop.", d: "M6 1v17h17M1 6h17v17" },
    { id: "text", name: "Text", key: "T", hint: "Type your words in the panel. Drag the text to move it.", d: "M4 5h16M12 5v15M8.500 20h7M4 5v3M20 5v3" },
    { id: "shapes", name: "Shapes", key: "S", hint: "Pick a shape, icon, or decoration to add it.", d: "M3 3h9v9H3zM21 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0z" },
    { id: "library", name: "Pictures", key: "P", hint: "Pick a picture to add it to your project.", d: "M3 4h18v16H3zM3 17l5-6 4 4 3-3 6 6M16 8.500h.01" },
    { id: "cutout", name: "Cut out", key: "B", hint: "Click the background color to make it see-through. Fix mistakes with the brushes.", d: "M6 3a3 3 0 1 1 0 6 3 3 0 1 1 0-6zM6 15a3 3 0 1 1 0 6 3 3 0 1 1 0-6zM8.500 8L21 18M8.500 16L21 6" },
    { id: "spots", name: "Fix spots", key: "F", hint: "Make the circle a little bigger than the spot. Then click the spot.", d: "M4 14l10-10a4 4 0 0 1 6 6L10 20a4 4 0 0 1-6-6zM9 9l6 6M11 12h.01M13 10h.01" }
  ];
  var SWATCH = ["#ffffff", "#d9dee7", "#8a94a6", "#1c2333", "#000000", "#d93025", "#ff8a12", "#ffcf3f", "#2e7d4a", "#7ed08f", "#0f6c8c", "#2f6fc4", "#7fd1ff", "#6b3fd6", "#c2185b", "#6b4423"];
  var SLIDERS = {
    light: ["Light", [["exposure", "Exposure"], ["brightness", "Brightness"], ["contrast", "Contrast"]]],
    color: ["Color", [["saturation", "Saturation"], ["warmth", "Warmth"], ["tint", "Tint (green to pink)"]]],
    effects: ["Effects", [["gray", "Black and white", 0], ["sepia", "Sepia (old brown)", 0], ["blur", "Blur", 0], ["sharpen", "Sharpen", 0]]]
  };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function svgIcon(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  var I = { undo: "M8 4L3 9l5 5M3 9h11a6 6 0 0 1 0 12h-4", redo: "M16 4l5 5-5 5M21 9H10a6 6 0 0 0 0 12h4", eye: "M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12zM12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z", eyeoff: "M3 3l18 18M10 5.300A11 11 0 0 1 12 5c6.500 0 10.500 7 10.500 7a18 18 0 0 1-3.300 4M6.500 6.800A17 17 0 0 0 1.500 12S5.500 19 12 19c1.800 0 3.400-.5 4.800-1.300", up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", copy: "M8 8h12v12H8zM4 16V4h12", trash: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6", lock: "M6 11h12v10H6zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11", unlock: "M6 11h12v10H6zM8.500 11V7.500a3.500 3.500 0 0 1 6.800-1.200" };
  function artUrl(id) { var a = A.art[id]; return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + a.w + " " + a.h + '">' + a.svg + "</svg>"); }
  function shapeSvg(k) {
    if (k.indexOf("icon-") === 0) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + A.icons[k.slice(5)].d + '" fill="currentColor"/></svg>';
    var c = E.canvas(68, 52), x = c.getContext("2d"); x.translate(34, 26); x.fillStyle = "#24405f"; x.fill(E.shapePath(k, 58, k === "pill" || k === "ribbon" || k === "film" ? 26 : k === "arrow" ? 34 : 44));
    return '<img alt="" src="' + c.toDataURL() + '">';
  }
  E.artUrl = artUrl;
  E.download = function (blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
  E.openPicture = function (file) {       // reads a picture from this computer; shrinks very big ones so the editor stays quick
    return new Promise(function (ok, no) {
      if (!file || !/^image\/(png|jpeg|webp|gif|bmp)$/.test(file.type)) return no(new Error("Choose a picture file (PNG, JPEG, or WebP)."));
      if (file.size > 40e6) return no(new Error("That picture is too large. Try one under 40 MB."));
      var url = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(url); no(new Error("That picture couldn't be opened.")); };
      im.onload = function () {
        var k = Math.min(1, E.MAX / Math.max(im.naturalWidth, im.naturalHeight)), c = E.canvas(im.naturalWidth * k, im.naturalHeight * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        ok({ src: E.addUserImage(file.type === "image/jpeg" ? c.toDataURL("image/jpeg", .9) : c.toDataURL("image/png")), w: c.width, h: c.height, name: "My picture" });
      };
      im.src = url;
    });
  };

  E.editor = function (host, opts) {
    opts = opts || {};
    var doc = null, sel = null, tool = "move", undo = [], redo = [], last = "", original = "", comp = null, raf = 0;
    var view = { s: 1, x: 0, y: 0, fit: true }, guides = [], drag = null, crop = null, compare = false, cursor = null, full = false, all = !opts.tools && !opts.show, snap = true;
    var cut = { mode: "color", tol: 18, all: false, size: 40 }, spot = { size: 44 }, ratio = 0, libTab = "photos", sideTab = "edit", saveT = 0, saveMsg = "", dead = false;
    var ed = { exports: [], used: {} };

    var root = document.createElement("div"); root.className = "cs";
    root.innerHTML =
      '<div class="cs-top"><div class="cs-g"><button type="button" class="cs-b ic" data-a="undo" aria-label="Undo" title="Undo (Ctrl+Z)">' + svgIcon(I.undo) + '</button><button type="button" class="cs-b ic" data-a="redo" aria-label="Redo" title="Redo (Ctrl+Y)">' + svgIcon(I.redo) + "</button></div>" +
      '<div class="cs-g"><button type="button" class="cs-b ic" data-a="out" aria-label="Zoom out">−</button><button type="button" class="cs-b cs-zoom" data-a="fit" title="Fit the canvas in the window">100%</button><button type="button" class="cs-b ic" data-a="in" aria-label="Zoom in">+</button></div>' +
      '<button type="button" class="cs-b" data-a="compare" aria-pressed="false">Before / After</button><span class="cs-sp"></span>' +
      (all ? "" : '<button type="button" class="cs-b" data-a="all" aria-pressed="false" title="Show every tool and setting">All tools</button>') +
      '<div class="cs-menu"><button type="button" class="cs-b" data-a="menu" aria-expanded="false">Project ▾</button><div class="cs-pop" hidden>' +
      (opts.lesson ? "" : '<button type="button" data-a="new">New project…</button>') + '<button type="button" data-a="savefile">Save project file</button><button type="button" data-a="openfile">Open project file…</button><button type="button" data-a="startover">Start over…</button><button type="button" data-a="about">Where is my work saved?</button></div></div>' +
      '<button type="button" class="cs-b" data-a="full" aria-pressed="false">Full screen</button><button type="button" class="cs-b cs-main-b" data-a="export">Export picture</button></div>' +
      '<div class="cs-body"><div class="cs-tools" role="toolbar" aria-label="Tools" aria-orientation="vertical"></div>' +
      '<div class="cs-stage"><canvas class="cs-canvas" tabindex="0" role="img" aria-label="Canvas. Use the Layers list to choose a layer, then the arrow keys to move it."></canvas><div class="cs-labels" hidden><span>Before</span><span>After</span></div><p class="cs-hint"></p></div>' +
      '<div class="cs-side"><div class="cs-tabs" role="tablist"><button type="button" role="tab" data-t="edit">Settings</button><button type="button" role="tab" data-t="layers">Layers</button></div><div class="cs-panel" role="tabpanel"></div></div></div>' +
      '<div class="cs-status"><span class="cs-size"></span><span class="cs-saved" role="status" aria-live="polite"></span></div><div class="cs-modal" hidden></div><input type="file" class="cs-file" hidden>';
    host.appendChild(root);
    var $ = function (q) { return root.querySelector(q); };
    var cv = $(".cs-canvas"), stage = $(".cs-stage"), panel = $(".cs-panel"), toolsEl = $(".cs-tools"), modal = $(".cs-modal"), fileIn = $(".cs-file"), ctx = cv.getContext("2d");
    if (opts.top) root.insertBefore(opts.top, $(".cs-body"));

    function layer() { return sel ? doc.layers.filter(function (l) { return l.id === sel; })[0] || null : null; }
    function used(k) { ed.used[k] = (ed.used[k] || 0) + 1; }
    function has(t) { return all || !opts.tools || opts.tools.indexOf(t) >= 0; }
    function shows(s) { return all || !opts.show || opts.show.indexOf(s) >= 0; }

    /* ---------- history + saving ---------- */
    function commit(quiet) {
      var s = JSON.stringify(doc);
      if (s !== last) { undo.push(last); if (undo.length > 80) undo.shift(); redo = []; last = s; saveSoon(); }
      if (!quiet) panels();
      render(); changed();
    }
    function changed() { buttons(); if (opts.onChange) opts.onChange(ed); }
    function step(from, to, name) {
      if (!from.length) return;
      to.push(last); last = from.pop(); doc = JSON.parse(last); crop = null;
      if (tool === "crop") startCrop();
      if (!layer()) sel = null;
      used(name); saveSoon(); if (view.fit) fit(); panels(); render(); changed();
    }
    function saveSoon() { clearTimeout(saveT); saveMsg = "Saving…"; status(); saveT = setTimeout(save, 700); }
    function save() {
      clearTimeout(saveT);
      if (!opts.key || !doc) return Promise.resolve();
      var c = E.compose(doc, { scale: Math.min(1, 240 / Math.max(doc.w, doc.h)) });
      return E.store.put(opts.key, E.pack(doc, { title: ed.title || opts.title || "My project", exports: ed.exports, used: ed.used, at: Date.now(), thumb: c.toDataURL("image/png"), original: original })).then(function () { saveMsg = "✓ Saved on this device"; status(); }, function () { saveMsg = "Couldn't save here. Use Project → Save project file."; status(); });
    }
    function status() {
      if (!doc) return;
      $(".cs-size").textContent = "Canvas: " + doc.w + " × " + doc.h + " pixels • " + doc.layers.length + (doc.layers.length === 1 ? " layer" : " layers");
      $(".cs-saved").textContent = saveMsg;
    }
    function buttons() {
      $('[data-a="undo"]').disabled = !undo.length; $('[data-a="redo"]').disabled = !redo.length;
      $('[data-a="compare"]').setAttribute("aria-pressed", compare);
      status();
    }

    /* ---------- drawing the stage ---------- */
    function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
    function sizeStage() {
      var w = stage.clientWidth, h = stage.clientHeight, k = dpr();
      if (!w || !h) return;
      if (cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); if (view.fit) fit(); }
      render();
    }
    function fit() {
      var w = stage.clientWidth, h = stage.clientHeight, p = w < 500 ? 18 : 34;
      if (!w || !doc) return;
      view.s = Math.max(.05, Math.min((w - p * 2) / doc.w, (h - p * 2 - 14) / doc.h, 3)); view.x = (w - doc.w * view.s) / 2; view.y = (h - doc.h * view.s) / 2; view.fit = true;
    }
    function zoom(f, cx, cy) {
      var s = E.clamp(view.s * f, .05, 8); if (cx == null) { cx = stage.clientWidth / 2; cy = stage.clientHeight / 2; }
      view.x = cx - (cx - view.x) * s / view.s; view.y = cy - (cy - view.y) * s / view.s; view.s = s; view.fit = false; used("zoom"); render(); changed();
    }
    function render() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }
    function checker(x, y, w, h) {
      ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = "#cfd6e0";
      for (var r = 0; r * 10 < h; r++) for (var c = r % 2; c * 10 < w; c += 2) ctx.fillRect(x + c * 10, y + r * 10, 10, 10);
      ctx.restore();
    }
    function onStage(x, y) { return { x: view.x + x * view.s, y: view.y + y * view.s }; }
    function paint() {
      if (!doc || dead) return;
      var k = dpr(), W = cv.width / k, H = cv.height / k;
      ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
      $(".cs-zoom").textContent = Math.round(view.s * 100) + "%";
      $(".cs-labels").hidden = !compare;
      if (compare) {
        var od = JSON.parse(original);
        [od, doc].forEach(function (d, i) {
          var c = E.compose(d), s = Math.min((W / 2 - 24) / d.w, (H - 70) / d.h), w = d.w * s, h = d.h * s, x = W / 4 + i * W / 2 - w / 2, y = (H - h) / 2 + 6;
          checker(x, y, w, h); ctx.imageSmoothingQuality = "high"; ctx.drawImage(c, x, y, w, h);
        });
        return;
      }
      if (!comp || comp.width !== doc.w || comp.height !== doc.h) comp = E.canvas(doc.w, doc.h);
      E.compose(doc, { into: comp });
      var x = view.x, y = view.y, w = doc.w * view.s, h = doc.h * view.s;
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 18; ctx.fillStyle = "#fff"; ctx.fillRect(x, y, w, h); ctx.restore();
      checker(Math.max(0, x), Math.max(0, y), Math.min(W, x + w) - Math.max(0, x), Math.min(H, y + h) - Math.max(0, y));
      ctx.imageSmoothingEnabled = view.s < 3; ctx.imageSmoothingQuality = "high"; ctx.drawImage(comp, x, y, w, h); ctx.imageSmoothingEnabled = true;
      guides.forEach(function (g) { ctx.strokeStyle = "#ff2fa0"; ctx.lineWidth = 1.5; ctx.beginPath(); if (g.v != null) { ctx.moveTo(x + g.v * view.s, y); ctx.lineTo(x + g.v * view.s, y + h); } else { ctx.moveTo(x, y + g.h * view.s); ctx.lineTo(x + w, y + g.h * view.s); } ctx.stroke(); });
      var l = layer();
      if (crop) paintCrop(W, H);
      else if (l && !l.hidden && (tool === "move" || tool === "text" || tool === "shapes" || tool === "library")) paintBox(l);
      if (cursor && (tool === "spots" || (tool === "cutout" && cut.mode !== "color"))) {
        var r = (tool === "spots" ? spot.size : cut.size) / 2 * view.s;
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(0,0,0,.6)"; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, r, 0, 7); ctx.stroke(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
      }
    }
    function handles(l) {
      if (l.locked) return [];
      var H = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      if (l.type === "shape" && l.shape.indexOf("icon-") !== 0) H = H.concat([[0, -1], [1, 0], [0, 1], [-1, 0]]);
      if (l.type === "text") H = H.concat([[1, 0], [-1, 0]]);
      return H;
    }
    function corner(l, hx, hy, extra) { var a = l.rot * Math.PI / 180, x = hx * l.w / 2, y = hy * l.h / 2 + (extra || 0) / view.s; return onStage(l.x + x * Math.cos(a) - y * Math.sin(a), l.y + x * Math.sin(a) + y * Math.cos(a)); }
    function dot(p, r, f) { ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fillStyle = f || "#fff"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#1a73e8"; ctx.stroke(); }
    function paintBox(l) {
      var q = [corner(l, -1, -1), corner(l, 1, -1), corner(l, 1, 1), corner(l, -1, 1)];
      ctx.beginPath(); q.forEach(function (p, i) { ctx[i ? "lineTo" : "moveTo"](p.x, p.y); }); ctx.closePath();
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = l.locked ? "#8a94a6" : "#1a73e8"; if (l.locked) ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
      if (l.locked) return;
      var t = corner(l, 0, -1), r = corner(l, 0, -1, -26);
      ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(r.x, r.y); ctx.stroke(); dot(r, 7, "#ffe37a");
      handles(l).forEach(function (h) { dot(corner(l, h[0], h[1]), 6); });
    }

    /* ---------- crop ---------- */
    function cropLayer() { var l = layer(); return l && l.type === "image" && !l.base ? l : null; }
    function startCrop() {
      var l = cropLayer(); ratio = 0;
      if (l) crop = { layer: l.id, x: -l.w / 2, y: -l.h / 2, w: l.w, h: l.h, box: [-l.w / 2, -l.h / 2, l.w / 2, l.h / 2] };
      else if (doc.mode === "photo") crop = { x: 0, y: 0, w: doc.w, h: doc.h, box: [0, 0, doc.w, doc.h] };
      else crop = null;
    }
    function cropOut(x, y) { var l = crop.layer && cropLayer(); if (!l) return onStage(x, y); var a = l.rot * Math.PI / 180; return onStage(l.x + x * Math.cos(a) - y * Math.sin(a), l.y + x * Math.sin(a) + y * Math.cos(a)); }
    function cropIn(p) { var l = crop.layer && cropLayer(); return l ? E.toLocal(l, p.x, p.y) : p; }
    function poly(x, y, w, h) { [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].forEach(function (q, i) { var p = cropOut(q[0], q[1]); ctx[i ? "lineTo" : "moveTo"](p.x, p.y); }); ctx.closePath(); }
    function paintCrop(W, H) {
      if (crop.layer && !cropLayer()) { crop = null; return; }
      ctx.save(); ctx.fillStyle = "rgba(8,12,22,.62)"; ctx.beginPath(); ctx.rect(0, 0, W, H); poly(crop.x, crop.y, crop.w, crop.h); ctx.fill("evenodd"); ctx.restore();
      ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.beginPath(); poly(crop.x, crop.y, crop.w, crop.h); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.beginPath();
      [1, 2].forEach(function (i) { var a = cropOut(crop.x + crop.w * i / 3, crop.y), b = cropOut(crop.x + crop.w * i / 3, crop.y + crop.h), c = cropOut(crop.x, crop.y + crop.h * i / 3), d = cropOut(crop.x + crop.w, crop.y + crop.h * i / 3); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); }); ctx.stroke();
      cropHandles().forEach(function (h) { dot(cropOut(h.x, h.y), 7); });
    }
    function cropHandles() { var o = []; [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]].forEach(function (h) { if (ratio && (!h[0] || !h[1])) return; o.push({ hx: h[0], hy: h[1], x: crop.x + crop.w * (h[0] + 1) / 2, y: crop.y + crop.h * (h[1] + 1) / 2 }); }); return o; }
    function setRatio(r) {
      ratio = r; if (!r || !crop) return render();
      var b = crop.box, bw = b[2] - b[0], bh = b[3] - b[1], w = Math.min(bw, bh * r), h = w / r;
      crop.x = b[0] + (bw - w) / 2; crop.y = b[1] + (bh - h) / 2; crop.w = w; crop.h = h; render();
    }
    function applyCrop() {
      if (!crop) return;
      var l = crop.layer && cropLayer();
      if (l) E.cropLayer(l, crop); else E.cropDoc(doc, { x: Math.round(crop.x), y: Math.round(crop.y), w: crop.w, h: crop.h });
      used("crop"); crop = null; setTool("move"); fit(); commit();
    }
    ed.cropTo = function (r) { setTool("crop"); Object.assign(crop, r); applyCrop(); };

    /* ---------- mouse, touch, and pen ---------- */
    function pos(e) { var r = cv.getBoundingClientRect(); return { sx: e.clientX - r.left, sy: e.clientY - r.top, x: (e.clientX - r.left - view.x) / view.s, y: (e.clientY - r.top - view.y) / view.s }; }
    function near(p, q, r) { return Math.hypot(p.sx - q.x, p.sy - q.y) <= r; }
    function hit(p) {
      for (var i = doc.layers.length - 1; i >= 0; i--) {
        var l = doc.layers[i]; if (l.hidden) continue;
        var q = E.toLocal(l, p.x, p.y); if (Math.abs(q.x) > l.w / 2 || Math.abs(q.y) > l.h / 2) continue;
        if (l.type === "image" && l.mask.length) { var px = E.toPixel(l, p.x, p.y), b = E.basePixels(l); if (px && b) { var d = E.c2d(b).getImageData(E.clamp(Math.round(px.x), 0, b.width - 1), E.clamp(Math.round(px.y), 0, b.height - 1), 1, 1).data; if (d[3] < 20) continue; } }
        return l;
      }
      return null;
    }
    function imageUnder(p) { var l = layer(); if (l && l.type === "image") return l; for (var i = doc.layers.length - 1; i >= 0; i--) { var k = doc.layers[i], q = E.toLocal(k, p.x, p.y); if (!k.hidden && k.type === "image" && Math.abs(q.x) < k.w / 2 && Math.abs(q.y) < k.h / 2) { sel = k.id; panels(); return k; } } return null; }
    cv.addEventListener("pointerdown", function (e) {
      if (!doc || compare || e.button > 0) return;
      e.preventDefault(); cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      var p = pos(e), l = layer(), touch = e.pointerType === "touch" ? 22 : 12;
      if (tool === "hand") { drag = { k: "pan", sx: p.sx, sy: p.sy, x: view.x, y: view.y }; return; }
      if (tool === "crop") {
        if (!crop) { var im = hit(p); if (im) { sel = im.id; startCrop(); panels(); render(); } return; }
        var h = cropHandles().filter(function (c) { return near(p, cropOut(c.x, c.y), touch + 4); })[0], q = cropIn(p);
        drag = { k: "crop", h: h, q: q, c: Object.assign({}, crop) }; return;
      }
      if (tool === "cutout") {
        l = imageUnder(p); if (!l) return; var px = E.toPixel(l, p.x, p.y); if (!px) return;
        if (cut.mode === "color") { var b = E.basePixels(l); if (px.x < 0 || px.y < 0 || px.x >= b.width || px.y >= b.height) return; l.mask.push({ t: "color", x: Math.round(px.x), y: Math.round(px.y), tol: cut.tol, all: cut.all }); used("cutcolor"); commit(); return; }
        l.mask.push({ t: cut.mode, r: Math.max(1, Math.round(cut.size / 2 * px.scale)), pts: [Math.round(px.x), Math.round(px.y)] }); drag = { k: "brush", l: l }; used(cut.mode); render(); return;
      }
      if (tool === "spots") { l = imageUnder(p); if (l) { drag = { k: "spots", l: l }; heal(l, p); } return; }
      if (l && !l.locked) {
        if (near(p, corner(l, 0, -1, -26), touch + 2)) { drag = { k: "rot", l: l }; return; }
        var hd = handles(l).filter(function (c) { return near(p, corner(l, c[0], c[1]), touch); })[0];
        if (hd) { drag = { k: "size", l: l, h: hd, o: E.clone(l) }; return; }
      }
      var t = hit(p); if (t && l && !l.locked && t !== l) { var ql = E.toLocal(l, p.x, p.y); if (Math.abs(ql.x) < l.w / 2 && Math.abs(ql.y) < l.h / 2 && l.type !== "shape" && doc.layers.indexOf(l) > doc.layers.indexOf(t)) t = l; }
      var was = sel; sel = t ? t.id : null; if (tool !== "move") setTool("move", true); if (t) used("select");
      if (sel !== was) { sideTab = sideTab === "layers" ? "layers" : "edit"; panels(); changed(); }
      if (t && !t.locked) drag = { k: "move", l: t, x: p.x, y: p.y, ox: t.x, oy: t.y };
      render();
    });
    function heal(l, p) {
      var px = E.toPixel(l, p.x, p.y); if (!px) return;
      var r = Math.max(3, Math.round(spot.size / 2 * px.scale)), b = E.basePixels(l); if (px.x < 0 || px.y < 0 || px.x > b.width || px.y > b.height) return;
      var f = E.findPatch(b, px.x, px.y, r); if (!f) return;
      l.heal.push({ x: Math.round(px.x), y: Math.round(px.y), r: r, sx: Math.round(f.x), sy: Math.round(f.y), dc: f.dc }); drag.at = p; used("heal"); render();
    }
    cv.addEventListener("pointermove", function (e) {
      if (!doc) return;
      var p = pos(e); cursor = { x: p.sx, y: p.sy };
      if (!drag) { if (tool === "spots" || tool === "cutout") render(); return; }
      var l = drag.l;
      if (drag.k === "pan") { view.x = drag.x + p.sx - drag.sx; view.y = drag.y + p.sy - drag.sy; view.fit = false; used("pan"); }
      else if (drag.k === "move") {
        if (Math.hypot(p.x - drag.x, p.y - drag.y) * view.s < 3 && !drag.on) return; drag.on = true;
        l.x = drag.ox + p.x - drag.x; l.y = drag.oy + p.y - drag.y; guides = []; if (snap && !e.altKey) doSnap(l);
      } else if (drag.k === "rot") { var a = Math.atan2(p.y - l.y, p.x - l.x) * 180 / Math.PI + 90, n = Math.round(a / 45) * 45; l.rot = Math.round(E.norm(Math.abs(a - n) < 4 ? n : a)); }
      else if (drag.k === "size") resize(l, drag.o, drag.h, E.toLocal(drag.o, p.x, p.y), e.shiftKey);
      else if (drag.k === "crop") moveCrop(cropIn(p));
      else if (drag.k === "brush") { var op = l.mask[l.mask.length - 1], px = E.toPixel(l, p.x, p.y), m = op.pts.length; if (Math.hypot(px.x - op.pts[m - 2], px.y - op.pts[m - 1]) < Math.max(2, op.r * .2)) return; op = l.mask[l.mask.length - 1] = { t: op.t, r: op.r, pts: op.pts.concat([Math.round(px.x), Math.round(px.y)]) }; }
      else if (drag.k === "spots") { if (Math.hypot(p.x - drag.at.x, p.y - drag.at.y) > spot.size * .45) heal(l, p); return; }
      render();
    });
    function up() { if (!drag) return; var k = drag.k; drag = null; guides = []; if (k === "move") used("move"); if (k === "size") used("resize"); if (k === "rot") used("rotate"); if (k !== "crop" && k !== "pan") commit(); else { panels(); render(); changed(); } }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", function () { cursor = null; render(); });
    cv.addEventListener("dblclick", function () { var l = layer(); if (l && l.type === "text") { sideTab = "edit"; panels(); var t = panel.querySelector("textarea"); if (t) { t.focus(); t.select(); } } });
    cv.addEventListener("wheel", function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); var p = pos(e); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, p.sx, p.sy); }, { passive: false });
    function doSnap(l) {
      var b = E.bounds(l, true), T = 7 / view.s, m = Math.round(Math.min(doc.w, doc.h) * .05), vx = [0, m, doc.w / 2, doc.w - m, doc.w], hy = [0, m, doc.h / 2, doc.h - m, doc.h];
      doc.layers.forEach(function (k) { if (k === l || k.hidden || k.base) return; var c = E.bounds(k, true); vx.push(c.l, (c.l + c.r) / 2, c.r); hy.push(c.t, (c.t + c.b) / 2, c.b); });
      function best(edges, targets) { var o = null; targets.forEach(function (t) { edges.forEach(function (v) { var d = t - v; if (Math.abs(d) < T && (!o || Math.abs(d) < Math.abs(o.d))) o = { d: d, t: t }; }); }); return o; }
      var sx = best([b.l, (b.l + b.r) / 2, b.r], vx), sy = best([b.t, (b.t + b.b) / 2, b.b], hy);
      if (sx) { l.x += sx.d; guides.push({ v: sx.t }); } if (sy) { l.y += sy.d; guides.push({ h: sy.t }); }
    }
    function resize(l, o, h, q, shift) {
      var w = h[0] ? Math.max(8, h[0] * q.x + o.w / 2) : o.w, t = h[1] ? Math.max(8, h[1] * q.y + o.h / 2) : o.h;
      var keep = h[0] && h[1] && (l.type !== "shape" || l.shape.indexOf("icon-") === 0 || shift);
      if (keep) { var f = Math.max(w / o.w, t / o.h); if (l.type === "text") f = Math.max(f, 8 / o.size); w = o.w * f; t = o.h * f; if (l.type === "text") l.size = Math.round(o.size * f * 10) / 10; }
      l.w = w; l.h = t; if (l.type === "text") { E.fixText(l); t = l.h; }
      var dx = h[0] * (w - o.w) / 2, dy = h[1] ? h[1] * (t - o.h) / 2 : (t - o.h) / 2, a = o.rot * Math.PI / 180;
      if (l.type === "text" && !h[1]) dy = (t - o.h) / 2;
      l.x = o.x + dx * Math.cos(a) - dy * Math.sin(a); l.y = o.y + dx * Math.sin(a) + dy * Math.cos(a);
    }
    function moveCrop(q) {
      var c = drag.c, b = crop.box, h = drag.h, min = 24 / view.s;
      if (!h) { crop.x = E.clamp(c.x + q.x - drag.q.x, b[0], b[2] - c.w); crop.y = E.clamp(c.y + q.y - drag.q.y, b[1], b[3] - c.h); return; }
      var x0 = c.x, y0 = c.y, x1 = c.x + c.w, y1 = c.y + c.h;
      if (h.hx < 0) x0 = E.clamp(q.x, b[0], x1 - min); if (h.hx > 0) x1 = E.clamp(q.x, x0 + min, b[2]);
      if (h.hy < 0) y0 = E.clamp(q.y, b[1], y1 - min); if (h.hy > 0) y1 = E.clamp(q.y, y0 + min, b[3]);
      if (ratio) { var w = Math.min(x1 - x0, (y1 - y0) * ratio), t = w / ratio; if (h.hx < 0) x0 = x1 - w; else x1 = x0 + w; if (h.hy < 0) y0 = y1 - t; else y1 = y0 + t; }
      crop.x = x0; crop.y = y0; crop.w = x1 - x0; crop.h = y1 - y0;
    }

    /* ---------- keyboard ---------- */
    root.addEventListener("keydown", function (e) {
      if (!modal.hidden) { if (e.key === "Escape") closeModal(); return; }
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== "range" && e.target.type !== "checkbox", c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), l = layer();
      if (c && k === "z" && !typing) { e.preventDefault(); if (e.shiftKey) step(redo, undo, "redo"); else step(undo, redo, "undo"); return; }
      if (c && k === "y" && !typing) { e.preventDefault(); step(redo, undo, "redo"); return; }
      if (c && k === "d" && l) { e.preventDefault(); dup(l); return; }
      if (e.key === "Escape") { if (tool === "crop") { crop = null; setTool("move"); } else if (full) setFull(false); return; }
      if (e.key === "Enter" && tool === "crop" && e.target === cv) { applyCrop(); return; }
      if (typing || c || e.target !== cv) return;
      if (l && !l.locked && /^Arrow/.test(e.key)) { e.preventDefault(); var n = e.shiftKey ? 10 : 1; if (e.key === "ArrowLeft") l.x -= n; if (e.key === "ArrowRight") l.x += n; if (e.key === "ArrowUp") l.y -= n; if (e.key === "ArrowDown") l.y += n; used("move"); commit(true); return; }
      if (l && (e.key === "Delete" || e.key === "Backspace")) { e.preventDefault(); del(l); return; }
      var t = TOOLS.filter(function (q) { return q.key.toLowerCase() === k && has(q.id); })[0]; if (t && !e.altKey) { e.preventDefault(); clickTool(t.id); }
    });

    /* ---------- layers ---------- */
    function add(l, quiet) {
      if (doc.layers.length >= 80) { note("That's the most layers a project can hold (80)."); return null; }
      doc.layers.push(l); sel = l.id; used("add-" + l.type); if (!quiet) { setTool("move", true); sideTab = "edit"; commit(); } return l;
    }
    function dup(l) { var n = E.clone(l); n.id = E.newId(); n.base = false; n.locked = false; n.x += 24; n.y += 24; n.name = (l.name + " copy").slice(0, 40); doc.layers.splice(doc.layers.indexOf(l) + 1, 0, n); sel = n.id; used("duplicate"); commit(); }
    function del(l) { if (l.base) { note("The main photo can't be deleted. Use Project → Start over to begin again."); return; } doc.layers.splice(doc.layers.indexOf(l), 1); if (sel === l.id) sel = null; used("delete"); commit(); }
    function order(l, to) { var i = doc.layers.indexOf(l); to = E.clamp(to, 0, doc.layers.length - 1); if (to === i) return; doc.layers.splice(i, 1); doc.layers.splice(to, 0, l); used("reorder"); commit(); }
    function addPicture(src, w, h, name, extra) {
      return E.load(src).then(function () { var k = Math.min(doc.w * .7 / w, doc.h * .7 / h); return add(E.image(Object.assign({ src: src, name: name, x: doc.w / 2, y: doc.h / 2, w: w * k, h: h * k }, extra || {}))); });
    }
    ed.addPicture = addPicture;

    /* ---------- side panel ---------- */
    function sw(prop, label, val, none) {
      return '<div class="cs-f"><span class="cs-l">' + label + '</span><div class="cs-sw" data-c="' + prop + '" role="group" aria-label="' + label + '">' + (none ? '<button type="button" class="none' + (val ? "" : " on") + '" data-v="" title="' + none + '" aria-label="' + none + '">∅</button>' : "") +
        SWATCH.map(function (c) { return '<button type="button" data-v="' + c + '" style="background:' + c + '" class="' + (val === c ? "on" : "") + '" aria-label="Color ' + c + '"></button>'; }).join("") + '<label class="more" title="Any color">+<input type="color" value="' + (/^#/.test(val) ? val : "#2f6fc4") + '" aria-label="' + label + ': any color"></label></div></div>';
    }
    function range(prop, label, val, min, max, unit) { return '<div class="cs-r"><span>' + label + "</span><output>" + Math.round(val) + (unit || "") + '</output><input type="range" aria-label="' + label + '" data-p="' + prop + '" min="' + min + '" max="' + max + '" value="' + val + '" data-u="' + (unit || "") + '"></div>'; }
    function check(prop, label, val) { return '<label class="cs-c"><input type="checkbox" data-k="' + prop + '"' + (val ? " checked" : "") + "> " + label + "</label>"; }
    function group(title, body) { return '<section class="cs-sec"><h4>' + title + "</h4>" + body + "</section>"; }
    function btns(list) { return '<div class="cs-bs">' + list.map(function (b) { return '<button type="button" data-do="' + b[0] + '">' + b[1] + "</button>"; }).join("") + "</div>"; }
    function panels() {
      if (!doc) return;
      var keep = document.activeElement && panel.contains(document.activeElement) ? document.activeElement.getAttribute("data-p") || document.activeElement.getAttribute("data-do") || document.activeElement.getAttribute("data-la") : null, row = keep && document.activeElement.closest("[data-id]"), rowId = row && row.getAttribute("data-id"), top = panel.scrollTop;
      Array.prototype.forEach.call(root.querySelectorAll(".cs-tabs button"), function (b) { b.setAttribute("aria-selected", b.getAttribute("data-t") === sideTab); });
      if (sideTab === "layers") layersPanel();
      else if (tool === "crop") cropPanel(); else if (tool === "cutout") cutPanel(); else if (tool === "spots") spotPanel(); else if (tool === "shapes") shapesPanel(); else if (tool === "library") libraryPanel();
      else if (layer()) propsPanel(layer()); else canvasPanel();
      Array.prototype.forEach.call(toolsEl.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-tool") === tool); });
      panel.scrollTop = top;
      if (keep) { var f = panel.querySelector((rowId ? '[data-id="' + rowId + '"] ' : "") + '[data-p="' + keep + '"], ' + (rowId ? '[data-id="' + rowId + '"] ' : "") + '[data-do="' + keep + '"], ' + (rowId ? '[data-id="' + rowId + '"] ' : "") + '[data-la="' + keep + '"]'); if (f) f.focus({ preventScroll: true }); }
      status();
    }
    function propsPanel(l) {
      var h = '<h3 class="cs-h">' + esc(l.name || "Layer") + (l.locked && !l.base ? " (locked)" : "") + "</h3>";
      if (l.type === "text") {
        h += '<label class="cs-f"><span class="cs-l">Words</span><textarea rows="3" data-p="text" maxlength="1200">' + esc(l.text) + "</textarea></label>" +
          '<label class="cs-f"><span class="cs-l">Font</span><select data-p="font">' + E.FONTS.map(function (f) { return '<option value="' + f.id + '"' + (f.id === l.font ? " selected" : "") + " style='font-family:" + f.css + "'>" + f.id + " (" + f.look + ")</option>"; }).join("") + "</select></label>" +
          range("size", "Size", l.size, 10, Math.max(300, Math.round(l.size)), " px") + '<div class="cs-bs"><button type="button" data-do="bold" aria-pressed="' + l.bold + '"><b>Bold</b></button><button type="button" data-do="italic" aria-pressed="' + l.italic + '"><i>Italic</i></button>' + ["left", "center", "right"].map(function (a) { return '<button type="button" data-do="al-' + a + '" aria-pressed="' + (l.align === a) + '">' + a[0].toUpperCase() + a.slice(1) + "</button>"; }).join("") + "</div>" + sw("color", "Text color", l.color);
        if (shows("textfx")) h += group("Help it stand out", sw("back", "Color behind the words", l.back, "No color") + range("outline", "Outline", l.outline, 0, 20, " px") + (l.outline ? sw("outlineColor", "Outline color", l.outlineColor) : "") + check("shadow", "Shadow", l.shadow));
      }
      if (l.type === "shape") {
        h += sw("fill", "Fill color", l.fill, "No fill");
        if (shows("shapefx")) h += '<label class="cs-f"><span class="cs-l">Blend to</span><select data-p="blend"><option value="">One color</option><option value="clear"' + (l.fill2 === "clear" ? " selected" : "") + '>Fade to clear</option><option value="color"' + (l.fill2 && l.fill2 !== "clear" ? " selected" : "") + ">A second color</option></select></label>" + (l.fill2 && l.fill2 !== "clear" ? sw("fill2", "Second color", l.fill2) : "") + range("strokeW", "Outline", l.strokeW, 0, 40, " px") + (l.strokeW ? sw("stroke", "Outline color", l.stroke) : "") + check("shadow", "Shadow", l.shadow);
      }
      if (l.type === "image") {
        ["light", "color", "effects"].forEach(function (g) { if (!shows(g)) return; h += group(SLIDERS[g][0], SLIDERS[g][1].map(function (s) { return range("adj." + s[0], s[1], l.adj[s[0]], s.length > 2 ? 0 : -100, 100); }).join("")); });
        if (shows("light") || shows("color") || shows("effects")) h += btns([["resetadj", "Reset these sliders"]]);
      }
      if (shows("turn")) h += group("Turn and flip", btns([["left", "↺ Turn left"], ["right", "↻ Turn right"], ["fliph", "⇋ Flip sideways"], ["flipv", "⇅ Flip upside down"]]) + (l.base ? range("str", "Straighten", l.str || 0, -15, 15, "°") : range("rot", "Angle", l.rot, -180, 180, "°")));
      if (shows("border") && l.type === "image") h += group("Border and corners", range("border", "Border", l.border, 0, 80, " px") + (l.base && l.border ? '<p class="cs-n">The border goes around the outside, so the canvas grows to fit it.</p>' : "") + (l.border ? sw("borderColor", "Border color", l.borderColor) : "") + range("round", "Round corners", l.round, 0, 100, "%") + (l.base ? "" : check("shadow", "Shadow", l.shadow)));
      if (shows("opacity")) h += group("See-through", range("opacity", "Opacity", l.opacity, 0, 100, "%"));
      if (shows("place") && !l.base) h += group("Place", btns([["cx", "Center across"], ["cy", "Center up and down"], ["front", "To front"], ["back", "To back"]]) + (doc.mode === "design" && l.type === "image" ? btns([["fill", "Fill the canvas"]]) : "") +
        (all ? '<div class="cs-nums">' + [["w", "Width"], ["h", "Height"], ["x", "Center X"], ["y", "Center Y"]].map(function (n) { return "<label>" + n[1] + '<input type="number" data-n="' + n[0] + '" value="' + Math.round(l[n[0]]) + '"' + (n[0] === "h" && l.type === "text" ? " disabled" : "") + "></label>"; }).join("") + "</div>" : ""));
      if (!l.base) h += btns([["dup", "Duplicate"], ["lock", l.locked ? "Unlock" : "Lock"], ["del", "Delete"]]);
      if (l.base && h.indexOf("cs-sec") < 0) h += '<p class="cs-n">Pick a tool on the left to work on this photo.</p>';
      panel.innerHTML = h;
    }
    function canvasPanel() {
      panel.innerHTML = '<h3 class="cs-h">Canvas</h3><p class="cs-n">Nothing is chosen. Click something on the canvas, or change the canvas itself here.</p>' + (doc.mode === "design" ? sw("bg", "Background color", doc.bg, "See-through") + (doc.bg ? sw("bg2", "Blend down to", doc.bg2, "One color") : "") : "") + check("snap", "Snap to guides while dragging", snap) +
        (doc.mode === "design" && !opts.lesson ? group("Canvas size", '<div class="cs-nums"><label>Width<input type="number" data-n="cw" min="100" max="2400" value="' + doc.w + '"></label><label>Height<input type="number" data-n="ch" min="100" max="2400" value="' + doc.h + '"></label></div>') : "");
    }
    function cropPanel() {
      if (!crop) { panel.innerHTML = '<h3 class="cs-h">Crop</h3><p class="cs-n">Click the picture you want to crop.</p>'; return; }
      var R = [[0, "Free"], [1, "Square 1:1"], [4 / 3, "4:3"], [16 / 9, "Wide 16:9"], [3 / 4, "Tall 3:4"], [9 / 16, "Phone 9:16"]];
      panel.innerHTML = '<h3 class="cs-h">Crop</h3><p class="cs-n">Keep the part inside the box. The thin lines split it into thirds. Putting your subject on a line often looks good.</p><div class="cs-bs">' + R.map(function (r) { return '<button type="button" data-ratio="' + r[0] + '" aria-pressed="' + (Math.abs(ratio - r[0]) < .001) + '">' + r[1] + "</button>"; }).join("") + "</div>" +
        '<div class="cs-nums">' + [["x", "Left"], ["y", "Top"], ["w", "Width"], ["h", "Height"]].map(function (n) { return "<label>" + n[1] + '<input type="number" data-crop="' + n[0] + '" value="' + Math.round(n[0] === "x" ? crop.x - crop.box[0] : n[0] === "y" ? crop.y - crop.box[1] : crop[n[0]]) + '"></label>'; }).join("") + '</div><div class="cs-bs"><button type="button" class="yes" data-do="cropyes">✓ Apply crop</button><button type="button" data-do="cropno">Cancel</button></div>';
    }
    function cutPanel() {
      var l = layer(), img = l && l.type === "image";
      panel.innerHTML = '<h3 class="cs-h">Cut out a background</h3><p class="cs-n">You do this by hand. The checkerboard means see-through.</p><div class="cs-bs col">' + [["color", "1. Remove a color"], ["erase", "2. Erase brush"], ["restore", "3. Bring-back brush"]].map(function (m) { return '<button type="button" data-cut="' + m[0] + '" aria-pressed="' + (cut.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>" +
        (cut.mode === "color" ? '<p class="cs-n">Click a color in the picture. It turns see-through.</p>' + range("cut.tol", "Tolerance (how many similar colors)", cut.tol, 2, 60) + check("cutall", "Remove that color everywhere, even spots that don't touch", cut.all) : '<p class="cs-n">' + (cut.mode === "erase" ? "Paint over leftover background to erase it." : "Paint over parts you removed by mistake to bring them back.") + "</p>" + range("cut.size", "Brush size", cut.size, 6, 160, " px")) +
        (img && l.mask.length ? btns([["resetmask", "Put the whole background back"]]) : "");
    }
    function spotPanel() { var l = layer(); panel.innerHTML = '<h3 class="cs-h">Fix spots</h3><p class="cs-n">This tool copies a clean patch from close by and blends it over the spot. It works best on small spots with plain color around them.</p>' + range("spot.size", "Circle size", spot.size, 10, 140, " px") + (l && l.type === "image" && l.heal.length ? btns([["resetheal", "Undo all spot fixes"]]) : ""); }
    function shapesPanel() {
      function grid(list, pre) { return '<div class="cs-grid s">' + list.map(function (s) { return '<button type="button" data-shape="' + pre + s[0] + '" title="' + s[1] + '" aria-label="Add ' + s[1] + '">' + shapeSvg(pre + s[0]) + "</button>"; }).join("") + "</div>"; }
      panel.innerHTML = '<h3 class="cs-h">Shapes</h3>' + grid(A.SHAPES, "") + '<h3 class="cs-h">Icons</h3>' + grid(Object.keys(A.icons).map(function (k) { return [k, A.icons[k].name]; }), "icon-") + '<h3 class="cs-h">Decorations and frames</h3>' + grid(A.DECOR, "");
    }
    function libraryPanel() {
      var tabs = [["photos", "Photos"], ["art", "Drawings"], ["mine", "My projects"]];
      panel.innerHTML = '<h3 class="cs-h">Pictures</h3><div class="cs-bs">' + tabs.map(function (t) { return '<button type="button" data-lib="' + t[0] + '" aria-pressed="' + (libTab === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div class="cs-grid"></div><div class="cs-bs"><button type="button" data-do="openpic">Open a picture from this computer…</button></div><p class="cs-n">Pictures you open stay on this computer. Nothing is uploaded. Don\'t use photos of people without permission.</p>';
      var g = panel.querySelector(".cs-grid");
      if (libTab === "photos") g.innerHTML = Object.keys(A.photos).map(function (k) { return '<button type="button" data-pic="photo:' + k + '"><img loading="lazy" src="' + E.ROOT + "images/academy/creative/" + k + '.jpg" alt=""><span>' + A.photos[k].name + "</span></button>"; }).join("");
      else if (libTab === "art") g.innerHTML = Object.keys(A.art).map(function (k) { return '<button type="button" data-pic="art:' + k + '"><img src="' + artUrl(k) + '" alt=""><span>' + A.art[k].name + "</span></button>"; }).join("");
      else E.store.all().then(function (list) {
        list = list.filter(function (p) { return p.key !== opts.key && p.value && p.value.thumb; }).sort(function (a, b) { return b.value.at - a.value.at; });
        ed.mine = list;
        g.innerHTML = list.length ? list.map(function (p, i) { return '<button type="button" data-mine="' + i + '"><img src="' + esc(p.value.thumb) + '" alt=""><span>' + esc(p.value.title || "Project") + "</span></button>"; }).join("") : '<p class="cs-n">Your saved lesson projects on this device will show up here.</p>';
      });
    }
    function layersPanel() {
      panel.innerHTML = '<p class="cs-n">The top of the list is the front of the picture.</p><ol class="cs-layers">' + doc.layers.slice().reverse().map(function (l) {
        function b(a, icon, label, off) { return '<button type="button" data-la="' + a + '" aria-label="' + label + " " + esc(l.name) + '" title="' + label + '"' + (off ? " disabled" : "") + ">" + svgIcon(I[icon]) + "</button>"; }
        var i = doc.layers.indexOf(l);
        return '<li data-id="' + l.id + '" class="' + (l.id === sel ? "on" : "") + (l.hidden ? " off" : "") + '"><button type="button" class="pick" data-la="pick" aria-pressed="' + (l.id === sel) + '"><span class="th"></span><span class="nm">' + esc(l.type === "text" ? l.text.replace(/\s+/g, " ").slice(0, 28) || "Text" : l.name) + "</span></button>" +
          '<span class="tools">' + b("eye", l.hidden ? "eyeoff" : "eye", l.hidden ? "Show" : "Hide") + b("up", "up", "Move forward", i === doc.layers.length - 1) + b("down", "down", "Move backward", i === 0) + b("copy", "copy", "Duplicate") + (l.base ? "" : b("lock", l.locked ? "lock" : "unlock", l.locked ? "Unlock" : "Lock") + b("trash", "trash", "Delete")) + "</span></li>";
      }).join("") + "</ol>" + (doc.layers.length ? "" : '<p class="cs-n">No layers yet. Add text, a shape, or a picture.</p>');
      Array.prototype.forEach.call(panel.querySelectorAll("li"), function (li) {
        var l = doc.layers.filter(function (k) { return k.id === li.getAttribute("data-id"); })[0], c = E.canvas(72, 54), x = c.getContext("2d"), t = E.clone(l), k = Math.min(64 / l.w, 48 / l.h);
        x.translate(36, 27); x.scale(k, k); t.x = t.y = 0; t.hidden = false; t.shadow = false; E.drawLayer(x, t, k); li.querySelector(".th").appendChild(c);
      });
    }

    function set(l, p, v) {
      if (p.indexOf("adj.") === 0) l.adj[p.slice(4)] = +v;
      else if (p === "text") { l.text = v; l.ph = false; E.fixText(l); }
      else if (p === "font") { l.font = v; E.loadFont(l).then(function () { E.fixText(l); render(); }); E.fixText(l); }
      else if (p === "size") { var o = l.size; l.size = +v; if (l.size > o) l.w = Math.min(doc.w * .96, Math.max(l.w, l.w * l.size / o)); E.fixText(l); }
      else if (p === "str") E.straighten(l, +v);
      else if (p === "blend") l.fill2 = v === "color" ? "#ffcf3f" : v;
      else if (p === "border" && l.base) { var d = +v - l.border; l.border = +v; doc.w = Math.round(doc.w + d * 2); doc.h = Math.round(doc.h + d * 2); doc.layers.forEach(function (k) { k.x += d; k.y += d; }); if (view.fit) fit(); }
      else l[p] = +v;
    }
    panel.addEventListener("input", function (e) {
      var t = e.target, p = t.getAttribute("data-p"), l = layer();
      if (t.type === "color") { var c = t.closest("[data-c]").getAttribute("data-c"); setColor(c, t.value, true); return; }
      if (!p) return;
      if (t.type === "range") t.parentNode.querySelector("output").textContent = t.value + t.getAttribute("data-u");
      if (p.indexOf("cut.") === 0) { cut[p.slice(4)] = +t.value; if (p === "cut.tol" && l && l.type === "image" && l.mask.length && l.mask[l.mask.length - 1].t === "color") { l.mask[l.mask.length - 1].tol = cut.tol; render(); } return; }
      if (p === "spot.size") { spot.size = +t.value; return; }
      if (l) { set(l, p, t.value); render(); }
    });
    panel.addEventListener("change", function (e) {
      var t = e.target, l = layer(), k = t.getAttribute("data-k"), n = t.getAttribute("data-n"), c = t.getAttribute("data-crop");
      if (k === "snap") { snap = t.checked; return; } if (k === "cutall") { cut.all = t.checked; if (l && l.type === "image" && l.mask.length && l.mask[l.mask.length - 1].t === "color") { l.mask[l.mask.length - 1].all = cut.all; commit(); } return; }
      if (k && l) { l[k] = t.checked; commit(); return; }
      if (c && crop) { var v = Math.max(0, +t.value || 0), b = crop.box; if (c === "x") crop.x = E.clamp(b[0] + v, b[0], b[2] - crop.w); if (c === "y") crop.y = E.clamp(b[1] + v, b[1], b[3] - crop.h); if (c === "w") { crop.w = E.clamp(v, 10, b[2] - crop.x); if (ratio) crop.h = Math.min(crop.w / ratio, b[3] - crop.y), crop.w = crop.h * ratio; } if (c === "h") { crop.h = E.clamp(v, 10, b[3] - crop.y); if (ratio) crop.w = Math.min(crop.h * ratio, b[2] - crop.x), crop.h = crop.w / ratio; } panels(); render(); return; }
      if (n) {
        var q = +t.value; if (!isFinite(q)) return;
        if (n === "cw") doc.w = E.clamp(Math.round(q), 100, 2400); else if (n === "ch") doc.h = E.clamp(Math.round(q), 100, 2400);
        else if (l) { if (n === "x" || n === "y") l[n] = q; else { q = E.clamp(q, 4, 5000); if (l.type === "image") { var f = q / l[n]; l.w *= f; l.h *= f; } else l[n] = q; E.fixText(l); } }
        if (view.fit) fit(); commit(); return;
      }
      commit();
    });
    function setColor(p, v, live) { var l = layer(); if (p === "bg" || p === "bg2") { doc[p] = v; if (p === "bg" && !v) doc.bg2 = ""; } else if (l) l[p] = v; if (live) render(); else commit(); }
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var l = layer(), d = b.getAttribute("data-do"), la = b.getAttribute("data-la"), g = b.closest("[data-c]");
      if (g && b.hasAttribute("data-v")) { setColor(g.getAttribute("data-c"), b.getAttribute("data-v")); return; }
      if (b.hasAttribute("data-ratio")) { setRatio(+b.getAttribute("data-ratio")); panels(); return; }
      if (b.hasAttribute("data-cut")) { cut.mode = b.getAttribute("data-cut"); panels(); return; }
      if (b.hasAttribute("data-shape")) { var k = b.getAttribute("data-shape"), m = Math.min(doc.w, doc.h) * .32, wide = /^(pill|ribbon|film|arrow)$/.test(k), ic = k.indexOf("icon-") === 0; add(E.shape({ shape: k, name: ic ? A.icons[k.slice(5)].name : (A.SHAPES.concat(A.DECOR).filter(function (s) { return s[0] === k; })[0] || ["", "Shape"])[1], x: doc.w / 2, y: doc.h / 2, w: k === "frame" || k === "corners" || k === "confetti" ? doc.w * .94 : wide ? m * 1.8 : m, h: k === "frame" || k === "corners" || k === "confetti" ? doc.h * .94 : wide ? m * .6 : m, fill: /^(frame|corners|film)$/.test(k) ? "#1c2333" : k === "confetti" ? "#ffcf3f" : "#2f6fc4" })); return; }
      if (b.hasAttribute("data-lib")) { libTab = b.getAttribute("data-lib"); panels(); return; }
      if (b.hasAttribute("data-pic")) { var s = b.getAttribute("data-pic").split(":"), o = s[0] === "photo" ? A.photos[s[1]] : A.art[s[1]]; addPicture(s.join(":"), o.w, o.h, o.name); return; }
      if (b.hasAttribute("data-mine")) { addMine(ed.mine[+b.getAttribute("data-mine")]); return; }
      if (la) {
        var li = b.closest("li").getAttribute("data-id"); l = doc.layers.filter(function (q) { return q.id === li; })[0]; var i = doc.layers.indexOf(l);
        if (la === "pick") { sel = l.id; used("select"); if (tool === "crop") startCrop(); panels(); render(); changed(); } if (la === "eye") { l.hidden = !l.hidden; used("hide"); commit(); } if (la === "up") order(l, i + 1); if (la === "down") order(l, i - 1); if (la === "copy") dup(l); if (la === "lock") { l.locked = !l.locked; commit(); } if (la === "trash") del(l);
        return;
      }
      if (d === "openpic") { pickFile("image/png,image/jpeg,image/webp,image/gif", function (f) { E.openPicture(f).then(function (p) { return addPicture(p.src, p.w, p.h, p.name); }).catch(function (x) { note(x.message); }); }); return; }
      if (d === "cropyes") return applyCrop(); if (d === "cropno") { crop = null; setTool("move"); return; }
      if (!d || !l) return;
      if (d === "resetadj") l.adj = Object.assign({}, E.ADJ);
      if (d === "resetmask") l.mask = []; if (d === "resetheal") l.heal = [];
      if (d === "left" || d === "right") { E.turn(doc, l, d === "right" ? 1 : -1); used("turn"); if (view.fit) fit(); }
      if (d === "fliph" || d === "flipv") { E.mirror(doc, l, d === "flipv"); used("flip"); }
      if (d === "bold" || d === "italic") { l[d] = !l[d]; E.loadFont(l).then(render); E.fixText(l); }
      if (d.indexOf("al-") === 0) l.align = d.slice(3);
      if (d === "cx" || d === "cy") { var bb = E.bounds(l, true); if (d === "cx") l.x += doc.w / 2 - (bb.l + bb.r) / 2; else l.y += doc.h / 2 - (bb.t + bb.b) / 2; used("align"); }
      if (d === "fill") { var f = Math.max(doc.w / l.w, doc.h / l.h); l.w *= f; l.h *= f; l.x = doc.w / 2; l.y = doc.h / 2; }
      if (d === "front") return order(l, doc.layers.length - 1); if (d === "back") return order(l, 0);
      if (d === "dup") return dup(l); if (d === "del") return del(l); if (d === "lock") l.locked = !l.locked;
      commit();
    });
    function addMine(p) {
      var d = E.unpack(p.value); if (!d) return note("That project couldn't be opened.");
      E.loadAll(d).then(function () {
        var c = E.compose(d, { scale: Math.min(1, 900 / Math.max(d.w, d.h)) }), src = E.addUserImage(c.toDataURL(d.bg ? "image/jpeg" : "image/png", .88));
        addPicture(src, c.width, c.height, (p.value.title || "My project").slice(0, 40), { work: String(p.key).replace(/^studio-/, "").slice(0, 40) });
      });
    }

    /* ---------- tools + menus ---------- */
    function drawTools() { toolsEl.innerHTML = TOOLS.filter(function (t) { return has(t.id); }).map(function (t) { return '<button type="button" data-tool="' + t.id + '" title="' + t.name + " (" + t.key + ')">' + svgIcon(t.d) + "<span>" + t.name + "</span></button>"; }).join(""); }
    function setTool(t, quiet) {
      tool = t; crop = null; if (t === "crop") startCrop();
      cv.style.cursor = t === "hand" ? "grab" : t === "move" ? "default" : t === "spots" || t === "cutout" ? "crosshair" : "default";
      $(".cs-hint").textContent = (TOOLS.filter(function (x) { return x.id === t; })[0] || {}).hint || "";
      if (!quiet) { panels(); render(); }
    }
    function clickTool(t) {
      used("tool-" + t); compare = false; sideTab = "edit";
      if (t === "text") { setTool("move", true); add(E.text({ text: "Your text", ph: true, x: doc.w / 2, y: doc.h / 2, w: doc.w * .7, size: Math.round(Math.min(doc.w, doc.h) * .1), color: "#1c2333" })); var ta = panel.querySelector("textarea"); if (ta) { ta.focus({ preventScroll: true }); ta.select(); } $(".cs-hint").textContent = TOOLS[3].hint; return; }
      if ((t === "cutout" || t === "spots") && !(layer() && layer().type === "image")) { var im = doc.layers.filter(function (l) { return l.type === "image" && !l.hidden; }); sel = im.length === 1 ? im[0].id : null; }
      setTool(t); changed();
    }
    ed.tool = clickTool;
    toolsEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) clickTool(b.getAttribute("data-tool")); });
    $(".cs-tabs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { sideTab = b.getAttribute("data-t"); if (sideTab === "layers") used("layers"); panels(); changed(); } });
    function setFull(v) { full = v; root.classList.toggle("full", v); document.documentElement.classList.toggle("cs-noscroll", v); $('[data-a="full"]').setAttribute("aria-pressed", v); $('[data-a="full"]').textContent = v ? "Exit full screen" : "Full screen"; setTimeout(function () { view.fit = true; fit(); sizeStage(); }, 30); }
    function pickFile(accept, fn) { fileIn.accept = accept; fileIn.value = ""; fileIn.onchange = function () { if (fileIn.files[0]) fn(fileIn.files[0]); }; fileIn.click(); }
    var popBtn = $('[data-a="menu"]'), pop = $(".cs-pop");
    function openPop(v) { pop.hidden = !v; popBtn.setAttribute("aria-expanded", v); }
    document.addEventListener("pointerdown", function (e) { if (!pop.hidden && !e.target.closest(".cs-menu")) openPop(false); });
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b || !doc) return;
      var a = b.getAttribute("data-a"); if (a !== "menu") openPop(false);
      if (a === "menu") openPop(pop.hidden);
      if (a === "undo") step(undo, redo, "undo"); if (a === "redo") step(redo, undo, "redo");
      if (a === "in") zoom(1.25); if (a === "out") zoom(.8); if (a === "fit") { fit(); used("fit"); render(); changed(); }
      if (a === "compare") { compare = !compare; if (compare) used("compare"); render(); changed(); }
      if (a === "all") { all = !all; b.setAttribute("aria-pressed", all); b.textContent = all ? "Fewer tools" : "All tools"; drawTools(); if (!has(tool)) setTool("move", true); panels(); }
      if (a === "full") setFull(!full);
      if (a === "export") exportBox(); if (a === "new") newBox(); if (a === "about") note("Your project saves by itself in this browser, on this device. It is not sent anywhere. It can disappear if someone clears the browser's data, and it won't show up on another computer. To keep it safe or take it with you, choose Project → Save project file. You can open that file later on any computer.");
      if (a === "savefile") { E.download(new Blob([JSON.stringify(E.pack(doc, { title: ed.title || opts.title, original: original, exports: ed.exports, used: ed.used }))], { type: "application/json" }), (opts.name || "my-project") + ".watford.json"); used("savefile"); changed(); saveSoon(); }
      if (a === "openfile") pickFile(".json,application/json", openFile);
      if (a === "startover") ask("Start over? This erases the changes in this project.", "Start over", function () { ed.exports = []; ed.used = {}; begin(opts.start ? opts.start() : E.doc({})); });
    });
    function openFile(f) {
      if (f.size > 60e6) return note("That file is too large to be a project file.");
      f.text().then(function (t) { var p = null, d = null; try { p = JSON.parse(t); d = E.unpack(p); } catch (x) {} if (!d) return note("That isn't a Watford Creative Studio project file."); return begin(d, safeOriginal(p.original), true); });
    }
    function safeOriginal(s) { try { var d = E.clean(JSON.parse(s)); return d ? JSON.stringify(d) : ""; } catch (e) { return ""; } }
    var back = null;
    function openModal(html) { back = document.activeElement; modal.onclick = null; modal.innerHTML = '<div class="cs-box" role="dialog" aria-modal="true" aria-label="Creative Studio">' + html + "</div>"; modal.hidden = false; var f = modal.querySelector("button, input, select"); if (f) f.focus(); }
    function closeModal() { modal.hidden = true; modal.innerHTML = ""; if (back && back.focus) back.focus({ preventScroll: true }); }
    modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest("[data-close]")) closeModal(); });
    modal.addEventListener("keydown", function (e) { if (e.key !== "Tab") return; var f = modal.querySelectorAll("button, input, select"), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } });
    function note(t) { openModal("<p>" + esc(t) + '</p><div class="cs-bs"><button type="button" class="yes" data-close>OK</button></div>'); }
    function ask(t, yes, fn) { openModal("<p>" + esc(t) + '</p><div class="cs-bs"><button type="button" class="yes">' + yes + '</button><button type="button" data-close>Cancel</button></div>'); modal.querySelector(".yes").addEventListener("click", function () { closeModal(); fn(); }); }
    function exportBox() {
      openModal('<h3>Export your picture</h3><p class="cs-n">This makes a finished picture file and downloads it to this computer.</p><div class="cs-ex"><canvas></canvas><div><label class="cs-f"><span class="cs-l">File type</span><select id="cs-fmt"><option value="png">PNG (best for designs, keeps see-through parts)</option><option value="jpeg">JPEG (best for photos, smaller file)</option></select></label><label class="cs-f"><span class="cs-l">Size</span><select id="cs-sc">' + [[1, "Full size"], [.5, "Half size"], [2, "Double size (for printing)"]].filter(function (s) { return Math.max(doc.w, doc.h) * s[0] <= 4000; }).map(function (s) { return '<option value="' + s[0] + '">' + s[1] + ": " + Math.round(doc.w * s[0]) + " × " + Math.round(doc.h * s[0]) + "</option>"; }).join("") + '</select></label><p class="cs-n" id="cs-exn"></p></div></div><div class="cs-bs"><button type="button" class="yes">Download picture</button><button type="button" data-close>Cancel</button></div>');
      var c = E.compose(doc), pv = modal.querySelector("canvas"), k = Math.min(1, 260 / Math.max(c.width, c.height)), fmt = modal.querySelector("#cs-fmt"); pv.width = c.width * k; pv.height = c.height * k; pv.getContext("2d").drawImage(c, 0, 0, pv.width, pv.height);
      function say() { var clear = false, d = E.c2d(E.compose(doc, { scale: Math.min(1, 80 / Math.max(doc.w, doc.h)) })); d = d.getImageData(0, 0, d.canvas.width, d.canvas.height).data; for (var i = 3; i < d.length; i += 4) if (d[i] < 250) { clear = true; break; } modal.querySelector("#cs-exn").textContent = clear && fmt.value === "jpeg" ? "JPEG can't be see-through. Clear parts will turn white. Choose PNG to keep them." : ""; }
      fmt.addEventListener("change", say); if (doc.mode === "photo" && !doc.layers.some(function (l) { return l.mask && l.mask.length; })) fmt.value = "jpeg"; say();
      modal.querySelector(".yes").addEventListener("click", function () { var f = fmt.value, s = +modal.querySelector("#cs-sc").value; closeModal(); ed.exportAs(f, s); });
    }
    ed.exportAs = function (f, s, silent) {
      var c = E.compose(doc, { scale: s || 1 });
      if (f === "jpeg") { var o = E.canvas(c.width, c.height), x = o.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, o.width, o.height); x.drawImage(c, 0, 0); c = o; }
      return new Promise(function (ok) { c.toBlob(function (b) { if (!silent) E.download(b, (opts.name || "my-picture") + (f === "png" ? ".png" : ".jpg")); ed.exports.push({ f: f, w: c.width, h: c.height }); used("export"); saveSoon(); changed(); ok(b); }, "image/" + f, .92); });
    };
    function newBox() {
      openModal('<h3>New project</h3><p class="cs-n">Your current project here will be replaced. Save a project file first if you want to keep it.</p><h4>Edit a photo</h4><div class="cs-grid">' + Object.keys(A.photos).map(function (k) { return '<button type="button" data-np="' + k + '"><img loading="lazy" src="' + E.ROOT + "images/academy/creative/" + k + '.jpg" alt=""><span>' + A.photos[k].name + "</span></button>"; }).join("") + '</div><div class="cs-bs"><button type="button" data-nf>Open a photo from this computer…</button></div><h4>Start a blank design</h4><div class="cs-bs">' + A.SIZES.map(function (s, i) { return '<button type="button" data-ns="' + i + '">' + s[0] + "<small>" + s[1] + " × " + s[2] + "</small></button>"; }).join("") + '</div><h4>Start from a simple template</h4><div class="cs-bs">' + A.templates.map(function (t, i) { return '<button type="button" data-nt="' + i + '">' + t.name + "</button>"; }).join("") + '</div><div class="cs-bs"><button type="button" data-close>Cancel</button></div>');
      modal.onclick = function (e) {
        var b = e.target.closest("button"); if (!b || modal.hidden) return; var g = function (n) { return b.getAttribute(n); };
        function go(d) { closeModal(); modal.onclick = null; ed.exports = []; ed.used = {}; begin(d); }
        if (b.hasAttribute("data-np")) { var p = A.photos[g("data-np")]; go(E.photoDoc("photo:" + g("data-np"), p.w, p.h)); }
        else if (b.hasAttribute("data-ns")) { var s = A.SIZES[+g("data-ns")]; go(E.doc({ w: s[1], h: s[2] })); }
        else if (b.hasAttribute("data-nt")) go(A.templates[+g("data-nt")].make());
        else if (b.hasAttribute("data-nf")) pickFile("image/png,image/jpeg,image/webp", function (f) { E.openPicture(f).then(function (p) { go(E.photoDoc(p.src, p.w, p.h)); }).catch(function (x) { note(x.message); }); });
      };
    }

    /* ---------- opening a project ---------- */
    function begin(d, orig, keepUsed) {
      if (!keepUsed) { ed.used = ed.used || {}; }
      return E.loadAll(d).then(function () {
        if (dead) return;
        d.layers.forEach(E.fixText);
        doc = d; last = JSON.stringify(doc); original = orig || last; undo = []; redo = []; compare = false; crop = null;
        var b = E.baseLayer(doc); sel = b ? b.id : null; sideTab = "edit"; setTool("move", true); fit(); sizeStage(); panels(); render(); changed(); saveSoon();
        if (opts.onBegin) opts.onBegin(ed);
      });
    }
    ed.begin = begin;
    ed.doc = function () { return doc; };
    ed.setDoc = function (d) { doc = d; return E.loadAll(d).then(function () { d.layers.forEach(E.fixText); fit(); commit(); }); };
    ed.select = function (id) { sel = id; panels(); render(); };
    ed.commit = commit; ed.el = root; ed.save = save; ed.fit = function () { fit(); render(); };
    ed.original = function () { return JSON.parse(original); };
    ed.destroy = function () { if (dead) return; save(); dead = true; if (full) setFull(false); if (ro) ro.disconnect(); };
    drawTools();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (!root.isConnected) { ed.destroy(); return; } sizeStage(); }) : null;
    if (ro) ro.observe(stage); else window.addEventListener("resize", sizeStage);
    window.addEventListener("pagehide", function () { if (!dead && root.isConnected) save(); });
    ed.ready = (opts.key && !opts.restart ? E.store.get(opts.key) : Promise.resolve(null)).then(function (p) {
      var d = p && E.unpack(p);
      if (d) { ed.exports = Array.isArray(p.exports) ? p.exports : []; ed.used = p.used || {}; saveMsg = "✓ Opened your saved work"; return begin(d, safeOriginal(p.original), true); }
      return begin(opts.start ? opts.start() : E.doc({}));
    });
    return ed;
  };
})();
