/* Watford Digital Research Lab — Beacon Search, a pretend search engine with a notebook. Nothing here goes on the internet.
   RL.app(el, api, A, key, ctx)   A = { goals, pages: [ids] (leave out for all), bot: "pretend AI answer html", report: true, free }
   Goals: { t, search: [/re/, ..] } { t, open: id } { t, look: "hist" } { t, rate: id } { t, q: [choices], from: [ids], why }  (first choice is right)
          { t, note: { from: [ids], n, say: [[/re/, "label"]] } } { t, cite: id } { t, pic: id }
          { t, topic } { t, pn: notes } { t, ps: sources } { t, pc: citations } { t, pw: words } { t, clean }   (final project)
   Page data is in pages.js. The source check has five yes/no clues (RL.CLUES), stored on each page as c: [1,1,1,1,1]. */
(function () {
  "use strict";
  var RL = window.RL = window.RL || {};
  RL.CLUES = [["Does it name an author who knows the topic?", "It names an author who knows the topic.", "It doesn't name an author who knows the topic."], ["Is it up to date?", "The date is recent enough.", "It has no date, or the date is too old."], ["Does it tell where its facts came from?", "It tells where its facts came from.", "It never tells where its facts came from."], ["Is it free from selling?", "It isn't trying to sell you anything.", "It wants to sell you something."], ["Is the wording calm and careful?", "The wording is calm and careful.", "It uses shouting, wild claims, or lots of feelings."]];
  var STOP = /^(a|an|the|of|in|on|to|do|does|did|is|are|was|were|how|what|why|when|where|who|which|and|or|for|it|they|their|its|i|my|me|can|about|have|has|be|by|with|that|this|you|many|much|please|tell|find)$/;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function words(s) { return (String(s).toLowerCase().replace(/[’']/g, "").match(/[a-z0-9]+/g) || []); }
  function stem(w) { return w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 5 && /(sh|ch|x|s)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w; }
  RL.page = function (id) { return RL.pages.filter(function (p) { return p.id === id; })[0]; };

  /* ranked results: every page must match at least one search word; more matches rank higher */
  RL.search = function (q, ids) {
    var phrases = [], rest = q.replace(/"([^"]+)"/g, function (_, p) { phrases.push(words(p).join(" ")); return " " + p + " "; }), ws = words(rest).filter(function (w) { return !STOP.test(w); }).map(stem);
    if (!ws.length) return [];
    var all = RL.pages.filter(function (p) { return !ids || ids.indexOf(p.id) >= 0; }).map(function (p) {
      var t = words(p.title).map(stem), k = words(p.keys || "").map(stem), b = words([p.desc, p.site, p.by || ""].concat(p.body).join(" ")), all = " " + b.concat(words(p.title)).join(" ") + " ", bs = b.map(stem), n = 0, hit = 0;
      ws.forEach(function (w) { var s = (t.indexOf(w) >= 0 ? 4 : 0) + (k.indexOf(w) >= 0 ? 3 : 0) + (bs.indexOf(w) >= 0 ? 1 : 0); if (s) hit++; n += s; });
      if (phrases.some(function (f) { return all.indexOf(" " + f + " ") < 0; })) hit = 0;
      return { p: p, s: hit ? n + hit * 6 : 0, hit: hit };
    }).filter(function (x) { return x.s; }), full = all.filter(function (x) { return x.hit === ws.length; });
    /* pages with every word win, so adding a word narrows the list; if none has them all, show close matches */
    return (full.some(function (x) { return !x.p.ad; }) ? full : all.filter(function (x) { return x.hit >= Math.ceil(ws.length / 2); })).sort(function (a, b) { return (b.p.ad ? 1 : 0) - (a.p.ad ? 1 : 0) || b.s - a.s; }).map(function (x) { return x.p; });
  };
  /* longest run of words copied from the page, ignoring anything inside quotation marks */
  RL.copied = function (note, p) {
    var n = words(String(note).replace(/["“][^"”]*["”]/g, " | zzquote | ")), src = " " + words(p.body.join(" ")).join(" ") + " ", best = [];
    for (var i = 0; i < n.length; i++) for (var j = i + best.length + 1; j <= n.length; j++) { var r = n.slice(i, j); if (src.indexOf(" " + r.join(" ") + " ") < 0) break; best = r; }
    return best;
  };
  RL.last = function (p) { var a = (p.by || "").replace(/^Dr\. /, "").split(" "); return p.by ? a.pop() + ", " + a.join(" ") : ""; };
  RL.cite = function (p) { return (p.by ? RL.last(p) + ". " : "") + "\"" + p.title + (/[?!]$/.test(p.title) ? "" : ".") + "\" " + p.site + ", " + (p.date ? p.date + ", " : "") + p.addr + "."; };
  function norm(s) { return words(String(s).replace(/https?:\/\//, "").replace(/\bdr\b\.?/i, "")).join(" "); }

  RL.app = function (el, api, A, key, ctx) {
    var K = "rl-" + key, S = ctx && ctx.restart ? null : load(K), tool = null, side = "notes", msg = "";
    if (ctx && ctx.restart) store(K, null);
    if (!S || S.v !== 1) S = { v: 1, q: "", view: "home", id: null, hist: [], opened: {}, rated: {}, notes: [], cites: {}, pics: {}, ans: {}, looked: {}, holds: 0, rep: { topic: "", title: "", text: "" }, n: 1, fin: false };
    function save() { store(K, S); }
    function good(id) { var p = RL.page(id); return p && p.v; }
    function myNotes() { return S.notes.filter(function (n) { return !S.rep.topic || RL.page(n.id).topic === S.rep.topic; }); }
    function repCheck() {
      var t = S.rep.text.trim(), n = words(t).length, worst = []; myNotes().forEach(function (x) { var r = RL.copied(t, RL.page(x.id)); if (r.length > worst.length) worst = r; });
      return { n: n, run: worst };
    }
    function met(g, i) {
      if (g.search) return S.hist.some(function (h) { return g.search.every(function (r) { return r.test(h.q); }); });
      if (g.open) return !!S.opened[g.open]; if (g.look) return !!S.looked[g.look]; if (g.rate) return !!S.rated[g.rate]; if (g.q) return !!S.ans[i]; if (g.cite) return !!S.cites[g.cite]; if (g.pic) return !!S.pics[g.pic];
      if (g.note) { var seen = {}, k = 0; S.notes.forEach(function (n) { if ((g.note.from && (g.note.from.indexOf(n.id) < 0 || seen[n.id])) || !(g.note.say || []).every(function (s) { return s[0].test(n.text); })) return; seen[n.id] = 1; k++; }); return k >= (g.note.n || 1); }
      var good1 = myNotes().filter(function (n) { return good(n.id); }), src = {}; good1.forEach(function (n) { src[n.id] = 1; });
      if (g.topic) return !!S.rep.topic; if (g.pn) return !!S.rep.topic && good1.length >= g.pn; if (g.ps) return !!S.rep.topic && Object.keys(src).length >= g.ps;
      if (g.pc) return !!S.rep.topic && Object.keys(src).filter(function (x) { return S.cites[x]; }).length >= g.pc;
      if (g.clean) return S.notes.length > 0 && S.notes.every(function (n) { return good(n.id); });
      if (g.pw) { var c = repCheck(); return !!S.rep.topic && S.rep.title.trim().length > 3 && c.n >= g.pw && c.run.length < 7; }
      return false;
    }

    el.innerHTML = '<div class="rl-wrap">' + (A.bot ? '<div class="rl-bot"><b>🤖 PracticeBot <small>(a pretend AI. This answer was written ahead of time, with mistakes on purpose.)</small></b>' + A.bot + "</div>" : "") + (A.goals ? '<div class="rl-goals"><h3>Your research jobs</h3><ol aria-live="polite"></ol></div>' : "") +
      '<div class="rl"><div class="rl-top"><button type="button" class="rl-logo" data-home="1" aria-label="Beacon Search home"><svg viewBox="0 0 30 34" width="26" height="30" aria-hidden="true"><path d="M11 12h8l3 20H8z" fill="#fff"/><path d="M10.200 18h9.700l.7 5H9.500z" fill="#c0392b"/><rect x="10" y="6" width="10" height="6" rx="1" fill="#ffd54f"/><path d="M9 6l6-5 6 5z" fill="#c0392b"/><path d="M9 8L0 4v9zM21 8l9-4v9z" fill="#ffd54f" opacity=".75"/></svg>Beacon Search</button><form class="rl-form" role="search"><input type="search" aria-label="Search the practice web" placeholder="Search the practice web" autocomplete="off" maxlength="90"><button type="submit">Search</button></form></div>' +
      '<div class="rl-body"><section class="rl-main" tabindex="-1" aria-label="Page"></section><aside class="rl-side" aria-label="Research tools"></aside></div><div class="rl-foot">Practice pages only. Some have mistakes on purpose, so check before you believe!</div></div></div>';
    var $ = function (s) { return el.querySelector(s); }, main = $(".rl-main"), sb = $(".rl-side"), inp = $(".rl-form input"); inp.value = S.q;

    function goals() {
      if (!A.goals) return; var left = 0;
      $(".rl-goals ol").innerHTML = A.goals.map(function (g, i) { var ok = met(g, i); if (!ok) left++; return '<li class="' + (ok ? "ok" : "") + '"><span aria-hidden="true">' + (ok ? "✅" : "⬜") + '</span><span class="rl-sr">' + (ok ? "Done: " : "To do: ") + "</span>" + g.t + (g.q ? ok ? ' <b class="rl-a">' + esc(g.q[0]) + "</b>" : '<div class="rl-qs">' + window.CY.turn(g.q, g.t).map(function (j) { return '<button type="button" data-ans="' + i + ":" + j + '">' + esc(g.q[j]) + "</button>"; }).join("") + "</div>" : "") + "</li>"; }).join("");
      if (!left && !S.fin) { S.fin = true; S.score = Math.max(60, 100 - S.holds * 6); save(); api.feedback(true, A.end || "Every research job is done."); api.done(S.score); }
    }
    function result(p) { return '<li class="' + (p.ad ? "ad" : "") + '">' + (p.ad ? '<span class="rl-ad">Sponsored</span>' : "") + '<span class="u">' + esc(p.addr) + '</span><button type="button" data-open="' + p.id + '">' + esc(p.title) + "</button><p>" + esc(p.desc) + "</p>" + (S.rated[p.id] ? '<small class="' + (p.v ? "g" : "b") + '">' + (p.v ? "✓ You checked it: reliable" : "✗ You checked it: not reliable") + "</small>" : "") + "</li>"; }
    function drawMain() {
      if (S.view === "res") {
        var r = RL.search(S.q, A.pages);
        main.innerHTML = '<p class="rl-n">' + r.length + (r.length === 1 ? " result" : " results") + " for <b>" + esc(S.q) + "</b></p>" + (r.length ? '<ul class="rl-res">' + r.map(result).join("") + "</ul>" : '<div class="rl-none"><p><b>Nothing matched.</b></p><ul><li>Check your spelling.</li><li>Use two or three main words, such as <b>sea otter food</b>.</li><li>Try a different word that means the same thing.</li></ul></div>') + (r.length > 7 ? '<p class="rl-tip">💡 That\'s a lot of results. Add another word to narrow it down.</p>' : "");
      } else if (S.view === "page" && RL.page(S.id)) {
        var p = RL.page(S.id), T = '<button type="button" class="rl-t" data-tool="';
        main.innerHTML = '<div class="rl-addr"><button type="button" class="rl-t" data-back="1">← Results</button><span>' + esc(p.addr) + "</span></div>" + '<div class="rl-tools">' + (p.pic ? T + 'pic">🖼️ Use this picture</button>' : p.ad ? "" : T + 'rate">🔎 Check this source</button>' + T + 'note">📝 Take a note</button>' + T + 'cite">📎 Cite it</button>') + "</div>" +
          (S.rated[p.id] ? '<p class="rl-rated ' + (p.v ? "g" : "b") + '">' + (p.v ? "✓ Reliable. " : "✗ Practice example with problems. ") + esc(p.why) + "</p>" : p.ad ? '<p class="rl-rated b">This is an ad. A company paid to put it at the top. Its job is to sell, not to teach.</p>' : "") +
          '<article class="rl-pg ' + (p.style || "") + '"><p class="site">' + esc(p.site) + "</p><h3>" + esc(p.title) + "</h3>" + (p.pic ? '<div class="pic">' + p.pic.svg + "</div>" : "") + (p.ad ? "" : '<p class="by">' + (p.by ? "By " + esc(p.by) + (p.role ? ", " + esc(p.role) : "") : "By " + esc(p.anon || "admin")) + " • " + (p.date ? esc(p.date) : "No date") + "</p>") + p.body.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + (p.refs ? "<h4>Where we got our facts</h4><ul>" + p.refs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + "</article>";
      } else if (S.view === "hist") {
        main.innerHTML = "<h3>Search history</h3><p>These are the searches you made in this activity.</p>" + (S.hist.length ? '<ul class="rl-hist">' + S.hist.slice().reverse().map(function (h) { return '<li><button type="button" data-again="' + esc(h.q) + '">🔍 ' + esc(h.q) + "</button><span>" + h.n + (h.n === 1 ? " result" : " results") + "</span></li>"; }).join("") + "</ul>" : "<p>No searches yet.</p>");
      } else main.innerHTML = '<div class="rl-home"><svg viewBox="0 0 300 150" width="300" aria-hidden="true"><path d="M150 40L0 5v70zM150 40l150-35v70z" fill="#ffe28a" opacity=".55"/><path d="M0 128q40-14 75 0t75 0 75 0 75 0v22H0z" fill="#2b8a94"/><path d="M137 48h26l9 84h-44z" fill="#fff" stroke="#6d4c41" stroke-width="2"/><path d="M134.500 72h31l2.200 20h-35.400z" fill="#c0392b"/><rect x="134" y="28" width="32" height="20" rx="2" fill="#ffd54f" stroke="#6d4c41" stroke-width="2"/><path d="M130 28l20-16 20 16z" fill="#c0392b"/></svg><h3>What do you want to find out?</h3><p>Type two or three main words in the search bar.</p></div>';
    }
    function yn(i, v) { return '<label><input type="radio" name="rl-c' + i + '" value="' + v + '"> ' + (v ? "Yes" : "No") + "</label>"; }
    function drawSide() {
      var p = S.id && RL.page(S.id), h = '<div class="rl-tabs" role="group" aria-label="Tools">' + [["notes", "📒 Notebook"], ["hist", "🕘 History"]].concat(A.report ? [["rep", "📄 Report"]] : []).map(function (t) { return '<button type="button" data-side="' + t[0] + '" aria-pressed="' + (!tool && (t[0] === "hist" ? S.view === "hist" : S.view !== "hist" && side === t[0])) + '">' + t[1] + "</button>"; }).join("") + "</div>";
      if (tool && p) {
        h += '<div class="rl-tool"><h3>' + { rate: "Check this source", note: "Take a note", cite: "Make a citation", pic: "Use this picture" }[tool] + "</h3>";
        if (tool === "rate") h += "<p><b>" + esc(p.title) + "</b></p>" + RL.CLUES.map(function (c, i) { return '<fieldset data-clue="' + i + '"><legend>' + c[0] + "</legend>" + yn(i, 1) + yn(i, 0) + "</fieldset>"; }).join("") + '<fieldset data-clue="v"><legend><b>Would you use it for a report?</b></legend>' + yn("v", 1) + yn("v", 0) + "</fieldset>" + btn("Check my answers");
        if (tool === "note") h += "<p>Look away from the page. Then write one fact <b>in your own words</b>.</p>" + '<label for="rl-note">My note</label><textarea id="rl-note" rows="5" maxlength="500"></textarea><p class="rl-run" aria-live="polite">Copied words in a row: 0</p>' + btn("Save note");
        if (tool === "cite") h += '<p>Copy each part from the page.</p>' + [["by", "Author (last name, first name)"], ["title", "Page title"], ["site", "Website name"], ["date", "Date"], ["addr", "Web address"]].map(fld).join("") + btn("Save citation");
        if (tool === "pic") h += "<p>Read the rule under the picture. Can you use it on a class poster?</p>" + '<fieldset data-clue="ok"><legend>Do the rules allow it?</legend>' + yn("ok", 1) + yn("ok", 0) + "</fieldset><p>If yes, give credit:</p>" + [["title", "Picture title"], ["by", "Who made it"]].map(fld).join("") + btn("Check it");
        h += '<div class="rl-say" role="status" aria-live="polite"' + (msg ? "" : " hidden") + ">" + msg + "</div></div>";
      } else if (side === "rep" && A.report) {
        h += '<div class="rl-tool"><h3>My research report</h3><label for="rl-topic">Question</label><select id="rl-topic"><option value="">Choose one…</option>' + Object.keys(RL.TOPICS).map(function (t) { return '<option value="' + t + '"' + (S.rep.topic === t ? " selected" : "") + ">" + esc(RL.TOPICS[t]) + "</option>"; }).join("") + '</select><label for="rl-title">Report title</label><input id="rl-title" maxlength="80" value="' + esc(S.rep.title) + '" autocomplete="off"><label for="rl-text">What I learned (at least 40 words)</label><textarea id="rl-text" rows="8" maxlength="3000">' + esc(S.rep.text) + '</textarea><p class="rl-run" aria-live="polite"></p><button type="button" class="rl-go" data-print="1">🖨️ Print or save my report</button></div>';
      } else {
        h += '<div class="rl-tool"><h3>My notes</h3>' + (S.notes.length ? '<ul class="rl-notes">' + S.notes.map(function (n, i) { var q = RL.page(n.id); return "<li><p>" + esc(n.text) + '</p><small>From: <button type="button" data-open="' + q.id + '">' + esc(q.title) + '</button></small><button type="button" class="x" data-del="' + i + '" aria-label="Delete note ' + (i + 1) + '">🗑️</button></li>'; }).join("") + "</ul>" : "<p>No notes yet. Open a page and click <b>Take a note</b>.</p>") + "<h3>My sources</h3>" + (Object.keys(S.cites).length ? '<ul class="rl-cites">' + Object.keys(S.cites).map(function (id) { return "<li>" + esc(RL.cite(RL.page(id))) + "</li>"; }).join("") + "</ul>" : "<p>No citations yet.</p>") + "</div>";
      }
      sb.innerHTML = h; if (side === "rep" && !tool) run();
    }
    function fld(f) { return '<label for="rl-f-' + f[0] + '">' + f[1] + '</label><input id="rl-f-' + f[0] + '" data-fld="' + f[0] + '" autocomplete="off" spellcheck="false" maxlength="120">'; }
    function btn(t) { return '<div class="rl-two"><button type="button" class="rl-go" data-do="1">' + t + '</button><button type="button" class="rl-t" data-close="1">Close</button></div>'; }
    function run() {
      var o = $(".rl-run"); if (!o) return;
      if (tool === "note") { var n = RL.copied($("#rl-note").value, RL.page(S.id)).length; o.textContent = "Copied words in a row: " + n + (n > 6 ? " (too many)" : ""); o.classList.toggle("bad", n > 6); }
      else { var c = repCheck(); o.textContent = c.n + " words. Copied words in a row: " + c.run.length + (c.run.length > 6 ? " (too many)" : ""); o.classList.toggle("bad", c.run.length > 6); }
    }
    function draw(focus) { drawMain(); drawSide(); goals(); save(); if (focus) { var t = $(focus); if (t) t.focus({ preventScroll: true }); } }
    function say(ok, t) { msg = t; var b = $(".rl-say"); if (!b) return; b.hidden = false; b.className = "rl-say " + (ok ? "ok" : "no"); b.innerHTML = t; b.scrollIntoView({ block: "nearest", behavior: "instant" }); }
    function find(q) { q = q.trim(); if (!q) return; S.q = q; S.view = "res"; S.id = null; tool = null; msg = ""; var n = RL.search(q, A.pages).length; if (!S.hist.length || S.hist[S.hist.length - 1].q !== q) S.hist.push({ q: q, n: n }); if (S.hist.length > 40) S.hist.shift(); inp.value = q; draw(); main.scrollTop = 0; main.focus({ preventScroll: true }); }
    function pick(n) { var x = $('input[name="rl-c' + n + '"]:checked'); return x ? +x.value : null; }

    function act() {
      var p = RL.page(S.id), bad = [];
      if (tool === "rate") {
        var un = RL.CLUES.some(function (_, i) { return pick(i) == null; }) || pick("v") == null; if (un) return say(false, "Answer every question first.");
        RL.CLUES.forEach(function (c, i) { var ok = pick(i) === p.c[i], f = $('[data-clue="' + i + '"]'); f.className = ok ? "ok" : "no"; if (!ok) bad.push((p.n && p.n[i]) || c[p.c[i] ? 1 : 2]); });
        var vk = pick("v") === (p.v ? 1 : 0); $('[data-clue="v"]').className = vk ? "ok" : "no";
        if (bad.length || !vk) { S.holds++; save(); return say(false, "<b>Look again:</b><ul>" + bad.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + (vk ? "" : "<li>" + (p.v ? "This one is trustworthy enough for a report." : "This one has too many problems for a report.") + "</li>") + "</ul>"); }
        S.rated[p.id] = 1; tool = null; api.feedback(true, (p.v ? "Reliable! " : "Good catch! ") + esc(p.why)); return draw("[data-tool]");
      }
      if (tool === "note") {
        var t = $("#rl-note").value.trim(), own = words(t.replace(/["“][^"”]*["”]/g, " ")).length, r = RL.copied(t, p);
        if (own < 5) return say(false, "Write at least five words of your own.");
        if (r.length > 6) { S.holds++; save(); return say(false, "These words are copied from the page:<br><mark>" + esc(r.join(" ")) + "</mark><br>Close your eyes, think about what it means, and say it a new way."); }
        S.notes.push({ id: p.id, text: t }); tool = null; side = "notes"; api.feedback(true, "Note saved." + (p.v || !S.rated[p.id] ? " The page is saved with it, so you can give credit." : " Careful! You found out that this page isn't reliable.")); return draw("[data-tool=note]");
      }
      if (tool === "cite") {
        var want = { by: RL.last(p), title: p.title, site: p.site, date: p.date || "", addr: p.addr }, tip = { by: p.by ? "Author: write the last name, a comma, and then the first name." : "Author: this page doesn't name one. Leave it blank. That's a warning sign!", title: "Title: copy the big heading.", site: "Website name: it's at the very top of the page.", date: p.date ? "Date: copy the month, day, and year." : "Date: this page has none. Leave it blank.", addr: "Web address: it's above the page and has no spaces." };
        Object.keys(want).forEach(function (k) { var i = $("#rl-f-" + k), v = i.value, ok = norm(v) === norm(want[k]) && (k !== "by" || !p.by || v.indexOf(",") > 0); i.className = ok ? "ok" : "no"; if (!ok) bad.push(tip[k]); });
        if (bad.length) { S.holds++; save(); return say(false, "<b>Fix these parts:</b><ul>" + bad.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>"); }
        S.cites[p.id] = 1; tool = null; side = "notes"; api.feedback(true, "Citation saved: " + esc(RL.cite(p))); return draw("[data-tool=cite]");
      }
      if (tool === "pic") {
        var o = pick("ok"); if (o == null) return say(false, "Choose Yes or No first.");
        if (o !== (p.pic.ok ? 1 : 0)) { S.holds++; save(); return say(false, esc(p.why)); }
        if (!p.pic.ok) { S.pics[p.id] = 1; tool = null; api.feedback(true, "Right, leave this one alone. " + esc(p.why)); return draw("[data-tool]"); }
        if (norm($("#rl-f-title").value) !== norm(p.title) || norm($("#rl-f-by").value) !== norm(p.by)) return say(false, "Yes, you can use it! Now copy the picture's title and the name of the person who made it.");
        S.pics[p.id] = 1; tool = null; api.feedback(true, "Credit line: <b>\"" + esc(p.title) + "\" by " + esc(p.by) + ", " + esc(p.site) + "</b>. " + esc(p.why)); return draw("[data-tool]");
      }
    }
    function report() {
      var use = {}; myNotes().forEach(function (n) { use[n.id] = 1; }); Object.keys(S.cites).forEach(function (id) { if (!S.rep.topic || RL.page(id).topic === S.rep.topic) use[id] = 1; });
      var out = document.querySelector("body > .rl-report"); if (!out) { out = document.createElement("div"); out.className = "rl-report"; out.setAttribute("aria-hidden", "true"); document.body.appendChild(out); }
      out.innerHTML = "<p>Name: ______________________ Date: ______________</p><h1>" + esc(S.rep.title || "My Research Report") + "</h1>" + (S.rep.topic ? "<p><b>Research question:</b> " + esc(RL.TOPICS[S.rep.topic]) + "</p>" : "") + "<h2>What I learned</h2>" + S.rep.text.split("\n").map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("") + "<h2>My notes</h2><ul>" + myNotes().map(function (n) { return "<li>" + esc(n.text) + " <i>(" + esc(RL.page(n.id).site) + ")</i></li>"; }).join("") + "</ul><h2>My sources</h2><ul>" + Object.keys(use).map(function (id) { return "<li>" + esc(RL.cite(RL.page(id))) + "</li>"; }).join("") + "</ul><p><small>Made in the Watford Digital Research Lab. These practice websites are made up.</small></p>";
      document.body.classList.add("rl-print"); window.print(); setTimeout(function () { document.body.classList.remove("rl-print"); }, 500);
    }

    el.onclick = function (e) {
      var b = e.target.closest("button"), d; if (!b || !el.contains(b)) return; d = b.dataset;
      if (d.home) { S.view = "home"; S.id = null; tool = null; inp.value = S.q = ""; return draw(); }
      if (d.open) { S.view = "page"; S.id = d.open; S.opened[d.open] = 1; tool = null; msg = ""; draw(); main.scrollTop = 0; main.focus({ preventScroll: true }); var top = $(".rl").getBoundingClientRect().top; if (top < 0) $(".rl").scrollIntoView({ block: "start", behavior: "instant" }); return; }
      if (d.back) { var was = S.id; if (!S.q) S.view = "home"; else S.view = "res"; S.id = null; tool = null; return draw('[data-open="' + was + '"]'); }
      if (d.again) return find(d.again);
      if (d.side) { tool = null; msg = ""; if (d.side === "hist") { S.view = "hist"; S.id = null; S.looked.hist = 1; } else { side = d.side; if (S.view === "hist") S.view = S.q ? "res" : "home"; } return draw('[data-side="' + d.side + '"]'); }
      if (d.tool) { tool = d.tool; msg = ""; drawSide(); var f = sb.querySelector(".rl-tool input, .rl-tool textarea"); if (f) f.focus({ preventScroll: true }); if (window.innerWidth <= 900) sb.scrollIntoView({ block: "start", behavior: "instant" }); return; }
      if (d.close) { tool = null; msg = ""; return draw("[data-tool]"); }
      if (d.do) return act();
      if (d.del) { S.notes.splice(+d.del, 1); return draw("[data-side=notes]"); }
      if (d.print) return report();
      if (d.ans) {
        var a = d.ans.split(":"), g = A.goals[+a[0]];
        if (g.from && !g.from.some(function (id) { return S.opened[id]; })) return api.feedback(false, "Find proof first. Search, open a reliable page, and look for the answer.");
        if (+a[1] !== 0) { S.holds++; save(); b.disabled = true; b.classList.add("nope"); return api.feedback(false, "Not quite. Read the page again and look for the exact words."); }
        S.ans[a[0]] = 1; api.feedback(true, esc(g.why)); return draw();
      }
    };
    el.oninput = function (e) { var t = e.target; if (t.id === "rl-note") return run(); if (t.id === "rl-text" || t.id === "rl-title") { S.rep[t.id === "rl-text" ? "text" : "title"] = t.value; run(); goals(); save(); } };
    el.onchange = function (e) { var t = e.target, c = t.closest("fieldset"); if (t.id === "rl-topic") { S.rep.topic = t.value; run(); goals(); return save(); } if (c) c.className = ""; if (t.dataset.fld) t.className = ""; };
    $(".rl-form").onsubmit = function (e) { e.preventDefault(); find(inp.value); };
    draw(); if (S.fin) api.done(S.score);
    RL.state = function () { return S; };
  };

  function off(el) { el.onclick = el.onchange = el.oninput = null; }
  RL.start = function (id) {
    var all = RL.lessons, L = all.filter(function (x) { return x.id === id; })[0] || all[0], i = all.indexOf(L), CY = window.CY;
    document.title = L.title + " | Digital Research Lab | Mr. Watford"; document.body.setAttribute("data-academy-lesson", L.id); if (window.Academy) Academy.visit(L.id);
    function link(x) { return x ? { url: "lesson.html?l=" + x.id, title: x.title } : null; }
    window.AcademyLesson.start({ id: L.id, dept: "Digital Research Lab", title: "Lesson " + L.n + ": " + L.title, level: L.level, minutes: L.minutes, xp: L.xp, objectives: L.objectives, vocab: L.vocab, intro: L.intro, example: L.example, check: L.check.map(function (q) { var t = CY.turn(q[1], q[0]); return { q: q[0], choices: t.map(function (j) { return q[1][j]; }), answer: t.indexOf(0), why: q[2] }; }), back: { url: "index.html", title: "Digital Research Lab" }, prev: link(all[i - 1]), next: link(all[i + 1]), progressUrl: "../progress.html",
      practice: L.work.map(function (w, k) { return { kind: k ? "challenge" : "guided", title: w.title, intro: w.intro, mount: function (el, api, ctx) { off(el); if (w.app) RL.app(el, api, w.app, L.id + "-" + k, ctx); else CY.mount(el, api, w, L.id + "-" + k, ctx); } }; }) });
  };
  RL.free = function (el, fb) {
    function run(again) { off(el); fb.className = "ls-feedback"; fb.innerHTML = ""; RL.app(el, { feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + t; }, done: function () {} }, { free: true, report: true }, "free", { restart: again }); }
    run(false); return run;
  };
})();
