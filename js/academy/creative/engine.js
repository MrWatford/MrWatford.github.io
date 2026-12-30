/* Watford Creative Studio — picture engine (no screen parts in here).
   A project ("doc") is plain data, so it can be saved, undone, and reopened:
     { v:1, mode:"photo"|"design", w, h, bg, bg2, layers:[ bottom … top ] }
   Every layer has: id, type ("image"|"text"|"shape"), name, x, y (its CENTER), w, h, rot,
     flipH, flipV, opacity (0–100), hidden, locked, shadow
     image: src, crop{x,y,w,h} (parts of the picture, 0–1), adj{…}, heal[], mask[], border, borderColor, round
     text:  text, font, size, color, bold, italic, align, back, outline, outlineColor
     shape: shape, fill, fill2, stroke, strokeW
   All editing keeps the first picture untouched: "heal" (spot fixes) and "mask" (see-through parts)
   are lists of steps that are replayed. Everything happens in this browser; nothing is uploaded. */
(function () {
  "use strict";
  var me = document.currentScript && document.currentScript.src || "";
  var ROOT = me.replace(/js\/academy\/creative\/engine\.js.*$/, "");
  var E = window.WCS = { ROOT: ROOT, MAX: 1600 };

  /* ---------- helpers ---------- */
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function c2d(c) { return c.getContext("2d", { willReadFrequently: true }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function hex(c) { var n = parseInt(String(c).slice(1), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function toHex(r, g, b) { return "#" + [r, g, b].map(function (v) { return Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0"); }).join(""); }
  function seeded(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  var nextId = 1;
  function newId() { return "L" + (Date.now() % 1e7).toString(36) + (nextId++).toString(36); }
  E.canvas = canvas; E.clamp = clamp; E.clone = clone; E.hex = hex; E.toHex = toHex; E.seeded = seeded; E.newId = newId; E.c2d = c2d;

  /* ---------- picture sources ----------
     "photo:lake"  a photo file    "art:robot"  a built-in drawing    "practice:dark-lake"  a damaged practice copy
     "user:abc"    a picture the student opened (kept in E.userImages as a data URL) */
  E.userImages = {};
  var srcCache = {}, srcWait = {};
  E.SIZE_ART = 700;
  function loadImg(url) {
    return new Promise(function (ok, no) {
      var im = new Image();
      im.onload = function () { ok(im); };
      im.onerror = function () { no(new Error("picture did not load")); };
      im.src = url;
    });
  }
  function draw(im, w, h) { var c = canvas(w, h); c2d(c).drawImage(im, 0, 0, c.width, c.height); return c; }
  E.load = function (key) {
    if (srcCache[key]) return Promise.resolve(srcCache[key]);
    if (srcWait[key]) return srcWait[key];
    var A = window.WCSAssets, kind = key.split(":")[0], id = key.split(":")[1], p;
    if (kind === "photo" && A.photos[id]) p = loadImg(ROOT + "images/academy/creative/" + id + ".jpg").then(function (im) { return draw(im, im.naturalWidth, im.naturalHeight); });
    else if (kind === "art" && A.art[id]) {
      var a = A.art[id], s = E.SIZE_ART / Math.max(a.w, a.h);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + Math.round(a.w * s) + '" height="' + Math.round(a.h * s) + '" viewBox="0 0 ' + a.w + " " + a.h + '">' + a.svg + "</svg>";
      p = loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)).then(function (im) { return draw(im, a.w * s, a.h * s); });
    } else if (kind === "practice" && A.practice[id]) {
      var pr = A.practice[id];
      p = E.load(pr.from).then(function (c) { var o = canvas(c.width, c.height); c2d(o).drawImage(c, 0, 0); return pr.make(o) || o; });
    } else if (kind === "user" && E.userImages[id]) p = loadImg(E.userImages[id]).then(function (im) { return draw(im, im.naturalWidth, im.naturalHeight); });
    else p = Promise.reject(new Error("Unknown picture: " + key));
    srcWait[key] = p.then(function (c) { srcCache[key] = c; delete srcWait[key]; return c; }, function (e) { delete srcWait[key]; throw e; });
    return srcWait[key];
  };
  E.source = function (key) { return srcCache[key] || null; };
  E.addUserImage = function (dataUrl) { var id = newId().toLowerCase(); E.userImages[id] = dataUrl; return "user:" + id; };
  E.loadAll = function (doc) {
    var keys = {};
    doc.layers.forEach(function (l) { if (l.type === "image") keys[l.src] = 1; });
    return Promise.all(Object.keys(keys).map(function (k) { return E.load(k).catch(function () { return null; }); })
      .concat(doc.layers.filter(function (l) { return l.type === "text"; }).map(E.loadFont)));
  };

  /* ---------- fonts ---------- */
  E.FONTS = [
    { id: "Nunito Sans", css: '"Nunito Sans", Arial, sans-serif', look: "Clean" },
    { id: "Fredoka", css: 'Fredoka, "Trebuchet MS", sans-serif', look: "Friendly" },
    { id: "Anton", css: 'Anton, Impact, "Arial Narrow", sans-serif', look: "Movie poster" },
    { id: "Bebas Neue", css: '"Bebas Neue", Impact, sans-serif', look: "Tall headline" },
    { id: "Merriweather", css: "Merriweather, Georgia, serif", look: "Book" },
    { id: "Playfair Display", css: '"Playfair Display", Georgia, serif', look: "Magazine" },
    { id: "Pacifico", css: 'Pacifico, "Brush Script MT", cursive', look: "Brush" },
    { id: "Orbitron", css: 'Orbitron, "Courier New", monospace', look: "Science fiction" },
    { id: "Special Elite", css: '"Special Elite", "Courier New", monospace', look: "Typewriter" },
    { id: "Patrick Hand SC", css: '"Patrick Hand SC", "Comic Sans MS", cursive', look: "Handwriting" }
  ];
  function fontCss(id) { return (E.FONTS.filter(function (f) { return f.id === id; })[0] || E.FONTS[0]).css; }
  function fontOf(l, size) { return (l.italic ? "italic " : "") + (l.bold ? "700 " : "400 ") + (size || l.size) + "px " + fontCss(l.font); }
  E.fontCss = fontCss;
  E.loadFont = function (l) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.race([document.fonts.load((l.italic ? "italic " : "") + (l.bold ? "700 " : "400 ") + '40px "' + l.font + '"').catch(function () {}), new Promise(function (r) { setTimeout(r, 2500); })]);
  };

  /* ---------- new layers ---------- */
  var ADJ = { exposure: 0, brightness: 0, contrast: 0, saturation: 0, warmth: 0, tint: 0, gray: 0, sepia: 0, blur: 0, sharpen: 0 };
  E.ADJ = ADJ;
  function base(o, d) {
    return Object.assign({ id: newId(), name: "", x: 0, y: 0, w: 100, h: 100, rot: 0, flipH: false, flipV: false, opacity: 100, hidden: false, locked: false, shadow: false }, d, o);
  }
  E.image = function (o) {
    var l = base(o, { type: "image", src: "", crop: { x: 0, y: 0, w: 1, h: 1 }, heal: [], mask: [], border: 0, borderColor: "#ffffff", round: 0 });
    l.adj = Object.assign({}, ADJ, o.adj || {});
    return l;
  };
  E.text = function (o) {
    var l = base(o, { type: "text", text: "Your text", font: "Nunito Sans", size: 48, color: "#1c2333", bold: true, italic: false, align: "center", back: "", outline: 0, outlineColor: "#000000" });
    if (!l.name) l.name = "Text";
    return E.fixText(l);
  };
  E.shape = function (o) {
    var l = base(o, { type: "shape", shape: "rect", fill: "#2f6fc4", fill2: "", stroke: "#1c2333", strokeW: 0 });
    if (!l.name) l.name = "Shape";
    return l;
  };
  E.doc = function (o) { return Object.assign({ v: 1, mode: "design", w: 1000, h: 700, bg: "#ffffff", bg2: "", layers: [] }, o); };
  /* A photo project: the canvas is exactly as big as the photo, and the photo is locked in place. */
  E.photoDoc = function (src, w, h, extra) {
    var l = E.image(Object.assign({ src: src, name: "Photo", x: w / 2, y: h / 2, w: w, h: h, locked: true, base: true }, extra || {}));
    return E.doc({ mode: "photo", w: w, h: h, bg: "", layers: [l] });
  };
  E.baseLayer = function (doc) { return doc.layers.filter(function (l) { return l.base; })[0] || null; };

  /* ---------- text layout ---------- */
  var measure = c2d(canvas(4, 4));
  E.textLines = function (l) {
    measure.font = fontOf(l);
    var out = [], max = Math.max(l.size * .8, l.w);
    String(l.text).split("\n").forEach(function (para) {
      var line = "";
      para.split(/(\s+)/).forEach(function (word) {
        if (measure.measureText(line + word).width <= max || !word.trim()) { line += word; return; }
        if (line.trim()) { out.push(line.replace(/\s+$/, "")); line = ""; }
        while (measure.measureText(word).width > max && word.length > 1) {
          var n = word.length - 1;
          while (n > 1 && measure.measureText(word.slice(0, n)).width > max) n--;
          out.push(word.slice(0, n)); word = word.slice(n);
        }
        line = word;
      });
      out.push(line.replace(/\s+$/, ""));
    });
    return out;
  };
  E.LINE = 1.2;
  E.fixText = function (l) { if (l.type === "text") l.h = Math.max(1, E.textLines(l).length) * l.size * E.LINE; return l; };
  E.textInk = function (l) {   // the part of the box that really holds letters: [left, top, right, bottom] from the center
    measure.font = fontOf(l);
    var ws = E.textLines(l).map(function (t) { return measure.measureText(t).width; });
    var w = Math.min(l.w, Math.max.apply(null, ws.concat(1)));
    var left = l.align === "left" ? -l.w / 2 : l.align === "right" ? l.w / 2 - w : -w / 2;
    return [left, -l.h / 2, left + w, l.h / 2];
  };

  /* ---------- shapes ---------- */
  function star(p, w, h, n, inner) {
    for (var i = 0; i < n * 2; i++) {
      var a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? inner : 1;
      p[i ? "lineTo" : "moveTo"](Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r);
    }
    p.closePath();
  }
  function rounded(p, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath();
  }
  E.shapePath = function (kind, w, h) {
    var p = new Path2D(), W = w / 2, H = h / 2, A = window.WCSAssets;
    if (kind === "round") rounded(p, -W, -H, w, h, Math.min(w, h) * .18);
    else if (kind === "pill") rounded(p, -W, -H, w, h, Math.min(w, h) / 2);
    else if (kind === "circle") p.ellipse(0, 0, W, H, 0, 0, Math.PI * 2);
    else if (kind === "triangle") { p.moveTo(0, -H); p.lineTo(W, H); p.lineTo(-W, H); p.closePath(); }
    else if (kind === "diamond") { p.moveTo(0, -H); p.lineTo(W, 0); p.lineTo(0, H); p.lineTo(-W, 0); p.closePath(); }
    else if (kind === "star") star(p, w, h, 5, .42);
    else if (kind === "burst") star(p, w, h, 14, .8);
    else if (kind === "arrow") { p.moveTo(-W, -H * .4); p.lineTo(W * .3, -H * .4); p.lineTo(W * .3, -H); p.lineTo(W, 0); p.lineTo(W * .3, H); p.lineTo(W * .3, H * .4); p.lineTo(-W, H * .4); p.closePath(); }
    else if (kind === "ribbon") { p.moveTo(-W, -H); p.lineTo(W, -H); p.lineTo(W - H * .7, 0); p.lineTo(W, H); p.lineTo(-W, H); p.lineTo(-W + H * .7, 0); p.closePath(); }
    else if (kind === "bubble") { var bh = h * .78; rounded(p, -W, -H, w, bh, Math.min(w, bh) * .22); p.moveTo(-W * .5, -H + bh - 1); p.lineTo(-W * .62, H); p.lineTo(-W * .1, -H + bh - 1); p.closePath(); }
    else if (kind === "rays") { for (var i = 0; i < 16; i++) { var a = i * Math.PI / 8; p.moveTo(0, 0); p.lineTo(Math.cos(a) * W, Math.sin(a) * H); p.lineTo(Math.cos(a + .2) * W, Math.sin(a + .2) * H); p.closePath(); } }
    else if (kind === "dots") { for (var r = 0; r < 5; r++) for (var q = 0; q < 8; q++) { var cx = -W + w * (q + .5) / 8, cy = -H + h * (r + .5) / 5, rr = Math.min(w / 8, h / 5) * .2; p.moveTo(cx + rr, cy); p.arc(cx, cy, rr, 0, Math.PI * 2); } }
    else if (kind === "confetti") { var R = seeded(77); for (var k = 0; k < 46; k++) { var x = -W + R() * w, y = -H + R() * h, s = Math.min(w, h) * (.018 + R() * .03); if (k % 3) { p.moveTo(x, y); p.lineTo(x + s, y + s * .5); p.lineTo(x + s * .6, y + s * 1.3); p.lineTo(x - s * .4, y + s * .8); p.closePath(); } else { p.moveTo(x + s * .5, y); p.arc(x, y, s * .5, 0, Math.PI * 2); } } }
    else if (kind === "film") { p.rect(-W, -H, w, h); var n = Math.max(3, Math.round(w / h * 3)), g = w / n; for (var m = 0; m < n; m++) [-H + h * .06, H - h * .2].forEach(function (yy) { var hx = -W + g * (m + .28); p.moveTo(hx, yy); p.lineTo(hx, yy + h * .14); p.lineTo(hx + g * .44, yy + h * .14); p.lineTo(hx + g * .44, yy); p.closePath(); }); }
    else if (kind === "frame") { var t = Math.min(w, h) * .05; p.rect(-W, -H, w, h); p.moveTo(-W + t, -H + t); p.lineTo(-W + t, H - t); p.lineTo(W - t, H - t); p.lineTo(W - t, -H + t); p.closePath(); }
    else if (kind === "corners") { var cl = Math.min(w, h) * .22, ct = Math.min(w, h) * .03; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) { var X = c[0] * W, Y = c[1] * H, sx = -c[0], sy = -c[1]; p.moveTo(X, Y); p.lineTo(X + sx * cl, Y); p.lineTo(X + sx * cl, Y + sy * ct); p.lineTo(X + sx * ct, Y + sy * ct); p.lineTo(X + sx * ct, Y + sy * cl); p.lineTo(X, Y + sy * cl); p.closePath(); }); }
    else if (kind.indexOf("icon-") === 0 && A && A.icons[kind.slice(5)]) {
      p.addPath(new Path2D(A.icons[kind.slice(5)].d), new DOMMatrix([w / 24, 0, 0, h / 24, -W, -H]));
    } else p.rect(-W, -H, w, h);
    return p;
  };

  /* ---------- pixels: spot fixes and see-through parts ---------- */
  var baseCache = {}, adjCache = {}, cacheOrder = [];
  function remember(store, key, val) {
    store[key] = val; cacheOrder.push([store, key]);
    while (cacheOrder.length > 24) { var o = cacheOrder.shift(); delete o[0][o[1]]; }
    return val;
  }
  function applyHeal(ctx, h) {
    var r = h.r, d = Math.ceil(r * 2), p = canvas(d, d), px = c2d(p);
    px.drawImage(ctx.canvas, h.sx - r, h.sy - r, d, d, 0, 0, d, d);
    if (h.dc) { var im = px.getImageData(0, 0, d, d), a = im.data; for (var i = 0; i < a.length; i += 4) { a[i] += h.dc[0]; a[i + 1] += h.dc[1]; a[i + 2] += h.dc[2]; } px.putImageData(im, 0, 0); }
    px.globalCompositeOperation = "destination-in";
    var g = px.createRadialGradient(r, r, r * .55, r, r, r);
    g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
    px.fillStyle = g; px.fillRect(0, 0, d, d);
    ctx.drawImage(p, h.x - r, h.y - r);
  }
  /* Finds the closest matching clean patch near a spot (used by the Spot Fixer). */
  E.findPatch = function (c, x, y, r) {
    var ctx = c2d(c), W = c.width, H = c.height;
    function ring(cx, cy, inner) {
      var s = [0, 0, 0], v = 0, n = 0, all = [];
      for (var i = 0; i < 24; i++) {
        var a = i * Math.PI / 12, rr = inner ? r * (i % 2 ? .45 : .85) : r * 1.12, px = Math.round(cx + Math.cos(a) * rr), py = Math.round(cy + Math.sin(a) * rr);
        if (px < 0 || py < 0 || px >= W || py >= H) continue;
        var d = ctx.getImageData(px, py, 1, 1).data; all.push(d); s[0] += d[0]; s[1] += d[1]; s[2] += d[2]; n++;
      }
      if (!n) return null;
      s = s.map(function (q) { return q / n; });
      all.forEach(function (d) { v += Math.abs(d[0] - s[0]) + Math.abs(d[1] - s[1]) + Math.abs(d[2] - s[2]); });
      return { m: s, v: v / n };
    }
    var want = ring(x, y, false), best = null;
    if (!want) return null;
    [2.3, 3.2, 4.4].forEach(function (k) {
      for (var i = 0; i < 12; i++) {
        var a = i * Math.PI / 6, sx = x + Math.cos(a) * r * k, sy = y + Math.sin(a) * r * k;
        if (sx - r < 0 || sy - r < 0 || sx + r > W || sy + r > H) continue;
        var got = ring(sx, sy, true); if (!got) continue;
        var diff = Math.abs(got.m[0] - want.m[0]) + Math.abs(got.m[1] - want.m[1]) + Math.abs(got.m[2] - want.m[2]);
        var score = diff + Math.abs(got.v - want.v) * .8 + k * 2;
        if (!best || score < best.score) best = { score: score, x: sx, y: sy, dc: [0, 1, 2].map(function (q) { return Math.round(clamp(want.m[q] - got.m[q], -30, 30)); }) };
      }
    });
    return best;
  };
  function colorMask(ctx, op) {
    var W = ctx.canvas.width, H = ctx.canvas.height, im = ctx.getImageData(0, 0, W, H), d = im.data;
    var x = clamp(Math.round(op.x), 0, W - 1), y = clamp(Math.round(op.y), 0, H - 1), i0 = (y * W + x) * 4;
    var R = d[i0], G = d[i0 + 1], B = d[i0 + 2], tol = Math.max(1, op.tol) * 2.2, soft = tol * 1.35;
    function dist(i) { var a = d[i] - R, b = d[i + 1] - G, c = d[i + 2] - B; return Math.sqrt(a * a + b * b + c * c); }
    function cut(i, q) { d[i + 3] = q <= tol ? 0 : Math.min(d[i + 3], Math.round((q - tol) / (soft - tol) * 255)); }
    if (d[i0 + 3] === 0) return;
    if (op.all) { for (var i = 0; i < d.length; i += 4) { var q = dist(i); if (q < soft) cut(i, q); } }
    else {
      var seen = new Uint8Array(W * H), stack = [y * W + x]; seen[y * W + x] = 1;
      while (stack.length) {
        var p = stack.pop(), qd = dist(p * 4);
        if (qd >= soft) continue;
        cut(p * 4, qd);
        if (qd > tol) continue;
        var px = p % W;
        if (px > 0 && !seen[p - 1]) { seen[p - 1] = 1; stack.push(p - 1); }
        if (px < W - 1 && !seen[p + 1]) { seen[p + 1] = 1; stack.push(p + 1); }
        if (p >= W && !seen[p - W]) { seen[p - W] = 1; stack.push(p - W); }
        if (p < W * (H - 1) && !seen[p + W]) { seen[p + W] = 1; stack.push(p + W); }
      }
    }
    ctx.putImageData(im, 0, 0);
  }
  function strokePts(ctx, pts, r) {
    ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = r * 2; ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    if (pts.length === 2) ctx.lineTo(pts[0] + .01, pts[1]);
    for (var i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.stroke();
  }
  function applyMask(ctx, op, healed) {
    if (op.t === "color") return colorMask(ctx, op);
    if (op.t === "erase") { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.strokeStyle = "#000"; strokePts(ctx, op.pts, op.r); ctx.restore(); return; }
    var t = canvas(ctx.canvas.width, ctx.canvas.height), tx = c2d(t);
    tx.strokeStyle = "#000"; strokePts(tx, op.pts, op.r);
    tx.globalCompositeOperation = "source-in"; tx.drawImage(healed, 0, 0);
    ctx.drawImage(t, 0, 0);
  }
  E.basePixels = function (l) {     // the picture after spot fixes and see-through steps, before color changes
    var s = srcCache[l.src]; if (!s) return null;
    if (!l.heal.length && !l.mask.length) return s;
    var key = l.src + "|" + JSON.stringify(l.heal) + "|" + JSON.stringify(l.mask);
    if (baseCache[key]) return baseCache[key];
    var healed = s;
    if (l.heal.length) {
      var hk = l.src + "|" + JSON.stringify(l.heal) + "|[]";
      healed = baseCache[hk];
      if (!healed) { healed = canvas(s.width, s.height); var hx = c2d(healed); hx.drawImage(s, 0, 0); l.heal.forEach(function (h) { applyHeal(hx, h); }); remember(baseCache, hk, healed); }
    }
    if (!l.mask.length) return healed;
    // Start from the longest list of steps already worked out, so painting stays quick.
    var out = null, from = 0;
    for (var n = l.mask.length - 1; n > 0 && !out; n--) { var pk = l.src + "|" + JSON.stringify(l.heal) + "|" + JSON.stringify(l.mask.slice(0, n)); if (baseCache[pk]) { out = canvas(s.width, s.height); c2d(out).drawImage(baseCache[pk], 0, 0); from = n; } }
    if (!out) { out = canvas(s.width, s.height); c2d(out).drawImage(healed, 0, 0); }
    var ctx = c2d(out);
    l.mask.slice(from).forEach(function (op) { applyMask(ctx, op, healed); });
    return remember(baseCache, key, out);
  };

  /* ---------- pixels: light, color, and effects ---------- */
  function boxBlur(d, W, H, r) {
    var t = new Uint8ClampedArray(d.length), n = r * 2 + 1;
    function pass(src, dst, len, lines, step, jump) {
      for (var l = 0; l < lines; l++) for (var c = 0; c < 3; c++) {
        var o = l * jump + c, sum = 0;
        for (var i = -r; i <= r; i++) sum += src[o + clamp(i, 0, len - 1) * step];
        for (var j = 0; j < len; j++) { dst[o + j * step] = sum / n; sum += src[o + Math.min(len - 1, j + r + 1) * step] - src[o + Math.max(0, j - r) * step]; }
      }
    }
    for (var k = 0; k < 2; k++) { pass(d, t, W, H, 4, W * 4); pass(t, d, H, W, W * 4, 4); }
  }
  E.adjust = function (src, a) {
    var W = src.width, H = src.height, out = canvas(W, H), ctx = c2d(out);
    ctx.drawImage(src, 0, 0);
    var im = ctx.getImageData(0, 0, W, H), d = im.data, i;
    var blur = Math.round(a.blur / 100 * Math.max(W, H) * .03);
    if (blur > 0) boxBlur(d, W, H, blur);
    if (a.sharpen > 0) { var b = new Uint8ClampedArray(d); boxBlur(b, W, H, 1); var k = a.sharpen / 100 * 2.2; for (i = 0; i < d.length; i++) if (i % 4 !== 3) d[i] = d[i] + (d[i] - b[i]) * k; }
    var ev = Math.pow(2, a.exposure / 50), br = a.brightness * 1.1, ct = a.contrast >= 0 ? 1 + a.contrast / 60 : 1 + a.contrast / 125;
    var shift = [a.warmth * .45, a.tint * -.4, a.warmth * -.45], lut = [0, 1, 2].map(function (c) {
      var t = new Float32Array(256);
      for (var v = 0; v < 256; v++) t[v] = clamp((clamp(v * ev + shift[c] + (c !== 1 ? a.tint * .12 : 0), 0, 255) - 128) * ct + 128 + br, 0, 255);
      return t;
    });
    var sat = 1 + a.saturation / 100 * (a.saturation > 0 ? 1.3 : 1), g = a.gray / 100, s = a.sepia / 100;
    for (i = 0; i < d.length; i += 4) {
      var r = lut[0][d[i]], q = lut[1][d[i + 1]], u = lut[2][d[i + 2]], y = .299 * r + .587 * q + .114 * u;
      if (sat !== 1) { r = y + (r - y) * sat; q = y + (q - y) * sat; u = y + (u - y) * sat; }
      if (g) { r += (y - r) * g; q += (y - q) * g; u += (y - u) * g; }
      if (s) { r += (y * 1.08 + 18 - r) * s; q += (y * .93 + 8 - q) * s; u += (y * .72 - u) * s; }
      d[i] = r; d[i + 1] = q; d[i + 2] = u;
    }
    ctx.putImageData(im, 0, 0);
    return out;
  };
  function plain(a) { return !Object.keys(ADJ).some(function (k) { return a[k]; }); }
  E.pixels = function (l) {
    var b = E.basePixels(l); if (!b) return null;
    if (plain(l.adj)) return b;
    var key = l.src + "|" + JSON.stringify([l.heal, l.mask, l.adj]);
    return adjCache[key] || remember(adjCache, key, E.adjust(b, l.adj));
  };

  /* ---------- drawing ---------- */
  function withAlpha(c) { var h = hex(c); return "rgba(" + h[0] + "," + h[1] + "," + h[2] + ",0)"; }
  E.drawLayer = function (ctx, l, scale) {
    if (l.hidden) return;
    ctx.save();
    ctx.translate(l.x, l.y); ctx.rotate(l.rot * Math.PI / 180); ctx.scale(l.flipH ? -1 : 1, l.flipV ? -1 : 1);
    ctx.globalAlpha = l.opacity / 100;
    if (l.shadow) { var sh = clamp(Math.min(l.type === "text" ? l.size : Math.min(l.w, l.h), 400) * .06, 3, 18) * (scale || 1); ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = sh * 1.4; ctx.shadowOffsetX = sh * .4; ctx.shadowOffsetY = sh * .6; }
    if (l.type === "image") {
      var p = E.pixels(l);
      if (!p) { ctx.fillStyle = "#d5dbe5"; ctx.fillRect(-l.w / 2, -l.h / 2, l.w, l.h); ctx.restore(); return; }
      var path = new Path2D(), rr = l.round / 100;
      if (rr >= .99) path.ellipse(0, 0, l.w / 2, l.h / 2, 0, 0, Math.PI * 2); else if (rr > 0) rounded(path, -l.w / 2, -l.h / 2, l.w, l.h, Math.min(l.w, l.h) / 2 * rr); else path.rect(-l.w / 2, -l.h / 2, l.w, l.h);
      if (l.border) { ctx.lineJoin = "miter"; ctx.lineWidth = l.border * 2; ctx.strokeStyle = l.borderColor; ctx.stroke(path); ctx.shadowColor = "transparent"; }
      if (rr > 0) { if (l.shadow && !l.border) { ctx.fillStyle = "#777"; ctx.fill(path); } ctx.shadowColor = "transparent"; ctx.clip(path); }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(p, l.crop.x * p.width, l.crop.y * p.height, l.crop.w * p.width, l.crop.h * p.height, -l.w / 2, -l.h / 2, l.w, l.h);
    } else if (l.type === "shape") {
      var sp = E.shapePath(l.shape, l.w, l.h), did = false;
      if (l.fill) {
        if (l.fill2) { var g = ctx.createLinearGradient(0, -l.h / 2, 0, l.h / 2); g.addColorStop(0, l.fill); g.addColorStop(1, l.fill2 === "clear" ? withAlpha(l.fill) : l.fill2); ctx.fillStyle = g; } else ctx.fillStyle = l.fill;
        ctx.fill(sp); did = true;
      }
      if (l.strokeW) { if (did) ctx.shadowColor = "transparent"; ctx.lineJoin = "round"; ctx.lineWidth = l.strokeW; ctx.strokeStyle = l.stroke; ctx.stroke(sp); }
    } else {
      var lines = E.textLines(l), lh = l.size * E.LINE;
      if (l.back) { var k = E.textInk(l), pad = l.size * .25, bp = new Path2D(); rounded(bp, k[0] - pad, k[1] - pad * .4, k[2] - k[0] + pad * 2, k[3] - k[1] + pad * .8, l.size * .15); ctx.fillStyle = l.back; ctx.fill(bp); ctx.shadowColor = "transparent"; }
      ctx.font = fontOf(l); ctx.textAlign = l.align; ctx.textBaseline = "middle";
      var tx = l.align === "left" ? -l.w / 2 : l.align === "right" ? l.w / 2 : 0;
      lines.forEach(function (t, i) {
        var y = -l.h / 2 + lh * (i + .5) + l.size * .04;
        if (l.outline) { ctx.lineJoin = "round"; ctx.lineWidth = l.outline * 2; ctx.strokeStyle = l.outlineColor; ctx.strokeText(t, tx, y); ctx.shadowColor = "transparent"; }
        ctx.fillStyle = l.color; ctx.fillText(t, tx, y);
      });
    }
    ctx.restore();
  };
  E.compose = function (doc, o) {
    o = o || {};
    var s = o.scale || 1, c = o.into || canvas(doc.w * s, doc.h * s), ctx = c2d(c);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.scale(s, s);
    if (doc.bg) {
      if (doc.bg2) { var g = ctx.createLinearGradient(0, 0, 0, doc.h); g.addColorStop(0, doc.bg); g.addColorStop(1, doc.bg2); ctx.fillStyle = g; } else ctx.fillStyle = doc.bg;
      ctx.fillRect(0, 0, doc.w, doc.h);
    }
    doc.layers.forEach(function (l) { if (!(o.skip && o.skip(l))) E.drawLayer(ctx, l, s); });
    return c;
  };

  /* ---------- turning, flipping, cropping ---------- */
  E.mirror = function (doc, l, vertical) {
    if (vertical) l.flipV = !l.flipV; else l.flipH = !l.flipH;
    l.rot = norm(-l.rot); if (l.str) l.str = -l.str;
    if (l.base && doc.mode === "photo") { if (vertical) l.y = doc.h - l.y; else l.x = doc.w - l.x; }
  };
  function norm(a) { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; }
  E.norm = norm;
  E.turn = function (doc, l, dir) {
    if (l.base && doc.mode === "photo") {
      var W = doc.w, H = doc.h;
      doc.layers.forEach(function (k) { var x = k.x, y = k.y; if (dir > 0) { k.x = H - y; k.y = x; } else { k.x = y; k.y = W - x; } k.rot = norm(k.rot + 90 * dir); });
      doc.w = H; doc.h = W;
    } else l.rot = norm(l.rot + 90 * dir);
  };
  function cover(l, a) { a = Math.abs(a) * Math.PI / 180; return Math.cos(a) + Math.sin(a) * Math.max(l.w / l.h, l.h / l.w); }
  E.straighten = function (l, deg) {
    var old = l.str || 0, f = cover(l, deg) / cover(l, old);
    l.w *= f; l.h *= f; l.rot = norm(l.rot - old + deg); l.str = deg;
  };
  /* rect = {x,y,w,h} on the canvas (photo project) */
  E.cropDoc = function (doc, r) {
    doc.layers.forEach(function (l) { l.x -= r.x; l.y -= r.y; });
    doc.w = Math.max(20, Math.round(r.w)); doc.h = Math.max(20, Math.round(r.h));
  };
  /* rect measured inside the layer, from its center, before turning (design project) */
  E.cropLayer = function (l, r) {
    var fx = (r.x + l.w / 2) / l.w, fy = (r.y + l.h / 2) / l.h, fw = r.w / l.w, fh = r.h / l.h;
    if (l.flipH) fx = 1 - fx - fw; if (l.flipV) fy = 1 - fy - fh;
    l.crop = { x: l.crop.x + fx * l.crop.w, y: l.crop.y + fy * l.crop.h, w: l.crop.w * fw, h: l.crop.h * fh };
    var a = l.rot * Math.PI / 180, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    l.x += cx * Math.cos(a) - cy * Math.sin(a); l.y += cx * Math.sin(a) + cy * Math.cos(a);
    l.w = r.w; l.h = r.h;
  };
  /* canvas point -> point inside the layer (from its center, before turning/flipping) and back to picture pixels */
  E.toLocal = function (l, x, y) { var a = -l.rot * Math.PI / 180, dx = x - l.x, dy = y - l.y; return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) }; };
  E.toPixel = function (l, x, y) {
    var p = E.toLocal(l, x, y), s = srcCache[l.src]; if (!s) return null;
    var fx = (l.flipH ? -p.x : p.x) / l.w + .5, fy = (l.flipV ? -p.y : p.y) / l.h + .5;
    return { x: (l.crop.x + fx * l.crop.w) * s.width, y: (l.crop.y + fy * l.crop.h) * s.height, scale: l.crop.w * s.width / l.w };
  };
  E.fromPixel = function (l, px, py) {
    var s = srcCache[l.src], fx = (px / s.width - l.crop.x) / l.crop.w - .5, fy = (py / s.height - l.crop.y) / l.crop.h - .5;
    var x = fx * l.w * (l.flipH ? -1 : 1), y = fy * l.h * (l.flipV ? -1 : 1), a = l.rot * Math.PI / 180;
    return { x: l.x + x * Math.cos(a) - y * Math.sin(a), y: l.y + x * Math.sin(a) + y * Math.cos(a) };
  };
  E.bounds = function (l, ink) {
    var b = ink && l.type === "text" ? E.textInk(l) : [-l.w / 2, -l.h / 2, l.w / 2, l.h / 2], a = l.rot * Math.PI / 180, xs = [], ys = [];
    [[0, 1], [2, 1], [2, 3], [0, 3]].forEach(function (k) { var x = b[k[0]], y = b[k[1]]; xs.push(l.x + x * Math.cos(a) - y * Math.sin(a)); ys.push(l.y + x * Math.sin(a) + y * Math.cos(a)); });
    return { l: Math.min.apply(null, xs), r: Math.max.apply(null, xs), t: Math.min.apply(null, ys), b: Math.max.apply(null, ys) };
  };

  /* ---------- measuring (used by the project checks) ---------- */
  E.stats = function (c) {
    var k = Math.min(1, 160 / Math.max(c.width, c.height)), s = canvas(c.width * k, c.height * k), x = c2d(s); x.imageSmoothingQuality = "high";
    x.drawImage(c, 0, 0, s.width, s.height);
    var d = x.getImageData(0, 0, s.width, s.height).data, n = 0, m = 0, v = 0, sat = 0, hi = 0, lo = 0, R = 0, G = 0, B = 0, ys = [];
    for (var i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue;
      var r = d[i], g = d[i + 1], b = d[i + 2], y = .299 * r + .587 * g + .114 * b;
      ys.push(y); m += y; R += r; G += g; B += b; sat += Math.max(r, g, b) - Math.min(r, g, b); if (y > 250) hi++; if (y < 5) lo++; n++;
    }
    if (!n) return { n: 0, mean: 0, spread: 0, sat: 0, hi: 0, lo: 0, r: 0, g: 0, b: 0 };
    m /= n; ys.forEach(function (y) { v += (y - m) * (y - m); });
    return { n: n, mean: m, spread: Math.sqrt(v / n), sat: sat / n, hi: hi / n, lo: lo / n, r: R / n, g: G / n, b: B / n };
  };
  function lum(r, g, b) { return [r, g, b].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }).reduce(function (s, v, i) { return s + v * [.2126, .7152, .0722][i]; }, 0); }
  function ratio(a, b) { return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  E.contrastColors = function (a, b) { return ratio(lum.apply(null, hex(a)), lum.apply(null, hex(b))); };
  /* How well a text layer stands out from what is behind it (1 = not at all, 21 = black on white). */
  E.textContrast = function (doc, l) {
    var t = lum.apply(null, hex(l.color));
    if (l.back) return ratio(t, lum.apply(null, hex(l.back)));
    var idx = doc.layers.indexOf(l), under = E.compose(Object.assign({}, doc, { bg: doc.bg || "#ffffff", layers: doc.layers.slice(0, idx) }));
    var b = E.bounds(l, true), x = clamp(Math.floor(b.l), 0, doc.w - 1), y = clamp(Math.floor(b.t), 0, doc.h - 1), w = clamp(Math.ceil(b.r) - x, 1, doc.w - x), h = clamp(Math.ceil(b.b) - y, 1, doc.h - y);
    var s = canvas(24, 12); c2d(s).drawImage(under, x, y, w, h, 0, 0, 24, 12);
    var d = c2d(s).getImageData(0, 0, 24, 12).data, rs = [];
    for (var i = 0; i < d.length; i += 4) rs.push(ratio(t, lum(d[i], d[i + 1], d[i + 2])));
    rs.sort(function (p, q) { return p - q; });
    var low = rs[Math.floor(rs.length * .15)];          // 85% of the background is at least this different
    if (l.outline >= Math.max(2, l.size * .03)) low = Math.max(low, ratio(t, lum.apply(null, hex(l.outlineColor))));
    return low;
  };

  /* ---------- opening saved projects safely ----------
     A project file could be broken or edited by hand, so every value is checked and unknown things are dropped. */
  var MAXLAYERS = 80;
  function num(v, a, b, d) { v = Number(v); return isFinite(v) ? clamp(v, a, b) : d; }
  function color(v, d) { return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : d; }
  function str(v, n) { return typeof v === "string" ? v.slice(0, n) : ""; }
  E.clean = function (raw, images) {
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.layers)) return null;
    var A = window.WCSAssets, d = E.doc({ mode: raw.mode === "photo" ? "photo" : "design", w: Math.round(num(raw.w, 20, 3000, 1000)), h: Math.round(num(raw.h, 20, 3000, 700)), bg: color(raw.bg, ""), bg2: color(raw.bg2, "") });
    raw.layers.slice(0, MAXLAYERS).forEach(function (l) {
      if (!l || typeof l !== "object") return;
      var o = { id: /^[A-Za-z0-9]{1,20}$/.test(l.id) ? l.id : newId(), name: str(l.name, 40), x: num(l.x, -9e3, 9e3, 0), y: num(l.y, -9e3, 9e3, 0), w: num(l.w, 2, 9e3, 100), h: num(l.h, 2, 9e3, 100), rot: num(l.rot, -180, 180, 0),
        flipH: l.flipH === true, flipV: l.flipV === true, opacity: num(l.opacity, 0, 100, 100), hidden: l.hidden === true, locked: l.locked === true, shadow: l.shadow === true };
      if (l.ph === true) o.ph = true;
      if (l.tag) o.tag = str(l.tag, 30);
      if (l.type === "image") {
        var k = String(l.src).split(":"), ok = (k[0] === "photo" && A.photos[k[1]]) || (k[0] === "art" && A.art[k[1]]) || (k[0] === "practice" && A.practice[k[1]]) || (k[0] === "user" && (E.userImages[k[1]] || (images && images[k[1]])));
        if (!ok) return;
        if (k[0] === "user" && !E.userImages[k[1]]) E.userImages[k[1]] = images[k[1]];
        var c = l.crop || {}; o.src = k[0] + ":" + k[1];
        o.crop = { x: num(c.x, 0, 1, 0), y: num(c.y, 0, 1, 0), w: num(c.w, .001, 1, 1), h: num(c.h, .001, 1, 1) };
        o.border = num(l.border, 0, 200, 0); o.borderColor = color(l.borderColor, "#ffffff"); o.round = num(l.round, 0, 100, 0);
        o.adj = {}; Object.keys(ADJ).forEach(function (q) { o.adj[q] = num(l.adj && l.adj[q], -100, 100, 0); });
        o.heal = (Array.isArray(l.heal) ? l.heal : []).slice(0, 400).map(function (h) { return { x: num(h.x, 0, 4e3, 0), y: num(h.y, 0, 4e3, 0), r: num(h.r, 2, 400, 10), sx: num(h.sx, 0, 4e3, 0), sy: num(h.sy, 0, 4e3, 0), dc: [0, 1, 2].map(function (q) { return num(h.dc && h.dc[q], -60, 60, 0); }) }; });
        o.mask = (Array.isArray(l.mask) ? l.mask : []).slice(0, 400).map(function (m) {
          if (m.t === "color") return { t: "color", x: num(m.x, 0, 4e3, 0), y: num(m.y, 0, 4e3, 0), tol: num(m.tol, 1, 100, 20), all: m.all === true };
          return { t: m.t === "restore" ? "restore" : "erase", r: num(m.r, 1, 600, 10), pts: (Array.isArray(m.pts) ? m.pts : []).slice(0, 6000).map(function (v) { return num(v, -4e3, 8e3, 0); }) };
        }).filter(function (m) { return m.t === "color" || (m.pts.length >= 2 && m.pts.length % 2 === 0); });
        if (l.base === true) o.base = true; if (l.str) o.str = num(l.str, -20, 20, 0); if (l.work) o.work = str(l.work, 40);
        d.layers.push(E.image(o));
      } else if (l.type === "text") {
        o.text = str(l.text, 1200); o.font = E.FONTS.some(function (f) { return f.id === l.font; }) ? l.font : "Nunito Sans"; o.size = num(l.size, 6, 900, 48); o.color = color(l.color, "#1c2333");
        o.bold = l.bold === true; o.italic = l.italic === true; o.align = /^(left|right)$/.test(l.align) ? l.align : "center"; o.back = color(l.back, ""); o.outline = num(l.outline, 0, 40, 0); o.outlineColor = color(l.outlineColor, "#000000");
        d.layers.push(E.text(o));
      } else if (l.type === "shape") {
        o.shape = /^[a-z0-9-]{1,24}$/.test(l.shape) ? l.shape : "rect"; o.fill = color(l.fill, ""); o.fill2 = l.fill2 === "clear" ? "clear" : color(l.fill2, ""); o.stroke = color(l.stroke, "#1c2333"); o.strokeW = num(l.strokeW, 0, 100, 0);
        d.layers.push(E.shape(o));
      }
    });
    return d;
  };
  E.pack = function (doc, extra) {
    var im = {};
    doc.layers.forEach(function (l) { if (l.type === "image" && l.src.indexOf("user:") === 0) { var id = l.src.slice(5); if (E.userImages[id]) im[id] = E.userImages[id]; } });
    return Object.assign({ app: "watford-creative-studio", v: 1, doc: clone(doc), images: im }, extra || {});
  };
  E.unpack = function (p) {
    if (!p || p.app !== "watford-creative-studio" || !p.doc) return null;
    var im = {};
    Object.keys(p.images || {}).slice(0, 60).forEach(function (k) { if (/^[a-z0-9]{1,20}$/.test(k) && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.images[k])) im[k] = p.images[k]; });
    return E.clean(p.doc, im);
  };

  /* ---------- saving on this device (IndexedDB, so big pictures never crowd out lesson progress) ---------- */
  var dbp = null;
  function db() {
    if (!dbp) dbp = new Promise(function (ok, no) {
      if (!window.indexedDB) return no(new Error("no storage"));
      var r = indexedDB.open("watford-creative", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("projects"); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("projects", mode), q = fn(t.objectStore("projects")); t.oncomplete = function () { ok(q && q.result); }; t.onerror = t.onabort = function () { no(t.error); }; }); });
  }
  E.store = {
    put: function (k, v) { return tx("readwrite", function (s) { return s.put(v, k); }); },
    get: function (k) { return tx("readonly", function (s) { return s.get(k); }).catch(function () { return null; }); },
    del: function (k) { return tx("readwrite", function (s) { return s.delete(k); }).catch(function () {}); },
    all: function () {
      return db().then(function (d) { return new Promise(function (ok) { var out = [], t = d.transaction("projects", "readonly"), c = t.objectStore("projects").openCursor(); c.onsuccess = function () { var r = c.result; if (r) { out.push({ key: r.key, value: r.value }); r.continue(); } else ok(out); }; c.onerror = function () { ok(out); }; }); }).catch(function () { return []; });
    }
  };
})();
