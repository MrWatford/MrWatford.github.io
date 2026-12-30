/* Watford Cybersecurity Academy — practice tools. Everything is pretend: links are buttons that go nowhere,
   and there is no box to type a password in. Nothing is sent anywhere.
   CY.mount(el, api, activity, key, ctx) runs: desk | sort | rounds | samples | builder | mfa | settings | order | report */
(function () {
  "use strict";
  var CY = window.CY = window.CY || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function mix(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 9973; return h; }
  /* same order every time, but the right answer isn't always first */
  CY.turn = function (list, seed) { var by = mix(seed) % list.length; return list.map(function (x, i) { return (i + by) % list.length; }); };
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }

  /* ---------- investigation desk ---------- */
  var ASK = "Read it again. Is it rushing you, scaring you, or asking for something private?";
  CY.parts = function (c) {
    var out = [];
    function add(p) { p.i = out.length; out.push(p); return p; }
    if (c.k === "mail") {
      add({ at: "from", name: "Sender", shown: c.from[0] + " <" + c.from[1] + ">", look: "The full address is:", code: c.from[1], s: c.from[2] });
      add({ at: "subj", cls: "subj", name: "Subject line", shown: c.subj, look: c.subjS ? ASK : "This tells what the message is about.", s: c.subjS });
    }
    if (c.k === "web") {
      add({ at: "lock", name: "Lock", shown: c.lock === false ? "⚠️ Not secure" : "🔒", look: c.lock === false ? "No lock. Anything typed here could be read by others on the way." : "The lock means the connection is private. It does not tell you who owns the site.", s: c.lock === false ? (c.lockS || "The connection isn't private.") : null, label: c.lock === false ? null : "Lock icon" });
      add({ at: "addr", name: "Web address", shown: (c.lock === false ? "http://" : "https://") + c.addr[0], look: "Find the name right before .example. That is who owns the site:", code: CY.owner(c.addr[0]), s: c.addr[1] });
    }
    (c.body || []).forEach(function (b) {
      if (typeof b === "string") b = { t: b };
      if (b.link) add({ name: "Link", cls: b.big ? "btnlike big" : b.btn ? "btnlike" : "linky", shown: b.link, look: "If you clicked, this would go to:", code: b.to, s: b.s });
      else if (b.file) add({ name: "Attachment", cls: "file", shown: "📎 " + b.file, look: b.info || "The full file name is:", code: b.file, s: b.s });
      else add({ name: b.n || (c.k === "chat" || c.k === "post" ? "Message" : "Text"), cls: b.c || "", shown: b.t, who: b.who, me: b.me, look: b.look || ASK, s: b.s });
    });
    return out;
  };
  CY.owner = function (a) { var h = a.replace(/^https?:\/\//, "").split("/")[0].split("."); return h.slice(-2).join("."); };

  CY.desk = function (el, api, o, key, ctx) {
    var K = "cy-desk-" + key, st = (!(ctx && ctx.restart) && get(K)) || {}, at = 0, cases = o.desk, sel = null, flags, note = null, step, tries;
    if (ctx && ctx.restart) set(K, null);
    function closed() { return cases.filter(function (c, i) { return st[i]; }).length; }
    function open(i) { at = i; sel = null; flags = {}; note = null; tries = 0; step = st[i] ? 2 : 0; if (st[i]) st[i].f.forEach(function (n) { flags[n] = 1; }); draw(); }
    function words(c) { return c.labels || (c.k === "mail" ? ["Safe message", "Suspicious message"] : c.k === "web" ? ["Safe page", "Suspicious page"] : ["Safe", "Suspicious"]); }
    function part(p, done, bad) {
      var cls = "cy-part " + (p.cls || "") + (sel === p.i ? " on" : "") + (done ? (p.s ? (flags[p.i] ? " found" : " miss") : "") : flags[p.i] ? " flag" : "");
      return '<button type="button" class="' + cls + '" data-p="' + p.i + '" aria-pressed="' + (sel === p.i) + '"' + (p.label ? ' aria-label="' + p.label + '"' : "") + ">" + esc(p.shown) + (flags[p.i] && !done ? '<span class="sr-only"> (flagged)</span>' : "") + "</button>";
    }
    function screen(c, ps, done) {
      var rest = ps.filter(function (p) { return !p.at; });
      function by(n) { return part(ps.filter(function (p) { return p.at === n; })[0], done); }
      if (c.k === "mail") return '<div class="cy-win"><header>✉️ Practice Mail</header><div class="cy-in"><div>' + by("subj") + '</div><div class="cy-head"><span>From</span>' + by("from") + "<span>To</span><span>" + esc(c.to || "you@mapleridge-school.example") + "</span></div>" + rest.map(function (p) { return "<div>" + part(p, done) + "</div>"; }).join("") + "</div></div>";
      if (c.k === "web") return '<div class="cy-win"><div class="cy-tabs"><span>' + esc(c.tab) + '</span></div><div class="cy-addr">' + by("lock") + by("addr") + '</div><div class="cy-in">' + rest.map(function (p) { return "<div>" + part(p, done) + "</div>"; }).join("") + "</div></div>";
      return '<div class="cy-win chat"><header>' + (c.k === "post" ? "🖼️ " : "💬 ") + esc(c.app) + '</header><div class="cy-in">' + rest.map(function (p) { return '<div class="' + (p.me ? "me" : "") + '">' + (p.who ? '<span class="cy-who">' + esc(p.who) + "</span>" : "") + part(p, done) + "</div>"; }).join("") + "</div></div>";
    }
    function draw() {
      var c = cases[at], ps = CY.parts(c), done = step === 2, n = closed(), all = n === cases.length, w = words(c), nf = Object.keys(flags).length, h = "", fo = document.activeElement && el.contains(document.activeElement) ? document.activeElement.getAttribute("data-f") || (document.activeElement.dataset.p ? "p" + document.activeElement.dataset.p : null) : null;
      if (sel != null && !done) { var p = ps[sel]; h += '<div class="cy-box"><h3>🔍 ' + esc(p.name) + "</h3><p>" + esc(p.look) + "</p>" + (p.code ? "<code>" + esc(p.code) + "</code>" : "") + (step === 0 ? '<p style="margin-top:9px"><button type="button" class="cy-b' + (flags[sel] ? "" : " red") + '" data-f="flag" data-flag="1">' + (flags[sel] ? "Remove flag" : "🚩 Flag as a warning sign") + "</button></p>" : "") + "</div>"; }
      else if (!done) h += '<div class="cy-box"><h3>🔍 Inspect</h3><p>Click any part of the ' + (c.k === "mail" ? "email" : c.k === "web" ? "page" : "screen") + " to look closer. Flag anything that seems wrong.</p></div>";
      if (note) h += '<div class="cy-note ' + note[0] + '" role="status">' + note[1] + "</div>";
      if (step === 0) h += '<div class="cy-box"><h3>What do you think?</h3><p>Flags so far: ' + nf + '</p><div class="cy-two"><button type="button" class="cy-b grn" data-f="v0" data-v="0">' + w[0] + '</button><button type="button" class="cy-b red" data-f="v1" data-v="1">' + w[1] + "</button></div></div>";
      if (step === 1) h += '<div class="cy-box"><h3>What should you do?</h3><div class="cy-acts">' + CY.turn(c.act, c.act[0]).map(function (j) { return '<button type="button" class="cy-b" data-f="a' + j + '" data-act="' + j + '">' + esc(c.act[j]) + "</button>"; }).join("") + "</div></div>";
      if (done) {
        var signs = ps.filter(function (p) { return p.s; }), nx = cases.map(function (x, i) { return i; }).filter(function (i) { return !st[i]; })[0];
        h += '<div class="cy-box"><h3>✓ Case closed</h3><p>' + esc(c.why) + "</p>" + (signs.length ? '<ul class="cy-signs">' + signs.map(function (p) { return '<li class="' + (flags[p.i] ? "" : "miss") + '">' + (flags[p.i] ? "" : "<small>You missed: </small>") + esc(p.s) + "</li>"; }).join("") + "</ul>" : "") + "<p><b>Best choice:</b> " + esc(c.act[0]) + ".</p></div>" + (nx != null ? '<button type="button" class="cy-b grn" data-f="next" data-open="' + nx + '">Next case →</button>' : '<div class="cy-note ok">Every case is closed. Great work!</div>');
      }
      el.innerHTML = '<div class="cy"><div class="cy-bar"><b>🛡️ Investigation Desk</b><span>Cases closed: ' + n + " of " + cases.length + '</span><span class="cy-led' + (all ? " ok" : "") + '">' + (all ? "All clear" : "Investigating") + '</span></div><div class="cy-body"><div class="cy-files"><h3>Case files</h3>' + cases.map(function (x, i) { return '<button type="button" class="' + (st[i] ? "ok" : "") + '" data-f="c' + i + '" data-open="' + i + '" aria-current="' + (i === at) + '"><span aria-hidden="true">' + (st[i] ? "✅" : { mail: "✉️", web: "🌐", chat: "💬", post: "🖼️" }[x.k]) + "</span><span>" + esc(x.name) + "<small>" + (st[i] ? "Closed" : "Open") + "</small></span></button>"; }).join("") + '</div><div class="cy-mon">' + screen(c, ps, done) + '</div><div class="cy-tool">' + h + "</div></div></div>";
      if (fo) { var t = el.querySelector(fo[0] === "p" ? '[data-p="' + fo.slice(1) + '"]' : '[data-f="' + fo + '"]') || el.querySelector(".cy-tool button"); if (t) t.focus({ preventScroll: true }); }
    }
    /* on a phone the inspector sits under the message, so bring it into view */
    function show() { var b = el.querySelector(".cy-tool .cy-box"); if (b && window.innerWidth <= 1080) b.scrollIntoView({ block: "nearest", behavior: "instant" }); }
    function finish() { var pts = 0; cases.forEach(function (c, i) { pts += st[i].p; }); return pts / cases.length; }
    el.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; var d = b.dataset, c = cases[at], ps = CY.parts(c), signs = ps.filter(function (p) { return p.s; });
      if (d.open) { open(+d.open); return; }
      if (d.p) { sel = +d.p; note = null; draw(); return show(); }
      if (d.flag) { if (flags[sel]) delete flags[sel]; else flags[sel] = 1; return draw(); }
      if (d.v) {
        var bad = !!c.bad, said = d.v === "1", hits = signs.filter(function (p) { return flags[p.i]; }).length, need = Math.min(2, signs.length);
        if (said !== bad) { tries++; note = ["no", bad ? "Look again. " + (hits ? "You already flagged something important." : "Check who it's from and what it asks you to do.") : "Look again. Nothing here is asking for private information or pushing you. Check the address."]; return draw(); }
        if (bad && hits < need) { note = ["no", "You're right, but show your proof. Flag at least " + need + (need === 1 ? " warning sign." : " real warning signs.") + " You have " + hits + "."]; return draw(); }
        var extra = Object.keys(flags).filter(function (i) { return !ps[i].s; }); extra.forEach(function (i) { delete flags[i]; });
        note = ["ok", "Right!" + (extra.length ? " I removed " + extra.length + (extra.length === 1 ? " flag" : " flags") + " from parts that aren't clear warning signs." : "")]; step = 1; sel = null; return draw();
      }
      if (d.act) {
        if (+d.act !== 0) { tries++; note = ["no", "That isn't the safest choice. Try another one."]; return draw(); }
        var hit = signs.filter(function (p) { return flags[p.i]; }).length;
        st[at] = { f: Object.keys(flags).map(Number), p: Math.max(40, Math.round(100 - tries * 20 - (signs.length ? (1 - hit / signs.length) * 20 : 0))) };
        set(K, st); step = 2; note = null; draw();
        if (closed() === cases.length) { api.feedback(true, "You closed every case."); api.done(finish()); }
      }
    };
    open(cases.map(function (c, i) { return i; }).filter(function (i) { return !st[i]; })[0] || 0);
    if (closed() === cases.length) api.done(finish());
  };

  /* ---------- question rounds, and sorting (same choices every time) ---------- */
  CY.rounds = function (el, api, list) {
    var at = 0, good = 0, missed;
    function show() {
      var r = list[at]; missed = false;
      el.innerHTML = '<div class="cy-x"><p class="cy-count">' + (at + 1) + " of " + list.length + '</p><p class="cy-q" tabindex="-1">' + esc(r.q) + "</p>" + (r.card ? '<div class="cy-card">' + esc(r.card) + "</div>" : "") + '<div class="cy-opts">' + (r.fixed ? r.o.map(function (x, i) { return i; }) : CY.turn(r.o, r.q)).map(function (j) { return '<button type="button" data-i="' + j + '">' + esc(r.o[j]) + "</button>"; }).join("") + '</div><div class="ls-row"></div></div>';
      if (at) el.querySelector(".cy-q").focus({ preventScroll: true });
    }
    el.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.next) { at++; api.feedback(true, "Next one."); return show(); }
      if (b.dataset.i == null) return; var r = list[at];
      if (+b.dataset.i !== (r.a || 0)) { missed = true; b.classList.add("nope"); b.disabled = true; return api.feedback(false, r.o.length > 2 ? "Not that one. Try again." : "Not quite. " + esc(r.why)); }
      b.classList.add("yes"); if (!missed) good++; el.querySelectorAll(".cy-opts button").forEach(function (x) { x.disabled = true; });
      if (at + 1 < list.length) { api.feedback(true, esc(r.why)); var row = el.querySelector(".ls-row"); row.innerHTML = '<button type="button" class="btn" data-next="1">Next</button>'; row.firstChild.focus({ preventScroll: true }); }
      else { api.feedback(true, esc(r.why) + " You got " + good + " of " + list.length + " on the first try."); api.done(good / list.length * 100); }
    };
    show();
  };

  /* ---------- passwords (made-up samples only) ---------- */
  var COMMON = ["password", "qwerty", "letmein", "welcome", "dragon", "football", "baseball", "iloveyou", "admin", "monkey", "sunshine", "princess", "superman"], RUNS = ["0123456789", "abcdefghijklmnopqrstuvwxyz", "qwertyuiop", "asdfghjkl", "zxcvbnm"];
  /* returns { v: 0 weak | 1 okay | 2 strong, why: [] } */
  CY.rate = function (pw, known) {
    var low = pw.toLowerCase(), plain = low.replace(/@/g, "a").replace(/0/g, "o").replace(/\$/g, "s").replace(/1/g, "i").replace(/3/g, "e"), why = [], severe = false, mild = false;
    var words = low.split(/[^a-z]+/).filter(function (x) { return x.length > 2; });
    var com = COMMON.filter(function (c) { return low.indexOf(c) >= 0 || plain.indexOf(c) >= 0; })[0];
    if (pw.length < 12) { why.push("It's too short. Aim for 15 characters or more."); severe = severe || pw.length < 10; mild = true; } else if (pw.length < 15) { why.push("A few more characters would make it stronger."); mild = true; }
    if (com) { why.push("It uses \"" + com + "\", one of the first guesses anyone would try."); if (words.length < 4) severe = true; else mild = true; }
    var run = false; RUNS.forEach(function (r) { for (var i = 0; i + 4 <= r.length; i++) if (low.indexOf(r.substr(i, 4)) >= 0) run = true; }); if (run) { why.push("It has letters or numbers in a row, like 1234 or qwer."); severe = true; }
    if (/(.)\1\1/.test(low)) { why.push("It repeats the same character."); severe = true; }
    if (/(19|20)\d\d/.test(pw)) { why.push("It has a year in it. Years are easy to guess."); mild = true; if (words.length < 3) severe = true; }
    if (!com && words.length === 1 && pw.length < 15 && /^[a-z@$]+[\d!?.]*$/i.test(pw)) { why.push("One word with numbers at the end is a very common pattern."); severe = true; }
    (known || []).forEach(function (k) { if (low.indexOf(k.toLowerCase()) >= 0) { why.push("It uses \"" + k + "\", which people who know Sam could guess."); severe = true; } });
    if (!why.length) why.push(words.length >= 4 ? "It's long, and the words don't go together." : "It's long and has no easy pattern.");
    return { v: severe ? 0 : mild ? 1 : 2, why: why };
  };
  var NAMES = ["Weak", "Okay, but could be better", "Strong"];
  var WARN = '<p class="cy-warn">⚠️ Never put a real password in a lesson, quiz, or website that isn\'t the account\'s own sign-in page. Every password here is made up.</p>';
  function meter(r) { return '<div class="cy-meter m' + r.v + '"><i style="width:' + [22, 60, 100][r.v] + '%"></i></div><p class="cy-rate">' + NAMES[r.v] + '</p><ul class="cy-why">' + r.why.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + "</ul>"; }
  CY.SAM = "Sam has a dog named Biscuit, was born in 2013, and plays for the Comets.";
  CY.KNOWN = ["Biscuit", "Comets", "Sam"];
  CY.samples = function (el, api, list) {
    var at = 0, good = 0;
    function show() { el.innerHTML = '<div class="cy-x">' + WARN + "<p>" + CY.SAM + '</p><p class="cy-count">Sample ' + (at + 1) + " of " + list.length + '</p><p class="cy-q" tabindex="-1">Is this password weak or strong?</p><div class="cy-pass">' + esc(list[at]) + '</div><div class="cy-res" style="min-height:20px"></div><div class="cy-opts"><button type="button" data-g="0">Weak or could be better</button><button type="button" data-g="2">Strong</button></div><div class="ls-row"></div></div>'; if (at) el.querySelector(".cy-q").focus({ preventScroll: true }); }
    el.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; if (b.dataset.next) { at++; api.feedback(true, "Next one."); return show(); } if (b.dataset.g == null) return;
      var r = CY.rate(list[at], CY.KNOWN), ok = (r.v === 2) === (b.dataset.g === "2"); if (ok) good++; b.classList.add(ok ? "yes" : "nope");
      el.querySelectorAll(".cy-opts button").forEach(function (x) { x.disabled = true; }); el.querySelector(".cy-res").innerHTML = meter(r); api.feedback(ok, ok ? "You're right." : "Look at the reasons above.");
      if (at + 1 < list.length) { var row = el.querySelector(".ls-row"); row.innerHTML = '<button type="button" class="btn" data-next="1">Next password</button>'; row.firstChild.focus({ preventScroll: true }); } else { api.feedback(ok, "You judged " + good + " of " + list.length + " correctly."); api.done(good / list.length * 100); }
    };
    show();
  };
  var TILES = [["lantern", "home"], ["pickle", "food"], ["comet", "sky"], ["Biscuit", "food"], ["violin", "music"], ["gravel", "land"], ["waffle", "food"], ["pocket", "home"], ["glacier", "land"], ["trumpet", "music"], ["butter", "food"], ["ladder", "home"], ["otter", "animal"], ["cactus", "land"], ["marble", "home"], ["drums", "music"], ["toast", "food"], ["feather", "animal"], ["canoe", "travel"], ["thunder", "sky"], ["button", "home"], ["Comets", "sky"], ["mitten", "home"], ["rocket", "travel"]];
  CY.TILES = TILES;
  CY.phrase = function (ws, sep) {
    var r = CY.rate(ws.join(sep), CY.KNOWN), th = {}; ws.forEach(function (w) { var t = TILES.filter(function (x) { return x[0] === w; })[0]; if (t) th[t[1]] = (th[t[1]] || 0) + 1; });
    if (ws.length < 4) { r.v = Math.min(r.v, 1); if (r.why[0].indexOf("It's long") === 0) r.why = []; r.why.push("Use at least four words."); }
    else if (Object.keys(th).some(function (k) { return th[k] >= 3; })) { r.v = Math.min(r.v, 1); r.why = r.why.filter(function (x) { return x.indexOf("It's long") < 0; }).concat("Three of these words go together. Mix in something different."); }
    return r;
  };
  CY.builder = function (el, api, accts) {
    var ws = [], sep = "-", vault = accts.map(function () { return null; }), msg = "";
    function draw(focus) {
      var next = vault.indexOf(null), r = ws.length ? CY.phrase(ws, sep) : null;
      el.innerHTML = '<div class="cy-x">' + WARN + "<p>" + CY.SAM + "</p>" + (next >= 0 ? '<p class="cy-q">Make a passphrase for Sam\'s <u>' + esc(accts[next]) + '</u>.</p><div class="cy-pass" aria-live="polite">' + (ws.length ? esc(ws.join(sep)) : "Choose words below") + "</div>" + (r ? meter(r) : "") : '<p class="cy-q">All three accounts have their own passphrase.</p>') +
        '<div class="cy-tiles" role="group" aria-label="Words">' + TILES.map(function (t) { return '<button type="button" data-w="' + t[0] + '" aria-pressed="' + (ws.indexOf(t[0]) >= 0) + '"' + (next < 0 ? " disabled" : "") + ">" + t[0] + "</button>"; }).join("") + '</div><div class="ls-row"><button type="button" class="btn ghost" data-clear="1"' + (ws.length ? "" : " disabled") + '>Clear</button><button type="button" class="btn" data-save="1"' + (r && next >= 0 ? "" : " disabled") + '>Save in password manager</button></div><ul class="cy-vault" aria-label="Sam\'s password manager">' + accts.map(function (a, i) { return '<li class="' + (vault[i] ? "ok" : "") + '"><b>' + (vault[i] ? "🔐 " : "⬜ ") + esc(a) + "</b> " + (vault[i] ? "<code>" + esc(vault[i]) + "</code>" : "Not saved yet") + "</li>"; }).join("") + "</ul></div>";
      if (focus) { var t = el.querySelector(focus); if (t) t.focus({ preventScroll: true }); }
    }
    el.onclick = function (e) {
      var b = e.target.closest("button"), d; if (!b) return; d = b.dataset;
      if (d.w) { var i = ws.indexOf(d.w); if (i >= 0) ws.splice(i, 1); else if (ws.length < 6) ws.push(d.w); else return api.feedback(false, "Six words is plenty."); return draw('[data-w="' + d.w + '"]'); }
      if (d.clear) { ws = []; return draw("[data-w]"); }
      if (d.save) {
        var r = CY.phrase(ws, sep), me = ws.slice().sort().join(), used = vault.some(function (v) { return v && v.split(sep).sort().join() === me; });
        if (used) return api.feedback(false, "Sam already uses those words on another account. If one account gets broken into, the other would be open too. Make a new one.");
        if (r.v < 2) return api.feedback(false, "Not strong enough yet. " + esc(r.why.join(" ")));
        vault[vault.indexOf(null)] = ws.join(sep); ws = []; api.feedback(true, "Saved. The password manager remembers it, so Sam doesn't have to."); draw("[data-w]");
        if (vault.indexOf(null) < 0) { api.feedback(true, "Three accounts, three different passphrases. For your own accounts, make up new ones. Don't copy these."); api.done(100); }
      }
    };
    draw();
  };

  /* ---------- signing in with a second step ---------- */
  CY.mfa = function (el, api, list) {
    var at = 0, typed = "", good = 0, missed = false;
    function show() {
      var r = list[at]; missed = false; typed = "";
      el.innerHTML = '<div class="cy-x"><p class="cy-count">' + (at + 1) + " of " + list.length + '</p><div class="cy-phonewrap"><div class="cy-phone" aria-label="Pretend phone"><div>' + r.phone + '</div></div><div><p class="cy-q" tabindex="-1">' + esc(r.q) + "</p>" + (r.code ? '<div class="cy-code"><output aria-label="Code entered" aria-live="polite"></output><button type="button" class="btn ghost" data-back="1">Erase</button></div><div class="cy-pad" role="group" aria-label="Number pad">' + "1234567890".split("").map(function (n) { return '<button type="button" data-n="' + n + '">' + n + "</button>"; }).join("") + '</div><button type="button" class="btn" data-go="1">Sign in</button>' : '<div class="cy-opts" style="grid-template-columns:1fr">' + CY.turn(r.o, r.q).map(function (j) { return '<button type="button" data-i="' + j + '">' + esc(r.o[j]) + "</button>"; }).join("") + "</div>") + '<div class="ls-row"></div></div></div></div>';
      if (at) el.querySelector(".cy-q").focus({ preventScroll: true });
    }
    function right() { var r = list[at]; if (!missed) good++; el.querySelectorAll(".cy-opts button, .cy-pad button, [data-go], [data-back]").forEach(function (x) { x.disabled = true; }); api.feedback(true, esc(r.why)); if (at + 1 < list.length) { var row = el.querySelector(".ls-row"); row.innerHTML = '<button type="button" class="btn" data-next="1">Next</button>'; row.firstChild.focus({ preventScroll: true }); } else api.done(good / list.length * 100); }
    el.onclick = function (e) {
      var b = e.target.closest("button"), d, r = list[at]; if (!b) return; d = b.dataset;
      if (d.next) { at++; api.feedback(true, "Next one."); return show(); }
      if (d.n || d.back) { typed = d.back ? typed.slice(0, -1) : (typed + d.n).slice(0, 6); el.querySelector("output").textContent = typed; return; }
      if (d.go) { if (typed === r.code) return right(); missed = true; return api.feedback(false, "That code doesn't match the phone. Check each number."); }
      if (d.i != null) { if (d.i === "0") { b.classList.add("yes"); return right(); } missed = true; b.classList.add("nope"); b.disabled = true; api.feedback(false, "That could let someone in. Try another choice."); }
    };
    show();
  };

  /* ---------- settings: choose, then check ---------- */
  CY.settings = function (el, api, o) {
    var tries = 0;
    el.innerHTML = '<div class="cy-x"><form class="cy-set" onsubmit="return false"><h3>' + esc(o.title) + "</h3>" + o.rows.map(function (r, i) { return '<div class="cy-rowx"><label for="cy-s' + i + '">' + esc(r.l) + (r.h ? "<small>" + esc(r.h) + "</small>" : "") + '</label><select id="cy-s' + i + '">' + r.o.map(function (x, j) { return '<option value="' + j + '"' + (j === r.start ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select></div>"; }).join("") + '</form><div class="ls-row"><button type="button" class="btn" data-check="1">Check my choices</button></div></div>';
    el.onclick = function (e) {
      if (!e.target.closest("[data-check]")) return; tries++; var bad = 0;
      el.querySelectorAll(".cy-rowx").forEach(function (row, i) { var r = o.rows[i], ok = r.good.indexOf(+row.querySelector("select").value) >= 0, p = row.querySelector("p"); if (!ok) bad++; row.className = "cy-rowx " + (ok ? "good" : "bad"); if (!p) { p = document.createElement("p"); row.appendChild(p); } p.textContent = (ok ? "✓ " : "Look again: ") + (ok ? r.why : r.tip || r.why); });
      if (bad) return api.feedback(false, bad + (bad === 1 ? " choice needs" : " choices need") + " another look."); api.feedback(true, esc(o.end || "Everything is set up safely.")); api.done(Math.max(60, 110 - tries * 10));
    };
    el.onchange = function (e) { var row = e.target.closest(".cy-rowx"), p = row && row.querySelector("p"); if (p) { p.remove(); row.className = "cy-rowx"; } };
  };

  /* ---------- put steps in order ---------- */
  CY.order = function (el, api, o) {
    var n = 0, miss = 0, seq = o.steps.map(function (s, i) { return i; }).sort(function (a, b) { return mix(o.steps[a][0]) - mix(o.steps[b][0]); });
    if (seq.every(function (x, i) { return x === i; })) seq.reverse();
    el.innerHTML = '<div class="cy-x"><div class="cy-card">' + esc(o.story) + '</div><p class="cy-q">Click the steps in the best order.</p><div class="cy-steps">' + seq.map(function (i) { return '<button type="button" data-i="' + i + '">' + esc(o.steps[i][0]) + "</button>"; }).join("") + "</div></div>";
    el.onclick = function (e) { var b = e.target.closest("button"); if (!b || b.dataset.i == null) return; var i = +b.dataset.i; if (i !== n) { miss++; return api.feedback(false, "Something else should come before that."); } n++; b.textContent = n + ". " + o.steps[i][0]; b.classList.add("yes"); b.disabled = true; api.feedback(true, esc(o.steps[i][1])); if (n === o.steps.length) api.done(Math.max(40, 100 - miss * 10)); };
  };

  /* ---------- incident report ---------- */
  CY.report = function (el, api, o) {
    CY.settings(el, api, { title: o.title || "Incident report", rows: o.fields.map(function (f) { var t = CY.turn(f.o, f.l); return { l: f.l, h: f.h, o: ["Choose one…"].concat(t.map(function (j) { return f.o[j]; })), start: 0, good: [1 + t.indexOf(0)], why: f.why, tip: f.tip }; }), end: o.end });
    var ev = document.createElement("div"); ev.className = "cy-ev"; ev.innerHTML = o.evidence.map(function (x) { return "<div><b>" + esc(x[0]) + "</b>" + esc(x[1]) + "</div>"; }).join(""); el.firstChild.insertBefore(ev, el.firstChild.firstChild);
  };

  CY.mount = function (el, api, a, key, ctx) {
    el.onclick = el.onchange = null;
    if (a.desk) CY.desk(el, api, a, key, ctx);
    else if (a.bins) CY.rounds(el, api, a.cards.map(function (c) { return { q: a.ask, card: c[0], o: a.bins, a: c[1], why: c[2], fixed: true }; }));
    else if (a.rounds) CY.rounds(el, api, a.rounds.map(function (r) { return { q: r[0], o: r[1], why: r[2], card: r[3] }; }));
    else if (a.samples) CY.samples(el, api, a.samples);
    else if (a.builder) CY.builder(el, api, a.builder);
    else if (a.mfa) CY.mfa(el, api, a.mfa);
    else if (a.settings) CY.settings(el, api, a.settings);
    else if (a.order) CY.order(el, api, a.order);
    else if (a.report) CY.report(el, api, a.report);
  };

  CY.start = function (id) {
    var all = CY.lessons, L = all.filter(function (x) { return x.id === id; })[0] || all[0], i = all.indexOf(L);
    document.title = L.title + " | Cybersecurity Academy | Mr. Watford"; document.body.setAttribute("data-academy-lesson", L.id); if (window.Academy) Academy.visit(L.id);
    function link(x) { return x ? { url: "lesson.html?l=" + x.id, title: x.title } : null; }
    window.AcademyLesson.start({ id: L.id, dept: "Cybersecurity Academy", title: "Investigation " + L.n + ": " + L.title, level: L.level, minutes: L.minutes, xp: L.xp, objectives: L.objectives, vocab: L.vocab, intro: L.intro, check: L.check.map(function (q) { var t = CY.turn(q[1], q[0]); return { q: q[0], choices: t.map(function (j) { return q[1][j]; }), answer: t.indexOf(0), why: q[2] }; }), back: { url: "index.html", title: "Cybersecurity Academy" }, prev: link(all[i - 1]), next: link(all[i + 1]), progressUrl: "../progress.html",
      practice: L.work.map(function (w, k) { return { kind: k ? "challenge" : "guided", title: w.title, intro: w.intro, mount: function (el, api, ctx) { CY.mount(el, api, w, L.id + "-" + k, ctx); } }; }) });
  };
  CY.file = function (el, id) {
    var c = CY.files.filter(function (x) { return x.id === id; })[0] || CY.files[0], key = "cyber-x-" + c.id;
    document.title = c.title + " | Cybersecurity Academy | Mr. Watford";
    el.innerHTML = '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🗂️</span> Cybersecurity Academy • Extra case file</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">← Cybersecurity Academy</a></p><h1>' + esc(c.title) + '</h1><p class="ls-task">' + esc(c.story) + '</p><p class="ls-meta"><span class="ls-chip">Optional</span><span class="ls-chip">⭐ 25 XP</span><span class="ls-chip ls-status"></span></p><div class="act"></div><div class="ls-feedback" role="status" aria-live="polite"></div><div class="ls-row"><button type="button" class="btn ghost" id="cy-again">↺ Start this case file over</button></div></div></div>';
    var fb = el.querySelector(".ls-feedback"), st = el.querySelector(".ls-status"), act = el.querySelector(".act");
    function paint() { var d = window.Academy && Academy.hasBonus(key); st.textContent = d ? "✓ Finished" : "Not finished yet"; st.classList.toggle("done", !!d); }
    function run(again) { fb.className = "ls-feedback"; fb.innerHTML = ""; CY.mount(act, { feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + t; }, done: function () { if (window.Academy) { var x = Academy.bonus(key, 25); if (x) fb.innerHTML += " <b>+25 XP</b>"; } paint(); } }, { desk: c.desk }, key, { restart: again }); }
    paint(); run(false); el.querySelector("#cy-again").onclick = function () { run(true); };
  };
})();
