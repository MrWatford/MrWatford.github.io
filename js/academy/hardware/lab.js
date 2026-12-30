/* Watford PC Building Lab — runs missions, customer jobs, and question rounds. */
(function () {
  "use strict";
  var PB = window.PB, P = PB.parts, Lab = window.HardwareLab = {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* is this option right? part questions ask the rules engine */
  Lab.right = function (r, i) {
    if (r.a != null) return i === r.a;
    var id = r.opts[i];
    if (r.run) { var s = r.run(id), b = P[s.board], u = P[s.cpu]; return b.socket === u.socket && b.series.indexOf(u.series) >= 0; }
    return !!r.can(id);
  };
  var PICNAME = {}; PB.guide.forEach(function (x) { PICNAME[x.pic] = x.name; });
  function facts(id) { return PB.facts(P[id]).map(function (f) { return esc(f[0]) + ": <b>" + esc(f[1]) + "</b>"; }).join("<br>"); }
  function optHtml(o) {
    if (P[o]) return PB.pic(o) + "<span>" + esc(P[o].name) + " • $" + P[o].price + "</span><small>" + facts(o) + "</small>";
    if (PICNAME[o]) return PB.pic(o) + "<span>" + esc(PICNAME[o]) + "</span>";
    return "<span>" + esc(o) + "</span>";
  }

  Lab.rounds = function (el, api, w) {
    var at = 0, good = 0, missed = false; PB.defs();
    function show() {
      var r = w.rounds[at];
      el.innerHTML = '<div class="pb-round"><p class="pb-count">Question ' + (at + 1) + " of " + w.rounds.length + '</p><p class="q" tabindex="-1">' + esc(r.q) + "</p>" + (r.spec ? '<div class="pb-spec"><b>' + esc(P[r.spec].name) + "</b><span></span>" + PB.facts(P[r.spec]).map(function (f) { return "<span>" + esc(f[0]) + "</span><b>" + esc(f[1]) + "</b>"; }).join("") + "</div>" : "") +
        '<div class="pb-opts' + (P[r.opts[0]] || PICNAME[r.opts[0]] ? "" : " words") + '">' + r.opts.map(function (o, i) { return '<button type="button" data-i="' + i + '">' + optHtml(o) + "</button>"; }).join("") + '</div><div class="ls-row"></div></div>';
      missed = false;
      if (at) el.querySelector(".q").focus({ preventScroll: true });
    }
    el.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.next) { at++; api.feedback(true, "Next one."); return show(); }
      if (b.dataset.i == null) return;
      var r = w.rounds[at], ok = Lab.right(r, +b.dataset.i);
      if (!ok) { missed = true; b.classList.add("nope"); b.disabled = true; return api.feedback(false, "Not that one. " + (r.opts.length > 2 ? "Try again." : r.why)); }
      b.classList.add("yes"); if (!missed) good++;
      el.querySelectorAll(".pb-opts button").forEach(function (x) { x.disabled = true; });
      if (at + 1 < w.rounds.length) { api.feedback(true, r.why); var row = el.querySelector(".ls-row"); row.innerHTML = '<button type="button" class="btn" data-next="1">Next question</button>'; row.firstChild.focus({ preventScroll: true }); }
      else { api.feedback(true, r.why + " You got " + good + " of " + w.rounds.length + " on the first try."); api.done(good / w.rounds.length * 100); }
    };
    show();
  };

  Lab.find = function (el, api, w) {
    var s = w.build(), at = 0, good = 0, missed = false; PB.defs();
    el.innerHTML = '<p class="pb-count"></p><p class="q ls-task" tabindex="-1"></p><div class="pb-find pb"><div class="pb-scene"></div></div>';
    function show() { el.querySelector(".pb-count").textContent = "Part " + (at + 1) + " of " + w.find.length; el.querySelector(".q").textContent = w.find[at].q; missed = false; }
    el.querySelector(".pb-scene").innerHTML = PB.scene(s, {});
    function hit(e) {
      var t = e.target.closest("[data-slot]"); if (!t || at >= w.find.length) return;
      var f = w.find[at], n = t.dataset.slot;
      if (f.slot.indexOf(n) < 0) { missed = true; return api.feedback(false, "That's the " + t.getAttribute("aria-label").toLowerCase() + ". Keep looking."); }
      if (!missed) good++; at++; api.feedback(true, f.why);
      if (at < w.find.length) show(); else { el.querySelector(".q").textContent = "You found every part!"; api.done(good / w.find.length * 100); }
    }
    el.onclick = hit; el.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { if (e.target.closest("[data-slot]")) { e.preventDefault(); hit(e); } } };
    show();
  };

  function brief(w) { return '<div class="pb-brief"><div class="em" aria-hidden="true">' + w[0] + "</div><div><b>" + esc(w[1]) + "</b><p>“" + w[2] + "”</p></div></div>"; }
  function reason(s) { var r = PB.rate(s).filter(function (x) { return x.v === 2; }).map(function (x) { return x.task.toLowerCase(); }); return "It costs $" + PB.cost(s).toLocaleString("en-US") + (r.length ? " and is great for " + r.join(", ") : "") + "."; }

  Lab.build = function (el, api, w, key, ctx) {
    var b = w.bench, d = document.createElement("div");
    el.innerHTML = w.who ? brief(w.who) : ""; el.appendChild(d);
    Lab.ed = PB.bench(d, { key: key, restart: ctx && ctx.restart, start: b.start ? function () { var s = b.start(); return b.extra ? b.extra(s) : s; } : null, shelf: b.shelf, goals: b.goals, need: b.need, help: b.help, tab: b.tab, quiet: b.quiet, noCheck: b.noCheck,
      onWin: function (c) { api.feedback(true, (b.need ? "The customer is happy! " + reason(c.s) : "Every step is done. Nice work!")); api.done(100); } });
    if (b.need) d.insertAdjacentHTML("afterend", '<p class="pb-n">All brands and prices are made up for class. There is more than one right answer.</p>');
  };
  Lab.clients = function (el, api, w, key, ctx) {
    var K = "pb-client-" + key, i = -1;
    try { if (ctx && ctx.restart) localStorage.removeItem(K); else i = parseInt(localStorage.getItem(K), 10); } catch (e) { /* ok */ }
    function open(n, again) { try { localStorage.setItem(K, n); } catch (e) { /* ok */ } var c = w.clients[n]; Lab.build(el, api, { who: c.who, bench: Object.assign({}, w.bench, { need: c.need }) }, key + "-" + n, { restart: again }); }
    if (w.clients[i]) return open(i, false);
    el.innerHTML = '<div class="pb-who">' + w.clients.map(function (c, n) { return '<button type="button" data-n="' + n + '"><span style="font-size:2rem" aria-hidden="true">' + c.who[0] + "</span><b>" + esc(c.who[1]) + "</b>" + esc(c.who[2]) + "</button>"; }).join("") + "</div>";
    el.onclick = function (e) { var b = e.target.closest("[data-n]"); if (b) { el.onclick = null; open(+b.dataset.n, true); } };
  };

  Lab.mount = function (el, api, w, key, ctx) { el.onclick = null; el.onkeydown = null; if (w.rounds) Lab.rounds(el, api, w); else if (w.find) Lab.find(el, api, w); else if (w.clients) Lab.clients(el, api, w, key, ctx); else Lab.build(el, api, w, key, ctx); };

  Lab.start = function (id) {
    var all = PB.missions, L = all.filter(function (x) { return x.id === id; })[0] || all[0], i = all.indexOf(L); PB.defs();
    document.title = L.title + " | PC Building Lab | Mr. Watford"; document.body.setAttribute("data-academy-lesson", L.id); if (window.Academy) Academy.visit(L.id);
    function link(x) { return x ? { url: "lesson.html?l=" + x.id, title: x.title } : null; }
    window.AcademyLesson.start({ id: L.id, dept: "PC Building Lab", title: "Mission " + L.n + ": " + L.title, level: L.level, minutes: L.minutes, xp: L.xp, objectives: L.objectives, vocab: L.vocab, intro: L.intro,
      example: '<div class="pb-guide" style="grid-template-columns:repeat(auto-fit,minmax(170px,230px));margin:12px 0 0">' + L.pics.map(function (k) { return "<div>" + PB.pic(k) + '<b style="display:block;text-align:center">' + esc(P[k] ? P[k].name : PICNAME[k]) + "</b></div>"; }).join("") + "</div>",
      check: L.check, back: { url: "index.html", title: "PC Building Lab" }, prev: link(all[i - 1]), next: link(all[i + 1]), progressUrl: "../progress.html",
      practice: L.work.map(function (w, k) { return { kind: k ? "challenge" : "guided", title: w.title, intro: w.intro, mount: function (el, api, ctx) { Lab.mount(el, api, w, L.id + "-" + k, ctx); } }; }) });
  };

  Lab.job = function (el, id) {
    var c = PB.jobs.filter(function (x) { return x.id === id; })[0] || PB.jobs[0], key = "hardware-x-" + c.id;
    document.title = c.title + " | PC Building Lab | Mr. Watford";
    el.innerHTML = '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🛠️</span> PC Building Lab • Customer job</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">← PC Building Lab</a></p><h1>' + esc(c.title) + '</h1><p class="ls-meta"><span class="ls-chip">Optional</span><span class="ls-chip">Budget $' + c.budget + '</span><span class="ls-chip">⭐ 25 XP</span><span class="ls-chip ls-status"></span></p><div class="act"></div><div class="ls-feedback" role="status" aria-live="polite"></div></div></div>';
    var fb = el.querySelector(".ls-feedback"), st = el.querySelector(".ls-status");
    function paint() { var d = window.Academy && Academy.hasBonus(key); st.textContent = d ? "✓ Finished" : "Not finished yet"; st.classList.toggle("done", !!d); }
    paint();
    Lab.build(el.querySelector(".act"), { feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + t; }, done: function () { if (window.Academy) { var x = Academy.bonus(key, 25); if (x) fb.innerHTML += " <b>+25 XP</b>"; } paint(); } }, { who: c.who, bench: { need: c.need, goals: c.goals, help: false } }, key);
  };
})();
