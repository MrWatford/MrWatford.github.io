/* Technology Academy homepage (typing/index.html): progress summary, Start Here banner,
   department cards, and an achievement preview. All numbers come from js/academy/progress.js
   (this browser only). Department list lives in js/academy/departments.js. */
(function () {
  "use strict";
  var Cat = window.AcademyCatalog, A = window.Academy;
  if (!Cat || !A) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function levelText(lv) {
    if (!lv) return "";
    return lv[0] === lv[1] ? "Level " + lv[0] : "Levels " + lv[0] + "–" + lv[1];
  }
  function deptCount(d) {
    var lessons = d.lessons || [];
    return { done: lessons.filter(function (l) { return A.isDone(l.id); }).length, total: lessons.length };
  }

  function recommended() {
    var all = Cat.allLessons();
    for (var i = 0; i < all.length; i++) if (!A.isDone(all[i].id)) return all[i];
    return null;
  }

  function renderSummary() {
    var box = document.getElementById("ac-summary");
    var d = A.get();
    var done = A.doneIds().length, xp = A.totalXp(), badges = Object.keys(d.achievements).length;
    var best = A.bestTyping(0, 80);
    var next = recommended();
    var recent = d.recent.map(function (r) { return Cat.find(r.id); }).filter(Boolean).slice(0, 4);
    box.innerHTML =
      '<div><h2 id="ac-sum-h">Your progress</h2><div class="ac-stats">' +
        '<span class="ac-stat"><b>' + done + "</b><small>lessons done</small></span>" +
        '<span class="ac-stat"><b>' + xp + "</b><small>XP</small></span>" +
        '<span class="ac-stat"><b>' + badges + "</b><small>badges</small></span>" +
        '<span class="ac-stat"><b>' + (best || "–") + "</b><small>best WPM</small></span>" +
      "</div></div>" +
      '<div class="ac-next"><h2>Recommended next</h2>' +
        (next ? "<p>" + esc(next.deptName) + ": <b>" + esc(next.title) + "</b> • about " + next.minutes + ' min</p><a class="btn small" href="' + esc(next.url) + '">Start →</a>'
              : "<p>You've finished every lesson that's open right now. More are on the way!</p>") +
      "</div>" +
      '<div class="ac-recent"><h2>Recently opened</h2>' +
        (recent.length ? "<ul>" + recent.map(function (l) { return '<li><a href="' + esc(l.url) + '">' + esc(l.title) + "</a><small>" + esc(l.deptName) + "</small></li>"; }).join("") + "</ul>"
                       : "<p>Nothing yet. Open a lesson and it will show up here.</p>") +
      "</div>" +
      '<p class="ac-note">Progress is saved in this browser on this device only. <a href="academy/progress.html">Open the Progress Center</a> to see everything, print a report, or save a backup file.</p>';
    box.hidden = false;
  }

  function renderStart() {
    var a = document.getElementById("ac-start");
    var dept = Cat.DEPARTMENTS.filter(function (d) { return d.id === "start"; })[0];
    var l = dept.lessons[0], isDone = A.isDone(l.id);
    a.classList.toggle("is-done", isDone);
    a.style.setProperty("--c", dept.color);
    a.innerHTML = '<span class="ac-tile" style="--c:' + dept.color + ';background:' + dept.color + ';color:#fff">' + Cat.icon(dept.icon) + "</span>" +
      "<div><h3>" + (isDone ? "✓ " : "") + "Start here: " + esc(l.title) + "</h3><p>" + esc(dept.blurb) + " Level 1 • about " + l.minutes + " min</p></div>" +
      '<span class="go">' + (isDone ? "Review" : "Begin") + "</span>";
    a.hidden = false;
  }

  function renderDepts() {
    var box = document.getElementById("ac-depts");
    var open = 0;
    box.innerHTML = Cat.DEPARTMENTS.filter(function (d) { return !d.hidden; }).map(function (d) {
      var isOpen = d.status === "open";
      if (isOpen) open++;
      var c = deptCount(d);
      var style = "--c:" + d.color + (d.ink ? ";--ink-on:" + d.ink : "");
      var title = isOpen && d.url ? '<a href="' + esc(d.url) + '">' + esc(d.name) + "</a>" : esc(d.name);
      var chips = (isOpen ? '<span class="ac-chip open">Open</span>' : '<span class="ac-chip soon">Coming soon</span>') +
        (d.levels ? '<span class="ac-chip">' + levelText(d.levels) + "</span>" : "") +
        (d.minutes ? '<span class="ac-chip">⏱ ~' + d.minutes + " min each</span>" : "");
      var extra = "";
      if (isOpen && c.total) {
        extra = '<div><div class="ac-bar" role="img" aria-label="' + c.done + " of " + c.total + ' lessons done"><span style="width:' + (c.done / c.total * 100) + '%"></span></div>' +
                '<span class="ac-bar-label">' + c.done + " of " + c.total + " lessons done</span></div>";
      }
      if (d.links) extra += '<ul class="ac-links">' + d.links.map(function (l) { return '<li><a href="' + esc(l.url) + '">' + esc(l.label) + "</a></li>"; }).join("") + "</ul>";
      if (!isOpen && d.planned) extra += '<p class="ac-planned">Planned: ' + d.planned + " lessons.</p>";
      if (d.plannedNote) extra += '<p class="ac-planned">' + esc(d.plannedNote) + "</p>";
      return '<article id="ac-dept-' + esc(d.id) + '" class="ac-dept ' + (isOpen ? "is-open" : "is-soon") + '" style="' + style + '"' + (isOpen ? "" : ' aria-label="' + esc(d.name) + ' (coming soon)"') + ">" +
        '<div class="ac-dept-top"><span class="ac-tile">' + Cat.icon(d.icon) + "</span><h3>" + title + "</h3></div>" +
        "<p>" + esc(d.blurb) + "</p>" + extra + '<div class="ac-meta">' + chips + "</div></article>";
    }).join("");
    document.getElementById("ac-depts-sub").textContent = open + " open now • more open as they are finished";
  }

  function renderBadges() {
    var box = document.getElementById("ac-badges");
    var d = A.get();
    // Show earned badges first, then the ones that can be earned today, then the rest.
    var list = A.ACHIEVEMENTS.slice().sort(function (a, b) {
      var sa = d.achievements[a.id] ? 0 : a.soon ? 2 : 1, sb = d.achievements[b.id] ? 0 : b.soon ? 2 : 1;
      return sa - sb;
    }).slice(0, 6);
    box.innerHTML = list.map(function (a) {
      var got = d.achievements[a.id], p = a.progress();
      return '<div class="ac-badge ' + (got ? "" : "locked") + '"><span class="ac-medal">' + Cat.icon(a.icon) + "</span><b>" + esc(a.name) + "</b><small>" +
        (got ? "Earned " + esc(A.fmtDate(got)) : esc(a.rule)) + "</small>" +
        (got ? "" : '<div class="ac-bar" role="img" aria-label="' + p[0] + " of " + p[1] + '"><span style="width:' + Math.min(100, p[0] / p[1] * 100) + '%"></span></div>') + "</div>";
    }).join("");
  }

  function renderAll() { renderSummary(); renderStart(); renderDepts(); renderBadges(); }
  renderAll();
  A.onChange(renderAll);
})();
