/* =========================================================
   Mr. Watford's Website — the search bar in the header
   Added to every page by js/site.js (one shared component).
   • Wide screens: a search field next to Mr. Watford's name.
   • Narrower screens and phones: a magnifying-glass button
     that opens a full search panel.
   • Ctrl+K (Windows/Chromebook) or ⌘K (Mac) jumps to search,
     except while typing in a box or when a page uses the keys itself.
   Recent searches stay on this device only (localStorage key
   "mrw-search-recent"); nothing is ever sent anywhere.
   ========================================================= */
(function () {
  "use strict";
  var S = window.SiteSearch;
  var host = document.querySelector(".site-header .header-inner");
  if (!S || !host || document.querySelector(".wsx")) return;

  var ROOT = S.root, esc = S.esc;
  var isMac = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent || "");
  var compactMQ = window.matchMedia("(max-width: 1139px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var PAGE_SIZE = 7;
  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.6 15.6L21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  /* ---------- build the pieces ---------- */
  var root = document.createElement("div");
  root.className = "wsx";
  root.innerHTML =
    '<button type="button" class="wsx-trigger" aria-label="Search the website" aria-haspopup="dialog" aria-expanded="false">' + ICON + "</button>" +
    '<div class="wsx-shell" id="wsx-shell">' +
      '<form class="wsx-form" role="search" action="' + esc(ROOT) + 'search.html" method="get">' +
        '<span class="wsx-icon">' + ICON + "</span>" +
        '<label class="sr-only" for="wsx-q">Search Mr. Watford’s website</label>' +
        '<input id="wsx-q" class="wsx-input" name="q" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
          'enterkeyhint="search" maxlength="120" title="Search Mr. Watford’s website (" + (isMac ? "⌘K" : "Ctrl+K") + ")" placeholder="Search Mr. Watford’s website..." role="combobox" ' +
          'aria-autocomplete="list" aria-expanded="false" aria-controls="wsx-list" aria-describedby="wsx-hint">' +
        '<button type="button" class="wsx-clear" aria-label="Clear search" hidden><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button>' +
        '<kbd class="wsx-kbd" aria-hidden="true">' + (isMac ? "⌘K" : "Ctrl K") + "</kbd>" +
        '<button type="button" class="wsx-close">Close</button>' +
      "</form>" +
      '<div class="wsx-panel" id="wsx-panel" hidden>' +
        '<div class="wsx-filters" role="group" aria-label="Show only"></div>' +
        '<div class="wsx-scroll"><div class="wsx-body"></div></div>' +
      "</div>" +
      '<p class="sr-only" id="wsx-hint">Results appear as you type. Use the up and down arrow keys to choose one, then press Enter.</p>' +
      '<p class="sr-only" id="wsx-status" role="status" aria-live="polite"></p>' +
    "</div>" +
    '<div class="wsx-backdrop" hidden></div>';

  var brand = host.querySelector(".brand");
  if (brand && brand.nextSibling) host.insertBefore(root, brand.nextSibling); else host.appendChild(root);

  host.classList.add("has-search");
  var trigger = root.querySelector(".wsx-trigger"), shell = root.querySelector(".wsx-shell");
  var form = root.querySelector(".wsx-form"), input = root.querySelector(".wsx-input");
  var clearBtn = root.querySelector(".wsx-clear"), closeBtn = root.querySelector(".wsx-close");
  var panel = root.querySelector(".wsx-panel"), filtersEl = root.querySelector(".wsx-filters");
  var body = root.querySelector(".wsx-body"), scroller = root.querySelector(".wsx-scroll");
  var status = root.querySelector("#wsx-status"), backdrop = root.querySelector(".wsx-backdrop");

  var cat = "", active = -1, options = [], open = false, overlay = false, lastQuery = null, timer = 0, statusTimer = 0;

  /* ---------- loading the index the first time it's needed ---------- */
  var loading = false, loadFailed = false;
  function warm() {
    if (S.isReady() || loading || loadFailed) return;
    loading = true;
    S.load().then(function () { loading = false; if (open) render(true); })
      .catch(function () { loading = false; loadFailed = true; if (open) render(true); });
  }
  root.addEventListener("pointerenter", warm);
  input.addEventListener("focus", warm);
  trigger.addEventListener("pointerdown", warm);

  /* ---------- opening and closing ---------- */
  function setOpen(on) {
    if (on === open) return;
    open = on;
    root.classList.toggle("is-open", on);
    document.documentElement.classList.toggle("wsx-on", on);
    panel.hidden = !on;
    input.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) { render(true); }
    else { setActive(-1); }
  }
  function openOverlay() {
    overlay = true;
    root.classList.add("is-overlay");
    trigger.setAttribute("aria-expanded", "true");
    shell.setAttribute("role", "dialog");
    shell.setAttribute("aria-modal", "true");
    shell.setAttribute("aria-label", "Search");
    backdrop.hidden = false;
    document.documentElement.classList.add("wsx-lock");
    setOpen(true);
    input.focus();
  }
  function closeAll(restore) {
    setOpen(false);
    if (overlay) {
      overlay = false;
      root.classList.remove("is-overlay");
      trigger.setAttribute("aria-expanded", "false");
      shell.removeAttribute("role"); shell.removeAttribute("aria-modal"); shell.removeAttribute("aria-label");
      backdrop.hidden = true;
      document.documentElement.classList.remove("wsx-lock");
      if (restore !== false) trigger.focus();
    }
  }
  function focusSearch() {
    warm();
    if (compactMQ.matches) openOverlay();
    else { input.focus(); input.select(); setOpen(true); }
  }

  trigger.addEventListener("click", function () { overlay ? closeAll() : openOverlay(); });
  closeBtn.addEventListener("click", function () { closeAll(); });
  backdrop.addEventListener("click", function () { closeAll(); });
  input.addEventListener("focus", function () { if (!compactMQ.matches || overlay) setOpen(true); });
  input.addEventListener("click", function () { setOpen(true); });
  document.addEventListener("pointerdown", function (e) {
    if (open && !overlay && !root.contains(e.target)) setOpen(false);
  });
  root.addEventListener("focusout", function () {
    setTimeout(function () {
      if (!root.contains(document.activeElement) && !overlay) setOpen(false);
    }, 0);
  });
  var onMQ = function () { if (!compactMQ.matches && overlay) closeAll(false); };
  if (compactMQ.addEventListener) compactMQ.addEventListener("change", onMQ); else if (compactMQ.addListener) compactMQ.addListener(onMQ);

  /* ---------- typing ---------- */
  input.addEventListener("input", function () {
    clearBtn.hidden = !input.value;
    root.classList.toggle("has-text", !!input.value);
    setOpen(true);
    clearTimeout(timer);
    timer = setTimeout(function () { cat = ""; render(false); }, 70);
  });
  clearBtn.addEventListener("click", function () {
    input.value = ""; clearBtn.hidden = true; root.classList.remove("has-text");
    cat = ""; input.focus(); render(true);
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (active > -1 && options[active]) { follow(options[active]); return; }
    var q = input.value.trim();
    if (!q) return;
    S.recent.add(q);
    location.href = ROOT + "search.html?q=" + encodeURIComponent(q) + (cat ? "&cat=" + cat : "");
  });

  /* ---------- keyboard inside the search box ---------- */
  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open) setOpen(true);
      if (!options.length) return;
      e.preventDefault();
      var n = options.length;
      setActive(e.key === "ArrowDown" ? (active + 1) % n : (active <= 0 ? n - 1 : active - 1));
    } else if (e.key === "Escape") {
      e.preventDefault();
      if (overlay) closeAll();
      else if (open) setOpen(false);
      else if (input.value) { input.value = ""; clearBtn.hidden = true; root.classList.remove("has-text"); }
      else input.blur();
    } else if (e.key === "Home" && active > -1) { e.preventDefault(); setActive(0); }
    else if (e.key === "End" && active > -1) { e.preventDefault(); setActive(options.length - 1); }
  });
  // Keep Tab inside the search panel while it covers the page (small screens).
  shell.addEventListener("keydown", function (e) {
    if (!overlay) return;
    if (e.key === "Escape" && e.target !== input) { e.preventDefault(); closeAll(); return; }
    if (e.key !== "Tab") return;
    var f = Array.prototype.filter.call(shell.querySelectorAll("button, input, a[href]"), function (el) {
      return el.offsetParent !== null && !el.hidden && el.tabIndex !== -1;
    });
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  /* ---------- Ctrl+K / ⌘K anywhere on the page ---------- */
  window.addEventListener("keydown", function (e) {
    if (e.defaultPrevented || e.altKey || e.shiftKey) return;
    if (!(isMac ? e.metaKey : e.ctrlKey) || (e.key || "").toLowerCase() !== "k") return;
    var t = e.target;
    if (t !== input && t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || (t.closest && t.closest(".CodeMirror, [contenteditable], canvas")))) return;
    if (document.body.hasAttribute("data-no-search-shortcut")) return;
    e.preventDefault();
    if (document.activeElement === input && !overlay) { input.blur(); setOpen(false); return; }
    focusSearch();
  });
  // Other scripts (for example a game's pause menu) can open search with: window.openSiteSearch()
  window.openSiteSearch = focusSearch;

  /* ---------- the list of choices ---------- */
  function setActive(i) {
    if (options[active]) { options[active].classList.remove("is-active"); options[active].setAttribute("aria-selected", "false"); }
    active = i;
    var o = options[i];
    if (o) {
      o.classList.add("is-active"); o.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", o.id);
      var r = o.getBoundingClientRect(), sr = scroller.getBoundingClientRect();
      if (r.top < sr.top) scroller.scrollTop -= sr.top - r.top + 6;
      else if (r.bottom > sr.bottom) scroller.scrollTop += r.bottom - sr.bottom + 6;
    } else input.removeAttribute("aria-activedescendant");
  }
  function follow(opt) {
    var a = opt.querySelector("a"), b = opt.querySelector("button");
    if (opt.dataset.query != null) { input.value = opt.dataset.query; input.dispatchEvent(new Event("input")); input.focus(); return; }
    if (input.value.trim()) S.recent.add(input.value);
    if (a) a.click(); else if (b) b.click();
  }
  body.addEventListener("click", function (e) {
    var li = e.target.closest && e.target.closest("[role=option]");
    if (!li) return;
    if (li.dataset.query != null) { e.preventDefault(); follow(li); return; }
    if (input.value.trim()) S.recent.add(input.value);
  });
  body.addEventListener("mousemove", function (e) {
    var li = e.target.closest && e.target.closest("[role=option]");
    if (li && options.indexOf(li) > -1 && options.indexOf(li) !== active) setActive(options.indexOf(li));
  });

  function announce(text) {
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { status.textContent = text; }, 450);
  }

  /* ---------- drawing the panel ---------- */
  var uid = 0;
  function option(inner, cls, extra) {
    uid++;
    return '<li role="option" aria-selected="false" id="wsx-o' + uid + '" class="wsx-opt ' + (cls || "") + '"' + (extra || "") + ">" + inner + "</li>";
  }
  function resultOpt(rec) {
    return option('<a class="wsx-item" tabindex="-1" ' + S.linkAttrs(rec.it) + ">" + S.itemHTML(rec) + "</a>");
  }
  function shortcuts() {
    var list = [["🔬", "Science Lab", "science/index.html"], ["💻", "Technology Academy", "typing/index.html"], ["➗", "Pre-Algebra", "math/index.html"],
      ["🏛️", "Virtual Museum", "science/museum/index.html"], ["🕹️", "Arcade", "arcade/index.html"]];
    return '<div class="wsx-shortcuts">' + list.map(function (s) {
      return '<a href="' + esc(ROOT + s[2]) + '"><span aria-hidden="true">' + s[0] + "</span>" + esc(s[1]) + "</a>";
    }).join("") + "</div>";
  }

  function render(force) {
    var q = input.value.trim();
    if (!force && q === lastQuery && cat === render.cat) return;
    lastQuery = q; render.cat = cat;
    options = []; active = -1; input.removeAttribute("aria-activedescendant");
    uid = 0;
    if (!S.isReady()) {
      filtersEl.innerHTML = "";
      warm();
      body.innerHTML = loadFailed ?
        '<div class="wsx-empty"><p><strong>Search couldn’t load.</strong> <button type="button" class="wsx-link" data-search-retry>Try again</button> or pick a classroom:</p>' + shortcuts() + "</div>" :
        '<p class="wsx-loading"><span class="wsx-spin" aria-hidden="true"></span> Getting the search ready…</p>';
      if (loadFailed) announce("Search couldn’t load. Try again or pick a classroom.");
      return;
    }
    if (!q) return renderStart();
    var r = S.search(q, { cat: cat });
    renderFilters(r);
    var html = "";
    var fixes = Object.keys(r.fixes);
    if (fixes.length && r.total) {
      html += '<p class="wsx-note">Showing results for <strong>' + esc(fixes.reduce(function (s, k) { return s.replace(new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), r.fixes[k]); }, q)) + "</strong></p>";
    }
    if (r.total) {
      html += '<ul class="wsx-list" id="wsx-list" role="listbox" aria-label="Search results">' + r.results.slice(0, PAGE_SIZE).map(resultOpt).join("") +
        option('<a class="wsx-all" tabindex="-1" href="' + esc(ROOT + "search.html?q=" + encodeURIComponent(q) + (cat ? "&cat=" + cat : "")) + '">' +
          "See all " + r.total + " result" + (r.total === 1 ? "" : "s") + " for “" + esc(q) + "” <span aria-hidden=\"true\">→</span></a>", "wsx-opt-all") + "</ul>";
      announce(r.total + (r.total === 1 ? " result" : " results") + (cat ? " in " + S.catLabel[cat] : "") + ". Use the arrow keys to choose one.");
    } else {
      html += '<div class="wsx-empty"><p><strong>We couldn’t find an exact match.</strong> Try searching for another word or explore one of our classrooms!</p>';
      if (fixes.length) html += '<p>Did you mean <button type="button" class="wsx-link" data-try="' + esc(r.fixes[fixes[0]]) + '">' + esc(r.fixes[fixes[0]]) + "</button>?</p>";
      if (cat) html += '<p><button type="button" class="wsx-link" data-cat="">Search all categories instead</button></p>';
      html += "</div>";
      if (r.related.length) {
        html += '<p class="wsx-sec">Partly matching</p><ul class="wsx-list" id="wsx-list" role="listbox" aria-label="Partly matching results">' +
          r.related.slice(0, 4).map(resultOpt).join("") + "</ul>";
      } else html += '<ul id="wsx-list" role="listbox" aria-label="Search results" hidden></ul>';
      html += shortcuts();
      announce("No exact matches." + (r.related.length ? " " + r.related.length + " partly matching results." : ""));
    }
    body.innerHTML = html;
    options = Array.prototype.slice.call(body.querySelectorAll("[role=option]"));
    scroller.scrollTop = 0;
  }
  render.cat = "";

  function renderFilters(r) {
    var cats = S.categories.filter(function (c) { return r.counts[c.id]; });
    if (cats.length < 2 && !cat) { filtersEl.innerHTML = ""; filtersEl.hidden = true; return; }
    filtersEl.hidden = false;
    var all = cat ? S.search(r.query).total : r.total;
    filtersEl.innerHTML = '<button type="button" class="wsx-chip" data-cat="" aria-pressed="' + (!cat) + '">All <span>' + all + "</span></button>" +
      cats.map(function (c) {
        return '<button type="button" class="wsx-chip" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + esc(c.label) + " <span>" + r.counts[c.id] + "</span></button>";
      }).join("");
  }
  filtersEl.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-cat]");
    if (!b) return;
    cat = b.getAttribute("data-cat");
    render(true);
    var again = filtersEl.querySelector('[data-cat="' + cat + '"]');
    if (again) again.focus();
  });
  body.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-try], [data-cat], [data-search-retry], .wsx-clear-recent");
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute("data-search-retry")) { loadFailed = false; input.focus(); render(true); return; }
    if (t.classList.contains("wsx-clear-recent")) { S.recent.clear(); render(true); input.focus(); return; }
    if (t.hasAttribute("data-try")) { input.value = t.getAttribute("data-try"); clearBtn.hidden = false; root.classList.add("has-text"); }
    cat = t.getAttribute("data-cat") || "";
    render(true); input.focus();
  });

  function group(id, title, inner, cls) {
    return '<div role="group" aria-labelledby="' + id + '" class="wsx-group"><p class="wsx-sec" id="' + id + '" role="presentation">' + title + "</p>" +
      '<ul class="wsx-list ' + (cls || "") + '" role="none">' + inner + "</ul></div>";
  }
  function renderStart() {
    filtersEl.innerHTML = ""; filtersEl.hidden = true;
    var data = S.data() || {}, groups = "";
    var rec = S.recent.get();
    if (rec.length) {
      groups += group("wsx-g-recent", "Recent searches", rec.map(function (q) {
        return option('<span class="wsx-item wsx-item-sm"><span class="wsx-ic sm" aria-hidden="true">🕘</span><span class="wsx-title">' + esc(q) + "</span></span>", "", ' data-query="' + esc(q) + '"');
      }).join(""));
    }
    var sug = (data.suggestions || []).slice(0, 10);
    if (sug.length) {
      groups += group("wsx-g-sug", "Popular places", sug.map(function (s) {
        return option('<a class="wsx-item wsx-item-sm" tabindex="-1" href="' + esc(ROOT + s.url) + '"><span class="wsx-ic sm" aria-hidden="true">' + esc(s.icon || "⭐") + '</span><span class="wsx-main"><span class="wsx-title">' + esc(s.label) + "</span>" +
          (s.hint ? '<span class="wsx-meta">' + esc(s.hint) + "</span>" : "") + "</span></a>");
      }).join(""), "wsx-grid");
    }
    var news = (data.recent || []).slice(0, 4);
    if (news.length) {
      groups += group("wsx-g-new", "Recently added", news.map(function (s) {
        return option('<a class="wsx-item wsx-item-sm" tabindex="-1" href="' + esc(ROOT + s.url) + '"><span class="wsx-ic sm" aria-hidden="true">' + esc(s.ic || "✨") + '</span><span class="wsx-title">' + esc(s.label) + '</span><span class="wsx-badge new">New</span></a>');
      }).join(""));
    }
    body.innerHTML = '<div role="listbox" id="wsx-list" aria-label="Search suggestions">' + groups + "</div>" +
      '<div class="wsx-foot-row"><p class="wsx-tip">Press <kbd>" + (isMac ? "⌘K" : "Ctrl K") + "</kbd> on any page to search. Try a topic (<em>volcano</em>), a class (<em>8th grade chapter 6</em>), or a question (<em>computer won’t turn on</em>).</p>' +
      (rec.length ? '<button type="button" class="wsx-link wsx-clear-recent">Clear recent searches</button>' : "") + "</div>";
    options = Array.prototype.slice.call(body.querySelectorAll("[role=option]"));
  }

  // Fill in the box on the results page so the two always agree.
  try {
    if (/\/search\.html$/.test(location.pathname)) {
      var q0 = new URLSearchParams(location.search).get("q");
      if (q0) { input.value = q0; clearBtn.hidden = false; root.classList.add("has-text"); }
    }
  } catch (e) { /* ignore */ }

  if (reduceMotion.matches) root.classList.add("wsx-still");
})();
