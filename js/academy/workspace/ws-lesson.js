/* Google Sheets / Google Slides Academy — one lesson page built from data.
   Data lives in sheets-lessons.js / slides-lessons.js (window.WS_SHEETS / window.WS_SLIDES), written as
   plain JSON so templates/make-workspace-files.rb can read the same data to build the starter files.

   WSLesson.start(data, id)
   A lesson: { id, n, title, project, level, minutes, xp, scenario (html), skills [], starter: { file, label } | null,
               before: grid|slides, after: grid|slides, steps: [{ t, how (html), tip }], checklist [], rubric: [[criterion, excellent, good, needs work]],
               turnIn (html) }
   grid   = { kind: "grid", cols: [px widths], rows: [[cell]], head: true, chart: { title, labels, values } }
            cell = text | number | { v, b, fill, align, color, f (formula shown on hover), i (italic), span (columns merged) }
   slides = { kind: "slides", slides: [{ title, sub, bullets [], img, bg, color, titleColor, font, layout, note }] }
   Steps are checked off by the student (saved in this browser). Checking every step marks the lesson
   complete in the Progress Center (30 XP), the same way the Google Docs lessons work. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LV = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];
  var IMG = function (name) { return (window.StudioImages && window.StudioImages[name + ".svg"]) ? window.StudioImages[name + ".svg"].uri : ""; };

  function grid(g) {
    if (!g) return "";
    var cols = g.cols || [];
    var h = '<div class="ws-grid"><table><thead><tr><th class="ws-corner"></th>';
    var nCols = Math.max.apply(null, g.rows.map(function (r) { return r.reduce(function (n, c) { return n + ((c && c.span) || 1); }, 0); }));
    for (var c = 0; c < nCols; c++) h += '<th style="width:' + (cols[c] || 90) + 'px">' + String.fromCharCode(65 + c) + "</th>";
    h += "</tr></thead><tbody>";
    g.rows.forEach(function (row, ri) {
      h += "<tr><th>" + (ri + 1) + "</th>";
      row.forEach(function (cell) {
        var o = cell && typeof cell === "object" ? cell : { v: cell };
        var v = o.v == null ? "" : o.v, isNum = typeof v === "number";
        if (isNum && o.money) v = "$" + v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        else if (isNum && o.pct) v = Math.round(v * 100) + "%";
        var st = (o.fill ? "background:" + o.fill + ";" : "") + (o.b || (g.head && ri === 0) ? "font-weight:700;" : "") + (o.i ? "font-style:italic;" : "") + (o.color ? "color:" + o.color + ";" : "") +
          "text-align:" + (o.align || (isNum ? "right" : "left")) + ";" + (o.size ? "font-size:" + o.size + "px;" : "") + (o.border ? "box-shadow: inset 0 0 0 1px #555;" : "");
        h += "<td" + (o.span ? ' colspan="' + o.span + '"' : "") + ' style="' + st + '"' + (o.f ? ' title="Formula: ' + esc(o.f) + '" class="ws-f"' : "") + ">" + esc(v) + (o.f ? '<span class="ws-fx" aria-hidden="true">fx</span>' : "") + "</td>";
      });
      h += "</tr>";
    });
    h += "</tbody></table></div>";
    if (g.chart) {
      var ch = g.chart, max = Math.max.apply(null, ch.values.concat([1])), W = 360, bw = (W - 40) / ch.values.length;
      h += '<svg class="ws-chart" viewBox="0 0 ' + W + ' 170" role="img" aria-label="Chart: ' + esc(ch.title) + '"><text x="' + W / 2 + '" y="16" text-anchor="middle" font-weight="700" font-size="13">' + esc(ch.title) + '</text><line x1="30" y1="140" x2="' + (W - 6) + '" y2="140" stroke="#999"/>' +
        ch.values.map(function (v, i) { var hh = v / max * 105, x = 36 + i * bw; return '<rect x="' + x + '" y="' + (140 - hh) + '" width="' + (bw - 10) + '" height="' + hh + '" fill="' + (ch.color || "#4285f4") + '" rx="2"/><text x="' + (x + (bw - 10) / 2) + '" y="156" text-anchor="middle" font-size="10">' + esc(String(ch.labels[i]).slice(0, 9)) + "</text>"; }).join("") + "</svg>";
    }
    return h;
  }
  function slides(s) {
    if (!s) return "";
    return '<div class="ws-deck">' + s.slides.map(function (sl, i) {
      var st = "background:" + (sl.bg || "#fff") + ";color:" + (sl.color || "#222") + ";" + (sl.font ? "font-family:" + sl.font + ";" : "");
      var title = sl.title ? '<div class="ws-st" style="' + (sl.titleColor ? "color:" + sl.titleColor + ";" : "") + (sl.titleSize ? "font-size:" + sl.titleSize + "em;" : "") + '">' + esc(sl.title) + "</div>" : "";
      var body = "";
      if (sl.layout === "title") body = '<div class="ws-cover">' + title + (sl.sub ? '<div class="ws-sub">' + esc(sl.sub) + "</div>" : "") + "</div>";
      else {
        body = title + '<div class="ws-sbody' + (sl.img ? " withimg" : "") + '">' + (sl.bullets ? "<ul" + (sl.small ? ' style="font-size:.6em"' : "") + ">" + sl.bullets.map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul>" : "") +
          (sl.img ? '<img src="' + IMG(sl.img) + '" alt="">' : "") + (sl.diagram ? '<div class="ws-diag">' + sl.diagram.map(function (d, k) { return (k ? '<span class="ws-arrow">→</span>' : "") + '<span class="ws-box">' + esc(d) + "</span>"; }).join("") + "</div>" : "") + "</div>";
      }
      return '<figure class="ws-slide" style="' + st + '"><span class="ws-snum">' + (i + 1) + "</span>" + body + (sl.note ? '<figcaption class="ws-note">🗒 Speaker notes: ' + esc(sl.note) + "</figcaption>" : "") + "</figure>";
    }).join("") + "</div>";
  }
  function mock(m) { return !m ? '<p class="ws-blank">(A new, blank file)</p>' : m.kind === "slides" ? slides(m) : grid(m); }

  function start(data, id) {
    var root = document.getElementById("lesson");
    var L = data.lessons.filter(function (x) { return x.id === id; })[0] || data.lessons[0];
    var idx = data.lessons.indexOf(L), prev = data.lessons[idx - 1], next = data.lessons[idx + 1];
    var app = data.app, KEY = "ws-" + L.id;
    document.title = "Lesson " + L.n + ": " + L.title + " | " + data.dept + " | Mr. Watford";
    document.body.setAttribute("data-academy-lesson", L.id);
    var done = []; try { done = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    var openHow = app === "Sheets"
      ? ["Download the starter file below (it's an .xlsx spreadsheet).", "Go to Google Drive (drive.google.com) and click <b>New → File upload</b>, then pick the file.", "Double-click the file in Drive, then click <b>Open with Google Sheets</b> at the top.", "In Google Sheets, click <b>File → Save as Google Sheets</b> so your changes save automatically."]
      : ["Download the starter file below (it's a .pptx presentation).", "Go to Google Drive (drive.google.com) and click <b>New → File upload</b>, then pick the file.", "Double-click the file in Drive, then click <b>Open with Google Slides</b> at the top.", "In Google Slides, click <b>File → Save as Google Slides</b> so your changes save automatically."];
    var files = (L.starter ? [L.starter] : []).concat(L.extra || []);

    root.innerHTML =
      '<div class="panel ls-head ws-head"><p class="panel-head"><span class="ic" aria-hidden="true">' + data.icon + "</span> " + esc(data.dept) + " • Lesson " + L.n + "</p>" +
        '<div class="panel-body"><p class="breadcrumb"><a href="index.html">← ' + esc(data.dept) + "</a></p><h1>" + esc(L.title) + "</h1>" +
        '<p class="lead">' + esc(L.project) + "</p>" +
        '<p class="ls-meta"><span class="ls-chip lv' + L.level + '">Level ' + L.level + ": " + LV[L.level] + '</span><span class="ls-chip">⏱ About ' + L.minutes + ' min</span><span class="ls-chip">⭐ ' + (L.xp || 30) + ' XP</span><span class="ls-chip ls-status" id="ws-status"></span></p></div></div>' +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">📋</span> Your assignment</h2><div class="panel-body">' + L.scenario +
        '<p class="ws-skills"><b>Skills:</b> ' + L.skills.map(function (s) { return '<span class="ac-chip">' + esc(s) + "</span>"; }).join(" ") + "</p></div></section>" +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">⬇️</span> Get started</h2><div class="panel-body ws-start">' +
        '<div class="ws-files">' + (files.length ? files.map(function (f) { return '<a class="btn" href="files/' + esc(f.file) + '" download>⬇️ ' + esc(f.label) + "</a>"; }).join("") : '<p class="ws-blank">No starter file for this one. You\'ll start a <b>new, blank</b> ' + (app === "Sheets" ? "spreadsheet (sheets.new)" : "presentation (slides.new)") + ".</p>") +
        '<button type="button" class="btn ghost ws-print">🖨️ Print the instruction sheet</button></div>' +
        (files.length && L.starter ? '<details class="ws-how"><summary>How to open the starter file in Google ' + app + "</summary><ol>" + openHow.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol></details>" : "") +
        "</div></section>" +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">🔍</span> Before &amp; After</h2><div class="panel-body"><p>Your file starts out like <b>Before</b>. When you finish, it should look about like <b>After</b>' + (L.afterNote ? " " + esc(L.afterNote) : ". Your own choices (colors, words, pictures) can be different!") + "</p>" +
        '<div class="ws-ba"><div><p class="ws-tag">Before</p>' + mock(L.before) + '</div><div><p class="ws-tag after">After</p>' + mock(L.after) + "</div></div></div></section>" +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">🪜</span> Steps</h2><div class="panel-body">' +
        '<div class="ws-prog"><div class="ws-bar"><span></span></div><span class="ws-count"></span></div>' +
        '<ol class="ws-steps">' + L.steps.map(function (s, i) {
          return '<li class="ws-step"><label class="ws-check"><input type="checkbox" data-i="' + i + '"' + (done.indexOf(i) !== -1 ? " checked" : "") + '> <b>Step ' + (i + 1) + ":</b> " + esc(s.t) + "</label>" +
            '<div class="ws-howto">' + s.how + "</div>" + (s.tip ? '<p class="ws-tip">💡 ' + s.tip + "</p>" : "") + "</li>";
        }).join("") + "</ol>" +
        '<div class="ls-row"><button type="button" class="btn ghost small ws-reset">↺ Uncheck all steps</button></div>' +
        '<p class="ws-done" role="status" aria-live="polite"></p></div></section>' +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">✅</span> Before you turn it in</h2><div class="panel-body"><ul class="ws-final">' + L.checklist.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" +
        '<div class="ws-turnin"><b>Turning it in:</b> ' + (L.turnIn || "Follow Mr. Watford's directions for turning in this assignment.") + "</div></div></section>" +

      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">📊</span> How it will be graded</h2><div class="panel-body"><div class="ws-rubwrap"><table class="ws-rubric"><thead><tr><th>Skill</th><th>Excellent (4)</th><th>Good (3)</th><th>Needs work (1–2)</th></tr></thead><tbody>' +
        L.rubric.map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
        '<p class="ws-small">' + L.rubric.length * 4 + " points possible. Mr. Watford grades the finished file; the check marks on this page are just to help you keep track.</p></div></section>" +

      '<nav class="ls-lessons" aria-label="Other lessons">' + (prev ? '<a class="prev" href="lesson.html?l=' + prev.id + '"><small>← Previous lesson</small>Lesson ' + prev.n + ": " + esc(prev.title) + "</a>" : "<span></span>") +
        (next ? '<a class="next" href="lesson.html?l=' + next.id + '"><small>Next lesson →</small>Lesson ' + next.n + ": " + esc(next.title) + "</a>" : "<span></span>") + "</nav>" +

      '<div class="ws-printsheet" aria-hidden="true">' +
        "<h1>" + esc(data.dept) + " • Lesson " + L.n + ": " + esc(L.title) + "</h1><p><b>Name:</b> ____________________ &nbsp; <b>Date:</b> __________</p>" +
        '<div class="ws-pscen">' + L.scenario + "</div>" + (L.starter ? "<p><b>Starter file:</b> " + esc(L.starter.file) + " (download it from the lesson page)</p>" : "") +
        "<h2>Steps</h2><ol>" + L.steps.map(function (s) { return "<li><b>" + esc(s.t) + "</b><div>" + s.how + "</div></li>"; }).join("") + "</ol>" +
        "<h2>Before you turn it in</h2><ul>" + L.checklist.map(function (c) { return "<li>☐ " + esc(c) + "</li>"; }).join("") + "</ul>" +
        '<h2>How it will be graded</h2><table class="ws-rubric"><tr><th>Skill</th><th>Excellent (4)</th><th>Good (3)</th><th>Needs work (1–2)</th></tr>' + L.rubric.map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td><td>" + esc(r[2]) + "</td><td>" + esc(r[3]) + "</td></tr>"; }).join("") + "</table>" +
      "</div>";

    var boxes = root.querySelectorAll(".ws-steps input");
    function paint() {
      var n = 0;
      boxes.forEach(function (b) { if (b.checked) n++; b.closest(".ws-step").classList.toggle("is-done", b.checked); });
      root.querySelector(".ws-bar span").style.width = (n / boxes.length * 100) + "%";
      root.querySelector(".ws-count").textContent = n + " of " + boxes.length + " steps checked";
      var isDone = window.Academy && Academy.isDone(L.id);
      var st = document.getElementById("ws-status"); st.textContent = isDone ? "✓ Completed" : "Not finished yet"; st.classList.toggle("done", !!isDone);
      if (n === boxes.length) {
        var r = window.Academy ? Academy.complete(L.id, { xp: L.xp || 30, score: 100 }) : null;
        root.querySelector(".ws-done").innerHTML = "🎉 Every step is checked! " + (r && r.xp ? "+" + r.xp + " XP. " : "") + "Now go through <b>Before you turn it in</b> and turn in your file.";
        document.getElementById("ws-status").textContent = "✓ Completed"; document.getElementById("ws-status").classList.add("done");
      } else root.querySelector(".ws-done").textContent = "";
    }
    boxes.forEach(function (b) {
      b.addEventListener("change", function () {
        var list = []; boxes.forEach(function (x, i) { if (x.checked) list.push(i); });
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
        paint();
      });
    });
    root.querySelector(".ws-reset").addEventListener("click", function () { boxes.forEach(function (b) { b.checked = false; }); try { localStorage.setItem(KEY, "[]"); } catch (e) {} paint(); });
    root.querySelector(".ws-print").addEventListener("click", function () { document.body.classList.add("ws-printing"); window.print(); setTimeout(function () { document.body.classList.remove("ws-printing"); }, 500); });
    window.addEventListener("afterprint", function () { document.body.classList.remove("ws-printing"); });
    if (location.hash === "#print-sheet") document.body.classList.add("ws-printing");   // lets a teacher link straight to the printable sheet
    paint();
  }

  function list(data, el) {
    function render() {
      el.innerHTML = data.lessons.map(function (L) {
        var ok = window.Academy && Academy.isDone(L.id);
        return '<a class="om-card ws-card' + (ok ? " done" : "") + '" href="lesson.html?l=' + L.id + '">' + (ok ? '<span class="badge">✓ Done</span>' : "") +
          '<span class="n">LESSON ' + L.n + "</span><h3>" + esc(L.title) + "</h3><p>" + esc(L.project) + '</p><span class="ac-meta"><span class="ac-chip">Level ' + L.level + ": " + LV[L.level] + '</span><span class="ac-chip">⏱ ~' + L.minutes + " min</span>" + (L.starter ? '<span class="ac-chip">⬇️ Starter file</span>' : "") + "</span></a>";
      }).join("");
      var n = data.lessons.filter(function (L) { return window.Academy && Academy.isDone(L.id); }).length, c = document.getElementById("ws-progress");
      if (c) c.textContent = n + " of " + data.lessons.length + " lessons done";
    }
    render();
    if (window.Academy) Academy.onChange(render);
  }

  window.WSLesson = { start: start, list: list, grid: grid, slides: slides };
})();
