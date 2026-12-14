/* =========================================================
   Mr. Watford's Website — the full search results page (search.html)
   Address examples (shareable):
     search.html?q=volcano
     search.html?q=ocean&cat=museum
     search.html?q=chapter%206&grade=8
   ========================================================= */
(function () {
  "use strict";
  var S = window.SiteSearch;
  if (!S) return;
  var esc = S.esc, ROOT = S.root, STEP = 20;
  var $ = function (id) { return document.getElementById(id); };
  var form = $("sp-form"), input = $("sp-q"), clearBtn = $("sp-clear");
  var bar = $("sp-bar"), filters = $("sp-filters"), grades = $("sp-grades");
  var count = $("sp-count"), fix = $("sp-fix"), list = $("sp-results");
  var moreWrap = $("sp-more-wrap"), more = $("sp-more"), extra = $("sp-extra");
  var state = { q: "", cat: "", grade: "", exact: false, shown: STEP };

  function readURL() {
    var p = new URLSearchParams(location.search);
    state.q = (p.get("q") || "").slice(0, 120);
    state.cat = S.catLabel[p.get("cat")] ? p.get("cat") : "";
    state.grade = S.grades.indexOf(p.get("grade")) >= 0 ? p.get("grade") : "";
    state.exact = p.get("exact") === "1";
    state.shown = STEP;
    input.value = state.q;
    clearBtn.hidden = !state.q;
  }
  function searchURL(exact) {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.cat) p.set("cat", state.cat);
    if (state.grade) p.set("grade", state.grade);
    if (exact && state.q) p.set("exact", "1");
    return "search.html" + (p.toString() ? "?" + p.toString() : "");
  }
  function writeURL(push) {
    try { history[push ? "pushState" : "replaceState"](null, "", searchURL(state.exact)); } catch (e) { /* file:// pages */ }
  }

  function shortcuts() {
    var l = [["🔬", "Science Lab", "science/index.html"], ["🧭", "History Explorer", "history/index.html"], ["📚", "English Classroom", "english.html"],
      ["💻", "Technology Academy", "typing/index.html"], ["➗", "Pre-Algebra", "math/index.html"],
      ["🏛️", "Virtual Science Museum", "science/museum/index.html"], ["🕹️", "Arcade", "arcade/index.html"]];
    return '<div class="wsx-shortcuts">' + l.map(function (s) {
      return '<a href="' + esc(ROOT + s[2]) + '"><span aria-hidden="true">' + s[0] + "</span>" + esc(s[1]) + "</a>";
    }).join("") + "</div>";
  }
  function row(rec) {
    return '<li><a class="wsx-item" ' + S.linkAttrs(rec.it) + ">" + S.itemHTML(rec, { long: true }) + "</a></li>";
  }

  function renderStart() {
    bar.hidden = true; list.innerHTML = ""; moreWrap.hidden = true; fix.hidden = true;
    count.textContent = "";
    document.title = "Search | Mr. Watford";
    var data = S.data() || {}, rec = S.recent.get(), html = "";
    if (rec.length) {
      html += '<h2 class="sp-section-h">Your recent searches</h2><p class="sp-recent">' + rec.map(function (q) {
        return '<a href="search.html?q=' + encodeURIComponent(q) + '">' + esc(q) + "</a>";
      }).join(" · ") + ' <button type="button" class="wsx-link" id="sp-clear-recent">Clear recent searches</button></p>';
    }
    html += '<h2 class="sp-section-h">Popular places</h2><ul class="sp-start">' + (data.suggestions || []).map(function (s) {
      return '<li><a href="' + esc(ROOT + s.url) + '"><span class="wsx-ic" aria-hidden="true">' + esc(s.icon || "⭐") + "</span><span>" + esc(s.label) +
        (s.hint ? "<small>" + esc(s.hint) + "</small>" : "") + "</span></a></li>";
    }).join("") + "</ul>";
    if ((data.recent || []).length) {
      html += '<h2 class="sp-section-h">Recently added</h2><ul class="sp-start">' + data.recent.map(function (s) {
        return '<li><a href="' + esc(ROOT + s.url) + '"><span class="wsx-ic" aria-hidden="true">' + esc(s.ic || "✨") + "</span><span>" + esc(s.label) + "<small>New</small></span></a></li>";
      }).join("") + "</ul>";
    }
    if (data.count) html += '<p class="sp-help" style="margin-top:22px">Search covers ' + data.count + " lessons, chapters, specimens, projects, movies, and games.</p>";
    extra.innerHTML = html;
  }

  function chip(attr, value, label, n, on) {
    return '<button type="button" class="wsx-chip" ' + attr + '="' + value + '" aria-pressed="' + on + '">' + esc(label) + (n != null ? " <span>" + n + "</span>" : "") + "</button>";
  }

  function render(announce) {
    if (!state.q.trim()) return renderStart();
    var correctTypos = !state.exact;
    var r = S.search(state.q, { cat: state.cat, grade: state.grade, correctTypos: correctTypos });
    var all = S.search(state.q, { grade: state.grade, correctTypos: correctTypos });
    var anyGrade = S.search(state.q, { cat: state.cat, correctTypos: correctTypos });
    document.title = "“" + state.q + "” | Search | Mr. Watford";

    // filters: only the categories that have results
    var cats = S.categories.filter(function (c) { return all.counts[c.id]; });
    filters.innerHTML = chip("data-cat", "", "All", all.total, !state.cat) + cats.map(function (c) {
      return chip("data-cat", c.id, c.label, all.counts[c.id], state.cat === c.id);
    }).join("");
    var gc = anyGrade.gradeCounts || {};
    var gradeList = S.grades.filter(function (g) { return gc[g] || state.grade === g; });
    grades.innerHTML = gradeList.length ? '<span class="sp-label" aria-hidden="true">Grade:</span>' + chip("data-grade", "", "Any", null, !state.grade) +
      gradeList.map(function (g) { return chip("data-grade", g, g + "th", gc[g] || 0, state.grade === g); }).join("") : "";
    bar.hidden = !(cats.length || gradeList.length || state.cat || state.grade);

    var fixes = Object.keys(r.fixes);
    if (fixes.length && r.total) {
      var fixed = fixes.reduce(function (s, k) { return s.replace(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), r.fixes[k]); }, state.q);
      fix.innerHTML = 'Showing results for <strong>' + esc(fixed) + '</strong>. Search instead for <a href="' + esc(searchURL(true)) + '">' + esc(state.q) + '</a>?';
      fix.hidden = false;
    } else fix.hidden = true;

    var where = (state.cat ? " in " + S.catLabel[state.cat] : "") + (state.grade ? " for " + state.grade + "th grade" : "");
    if (r.total) {
      count.innerHTML = r.total + (r.total === 1 ? " result" : " results") + " for “" + esc(state.q) + "”" + esc(where) +
        (r.total > state.shown ? " <small>(showing " + Math.min(state.shown, r.total) + ")</small>" : "");
      list.innerHTML = r.results.slice(0, state.shown).map(row).join("");
      moreWrap.hidden = r.total <= state.shown;
      extra.innerHTML = "";
    } else {
      count.textContent = "No exact matches for “" + state.q + "”" + where + ".";
      list.innerHTML = "";
      moreWrap.hidden = true;
      var html = '<div class="sp-empty"><h2>We couldn’t find an exact match.</h2><p>Try searching for another word or explore one of our classrooms!</p>';
      if (fixes.length) html += "<p>Did you mean <a href=\"search.html?q=" + encodeURIComponent(r.fixes[fixes[0]]) + "\"><strong>" + esc(r.fixes[fixes[0]]) + "</strong></a>?</p>";
      if (state.cat || state.grade) html += '<p><button type="button" class="wsx-link" id="sp-widen">Search everything instead (no filters)</button></p>';
      html += shortcuts() + "</div>";
      if (r.related.length) {
        html += '<h2 class="sp-section-h">Partly matching</h2><p class="sp-help" style="margin:-4px 2px 10px">These match some of your words, not all of them.</p><ol class="sp-results">' +
          r.related.map(row).join("") + "</ol>";
      }
      extra.innerHTML = html;
    }
  }

  /* ---------- events ---------- */
  var t = 0;
  function readQuery() {
    var query = input.value.trim().slice(0, 120);
    if (query !== state.q) state.exact = false;
    state.q = query;
    state.shown = STEP;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearTimeout(t);
    readQuery();
    if (state.q) S.recent.add(state.q);
    writeURL(true);
    render(true);
  });
  input.addEventListener("input", function () {
    clearBtn.hidden = !input.value;
    clearTimeout(t);
    t = setTimeout(function () { readQuery(); writeURL(false); render(false); }, 120);
  });
  clearBtn.addEventListener("click", function () {
    clearTimeout(t);
    input.value = ""; readQuery(); clearBtn.hidden = true; writeURL(false); render(false); input.focus();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#sp-filters [data-cat], #sp-grades [data-grade], #sp-widen, #sp-clear-recent");
    if (b) {
      if (b.id === "sp-clear-recent") { S.recent.clear(); render(false); return; }
      if (b.id === "sp-widen") { state.cat = ""; state.grade = ""; }
      else if (b.hasAttribute("data-cat")) state.cat = b.getAttribute("data-cat");
      else state.grade = b.getAttribute("data-grade");
      state.shown = STEP;
      writeURL(false);
      render(true);
      var again = b.id ? null : document.querySelector((b.hasAttribute("data-cat") ? '#sp-filters [data-cat="' : '#sp-grades [data-grade="') +
        (b.getAttribute("data-cat") || b.getAttribute("data-grade") || "") + '"]');
      if (again) again.focus();
      return;
    }
    var a = e.target.closest && e.target.closest(".sp-results a.wsx-item");
    if (a && state.q) S.recent.add(state.q);
  });
  more.addEventListener("click", function () {
    var first = state.shown;
    state.shown += STEP;
    render(false);
    var next = list.children[first] && list.children[first].querySelector("a");
    if (next) next.focus();
  });
  window.addEventListener("popstate", function () { clearTimeout(t); readURL(); render(false); });

  /* ---------- start ---------- */
  readURL();
  count.innerHTML = '<span class="wsx-loading" style="padding:0"><span class="wsx-spin" aria-hidden="true"></span> Getting the search ready…</span>';
  S.load().then(function () { render(false); if (!state.q) input.focus({ preventScroll: true }); })
    .catch(function () {
      count.textContent = "Search couldn’t load right now.";
      extra.innerHTML = '<div class="sp-empty"><h2>Search is taking a short break.</h2><p>Check your internet connection and refresh the page, or pick a classroom:</p>' + shortcuts() + "</div>";
    });
})();
