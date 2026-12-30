/* Watford Creative Studio — runs the lessons, the extra challenges, and the live project checks.
   CreativeLab.start("studio-01")          a full lesson (uses js/academy/lesson.js)
   CreativeLab.challenge(el, "cheeto")     an optional challenge
   A project (activity) in lessons.js looks like:
     { key, title, start() -> doc, tools, show, checks:[…], hint, goal() -> doc (example picture), goalNote, success }
   Each check is { t: "what to do", f: function (c) { return true/false or "a short reason it isn't done yet"; } }
     or { t, did: "undo" } (they tried something) or { t, exp: "png"|"jpeg"|"any", w, h } (they exported a picture).
   Checks only measure things a computer can really measure. Creativity is for people to judge (see rubric.html). */
(function () {
  "use strict";
  var E = window.WCS, Lab = window.CreativeLab = {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- what a check can measure ---------- */
  Lab.context = function (ed) {
    var doc = ed.doc ? ed.doc() : ed, memo = {};
    var c = { ed: ed, doc: doc, all: doc.layers, L: doc.layers.filter(function (l) { return !l.hidden && l.opacity > 5; }), base: E.baseLayer(doc) };
    c.images = c.L.filter(function (l) { return l.type === "image"; });
    c.shapes = c.L.filter(function (l) { return l.type === "shape"; });
    c.texts = c.L.filter(function (l) { return l.type === "text" && !l.ph && l.text.trim().length > 1; });
    c.unfinished = doc.layers.filter(function (l) { return l.type === "text" && l.ph; });
    c.tag = function (t) { return doc.layers.filter(function (l) { return l.tag === t; })[0] || null; };
    c.at = function (l) { return doc.layers.indexOf(l); };
    c.did = function (k) { return !!(ed.used && ed.used[k]); };
    c.exported = function (f, w, h) { return (ed.exports || []).some(function (x) { return (f === "any" || x.f === f) && (!w || (x.w === w && x.h === h)); }); };
    c.stats = function () { return memo.s || (memo.s = E.stats(E.compose(doc))); };
    c.photo = function () { return memo.p || (memo.p = E.stats(E.pixels(c.base))); };
    c.contrast = function (l) { return memo[l.id] || (memo[l.id] = E.textContrast(doc, l)); };
    c.inside = function (l, m) { var b = E.bounds(l, true); m = m || 0; return b.l >= m - 2 && b.t >= m - 2 && b.r <= doc.w - m + 2 && b.b <= doc.h - m + 2; };
    c.short = function (l) { var t = l.text.replace(/\s+/g, " ").trim(); return "“" + (t.length > 22 ? t.slice(0, 21) + "…" : t) + "”"; };
    c.readable = function (min) {
      if (!c.texts.length) return "Add some text first.";
      for (var i = 0; i < c.texts.length; i++) if (c.contrast(c.texts[i]) < (min || 3)) return c.short(c.texts[i]) + " is hard to read. Try a lighter or darker color, an outline, or a color behind the words.";
      return true;
    };
    c.margins = function (m) { for (var i = 0; i < c.texts.length; i++) if (!c.inside(c.texts[i], m)) return c.short(c.texts[i]) + " is too close to the edge."; return c.texts.length ? true : "Add some text first."; };
    c.noOverlap = function () { for (var i = 0; i < c.texts.length; i++) for (var j = i + 1; j < c.texts.length; j++) { var a = E.bounds(c.texts[i], true), b = E.bounds(c.texts[j], true); if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 6 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > Math.min(c.texts[i].size, c.texts[j].size) * .45) return c.short(c.texts[i]) + " and " + c.short(c.texts[j]) + " are on top of each other."; } return true; };
    c.biggest = function () { return c.texts.slice().sort(function (a, b) { return b.size - a.size; })[0] || null; };
    c.noBlanks = function () { return c.unfinished.length ? "Replace the sample words: " + c.short(c.unfinished[0]) : true; };
    c.words = function () { return c.texts.map(function (l) { return l.text; }).join(" \n "); };
    /* the part of the main photo that shows on the canvas, as fractions [left, top, right, bottom] */
    c.view = function () { var b = c.base, x = b.x - b.w / 2, y = b.y - b.h / 2; return [-x / b.w, -y / b.h, (doc.w - x) / b.w, (doc.h - y) / b.h]; };
    c.aspect = function (r) { return Math.abs(doc.w / doc.h - r) / r < .015; };
    c.upright = function (l) { var a = l.rot * Math.PI / 180, fh = l.flipH ? -1 : 1, fv = l.flipV ? -1 : 1; return Math.max(Math.abs(Math.cos(a) * fh - 1), Math.abs(Math.cos(a) * fv - 1), Math.abs(Math.sin(a)) - .03) < .03; };
    c.spotsLeft = function (l) { var A = window.WCSAssets.practice[l.src.split(":")[1]]; return A.spots.filter(function (s) { return !l.heal.some(function (h) { return Math.hypot(h.x - s[0], h.y - s[1]) + s[2] * .6 < h.r * 1.05; }); }).length; };
    /* cut-out score: how much background is gone and how much of the subject is still there */
    c.cut = function (l) {
      var k = "cut" + l.id; if (memo[k]) return memo[k];
      var A = window.WCSAssets.practice[l.src.split(":")[1]], t = E.source(A.truth), b = E.basePixels(l), W = b.width, H = b.height, m = E.canvas(W, H), x = E.c2d(m);
      x.drawImage(t, (W - t.width) / 2, (H - t.height) / 2);
      var td = x.getImageData(0, 0, W, H).data, bd = E.c2d(b).getImageData(0, 0, W, H).data, bg = 0, gone = 0, sub = 0, kept = 0;
      for (var i = 3; i < td.length; i += 28) { if (td[i] < 6) { bg++; if (bd[i] < 40) gone++; } else if (td[i] > 249) { sub++; if (bd[i] > 215) kept++; } }
      return memo[k] = { gone: gone / bg, kept: kept / sub };
    };
    return c;
  };
  Lab.run = function (cfg, ed) {
    var c = Lab.context(ed);
    return cfg.checks.map(function (k) {
      try {
        if (k.did) return c.did(k.did) || false;
        if (k.exp) return c.exported(k.exp, k.w, k.h) || (k.w && c.exported("any") ? "Export it at full size (" + k.w + " × " + k.h + ")" + (k.exp === "any" ? "." : " as " + k.exp.toUpperCase() + ".") : false);
        return k.f(c);
      } catch (e) { return false; }
    });
  };

  /* ---------- one project on the page ---------- */
  Lab.activity = function (el, api, cfg, opt) {
    opt = opt || {};
    var checks = 0, hints = 0, finished = false, timer = 0, ed;
    var card = document.createElement("div"); card.className = "cs-task";
    card.innerHTML = "<div><h4>" + (cfg.steps || "Your project steps") + "</h4><ol>" + cfg.checks.map(function (k) { return "<li><span>" + k.t + "</span><small hidden></small></li>"; }).join("") + '</ol></div>' + (cfg.goal ? '<figure class="cs-ref"><button type="button" aria-label="Make the example picture bigger or smaller"></button><figcaption>' + (cfg.goalNote || "Goal picture") + "</figcaption></figure>" : "");
    el.innerHTML = '<div class="cs-holder"></div><div class="cs-under"><button type="button" class="btn cs-check">✅ Check my work</button>' + (cfg.hint ? '<button type="button" class="btn ghost cs-hintb">💡 Hint</button>' : "") + '<span class="cs-count" role="status"></span></div>' + (cfg.rubric ? '<p class="cs-n">The check marks only cover things a computer can measure. Your teacher decides how creative and clear your design is. <a href="rubric.html?p=' + cfg.rubric + '">See the rubric</a></p>' : "");
    var items = card.querySelectorAll("li");
    function show(res, why) {
      res.forEach(function (r, i) { items[i].classList.toggle("ok", r === true); var s = items[i].querySelector("small"); s.hidden = !(why && r !== true); s.textContent = typeof r === "string" ? r : "Not done yet."; });
      el.querySelector(".cs-count").textContent = res.filter(function (r) { return r === true; }).length + " of " + res.length + " done";
    }
    function live() { clearTimeout(timer); timer = setTimeout(function () { if (ed.doc()) { var r = Lab.run(cfg, ed); show(r); Lab.last = r; } }, 350); }
    ed = E.editor(el.querySelector(".cs-holder"), { key: cfg.key, name: cfg.file || cfg.key, title: cfg.title, lesson: true, start: cfg.start, tools: cfg.tools, show: cfg.show, restart: opt.restart, top: card, onChange: live });
    if (cfg.goal) {
      var ref = card.querySelector(".cs-ref"), rb = ref.querySelector("button"), g = cfg.goal();
      E.loadAll(g).then(function () { g.layers.forEach(E.fixText); rb.appendChild(E.compose(g, { scale: Math.min(1, 700 / Math.max(g.w, g.h)) })); });
      rb.addEventListener("click", function () { var big = !ref.classList.contains("big"); ref.classList.toggle("big", big); if (big) ed.el.appendChild(ref); else card.appendChild(ref); rb.focus({ preventScroll: true }); });
      ref.addEventListener("keydown", function (e) { if (e.key === "Escape" && ref.classList.contains("big")) { e.stopPropagation(); rb.click(); } });
    }
    el.querySelector(".cs-check").addEventListener("click", function () {
      if (!ed.doc()) return;
      var r = Lab.run(cfg, ed), n = r.filter(function (x) { return x === true; }).length; checks++; show(r, true);
      if (n === r.length) {
        api.feedback(true, "Every step is done! " + esc(cfg.success || "Great work.")); ed.save();
        if (!finished) { finished = true; api.done(Math.max(60, 100 - Math.max(0, checks - 1) * 5 - hints * 10)); }
      } else api.feedback(false, n + " of " + r.length + " steps are done. Look at the steps above without a green check.");
    });
    var hb = el.querySelector(".cs-hintb"); if (hb) hb.addEventListener("click", function () { hints = 1; api.hint(cfg.hint); });
    Lab.ed = ed; Lab.cfg = cfg;
    return ed;
  };

  /* ---------- lesson 15: choose your best work and explain it ---------- */
  Lab.pickWork = function (el, api, cfg, opt) {
    var KEY = "portfolio-notes", list = [], picks = [], notes = {}, done = false;
    el.innerHTML = '<p class="cs-n">These are the projects saved on this device. Choose your <b>three best</b>.</p><div class="cs-grid cs-pickgrid"></div><p class="cs-n">Made a project on another computer? <button type="button" class="btn small ghost cs-imp">Open a project file…</button><input type="file" accept=".json,application/json" hidden></p><div class="cs-write"></div><div class="cs-under"><button type="button" class="btn cs-check">✅ Check my work</button></div>';
    var grid = el.querySelector(".cs-grid"), w = el.querySelector(".cs-write"), inp = el.querySelector("input");
    function keep() { E.store.put(KEY, { picks: picks, notes: notes }); }
    function draw() {
      grid.innerHTML = list.length ? list.map(function (p) { return '<button type="button" data-k="' + esc(p.key) + '" aria-pressed="' + (picks.indexOf(p.key) >= 0) + '" style="' + (picks.indexOf(p.key) >= 0 ? "border:3px solid #1a62c4;background:#eef4fd" : "") + '"><img src="' + esc(p.value.thumb) + '" alt=""><span>' + (picks.indexOf(p.key) >= 0 ? "✓ " : "") + esc(p.value.title || "Project") + "</span></button>"; }).join("") : '<p class="cs-n">No saved projects yet. Finish at least three lessons first, or open project files you saved.</p>';
      w.innerHTML = picks.map(function (k) { var p = list.filter(function (q) { return q.key === k; })[0]; return p ? "<label>" + esc(p.value.title) + ': What did you change or make, and why?<textarea rows="2" maxlength="600" data-k="' + esc(k) + '">' + esc(notes[k] || "") + "</textarea></label>" : ""; }).join("");
    }
    function load() { return E.store.all().then(function (a) { list = a.filter(function (p) { return p.value && p.value.thumb && p.key !== "studio-15b"; }).sort(function (x, y) { return y.value.at - x.value.at; }); picks = picks.filter(function (k) { return list.some(function (p) { return p.key === k; }); }); draw(); }); }
    grid.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var k = b.getAttribute("data-k"), i = picks.indexOf(k); if (i >= 0) picks.splice(i, 1); else if (picks.length < 3) picks.push(k); else return api.feedback(false, "You already chose three. Click one of them to take it out first."); keep(); draw(); var f = grid.querySelector('[data-k="' + k + '"]'); if (f) f.focus(); });
    w.addEventListener("input", function (e) { notes[e.target.getAttribute("data-k")] = e.target.value; keep(); });
    el.querySelector(".cs-imp").addEventListener("click", function () { inp.click(); });
    inp.addEventListener("change", function () {
      var f = inp.files[0]; if (!f) return; inp.value = "";
      f.text().then(function (t) { var p = JSON.parse(t), d = E.unpack(p); if (!d) throw 0; return E.loadAll(d).then(function () { var c = E.compose(d, { scale: Math.min(1, 240 / Math.max(d.w, d.h)) }); return E.store.put("file-" + E.newId().toLowerCase(), E.pack(d, { title: String(p.title || "Opened project").slice(0, 60), at: Date.now(), thumb: c.toDataURL("image/png"), exports: [], used: {} })); }).then(load); }).catch(function () { api.feedback(false, "That isn't a Creative Studio project file."); });
    });
    el.querySelector(".cs-check").addEventListener("click", function () {
      if (picks.length < 3) return api.feedback(false, "Choose three projects. You have " + picks.length + ".");
      var short = picks.filter(function (k) { return (notes[k] || "").trim().split(/\s+/).length < 8; });
      if (short.length) return api.feedback(false, "Write at least 8 words about each project. " + short.length + (short.length === 1 ? " still needs" : " still need") + " more.");
      api.feedback(true, "You chose three projects and explained each one. Next, show them off on a portfolio page."); if (!done) { done = true; api.done(100); }
    });
    (opt && opt.restart ? E.store.del(KEY) : Promise.resolve()).then(function () { return E.store.get(KEY); }).then(function (s) { if (s) { picks = s.picks || []; notes = s.notes || {}; } return load(); });
  };

  /* ---------- before/after pictures in the Learn section ---------- */
  function demos(L) {
    var box = document.querySelector("[data-demo]"); if (!box || box.dataset.on) return; box.dataset.on = 1;
    L.demo().forEach(function (d) {
      var f = document.createElement("figure"), cap = document.createElement("figcaption"); cap.textContent = d[1]; f.appendChild(cap); box.appendChild(f);
      E.loadAll(d[0]).then(function () { d[0].layers.forEach(E.fixText); var c = E.compose(d[0], { scale: Math.min(1, 560 / Math.max(d[0].w, d[0].h)) }); c.setAttribute("role", "img"); c.setAttribute("aria-label", d[1]); f.insertBefore(c, cap); });
    });
  }

  Lab.start = function (id) {
    var all = window.CreativeLessons.list, L = all.filter(function (x) { return x.id === id; })[0] || all[0], i = all.indexOf(L);
    document.title = L.title + " | Creative Studio | Mr. Watford"; document.body.setAttribute("data-academy-lesson", L.id); if (window.Academy) Academy.visit(L.id);
    function link(x) { return x ? { url: "lesson.html?l=" + x.id, title: x.title } : null; }
    window.AcademyLesson.start({
      id: L.id, dept: "Creative Studio", title: "Lesson " + L.n + ": " + L.title, level: L.level, minutes: L.minutes, xp: L.xp, objectives: L.objectives, vocab: L.vocab, intro: L.intro,
      example: L.demo ? '<div class="cs-ba" data-demo></div>' : "", check: L.check, back: { url: "index.html", title: "Creative Studio" }, prev: link(all[i - 1]), next: link(all[i + 1]), progressUrl: "../progress.html",
      practice: L.work.map(function (w, k) { return { kind: k ? "challenge" : "guided", title: w.title, intro: w.intro, mount: function (el, api, ctx) { if (w.pick) Lab.pickWork(el, api, w, ctx); else Lab.activity(el, api, w, ctx); } }; })
    });
    if (L.demo) { demos(L); new MutationObserver(function () { demos(L); }).observe(document.getElementById("lesson"), { childList: true, subtree: true }); }
  };

  Lab.challenge = function (el, id) {
    var X = window.CreativeLessons.extras, c = X.filter(function (x) { return x.id === id; })[0] || X[0];
    document.title = c.title + " | Creative Studio | Mr. Watford";
    el.innerHTML = '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🎨</span> Creative Studio • Extra challenge</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">← Creative Studio</a></p><h1>' + esc(c.title) + '</h1><p class="ls-meta"><span class="ls-chip">Optional</span><span class="ls-chip">⭐ 25 XP</span><span class="ls-chip ls-status"></span></p><p class="ls-task">' + c.intro + '</p><div class="act"></div><div class="ls-feedback" role="status" aria-live="polite"></div><div class="ls-hint" hidden></div></div></div>';
    var fb = el.querySelector(".ls-feedback"), hint = el.querySelector(".ls-hint"), st = el.querySelector(".ls-status");
    function paint() { var d = window.Academy && Academy.hasBonus("studio-x-" + c.id); st.textContent = d ? "✓ Finished" : "Not finished yet"; st.classList.toggle("done", !!d); }
    paint();
    Lab.activity(el.querySelector(".act"), {
      feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + t; },
      hint: function (t) { hint.hidden = !t; hint.innerHTML = "<strong>Hint:</strong> " + t; },
      done: function () { if (window.Academy) { var x = Academy.bonus("studio-x-" + c.id, 25); if (x) fb.innerHTML += " <b>+25 XP</b>"; } paint(); }
    }, c);
  };
})();
