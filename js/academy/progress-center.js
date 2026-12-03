/* Progress Center (typing/academy/progress.html): totals, departments, typing records,
   achievement gallery, and print / backup / load / erase tools.
   Catalog URLs are relative to typing/, so links here get "../" in front. */
(function () {
  "use strict";
  var Cat = window.AcademyCatalog, A = window.Academy;
  if (!Cat || !A) return;
  var BASE = "../";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function msg(ok, text) { var m = $("pg-msg"); m.className = "pg-msg " + (ok ? "ok" : "no"); m.textContent = text; }

  function renderTop(d) {
    var earned = Object.keys(d.achievements).length;
    $("pg-top").innerHTML =
      '<div class="pg-card"><b>' + A.doneIds().length + "</b><small>lessons completed</small></div>" +
      '<div class="pg-card"><b>' + A.totalXp() + "</b><small>experience points (XP)</small></div>" +
      '<div class="pg-card"><b>' + earned + " / " + A.ACHIEVEMENTS.length + "</b><small>achievements</small></div>" +
      '<div class="pg-card"><b>' + (A.bestTyping(0, 80) || "–") + "</b><small>best WPM (80%+ accuracy)</small></div>";
  }

  function renderDepts(d) {
    $("pg-depts").innerHTML = Cat.DEPARTMENTS.filter(function (dp) { return dp.id !== "progress"; }).map(function (dp) {
      var lessons = dp.lessons || [];
      var done = lessons.filter(function (l) { return A.isDone(l.id); }).length;
      var open = dp.status === "open";
      var right = open ? (lessons.length ? done + " / " + lessons.length : "Open") : "Coming soon";
      var bar = lessons.length ? '<div class="ac-bar"><span style="width:' + (done / lessons.length * 100) + '%"></span></div>' : "";
      var list = lessons.length ? "<details><summary>See lessons</summary><ul class=\"pg-lessons\">" + lessons.map(function (l) {
        var r = d.lessons[l.id];
        return '<li><a href="' + esc(BASE + l.url) + '">' + esc(l.title) + "</a><span class=\"" + (r && r.done ? "ok" : "") + "\">" +
          (r && r.done ? "✓ Done" + (r.best ? " • best " + r.best + "%" : "") + (r.last ? " • " + esc(A.fmtDate(r.last)) : "") : r ? "Tried " + r.tries + "×" : "Not started") + "</span></li>";
      }).join("") + "</ul></details>" : "";
      return '<div class="pg-dept" style="--c:' + dp.color + '"><span class="ac-tile" style="background:' + dp.color + ';color:' + (dp.ink || "#fff") + '">' + Cat.icon(dp.icon) + "</span>" +
        "<div><h3>" + esc(dp.name) + "</h3>" + bar + '</div><span class="num">' + right + "</span>" + list + "</div>";
    }).join("");
  }

  function renderTyping(d) {
    var h = d.typing.history;
    var box = $("pg-typing");
    if (!h.length) { box.innerHTML = '<p class="pg-empty">No typing records yet. Take the <a href="' + BASE + 'speed-test.html">speed test</a> to add your first one.</p>'; return; }
    var last = h.slice(-20), max = Math.max.apply(null, last.map(function (t) { return t.wpm; }).concat([10]));
    var avgAcc = Math.round(h.reduce(function (s, t) { return s + t.accuracy; }, 0) / h.length);
    box.innerHTML =
      "<p><b>" + h.length + "</b> typing results saved • best <b>" + A.bestTyping(0, 80) + " WPM</b> (with 80%+ accuracy) • average accuracy <b>" + avgAcc + "%</b></p>" +
      '<div class="pg-chart" role="img" aria-label="Bar chart of your last ' + last.length + ' typing speeds">' +
        last.map(function (t) { return '<span style="height:' + Math.max(4, t.wpm / max * 100) + '%" title="' + t.wpm + " WPM, " + t.accuracy + '%"></span>'; }).join("") +
      "</div>" +
      '<table class="pg-table"><thead><tr><th>Date</th><th>Activity</th><th>WPM</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>' +
        h.slice(-10).reverse().map(function (t) {
          return "<tr><td>" + esc(A.fmtDate(t.date) || "earlier") + "</td><td>" + esc(t.exercise) + "</td><td>" + t.wpm + "</td><td>" + t.accuracy + "%</td><td>" + (t.seconds ? Math.round(t.seconds) + " s" : "") + "</td></tr>";
        }).join("") +
      "</tbody></table>";
  }

  function renderBadges(d) {
    var cats = [];
    A.ACHIEVEMENTS.forEach(function (a) { if (cats.indexOf(a.cat) === -1) cats.push(a.cat); });
    $("pg-badges").innerHTML = "<p>Locked badges stay visible so you know what to work toward. Badges marked <i>department coming soon</i> unlock once that department opens.</p>" +
      cats.map(function (c) {
        return '<h3 class="pg-cat">' + esc(c) + '</h3><div class="ac-badges">' + A.ACHIEVEMENTS.filter(function (a) { return a.cat === c; }).map(function (a) {
          var got = d.achievements[a.id], p = a.progress();
          return '<div class="ac-badge ' + (got ? "" : "locked") + '"><span class="ac-medal">' + Cat.icon(a.icon) + "</span><b>" + esc(a.name) + "</b>" +
            "<small>" + esc(a.rule) + "</small>" +
            (got ? '<small><b style="color:var(--green-700)">✓ Earned ' + esc(A.fmtDate(got)) + "</b></small>"
                 : '<div class="ac-bar" role="img" aria-label="' + p[0] + " of " + p[1] + '"><span style="width:' + Math.min(100, p[0] / p[1] * 100) + '%"></span></div><small>' + p[0] + " / " + p[1] + (a.soon ? " • department coming soon" : "") + "</small>") +
            "</div>";
        }).join("") + "</div>";
      }).join("");
  }

  function renderAll() {
    var d = A.get();
    renderTop(d); renderDepts(d); renderTyping(d); renderBadges(d);
  }

  $("pg-date").textContent = new Date().toLocaleDateString();
  $("pg-print").addEventListener("click", function () {
    document.querySelectorAll(".pg-dept details").forEach(function (x) { x.open = true; });
    window.print();
  });
  $("pg-export").addEventListener("click", function () { A.exportFile(); msg(true, "Backup file saved to your Downloads folder."); });
  $("pg-import-file").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (!confirm("Loading a backup REPLACES the progress saved in this browser. Continue?")) return;
    var r = new FileReader();
    r.onload = function () { var res = A.importText(String(r.result)); msg(res.ok, res.msg); };
    r.onerror = function () { msg(false, "That file couldn't be opened."); };
    r.readAsText(f);
  });
  $("pg-reset").addEventListener("click", function () {
    if (!confirm("Erase ALL Technology Academy progress in this browser? Lessons, XP, typing records, and badges will be gone.")) return;
    if (!confirm("Are you sure? This can't be undone unless you saved a backup file.")) return;
    A.reset();
    msg(true, "Your Academy progress was erased. (Game scores were not changed. Google Docs lessons with every step still checked off will count again, because those check marks are saved on each lesson page.)");
  });

  renderAll();
  A.onChange(renderAll);
  if (location.hash === "#achievements") setTimeout(function () { var t = $("achievements"); if (t) t.scrollIntoView(); }, 50);
})();
