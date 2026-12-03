/* Technology Academy — practice spreadsheet (a small spreadsheet that runs in the page).
   It is NOT Google Sheets. It supports what the beginner lessons use:
   typing text/numbers, formulas (+ − * / parentheses, cell references like B2, and
   SUM / AVERAGE / MIN / MAX / COUNT with ranges like B2:B6), bold, currency $, percent %,
   alignment, fill color, sorting a table by a column, and a simple bar chart.

   var s = SheetSim.mount(el, { cols: 4, rows: 10, cells: { A1: "Item", B1: "Count", B2: 5 }, bold: ["A1","B1"], onChange })
   s.value("B7")  s.formula("B7")  s.fmt("C2")  s.chart  s.selection()
   Keyboard: arrows move, Enter or typing edits, Delete clears, Shift+arrows select a range,
   Ctrl/Cmd+B bold, Escape cancels an edit. */
(function () {
  "use strict";
  function colName(i) { return String.fromCharCode(65 + i); }
  function colIndex(L) { return L.toUpperCase().charCodeAt(0) - 65; }
  function parseRef(r) { var m = /^([A-Za-z])(\d{1,3})$/.exec(String(r).trim()); return m ? { c: colIndex(m[1]), r: +m[2] - 1 } : null; }
  function refName(c, r) { return colName(c) + (r + 1); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function mount(el, o) {
    var COLS = o.cols || 5, ROWS = o.rows || 12;
    var raw = {}, fmt = {}, chart = null, listeners = [];
    Object.keys(o.cells || {}).forEach(function (k) { raw[k.toUpperCase()] = String(o.cells[k]); });
    (o.bold || []).forEach(function (k) { (fmt[k] = fmt[k] || {}).b = true; });
    Object.keys(o.formats || {}).forEach(function (k) { fmt[k] = Object.assign(fmt[k] || {}, o.formats[k]); });
    var sel = { c: 0, r: 0, c2: 0, r2: 0 }, editing = false;

    /* ---------- formulas ---------- */
    function evalCell(ref, seen) {
      seen = seen || {};
      var src = raw[ref];
      if (src == null || src === "") return "";
      if (src[0] !== "=") { var n = Number(src.replace(/[$,]/g, "")); return src.trim() !== "" && !isNaN(n) && /^\s*-?\$?[\d,]*\.?\d+\s*%?\s*$/.test(src) ? (/%\s*$/.test(src) ? n / 100 : n) : src; }
      if (seen[ref]) return "#CYCLE!";
      seen[ref] = true;
      try { var v = parseExpr(src.slice(1), seen); delete seen[ref]; return v; }
      catch (e) { delete seen[ref]; return String(e.message || e).indexOf("#") === 0 ? String(e.message) : "#ERROR!"; }
    }
    function rangeVals(a, b, seen) {
      var p = parseRef(a), q = parseRef(b); if (!p || !q) throw new Error("#REF!");
      var out = [];
      for (var r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (var c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) {
        var v = evalCell(refName(c, r), seen);
        if (typeof v === "string" && v[0] === "#") throw new Error(v);
        if (typeof v === "number") out.push(v);
      }
      return out;
    }
    function parseExpr(s, seen) {
      var i = 0;
      function ws() { while (s[i] === " ") i++; }
      function expr() { var v = term(); ws(); while (s[i] === "+" || s[i] === "-") { var op = s[i++]; var w = term(); v = op === "+" ? num(v) + num(w) : num(v) - num(w); ws(); } return v; }
      function term() { var v = factor(); ws(); while (s[i] === "*" || s[i] === "/") { var op = s[i++]; var w = factor(); if (op === "/" && num(w) === 0) throw new Error("#DIV/0!"); v = op === "*" ? num(v) * num(w) : num(v) / num(w); ws(); } return v; }
      function num(v) { if (typeof v === "number") return v; if (v === "") return 0; if (typeof v === "string" && v[0] === "#") throw new Error(v); var n = Number(v); if (isNaN(n)) throw new Error("#VALUE!"); return n; }
      function factor() {
        ws();
        if (s[i] === "(") { i++; var v = expr(); ws(); if (s[i] !== ")") throw new Error("#ERROR!"); i++; return v; }
        if (s[i] === "-") { i++; return -num(factor()); }
        var m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)); if (m) { i += m[0].length; return Number(m[0]); }
        m = /^([A-Za-z]+)\s*\(/.exec(s.slice(i));
        if (m) {
          var name = m[1].toUpperCase(); i += m[0].length;
          var vals = [];
          while (true) {
            ws();
            var rg = /^([A-Za-z]\d{1,3})\s*:\s*([A-Za-z]\d{1,3})/.exec(s.slice(i));
            if (rg) { i += rg[0].length; vals = vals.concat(rangeVals(rg[1], rg[2], seen)); }
            else { var x = expr(); if (typeof x === "number") vals.push(x); }
            ws();
            if (s[i] === ",") { i++; continue; }
            if (s[i] === ")") { i++; break; }
            throw new Error("#ERROR!");
          }
          if (name === "SUM") return vals.reduce(function (a, b) { return a + b; }, 0);
          if (name === "AVERAGE") { if (!vals.length) throw new Error("#DIV/0!"); return vals.reduce(function (a, b) { return a + b; }, 0) / vals.length; }
          if (name === "MIN") return vals.length ? Math.min.apply(null, vals) : 0;
          if (name === "MAX") return vals.length ? Math.max.apply(null, vals) : 0;
          if (name === "COUNT") return vals.length;
          throw new Error("#NAME?");
        }
        m = /^([A-Za-z]\d{1,3})/.exec(s.slice(i));
        if (m) { i += m[0].length; var v2 = evalCell(m[1].toUpperCase(), seen); if (typeof v2 === "string" && v2[0] === "#") throw new Error(v2); return v2; }
        throw new Error("#ERROR!");
      }
      var out = expr(); ws();
      if (i < s.length) throw new Error("#ERROR!");
      return out;
    }
    function show(ref) {
      var v = evalCell(ref), f = fmt[ref] || {};
      if (typeof v === "number") {
        if (f.money) return "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        if (f.pct) return (v * 100).toFixed(f.dec != null ? f.dec : 0) + "%";
        return Math.round(v * 100) / 100 + "";
      }
      return v;
    }

    /* ---------- UI ---------- */
    el.innerHTML =
      '<div class="ss" tabindex="-1">' +
        '<div class="ss-tools" role="toolbar" aria-label="Spreadsheet tools">' +
          '<button type="button" data-t="bold" title="Bold (Ctrl+B)"><b>B</b></button>' +
          '<button type="button" data-t="money" title="Format as currency">$</button>' +
          '<button type="button" data-t="pct" title="Format as percent">%</button>' +
          '<button type="button" data-t="left" title="Align left">⯇</button><button type="button" data-t="center" title="Align center">≡</button><button type="button" data-t="right" title="Align right">⯈</button>' +
          '<label class="ss-fill">Fill <select data-t="fill"><option value="">none</option><option value="#fff2cc">yellow</option><option value="#d9ead3">green</option><option value="#cfe2f3">blue</option><option value="#f4cccc">red</option></select></label>' +
          '<button type="button" data-t="sortAZ" title="Sort the table by the selected column, A→Z (smallest first)">Sort A→Z</button><button type="button" data-t="sortZA" title="Sort Z→A (largest first)">Sort Z→A</button>' +
          '<button type="button" data-t="chart" title="Make a bar chart from the selected cells">📊 Chart</button>' +
        "</div>" +
        '<div class="ss-fbar"><span class="ss-name" aria-label="Selected cell">A1</span><span class="ss-fx">fx</span><input class="ss-input" aria-label="Cell contents. Type a value or a formula starting with =" autocomplete="off" spellcheck="false"></div>' +
        '<div class="ss-gridwrap"><table class="ss-grid" role="grid" aria-label="Practice spreadsheet"></table></div>' +
        '<div class="ss-chart" hidden></div>' +
      "</div>";
    var grid = el.querySelector(".ss-grid"), input = el.querySelector(".ss-input"), nameEl = el.querySelector(".ss-name"), chartEl = el.querySelector(".ss-chart");

    function cur() { return refName(sel.c, sel.r); }
    function inSel(c, r) { return c >= Math.min(sel.c, sel.c2) && c <= Math.max(sel.c, sel.c2) && r >= Math.min(sel.r, sel.r2) && r <= Math.max(sel.r, sel.r2); }
    function selRefs() { var out = []; for (var r = Math.min(sel.r, sel.r2); r <= Math.max(sel.r, sel.r2); r++) for (var c = Math.min(sel.c, sel.c2); c <= Math.max(sel.c, sel.c2); c++) out.push(refName(c, r)); return out; }
    function render() {
      var h = '<thead><tr><th class="ss-corner"></th>';
      for (var c = 0; c < COLS; c++) h += '<th scope="col">' + colName(c) + "</th>";
      h += "</tr></thead><tbody>";
      for (var r = 0; r < ROWS; r++) {
        h += '<tr><th scope="row">' + (r + 1) + "</th>";
        for (var c2 = 0; c2 < COLS; c2++) {
          var ref = refName(c2, r), f = fmt[ref] || {}, v = show(ref), isNum = typeof evalCell(ref) === "number";
          var st = (f.fill ? "background:" + f.fill + ";" : "") + (f.b ? "font-weight:700;" : "") + "text-align:" + (f.align || (isNum ? "right" : "left")) + ";";
          h += '<td role="gridcell" data-ref="' + ref + '" class="' + (inSel(c2, r) ? "sel" : "") + (ref === cur() ? " cur" : "") + (String(v)[0] === "#" ? " err" : "") + '" style="' + st + '" aria-label="' + ref + " " + esc(v) + '">' + esc(v) + "</td>";
        }
        h += "</tr>";
      }
      grid.innerHTML = h + "</tbody>";
      nameEl.textContent = selRefs().length > 1 ? refName(Math.min(sel.c, sel.c2), Math.min(sel.r, sel.r2)) + ":" + refName(Math.max(sel.c, sel.c2), Math.max(sel.r, sel.r2)) : cur();
      if (!editing) input.value = raw[cur()] || "";
      paintChart();
    }
    function changed(what) { render(); listeners.forEach(function (fn) { try { fn(what); } catch (e) {} }); if (o.onChange) o.onChange(what); }
    function commit() {
      if (!editing) return;
      editing = false;
      var v = input.value;
      if (v === "") delete raw[cur()]; else raw[cur()] = v;
      changed({ type: "edit", ref: cur() });
    }
    function moveTo(c, r, extend) {
      c = Math.max(0, Math.min(COLS - 1, c)); r = Math.max(0, Math.min(ROWS - 1, r));
      if (extend) { sel.c2 = c; sel.r2 = r; } else { sel = { c: c, r: r, c2: c, r2: r }; }
      if (!extend) { sel.c = c; sel.r = r; }
      render();
    }
    grid.addEventListener("mousedown", function (e) {
      var td = e.target.closest("td[data-ref]"); if (!td) return;
      commit();
      var p = parseRef(td.dataset.ref);
      if (e.shiftKey) { sel.c2 = p.c; sel.r2 = p.r; } else sel = { c: p.c, r: p.r, c2: p.c, r2: p.r };
      render();
      var drag = function (ev) { var t = document.elementFromPoint(ev.clientX, ev.clientY); t = t && t.closest && t.closest("td[data-ref]"); if (t && grid.contains(t)) { var q = parseRef(t.dataset.ref); if (q.c !== sel.c2 || q.r !== sel.r2) { sel.c2 = q.c; sel.r2 = q.r; render(); } } };
      var up = function () { document.removeEventListener("mousemove", drag); document.removeEventListener("mouseup", up); el.querySelector(".ss").focus(); };
      document.addEventListener("mousemove", drag); document.addEventListener("mouseup", up);
      e.preventDefault();
    });
    grid.addEventListener("dblclick", function () { editing = true; input.focus(); input.select(); });
    var box = el.querySelector(".ss");
    box.addEventListener("keydown", function (e) {
      if (e.target === input) return;
      var k = e.key;
      if (k.indexOf("Arrow") === 0) { e.preventDefault(); var d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (e.shiftKey) moveTo(sel.c2 + d[0], sel.r2 + d[1], true); else moveTo(sel.c + d[0], sel.r + d[1]); return; }
      if (k === "Enter" || k === "F2") { e.preventDefault(); editing = true; input.focus(); return; }
      if (k === "Tab") { e.preventDefault(); moveTo(sel.c + (e.shiftKey ? -1 : 1), sel.r); return; }
      if (k === "Delete" || k === "Backspace") { e.preventDefault(); selRefs().forEach(function (r) { delete raw[r]; }); changed({ type: "clear" }); return; }
      if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === "b") { e.preventDefault(); tool("bold"); return; }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { editing = true; input.value = ""; input.focus(); }
    });
    input.addEventListener("focus", function () { editing = true; });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); commit(); moveTo(sel.c, sel.r + 1); box.focus(); }
      else if (e.key === "Tab") { e.preventDefault(); commit(); moveTo(sel.c + 1, sel.r); box.focus(); }
      else if (e.key === "Escape") { editing = false; render(); box.focus(); }
    });
    input.addEventListener("blur", function () { setTimeout(commit, 0); });

    function tool(t, val) {
      var refs = selRefs();
      var all = function (k) { return refs.every(function (r) { return fmt[r] && fmt[r][k]; }); };
      if (t === "bold") { var on = !all("b"); refs.forEach(function (r) { (fmt[r] = fmt[r] || {}).b = on; }); }
      else if (t === "money") { var m = !all("money"); refs.forEach(function (r) { var f = fmt[r] = fmt[r] || {}; f.money = m; if (m) f.pct = false; }); }
      else if (t === "pct") { var p = !all("pct"); refs.forEach(function (r) { var f = fmt[r] = fmt[r] || {}; f.pct = p; if (p) f.money = false; }); }
      else if (t === "left" || t === "center" || t === "right") refs.forEach(function (r) { (fmt[r] = fmt[r] || {}).align = t; });
      else if (t === "fill") refs.forEach(function (r) { (fmt[r] = fmt[r] || {}).fill = val; });
      else if (t === "sortAZ" || t === "sortZA") { sortBy(t === "sortAZ" ? 1 : -1); return; }
      else if (t === "chart") { makeChart(); return; }
      changed({ type: "format", what: t });
    }
    el.querySelector(".ss-tools").addEventListener("click", function (e) { var b = e.target.closest("button[data-t]"); if (b) { commit(); tool(b.dataset.t); box.focus(); } });
    el.querySelector(".ss-tools select").addEventListener("change", function (e) { commit(); tool("fill", e.target.value); e.target.value = ""; box.focus(); });

    /* Sort: finds the table around the selected column (header in row 1, data until the first empty row) */
    function sortBy(dir) {
      var c = sel.c, last = 1;
      while (last < ROWS && (raw[refName(0, last)] || raw[refName(c, last)])) last++;
      var rows = [];
      for (var r = 1; r < last; r++) {
        var rowRaw = [], rowFmt = [];
        for (var cc = 0; cc < COLS; cc++) { rowRaw.push(raw[refName(cc, r)]); rowFmt.push(fmt[refName(cc, r)]); }
        var key = evalCell(refName(c, r));
        if (typeof raw[refName(c, r)] === "string" && raw[refName(c, r)][0] === "=") { o.onWarn && o.onWarn("Sorting rows that contain formulas can break them. Sort the data rows only."); }
        rows.push({ key: key, raw: rowRaw, fmt: rowFmt });
      }
      rows.sort(function (a, b) { var x = a.key, y = b.key; if (typeof x === "number" && typeof y === "number") return (x - y) * dir; return String(x).localeCompare(String(y)) * dir; });
      rows.forEach(function (row, i) { for (var cc = 0; cc < COLS; cc++) { var ref = refName(cc, i + 1); if (row.raw[cc] == null) delete raw[ref]; else raw[ref] = row.raw[cc]; if (row.fmt[cc]) fmt[ref] = row.fmt[cc]; else delete fmt[ref]; } });
      changed({ type: "sort", col: colName(c), dir: dir, rows: last - 1 });
    }
    function makeChart() {
      var c1 = Math.min(sel.c, sel.c2), c2 = Math.max(sel.c, sel.c2), r1 = Math.min(sel.r, sel.r2), r2 = Math.max(sel.r, sel.r2);
      if (c2 - c1 < 1 || r2 - r1 < 1) { if (o.onWarn) o.onWarn("Select at least two columns: labels on the left and numbers on the right (include the header row)."); return; }
      chart = { range: refName(c1, r1) + ":" + refName(c2, r2), c1: c1, c2: c2, r1: r1, r2: r2 };
      changed({ type: "chart", range: chart.range });
    }
    function paintChart() {
      if (!chart) { chartEl.hidden = true; return; }
      var labels = [], vals = [];
      for (var r = chart.r1 + 1; r <= chart.r2; r++) { labels.push(String(show(refName(chart.c1, r)))); var v = evalCell(refName(chart.c1 + 1, r)); vals.push(typeof v === "number" ? v : 0); }
      var max = Math.max.apply(null, vals.concat([1])), W = 460, H = 220, bw = (W - 60) / Math.max(1, vals.length);
      var title = String(show(refName(chart.c1 + 1, chart.r1)) || "Chart");
      var svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Bar chart: ' + esc(title) + '"><text x="' + W / 2 + '" y="18" text-anchor="middle" font-weight="700" font-size="14">' + esc(title) + '</text><line x1="40" y1="180" x2="' + (W - 10) + '" y2="180" stroke="#999"/>';
      vals.forEach(function (v, i) {
        var h = v / max * 140, x = 48 + i * bw;
        svg += '<rect x="' + x + '" y="' + (180 - h) + '" width="' + (bw - 14) + '" height="' + h + '" fill="#4285f4" rx="2"/><text x="' + (x + (bw - 14) / 2) + '" y="' + (174 - h) + '" text-anchor="middle" font-size="11">' + (Math.round(v * 100) / 100) + '</text><text x="' + (x + (bw - 14) / 2) + '" y="196" text-anchor="middle" font-size="11">' + esc(labels[i].slice(0, 10)) + "</text>";
      });
      chartEl.innerHTML = svg + "</svg>";
      chartEl.hidden = false;
    }

    render();
    return {
      value: function (r) { return evalCell(String(r).toUpperCase()); },
      shown: function (r) { return show(String(r).toUpperCase()); },
      formula: function (r) { return raw[String(r).toUpperCase()] || ""; },
      fmt: function (r) { return fmt[String(r).toUpperCase()] || {}; },
      get chart() { return chart; },
      selection: selRefs,
      set: function (r, v) { raw[r.toUpperCase()] = String(v); changed({ type: "edit", ref: r }); },
      select: function (a, b) { var p = parseRef(a), q = parseRef(b || a); sel = { c: p.c, r: p.r, c2: q.c, r2: q.r }; render(); },
      tool: tool,
      onChange: function (fn) { listeners.push(fn); }
    };
  }
  window.SheetSim = { mount: mount };
})();
