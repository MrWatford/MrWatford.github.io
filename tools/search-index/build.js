/* =========================================================
   Website search — index builder
   Reads every public page and the site's content catalogs, then writes
   ONE file, search-index.json, that the search bar downloads.

   Runs two ways (same code):
     • On GitHub: .github/workflows/build-search-index.yml runs it with Node
       every time pages change, and saves the new search-index.json.
     • On a Mac without Node: tools/search-index/build-local.sh runs it with
       Apple's built-in JavaScript engine (jsc).

   What gets indexed automatically
     1. Every .html page (title, description, headings, text).
     2. Every section with an id and a heading  → page.html#that-id
     3. Chapter link lists (labs, Quizlet study guides, lesson videos).
     4. Cards on hub pages (arcade cabinets, typing games, subject cards).
     5. Catalogs: Technology Academy lessons, projects, STEM projects, kits,
        films, solar system, museum specimens, typing assignments.
   Settings (synonyms, skipped pages, extra words): tools/search-index/config.js
   ========================================================= */
var __ARGS = (typeof process !== "undefined" && process.versions && process.versions.node) ? null :
  (typeof arguments !== "undefined" ? arguments : []);

(function () {
  "use strict";

  /* ================= 1. Runtime (Node or jsc) ================= */
  var IS_NODE = !__ARGS;
  var RT = IS_NODE ? nodeRuntime() : jscRuntime();

  function nodeRuntime() {
    var fs = require("fs"), path = require("path"), vm = require("vm");
    var root = path.resolve(process.argv[2] || path.join(__dirname, "..", ".."));
    function walk(dir, out) {
      fs.readdirSync(path.join(root, dir), { withFileTypes: true }).forEach(function (d) {
        if (d.name.charAt(0) === ".") return;
        var rel = dir ? dir + "/" + d.name : d.name;
        if (d.isDirectory()) { if (d.name !== "node_modules") walk(rel, out); }
        else out.push(rel);
      });
      return out;
    }
    return {
      name: "node",
      read: function (p) { return fs.readFileSync(path.join(root, p), "utf8"); },
      exists: function (p) { return fs.existsSync(path.join(root, p)); },
      list: function () { return walk("", []); },
      write: function (p, s) { fs.writeFileSync(path.join(root, p), s); },
      log: function (s) { console.error(s); },
      run: function (files, expr) {
        var ctx = stubGlobals({});
        vm.createContext(ctx);
        files.forEach(function (f) {
          try { vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f, timeout: 5000 }); }
          catch (e) { console.error("  ! could not read " + f + ": " + e.message); }
        });
        try { return vm.runInContext(expr, ctx); } catch (e) { return undefined; }
      }
    };
  }

  function jscRuntime() {
    /* global readFile, load, print */
    var root = String(__ARGS[0] || ".");
    var files = String(readFile(String(__ARGS[1]))).split("\n").map(function (s) { return s.replace(/^\.\//, "").trim(); }).filter(Boolean);
    var have = {}; files.forEach(function (f) { have[f] = 1; });
    var loaded = {};
    stubGlobals(globalThis);
    return {
      name: "jsc",
      read: function (p) { return String(readFile(root + "/" + p)); },
      exists: function (p) { return !!have[p]; },
      list: function () { return files.slice(); },
      write: function (p, s) { print(s); },        // the shell script saves stdout to the file
      log: function () { /* jsc: stdout is the JSON, so stay quiet */ },
      run: function (list, expr) {
        list.forEach(function (f) {
          if (loaded[f]) return;
          loaded[f] = 1;
          try { load(root + "/" + f); } catch (e) { /* skip a broken catalog */ }
        });
        try { return (0, eval)(expr); } catch (e) { return undefined; }
      }
    };
  }

  // Just enough of a browser for data files to load (they never draw anything here).
  function stubGlobals(g) {
    function el() {
      return { style: {}, dataset: {}, children: [], classList: { add: noop, remove: noop, toggle: noop, contains: no },
        setAttribute: noop, getAttribute: nul, appendChild: noop, append: noop, prepend: noop, addEventListener: noop,
        removeEventListener: noop, querySelector: nul, querySelectorAll: arr, insertAdjacentHTML: noop, remove: noop };
    }
    function noop() {} function nul() { return null; } function arr() { return []; } function no() { return false; }
    var store = { getItem: nul, setItem: noop, removeItem: noop, clear: noop, key: nul, length: 0 };
    g.window = g; g.self = g; g.globalThis = g;
    g.document = { addEventListener: noop, removeEventListener: noop, querySelector: nul, querySelectorAll: arr, getElementById: nul,
      getElementsByClassName: arr, getElementsByTagName: arr, createElement: el, createElementNS: el, createTextNode: el,
      createDocumentFragment: el, documentElement: el(), body: el(), head: el(), currentScript: { src: "" }, readyState: "loading", hidden: false };
    g.localStorage = store; g.sessionStorage = store;
    g.navigator = { userAgent: "", language: "en", maxTouchPoints: 0 };
    g.location = { href: "https://example.invalid/", search: "", hash: "", pathname: "/" };
    g.history = { replaceState: noop, pushState: noop };
    g.matchMedia = function () { return { matches: false, addEventListener: noop, addListener: noop }; };
    g.addEventListener = noop; g.removeEventListener = noop;
    g.requestAnimationFrame = noop; g.cancelAnimationFrame = noop;
    if (typeof g.setTimeout !== "function") g.setTimeout = noop;
    if (typeof g.clearTimeout !== "function") g.clearTimeout = noop;
    g.setInterval = noop; g.clearInterval = noop;
    g.fetch = function () { return { then: function () { return this; }, catch: function () { return this; } }; };
    g.Image = el; g.Audio = el; g.HTMLElement = function () {}; g.customElements = { define: noop };
    if (typeof g.console === "undefined") g.console = { log: noop, warn: noop, error: noop, info: noop };
    return g;
  }

  /* ================= 2. Settings ================= */
  var CONFIG = (new Function(RT.read("tools/search-index/config.js") + "\nreturn SEARCH_CONFIG;"))();
  var ALL_FILES = RT.list();
  var FILE_SET = {}; ALL_FILES.forEach(function (f) { FILE_SET[f] = 1; });

  function excluded(p) { return CONFIG.exclude.some(function (re) { return re.test(p); }); }
  function noCrawl(p) { return CONFIG.noCrawl.some(function (re) { return re.test(p); }); }
  function isShell(p) { return CONFIG.shellPages.indexOf(p) > -1; }
  function dept(p) {
    for (var i = 0; i < CONFIG.departments.length; i++) if (CONFIG.departments[i].match.test(p)) return CONFIG.departments[i];
    return { s: "", c: [] };
  }
  var GENERIC = {}; CONFIG.genericHeadings.forEach(function (h) { GENERIC[h] = 1; });

  /* ================= 3. Small helpers ================= */
  var ENT = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“",
    mdash: "—", ndash: "–", hellip: "…", bull: "•", middot: "·", times: "×", divide: "÷", deg: "°", micro: "µ", copy: "©",
    rarr: "→", larr: "←", uarr: "↑", darr: "↓", le: "≤", ge: "≥", ne: "≠", minus: "−", frac12: "½", frac14: "¼", frac34: "¾",
    sup2: "²", sup3: "³", eacute: "é", pi: "π", plusmn: "±", sect: "§", prime: "′", Prime: "″", check: "✓", hearts: "♥" };
  function decode(s) {
    return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, function (m, e) {
      if (e.charAt(0) === "#") {
        var n = e.charAt(1).toLowerCase() === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        try { return String.fromCodePoint(n); } catch (err) { return m; }
      }
      return ENT.hasOwnProperty(e) ? ENT[e] : m;
    });
  }
  function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function cut(s, n) {
    s = clean(s);
    if (s.length <= n) return s;
    var c = s.slice(0, n), sp = c.lastIndexOf(" ");
    return (sp > n * 0.6 ? c.slice(0, sp) : c).replace(/[\s,;:–—-]+$/, "") + "…";
  }
  function stripTags(s) { return decode(String(s || "").replace(/<[^>]*>/g, " ")); }
  var EMOJI_RE = /^\s*((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍(?:\p{Extended_Pictographic})|\p{Emoji_Modifier})*)/u;
  function leadEmoji(s) { var m = EMOJI_RE.exec(s || ""); return m ? m[1] : ""; }
  function noEmoji(s) {
    return clean(String(s || "").replace(/(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu, " "));
  }
  function words(list) {
    var seen = {}, out = [];
    list.forEach(function (w) {
      if (w == null) return;
      if (Array.isArray(w)) w = w.join(" ");
      w = clean(stripTags(String(w)));
      if (!w) return;
      var k = w.toLowerCase();
      if (!seen[k]) { seen[k] = 1; out.push(w); }
    });
    return out.join(" · ");
  }
  function resolve(from, href) {
    // from: "science/grade-8.html", href: "../math/chapter-1.html#x" → "math/chapter-1.html#x"
    if (/^(https?:)?\/\//i.test(href) || /^(mailto|tel|javascript|data):/i.test(href)) return href;
    var hash = "", q = "";
    var hi = href.indexOf("#"); if (hi > -1) { hash = href.slice(hi); href = href.slice(0, hi); }
    var qi = href.indexOf("?"); if (qi > -1) { q = href.slice(qi); href = href.slice(0, qi); }
    var parts = href.charAt(0) === "/" ? [] : from.split("/").slice(0, -1);
    href.split("/").forEach(function (p) {
      if (p === "" || p === ".") return;
      if (p === "..") parts.pop(); else parts.push(p);
    });
    var path = parts.join("/");
    if (!path || /\/$/.test(href) || (href && !/\.[a-z0-9]+$/i.test(path) && FILE_SET[path + "/index.html"])) path = (path ? path + "/" : "") + "index.html";
    if (!href) path = from;
    return path + q + hash;
  }
  function pagePart(u) { return String(u).replace(/[?#].*$/, ""); }

  /* ================= 4. Tiny HTML reader ================= */
  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, source: 1, track: 1, wbr: 1, param: 1 };
  var RAW = { script: 1, style: 1, template: 1, svg: 1, noscript: 1, math: 1, textarea: 1, select: 1 };
  var BLOCK = /^(p|div|section|article|header|footer|main|aside|nav|li|ul|ol|h[1-6]|br|tr|td|th|table|dd|dt|dl|figure|figcaption|blockquote|details|summary|form|label|button|small|option)$/;

  function parseAttrs(s) {
    var a = {}, re = /([^\s=\/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g, m;
    while ((m = re.exec(s || ""))) a[m[1].toLowerCase()] = decode(m[2] != null ? m[2] : m[3] != null ? m[3] : m[4] != null ? m[4] : "");
    return a;
  }
  function parseHTML(src) {
    var root = { tag: "#root", attrs: {}, children: [], parent: null }, cur = root;
    var re = /<!--[\s\S]*?-->|<![^>]*>|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g, last = 0, m;
    while ((m = re.exec(src))) {
      if (m.index > last) cur.children.push({ text: src.slice(last, m.index), parent: cur });
      last = re.lastIndex;
      if (!m[2]) continue;
      var tag = m[2].toLowerCase();
      if (m[1]) {
        for (var n = cur; n && n !== root; n = n.parent) if (n.tag === tag) { cur = n.parent; break; }
        continue;
      }
      var node = { tag: tag, attrs: parseAttrs(m[3]), children: [], parent: cur };
      cur.children.push(node);
      if (RAW[tag]) {
        var endRe = new RegExp("</" + tag + "\\s*>", "ig"); endRe.lastIndex = last;
        var e = endRe.exec(src);
        node.raw = src.slice(last, e ? e.index : src.length);
        last = re.lastIndex = e ? endRe.lastIndex : src.length;
        continue;
      }
      if (!VOID[tag] && !/\/\s*$/.test(m[3])) cur = node;
    }
    if (last < src.length) cur.children.push({ text: src.slice(last), parent: cur });
    return root;
  }
  function cls(n, c) { return n.attrs && (" " + (n.attrs["class"] || "") + " ").indexOf(" " + c + " ") > -1; }
  function walk(n, fn) {
    if (fn(n) === false) return;
    (n.children || []).forEach(function (c) { if (c.tag) walk(c, fn); });
  }
  function findAll(n, pred) { var out = []; walk(n, function (x) { if (x !== n && pred(x)) out.push(x); }); return out; }
  function find(n, pred) { var r = null; walk(n, function (x) { if (r) return false; if (x !== n && pred(x)) { r = x; return false; } }); return r; }
  function textOf(n, opts) {
    opts = opts || {};
    var out = [];
    (function rec(x) {
      if (x.text != null) { out.push(decode(x.text)); return; }
      if (x.raw != null) return;
      if (x.attrs && (x.attrs["aria-hidden"] === "true") && !opts.keepHidden) return;
      if (opts.skip && opts.skip(x)) return;
      var b = BLOCK.test(x.tag);
      if (b) out.push(" ");
      (x.children || []).forEach(rec);
      if (b) out.push(" ");
    })(n);
    return clean(out.join(""));
  }
  function iconOf(n) {
    var ic = find(n, function (x) { return cls(x, "ic") || (x.attrs && x.attrs["aria-hidden"] === "true" && x.tag === "span"); });
    var t = ic ? textOf(ic, { keepHidden: true }) : "";
    return leadEmoji(t) || leadEmoji(textOf(n, { keepHidden: true }));
  }
  function isNavLike(x) {
    return x.tag === "nav" || x.tag === "header" && cls(x, "site-header") || x.tag === "footer" || cls(x, "site-footer") ||
      cls(x, "skip-link") || cls(x, "chapter-jump") || cls(x, "breadcrumbs") || cls(x, "toc") || cls(x, "shelf-bar");
  }

  /* ================= 5. The index we are building ================= */
  var ITEMS = [], BY_URL = {};
  var CAT_ICON = { science: "🔬", math: "➗", technology: "💻", museum: "🏛️", movies: "🎬", projects: "🧪", games: "🎮", assignments: "📝", guides: "📚" };

  function add(it) {
    if (!it || !it.t || !it.u) return null;
    if (!/^https?:/.test(it.u)) {
      var pg = pagePart(it.u);
      if (excluded(pg) || !FILE_SET[pg]) return null;   // never link to a missing or hidden page
    }
    it.t = clean(noEmoji(it.t)) || clean(it.t);
    var old = BY_URL[it.u];
    if (old) {                                  // same address twice: merge what we learned
      if (it.t && old.t !== it.t && old.k.indexOf(it.t) < 0) old.k = words([old.k, it.t]);
      ["d", "s", "ty", "n", "ic", "x", "note", "ch"].forEach(function (f) { if (!old[f] && it[f]) old[f] = it[f]; });
      if (old.ty === "Page" && it.ty) old.ty = it.ty;
      old.k = words([old.k, it.k]);
      old.h = words([old.h, it.h]);
      (it.c || []).forEach(function (c) { if (old.c.indexOf(c) < 0) old.c.push(c); });
      (it.g || []).forEach(function (g) { if (old.g.indexOf(g) < 0) old.g.push(g); });
      if ((it.p || 1) > (old.p || 1)) old.p = it.p;
      if (it.soon === false) old.soon = false;
      return old;
    }
    var item = {
      t: it.t, u: it.u, d: cut(it.d || "", 240), s: it.s || "", ty: it.ty || "", n: it.n || "",
      c: (it.c || []).slice(), g: (it.g || []).slice(), ch: it.ch || 0,
      k: words([it.k]), h: words([it.h]), x: cut(it.x || "", it.xl || 420),
      ic: it.ic || "", p: it.p || 1, note: it.note || "", soon: !!it.soon, rec: !!it.rec, ext: /^https?:/.test(it.u)
    };
    if (!item.ic) item.ic = CAT_ICON[item.c[0]] || "📄";
    ITEMS.push(item);
    BY_URL[it.u] = item;
    return item;
  }

  /* ================= 6. Crawl the HTML pages ================= */
  var HTML = ALL_FILES.filter(function (f) { return /\.html?$/i.test(f) && !excluded(f); }).sort();
  var LINK_CONTEXT = {};   // page → { g, ch, s, chTitle } learned from chapter link lists
  var CARD_INFO = {};      // page → { d, ic } learned from hub-page cards
  var CURRENT = {};        // "8" → newest chapter with videos & labs ready
  var RECENT = [];         // "Recently added" list on the home page

  var PAGES = [];
  HTML.forEach(function (path) {
    var src;
    try { src = RT.read(path); } catch (e) { return; }
    if (/http-equiv=["']?refresh/i.test(src) && src.length < 4000) return;   // redirect pages
    var doc = parseHTML(src);
    PAGES.push({ path: path, doc: doc, src: src });
  });

  // Pass 1: learn context from links (chapter lists, hub cards, "Recently added").
  PAGES.forEach(function (pg) {
    var path = pg.path, doc = pg.doc, d = dept(path);
    // which chapters are ready (no "upcoming" class on the chapter button)
    var jump = find(doc, function (x) { return cls(x, "chapter-jump"); });
    if (jump && d.g && d.g.length === 1) {
      var ready = findAll(jump, function (x) { return x.tag === "a" && /^#chapter-\d+$/.test(x.attrs.href || "") && !cls(x, "upcoming"); });
      if (ready.length) CURRENT[d.g[0]] = { page: path, ch: Math.max.apply(null, ready.map(function (a) { return +a.attrs.href.replace(/\D/g, ""); })) };
    }
    findAll(doc, function (x) { return x.tag === "section" || cls(x, "panel"); }).forEach(function (sec) {
      var id = sec.attrs.id || "", chm = /^chapter-(\d+)$/.exec(id);
      if (!chm) return;
      var head = find(sec, function (x) { return /^h[23]$/.test(x.tag); });
      var chTitle = head ? noEmoji(textOf(head)).replace(/^chapter\s*\d+\s*[•·:\-–—]\s*/i, "") : "";
      findAll(sec, function (x) { return x.tag === "a" && x.attrs.href; }).forEach(function (a) {
        var u = resolve(path, a.attrs.href), p = pagePart(u);
        if (/^https?:/.test(u) || p === path) return;
        if (!LINK_CONTEXT[p]) LINK_CONTEXT[p] = { g: d.g || [], ch: +chm[1], s: d.s, chTitle: chTitle };
      });
    });
    findAll(doc, function (x) { return x.tag === "article" || cls(x, "door") || cls(x, "card"); }).forEach(function (card) {
      var a = find(card, function (x) { return x.tag === "a" && x.attrs.href; });
      var p = find(card, function (x) { return x.tag === "p" && textOf(x).length > 30; });
      if (!a || !p) return;
      var u = pagePart(resolve(path, a.attrs.href));
      if (!CARD_INFO[u]) CARD_INFO[u] = { d: textOf(p), ic: iconOf(card) };
    });
    if (path === "index.html") {
      var upd = find(doc, function (x) { return cls(x, "updates"); });
      if (upd) findAll(upd, function (x) { return x.tag === "a" && x.attrs.href; }).forEach(function (a) {
        var u = resolve(path, a.attrs.href), st = find(a, function (x) { return x.tag === "strong"; });
        if (!excluded(pagePart(u)) && FILE_SET[pagePart(u)]) RECENT.push({ url: u, label: st ? textOf(st) : textOf(a), ic: iconOf(a) });
      });
    }
  });

  // Pass 2: make the items.
  PAGES.forEach(function (pg) {
    var path = pg.path, doc = pg.doc;
    var d = dept(path), conf = CONFIG.pages[path] || {}, ctx = LINK_CONTEXT[path] || {};
    var main = find(doc, function (x) { return x.tag === "main"; }) || find(doc, function (x) { return x.tag === "body"; }) || doc;
    var titleTag = find(doc, function (x) { return x.tag === "title"; });
    var titleText = titleTag ? textOf(titleTag) : "";
    var titleFirst = clean(titleText.split(/\s+[|•]\s+/)[0]).replace(/ · World Explorer.*$/, "");
    var h1 = find(main, function (x) { return x.tag === "h1"; });
    var h1Text = h1 ? noEmoji(textOf(h1)) : "";
    var title = conf.title || h1Text || titleFirst;
    if (!title) return;
    var metaD = find(doc, function (x) { return x.tag === "meta" && (x.attrs.name || "").toLowerCase() === "description"; });
    var metaK = find(doc, function (x) { return x.tag === "meta" && /^(keywords|search-keywords)$/i.test(x.attrs.name || ""); });
    var desc = metaD ? clean(metaD.attrs.content) : "";
    if (/^Typing games, science experiments, and Pre-Algebra help/.test(desc) && path !== "index.html") desc = "";
    var firstP = find(main, function (x) { return x.tag === "p" && textOf(x).length > 50; });
    if (!desc && CARD_INFO[path]) desc = CARD_INFO[path].d;
    if (!desc && firstP) desc = textOf(firstP);
    var heads = findAll(main, function (x) { return /^h[23]$/.test(x.tag); }).map(function (h) { return noEmoji(textOf(h)); })
      .filter(function (h) { return h && !GENERIC[h.toLowerCase()]; });
    var body = textOf(main, { skip: isNavLike });
    var g = (d.g || []).slice(); (ctx.g || []).forEach(function (x) { if (g.indexOf(x) < 0) g.push(x); });
    var isGameish = noCrawl(path);
    if (isShell(path) || isGameish) return;   // shells and games come from catalogs/cards

    var cats = d.c.slice();
    var ty = "Page";
    if (/^science\/grade-\d\.html$/.test(path)) ty = "Grade overview";
    else if (/^math\/chapter-\d+\.html$/.test(path)) ty = "Lesson";
    else if (/\/index\.html$/.test(path) || path === "index.html") ty = "Department";
    else if (/^science\/[^/]+\.html$/.test(path) && ctx.ch) ty = "Lab & project";
    else if (/^typing\/review\//.test(path)) ty = "Study guide";
    if (/project|lab|eruption|tower|column|wars|iceberg|ocean-floor/i.test(path) && /^science\/[^/]+\.html$/.test(path) && cats.indexOf("projects") < 0) cats.push("projects");

    add({
      t: title, u: path, d: desc, s: ctx.s || d.s, ty: ty, c: cats, g: g, ch: ctx.ch || 0,
      n: ctx.ch ? "Chapter " + ctx.ch + (ctx.chTitle ? ": " + ctx.chTitle : "") : "",
      k: [conf.keywords, metaK ? metaK.attrs.content : "", titleFirst !== title ? titleFirst : "", h1Text !== title ? h1Text : "", ctx.chTitle],
      h: heads.slice(0, 24), x: body.replace(title, ""), xl: 520,
      ic: (CARD_INFO[path] && CARD_INFO[path].ic) || (h1 && iconOf(h1)) || d.icon,
      p: (conf.boost || 1) * (ty === "Department" ? 1.25 : ty === "Grade overview" ? 1.2 : 1.05)
    });

    // ---- sections with an id: page.html#id ----
    var seen = {}, seenTitle = {};
    seenTitle[title.toLowerCase()] = 1;
    if ((CONFIG.noSections || []).indexOf(path) > -1) return;
    findAll(main, function (x) {
      return x.attrs && x.attrs.id && (x.tag === "section" || x.tag === "article" || cls(x, "panel") || /^h[23]$/.test(x.tag));
    }).forEach(function (sec) {
      var id = sec.attrs.id;
      if (seen[id] || /^(main|wing-title|mu-credits|credits|tank|dive-title|gallery-title)$/.test(id)) return;
      var head = /^h[23]$/.test(sec.tag) ? sec : find(sec, function (x) { return /^h[23]$/.test(x.tag); });
      if (!head) return;
      var ht = noEmoji(textOf(head));
      if (!ht || GENERIC[ht.toLowerCase()] || ht.length > 90 || /^picture \d+ of \d+$/i.test(ht) || seenTitle[ht.toLowerCase()]) return;
      seen[id] = 1; seenTitle[ht.toLowerCase()] = 1;
      var holder = /^h[23]$/.test(sec.tag) ? sec.parent : sec;
      var chm = /^chapter-(\d+)$/.exec(id);
      var chNum = chm ? +chm[1] : 0;
      var secTitle = ht, n = "";
      var cm = /^chapter\s*(\d+)\s*[•·:\-–—]\s*(.+)$/i.exec(ht);
      if (cm) { chNum = chNum || +cm[1]; secTitle = cm[2]; n = "Chapter " + cm[1]; }
      var topics = findAll(holder, function (x) { return cls(x, "ch-topics"); }).map(function (ul) { return textOf(ul); });
      var jumpBtn = chNum ? find(doc, function (x) { return x.tag === "a" && x.attrs.href === "#" + id; }) : null;
      var soon = !!(jumpBtn && cls(jumpBtn, "upcoming"));
      var secText = textOf(holder, { skip: isNavLike });
      var isMathTopic = /^math\//.test(path) && cls(sec, "topic");
      add({
        t: secTitle, u: path + "#" + id,
        d: (find(holder, function (x) { return x.tag === "p" && textOf(x).length > 40; }) || { children: [] }).children.length ?
          textOf(find(holder, function (x) { return x.tag === "p" && textOf(x).length > 40; })) : "",
        s: d.s === "Pre-Algebra" ? "Pre-Algebra · " + title : d.s, c: d.c, g: g, ch: chNum, n: n,
        ty: chNum ? (soon ? "Chapter · coming soon" : "Chapter") : isMathTopic ? "Skill & practice" : "Section",
        k: [topics, chNum ? "chapter " + chNum : "", d.s === "Pre-Algebra" ? title : ""],
        h: findAll(holder, function (x) { return /^h[34]$/.test(x.tag) && x !== head; }).map(function (h) { return noEmoji(textOf(h)); })
          .filter(function (h) { return !GENERIC[h.toLowerCase()]; }),
        x: secText.replace(ht, ""), xl: 380,
        ic: iconOf(head) || d.icon, p: chNum ? (soon ? 0.95 : 1.15) : isMathTopic ? 1.05 : 0.92, soon: soon
      });

      // Chapter link lists: Quizlet study guides and lesson videos become results too.
      if (chNum || id === "study-guides") {
        findAll(holder, function (x) { return x.tag === "a" && /^https?:/.test(x.attrs.href || ""); }).forEach(function (a) {
          var href = a.attrs.href, st = find(a, function (x) { return x.tag === "strong"; });
          var small = find(a, function (x) { return x.tag === "small"; });
          var label = noEmoji(st ? textOf(st) : textOf(a));
          if (!label) return;
          if (/quizlet\.com/.test(href)) {
            var sm = small ? textOf(small) : "", qch = chNum || +((/chapter\s*(\d+)/i.exec(label + " " + sm) || [])[1] || 0);
            label = label.replace(/\s*\(Quizlet\)\s*/i, "");
            if (!/study guide/i.test(label)) label = label + " study guide";
            if (!/grade/i.test(label) && d.g && d.g.length === 1) label = d.g[0] + "th Grade Science: " + label;
            add({ t: label, u: href, d: "Quizlet flashcards and practice for " + d.s + (qch ? ", Chapter " + qch : "") + (sm ? " (" + sm + ")" : "") + ".",
              s: d.s, c: ["guides", "science"], g: g, ch: qch, n: qch ? "Chapter " + qch : "", ty: "Study guide · Quizlet",
              k: ["study guide quiz test review flashcards quizlet", secTitle, sm], ic: "📝", p: 1 });
          } else if (/youtu\.?be/.test(href)) {
            add({ t: label, u: href, d: small ? textOf(small) : "Lesson video", s: d.s, c: ["science"], g: g, ch: chNum,
              n: chNum ? "Chapter " + chNum : "", ty: "Lesson video", k: ["video", secTitle], ic: "🎞️", p: 0.9 });
          }
        });
      }
    });
  });

  /* ================= 7. Catalogs ================= */
  function catalog(files, expr) {
    files = files.filter(function (f) { return FILE_SET[f]; });
    if (!files.length) return undefined;
    var v = RT.run(files, expr);
    return v;
  }
  function vocabWords(v) { return (v || []).map(function (p) { return Array.isArray(p) ? p[0] : p; }); }
  var LEVEL = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];

  // ---- Technology Academy ----
  (function () {
    var A = "js/academy/";
    var cat = catalog([A + "departments.js"], "window.AcademyCatalog");
    if (!cat || !cat.DEPARTMENTS) return;
    var detail = {};
    function collect(list, kind) { (list || []).forEach(function (l) { detail[l.id] = { l: l, kind: kind }; }); }
    var coding = catalog([A + "coding/lessons.js"], "window.CodingLessons");
    if (coding) { collect(coding.list, "coding"); collect(coding.bugs, "coding"); }
    var tickets = catalog([A + "repair/tickets.js"], "window.RepairTickets"); if (tickets) collect(tickets.list, "repair");
    var missions = catalog([A + "watford-os/fs.js", A + "watford-os/missions.js"], "window.WatfordMissions"); if (missions) collect(missions.list, "os");
    var sheets = catalog([A + "workspace/sheets-lessons.js"], "window.WS_SHEETS"); if (sheets) collect(sheets.lessons, "ws");
    var slides = catalog([A + "workspace/slides-lessons.js"], "window.WS_SLIDES"); if (slides) collect(slides.lessons, "ws");
    var keys = catalog([A + "keyboarding/exercises.js"], "window.KeyEx"); if (keys) collect(keys.list, "key");
    var ICON = { start: "🚀", keyboarding: "⌨️", docs: "📄", coding: "💻", repair: "🔧", sheets: "📊", slides: "🖼️", desktop: "🖥️",
      studio: "🎨", "video-studio": "🎬", hardware: "🔩", cyber: "🛡️", mail: "✉️", research: "🔎", career: "🏢" };
    var TYPE = { "video-studio": "Video editing lesson", keyboarding: "Typing exercise", docs: "Google Docs challenge", coding: "Coding lesson", repair: "Service ticket",
      sheets: "Sheets lesson", slides: "Slides lesson", desktop: "Mission", start: "Lesson" };
    cat.DEPARTMENTS.forEach(function (dp) {
      var open = dp.status === "open";
      if (!dp.hidden) add({
        t: dp.name, u: open && dp.url ? "typing/" + dp.url : "typing/index.html#ac-dept-" + dp.id,
        d: dp.blurb || (open ? "" : "A new Technology Academy department that is on the way."),
        s: "Technology Academy", c: ["technology"], ty: open ? "Department" : "Department · coming soon",
        k: [(dp.lessons || []).map(function (l) { return l.title; }).slice(0, 30), (dp.links || []).map(function (l) { return l.label; })],
        ic: ICON[dp.id] || "💻", p: open ? 1.3 : 0.7, soon: !open
      });
      if (!open) return;
      (dp.links || []).forEach(function (ln) {
        if (/index\.html$/.test(ln.url) && ln.url === dp.url) return;
        add({ t: ln.label === "Free studio" ? "Free Website Studio" : ln.label, u: "typing/" + ln.url, s: dp.name, c: ["technology"], ty: "Tool", ic: ICON[dp.id] });
      });
      (dp.lessons || []).forEach(function (ls, i) {
        var dt = detail[ls.id] || {}, l = dt.l || {};
        var desc = "", keys2 = [];
        if (dt.kind === "coding") { desc = l.intro; keys2 = [l.objectives, vocabWords(l.vocab)]; }
        else if (dt.kind === "repair") { desc = "Customer says: " + stripTags(l.complaint || "") + " " + (l.intro || ""); keys2 = [l.objectives, vocabWords(l.vocab), l.hints]; }
        else if (dt.kind === "os") { desc = l.task || l.intro; keys2 = [l.objectives, vocabWords(l.vocab), l.client]; }
        else if (dt.kind === "ws") { desc = l.scenario; keys2 = [l.skills, l.project]; }
        else if (dt.kind === "key") { desc = l.how || l.skill; keys2 = [l.skill, l.goal, l.kind]; }
        var num = l.n || (i + 1);
        var label = dp.id === "repair" ? "Ticket " + num : dp.id === "desktop" ? "Mission " + num :
          ls.extra ? "Bug Hunt" : dp.id === "keyboarding" ? "Exercise " + num : "Lesson " + num;
        add({
          t: ls.title, u: "typing/" + ls.url, d: stripTags(desc), s: dp.name, c: dp.id === "docs" ? ["technology", "assignments"] : ["technology"],
          ty: TYPE[dp.id] || "Lesson", n: label + (LEVEL[ls.level] ? " · " + LEVEL[ls.level] : ""),
          k: [keys2, label, dp.id === "repair" ? "repair fix broken troubleshoot computer problem" : ""],
          ic: ICON[dp.id], p: 1
        });
      });
    });
  })();

  // Video assignment routes open the complete reference-film/instructions/rubric card.
  (function () {
    var A = "js/academy/video/", V = catalog([A + "engine.js", A + "assignments.js"], "window.WatfordVideoAssignments");
    if (!V || !V.assignments) return;
    V.assignments.forEach(function (a) {
      add({ t: a.title, u: "typing/academy/video/projects.html?assignment=" + a.id, d: a.objective,
        s: "Video Editing Studio", c: ["technology", "assignments"], ty: "Video assignment",
        n: a.level, k: ["video editing", "film", a.id, a.requirements], ic: "🎬", p: 1 });
    });
  })();

  // ---- Typing Classroom assignments ----
  (function () {
    var list = catalog(["js/typing-assignments.js"], "typeof TYPING_ASSIGNMENTS !== 'undefined' ? TYPING_ASSIGNMENTS : window.TYPING_ASSIGNMENTS");
    (list || []).forEach(function (a) {
      var url = a.link ? "typing/" + a.link : "typing/assignment.html#" + a.id;
      var it = add({
        t: a.title, u: url, d: a.kind || (a.text ? "Typing assignment: " + cut(a.text, 140) : "Typing assignment"),
        s: "Typing Classroom", c: ["assignments", "technology"], ty: "Assignment",
        n: a.seconds ? Math.round(a.seconds / 60) + "-minute timing" : "", k: ["assignment homework classwork typing", a.goal ? "goal" : ""],
        ic: a.link ? "📄" : "⌨️", p: 1.1
      });
      if (it && it.c.indexOf("assignments") < 0) it.c.unshift("assignments");
    });
  })();

  // ---- Science Project Center + STEM Project Center ----
  (function () {
    var pj = catalog(["js/project-center-data.js"], "({ list: PROJECTS, themes: PROJECT_THEMES })");
    if (pj && pj.list) pj.list.forEach(function (p) {
      var th = (p.themes || []).map(function (k) { return pj.themes[k] || {}; });
      add({
        t: p.title, u: "science/project-center.html#project-" + p.id, d: p.summary, s: "Science Project Center",
        c: ["projects", "science"], ty: "Science fair project", n: p.difficulty ? p.difficulty + " project" : "",
        k: [p.keywords, p.category, th.map(function (t) { return t.label; }), p.question, p.supplies, "science fair project experiment"],
        x: [p.investigating, p.independent, p.dependent].join(" "), xl: 300,
        ic: (th[0] && th[0].icon) || "🧪", p: 1
      });
    });
    var st = catalog(["js/stem-projects-data.js"], "({ list: STEM_PROJECTS, cats: STEM_CATEGORIES })");
    if (st && st.list) st.list.forEach(function (p) {
      var th = (p.themes || []).map(function (k) { return st.cats[k] || {}; });
      add({
        t: p.title, u: "science/stem-projects.html#project-" + p.id, d: p.challenge, s: "STEM Project Center",
        c: ["projects", "science"], ty: "STEM challenge", n: p.difficulty ? p.difficulty + " challenge" : "",
        k: [p.keywords, p.category, th.map(function (t) { return t.label; }), p.supplies, "stem engineering design challenge"],
        x: [p.problem, p.mission, p.stem && p.stem.science].join(" "), xl: 300,
        ic: (th[0] && th[0].icon) || "🏗️", p: 1
      });
    });
  })();

  // ---- Science Kit Guide ----
  (function () {
    var kg = catalog(["js/kit-guide-data.js"], "({ kits: KITS, chapters: KIT_CHAPTERS })");
    if (!kg || !kg.chapters) return;
    kg.chapters.forEach(function (c) {
      var names = (c.kits || []).map(function (k) { var kit = kg.kits[k[0]]; return kit ? kit.name : ""; }).filter(Boolean);
      add({
        t: "Science kits: " + c.title, u: "science/kit-guide.html#g" + c.grade + "-ch" + c.ch,
        d: "Kits that go with " + ["", "", "", "", "", "", "6th", "7th", "8th"][c.grade] + " grade Chapter " + c.ch + ": " + names.slice(0, 4).join(", ") + (names.length > 4 ? ", and more." : "."),
        s: "Science Kit Guide", c: ["science"], g: [c.grade], ch: c.ch, ty: "Kit list", n: "Chapter " + c.ch,
        k: [names, "kit kits supplies demo"], ic: c.icon || "🧰", p: 0.85
      });
    });
  })();

  // ---- Science Movie Theater ----
  (function () {
    var films = catalog(["js/science-theater-films.js"], "typeof scienceTheaterFilms !== 'undefined' ? scienceTheaterFilms : undefined");
    (films || []).forEach(function (f) {
      var g = [], ch = 0, cu = f.chapter && f.chapter.url || "";
      var gm = /grade-(\d)\.html#chapter-(\d+)/.exec(cu);
      if (gm) { g = [+gm[1]]; ch = +gm[2]; }
      add({
        t: f.title, u: "science/movie-theater.html#film-" + f.id, d: f.description, s: "Science Movie Theater",
        c: ["movies", "science"], g: g, ch: ch, ty: "Documentary", n: [f.chapter && f.chapter.label, f.runtime, f.rating].filter(Boolean).join(" · "),
        k: [f.topic, f.grade, f.scene && f.scene.title, f.scene && f.scene.question, "movie film documentary video watch"],
        ic: "🎬", p: 1.1
      });
    });
  })();

  // ---- Interactive Solar System ----
  (function () {
    var bodies = catalog(["js/discovery/solar-data.js"], "window.SOLAR_BODIES");
    var missions = catalog(["js/discovery/solar-data.js"], "window.SOLAR_MISSIONS");
    var ART = { sun: "☀️", moon: "🌙", earth: "🌍", saturn: "🪐", jupiter: "🪐", mars: "🔴", pluto: "⚪" };
    (bodies || []).forEach(function (b) {
      add({
        t: b.name, u: "science/solar-system.html?body=" + b.id, d: b.overview, s: "Interactive Solar System", c: ["science"],
        ty: b.kind, k: [b.kind, "planet space solar system astronomy", (b.moons && b.moons.names) || ""],
        ic: ART[b.id] || "🪐", p: 1.1
      });
    });
    (missions || []).forEach(function (m) {
      add({
        t: m.name, u: "science/solar-system.html?body=" + (m.target || "earth") + "#missions", d: m.summary,
        s: "Interactive Solar System", c: ["science"], ty: "Space mission", n: m.status ? m.status + (m.statusDate ? " · " + m.statusDate : "") : "",
        k: [m.type, m.target, "mission spacecraft nasa", m.publisher], ic: "🚀", p: 0.95
      });
    });
  })();

  // ---- World Explorer: countries, territories, states ----
  (function () {
    var R = "history/world-explorer/";
    function json(p) { try { return FILE_SET[p] ? JSON.parse(RT.read(p)) : null; } catch (e) { return null; } }
    ["africa", "asia", "europe", "north-america", "south-america", "oceania", "territories"].forEach(function (f) {
      var d = json(R + "data/countries/" + f + ".json");
      ((d && d.countries) || []).forEach(function (c) {
        var caps = (c.capitals || []).map(function (x) { return x.name; }).filter(Boolean);
        add({
          t: c.name, u: R + "country.html?id=" + c.id, s: "World Explorer", c: ["history"], ic: "🌍",
          ty: c.kind === "country" ? "Country" : "Place",
          d: "Map, flag, facts and photo" + (caps.length ? ". Capital: " + caps.join(", ") : "") + (c.cont ? ". Continent: " + c.cont : "") + ".",
          k: [c.official, c.alt, caps, c.cont, "geography country capital flag map"], p: 1.02
        });
      });
    });
    var us = json(R + "usa/data/states.json");
    if (us) (us.states || []).concat(us.dc || []).forEach(function (s) {
      add({
        t: s.name, u: R + "usa/state.html?id=" + s.id, s: "World Explorer · United States", c: ["history"], ic: "🗺️", ty: "State",
        d: "Map, flag and facts." + (s.capital ? " Capital: " + s.capital.name + "." : "") + (s.nickname ? " Nickname: " + s.nickname + "." : ""),
        k: [s.postal, s.capital && s.capital.name, s.nickname, s.region, "us state geography capital flag map"], p: 1.02
      });
    });
  })();

  // ---- Virtual Science Museum: wings, specimens, gallery cards, dig sites ----
  (function () {
    var M = "js/museum/", R = M + "revamp/";
    var base = [M + "museum-data.js", M + "museum-photos.js", M + "expansion-data.js"];
    var wings = catalog(base, "window.MUSEUM_WINGS") || [];
    var exhibits = catalog(base, "window.MUSEUM_EXHIBITS") || [];
    var links = catalog(base, "window.MUSEUM_SEARCH_LINKS") || [];
    var digSites = catalog(base, "window.MuseumDigSites") || {};
    var WING = {}; wings.forEach(function (w) { WING[w.id] = w; });
    var ICON = { dinosaurs: "🦖", space: "🚀", animals: "🦁", geology: "🪨", oceans: "🐠", plants: "🌱", insects: "🐞", birds: "🦅",
      fossils: "🦴", microscope: "🔬", "physical-science": "⚙️", dig: "⛏️" };

    // Wing pages: add the wing summary, question, and exhibit names as search words.
    wings.forEach(function (w) {
      var tags = exhibits.filter(function (x) { return x.wing === w.id; }).map(function (x) { return [x.title, x.sciName, x.tags]; });
      add({ t: w.title, u: "science/museum/" + w.page, d: w.summary, s: "Virtual Science Museum", c: ["museum", "science"],
        ty: "Museum wing", k: [w.question, tags], ic: ICON[w.id] || w.icon, p: 1.25 });
    });

    // Specimens from each wing's activity and photo gallery.
    var WINGS = [
      { wing: "oceans", file: "oceans-data.js", g: "OCEAN_DIVE", list: "creatures", ref: "creature", anchor: "dive", act: "Deep Dive Expedition", extra: "zones" },
      { wing: "birds", file: "birds-data.js", g: "BIRD_AVIARY", list: "birds", ref: "bird", anchor: "beaks-wings-section", act: "Beaks & Wings" },
      { wing: "dinosaurs", file: "dinosaurs-data.js", g: "DINO_TOUR", list: "exhibits", ref: "ex", anchor: "mu-activity", act: "Flashlight tour" },
      { wing: "animals", file: "animals-data.js", g: "TRAIL_CAM", list: "animals", ref: null, anchor: "trail-cam-section", act: "Trail Cam" },
      { wing: "insects", file: "insects-data.js", g: "BUG_HUNT", list: "bugs", ref: "bug", anchor: "bug-hunt", act: "Bug Hunt" },
      { wing: "fossils", file: "fossils-data.js", g: "FOSSIL_MAKER", list: "types", ref: "type", anchor: "mu-activity", act: "Fossil Maker" },
      { wing: "geology", file: "geology-data.js", g: "ROCK_LAB", list: "rocks", ref: "rock", anchor: "mu-activity", act: "Rock Lab" },
      { wing: "microscope", file: "microscope-data.js", g: "MICROSCOPE_LAB", list: "slides", ref: null, anchor: "mu-activity", act: "Microscope workbench", also: "reference" },
      { wing: "physical-science", file: "physical-science-data.js", g: "PHYSICS_PLAYGROUND", list: "rooms", ref: "room", anchor: "mu-activity", act: "Chain-reaction playground" },
      { wing: "plants", file: "plants-data.js", g: "GROW_LAB", list: "pages", ref: null, anchor: "mu-activity", act: "Grow Lab" },
      { wing: "space", file: "space-data.js", g: "SPACE_LANDER", list: "features", ref: null, anchor: "mu-activity", act: "Space lander", extra: "worlds" },
      { wing: "dig", file: "dig-data.js", g: "DIG_GALLERY", list: null, ref: null, anchor: "site-briefing", act: "Virtual Dig Kit", page: "dig.html" }
    ];
    WINGS.forEach(function (W) {
      var data = catalog(base.concat([R + W.file]), "window." + W.g);
      if (!data) return;
      var w = WING[W.wing] || { title: "Virtual Dig Kit", page: W.page };
      var page = "science/museum/" + (W.page || w.page);
      var dname = w.title;
      var specs = W.list ? data[W.list] : [];
      if (specs && !Array.isArray(specs)) specs = Object.keys(specs).map(function (k) { var o = specs[k]; o.id = o.id || k; return o; });
      specs = specs || [];
      var byId = {}; specs.forEach(function (s) { byId[s.id] = s; });
      var shown = {};
      function spec(s, url, extraKeys) {
        var name = s.name || s.title || s.label;
        if (!name) return;
        var key = name.toLowerCase();
        if (shown[key]) return;
        shown[key] = 1;
        var facts = s.facts || s.notes || [];
        add({
          t: name, u: url, d: facts[0] || s.fact || s.intro || s.idea || s.summary || "",
          s: "Virtual Science Museum · " + dname, c: ["museum", "science"], ty: "Museum specimen",
          n: s.sci && s.sci !== name ? s.sci : "",
          k: [s.sci, s.tag, s.group, s.zone, s.family, s.kind, s.label, s.clue, extraKeys, W.act],
          x: facts.slice(1).join(" "), xl: 300, ic: ICON[W.wing] || "🏛️", p: 0.98
        });
      }
      (data.gallery || []).forEach(function (gi) {
        var target = W.ref && gi[W.ref] && byId[gi[W.ref]];
        spec(target ? Object.assign({}, target, { facts: target.facts || gi.facts }) : gi, page + "#" + gi.id, gi.tag);
      });
      (W.also && data[W.also] || []).forEach(function (r) { spec(r, page + "#" + r.id, r.tag); });
      specs.forEach(function (s) { spec(s, page + "#" + W.anchor); });
      (W.extra && data[W.extra] || []).forEach(function (z) {
        spec({ name: z.name, facts: [z.fact || z.intro || z.short || ""], tag: z.range || z.place }, page + "#" + W.anchor);
      });
    });

    // The museum's own curated links (dig sites, field journal, …)
    links.forEach(function (l) {
      add({ t: l.title, u: "science/museum/" + l.href, d: l.summary, s: "Virtual Science Museum", c: ["museum", "science"],
        ty: "Museum activity", k: [l.tags, WING[l.wing] && WING[l.wing].title], ic: ICON[l.wing] || "🏛️", p: 1 });
    });
    Object.keys(digSites).forEach(function (k) {
      var s = digSites[k];
      add({ t: s.name, u: "science/museum/dig.html?site=" + k + "#site-briefing", d: s.prompt, s: "Virtual Science Museum · Virtual Dig Kit",
        c: ["museum", "science"], ty: "Excavation site", k: [s.setting, s.evidence, "dig excavation fossil site paleontology"], ic: "⛏️", p: 0.95 });
    });
  })();

  // ---- Arcade + Typing games (from hub-page cards and the "Game of the Week" list) ----
  (function () {
    var weekly = catalog(["js/discovery/games-data.js"], "window.GAMES") || [];
    var W = {}; weekly.forEach(function (g) { W[g.path] = g; });
    PAGES.forEach(function (pg) {
      if (!/^(arcade\/index|typing\/games|typing\/index)\.html$/.test(pg.path)) return;
      findAll(pg.doc, function (x) { return x.tag === "article" || cls(x, "panel"); }).forEach(function (card) {
        var titleGroup = find(card, function (x) { return cls(x, "game-feature"); }) || card;
        var head = find(titleGroup, function (x) { return /^h[23]$/.test(x.tag); });
        var a = card.tag === "a" ? card : find(card, function (x) { return x.tag === "a" && /games\//.test(x.attrs.href || ""); });
        if (!head || !a || !a.attrs.href) return;
        var u = pagePart(resolve(pg.path, a.attrs.href));
        if (!/^typing\/games\//.test(u) || excluded(u) || !FILE_SET[u]) return;
        var name = noEmoji(textOf(head)).replace(/^new game:\s*/i, ""), gconf = CONFIG.games[u] || {}, wk = W[u] || {};
        if (!name || GENERIC[name.toLowerCase()] || /more typing games/i.test(name)) return;
        var p = find(card, function (x) { return x.tag === "p" && !cls(x, "ac-note") && textOf(x).length > 30; });
        var note = find(card, function (x) { return cls(x, "ac-note"); });
        var typing = /^typing\/games\/[^/]+\.html$/.test(u);
        add({
          t: wk.title || name, u: u, d: (p ? textOf(p) : "") || wk.teaser || "", s: typing ? "Typing Games" : "Arcade",
          c: typing ? ["games", "technology"] : ["games"], ty: typing ? "Typing game" : "Free-time game",
          note: gconf.note || "", k: [gconf.keywords, wk.category, note ? textOf(note) : "", name !== wk.title ? name : ""],
          ic: iconOf(head) || (typing ? "⌨️" : "🎮"), p: gconf.boost || (typing ? 1 : 1.1), rec: !typing
        });
      });
    });
  })();

  // ---- Typing review guides: add their vocabulary words ----
  (function () {
    PAGES.forEach(function (pg) {
      if (!/^typing\/review\//.test(pg.path) || !BY_URL[pg.path]) return;
      var m = /src="[^"]*(js\/reviews\/[^"?]+)/.exec(pg.src);
      if (!m) return;
      var r = catalog([m[1]], "window.REVIEW");
      if (r && r.terms) BY_URL[pg.path].k = words([BY_URL[pg.path].k, r.terms.map(function (t) { return t[0]; })]);
    });
  })();

  /* ================= 8. Final touches ================= */
  // Games pages linked from card lists get their notes even if found another way.
  Object.keys(CONFIG.games).forEach(function (u) {
    var it = BY_URL[u]; if (!it) return;
    var gc = CONFIG.games[u];
    it.note = it.note || gc.note || "";
    if (gc.keywords && it.k.indexOf(gc.keywords) < 0) it.k = words([it.k, gc.keywords]);
  });
  Object.keys(CONFIG.pages).forEach(function (u) {
    var it = BY_URL[u]; if (!it) return;
    if (CONFIG.pages[u].keywords && it.k.indexOf(CONFIG.pages[u].keywords) < 0) it.k = words([it.k, CONFIG.pages[u].keywords]);
  });
  // "Recently added" flag from the home page list.
  RECENT.forEach(function (r) { var it = BY_URL[r.url]; if (it) it.isNew = true; });

  // Stable order: departments first, then by address.
  ITEMS.forEach(function (it, i) { it._o = i; });
  ITEMS.sort(function (a, b) { return (b.p - a.p) || (a._o - b._o); });

  // Compact output: drop empty fields.
  var out = ITEMS.map(function (it, i) {
    var o = { i: i, t: it.t, u: it.u };
    if (it.d) o.d = it.d;
    if (it.s) o.s = it.s;
    if (it.ty) o.ty = it.ty;
    if (it.n) o.n = it.n;
    if (it.c.length) o.c = it.c;
    if (it.g.length) o.g = it.g.sort();
    if (it.ch) o.ch = it.ch;
    if (it.k) o.k = it.k;
    if (it.h) o.h = it.h;
    if (it.x) o.x = it.x;
    if (it.ic) o.ic = it.ic;
    if (it.p !== 1) o.p = Math.round(it.p * 100) / 100;
    if (it.note) o.note = it.note;
    if (it.soon) o.soon = 1;
    if (it.rec) o.rec = 1;
    if (it.ext) o.ext = 1;
    if (it.isNew) o.nw = 1;
    var al = (CONFIG.pages[it.u] || {}).aliases;
    if (al && al.length) o.a = al;
    return o;
  });

  var suggestions = CONFIG.suggestions.filter(function (s) { return BY_URL[s.url]; });
  [6, 8, 7].forEach(function (g) {
    var c = CURRENT[g];
    if (!c) return;
    var sec = BY_URL[c.page + "#chapter-" + c.ch];
    if (sec) suggestions.unshift({ label: g + "th Grade: " + sec.t, url: sec.u, icon: sec.ic || "🔬", hint: "Current science chapter" });
  });

  var counts = {};
  out.forEach(function (o) { (o.c && o.c.length ? o.c : ["general"]).forEach(function (c) { counts[c] = (counts[c] || 0) + 1; }); });

  var payload = {
    format: 1,
    count: out.length,
    counts: counts,
    synonyms: CONFIG.synonyms,
    suggestions: suggestions,
    recent: RECENT.slice(0, 6),
    items: out
  };
  // Version = fingerprint of the content, so the file only changes when the site does.
  var body = JSON.stringify(payload.items) + JSON.stringify(payload.synonyms) + JSON.stringify(payload.suggestions);
  var h = 2166136261;
  for (var ci = 0; ci < body.length; ci++) { h ^= body.charCodeAt(ci); h = Math.imul(h, 16777619) >>> 0; }
  payload.version = h.toString(36);

  var json = JSON.stringify(payload);
  if (IS_NODE) {
    RT.write("search-index.json", json + "\n");
    RT.log("search-index.json: " + out.length + " results, " + Math.round(json.length / 1024) + " KB, version " + payload.version);
    RT.log(JSON.stringify(counts));
  } else {
    RT.write("search-index.json", json);
  }
})();
