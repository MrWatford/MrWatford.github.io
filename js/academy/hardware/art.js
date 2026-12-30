/* Watford PC Building Lab — original drawings (SVG made in code, so they stay sharp and load fast).
   PB.pic(key)            a "product picture" of a part or part type, 320 × 220
   PB.scene(build, opts)  the open computer case, drawn from the real build data at 1.25 px per mm */
(function () {
  "use strict";
  var PB = window.PB, P = PB.parts;
  function R(x, y, w, h, f, r, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (r ? ' rx="' + r + '"' : "") + (more ? " " + more : "") + "/>"; }
  function C(x, y, r, f, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (more ? " " + more : "") + "/>"; }
  function T(x, y, s, size, f, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + f + '" font-family="Nunito Sans,Arial,sans-serif" font-weight="800"' + (more ? " " + more : "") + ">" + s + "</text>"; }
  function L(d, c, w, more) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '"' + (more ? " " + more : "") + "/>"; }
  function D(d, f, more) { return '<path d="' + d + '" fill="' + f + '"' + (more ? " " + more : "") + "/>"; }
  function G(t, s, more) { return '<g transform="' + t + '"' + (more ? " " + more : "") + ">" + s + "</g>"; }
  function rep(n, f) { var s = ""; for (var i = 0; i < n; i++) s += f(i); return s; }
  var MID = 'text-anchor="middle"';

  /* shared colors: put on the page one time */
  function grad(id, stops, x2, y2) { return '<linearGradient id="pbg-' + id + '" x1="0" y1="0" x2="' + (x2 == null ? 0 : x2) + '" y2="' + (y2 == null ? 1 : y2) + '">' + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join("") + "</linearGradient>"; }
  PB.defs = function () {
    if (document.getElementById("pb-defs")) return;
    var d = document.createElement("div"); d.id = "pb-defs"; d.setAttribute("aria-hidden", "true"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
    d.innerHTML = '<svg width="0" height="0"><defs>' +
      grad("steel", [[0, "#f4f7fa"], [.45, "#b9c3cd"], [.55, "#98a4b0"], [1, "#d9e0e7"]], 1, 1) + grad("dark", [[0, "#48525f"], [.5, "#2b323c"], [1, "#1a1f27"]]) + grad("black", [[0, "#353b45"], [1, "#14171c"]]) +
      grad("pcb", [[0, "#1d4d4a"], [.5, "#143a3a"], [1, "#0e2b2c"]], 1, 1) + grad("pcb2", [[0, "#2b3040"], [.5, "#1e2230"], [1, "#141722"]], 1, 1) + grad("green", [[0, "#2f7d4c"], [1, "#1c5834"]], 1, 1) +
      grad("gold", [[0, "#ffe9a3"], [.5, "#d9a93a"], [1, "#a87716"]]) + grad("copper", [[0, "#f3b58a"], [.5, "#c9713c"], [1, "#8c4a22"]], 1, 0) + grad("fin", [[0, "#e9eef2"], [1, "#a5b0ba"]]) +
      grad("case", [[0, "#3b4350"], [1, "#20252e"]]) + grad("in", [[0, "#5a6473"], [1, "#3a424e"]], 1, 1) + grad("screen", [[0, "#2f6fb5"], [1, "#123a6b"]], 1, 1) + grad("white", [[0, "#ffffff"], [1, "#d5dce4"]]) + grad("red", [[0, "#e0574b"], [1, "#9c2a22"]]) + grad("blue", [[0, "#4f9be0"], [1, "#1c5a9c"]]) +
      '<pattern id="pbg-mesh" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#20252e"/><circle cx="3" cy="3" r="1.7" fill="#0b0d11"/></pattern>' +
      '<filter id="pbg-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/></filter></defs></svg>';
    document.body.appendChild(d);
  };
  var g = function (n) { return "url(#pbg-" + n + ")"; };

  /* ---------- pieces used in both views ---------- */
  function fanFace(cx, cy, r, blades, spin, hub) {
    return C(cx, cy, r, "#11141a") + '<g class="' + (spin ? "pb-spin" : "") + '" style="transform-origin:' + cx + "px " + cy + 'px">' + rep(blades || 9, function (i) {
      return G("rotate(" + i * 360 / (blades || 9) + " " + cx + " " + cy + ")", D("M" + (cx - r * .1) + " " + (cy - r * .28) + " Q" + (cx - r * .05) + " " + (cy - r * .7) + " " + (cx + r * .28) + " " + (cy - r * .92) + " Q" + (cx + r * .52) + " " + (cy - r * .6) + " " + (cx + r * .26) + " " + (cy - r * .2) + "Z", "#4a5463", 'stroke="#2a313c" stroke-width=".6"'));
    }) + "</g>" + C(cx, cy, r * .3, g("dark")) + C(cx, cy, r * .2, hub || "#6c7888") + C(cx, cy, r, "none", 'stroke="#2f3743" stroke-width="' + r * .06 + '"');
  }
  function cap(x, y) { return C(x, y, 3.6, "#cfd6dd") + D("M" + (x - 3.6) + " " + y + "a3.6 3.6 0 0 1 7.2 0Z", "#39424e"); }
  function chip(x, y, w, h, t) { return R(x, y, w, h, "#14171c", 1.5, 'stroke="#3a4350" stroke-width=".6"') + (t ? T(x + w / 2, y + h / 2 + 2, t, 5.5, "#8d99a8", MID) : ""); }
  function plug(x, y, cols, rows, c) { return R(x, y, cols * 6 + 4, rows * 6 + 4, c || "#1a1d23", 1.5, 'stroke="#59636f" stroke-width=".8"') + rep(cols * rows, function (i) { return R(x + 3.2 + (i % cols) * 6, y + 3.2 + Math.floor(i / cols) * 6, 3.8, 3.8, "#07090b", .6); }); }

  /* where things sit on each motherboard size (px from the board's top left corner) */
  var LAY = {
    "Mini-ITX": { W: 212, H: 212, cpu: [100, 78], ram: 160, pcie: 184, m2: [[46, 150]], sata: [192, 138], a24: [190, 52], eps: [48, 4], fan: [112, 4], front: [168, 196] },
    "Micro-ATX": { W: 305, H: 305, cpu: [136, 92], ram: 210, pcie: 206, m2: [[66, 174], [66, 268]], sata: [283, 200], a24: [281, 58], eps: [48, 4], fan: [150, 4], front: [240, 290] },
    "ATX": { W: 305, H: 381, cpu: [136, 92], ram: 210, pcie: 206, m2: [[66, 174], [66, 290]], sata: [283, 210], a24: [281, 58], eps: [48, 4], fan: [150, 4], front: [240, 366] }
  };
  PB.LAY = LAY;
  function board(p) {
    var l = LAY[p.form], W = l.W, H = l.H, c = l.cpu, itx = p.form === "Mini-ITX", s = "";
    s += R(0, 0, W, H, g(p.socket === "W1" ? "pcb" : "pcb2"), 4, 'stroke="#0a1516" stroke-width="1.5"');
    s += '<g opacity=".28">' + rep(9, function (i) { return L("M" + (c[0] + 34) + " " + (c[1] - 26 + i * 6) + "H" + (l.ram - 14) + "l8 " + (i % 3 * 5 - 5) + "h6", "#7fd6c2", .7); }) + rep(8, function (i) { return L("M" + (c[0] - 22 + i * 6) + " " + (c[1] + 34) + "V" + (l.pcie - 8 - i % 3 * 5) + "h" + (i * 4 - 10), "#7fd6c2", .7); }) + "</g>";
    s += rep(4, function (i) { return C(i % 2 ? W - 7 : 7, i > 1 ? H - 7 : 7, 4, "#c8b06a") + C(i % 2 ? W - 7 : 7, i > 1 ? H - 7 : 7, 2, "#111"); });
    /* back ports block + heatsinks */
    s += R(-6, 14, 34, 146, g("steel"), 2, 'stroke="#7b8793"') + rep(6, function (i) { return R(-6, 20 + i * 23, 8, 17, "#1b2027", 1); });
    s += R(34, 26, 24, itx ? 96 : 128, g("dark"), 3) + rep(itx ? 11 : 15, function (i) { return R(36, 30 + i * 8.2, 20, 2, "#55606e"); });
    s += rep(6, function (i) { return cap(66, 34 + i * 12); });
    /* CPU socket */
    s += R(c[0] - 34, c[1] - 34, 68, 68, "#c9d1d9", 3, 'stroke="#6d7884"') + R(c[0] - 27, c[1] - 27, 54, 54, "#22262d", 2) + rep(100, function (i) { return R(c[0] - 23.5 + (i % 10) * 4.8, c[1] - 23.5 + Math.floor(i / 10) * 4.8, 2.2, 2.2, "#c9a24a"); }) + L("M" + (c[0] + 38) + " " + (c[1] - 28) + "v56", "#e8edf2", 2.4, 'stroke-linecap="round"');
    /* memory slots */
    s += rep(p.slots, function (i) { var x = l.ram + i * 15; return R(x, 14, 9, 168, i % 2 ? "#3a4250" : "#13161b", 1.5, 'stroke="#59636f" stroke-width=".7"') + R(x + 3.4, 22, 2.2, p.ram === "DDR4" ? 74 : 82, "#050607") + R(x + 3.4, p.ram === "DDR4" ? 101 : 109, 2.2, p.ram === "DDR4" ? 74 : 66, "#050607"); });
    /* expansion slot, M.2, chipset, battery */
    s += R(40, l.pcie, 112, 10, "#e4e9ee", 2, 'stroke="#6d7884" stroke-width=".8"') + R(44, l.pcie + 4, 104, 2, "#22262d");
    s += l.m2.slice(0, p.m2).map(function (m) { return R(m[0], m[1], 104, 18, "none", 2, 'stroke="#9fb0bd" stroke-width=".8" stroke-dasharray="3 3"') + R(m[0] - 6, m[1], 8, 18, "#13161b", 1) + C(m[0] + 101, m[1] + 9, 3, "#c8b06a") + T(m[0] + 40, m[1] + 12.5, "M.2", 8, "#8fb3ae"); }).join("");
    if (!itx) s += R(212, 214, 52, 52, g("dark"), 4) + T(238, 244, p.chipset, 12, "#cfd8e2", MID) + (p.form === "ATX" ? R(40, 250, 60, 8, "#13161b", 1.5) + R(40, 330, 112, 10, "#13161b", 2) + chip(120, 346, 26, 14, "AUDIO") : "") + C(182, 236, 11, g("steel"), 'stroke="#59636f"') + T(182, 239, "3V", 7, "#59636f", MID);
    else s += C(178, 122 + 60, 0, "none");
    /* plugs around the edge */
    s += plug(l.a24[0], l.a24[1], 2, 11) + plug(l.eps[0], l.eps[1], 4, 2) + R(l.fan[0], l.fan[1], 18, 8, "#e4e9ee", 1) + rep(4, function (i) { return C(l.fan[0] + 3 + i * 4, l.fan[1] + 4, 1, "#333"); });
    s += rep(p.sata / 2, function (i) { return R(l.sata[0], l.sata[1] + i * 26, 20, 11, "#13161b", 1, 'stroke="#59636f" stroke-width=".7"') + R(l.sata[0], l.sata[1] + 12 + i * 26, 20, 11, "#13161b", 1, 'stroke="#59636f" stroke-width=".7"'); });
    s += R(l.front[0], l.front[1], 40, 11, "#1b1f26", 1) + rep(12, function (i) { return R(l.front[0] + 3 + (i % 6) * 6, l.front[1] + 2 + Math.floor(i / 6) * 4.4, 2, 2, "#d9b34d"); });
    return s;
  }
  function cpuTop(cx, cy, p) { return R(cx - 27, cy - 27, 54, 54, g("green"), 2) + D("M" + (cx - 25) + " " + (cy + 25) + "l0 -7 l7 7Z", "#e0b94a") + R(cx - 21, cy - 21, 42, 42, g("steel"), 5, 'stroke="#8a96a2"') + T(cx, cy - 4, p ? p.name.split(" ")[0].toUpperCase() : "CPU", 7, "#4a5562", MID) + T(cx, cy + 7, p ? p.name.split(" ")[1] : "", 9, "#333c47", MID); }
  function stick(x, y, h, ram, glow) { return R(x, y, 9, h, ram === "DDR4" ? "#8e2f2b" : "#2b4f8f", 1.5, 'stroke="#0c0f13" stroke-width=".7"') + R(x + 1.4, y + 5, 3, h - 10, ram === "DDR4" ? "#c9544d" : "#5c8ad6", 1) + (glow ? R(x + 5.4, y + 5, 2, h - 10, "#8fe3ff", 1, 'class="pb-glow"') : ""); }
  function m2drive(x, y, p) { return R(x, y + 1, 102, 16, "#16382c", 1.5, 'stroke="#0a1a14"') + R(x + 8, y + 3, 24, 12, "#0e1013", 1) + R(x + 36, y + 3, 24, 12, "#0e1013", 1) + R(x + 65, y + 4, 14, 10, "#0e1013", 1) + T(x + 34, y + 12, p ? PB.size(p.gb) : "", 7, "#d7dee6", MID) + C(x + 100, y + 9, 3.4, g("steel")); }
  function cooler(cx, cy, look, spin) {
    if (look === "low") return R(cx - 46, cy - 46, 92, 92, g("fin"), 10, 'stroke="#7b8793"') + rep(20, function (i) { return G("rotate(" + i * 18 + " " + cx + " " + cy + ")", R(cx - 1, cy - 45, 2, 14, "#8e9aa6")); }) + fanFace(cx, cy, 36, 7, spin, "#2b8a57");
    function fins(x, w) { return R(x, cy - 70, w, 140, g("fin"), 2, 'stroke="#7b8793"') + rep(Math.floor(w / 4), function (i) { return L("M" + (x + 2 + i * 4) + " " + (cy - 68) + "v136", "#8f9ba7", 1); }) + rep(4, function (i) { return C(x + w / 2, cy - 48 + i * 32, 4.5, g("copper")); }); }
    function fan(x) { return R(x, cy - 72, 24, 144, g("black"), 3) + rep(9, function (i) { return R(x + 4, cy - 62 + i * 15, 16, 7, "#3f4957", 2, spin ? 'class="pb-blink"' : ""); }); }
    return look === "tower" ? fins(cx - 48, 62) + fan(cx + 16) + T(cx - 17, cy + 4, "", 8, "#333") : fins(cx - 76, 46) + fan(cx - 29) + fins(cx - 4, 46) + fan(cx + 43).replace(/width="24"/, 'width="22"');
  }
  function gpuEdge(x, y, p, on) {
    var w = p.len * 1.25, c = p.perf >= 8 ? "red" : "blue";
    return R(x, y, w, 52, g("black"), 5, 'stroke="#0a0c0f" stroke-width="1.5" filter="url(#pbg-sh)"') + R(x, y, w, 8, "#22402f", 3) + R(x + 6, y + 14, w - 12, 30, g("dark"), 4) + D("M" + (x + 6) + " " + (y + 44) + "h" + w * .3 + "l18 -30h-" + (w * .3 - 6) + "Z", g(c), 'opacity=".9"') + T(x + w * .62, y + 34, p.name.toUpperCase(), 14, on ? "#bff3ff" : "#dbe3ec", MID + (on ? ' class="pb-glow"' : "")) +
      (p.pins ? rep(p.pins, function (i) { return plug(x + w - 36 - i * 32, y - 5, 4, 2); }) : "") + R(x - 8, y - 6, 8, 64, g("steel"), 1) + R(x - 8, y + 6, 8, 12, "#15181d") + R(x - 8, y + 24, 8, 12, "#15181d");
  }
  function psuBox(x, y, p, on) { return R(x, y, 187, 104, g("black"), 4, 'stroke="#0a0c0f" stroke-width="1.5"') + R(x + 14, y + 18, 104, 66, "#0f1216", 3) + R(x + 20, y + 24, 92, 54, g(p && p.watts >= 650 ? "red" : "blue"), 2) + T(x + 66, y + 47, "STEADY", 14, "#fff", MID) + T(x + 66, y + 67, (p ? p.watts : 650) + " W", 17, "#fff", MID) + rep(5, function (i) { return R(x + 128, y + 18 + i * 15, 46, 5, "#07090b", 2); }) + C(x + 180, y + 96, 2.5, on ? "#6dff9a" : "#444"); }
  function drive35(x, y, w, h, p) { return p.kind === "HDD" ? R(x, y, w, h, g("steel"), 3, 'stroke="#6d7884"') + R(x + 8, y + 5, w - 42, h - 10, "#f6f8fa", 1.5) + T(x + 12, y + h / 2 + 4, "HDD " + PB.size(p.gb), 11, "#2a3340") + R(x + w - 26, y + 6, 18, h - 12, "#27303b", 1) : R(x, y, w, h, g("black"), 3, 'stroke="#59636f"') + R(x, y, 7, h, g("blue"), 2) + T(x + 14, y + h / 2 + 4, "SSD " + PB.size(p.gb), 11, "#eef3f8") + R(x + w - 26, y + 6, 18, h - 12, "#0b0d11", 1); }

  /* ================= the open case ================= */
  PB.geo = function (s) {
    var c = P[s.case], b = s.board ? P[s.board] : null, W = c.gpuMax * 1.25 + 82, H = c.id === "case-mini" ? 384 : c.id === "case-mid" ? 478 : 560;
    var x0 = (640 - W) / 2, y0 = (600 - H) / 2, l = b ? LAY[b.form] : null, bx = x0 + 50, by = y0 + 42;
    return { c: c, b: b, W: W, H: H, x0: x0, y0: y0, l: l, bx: bx, by: by, psu: [x0 + 12, y0 + H - 116], bay: function (i) { return [x0 + W - 136, y0 + H - 50 - i * 42]; }, fan: function (i) { return [x0 + W - 36, y0 + 24 + i * 118]; } };
  };
  PB.scene = function (s, o) {
    o = o || {}; var on = o.on, a = "", hit = "";
    a += R(0, 0, 640, 600, "#8a6a48") + rep(8, function (i) { return R(0, i * 75, 640, 74, i % 2 ? "#94724e" : "#8c6b48") + L("M0 " + (i * 75 + 20 + i % 3 * 14) + "q160 -8 320 2t320 -4", "#7a5a3a", 1, 'opacity=".5"'); }) + R(24, 14, 592, 572, "#2f5d73", 14, 'opacity=".92"') + '<g opacity=".18">' + rep(14, function (i) { return L("M" + (24 + i * 42) + " 14v572M24 " + (14 + i * 42) + "h592", "#fff", 1); }) + "</g>";
    function slot(id, x, y, w, h, label, full) {
      var hot = o.glow && o.glow.indexOf(id) >= 0;
      hit += '<g class="pb-slot' + (hot ? " hot" : "") + (full ? " full" : "") + (o.sel === id ? " sel" : "") + '" data-slot="' + id + '" role="button" tabindex="0" aria-label="' + label + '"><title>' + label + '</title><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/></g>';
      if (hot) hit += '<g class="pb-tag" pointer-events="none"><rect x="' + Math.max(4, Math.min(640 - label.length * 7.4 - 22, x + w / 2 - label.length * 3.7 - 9)) + '" y="' + Math.max(4, y + h / 2 - 13) + '" width="' + (label.length * 7.4 + 18) + '" height="26" rx="13" fill="#fff" stroke="#0a7d43" stroke-width="2"/>' + T(Math.max(4, Math.min(640 - label.length * 7.4 - 22, x + w / 2 - label.length * 3.7 - 9)) + label.length * 3.7 + 9, Math.max(4, y + h / 2 - 13) + 18, label, 13, "#0b3d24", MID) + "</g>";
    }
    if (!s.case) {
      a += R(150, 60, 340, 480, "none", 18, 'stroke="#fff" stroke-width="3" stroke-dasharray="12 10" opacity=".55"') + T(320, 290, "Empty workbench", 26, "#fff", MID) + T(320, 322, "A computer case goes here", 17, "#dcebf2", MID);
      slot("case", 150, 60, 340, 480, "Case goes here", false);
      return wrap(a + hit, o);
    }
    var q = PB.geo(s), c = q.c, b = q.b, l = q.l, bx = q.bx, by = q.by, x0 = q.x0, y0 = q.y0, W = q.W, H = q.H, i;
    /* the case itself */
    a += R(x0 - 14, y0 - 14, W + 28, H + 28, g("case"), 12, 'filter="url(#pbg-sh)" stroke="#0e1115" stroke-width="2"') + R(x0, y0, W, H, g("in"), 5) + R(x0 + W - 6, y0, 6, H, g("mesh"));
    a += '<g opacity=".5">' + rep(6, function (n) { return R(x0 + W - 74, y0 + 40 + n * (H / 8), 10, 26, "#252b34", 5); }) + "</g>" + rep(5, function (n) { return R(x0 - 8, y0 + 250 + n * 15 < y0 + H - 130 ? y0 + 250 + n * 15 : y0 + H - 130, 12, 9, "#97a3af", 1); });
    a += L("M" + x0 + " " + (y0 + H - 124) + "h" + (W - (c.id === "case-mini" ? 0 : 0)), "#2a313b", 5);
    for (i = 0; i < c.bays; i++) { var by0 = q.bay(i); a += R(by0[0] - 3, by0[1] - 3, 132, 40, "#2a313b", 4) + R(by0[0], by0[1], 126, 34, "#1b2028", 3); }
    /* fans on the front wall */
    var fi = PB.fansIn(s);
    for (i = 0; i < c.fanMax; i++) { var f = q.fan(i); a += i < fi ? R(f[0], f[1], 26, 108, g("black"), 4, 'stroke="#0a0c0f"') + rep(7, function (n) { return R(f[0] + 5, f[1] + 8 + n * 14, 16, 7, "#56616f", 2, on ? 'class="pb-blink"' : ""); }) + (on ? L("M" + (f[0] - 8) + " " + (f[1] + 30) + "h-26m8 -5l-8 5l8 5M" + (f[0] - 8) + " " + (f[1] + 74) + "h-26m8 -5l-8 5l8 5", "#a9e4ff", 2.4, 'class="pb-air"') : "") : R(f[0], f[1], 26, 108, "none", 4, 'stroke="#9aa6b3" stroke-width="1.5" stroke-dasharray="5 5"'); }
    /* motherboard */
    if (b) a += G("translate(" + bx + " " + by + ")", board(b), 'filter="url(#pbg-sh)"');
    else a += R(bx, by, Math.min(305, W - 100), Math.min(381, H - 180), "none", 6, 'stroke="#c4ced8" stroke-width="2" stroke-dasharray="9 8" opacity=".7"') + rep(6, function (n) { return C(bx + 12 + (n % 2) * (Math.min(305, W - 100) - 24), by + 12 + Math.floor(n / 2) * ((Math.min(381, H - 180) - 24) / 2), 5, "#c8b06a"); });
    if (s.psu) a += psuBox(q.psu[0], q.psu[1], P[s.psu], on);
    else a += R(q.psu[0], q.psu[1], 187, 104, "none", 4, 'stroke="#c4ced8" stroke-width="2" stroke-dasharray="9 8" opacity=".7"');
    var sd = PB.sata(s); sd.forEach(function (id, n) { var p = q.bay(n); a += drive35(p[0] + 2, p[1] + 2, 122, 30, P[id]); });
    var pt = {};   // cable ends
    if (b) {
      var cx = bx + l.cpu[0], cy = by + l.cpu[1], k = 0;
      if (s.cpu) a += cpuTop(cx, cy, P[s.cpu]);
      if (s.paste && !s.cooler) a += '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="9" ry="8" fill="#dfe4e8" stroke="#9aa4ad"/>' + C(cx - 2, cy - 2, 2.4, "#fff");
      s.ram.forEach(function (id) { rep(P[id].sticks, function () { a += stick(bx + l.ram + k * 15, by + 12, 172, P[id].ram, on); k++; return ""; }); });
      PB.m2(s).forEach(function (id, n) { a += m2drive(bx + l.m2[n][0], by + l.m2[n][1], P[id]); });
      pt = { a24: [bx + l.a24[0] + 8, by + l.a24[1] + 66], eps: [bx + l.eps[0] + 14, by + l.eps[1] + 8], fan: [bx + l.fan[0] + 9, by + l.fan[1] + 5], front: [bx + l.front[0] + 20, by + l.front[1] + 6], sata: [bx + l.sata[0] + 18, by + l.sata[1] + 6] };
    }
    var out = [q.psu[0] + 187, q.psu[1] + 40], wires = "";
    function wire(d, c1, w, name) { wires += L(d, "#0b0d10", w + 3, 'stroke-linecap="round" opacity=".55"') + L(d, c1, w, 'stroke-linecap="round" class="pb-wire" data-wire="' + name + '"'); }
    var rx = b ? bx + l.W + 14 : 0;
    if (s.cables.atx24) { wire("M" + out[0] + " " + out[1] + "C" + (rx + 26) + " " + out[1] + " " + (rx + 30) + " " + (pt.a24[1] + 60) + " " + (rx + 8) + " " + (pt.a24[1] - 26) + "L" + (pt.a24[0] + 6) + " " + (pt.a24[1] - 30), "#3c4552", 11, "atx24"); wires += plug(bx + l.a24[0] - 1, by + l.a24[1] - 1, 2, 11, "#444e5c"); }
    if (s.cables.eps8) { wire("M" + (q.psu[0] + 40) + " " + q.psu[1] + "C" + (x0 + 10) + " " + (q.psu[1] - 60) + " " + (x0 + 16) + " " + (by + 180) + " " + (x0 + 16) + " " + (by + 20) + "Q" + (x0 + 18) + " " + (y0 + 16) + " " + pt.eps[0] + " " + (by - 6) + "L" + pt.eps[0] + " " + pt.eps[1], "#3c4552", 7, "eps8"); wires += plug(bx + l.eps[0] - 1, by + l.eps[1] - 1, 4, 2, "#444e5c"); }
    if (s.cables.front) { wire("M" + (x0 + W - 4) + " " + (y0 + H - 140) + "Q" + (pt.front[0] + 70) + " " + (y0 + H - 132) + " " + pt.front[0] + " " + pt.front[1], "#d2453b", 3, "front"); wires += R(pt.front[0] - 9, pt.front[1] - 5, 18, 10, "#1b1f26", 2, 'stroke="#d2453b"'); }
    if (s.cables.satad && sd.length && b) sd.forEach(function (id, n) { var p = q.bay(n); wire("M" + (pt.sata[0]) + " " + (pt.sata[1] + n * 12) + "h16C" + (pt.sata[0] + 60) + " " + (pt.sata[1] + 20) + " " + (p[0] + 160) + " " + (p[1] - 70) + " " + (p[0] + 112) + " " + (p[1] + 11), "#c8382e", 5, "satad"); });
    if (s.cables.satap && sd.length) sd.forEach(function (id, n) { var p = q.bay(n); wire("M" + out[0] + " " + (out[1] + 34) + "C" + (out[0] + 34) + " " + (out[1] + 80) + " " + (p[0] + 80) + " " + (p[1] + 52) + " " + (p[0] + 112) + " " + (p[1] + 24), "#e0b23a", 5, "satap"); });
    a += wires; wires = "";
    if (s.cooler) a += '<g filter="url(#pbg-sh)">' + cooler(bx + l.cpu[0], by + l.cpu[1], P[s.cooler].look, on) + "</g>";
    if (s.cables.cpufan) { wire("M" + (bx + l.cpu[0] + 22) + " " + (by + l.cpu[1] - 34) + "Q" + (pt.fan[0] + 26) + " " + (pt.fan[1] + 22) + " " + pt.fan[0] + " " + pt.fan[1], "#e8c14c", 3, "cpufan"); wires += R(pt.fan[0] - 9, pt.fan[1] - 4, 18, 9, "#f4f6f8", 1, 'stroke="#59636f"'); }
    if (s.gpu) {
      var v = P[s.gpu], gy = by + l.pcie - 2, gx = bx - 4; a += gpuEdge(gx, gy, v, on);
      if (s.cables.gpupwr) { wire("M" + out[0] + " " + (out[1] + 12) + "C" + (gx + v.len * 1.25 + 50) + " " + (out[1] - 10) + " " + (gx + v.len * 1.25 + 40) + " " + (gy - 40) + " " + (gx + v.len * 1.25 - 20 - (v.pins - 1) * 16) + " " + (gy + 2), "#3c4552", 5 + v.pins * 2, "gpupwr"); wires += rep(v.pins, function (n) { return plug(gx + v.len * 1.25 - 37 - n * 32, gy - 7, 4, 2, "#444e5c"); }); }
    }
    a += wires;
    /* things plugged in to the back */
    function back(y, col, t) { a += L("M" + (x0 - 10) + " " + y + "H" + (x0 - 26) + "Q" + (x0 - 40) + " " + y + " " + Math.max(2, x0 - 60) + " " + (y + 26) + "V600", col, 5, 'stroke-linecap="round"') + R(x0 - 26, y - 7, 18, 14, "#14171c", 3, 'stroke="' + col + '"'); }
    if (b && s.mon) back(s.mon === "gpu" && s.gpu ? by + l.pcie + 26 : by + 60, "#2f7fd1");
    if (b && s.cables.usb) back(by + 110, "#8b98a6");
    if (s.cables.wall) back(q.psu[1] + 60, "#111418");
    /* power light + button on top of the case */
    a += R(x0 + W - 64, y0 - 12, 44, 8, "#0e1115", 4) + C(x0 + W - 30, y0 - 8, 3, on ? "#7dffb0" : "#555f6b", on ? 'class="pb-glow"' : "");
    /* click areas, biggest first so small ones stay on top */
    slot("case", x0 - 14, y0 - 14, W + 28, 24, "Computer case", true);
    slot("board", bx - 6, by - 4, l ? l.W + 8 : Math.min(305, W - 100), l ? l.H + 6 : Math.min(381, H - 180), b ? "Motherboard" : "Motherboard goes here", !!b);
    slot("psu", q.psu[0], q.psu[1], 187, 104, "Power supply", !!s.psu);
    slot("bay", q.bay(c.bays - 1)[0] - 3, q.bay(c.bays - 1)[1] - 3, 132, 40 + (c.bays - 1) * 42, "Drive bay", sd.length > 0);
    slot("fan", x0 + W - 38, y0 + 22, 30, 112 + (c.fanMax - 1) * 118, "Case fans", fi > 0);
    if (b) {
      slot("ram", bx + l.ram - 4, by + 10, b.slots * 15 + 2, 176, "Memory slots", s.ram.length > 0);
      if (!s.gpu) slot("gpu", bx + 38, by + l.pcie - 3, 118, 17, "Graphics card slot", false);
      slot("m2", bx + l.m2[0][0] - 8, by + l.m2[0][1] - 2, 114, 22, "M.2 slot", PB.m2(s).length > 0);
      if (b.m2 > 1) slot("m2", bx + l.m2[1][0] - 8, by + l.m2[1][1] - 2, 114, 22, "M.2 slot 2", PB.m2(s).length > 1);
      if (s.gpu) slot("gpu", bx - 6, by + l.pcie - 2, P[s.gpu].len * 1.25 + 2, 54, "Graphics card", true);
      slot("cpu", bx + l.cpu[0] - 36, by + l.cpu[1] - 36, 72, 72, s.cooler ? "CPU cooler" : s.cpu ? "Processor" : "CPU socket", !!s.cpu);
      if (o.ports) {
        slot("p-eps8", bx + l.eps[0] - 3, by + l.eps[1] - 6, 34, 26, "CPU power", s.cables.eps8); slot("p-cpufan", bx + l.fan[0] - 5, by + l.fan[1] - 8, 28, 24, "CPU_FAN", s.cables.cpufan);
        slot("p-atx24", bx + l.a24[0] - 4, by + l.a24[1] - 3, 26, 76, "Main power", s.cables.atx24); slot("p-front", bx + l.front[0] - 3, by + l.front[1] - 6, 46, 22, "Front panel pins", s.cables.front);
        slot("p-mon-board", x0 - 26, by + 44, 46, 30, "Motherboard video port", s.mon === "board"); slot("p-usb", x0 - 26, by + 94, 46, 32, "USB ports", s.cables.usb);
        if (s.gpu) { slot("p-mon-gpu", x0 - 26, by + l.pcie + 8, 60, 34, "Graphics card video port", s.mon === "gpu"); if (P[s.gpu].pins) slot("p-gpupwr", bx - 4 + P[s.gpu].len * 1.25 - 40 - (P[s.gpu].pins - 1) * 32, by + l.pcie - 14, 36 + (P[s.gpu].pins - 1) * 32, 30, "Graphics power", s.cables.gpupwr); }
      }
    }
    if (o.ports) {
      if (sd.length) { var d0 = q.bay(sd.length - 1); slot("p-satad", d0[0] + 90, d0[1] - 2, 38, 18 + (sd.length - 1) * 42, "SATA data", s.cables.satad); slot("p-satap", d0[0] + 90, d0[1] + 18, 38, 18 + (sd.length - 1) * 42, "SATA power", s.cables.satap); }
      if (s.psu) slot("p-wall", x0 - 26, q.psu[1] + 42, 50, 36, "Power cord", s.cables.wall);
    }
    return wrap(a + hit, o);
  };
  function wrap(s, o) { return '<svg class="pb-svg" viewBox="0 0 640 600" role="group" aria-label="The workbench with the open computer case">' + s + "</svg>"; }

  /* ================= product pictures ================= */
  var bg = '<rect width="320" height="220" rx="14" fill="#eef2f6"/><ellipse cx="160" cy="196" rx="120" ry="9" fill="#c9d2db"/>';
  function port(x, y, w, h, inner, f) { return R(x, y, w, h, g("steel"), 3, 'stroke="#6d7884"') + R(x + 4, y + 4, w - 8, h - 8, f || "#14171c", 2) + (inner || ""); }
  function card(col, name, len, fans, pins) {
    var w = 90 + len * .5, x = 160 - w / 2 + 6;
    return R(x, 58, w, 104, g("black"), 9, 'stroke="#0a0c0f" stroke-width="1.5" filter="url(#pbg-sh)"') + D("M" + (x + 8) + " 66h" + (w * .4) + "l-26 88h-" + (w * .4 - 26) + "Z", g(col), 'opacity=".55"') + rep(fans, function (i) { return fanFace(x + w * (i + .5) / fans, 108, Math.min(42, w / fans / 2 - 6), 9, false, col === "red" ? "#c23b30" : "#2f7fd1"); }) + T(x + w - 12, 155, name, 10, "#e6ecf2", 'text-anchor="end"') + R(x + 22, 162, w * .5, 9, g("gold"), 1) + R(x - 11, 46, 11, 134, g("steel"), 2) + rep(3, function (i) { return R(x - 9, 62 + i * 26, 7, 16, "#14171c", 1); }) + (pins ? rep(pins, function (i) { return plug(x + w - 40 - i * 32, 48, 4, 2); }) : "");
  }
  function sticks(ram, n, gb) { var c = ram === "DDR4" ? "red" : "blue"; return rep(n, function (i) { var y = n > 1 ? 44 + i * 64 : 78; return R(28, y, 264, 50, "#123626", 2) + R(24, y - 6, 272, 42, g(c), 5, 'filter="url(#pbg-sh)"') + D("M40 " + (y - 6) + "h60l20 42h-60Z", "#fff", 'opacity=".13"') + T(160, y + 21, "SWIFT " + ram, 15, "#fff", MID) + (gb ? T(282, y + 21, gb, 13, "#fff", 'text-anchor="end"') : "") + rep(40, function (k) { return R(34 + k * 6.3, y + 40, 4, 10, g("gold")); }) + R(ram === "DDR4" ? 168 : 154, y + 40, 6, 11, "#eef2f6"); }); }
  function psuPic(w) { return G("translate(50 38) scale(1.18)", R(0, 0, 187, 120, g("black"), 5, 'stroke="#0a0c0f" stroke-width="1.5" filter="url(#pbg-sh)"') + fanFace(64, 60, 50, 9) + rep(4, function (i) { return C(64, 60, 14 + i * 12, "none", 'stroke="#8b97a4" stroke-width="1.4"'); }) + R(126, 14, 50, 92, g(w >= 650 ? "red" : "blue"), 3) + T(151, 50, "STEADY", 10, "#fff", MID) + T(151, 72, w + "", 19, "#fff", MID) + T(151, 88, "WATTS", 9, "#fff", MID)); }
  function casePic(p) {
    var w = p.id === "case-mini" ? 96 : p.id === "case-mid" ? 118 : 132, h = p.id === "case-mini" ? 108 : p.id === "case-mid" ? 142 : 172, x = 160 - w / 2 - 14, y = 194 - h;
    return D("M" + x + " " + y + "l34 -14h" + w + "l-34 14Z", "#58626f") + D("M" + (x + w) + " " + y + "l34 -14v" + (h - 4) + "l-34 18Z", "#1a1e25") + R(x, y, w, h, g("case"), 3, 'stroke="#0e1115"') + (p.id === "case-air" ? R(x + 8, y + 8, w - 16, h - 16, g("mesh"), 4) + rep(3, function (i) { return C(x + w / 2, y + 34 + i * 50, 23, "none", 'stroke="#6c7888" stroke-width="2"') + C(x + w / 2, y + 34 + i * 50, 6, "#6c7888"); }) : R(x + 10, y + 10, w - 20, h - 20, "#2a303a", 5) + rep(5, function (i) { return R(x + 18, y + h - 58 + i * 8, w - 36, 3, "#14171c", 1); })) + C(x + w - 16, y + 18, 5, "#9fe0ff") + D("M" + (x + w + 6) + " " + (y + 4) + "l22 -10v" + (h - 26) + "l-22 12Z", "#5b7f94", 'opacity=".55"');
  }
  function mini(p, sc) { var l = LAY[p.form]; return G("translate(" + (160 - l.W * sc / 2) + " " + (110 - l.H * sc / 2) + ") scale(" + sc + ")", board(p), 'filter="url(#pbg-sh)"'); }
  var PIC = {
    board: function () { return mini(P["mb-b1"], .55); },
    cpu: function () { return G("translate(160 106) scale(2.9)", cpuTop(0, 0, P["cpu-2400"])); },
    ram: function () { return sticks("DDR4", 2, "8 GB"); },
    gpuchip: function () { return R(80, 30, 160, 150, g("green"), 6, 'filter="url(#pbg-sh)"') + rep(24, function (i) { return R(88 + (i % 12) * 12.4, i < 12 ? 36 : 166, 7, 7, "#c9b06a", 1); }) + R(112, 58, 96, 94, "#7d8894", 3) + R(118, 64, 84, 82, "#1d2733", 2) + rep(64, function (i) { return R(123 + (i % 8) * 9.6, 69 + Math.floor(i / 8) * 9.4, 7, 7, ["#3d6ea5", "#4c8a86", "#6d5fa8"][(i + Math.floor(i / 8)) % 3], 1); }); },
    igpu: function () { return R(80, 30, 160, 150, g("green"), 6, 'filter="url(#pbg-sh)"') + R(100, 48, 120, 114, "#1d2733", 4) + rep(6, function (i) { return R(107 + (i % 2) * 34, 55 + Math.floor(i / 2) * 34, 29, 29, g("blue"), 3) + T(121.5 + (i % 2) * 34, 73 + Math.floor(i / 2) * 34, "CORE", 8, "#fff", MID); }) + R(177, 55, 36, 97, g("red"), 3) + T(195, 100, "GRAPH-", 8, "#fff", MID) + T(195, 111, "ICS", 8, "#fff", MID); },
    gpu: function () { return card("red", "NOVA 500", 300, 3, 2); },
    satassd: function () { return G("rotate(-4 160 110)", R(66, 42, 188, 132, g("black"), 7, 'filter="url(#pbg-sh)" stroke="#59636f"') + R(66, 42, 12, 132, g("blue"), 4) + T(166, 100, "DASH", 30, "#fff", MID) + T(166, 126, "SATA SSD • 1 TB", 14, "#a9c8ea", MID) + R(120, 170, 104, 8, "#0b0d11", 1) + R(124, 172, 34, 5, g("gold")) + R(164, 172, 56, 5, g("gold"))); },
    nvme: function () { return G("translate(8 58) scale(2.9)", m2drive(1, 8, P["nv-1"]) + rep(8, function (i) { return R(-.5, 10 + i * 1.8, 3, 1.1, "#e0b94a"); })) + T(170, 160, "80 mm long, about as big as a stick of gum", 12, "#51606e", MID); },
    hdd: function () { return R(80, 24, 160, 168, g("steel"), 8, 'filter="url(#pbg-sh)" stroke="#6d7884" stroke-width="2"') + C(158, 94, 64, "#5b6673") + C(158, 94, 60, g("steel"), 'stroke="#8d99a5"') + rep(4, function (i) { return C(158, 94, 22 + i * 10, "none", 'stroke="#a7b2bd" stroke-width=".8"'); }) + C(158, 94, 14, "#5b6673") + C(158, 94, 6, "#cfd7df") + C(216, 168, 13, "#4a5562") + D("M206 172L166 116l6 -6L226 162Z", "#2f3843") + R(160, 108, 13, 9, "#d9a93a", 2) + rep(4, function (i) { return C(i % 2 ? 230 : 90, i > 1 ? 182 : 34, 4, "#7b8793"); }); },
    psu: function () { return psuPic(650); },
    cooler: function () { return G("translate(160 112) scale(1.25)", cooler(0, 0, "tower")); },
    fan: function () { return R(80, 28, 160, 160, g("black"), 14, 'filter="url(#pbg-sh)"') + fanFace(160, 108, 72, 9) + rep(4, function (i) { return C(i % 2 ? 228 : 92, i > 1 ? 176 : 40, 5, "#0b0d11", 'stroke="#59636f"'); }); },
    case: function () { return casePic(P["case-tower"]); },
    net: function () { return G("rotate(-3 160 110)", R(84, 74, 176, 88, g("pcb"), 4, 'filter="url(#pbg-sh)"') + R(120, 90, 70, 48, g("steel"), 4) + T(155, 118, "Wi-Fi", 15, "#33404d", MID) + rep(5, function (i) { return cap(212 + (i % 3) * 14, 96 + Math.floor(i / 3) * 18); }) + R(120, 160, 70, 10, g("gold"), 1)) + R(70, 52, 14, 128, g("steel"), 2) + rep(2, function (i) { return R(44, 76 + i * 44, 28, 10, g("gold"), 2) + L("M46 " + (81 + i * 44) + "Q30 " + (60 + i * 20) + " " + (34 + i * 10) + " 22", "#1b1f26", 9, 'stroke-linecap="round"'); }); },
    sound: function () { return R(40, 40, 110, 132, g("steel"), 6, 'stroke="#6d7884"') + [["#79c36a", "OUT"], ["#6aa7e0", "IN"], ["#e07fa6", "MIC"]].map(function (c, i) { return C(76, 66 + i * 40, 14, c[0]) + C(76, 66 + i * 40, 7, "#14171c") + T(98, 71 + i * 40, c[1], 13, "#33404d"); }).join("") + chip(180, 56, 90, 58, "") + T(225, 90, "SOUND CHIP", 12, "#cfd8e2", MID) + D("M192 146h18l22 -18v60l-22 -18h-18Z", "#33404d") + L("M244 142q12 16 0 32M256 134q20 24 0 48", "#33404d", 5, 'stroke-linecap="round"'); },
    usb: function () { return R(28, 46, 264, 124, g("steel"), 8, 'stroke="#6d7884"') + rep(4, function (i) { var x = 46 + (i % 2) * 74, y = 62 + Math.floor(i / 2) * 50; return R(x, y, 62, 30, "#14171c", 3) + R(x + 6, y + 6, 50, 9, i < 2 ? "#2f7fd1" : "#dfe5ea", 1) + rep(4, function (k) { return R(x + 11 + k * 11, y + 11, 6, 4, "#d9b34d"); }); }) + R(208, 82, 64, 26, "#14171c", 13) + R(217, 92, 46, 6, "#dfe5ea", 3) + T(82, 187, "USB-A", 13, "#33404d", MID) + T(240, 130, "USB-C", 13, "#33404d", MID); },
    video: function () { return R(24, 52, 272, 104, g("steel"), 8, 'stroke="#6d7884"') + D("M46 78h92v24l-12 14h-68l-12 -14Z", "#14171c") + R(62, 90, 60, 7, "#d9b34d", 1) + D("M176 78h98v38h-86l-12 -12Z", "#14171c") + R(194, 90, 64, 7, "#d9b34d", 1) + T(92, 142, "HDMI", 16, "#33404d", MID) + T(225, 142, "DisplayPort", 16, "#33404d", MID); },
    ethernet: function () { return R(54, 36, 110, 130, g("steel"), 8, 'stroke="#6d7884"') + D("M72 62h74v66h-18v14h-38v-14h-18Z", "#14171c") + rep(8, function (i) { return R(81 + i * 7.4, 66, 3.6, 20, "#d9b34d"); }) + R(62, 44, 14, 9, "#6fe08a", 2) + R(142, 44, 14, 9, "#f0b440", 2) + D("M196 74h50v66h-50Z", "#cfe0ee", 'opacity=".9" stroke="#8fa3b5"') + rep(8, function (i) { return R(201 + i * 5.4, 78, 2.6, 24, ["#e8862e", "#fff", "#3f9e53", "#fff", "#2f7fd1", "#fff", "#8a5a33", "#fff"][i], 0, 'stroke="#a7b2bd" stroke-width=".4"'); }) + R(210, 66, 22, 16, "#b9cddd", 2) + L("M221 140v24q0 24 40 24h40", "#2f7fd1", 15); },
    monitor: function () { return R(52, 22, 216, 134, "#1a1e25", 8, 'filter="url(#pbg-sh)"') + R(60, 30, 200, 112, g("screen"), 3) + D("M60 142L118 92l32 26l44 -46l66 56v14Z", "#0f2f57", 'opacity=".7"') + C(214, 56, 12, "#ffe9a3") + D("M142 156h36l6 28h-48Z", "#39424e") + R(112, 182, 96, 9, "#2b323c", 4) + C(256, 149, 2.5, "#6fe08a"); },
    keyboard: function () { return R(22, 62, 276, 104, g("dark"), 9, 'filter="url(#pbg-sh)"') + rep(4, function (r) { return rep(13, function (k) { return R(30 + k * 20.2 + r * (r < 3 ? 2 : 0), 70 + r * 18, 17, 15, g("white"), 3); }); }) + R(30, 143, 40, 15, g("white"), 3) + R(76, 143, 130, 15, g("white"), 3) + R(212, 143, 78, 15, g("white"), 3); },
    mouse: function () { return L("M160 58C160 20 200 30 220 14", "#2b323c", 5) + D("M112 112C112 70 132 54 160 54s48 16 48 58v26c0 34 -20 54 -48 54s-48 -20 -48 -54Z", g("dark"), 'filter="url(#pbg-sh)"') + L("M160 54v58M113 112h94", "#11141a", 2.5) + R(152, 72, 16, 30, "#8b97a4", 8) + rep(4, function (i) { return R(154, 77 + i * 6, 12, 2, "#48525f"); }); },
    cmos: function () { return R(70, 40, 180, 142, g("pcb"), 10) + C(160, 111, 56, "#13161b") + C(160, 108, 50, g("steel"), 'stroke="#7b8793" stroke-width="2"') + C(160, 108, 42, "none", 'stroke="#a7b2bd"') + T(160, 104, "+ CR2032", 15, "#4a5562", MID) + T(160, 124, "3 V", 15, "#4a5562", MID) + R(150, 156, 20, 18, g("gold"), 2); },
    paste: function () { return G("rotate(-24 160 110)", R(76, 92, 130, 32, "#e8edf2", 5, 'stroke="#8d99a5"') + R(84, 97, 84, 22, "#aeb8c1", 3) + T(128, 113, "THERMAL", 12, "#33404d", MID) + R(40, 102, 40, 12, "#33404d", 2) + R(34, 90, 9, 36, "#33404d", 3) + D("M206 98h16l18 7v6l-18 7h-16Z", "#33404d")) + '<ellipse cx="256" cy="86" rx="17" ry="10" fill="#c3ccd4" stroke="#8d99a5"/>'; },
    cables: function () { return L("M20 60C90 60 90 40 128 40", "#3c4552", 18) + plug(126, 16, 3, 7, "#23282f") + L("M20 116C60 116 60 110 92 110", "#3c4552", 12) + plug(92, 100, 4, 2, "#23282f") + T(136, 114, "8-pin", 12, "#33404d") + L("M20 160C80 160 80 156 120 156", "#c8382e", 9) + R(118, 146, 38, 20, "#1b1f26", 2) + T(162, 161, "SATA data", 12, "#33404d") + L("M300 190C250 190 260 60 232 60", "#e0b23a", 7) + R(186, 48, 48, 20, "#1b1f26", 2) + T(186, 42, "SATA power", 12, "#33404d"); }
  };
  PB.pic = function (key) {
    var p = P[key], s;
    if (!p) s = (PIC[key] || function () { return ""; })();
    else if (p.type === "case") s = casePic(p);
    else if (p.type === "board") s = mini(p, p.form === "Mini-ITX" ? .85 : p.form === "ATX" ? .53 : .65);
    else if (p.type === "cpu") s = G("translate(160 106) scale(2.9)", cpuTop(0, 0, p));
    else if (p.type === "cooler") s = G("translate(160 112) scale(" + (p.look === "low" ? 1.7 : 1.2) + ")", cooler(p.look === "dual" ? 6 : 0, 0, p.look));
    else if (p.type === "ram") s = sticks(p.ram, p.sticks, p.gb / p.sticks + " GB");
    else if (p.type === "storage") s = p.bus === "M.2" ? G("translate(8 58) scale(2.9)", m2drive(1, 8, p)) : p.kind === "HDD" ? PIC.hdd() + R(92, 168, 100, 20, "#fff", 3) + T(142, 183, PB.size(p.gb), 14, "#2a3340", MID) : PIC.satassd().replace("1 TB", PB.size(p.gb));
    else if (p.type === "gpu") s = card(p.perf >= 8 ? "red" : "blue", p.name.toUpperCase(), p.len, p.len > 280 ? 3 : p.len > 200 ? 2 : 1, p.pins);
    else if (p.type === "psu") s = psuPic(p.watts);
    else s = PIC.fan();
    return '<svg class="pb-pic" viewBox="0 0 320 220" aria-hidden="true" focusable="false">' + bg + s + "</svg>";
  };
  PB.PICS = Object.keys(PIC);
})();
