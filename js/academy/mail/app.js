/* Watford Mail — a pretend email program. Nothing is ever sent: "sending" only moves a message to the
   Sent folder saved in this browser. Only addresses ending in .example are accepted.
   WM.app(el, api, A, key, ctx) runs one mailbox.  A = { me, sig, mail, people, fs, goals, after, free }
   Attachments come from the Watford OS pretend file system (js/academy/watford-os/fs.js).
   Goals (all given conditions must be true):
     { t, open|star|label|in + id }  { t, find: id }  { t, look: "sent" }  { t, file: "name" }  { t, sig: 1 }  { t, peek: 1 }  { t, keep: [ids] }
     { t, send: { re | draft, to, cc, bcc, files, subj, greet, close, name, min, say: [[/re/, "label"]], self: [..], tip } }
   { re: id, stop: "why" } in A.stops = a message that should not be answered. */
(function () {
  "use strict";
  var WM = window.WM = window.WM || {};
  var FOLD = [["inbox", "📥", "Inbox"], ["star", "⭐", "Starred"], ["sent", "📤", "Sent"], ["drafts", "📝", "Drafts"], ["spam", "🚫", "Spam"], ["trash", "🗑️", "Trash"]];
  var LABELS = WM.LABELS = [["School", "#1a62c4"], ["Family", "#8a3fa0"], ["Work", "#8a5a00"], ["Fun", "#1b7a43"]];
  var SHORT = /\b(ur|plz|pls|thx|idk|lol|lmk|omg|btw|brb|wanna|gonna|gotta|cuz|tmrw|2day|b4|yo|sup)\b|\b[ur]\b(?![.&])/i;
  var GREET = /^(dear|hello|hi|good (morning|afternoon|evening|day)|greetings)\b/i;
  var CLOSE = /^(thank you|thanks|many thanks|sincerely|respectfully|regards|best|best regards|kind regards|warmly|gratefully|yours truly|with thanks)\b/i;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  function low(a) { return (a || []).map(function (x) { return x.toLowerCase(); }).sort(); }
  function same(a, b) { return low(a).join() === low(b).join(); }

  /* keep only simple formatting tags, with no attributes */
  WM.clean = function (html) {
    var doc = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html"), ok = { B: "b", STRONG: "b", I: "i", EM: "i", U: "u", UL: "ul", OL: "ol", LI: "li", BR: "br", DIV: "div", P: "div" };
    function walk(n) {
      var out = ""; n.childNodes.forEach(function (c) {
        if (c.nodeType === 3) out += esc(c.nodeValue);
        else if (c.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(c.tagName)) { var t = ok[c.tagName]; out += t === "br" ? "<br>" : t ? "<" + t + ">" + walk(c) + "</" + t + ">" : walk(c); }
      }); return out;
    }
    return walk(doc.body);
  };
  WM.text = function (html) {
    return html.replace(/<br>/g, "\n").replace(/<(div|li|ul|ol)>/g, "\n").replace(/<\/(div|li|ul|ol)>/g, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;|\u00a0/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
  };
  function lines(html) { return WM.text(html).split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }

  /* what the computer can honestly check. late = only told after pressing Send */
  WM.checks = function (k, d, S) {
    var L = lines(d.body), txt = L.join(" "), words = txt ? txt.split(/\s+/).length : 0, out = [], all = d.to.concat(d.cc), mixed = d.to.concat(d.cc, d.bcc), want = (k.to || []).concat(k.cc || [], k.bcc || []), who;
    function add(t, ok, tip, late) { out.push({ t: t, ok: !!ok, tip: tip, late: late }); }
    if (k.re && !k.cc && !k.bcc) who = same(all, k.to) && !d.bcc.length;
    else who = same(d.to, k.to) && same(d.cc, k.cc) && same(d.bcc, k.bcc);
    add("The right people get it", who, !mixed.length ? "Add someone to the To box." : same(mixed, want) ? "You have the right people, but someone is in the wrong box (To, Cc, or Bcc)." : k.tip || (mixed.length > want.length ? "Someone on the list doesn't need this message." : "Read the job again. Someone is missing or doesn't belong."), true);
    if (k.subj !== 0 && !k.re) { var s = d.subj.trim(); add("A clear subject line", s.split(/\s+/).length >= 2 && s.length >= 8 && !(s === s.toUpperCase() && /[A-Z]{4}/.test(s)) && !/^(hey|hi|hello|help|question|important|read this)\b[\s!?.]*(me|please|there)?[\s!?.]*$/i.test(s) && !SHORT.test(s), "Use a few words that tell what the message is about. Don't use all capitals."); }
    if (k.greet !== 0) add("Starts with a greeting", GREET.test(L[0] || ""), "Start with Dear, Hello, or Good morning, and the person's name.");
    if (k.min) add("At least " + k.min + " words", words >= k.min, "You have " + words + " words. Add a little more detail.");
    (k.say || []).forEach(function (x) { add(x[1], x[0].test(txt), "Your message should do this: " + x[1].toLowerCase() + "."); });
    if (k.files) add(k.files.length > 1 ? "The right files are attached" : "The right file is attached", same(d.files.map(function (f) { return f.name; }), k.files), !d.files.length ? "Click Attach and find the file." : k.fileTip || "Look again at which file the job asks for.", true);
    if (k.close !== 0) add("Ends with a closing", L.slice(-3).some(function (x, i, a) { return (L.length > a.length || i > 0) && CLOSE.test(x); }), "Put a closing such as Thank you or Sincerely on its own line at the end.");
    if (k.close !== 0) add("Signed with a name", (d.sig && S.sig) || L.slice(-3).join(" ").indexOf(S.me[0].split(" ")[0]) >= 0, "Turn on the signature, or type " + S.me[0] + " at the end.");
    add("No texting shortcuts", words > 0 && !SHORT.test(txt), words ? "Spell out \"" + ((SHORT.exec(txt) || [""])[0]) + "\"." : "Write your message first.");
    if (/password\s*(is|:|=)/i.test(txt)) add("No private information", false, "Never put a password in an email.");
    return out;
  };

  WM.app = function (el, api, A, key, ctx) {
    var K = "wm-" + key, S = ctx && ctx.restart ? null : load(K), D = null, note = "", fs = null, people = A.people || [], say = "";
    if (ctx && ctx.restart) store(K, null);
    if (!S || S.v !== 1) S = { v: 1, me: A.me, sig: A.sig || "", n: 1, folder: "inbox", at: null, q: "", mail: JSON.parse(JSON.stringify(A.mail)), sentOk: {}, seen: {}, found: {}, files: {}, peek: false, holds: 0, fin: false };
    var names = {}; people.forEach(function (p) { names[p[1]] = p; }); names[S.me[1]] = [S.me[0], S.me[1], "You"];
    S.mail.forEach(function (m) { if (!names[m.from[1]]) names[m.from[1]] = m.from; });
    function save() { store(K, S); }
    function get(id) { return S.mail.filter(function (m) { return m.id === id; })[0]; }
    function nm(a) { return a === S.me[1] ? "Me" : names[a] ? names[a][0] : a; }
    function full(a) { return names[a] ? names[a][0] + " <" + a + ">" : a; }
    function body(m) { return m.html != null ? m.html : (m.body || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
    function plain(m) { return m.html != null ? WM.text(m.html) : (m.body || []).join(" "); }
    function hits() {
      var q = S.q.trim().toLowerCase();
      if (q) return S.mail.filter(function (m) { return m.folder !== "trash" && m.folder !== "spam" && (m.subj + " " + m.from.join(" ") + " " + m.to.concat(m.cc || []).map(full).join(" ") + " " + plain(m) + " " + (m.files || []).map(function (f) { return f.name; }).join(" ")).toLowerCase().indexOf(q) >= 0; });
      if (S.folder === "star") return S.mail.filter(function (m) { return m.star && m.folder !== "trash" && m.folder !== "spam"; });
      if (S.folder.indexOf("l:") === 0) return S.mail.filter(function (m) { return m.label === S.folder.slice(2) && m.folder !== "trash" && m.folder !== "spam"; });
      return S.mail.filter(function (m) { return m.folder === S.folder; });
    }

    /* ----- goals ----- */
    function met(g, i) {
      var m = g.id && get(g.id);
      if (g.send) return !!S.sentOk[i];
      if (g.look) return !!S.seen[g.look]; if (g.find) return !!S.found[g.find]; if (g.file) return !!S.files[g.file]; if (g.peek) return S.peek;
      if (g.sig) return S.sig.indexOf(S.me[0]) >= 0 && S.sig.split("\n").filter(function (x) { return x.trim(); }).length >= 2;
      if (g.keep) return g.keep.every(function (id) { var x = get(id); return x && x.folder !== "spam" && x.folder !== "trash"; });
      if (!m) return false;
      return (!g.open || m.opened) && (!g.star || m.star) && (!g.label || m.label === g.label) && (!g.in || m.folder === g.in);
    }
    function goals() {
      if (!A.goals) return;
      var left = 0, box = el.querySelector(".wm-goals ul");
      box.innerHTML = A.goals.map(function (g, i) { var ok = met(g, i); if (!ok) left++; return '<li class="' + (ok ? "ok" : "") + '"><span aria-hidden="true">' + (ok ? "✅" : "⬜") + '</span><span class="wm-sr">' + (ok ? "Done: " : "To do: ") + "</span>" + g.t + "</li>"; }).join("");
      if (!left && !S.fin) {
        S.fin = true; S.score = Math.max(60, 100 - S.holds * 8);
        if (A.after) { S.mail.unshift(JSON.parse(JSON.stringify(A.after))); names[A.after.from[1]] = names[A.after.from[1]] || A.after.from; }
        save(); api.feedback(true, (A.end || "Every job is done.") + (A.after ? " You have a new message in your Inbox!" : "")); api.done(S.score);
      }
    }

    /* ----- drawing ----- */
    el.innerHTML = '<div class="wm-wrap">' + (A.goals ? '<div class="wm-goals"><h3>Your jobs</h3><ul aria-live="polite"></ul></div>' : "") +
      '<div class="wm"><div class="wm-top"><b class="wm-logo"><svg viewBox="0 0 34 26" width="34" height="26" aria-hidden="true"><rect x="1" y="1" width="32" height="24" rx="5" fill="#fff"/><path d="M4 6l13 9 13-9" fill="none" stroke="#3949ab" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>Watford Mail</b>' +
      '<form class="wm-search" role="search"><input type="search" aria-label="Search mail" placeholder="Search mail" autocomplete="off"></form><button type="button" class="wm-t" data-sig="1">✒️ Signature</button><span class="wm-me" title="' + esc(S.me[1]) + '">' + esc(S.me[0]) + '</span></div>' +
      '<div class="wm-body"><nav class="wm-side" aria-label="Mail folders"></nav><section class="wm-list" aria-label="Messages"></section><section class="wm-read" aria-label="Message" tabindex="-1"></section><section class="wm-comp" aria-label="Write a message" hidden></section></div><div class="wm-foot">Practice only. Nothing you write here is really sent.</div><div class="wm-dlg" hidden></div></div></div>';
    var $ = function (s) { return el.querySelector(s); }, side = $(".wm-side"), list = $(".wm-list"), read = $(".wm-read"), comp = $(".wm-comp"), dlg = $(".wm-dlg"), app = $(".wm"), sbox = $(".wm-search input");
    sbox.value = S.q;

    function count(f) { return S.mail.filter(function (m) { return m.folder === f && (f === "drafts" || !m.read); }).length; }
    function drawSide() {
      side.innerHTML = '<button type="button" class="wm-new" data-new="1">✏️ Compose</button>' + FOLD.map(function (f) { var c = f[0] === "inbox" || f[0] === "drafts" || f[0] === "spam" ? count(f[0]) : 0; return '<button type="button" data-f="' + f[0] + '"' + (S.folder === f[0] && !S.q ? ' aria-current="true"' : "") + '><span aria-hidden="true">' + f[1] + "</span> " + f[2] + (c ? ' <i aria-label="' + c + (f[0] === "drafts" ? " drafts" : " unread") + '">' + c + "</i>" : "") + "</button>"; }).join("") +
        "<h4>Labels</h4>" + LABELS.map(function (l) { return '<button type="button" data-f="l:' + l[0] + '"' + (S.folder === "l:" + l[0] && !S.q ? ' aria-current="true"' : "") + '><span class="dot" style="background:' + l[1] + '"></span> ' + l[0] + "</button>"; }).join("");
    }
    function tag(m) { var l = LABELS.filter(function (x) { return x[0] === m.label; })[0]; return l ? '<em class="wm-tag" style="background:' + l[1] + '">' + l[0] + "</em>" : ""; }
    function title() { if (S.q.trim()) return "Search results"; if (S.folder.indexOf("l:") === 0) return "Label: " + S.folder.slice(2); return FOLD.filter(function (f) { return f[0] === S.folder; })[0][2]; }
    function drawList() {
      var h = hits(), out = S.folder === "sent" || S.folder === "drafts";
      list.innerHTML = '<div class="wm-lh"><h3>' + esc(title()) + "</h3>" + (S.q.trim() ? '<button type="button" class="wm-t" data-clear="1">Clear search</button>' : A.free && S.folder === "trash" && h.length ? '<button type="button" class="wm-t" data-empty="1">Empty Trash</button>' : "<span>" + h.length + "</span>") + "</div>" + (h.length ? "<ul>" + h.map(function (m) {
        var mine = m.folder === "sent" || m.folder === "drafts" || out;
        return '<li class="' + (m.read || mine ? "" : "new") + (S.at === m.id ? " on" : "") + '"><button type="button" class="wm-star" data-star="' + m.id + '" aria-pressed="' + !!m.star + '" aria-label="Star: ' + esc(m.subj || "no subject") + '">' + (m.star ? "★" : "☆") + '</button><button type="button" class="wm-row" data-m="' + m.id + '"><span class="a"><b>' + esc(mine ? (m.folder === "drafts" ? "Draft" : "To: " + (m.to.concat(m.cc || [], m.bcc || []).map(nm).join(", "))) : nm(m.from[1]) === "Me" ? "Me" : m.from[0]) + "</b><time>" + esc(m.when) + '</time></span><span class="s">' + (m.read || mine ? "" : '<span class="wm-sr">Unread. </span>') + esc(m.subj || "(no subject)") + ((m.files || []).length ? ' <span aria-label="has an attachment">📎</span>' : "") + '</span><span class="p">' + tag(m) + esc(plain(m).slice(0, 70)) + "</span></button></li>";
      }).join("") + "</ul>" : '<p class="wm-none">' + (S.q.trim() ? "No messages match that search." : "Nothing here.") + "</p>");
    }
    function chips(m) { return (m.files || []).length ? '<div class="wm-files">' + m.files.map(function (f) { return '<button type="button" data-file="' + esc(f.name) + '">📎 ' + esc(f.name) + "</button>"; }).join("") + "</div>" : ""; }
    function drawRead() {
      var m = S.at && get(S.at); app.classList.toggle("reading", !!m);
      if (!m) { read.innerHTML = '<div class="wm-empty"><svg viewBox="0 0 120 90" width="120" aria-hidden="true"><rect x="8" y="10" width="104" height="70" rx="8" fill="#dfe4f7"/><path d="M12 18l48 34 48-34" fill="none" stroke="#7c88c9" stroke-width="5" stroke-linejoin="round"/></svg><p>Choose a message to read it.</p></div>'; return; }
      var mine = m.folder === "sent" || m.from[1] === S.me[1], T = '<button type="button" class="wm-t" data-';
      read.innerHTML = '<div class="wm-acts"><button type="button" class="wm-t back" data-back="1">← Back</button>' + (mine ? "" : T + 'reply="1">↩ Reply</button>' + T + 'all="1">↩↩ Reply all</button>') + T + 'fwd="1">↪ Forward</button>' +
        (m.folder === "trash" || m.folder === "spam" ? T + 'to="' + (mine ? "sent" : "inbox") + '">📥 ' + (m.folder === "spam" ? "Not spam" : "Put back") + "</button>" : (mine ? "" : T + 'to="spam">🚫 Spam</button>') + T + 'to="trash">🗑️ Delete</button>') + (m.folder === "spam" ? T + 'to="trash">🗑️ Delete</button>' : "") + (mine ? "" : T + 'unread="1">✉️ Mark unread</button>') +
        '<label class="wm-lab">Label <select data-label="1"><option value="">None</option>' + LABELS.map(function (l) { return "<option" + (m.label === l[0] ? " selected" : "") + ">" + l[0] + "</option>"; }).join("") + "</select></label></div>" +
        "<h3>" + esc(m.subj || "(no subject)") + " " + tag(m) + '</h3><div class="wm-hd"><span class="av" aria-hidden="true">' + esc(m.from[0].charAt(0)) + "</span><div><b>" + esc(m.from[0]) + "</b> <span>&lt;" + esc(m.from[1]) + "&gt;</span><br><span>To: " + esc(m.to.map(nm).join(", ")) + "</span>" + ((m.cc || []).length ? "<br><span>Cc: " + esc(m.cc.map(nm).join(", ")) + "</span>" : "") + ((m.bcc || []).length && mine ? "<br><span>Bcc: " + esc(m.bcc.map(nm).join(", ")) + " (hidden from everyone else)</span>" : "") + "</div><time>" + esc(m.when) + "</time></div>" +
        '<div class="wm-msg">' + body(m) + (m.sigText ? '<div class="wm-sig">' + esc(m.sigText).replace(/\n/g, "<br>") + "</div>" : "") + "</div>" + chips(m) + quote(m.quote) +
        (m.folder === "sent" && m.to.length ? '<div class="wm-peek"><button type="button" class="wm-t" data-peek="1">👁 See what each person gets</button></div>' : "");
    }
    function quote(q) { return q ? '<blockquote class="wm-q"><p>On ' + esc(q.when) + ", " + esc(q.who) + " wrote:</p>" + q.html + "</blockquote>" : ""; }
    function draw(focus) { drawSide(); drawList(); drawRead(); goals(); save(); if (focus) { var t = el.querySelector(focus); if (t) t.focus({ preventScroll: true }); } }

    /* ----- composer ----- */
    function startDraft(o) {
      if (D) closeDraft();
      D = { id: null, to: [], cc: [], bcc: [], subj: "", body: "", files: [], sig: !!S.sig, quote: null, re: null, draft: null, self: {} };
      Object.keys(o || {}).forEach(function (k) { D[k] = o[k]; }); say = ""; openComp();
    }
    function task() {
      if (!A.goals) return null; var best = null;
      A.goals.forEach(function (g, i) {
        if (!g.send || S.sentOk[i]) return; var k = g.send;
        if (k.draft ? D.draft === k.draft : k.re ? D.re === k.re && (k.fwd ? D.fwd : !D.fwd) : !D.re && !D.draft) {
          var sc = (k.to || []).concat(k.cc || [], k.bcc || []).filter(function (a) { return D.to.concat(D.cc, D.bcc).indexOf(a) >= 0; }).length;
          if (!best || sc > best.sc) best = { k: k, i: i, sc: sc };
        }
      }); return best;
    }
    function row(f, l) { return '<div class="wm-r" data-row="' + f + '"><label for="wm-' + f + '">' + l + '</label><div class="wm-chips"><span></span><input id="wm-' + f + '" data-in="' + f + '" autocomplete="off" spellcheck="false" aria-label="' + l + ' (type a name)"></div></div>'; }
    function openComp() {
      app.classList.add("writing"); comp.hidden = false;
      comp.innerHTML = '<div class="wm-cm"><div class="wm-ch"><h3>' + (D.re ? (D.fwd ? "Forward" : D.all ? "Reply all" : "Reply") : "New message") + '</h3><button type="button" class="wm-t" data-close="1">Save draft and close</button></div>' + row("to", "To") + row("cc", "Cc") + row("bcc", "Bcc") +
        '<div class="wm-sug" hidden></div><div class="wm-r"><label for="wm-subj">Subject</label><input id="wm-subj" class="wm-si" autocomplete="off" maxlength="120"></div>' +
        '<div class="wm-tb" role="toolbar" aria-label="Text style"><button type="button" data-x="bold" aria-label="Bold"><b>B</b></button><button type="button" data-x="italic" aria-label="Italic"><i>I</i></button><button type="button" data-x="underline" aria-label="Underline"><u>U</u></button><button type="button" data-x="insertUnorderedList" aria-label="Bulleted list">• List</button><span></span><button type="button" data-people="1">👥 Contacts</button><button type="button" data-attach="1">📎 Attach</button></div>' +
        '<div class="wm-ed" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Message" data-ph="Write your message here"></div><div class="wm-sigrow"></div><div class="wm-files wm-cf"></div>' + quote(D.quote) +
        '<div class="wm-say" role="status" aria-live="polite" hidden></div><div class="wm-go"><button type="button" class="wm-send" data-send="1">Send</button><button type="button" class="wm-t" data-toss="1">🗑️ Discard</button></div></div>' + (A.goals ? '<aside class="wm-coach" aria-label="Mail Coach"></aside>' : "");
      comp.querySelector("#wm-subj").value = D.subj; comp.querySelector(".wm-ed").innerHTML = D.body; paint();
      comp.querySelector(D.to.length ? ".wm-ed" : "#wm-to").focus({ preventScroll: true });
      if (comp.getBoundingClientRect().top < 0 || window.innerWidth <= 760) app.scrollIntoView({ block: "start", behavior: "instant" });
    }
    function paint() {
      ["to", "cc", "bcc"].forEach(function (f) { comp.querySelector('[data-row="' + f + '"] .wm-chips span').innerHTML = D[f].map(function (a, i) { return '<button type="button" class="wm-chip" data-rm="' + f + ":" + i + '" title="' + esc(a) + '" aria-label="Remove ' + esc(nm(a)) + '">' + esc(names[a] ? names[a][0] : a) + " ✕</button>"; }).join(""); });
      comp.querySelector(".wm-sigrow").innerHTML = S.sig ? '<label><input type="checkbox" data-usesig="1"' + (D.sig ? " checked" : "") + "> Add my signature</label>" + (D.sig ? '<div class="wm-sig">' + esc(S.sig).replace(/\n/g, "<br>") + "</div>" : "") : '<p>No signature yet. <button type="button" class="wm-t" data-sig="1">Make one</button></p>';
      comp.querySelector(".wm-cf").innerHTML = D.files.map(function (f, i) { return '<button type="button" data-unfile="' + i + '" aria-label="Remove ' + esc(f.name) + '">📎 ' + esc(f.name) + " ✕</button>"; }).join("");
      coach();
    }
    function coach() {
      var c = comp.querySelector(".wm-coach"); if (!c) return; var t = task();
      if (!t) { c.innerHTML = "<h4>Mail Coach</h4><p>This message isn't one of your jobs. Check the list above.</p>"; return; }
      var ch = WM.checks(t.k, D, S);
      c.innerHTML = "<h4>Mail Coach</h4><p>The computer checks these:</p><ul>" + ch.map(function (x) { var hide = x.late && !(D.tried && x.ok) && !(D.tried && !x.ok); return '<li class="' + (hide ? "" : x.ok ? "ok" : D.tried ? "no" : "") + '">' + (hide ? "◻️ " : x.ok ? "✅ " : D.tried ? "🔸 " : "◻️ ") + esc(x.t) + "</li>"; }).join("") + "</ul>" + (t.k.self ? "<p>You check these:</p>" + t.k.self.map(function (x, i) { return '<label><input type="checkbox" data-self="' + i + '"' + (D.self[i] ? " checked" : "") + "> " + esc(x) + "</label>"; }).join("") : "");
    }
    function grab() { D.subj = comp.querySelector("#wm-subj").value; D.body = WM.clean(comp.querySelector(".wm-ed").innerHTML); }
    function keep() {
      if (!D) return; grab();
      if (!D.id && !(D.subj.trim() || WM.text(D.body) || D.to.length || D.cc.length || D.bcc.length || D.files.length)) return;
      var m = D.id && get(D.id); if (!m) { m = { id: "d" + S.n++, folder: "drafts", from: S.me, when: "Now" }; D.id = m.id; S.mail.unshift(m); }
      m.to = D.to; m.cc = D.cc; m.bcc = D.bcc; m.subj = D.subj; m.html = D.body; m.files = D.files; m.quote = D.quote; m.read = true; m.d = { re: D.re, fwd: D.fwd, all: D.all, sig: D.sig, draft: D.draft, self: D.self }; save();
    }
    function shut() { D = null; comp.hidden = true; comp.innerHTML = ""; app.classList.remove("writing"); }
    function closeDraft() { keep(); var kept = D.id; shut(); draw(); if (kept) api.feedback(true, "Saved in your Drafts folder."); }
    function tell(t) { say = t; var b = comp.querySelector(".wm-say"); b.hidden = !t; b.innerHTML = t; if (t) b.scrollIntoView({ block: "nearest", behavior: "instant" }); }
    function addTo(f, a) {
      a = a.trim().replace(/[,;]$/, ""); if (!a) return true;
      var hit = people.filter(function (p) { return p[0].toLowerCase() === a.toLowerCase() || p[1].toLowerCase() === a.toLowerCase(); })[0]; if (hit) a = hit[1];
      if (!/^[^@\s<>]+@[^@\s<>]+\.example$/i.test(a)) { tell(a.indexOf("@") >= 0 ? "Use only pretend addresses here. They end in <b>.example</b>." : "There's no contact named \"" + esc(a) + "\". Click <b>Contacts</b> to see everyone."); return false; }
      if (D.to.concat(D.cc, D.bcc).indexOf(a) >= 0) { tell(esc(nm(a)) + " is already on this message."); return false; }
      D[f].push(a); tell(""); keep(); paint(); return true;
    }
    function suggest(inp) {
      var b = comp.querySelector(".wm-sug"), q = inp.value.trim().toLowerCase(), h = q ? people.filter(function (p) { return (p[0] + " " + p[1]).toLowerCase().indexOf(q) >= 0 && D.to.concat(D.cc, D.bcc).indexOf(p[1]) < 0; }).slice(0, 5) : [];
      b.hidden = !h.length; b.innerHTML = h.map(function (p) { return '<button type="button" data-pick="' + inp.dataset.in + ":" + esc(p[1]) + '"><b>' + esc(p[0]) + "</b> " + esc(p[1]) + "</button>"; }).join("");
      inp.closest(".wm-r").after(b);
    }
    function send() {
      grab(); var ins = comp.querySelectorAll("[data-in]");
      for (var i = 0; i < ins.length; i++) if (ins[i].value.trim()) { if (!addTo(ins[i].dataset.in, ins[i].value)) return; ins[i].value = ""; }
      if (!D.to.length && !D.cc.length && !D.bcc.length) return tell("Add at least one person first.");
      var stop = (A.stops || []).filter(function (s) { return D.re === s.re && !D.fwd; })[0];
      if (stop) { S.holds++; save(); return tell("🛑 <b>Wait!</b> " + esc(stop.stop) + " Click Discard."); }
      var t = task();
      if (t) {
        D.tried = true; var bad = WM.checks(t.k, D, S).filter(function (x) { return !x.ok; }), un = (t.k.self || []).filter(function (x, i) { return !D.self[i]; }).length; coach();
        if (bad.length) { S.holds++; save(); return tell("<b>Not sent yet.</b> Fix " + (bad.length === 1 ? "this" : "these") + " first:<ul>" + bad.map(function (x) { return "<li>" + esc(x.tip) + "</li>"; }).join("") + "</ul>"); }
        if (un) return tell("<b>Almost ready.</b> Read your message again, then check the boxes under \"You check these.\"");
        S.sentOk[t.i] = true;
      } else if (!A.goals) {
        if (!D.subj.trim() && !D.ask) { D.ask = 1; return tell("Your message has no subject. Add one, or press Send again."); }
        if (/\battach(ed|ment)?\b/i.test(WM.text(D.body)) && !D.files.length && D.ask !== 2) { D.ask = 2; return tell("You wrote about an attachment, but no file is attached. Add it, or press Send again."); }
      }
      if (D.id) S.mail = S.mail.filter(function (m) { return m.id !== D.id; });
      var m = { id: "s" + S.n++, folder: "sent", from: S.me, to: D.to, cc: D.cc, bcc: D.bcc, subj: D.subj.trim(), html: D.body, files: D.files, quote: D.quote, when: "Now", read: true, sigText: D.sig ? S.sig : "" };
      S.mail.unshift(m); var first = names[D.to[0] || D.cc[0] || D.bcc[0]], sub = m.subj; shut();
      api.feedback(true, t ? "Sent! Great work. A copy is in your Sent folder." : A.goals ? "Sent, but that wasn't one of your jobs. If a job asks you to answer someone, open their message and click Reply." : "Sent (just pretend). A copy is in your Sent folder.");
      if (A.free && first) setTimeout(function () { S.mail.unshift({ id: "a" + S.n++, folder: "inbox", from: first, to: [S.me[1]], subj: /^re:/i.test(sub) ? sub : "Re: " + (sub || "(no subject)"), when: "Now", body: ["Hello " + S.me[0].split(" ")[0] + ",", "Thank you for your message. I got it!", "(This is an automatic practice reply. No real person read your email.)", first[0]] }); save(); if (el.contains(app)) { drawSide(); drawList(); } }, 1500);
      draw('[data-f="' + S.folder + '"]');
    }

    /* ----- dialogs ----- */
    function open(html) { dlg.hidden = false; dlg.innerHTML = '<div class="wm-box" role="dialog" aria-modal="true" aria-label="Window">' + html + "</div>"; var f = dlg.querySelector("input,textarea,button"); if (f) f.focus({ preventScroll: true }); dlg.querySelector(".wm-box").scrollIntoView({ block: "nearest", behavior: "instant" }); }
    function shutDlg() { dlg.hidden = true; dlg.innerHTML = ""; if (D) comp.querySelector(".wm-ed").focus({ preventScroll: true }); }
    function dhead(t) { return '<div class="wm-ch"><h3>' + t + '</h3><button type="button" class="wm-t" data-x0="1">Close</button></div>'; }
    function contacts() { open(dhead("Contacts") + '<ul class="wm-ppl">' + people.map(function (p) { var at = ["to", "cc", "bcc"].filter(function (f) { return D[f].indexOf(p[1]) >= 0; })[0]; return "<li><div><b>" + esc(p[0]) + "</b><small>" + esc(p[2] || p[1]) + "</small></div><span>" + ["to", "cc", "bcc"].map(function (f) { return '<button type="button" data-put="' + f + ":" + esc(p[1]) + '" aria-pressed="' + (at === f) + '" aria-label="' + f + ": " + esc(p[0]) + '">' + { to: "To", cc: "Cc", bcc: "Bcc" }[f] + "</button>"; }).join("") + "</span></li>"; }).join("") + "</ul>"); }
    function files() {
      if (fs) return;
      fs = WatfordFS.create(A.fs || {}); if (A.free) { var s = null; try { s = localStorage.getItem("wos-save-sandbox"); } catch (e) { /* blocked */ } if (s) fs.restoreState(s); }
    }
    var P = null;
    function picker() {
      files(); if (!P) P = { at: fs.find("Documents").id, q: "", pick: null };
      var n = fs.get(P.at), items = P.q ? fs.search(P.q).filter(function (x) { return !fs.inTrash(x.id); }) : fs.list(P.at), pk = P.pick && fs.get(P.pick), path = fs.path(P.at).split("/");
      var ic = { folder: "📁", image: "🖼️", sheet: "📊", slides: "📽️", audio: "🎵", video: "🎬", pdf: "📕", zip: "🗜️" };
      open(dhead("Attach a file from your pretend computer") + '<div class="wm-pk"><nav aria-label="Places">' + fs.roots().map(function (r) { return '<button type="button" data-dir="' + r.id + '"' + (path[0] === r.name && !P.q ? ' aria-current="true"' : "") + ">" + esc(r.name) + "</button>"; }).join("") + '</nav><div><div class="wm-pb">' + (path.length > 1 && !P.q ? '<button type="button" class="wm-t" data-dir="' + n.parent + '">↑ Up</button>' : "") + "<span>" + (P.q ? "Search results" : esc(path.join(" › "))) + '</span><input type="search" data-pq="1" placeholder="Find a file" aria-label="Find a file" value="' + esc(P.q) + '"></div><ul>' + (items.length ? items.map(function (x) { var k = fs.typeOf(x).kind; return '<li><button type="button" data-' + (x.type === "folder" ? "dir" : "pf") + '="' + x.id + '"' + (P.pick === x.id ? ' aria-pressed="true"' : "") + ">" + (ic[k] || "📄") + " " + esc(x.name) + "</button></li>"; }).join("") : "<li>This folder is empty.</li>") + '</ul></div></div><div class="wm-pv">' + (pk ? "<b>" + esc(pk.name) + "</b><p>" + (esc(pk.text) || "(No preview)") + "</p>" : "<p>Click a file to see what's inside.</p>") + '</div><button type="button" class="wm-send" data-doattach="1"' + (pk ? "" : " disabled") + ">Attach this file</button>");
    }
    function peek(who) {
      var m = get(S.at), all = m.to.concat(m.cc || [], m.bcc || []), w = who || all[0], hid = (m.bcc || []).indexOf(w) >= 0, sh = function (a) { return a.map(function (x) { return x === w ? "me" : names[x] ? names[x][0] : x; }).join(", "); };
      S.peek = true;
      open(dhead("What each person gets") + '<div class="wm-tabs" role="group" aria-label="People">' + all.map(function (a) { return '<button type="button" data-as="' + esc(a) + '" aria-pressed="' + (a === w) + '">' + esc(names[a] ? names[a][0] : a) + "</button>"; }).join("") + '</div><div class="wm-view"><p><b>' + esc(m.subj) + "</b></p><p>From: " + esc(m.from[0]) + "</p><p>To: " + (esc(sh(m.to)) || "(nobody listed)") + "</p>" + ((m.cc || []).length ? "<p>Cc: " + esc(sh(m.cc)) + "</p>" : "") + (hid ? "<p>Bcc: me</p>" : "") + "</div><p>" + (hid ? "This person got a hidden copy. The others can't tell." : (m.bcc || []).length ? "This person can't see that " + m.bcc.length + (m.bcc.length === 1 ? " other person" : " other people") + " got a hidden (Bcc) copy." : "Everyone can see every address, because nobody was in Bcc.") + "</p>");
      goals(); save();
    }

    /* ----- events ----- */
    el.onclick = function (e) {
      var b = e.target.closest("button"), d, m; if (!b || !el.contains(b)) return; d = b.dataset; m = S.at && get(S.at);
      if (d.x0) return shutDlg();
      if (d.new) return startDraft();
      if (d.f) { if (D) closeDraft(); S.folder = d.f; S.q = ""; sbox.value = ""; S.at = null; S.seen[d.f] = 1; return draw('[data-f="' + d.f + '"]'); }
      if (d.clear) { S.q = ""; sbox.value = ""; S.at = null; return draw("[data-new]"); }
      if (d.empty) { S.mail = S.mail.filter(function (x) { return x.folder !== "trash"; }); S.at = null; return draw('[data-f="trash"]'); }
      if (d.star) { m = get(d.star); m.star = !m.star; return draw('[data-star="' + d.star + '"]'); }
      if (d.m) {
        m = get(d.m);
        if (m.folder === "drafts") { S.at = null; startDraft(Object.assign({ id: m.id, to: m.to, cc: m.cc || [], bcc: m.bcc || [], subj: m.subj, body: m.html != null ? m.html : (m.body || []).map(function (p) { return "<div>" + esc(p) + "</div>"; }).join(""), files: m.files || [], quote: m.quote || null }, m.d || { draft: m.id, self: {} })); return; }
        m.read = true; m.opened = true; S.at = m.id; draw(); read.scrollTop = 0; read.focus({ preventScroll: true }); if (window.innerWidth <= 760) app.scrollIntoView({ block: "start", behavior: "instant" }); return;
      }
      if (d.back) { var was = S.at; S.at = null; return draw('[data-m="' + was + '"]'); }
      if (d.to) { m.folder = d.to; S.at = null; api.feedback(true, "Moved to " + FOLD.filter(function (f) { return f[0] === d.to; })[0][2] + "."); return draw('[data-f="' + S.folder + '"]'); }
      if (d.unread) { m.read = false; S.at = null; return draw('[data-m="' + m.id + '"]'); }
      if (d.reply || d.all || d.fwd) {
        var rest = m.to.concat([]).filter(function (a) { return a !== S.me[1] && a !== m.from[1]; }), re = /^(re|fwd):/i.test(m.subj) ? m.subj.replace(/^(re|fwd):\s*/i, "") : m.subj;
        return startDraft({ re: m.id, fwd: !!d.fwd, all: !!d.all, to: d.fwd ? [] : [m.from[1]].concat(d.all ? rest : []), cc: d.all ? (m.cc || []).filter(function (a) { return a !== S.me[1]; }) : [], subj: (d.fwd ? "Fwd: " : "Re: ") + re, files: d.fwd ? (m.files || []).slice() : [], quote: { who: m.from[0], when: m.when, html: body(m) } });
      }
      if (d.peek) return peek(); if (d.as) return peek(d.as);
      if (d.file) { S.files[d.file] = 1; var f = m.files.filter(function (x) { return x.name === d.file; })[0]; open(dhead(esc(d.file)) + '<div class="wm-view">' + (esc(f.text) || "(No preview)") + "</div>"); goals(); save(); return; }
      if (d.sig) { if (D) grab(); return open(dhead("Your signature") + "<p>A signature goes at the end of every email. Put the name on the first line. Put the grade or job on the next line.</p><p><b>Name to use:</b> " + esc(S.me[0]) + " (made up)</p>" + '<label for="wm-sigt">Signature</label><textarea id="wm-sigt" rows="4" maxlength="200">' + esc(S.sig) + '</textarea><button type="button" class="wm-send" data-savesig="1">Save signature</button>'); }
      if (d.savesig) { S.sig = dlg.querySelector("textarea").value.trim(); if (D) D.sig = !!S.sig; shutDlg(); if (D) { paint(); save(); goals(); } else draw("[data-sig]"); return; }
      if (!D) return;
      if (d.x) { comp.querySelector(".wm-ed").focus({ preventScroll: true }); style(d.x); return; }
      if (d.close) return closeDraft();
      if (d.toss) { if (D.draft && A.goals) { shut(); api.feedback(true, "The draft is still in your Drafts folder. You need it for a job."); return draw(); } if (D.id) S.mail = S.mail.filter(function (x) { return x.id !== D.id; }); shut(); return draw("[data-new]"); }
      if (d.rm) { var r = d.rm.split(":"); D[r[0]].splice(+r[1], 1); keep(); paint(); return comp.querySelector("#wm-" + r[0]).focus({ preventScroll: true }); }
      if (d.pick) { var p = d.pick.split(":"); comp.querySelector("#wm-" + p[0]).value = ""; comp.querySelector(".wm-sug").hidden = true; addTo(p[0], p[1]); return comp.querySelector("#wm-" + p[0]).focus({ preventScroll: true }); }
      if (d.people) return contacts();
      if (d.put) { var u = d.put.split(":"), on = D[u[0]].indexOf(u[1]) >= 0; ["to", "cc", "bcc"].forEach(function (f) { D[f] = D[f].filter(function (a) { return a !== u[1]; }); }); if (!on) D[u[0]].push(u[1]); keep(); paint(); contacts(); var q = dlg.querySelector('[data-put="' + d.put + '"]'); if (q) q.focus({ preventScroll: true }); return; }
      if (d.attach) { grab(); if (P) P.pick = null; return picker(); }
      if (d.dir) { P.at = d.dir; P.q = ""; P.pick = null; return picker(); }
      if (d.pf) { P.pick = d.pf; picker(); dlg.querySelector("[data-doattach]").focus({ preventScroll: true }); return; }
      if (d.doattach) { var n = fs.get(P.pick); if (!D.files.some(function (x) { return x.name === n.name; })) D.files.push({ name: n.name, text: n.text }); shutDlg(); keep(); return paint(); }
      if (d.unfile) { D.files.splice(+d.unfile, 1); keep(); return paint(); }
      if (d.send) return send();
    };
    el.oninput = function (e) {
      var t = e.target;
      if (t === sbox) { S.q = t.value; S.at = null; if (S.q.trim().length > 2) hits().forEach(function (m) { S.found[m.id] = 1; }); drawSide(); drawList(); drawRead(); goals(); return save(); }
      if (t.dataset.pq) { P.q = t.value; P.pick = null; picker(); var i = dlg.querySelector("[data-pq]"); i.focus({ preventScroll: true }); i.setSelectionRange(i.value.length, i.value.length); return; }
      if (!D || dlg.contains(t)) return;
      if (t.dataset.in) return suggest(t);
      if (t.id === "wm-subj" || t.classList.contains("wm-ed")) { keep(); coach(); }
    };
    el.onchange = function (e) {
      var t = e.target;
      if (t.dataset.label) { get(S.at).label = t.value; return draw("[data-label]"); }
      if (D && t.dataset.usesig) { D.sig = t.checked; keep(); paint(); return comp.querySelector("[data-usesig]").focus({ preventScroll: true }); }
      if (D && t.dataset.self) { D.self[t.dataset.self] = t.checked; keep(); }
    };
    function style(x) { document.execCommand("styleWithCSS", false, false); document.execCommand(x); keep(); coach(); }
    el.onkeydown = function (e) {
      if (D && (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.target.classList.contains("wm-ed")) { var ks = { b: "bold", i: "italic", u: "underline" }[e.key.toLowerCase()]; if (ks) { e.preventDefault(); return style(ks); } }
      if (e.key === "Escape" && !dlg.hidden) { e.preventDefault(); return shutDlg(); }
      if (D && e.target.dataset && e.target.dataset.in && (e.key === "Enter" || e.key === "," || e.key === ";")) { e.preventDefault(); var i = e.target, one = comp.querySelectorAll(".wm-sug:not([hidden]) button"); if (addTo(i.dataset.in, one.length === 1 ? one[0].dataset.pick.split(":")[1] : i.value)) { i.value = ""; comp.querySelector(".wm-sug").hidden = true; } }
    };
    el.onmousedown = function (e) { if (e.target.closest(".wm-tb [data-x]")) e.preventDefault(); };
    el.onpaste = function (e) { if (e.target.closest && e.target.closest(".wm-ed")) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text/plain")); } };
    $(".wm-search").onsubmit = function (e) { e.preventDefault(); };
    draw(); if (S.fin) api.done(S.score);
    WM.state = function () { return S; };
  };

  function off(el) { el.onclick = el.onchange = el.oninput = el.onkeydown = el.onmousedown = el.onpaste = null; }
  WM.start = function (id) {
    var all = WM.lessons, L = all.filter(function (x) { return x.id === id; })[0] || all[0], i = all.indexOf(L), CY = window.CY;
    document.title = L.title + " | Email & Communication | Mr. Watford"; document.body.setAttribute("data-academy-lesson", L.id); if (window.Academy) Academy.visit(L.id);
    function link(x) { return x ? { url: "lesson.html?l=" + x.id, title: x.title } : null; }
    window.AcademyLesson.start({ id: L.id, dept: "Email & Communication", title: "Lesson " + L.n + ": " + L.title, level: L.level, minutes: L.minutes, xp: L.xp, objectives: L.objectives, vocab: L.vocab, intro: L.intro, example: L.example, check: L.check.map(function (q) { var t = CY.turn(q[1], q[0]); return { q: q[0], choices: t.map(function (j) { return q[1][j]; }), answer: t.indexOf(0), why: q[2] }; }), back: { url: "index.html", title: "Watford Mail" }, prev: link(all[i - 1]), next: link(all[i + 1]), progressUrl: "../progress.html",
      practice: L.work.map(function (w, k) { return { kind: k ? "challenge" : "guided", title: w.title, intro: w.intro, mount: function (el, api, ctx) { off(el); if (w.app) WM.app(el, api, w.app, L.id + "-" + k, ctx); else CY.mount(el, api, w, L.id + "-" + k, ctx); } }; }) });
  };
  WM.free = function (el, fb) {
    function run(again) { off(el); fb.className = "ls-feedback"; fb.innerHTML = ""; WM.app(el, { feedback: function (ok, t) { fb.className = "ls-feedback " + (ok ? "ok" : "no"); fb.innerHTML = (ok ? "✅ " : "💡 ") + t; }, done: function () {} }, WM.freeBox, "free", { restart: again }); }
    run(false); return run;
  };
})();
