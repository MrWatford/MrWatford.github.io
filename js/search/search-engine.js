/* =========================================================
   Mr. Watford's Website — search engine
   Shared by the search bar (search-ui.js) and the results page
   (search-page.js). Everything runs in the browser:
   no searches are sent anywhere, and no AI is used.

   The list of things to search is search-index.json, made by
   tools/search-index/build.js (see tools/search-index/README.md).
   ========================================================= */
(function () {
  "use strict";
  if (window.SiteSearch) return;

  var script = document.currentScript;
  var ROOT = script ? script.src.replace(/js\/search\/search-engine\.js.*$/, "") : "";

  var CATEGORIES = [
    { id: "science", label: "Science", icon: "🔬" },
    { id: "math", label: "Math", icon: "➗" },
    { id: "english", label: "English", icon: "📚" },
    { id: "history", label: "History", icon: "🧭" },
    { id: "technology", label: "Technology", icon: "💻" },
    { id: "museum", label: "Museum", icon: "🏛️" },
    { id: "movies", label: "Movies", icon: "🎬" },
    { id: "projects", label: "Projects", icon: "🧪" },
    { id: "games", label: "Games", icon: "🎮" },
    { id: "assignments", label: "Assignments", icon: "📝" },
    { id: "guides", label: "Study Guides", icon: "📚" }
  ];
  var CAT_LABEL = {}; CATEGORIES.forEach(function (c) { CAT_LABEL[c.id] = c.label; });

  /* ---------- words ---------- */
  var STOP = {};
  ("a an the of and or to in on for with my me i im is are was be how what whats where wheres who why do does did can " +
   "could about from at by it its this that these those show find search look looking page please want need help " +
   "wont dont doesnt cant isnt not will would should").split(" ").forEach(function (w) { STOP[w] = 1; });
  var GRADES = ["6", "7", "8", "9", "10"];
  var NUMWORD = { sixth: "6", seventh: "7", eighth: "8", ninth: "9", tenth: "10",
    six: "6", seven: "7", eight: "8", nine: "9", ten: "10" };
  var GRADE_TOKEN = "(" + GRADES.concat(Object.keys(NUMWORD)).join("|") + ")(?:th)?";
  var GRADE_BEFORE = new RegExp("\\s" + GRADE_TOKEN + "\\s*(?:grade|gr)\\s");
  var GRADE_AFTER = new RegExp("\\sgrade\\s*" + GRADE_TOKEN + "\\s");

  function fold(s) {
    s = String(s == null ? "" : s).toLowerCase();
    if (s.normalize) s = s.normalize("NFD").replace(/[̀-ͯ]/g, "");
    return s.replace(/[’'`]/g, "").replace(/&/g, " and ").replace(/(\d)\.(\d)/g, "$1․$2")
      .replace(/[^a-z0-9․]+/g, " ").replace(/․/g, ".").trim();
  }
  function stem(w) {
    var n = w.length;
    if (n <= 3 || /\d/.test(w)) return w;
    if (/ies$/.test(w) && n > 4) return w.slice(0, -3) + "y";
    if (/sses$/.test(w)) return w.slice(0, -2);
    if (/(xes|ches|shes|zes)$/.test(w)) return w.slice(0, -2);
    if (/[^sui]s$/.test(w)) return w.slice(0, -1);
    if (/ing$/.test(w) && n > 5) { w = w.slice(0, -3); return /([^aeiouslz])\1$/.test(w) ? w.slice(0, -1) : w; }
    if (/ed$/.test(w) && n > 5) { w = w.slice(0, -2); return /([^aeiouslz])\1$/.test(w) ? w.slice(0, -1) : w; }
    return w;
  }
  function tokens(s) { var f = fold(s); return f ? f.split(" ") : []; }
  function stemText(s) { return tokens(s).map(stem).join(" "); }

  /* ---------- loading the index (only when someone uses search) ---------- */
  var state = { promise: null, data: null, items: null, vocab: null, syn: null, error: null };

  function load() {
    if (state.promise) return state.promise;
    state.promise = fetch(ROOT + "search-index.json", { cache: "no-cache", credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (data) { prepare(data); return data; })
      .catch(function (e) { state.error = e; state.promise = null; throw e; });
    return state.promise;
  }

  function prepare(data) {
    var items = data.items || [];
    var freq = {};
    items.forEach(function (it) {
      var cats = (it.c || []).map(function (c) { return CAT_LABEL[c] || c; }).join(" ");
      var grades = (it.g || []).map(function (g) { return g + "th grade grade " + g; }).join(" ");
      it._T = " " + stemText(it.t) + " ";
      it._K = " " + stemText([it.k, it.n, it.note, (it.a || []).join(" ")].join(" ")) + " ";
      if (it.a) it._A = it.a.map(stemText);
      it._H = " " + stemText(it.h) + " ";
      it._D = " " + stemText(it.d) + " ";
      it._M = " " + stemText([it.s, it.ty, cats, grades].join(" ")) + " ";
      it._X = " " + stemText(it.x) + " ";
      (it._T + it._K + it._H + it._D + it._M).split(" ").forEach(function (w) {
        if (w.length > 1 && !/^\d+$/.test(w)) freq[w] = (freq[w] || 0) + 1;
      });
    });
    var vocab = Object.keys(freq).sort();
    // synonyms: stemmed phrase → list of stemmed alternatives
    var syn = {};
    (data.synonyms || []).forEach(function (group) {
      var st = group.map(stemText).filter(Boolean);
      st.forEach(function (a) {
        syn[a] = syn[a] || [];
        st.forEach(function (b) { if (b !== a && syn[a].indexOf(b) < 0) syn[a].push(b); });
      });
    });
    state.data = data; state.items = items; state.vocab = vocab; state.freq = freq; state.syn = syn;
  }

  /* ---------- typo help: closest known word ---------- */
  function distance(a, b, max) {
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > max) return max + 1;
    var prev2 = null, prev = [], cur, i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= lb; j++) {
        var cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        var v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
        cur[j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
      prev2 = prev; prev = cur;
    }
    return prev[lb];
  }
  function hasPrefix(term) {
    var v = state.vocab, lo = 0, hi = v.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (v[mid] < term) lo = mid + 1; else hi = mid; }
    return lo < v.length && v[lo].indexOf(term) === 0;
  }
  function correct(term) {
    if (term.length < 4 || /\d/.test(term) || hasPrefix(term)) return null;
    var max = term.length >= 8 ? 2 : 1, best = null, bestD = max + 1, bestF = 0;
    state.vocab.forEach(function (w) {
      if (Math.abs(w.length - term.length) > max) return;
      var d = distance(term, w, max);
      if (d < bestD || (d === bestD && d <= max && state.freq[w] > bestF)) { best = w; bestD = d; bestF = state.freq[w]; }
    });
    return bestD <= max ? best : null;
  }

  /* ---------- reading the question ---------- */
  function parse(q) {
    var raw = String(q || "").slice(0, 120);
    var f = " " + fold(raw) + " ";
    var grade = 0, chapter = 0, m;
    m = GRADE_BEFORE.exec(f) || GRADE_AFTER.exec(f);
    if (m) { grade = +(NUMWORD[m[1]] || m[1]); f = f.replace(m[0], " "); }
    m = /\s(?:chapter|ch|chap)\s*(\d{1,2})\s/.exec(f);
    if (m) { chapter = +m[1]; f = f.replace(m[0], " "); }
    var all = f.trim() ? f.trim().split(/\s+/) : [];
    var kept = all.filter(function (w) { return !STOP[w]; });
    if (!kept.length && all.length && !grade && !chapter) kept = all;
    var terms = [], words = [];
    kept.forEach(function (w) { var s = stem(w); if (s && terms.indexOf(s) < 0 && terms.length < 8) { terms.push(s); words.push(w); } });
    return { raw: raw, terms: terms, words: words, grade: grade, chapter: chapter, phrase: terms.join(" ") };
  }

  /* ---------- scoring ---------- */
  var FIELDS = [["_T", 100], ["_K", 55], ["_H", 38], ["_D", 30], ["_M", 26], ["_X", 12]];
  // t = the word's root ("mars" → "mar"), r = the word as typed. Whole-word matches use the root;
  // "starts with" matches use the typed word, so "mars" never matches "markup".
  function quality(field, t, r) {
    if (field.indexOf(" " + t + " ") > -1) return 1;
    var p = r || t;
    if (p.length >= 2 && field.indexOf(" " + p) > -1) return p.length >= 3 ? 0.78 : 0.55;
    if (p.length >= 4 && field.indexOf(p) > -1) return 0.42;
    return 0;
  }
  function termScore(it, term, raw) {
    var best = 0, where = "";
    for (var i = 0; i < FIELDS.length; i++) {
      var q = quality(it[FIELDS[i][0]], term, raw);
      if (q && q * FIELDS[i][1] > best) { best = q * FIELDS[i][1]; where = FIELDS[i][0]; }
    }
    return { s: best, f: where };
  }

  // Each search word gets its spellings to try: itself, then synonyms, then a typo fix.
  function variants(p, correctTypos) {
    var used = { syn: [], fixes: {} };
    var list = p.terms.map(function (t, i) {
      var v = [{ t: t, r: p.words[i], w: 1 }];
      (state.syn[t] || []).forEach(function (s) { v.push({ t: s, w: 0.72, syn: true }); });
      // two-word synonyms ("rational number", "turn on")
      if (i + 1 < p.terms.length) {
        var two = t + " " + p.terms[i + 1];
        (state.syn[two] || []).forEach(function (s) { v.push({ t: s, w: 0.72, syn: true, pair: true }); });
      }
      if (correctTypos && !hasPrefix(t) && !state.syn[t]) {
        var fix = correct(t);
        if (fix) { v.push({ t: fix, w: 0.6, fix: true }); used.fixes[p.words[i] || t] = fix; }
      }
      return v;
    });
    return { list: list, used: used };
  }

  function search(query, opts) {
    opts = opts || {};
    var p = parse(query);
    var out = { query: query, parsed: p, results: [], related: [], fixes: {}, total: 0, counts: {}, empty: false };
    if (!state.items || (!p.terms.length && !p.grade && !p.chapter)) { out.empty = true; return out; }
    var V = variants(p, opts.correctTypos !== false);
    out.fixes = V.used.fixes;
    var phrase = p.phrase, hits = [], partial = [];
    state.items.forEach(function (it) {
      var score = 0, matched = 0, hl = [];
      for (var i = 0; i < V.list.length; i++) {
        var best = 0;
        for (var j = 0; j < V.list[i].length; j++) {
          var v = V.list[i][j], r = termScore(it, v.t, v.r), s = r.s * v.w;
          if (s > best) best = s;
          if (r.s) hl.push(v.r && v.r.length > v.t.length ? v.r : v.t);
        }
        if (best > 0) { matched++; score += best; }
      }
      // grade and chapter words ("8th grade chapter 6")
      if (p.grade) {
        if (it.g && it.g.length) { if (it.g.indexOf(p.grade) < 0) return; score += 60; }
        else if (!p.terms.length) return;
      }
      if (p.chapter) {
        if (it.ch === p.chapter) score += 240 + (/^Chapter/.test(it.ty || "") ? 200 : 0);
        else if (it.ch || !p.terms.length) return;
        else score *= 0.5;
      }
      if (!p.terms.length) { hits.push({ it: it, score: score * (it.p || 1), hl: hl }); return; }
      if (!matched) return;
      // whole-phrase bonuses: exact title, title starts with it, title contains it
      var T = it._T.trim();
      if (phrase && it._A) {
        for (var a = 0; a < it._A.length; a++) {
          if (it._A[a] === phrase) { score += 900; break; }
          if (phrase.length >= 3 && it._A[a].indexOf(phrase) === 0) { score += 240; break; }
        }
      }
      if (phrase) {
        if (T === phrase) score += 1000;
        else if (T.indexOf(phrase + " ") === 0) score += 560;
        else if (it._T.indexOf(" " + phrase + " ") > -1) score += 320;
        else if (it._T.indexOf(" " + phrase) > -1) score += 220;
        else if (it._K.indexOf(" " + phrase + " ") > -1) score += 110;
      }
      if (p.grade && !(it.g && it.g.length)) score *= 0.6;
      if (it.soon) score *= 0.8;
      score *= it.p || 1;
      var rec = { it: it, score: score, hl: hl };
      if (matched === p.terms.length) hits.push(rec);
      else if (p.terms.length > 1 && matched >= Math.ceil(p.terms.length / 2)) partial.push(rec);
    });
    function byScore(a, b) { return b.score - a.score || a.it.i - b.it.i; }
    hits.sort(byScore); partial.sort(byScore);
    // Count each filter within the other filter's current selection.
    out.gradeCounts = {};
    hits.forEach(function (h) {
      var cats = h.it.c || [], grades = h.it.g || [];
      if (!opts.grade || grades.indexOf(+opts.grade) >= 0) {
        cats.forEach(function (c) { out.counts[c] = (out.counts[c] || 0) + 1; });
      }
      if (!opts.cat || cats.indexOf(opts.cat) >= 0) {
        grades.forEach(function (g) { out.gradeCounts[g] = (out.gradeCounts[g] || 0) + 1; });
      }
    });
    var filt = function (h) {
      if (opts.cat && (h.it.c || []).indexOf(opts.cat) < 0) return false;
      if (opts.grade && (h.it.g || []).indexOf(+opts.grade) < 0) return false;
      return true;
    };
    out.results = hits.filter(filt);
    out.related = out.results.length ? [] : partial.filter(filt).slice(0, 12);
    out.total = out.results.length;
    out.terms = p.terms;
    return out;
  }

  /* ---------- showing results ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c];
    });
  }
  function reEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  // Wrap matching words in <mark>. Works on folded text so "Ocean" matches "oceans".
  function highlight(text, hl) {
    text = String(text == null ? "" : text);
    var parts = [];
    (hl || []).forEach(function (t) { t.split(" ").forEach(function (w) { if (w.length > 1 && parts.indexOf(w) < 0) parts.push(w); }); });
    if (!parts.length) return esc(text);
    parts.sort(function (a, b) { return b.length - a.length; });
    var marks = [];
    var lower = text.toLowerCase();
    if (lower.normalize) { var n = lower.normalize("NFD").replace(/[̀-ͯ]/g, ""); if (n.length === lower.length) lower = n; }
    lower = lower.replace(/[’'`]/g, "\u0001");
    parts.forEach(function (w) {
      var pat = w.split("").map(function (c) { return reEsc(c); }).join("\u0001?");
      var re = new RegExp("(^|[^a-z0-9])(" + pat + ")", "g"), m;
      while ((m = re.exec(lower))) {
        var s = m.index + m[1].length, e = s + m[2].length;
        if (!marks.some(function (r) { return s < r[1] && e > r[0]; })) marks.push([s, e]);
        if (re.lastIndex === m.index) re.lastIndex++;
      }
    });
    if (!marks.length) return esc(text);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var html = "", at = 0;
    marks.forEach(function (r) { html += esc(text.slice(at, r[0])) + "<mark>" + esc(text.slice(r[0], r[1])) + "</mark>"; at = r[1]; });
    return html + esc(text.slice(at));
  }
  // A short piece of text that shows why this result matched.
  function snippet(it, hl, max) {
    max = max || 150;
    var stems = (hl || []).filter(function (t) { return t.length > 1; });
    function has(s) {
      var f = " " + stemText(s) + " ", raw = " " + String(s).toLowerCase().replace(/[^a-z0-9]+/g, " ") + " ";
      return stems.some(function (t) { return f.indexOf(" " + t) > -1 || raw.indexOf(" " + t) > -1; });
    }
    if (it.d && (has(it.d) || !it.x)) return trim(it.d, max);
    if (it.x && stems.length) {
      var sentences = it.x.match(/[^.!?]+[.!?]*/g) || [];
      for (var i = 0; i < sentences.length; i++) if (has(sentences[i])) return trim(sentences[i], max);
    }
    return trim(it.d || it.x || "", max);
  }
  function trim(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s; }

  function metaLine(it) {
    var bits = [];
    if (it.s) bits.push(it.s);
    if (it.n && it.s && it.n.indexOf("Chapter") === 0 && it.s.indexOf("Chapter") < 0) bits.push(it.n);
    else if (it.n && it.ty !== "Museum specimen") bits.push(it.n);
    if (it.ty && it.ty !== "Page" && it.ty !== "Section") bits.push(it.ty);
    return bits.filter(function (b, i, a) { return a.indexOf(b) === i; }).join(" · ");
  }
  function href(it) { return it.ext ? it.u : ROOT + it.u; }
  function host(u) { var m = /^https?:\/\/(?:www\.)?([^/]+)/.exec(u); return m ? m[1] : ""; }

  // The inside of one result link (used by the search bar and the results page).
  function itemHTML(rec, o) {
    o = o || {};
    var it = rec.it, badges = "";
    if (it.soon) badges += '<span class="wsx-badge soon">Coming soon</span>';
    if (it.rec) badges += '<span class="wsx-badge play">Free-time game</span>';
    if (it.nw) badges += '<span class="wsx-badge new">New</span>';
    if (it.ext) badges += '<span class="wsx-badge ext">Opens ' + esc(host(it.u).replace(/\.com$/, "").replace(/^youtu\.be$|^youtube$/, "YouTube").replace(/^quizlet$/, "Quizlet")) + '<span class="sr-only"> in a new tab</span></span>';
    var snip = it.note ? it.note + (o.long && it.d ? ". " + it.d : "") : snippet(it, rec.hl, o.long ? 230 : 120);
    return '<span class="wsx-ic" aria-hidden="true">' + esc(it.ic || "📄") + "</span>" +
      '<span class="wsx-main"><span class="wsx-title">' + highlight(it.t, rec.hl) + "</span>" + badges +
      '<span class="wsx-meta">' + esc(metaLine(it)) + "</span>" +
      (snip ? '<span class="wsx-snip">' + highlight(snip, rec.hl) + "</span>" : "") + "</span>" +
      '<span class="wsx-go" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  }
  function linkAttrs(it) {
    return 'href="' + esc(href(it)) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : "");
  }

  /* ---------- recent searches (this device only) ---------- */
  var RKEY = "mrw-search-recent";
  var recent = {
    get: function () {
      try { var v = JSON.parse(localStorage.getItem(RKEY) || "[]"); return Array.isArray(v) ? v.filter(function (s) { return typeof s === "string"; }).slice(0, 5) : []; }
      catch (e) { return []; }
    },
    add: function (q) {
      q = String(q || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (q.length < 2) return;
      try {
        var list = recent.get().filter(function (s) { return s.toLowerCase() !== q.toLowerCase(); });
        list.unshift(q);
        localStorage.setItem(RKEY, JSON.stringify(list.slice(0, 5)));
      } catch (e) { /* storage turned off: just don't remember */ }
    },
    clear: function () { try { localStorage.removeItem(RKEY); } catch (e) { /* ignore */ } }
  };

  window.SiteSearch = {
    root: ROOT, categories: CATEGORIES, catLabel: CAT_LABEL, grades: GRADES,
    load: load, search: search, parse: parse,
    isReady: function () { return !!state.items; },
    data: function () { return state.data; },
    highlight: highlight, snippet: snippet, metaLine: metaLine, href: href, esc: esc, itemHTML: itemHTML, linkAttrs: linkAttrs,
    recent: recent, _stem: stem, _fold: fold,
    _useData: function (d) { prepare(d); state.promise = Promise.resolve(d); }   // for tests
  };
})();
