/* Watford Technology Corporation — draws every page: WTC.home, welcome, board, dept, job, desk, center. */
(function () {
  "use strict";
  var W = window.WTC, esc = W.esc, A = window.Academy;
  function $(s, r) { return (r || document).querySelector(s); }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function aid(j) { return "career-" + j.id; }
  function qs(k) { return new URLSearchParams(location.search).get(k); }
  function title(t) { document.title = t + " | Watford Technology Corporation | Mr. Watford"; }

  /* a progress file brought from another device can fill in finished jobs here */
  if (A && !W.S.fresh) { var saved = A.get().lessons; W.jobs.concat(W.FINAL).forEach(function (j) { var l = saved[aid(j)]; if (l && l.done && !W.isDone(j.id)) { var r = W.rec(j.id); r.best = l.best; r.at = j.steps.length; r.when = l.first || ""; } }); W.save(); }

  function badge() {
    return '<div class="ct-badge"><span class="ct-face">' + W.face(W.S.face) + "</span><span><b>" + esc(W.me()) + "</b><small>" + W.rankName() + '</small></span><span class="ct-stat"><b>$' + W.money() + "</b><small>pretend pay</small></span><span class=\"ct-stat\"><b>" + W.finished().length + " of " + W.jobs.length + "</b><small>jobs done</small></span></div>";
  }
  function head(crumb, h, lead) {
    return '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🏢</span> Watford Technology Corporation</p><div class="panel-body"><p class="breadcrumb">' + crumb + "</p><h1>" + esc(h) + "</h1>" + (lead ? '<p class="lead">' + esc(lead) + "</p>" : "") + badge() + "</div></div>";
  }
  var BACK = '<a href="index.html">← Company building</a>';
  function state(j) { var r = W.S.jobs[j.id]; return W.isDone(j.id) ? "done" : r && r.at > 0 ? "active" : W.locked(j) ? "locked" : "open"; }
  function card(j) {
    var s = state(j), c = W.career(j.dept), lk = W.locked(j), r = W.S.jobs[j.id];
    return '<article class="ct-job ' + s + '" style="--c:' + c.color + '"><p class="ct-tag">' + esc(c.name) + "</p><h3>" + esc(j.title) + '</h3><p class="ct-client">' + esc(j.client) + "</p>" +
      '<p class="ls-meta"><span class="ls-chip lv' + j.level + '">Level ' + j.level + '</span><span class="ls-chip">' + j.minutes + ' min</span><span class="ls-chip">Up to $' + j.pay + "</span></p><p class=\"ct-skills\"><b>Skills:</b> " + esc(j.skills.join(", ")) + "</p>" +
      (s === "done" ? '<p class="ct-state">' + W.starHtml(W.stars(r.best)) + " Finished</p>" : s === "active" ? '<p class="ct-state">Step ' + (r.at + 1) + " of " + j.steps.length + "</p>" : "") +
      (lk ? '<p class="ct-lock">🔒 Finish “' + esc(lk.title) + "” first.</p>" : '<a class="btn' + (s === "done" ? " ghost" : "") + '" href="job.html?j=' + j.id + '">' + (s === "done" ? "Look again" : s === "active" ? "Keep working" : "Start job") + '<span class="sr-only">: ' + esc(j.title) + "</span></a>") + "</article>";
  }
  function next() { return W.jobs.filter(function (j) { return state(j) === "active"; })[0] || W.jobs.filter(function (j) { return state(j) === "open"; })[0]; }

  /* ---------- the company building ---------- */
  W.home = function (el) {
    function room(art, name, sub, url, color, off, done) { return '<a class="ct-room' + (off ? " off" : "") + '" href="' + url + '" style="--c:' + color + '"><span class="ct-art">' + W.room(art) + "</span><span class=\"ct-label\"><b>" + esc(name) + "</b><small>" + esc(sub) + "</small></span>" + (done ? '<span class="ct-done" aria-label="Every job finished">🏆</span>' : "") + "</a>"; }
    function draw() {
      var n = next(), r = W.rank(), nx = W.RANKS[r + 1], h = head('<a href="../../index.html">← Technology Academy</a>', "Watford Technology Corporation", "Your First Career in Technology");
      h += '<div class="ct-next panel"><div class="panel-body">' + (!W.S.ready ? "<div><h2>Welcome to your first day!</h2><p>Meet the company and get your name badge.</p></div><a class=\"btn\" href=\"welcome.html\">Start my first day</a>" : n ? "<div><h2>Next: " + esc(n.title) + "</h2><p>" + esc(n.client) + "</p></div><a class=\"btn\" href=\"job.html?j=" + n.id + '">' + (state(n) === "active" ? "Keep working" : "Start this job") + "</a>" : "<div><h2>Every open job is finished!</h2><p>" + (W.isDone(W.FINAL.id) ? "Visit your workstation, or try a job again for a better score." : "Now you're ready for the final company project.") + "</p></div><a class=\"btn\" href=\"desk.html\">My workstation</a>") + "</div></div>" + (W.S.ready ? W.finalCard() : "");
      h += '<div class="ct-building"><div class="ct-roof"><span>WATFORD TECHNOLOGY CORPORATION</span></div><div class="ct-rooms">' +
        W.CAREERS.map(function (c) { var t = W.of(c.id).length, d = W.doneIn(c.id); return room(c.id, c.room, c.open ? c.name + " • " + d + " of " + t + " jobs" : c.name + " • Opening soon", "department.html?d=" + c.id, c.color, !c.open, t && d === t); }).join("") +
        room("hello", "Reception", W.S.ready ? "Welcome and company rules" : "Start here", "welcome.html", "#17375e") + room("board", "Conference Room", "Mission board", "board.html", "#7a5a12") + room("desk", "My Workstation", "Decorate with pretend pay", "desk.html", "#8a4b1f") + room("center", "Employee Center", nx ? "Next: " + nx.name : "Top rank!", "progress.html", "#1c6b4a") +
        '</div><div class="ct-door" aria-hidden="true"><i></i><i></i></div></div>';
      h += '<div class="panel" style="margin-top:28px"><h2 class="panel-head">Good to know</h2><div class="panel-body"><p><b>The company is pretend.</b> The clients, pay, and emails are made up. Pay has no real value and can’t be bought.</p><p><b>Your career stays here.</b> It’s saved only in this browser on this device.</p></div></div>';
      el.innerHTML = h;
    }
    title("Company building"); draw();
  };

  /* ---------- first day ---------- */
  W.welcome = function (el) {
    var at = 0, last = 4;
    title("First day");
    function draw(focus) {
      var b = "", S = W.S;
      if (at === 0) b = '<div class="ct-hello"><img src="../../../images/mr-watford/explaining.png" alt="Mr. Watford" width="820" height="665"><div><h2 tabindex="-1">Welcome to the team!</h2><p>I’m Mr. Watford, your mentor. This company helps people with technology.</p><p>You’ll do real kinds of work here: fixing and building computers, stopping scams, studying numbers, running an office, making websites and games, and designing art.</p></div></div>';
      if (at === 1) b = '<h2 tabindex="-1">Choose your badge</h2><p>Pick a made-up name and a picture. Don’t use your real name.</p><fieldset class="ct-pick"><legend>Name</legend>' + W.NAMES.map(function (n, i) { return '<button type="button" data-name="' + i + '" aria-pressed="' + (S.name === i) + '">' + n + "</button>"; }).join("") + '</fieldset><fieldset class="ct-pick faces"><legend>Picture</legend>' + W.NAMES.map(function (n, i) { return '<button type="button" data-face="' + i + '" aria-pressed="' + (S.face === i) + '" aria-label="Picture ' + (i + 1) + '">' + W.face(i) + "</button>"; }).join("") + '</fieldset><div class="ct-card"><span class="ct-face">' + W.face(S.face) + "</span><span><small>WATFORD TECHNOLOGY CORPORATION</small><b>" + esc(W.me()) + "</b><small>Intern</small></span></div>";
      if (at === 2) b = '<h2 tabindex="-1">How we work</h2><ul class="ct-rules"><li><b>Be honest.</b> If you make a mistake, say so and fix it.</li><li><b>Be kind.</b> Clients may be worried. Help them feel calm.</li><li><b>Be careful.</b> Keep private things private.</li><li><b>Do your best.</b> “And whatsoever ye do, do it heartily, as to the Lord, and not unto men.” <small>Colossians 3:23 (KJV)</small></li></ul>';
      if (at === 3) b = '<h2 tabindex="-1">Jobs, pay, and promotions</h2><ol class="ct-how"><li><span aria-hidden="true">📋</span><div><b>Pick a job</b>Find one on the mission board.</div></li><li><span aria-hidden="true">🛠️</span><div><b>Do good work</b>Each job earns stars and pretend pay.</div></li><li><span aria-hidden="true">🏅</span><div><b>Move up</b>Finish jobs in different departments to earn a higher rank.</div></li><li><span aria-hidden="true">🪴</span><div><b>Decorate</b>Use your pay to decorate your workstation.</div></li></ol>';
      if (at === 4) b = '<h2 tabindex="-1">Here’s your workstation</h2><div class="ct-station">' + W.station() + "</div><p>It’s simple for now. Finish jobs to make it your own.</p><p><b>Your first job:</b> help Mrs. Ortega fix her computer before her presentation.</p>";
      el.innerHTML = head(BACK, "Your First Day") + '<div class="panel ct-step"><div class="panel-body"><p class="ct-count">Part ' + (at + 1) + " of " + (last + 1) + "</p>" + b + '<div class="ls-row">' + (at ? '<button type="button" class="btn ghost" data-go="-1">Back</button>' : "") + (at < last ? '<button type="button" class="btn" data-go="1">Next</button>' : '<a class="btn" href="job.html?j=it-1">Start my first job</a><a class="btn ghost" href="board.html">See the mission board</a>') + "</div></div></div>";
      if (focus) { $("h2", el).focus({ preventScroll: true }); $(".ct-step", el).scrollIntoView({ block: "start", behavior: "instant" }); }
    }
    el.onclick = function (e) {
      var b = e.target.closest("button"), d; if (!b) return; d = b.dataset;
      if (d.go) { at += +d.go; if (at === last && !W.S.ready) { W.S.ready = true; W.save(); if (A) A.bonus("career-welcome", 25); } return draw(true); }
      if (d.name) W.S.name = +d.name; else if (d.face) W.S.face = +d.face; else return;
      W.save(); draw(); var t = $(d.name ? '[data-name="' + d.name + '"]' : '[data-face="' + d.face + '"]', el); t.focus({ preventScroll: true });
    };
    draw();
  };

  /* ---------- mission board ---------- */
  W.board = function (el) {
    title("Mission board");
    var show = "all", dept = "";
    function draw() {
      var list = W.jobs.filter(function (j) { var s = state(j); return (!dept || j.dept === dept) && (show === "all" || (show === "open" ? s === "open" : s === show)); });
      el.innerHTML = head(BACK, "Mission Board", "Choose a job. Help a client.") +
        '<div class="ct-filter"><div role="group" aria-label="Show jobs">' + [["all", "All"], ["open", "Ready"], ["active", "Started"], ["done", "Finished"]].map(function (x) { return '<button type="button" data-show="' + x[0] + '" aria-pressed="' + (show === x[0]) + '">' + x[1] + "</button>"; }).join("") + '</div><label>Department <select id="ct-dept"><option value="">All</option>' + W.CAREERS.filter(function (c) { return c.open; }).map(function (c) { return '<option value="' + c.id + '"' + (dept === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + "</select></label></div>" +
        (show === "all" && !dept ? W.finalCard() : "") + '<div class="ct-jobs">' + (list.map(card).join("") || '<p class="ct-none">No jobs here right now. Try “All.”</p>') + "</div>" +
        '<label class="ct-all"><input type="checkbox" id="ct-all"' + (W.S.all ? " checked" : "") + "> <span><b>For teachers:</b> open every job, so none need to be done in order.</span></label>";
    }
    el.onclick = function (e) { var b = e.target.closest("[data-show]"); if (!b) return; show = b.dataset.show; draw(); $('[data-show="' + show + '"]', el).focus(); };
    el.onchange = function (e) { if (e.target.id === "ct-dept") { dept = e.target.value; draw(); $("#ct-dept").focus(); } if (e.target.id === "ct-all") { W.S.all = e.target.checked; W.save(); draw(); $("#ct-all").focus({ preventScroll: true }); } };
    draw();
  };

  /* ---------- one department ---------- */
  W.dept = function (el) {
    var c = W.career(qs("d")) || W.CAREERS[0], js = W.of(c.id); title(c.room);
    el.innerHTML = head(BACK, c.room, c.name + ": " + c.about) + '<div class="ct-big" style="--c:' + c.color + '">' + W.room(c.id, c.room) + "</div>" +
      (c.open ? '<div class="panel" style="margin-top:20px"><div class="panel-body"><p><b>Your boss here:</b> ' + esc(c.boss) + "</p><p><b>You’ll use:</b> " + esc(c.skills) + "</p><p><b>New to this?</b> Practice first in <a href=\"" + c.lab[1] + '">' + esc(c.lab[0]) + '</a>.</p></div></div><div class="ac-section-h"><h2>Jobs</h2><p>Finish all ' + js.length + " to earn a trophy and a certificate.</p></div><div class=\"ct-jobs\">" + js.map(card).join("") + "</div>"
        : '<div class="panel" style="margin-top:20px"><div class="panel-body"><h2>Opening soon</h2><p>This department is still being set up. Other departments have jobs ready for you now.</p><p><a class="btn" href="board.html">See the mission board</a></p></div></div>');
  };

  /* ---------- the practice spreadsheet, saved as you work ---------- */
  function sheet(el, api, o, key, ctx) {
    var K = "ct-sheet-" + key, s0 = ctx.restart ? null : get(K), done = false, r, c, x;
    if (ctx.restart) set(K, null);
    if (!s0 || typeof s0 !== "object" || !s0.raw) s0 = null;
    el.innerHTML = '<div class="sp"><ol class="sp-tasks" aria-label="Tasks"></ol><div class="sp-sheet"></div></div>';
    var s = SheetSim.mount($(".sp-sheet", el), { cols: o.cols, rows: o.rows, cells: s0 ? s0.raw : o.cells, bold: s0 ? [] : o.bold, formats: s0 ? s0.fmt : {}, onWarn: function (m) { api.feedback(false, esc(m)); } });
    function paint() {
      var ok = o.tasks.map(function (t) { try { return !!t.ok(s); } catch (e) { return false; } });
      $(".sp-tasks", el).innerHTML = o.tasks.map(function (t, i) { return '<li class="' + (ok[i] ? "ok" : "") + '">' + t.t + (ok[i] ? '<span class="sr-only"> (done)</span>' : "") + "</li>"; }).join("");
      if (ok.every(Boolean) && !done) { done = true; api.feedback(true, "Your numbers are ready."); api.done(100); }
    }
    s.onChange(function (e) {
      var out = { raw: {}, fmt: {} };
      for (r = 1; r <= o.rows; r++) for (c = 0; c < o.cols; c++) { x = String.fromCharCode(65 + c) + r; if (s.formula(x)) out.raw[x] = s.formula(x); if (Object.keys(s.fmt(x)).length) out.fmt[x] = s.fmt(x); }
      if (s.chart) out.chart = s.chart.range; set(K, out);
      if (e && e.type === "edit" && /^(sum|average|max|min)\s*\(/i.test(s.formula(e.ref))) api.feedback(false, "A formula starts with an equals sign, like <code>=SUM(B2:B6)</code>.");
      paint();
    });
    window.__ctSheet = s;   // test hook
    if (s0 && /^[A-Z]\d+:[A-Z]\d+$/.test(s0.chart || "")) { s.select.apply(s, s0.chart.split(":")); $('[data-t="chart"]', el).click(); s.select("A1"); }
    paint();
  }

  /* ---------- doing a job ---------- */
  function wipe(j) { j.steps.forEach(function (s, k) { ["cy-desk-", "wm-", "rp-save-", "wos-save-", "ct-sheet-", "code-studio-", "code-ws-", "pb-save-", "ct-deck-"].forEach(function (p) { try { localStorage.removeItem(p + "career-" + j.id + "-" + k); } catch (e) { /* storage blocked */ } }); if (s.art) set("ct-fresh-career-" + j.id + "-" + k, 1); }); }   // art projects live in a different store, so they are marked to start fresh
  /* The bigger tools load only when a job needs them. */
  var ROOT = "../../../", AC = ROOT + "js/academy/", LIB = AC + "lib/codemirror/", got = {};
  var NEED = {
    code: { css: [ROOT + "css/coding.css?v=4", LIB + "codemirror.css?v=1"], js: ["codemirror", "xml", "javascript", "css", "htmlmixed", "closetag", "closebrackets", "matchbrackets", "xml-fold", "matchtags"].map(function (x) { return LIB + x + ".js?v=1"; }).concat(AC + "coding/images.js?v=1", AC + "coding/studio.js?v=2") },
    robot: { css: [ROOT + "css/coding.css?v=4"], js: ["blockly_compressed", "blocks_compressed", "en"].map(function (x) { return AC + "lib/blockly/" + x + ".js?v=1"; }).concat(AC + "coding/robot.js?v=3") },
    art: { css: [ROOT + "css/creative.css?v=1", "https://fonts.googleapis.com/css2?family=Anton&family=Bebas+Neue&family=Merriweather:ital,wght@0,400;0,700;1,400;1,700&family=Orbitron:wght@400;700&family=Pacifico&family=Playfair+Display:ital,wght@0,400;0,700;1,400;1,700&family=Special+Elite&display=swap"], js: ["engine", "assets", "editor", "creative-lab"].map(function (x) { return AC + "creative/" + x + ".js?v=1"; }) },
    pc: { css: [ROOT + "css/hardware.css?v=1"], js: ["parts", "build", "art", "bench", "guide", "lab"].map(function (x) { return AC + "hardware/" + x + ".js?v=1"; }) }
  };
  function add(tag, o) { if (!got[o.src || o.href]) got[o.src || o.href] = new Promise(function (ok, no) { var n = Object.assign(document.createElement(tag), o), u = o.src || o.href; n.onload = ok; n.onerror = function () { delete got[u]; n.remove(); if (tag === "link" && /^https:/.test(u)) ok(); else no(); }; document.head.appendChild(n); }); return got[o.src || o.href]; }
  function load(kind) { var n = NEED[kind]; n.css.slice(1).forEach(function (u) { add("link", { rel: "stylesheet", href: u }).catch(function () { /* the tool still works */ }); }); return n.js.reduce(function (p, u) { return p.then(function () { return add("script", { src: u }); }); }, add("link", { rel: "stylesheet", href: n.css[0] })); }
  W.runStep = function (box, api, j, k, ctx) {
    var s = j.steps[k], key = "career-" + j.id + "-" + k;
    box.onclick = box.onchange = null; box.innerHTML = "";
    if (s.cy) CY.mount(box, api, s.cy, key, ctx);
    else if (s.repair) RepairLab.mount(box, api, Object.assign({ id: key, n: 160 + W.jobs.indexOf(j), customer: j.client, complaint: j.ask }, s.repair), ctx);
    else if (s.sheet) sheet(box, api, s.sheet, key, ctx);
    else if (s.os) WatfordLab.mountMission(box, api, Object.assign({ id: key, n: j.n }, s.os), ctx);
    else if (s.mail) WM.app(box, api, s.mail(), key, ctx);
    else if (s.deck) W.deck(box, api, s.deck, key, ctx);
    else {
      var kind = ["code", "robot", "art", "pc"].filter(function (x) { return s[x]; })[0], room = document.createElement("div");
      room.innerHTML = '<p class="ct-loading">Getting your tools ready…</p>'; box.appendChild(room);
      load(kind).then(function () {
        if (!room.isConnected) return; room.innerHTML = "";
        if (kind === "code") StudioCode.activity(room, api, Object.assign({ id: key }, s.code), ctx);
        if (kind === "robot") RobotCode.activity(room, api, Object.assign({ id: key }, s.robot), ctx);
        if (kind === "pc") HardwareLab.build(room, api, { bench: s.pc }, key, ctx);
        if (kind === "art") { var K = "ct-fresh-" + key, again = ctx.restart || get(K); set(K, null); CreativeLab.activity(room, api, Object.assign({ key: key }, s.art), { restart: !!again }); }
      }).catch(function () { if (room.isConnected) room.innerHTML = '<p class="ct-loading">The tools didn’t load. Check your internet, then press “Start this activity over.”</p>'; });
    }
  };
  W.jobPage = function (el) {
    var j = W.job(qs("j")) || W.jobs[0], c = W.career(j.dept), r = W.rec(j.id), n = j.steps.length, view;
    title(j.title); document.body.setAttribute("data-academy-lesson", aid(j)); if (A) A.visit(aid(j));
    if (r.at > n) r.at = n;
    view = r.at === 0 ? -1 : r.at;
    el.innerHTML = '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🏢</span> ' + esc(c.room) + '</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">Company building</a> › <a href="board.html">Mission board</a></p><h1>' + esc(j.title) + '</h1><p class="ls-meta"><span class="ls-chip lv' + j.level + '">Level ' + j.level + '</span><span class="ls-chip">' + (j.time || j.minutes + " min") + '</span><span class="ls-chip">Up to $' + j.pay + '</span><span class="ls-chip">⭐ ' + j.xp + ' XP</span></p></div></div><nav class="ls-steps" aria-label="Job steps"></nav><div class="panel"><div class="panel-body ls-stage" tabindex="-1"></div></div>';
    var nav = $(".ls-steps", el), stage = $(".ls-stage", el);
    function steps() { return ["Client request"].concat(j.steps.map(function (s) { return s.title; }), "Review"); }
    function paintNav() { nav.innerHTML = steps().map(function (t, i) { var v = i - 1, done = v < r.at && (v >= 0 || r.at > 0 || view > -1), open = v <= r.at; return '<button type="button" class="ls-step' + (v === view ? " is-current" : "") + (done && v < n ? " is-done" : "") + '" data-goto="' + v + '"' + (v === view ? ' aria-current="step"' : "") + (open ? "" : " disabled") + '><span class="n">' + (done && v < n ? "✓" : i + 1) + "</span>" + esc(t) + "</button>"; }).join(""); }
    function go(v) { view = v; paintNav(); draw(); stage.focus({ preventScroll: true }); nav.scrollIntoView({ block: "start", behavior: "instant" }); }
    function brief() {
      stage.innerHTML = '<div class="ct-brief"><div class="ct-ticket"><small>CLIENT REQUEST</small><h2>' + esc(j.client) + "</h2><p>" + esc(j.ask) + "</p></div><div><h3>" + esc(c.boss) + " will check that…</h3><ul class=\"ls-goals\">" + j.grade.map(function (g) { return "<li>" + esc(g) + "</li>"; }).join("") + "</ul><p><b>Skills:</b> " + esc(j.skills.join(", ")) + "</p><p>New to this? Practice first in <a href=\"" + c.lab[1] + '">' + esc(c.lab[0]) + '</a>.</p></div></div><div class="ls-row"><button type="button" class="btn" data-goto="' + (j.final && r.at < n ? r.at : 0) + '">' + (j.final && r.at && r.at < n ? "Go to part " + (r.at + 1) : r.at ? "Go to step 1" : j.final ? "Accept this project" : "Accept this job") + '</button>' + (j.final ? '<a class="btn ghost" href="final-project.html">Plan and rubric</a></div><h3>The nine parts</h3><p>Your work saves by itself. Stop anytime, and come back on the same computer.</p>' + W.partsHtml(r) + W.factsHtml(j) : "</div>");
    }
    function step(k, restart) {
      var s = j.steps[k];
      stage.innerHTML = '<p class="ct-count">Step ' + (k + 1) + " of " + n + "</p><h2>" + esc(s.title) + '</h2><p class="ls-task">' + esc(s.intro) + '</p>' + (j.final ? W.factsHtml(j) : "") + '<div class="act"></div><div class="ls-feedback" role="status" aria-live="polite"></div><div class="ls-hint" hidden></div><div class="ls-row"><button type="button" class="btn ghost" data-startover="1">↺ Start this activity over</button><button type="button" class="btn ls-next" data-goto="' + (k + 1) + '"' + (r.sc[k] == null ? " disabled" : "") + ">" + (k + 1 < n ? "Next step" : "Turn in this job") + "</button></div>";
      var fb = $(".ls-feedback", stage), me = $(".act", stage);
      W.runStep(me, {
        feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + String(t).replace("Now fill out the technician report.", ""); },
        done: function (sc) {
          if (!me.isConnected) return;
          sc = Math.round(Math.max(0, Math.min(100, sc == null ? 100 : sc)));
          r.sc[k] = r.sc[k] == null ? sc : Math.max(r.sc[k], sc); r.at = Math.max(r.at, k + 1); W.save(); paintNav();
          var b = $(".ls-next", stage); if (b) b.disabled = false;
        },
        hint: function (t) { var h = $(".ls-hint", stage); if (h) { h.hidden = !t; h.innerHTML = "<strong>Hint:</strong> " + t; } },
        restart: function () { step(k, true); }
      }, j, k, { restart: !!restart });
    }
    function review() {
      var sc = Math.round(j.steps.reduce(function (t, s, k) { return t + (r.sc[k] == null ? r.best || 60 : r.sc[k]); }, 0) / n), was = r.best, before = W.rank(), money = W.money();
      if (was == null || sc > was) r.best = sc;
      if (!r.when && A) r.when = A.today();
      W.save(); if (A && (was == null || sc > was)) A.complete(aid(j), { score: sc, xp: j.xp });
      var up = W.rank() > before, st = W.stars(sc), got = W.money() - money, nx = W.of(j.dept).filter(function (x) { return x.n === j.n + 1; })[0], all = !j.final && W.doneIn(j.dept) === W.of(j.dept).length;
      stage.innerHTML = '<div class="ct-review"><p class="ct-count">Job review from ' + esc(c.boss) + "</p><h2>" + (st === 3 ? "Outstanding work!" : st === 2 ? "Good work!" : "Job finished!") + "</h2><p class=\"ct-stars-big\">" + W.starHtml(st) + "</p><p>" + esc(st === 1 ? "The client was helped. Try this job again to raise your score." : j.wow) + '</p><div class="ct-pay"><span><b>' + sc + "%</b><small>quality</small></span><span><b>" + (got > 0 ? "+$" + got : "$" + W.payFor(j, r.best)) + "</b><small>" + (got > 0 ? "pretend pay" : "already paid") + "</small></span><span><b>" + W.reputation() + "</b><small>reputation</small></span></div>" +
        (up ? '<div class="ct-up"><b>🎉 Promotion!</b> You’re now ' + (/^[AI]/.test(W.rankName()) ? "an " : "a ") + W.rankName() + ".</div>" : "") + (all && was == null ? '<div class="ct-up"><b>🏆 Department finished!</b> Your trophy is on your shelf, and your <a href="progress.html">certificate</a> is ready.</div>' : "") +
        '<div class="ls-row">' + (j.final ? '<button type="button" class="btn" data-report="1">🖨️ Print my report</button><button type="button" class="btn ghost" data-fcert="1">🖨️ Print my certificate</button>' : nx ? '<a class="btn" href="job.html?j=' + nx.id + '">Next job: ' + esc(nx.title) + "</a>" : '<a class="btn" href="board.html">Back to the mission board</a>') + '<a class="btn ghost" href="desk.html">My workstation</a><button type="button" class="btn ghost" data-redo="1">↺ Do this ' + (j.final ? "project" : "job") + ' again</button></div></div>';
    }
    function draw(restart) { if (view < 0) brief(); else if (view >= n) review(); else step(view, restart); }
    el.addEventListener("click", function (e) {
      var b = e.target.closest("[data-goto],[data-startover],[data-redo],[data-report],[data-fcert]"); if (!b || b.disabled || b.closest(".act")) return;
      if (b.dataset.report) return W.printReport(); if (b.dataset.fcert) return W.printFinalCert();
      if (b.dataset.redo && j.final && !confirm("Start the whole project over? All nine parts will be erased from this device.")) return;
      if (b.dataset.goto != null) go(+b.dataset.goto);
      else if (b.dataset.startover) step(view, true);
      else { wipe(j); r.at = 0; r.sc = []; W.save(); go(-1); }
    });
    paintNav(); draw();
  };

  /* ---------- workstation ---------- */
  W.desk = function (el) {
    title("My workstation");
    var say = "";
    function draw() {
      var S = W.S, cash = W.money();
      el.innerHTML = head(BACK, "My Workstation", "Use your pretend pay to make it your own.") + '<div class="ct-station">' + W.station() + '</div><p class="ct-say" role="status" aria-live="polite">' + esc(say) + "</p>" +
        W.SLOTS.map(function (s) { return '<section class="ct-shop"><h2>' + s[1] + '</h2><div>' + W.ITEMS.filter(function (x) { return x.slot === s[0]; }).map(function (x) {
          var own = !x.cost || S.own.indexOf(x.id) >= 0, on = x.slot === "extra" ? S.extras.indexOf(x.id) >= 0 : S.use[x.slot] === x.id, no = !own && x.cost > cash;
          return '<button type="button" data-item="' + x.id + '" class="' + (on ? "on" : own ? "own" : "") + '"' + (no ? " disabled" : "") + (own ? ' aria-pressed="' + on + '"' : "") + "><b>" + x.name + "</b><small>" + (on ? (x.slot === "extra" ? "✓ On my desk" : "✓ Using now") : own ? "Mine. Use it" : no ? "$" + x.cost + ". Need $" + (x.cost - cash) + " more" : "Get it for $" + x.cost) + "</small></button>";
        }).join("") + "</div></section>"; }).join("") + '<p class="ct-note">These items only change how your workstation looks. They never change a score. Finished departments put a trophy on your shelf.</p>';
    }
    el.onclick = function (e) {
      var b = e.target.closest("[data-item]"); if (!b || b.disabled) return; var x = W.item(b.dataset.item), S = W.S, own = !x.cost || S.own.indexOf(x.id) >= 0, i;
      if (!own) { if (x.cost > W.money()) return; S.own.push(x.id); say = "You got the " + x.name.toLowerCase() + "."; } else say = x.name + (x.slot === "extra" && S.extras.indexOf(x.id) >= 0 ? " put away." : " is in place.");
      if (x.slot === "extra") { i = S.extras.indexOf(x.id); if (i >= 0) S.extras.splice(i, 1); else S.extras.push(x.id); } else S.use[x.slot] = x.id;
      W.save(); draw(); $('[data-item="' + x.id + '"]', el).focus({ preventScroll: true });
    };
    draw();
  };

  /* ---------- employee center ---------- */
  W.center = function (el) {
    title("Employee center");
    var r = W.rank(), nx = W.RANKS[r + 1], q = W.quality();
    el.innerHTML = head(BACK, "Employee Center", "See how your career is growing.") +
      '<div class="ct-pay wide"><span><b>' + W.rankName() + "</b><small>rank</small></span><span><b>" + W.reputation() + "</b><small>reputation</small></span><span><b>" + (q ? q + "%" : "—") + "</b><small>average quality</small></span><span><b>$" + W.earned() + "</b><small>earned in all</small></span></div>" +
      '<div class="ct-two"><section class="panel"><h2 class="panel-head">' + (nx ? "To become " + (/^[AI]/.test(nx.name) ? "an " : "a ") + nx.name : "Top rank") + '</h2><div class="panel-body">' + (nx ? '<ul class="ct-need">' + nx.need().map(function (x) { var ok = x[1] >= x[2]; return '<li class="' + (ok ? "ok" : "") + '"><b>' + esc(x[0]) + "</b><small>" + (ok ? "Done" : Math.min(x[1], x[2]) + " of " + x[2]) + "</small></li>"; }).join("") + "</ul>" : "<p>You reached the highest rank in the company!</p>") + "</div></section>" +
      '<section class="panel"><h2 class="panel-head">Career path</h2><div class="panel-body"><ol class="ct-path">' + W.RANKS.slice(1).map(function (x, i) { return '<li class="' + (i + 1 <= r ? "ok" : "") + '">' + x.name + (i + 1 === r ? " <small>(you)</small>" : "") + "</li>"; }).join("") + "</ol></div></section></div>" +
      '<div class="ac-section-h"><h2>Departments</h2><p>Finish every job in one to earn its certificate.</p></div><div class="ct-depts">' + W.CAREERS.filter(function (c) { return c.open; }).map(function (c) { var js = W.of(c.id), d = W.doneIn(c.id); return '<section style="--c:' + c.color + '"><h3>' + esc(c.name) + "</h3><ul>" + js.map(function (j) { return '<li><a href="job.html?j=' + j.id + '">' + esc(j.title) + "</a>" + (W.isDone(j.id) ? W.starHtml(W.stars(W.S.jobs[j.id].best)) : "<small>Not finished</small>") + "</li>"; }).join("") + "</ul>" + (d === js.length ? '<button type="button" class="btn" data-cert="' + c.id + '">🖨️ Print my certificate</button>' : "<p>" + d + " of " + js.length + " finished</p>") + "</section>"; }).join("") + "</div>" +
      W.finalCard() + '<div class="panel" style="margin-top:28px"><h2 class="panel-head">Start over</h2><div class="panel-body"><p>This erases your badge, jobs, pay, and workstation on this device. XP and badges from the Technology Academy stay.</p><button type="button" class="btn ghost" id="ct-reset">Start my career over</button></div></div>';
    el.onclick = function (e) {
      var b = e.target.closest("[data-cert]");
      if (b) { var c = W.career(b.dataset.cert), p = $("#ct-print"); if (!p) { p = document.createElement("div"); p.id = "ct-print"; document.body.appendChild(p); }
        p.innerHTML = '<div class="ct-cert"><small>WATFORD TECHNOLOGY CORPORATION</small><h1>Certificate of Completion</h1><p>This certificate is given to</p><p class="line"></p><p>for finishing every job in the</p><h2>' + esc(c.room) + "</h2><p>as a pretend " + esc(c.name) + "</p><ul>" + W.of(c.id).map(function (j) { return "<li>" + esc(j.title) + "</li>"; }).join("") + '</ul><div class="sign"><span>Date</span><span>Teacher</span></div><small>Lighthouse Baptist Academy • Mr. Watford</small></div>'; window.print(); return; }
      if (e.target.id === "ct-reset" && confirm("Start your career over? Your badge, jobs, pay, and workstation will be erased from this device.")) { W.jobs.concat(W.FINAL).forEach(wipe); try { localStorage.setItem("career-v1", JSON.stringify({ fresh: true })); } catch (x) { /* storage blocked */ } location.href = "index.html"; }
    };
  };
})();
