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

  function certs(d) { return A.CERTIFICATES.filter(function (c) { return d.achievements[c.badge]; }); }

  function renderCerts(d) {
    var l = certs(d);
    $("pg-certs").innerHTML = (l.length ? "<ul class=\"pg-certlist\">" + l.map(function (c) { return "<li><b>" + esc(c.name) + "</b><small>" + esc(A.fmtDate(d.achievements[c.badge])) + "</small></li>"; }).join("") + "</ul>" : "<p>Finish a whole department to unlock your first certificate.</p>") +
      '<p class="pg-no-print"><a class="btn" href="certificates.html">' + (l.length ? "Print my certificates" : "See the certificates") + "</a></p>";
  }

  /* Rank and pretend pay come from the career simulator's own saved work. */
  function renderCareer() {
    var W = window.WTC, box = $("pg-career");
    if (!W || !W.S || !W.S.ready) { box.innerHTML = '<p>You haven\'t started your company job yet. <a href="career/index.html">Visit the company</a></p>'; return; }
    box.innerHTML = '<p class="pg-career"><span><small>Rank</small><b>' + esc(W.rankName()) + "</b></span><span><small>Jobs finished</small><b>" + W.finished().length + " of " + W.jobs.length + "</b></span><span><small>Pretend pay earned</small><b>$" + W.earned() + "</b></span><span><small>Final project</small><b>" + (W.isDone(W.FINAL.id) ? "Finished" : "Not finished") + "</b></span></p>";
  }

  function renderTop(d) {
    var earned = Object.keys(d.achievements).length;
    $("pg-top").innerHTML =
      '<div class="pg-card"><b>' + A.doneIds().length + "</b><small>lessons completed</small></div>" +
      '<div class="pg-card"><b>' + A.totalXp() + "</b><small>experience points (XP)</small></div>" +
      '<div class="pg-card"><b>' + earned + " / " + A.ACHIEVEMENTS.length + "</b><small>achievements</small></div>" +
      '<div class="pg-card"><b>' + (A.bestTyping(0, 80) || "–") + "</b><small>best WPM (80%+ accuracy)</small></div>" +
      '<div class="pg-card"><b>' + certs(d).length + " / " + A.CERTIFICATES.length + "</b><small>certificates</small></div>";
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

  var show = "all";
  function badge(d, a) {
    var got = d.achievements[a.id], p = a.progress();
    return '<div class="ac-badge ' + (got ? "" : "locked") + '">' + A.medal(a, got) + "<b>" + esc(a.name) + "</b><small>" + esc(a.rule) + "</small>" +
      (got ? '<small class="pg-got">✓ Earned ' + esc(A.fmtDate(got)) + "</small>"
           : '<div class="ac-bar" role="img" aria-label="' + p[0] + " of " + p[1] + '"><span style="width:' + Math.min(100, p[0] / p[1] * 100) + '%"></span></div><small>' + p[0] + " / " + p[1] + "</small>") + "</div>";
  }
  function renderBadges(d) {
    var all = A.ACHIEVEMENTS, got = all.filter(function (a) { return d.achievements[a.id]; }).length;
    var part = function (a) { var p = a.progress(); return p[0] / p[1]; };
    var next = all.filter(function (a) { return !d.achievements[a.id] && part(a) > 0; }).sort(function (a, b) { return part(b) - part(a); }).slice(0, 3);
    var pick = function (a) { return show === "all" || (show === "got") === !!d.achievements[a.id]; };
    var groups = Object.keys(A.CATEGORIES).map(function (c) {
      var list = all.filter(function (a) { return a.cat === c; }), see = list.filter(pick).sort(function (a, b) { return a.tier - b.tier; });
      return see.length ? '<h3 class="pg-cat">' + esc(c) + " <small>" + list.filter(function (a) { return d.achievements[a.id]; }).length + " of " + list.length + '</small></h3><div class="ac-badges">' + see.map(function (a) { return badge(d, a); }).join("") + "</div>" : "";
    }).join("");
    $("pg-badges").innerHTML = '<p><b>You have earned ' + got + " of " + all.length + ' badges.</b> Bronze is a first step, silver is a skill, and gold is a big finish.</p>' +
      (next.length ? '<div class="pg-next"><h3 class="pg-cat">Almost there</h3><div class="ac-badges">' + next.map(function (a) { return badge(d, a); }).join("") + "</div></div>" : "") +
      '<div class="pg-filter pg-no-print" role="group" aria-label="Choose which badges to see">' + [["all", "All badges"], ["got", "Earned"], ["not", "Not yet"]].map(function (x) { return '<button type="button" class="btn ghost" data-show="' + x[0] + '" aria-pressed="' + (show === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      (groups || '<p class="pg-empty">' + (show === "got" ? "No badges yet. Finish any lesson to earn your first one." : "You earned every badge!") + "</p>");
  }
  $("pg-badges").addEventListener("click", function (e) {
    var b = e.target.closest("[data-show]"); if (!b) return;
    show = b.dataset.show; renderBadges(A.get()); $("pg-badges").querySelector('[data-show="' + show + '"]').focus();
  });

  function renderAll() {
    var d = A.get();
    renderTop(d); renderDepts(d); renderTyping(d); renderCareer(); renderCerts(d); renderBadges(d);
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
