/* =========================================================
   Daily cards: Game of the Week + Joke of the Day (home page)
   and Science Fact of the Day (Science page).
   Each card fills itself only if its box is on the page and its
   data loaded. The words live in the *-data.js files next to this one.
   All text is added as plain text (never as HTML).
   Preview another date:  index.html?date=2026-12-07
   ========================================================= */
(function () {
  "use strict";
  const Cal = window.ClassroomCalendar;
  if (!Cal) return;

  const ROOT = typeof SITE_ROOT !== "undefined" ? SITE_ROOT : "";

  // A test/preview date from the address bar (?date=YYYY-MM-DD). Only changes what's shown.
  const previewDate = (function () {
    try {
      const d = new URLSearchParams(location.search).get("date");
      return d && Cal.isDateKey(d) ? d : null;
    } catch (e) { return null; }
  })();
  function today() { return previewDate || Cal.todayKey(); }

  /* ---------- small helpers ---------- */
  // Same-site paths only: letters, numbers, - _ . / and no "..", no "//", no "http:".
  function safePath(p, exts) {
    if (typeof p !== "string" || !p) return false;
    if (!/^[A-Za-z0-9][A-Za-z0-9_\-\/.]*$/.test(p)) return false;
    if (p.indexOf("..") !== -1 || p.indexOf("//") !== -1) return false;
    return new RegExp("\\.(" + exts + ")$", "i").test(p);
  }
  // A page, optionally with "?name=value" and/or "#section" on the end.
  const isPage = function (p) {
    if (typeof p !== "string") return false;
    const q = p.match(/^([^?]*)\?[A-Za-z0-9_-]+=[A-Za-z0-9_-]+(#.*)?$/);
    if (q) p = q[1] + (q[2] || "");
    else if (p.indexOf("?") !== -1) return false;
    const parts = p.split("#");
    if (parts.length > 2 || (parts.length === 2 && !/^[A-Za-z0-9_-]+$/.test(parts[1]))) return false;
    return safePath(parts[0], "html");
  };
  const isImage = function (p) { return safePath(p, "jpg|jpeg|png|webp|svg"); };
  const isText = function (s) { return typeof s === "string" && s.trim().length > 0; };
  const isId = function (s) { return typeof s === "string" && /^[a-z0-9-]+$/.test(s); };

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function prettyDate(key, opts) {
    const n = Cal.dayNumber(key);
    return new Date(n * 86400000).toLocaleDateString("en-US",
      Object.assign({ timeZone: "UTC" }, opts || { weekday: "long", month: "long", day: "numeric" }));
  }

  /* ================= GAME OF THE WEEK ================= */
  function gamePool() {
    const seen = {};
    return (Array.isArray(window.GAMES) ? window.GAMES : []).filter(function (g) {
      if (!g || g.enabled !== true || !isId(g.id) || seen[g.id]) return false;
      if (!isText(g.title) || !isText(g.teaser) || !isPage(g.path)) return false;
      if (g.thumb && !isImage(g.thumb)) g.thumb = "";
      seen[g.id] = true;
      return true;
    });
  }

  // Returns the game for a date, or null if there are no eligible games.
  function pickGame(key, pool) {
    if (!pool.length) return null;
    const overrides = Array.isArray(window.GAME_OVERRIDES) ? window.GAME_OVERRIDES : [];
    for (let i = 0; i < overrides.length; i++) {
      const o = overrides[i];
      if (!o || o.enabled === false || !Cal.isDateKey(o.start)) continue;
      let end = o.end;
      if (end == null) {
        if (!Cal.isMonday(o.start)) continue;               // one-week overrides must start on Monday
        end = Cal.keyFromDay(Cal.dayNumber(o.start) + 6);
      } else if (!Cal.isDateKey(end) || end < o.start) continue;
      if (key < o.start || key > end) continue;
      const g = pool.find(function (x) { return x.id === o.game; });
      if (g) return { game: g, override: true };
    }
    return { game: pool[Cal.mod(Cal.weekIndex(key), pool.length)], override: false };
  }

  function renderGame(box, key) {
    const body = box.querySelector(".df-body");
    const pool = gamePool();
    const pick = pickGame(key, pool);
    body.textContent = "";
    box.hidden = false;

    if (!pick) {
      body.append(el("p", "", "Pick a free-time game in the Arcade once your work is done."));
      const a = el("a", "btn", "Browse the Arcade");
      a.href = ROOT + "arcade/index.html";
      body.append(a);
      return;
    }
    const g = pick.game;
    const wrap = el("div", "df-game");

    const shot = el("div", "df-game-shot");
    if (g.thumb) {
      const img = new Image(480, 270);
      img.src = ROOT + g.thumb;
      img.alt = g.alt || "";
      img.loading = "lazy";
      img.decoding = "async";
      img.addEventListener("error", function () {
        shot.textContent = "";
        shot.classList.add("df-noimg");
        shot.append(el("span", "", g.title));
      });
      shot.append(img);
    } else {
      shot.classList.add("df-noimg");
      shot.append(el("span", "", g.title));
    }

    const info = el("div", "df-game-info");
    info.append(el("p", "df-when", "Week of " + prettyDate(Cal.mondayOf(key), { month: "long", day: "numeric" })));
    info.append(el("h3", "df-game-title", g.title));
    if (isText(g.category)) info.append(el("p", "df-tag", g.category));
    info.append(el("p", "", g.teaser));
    if (isText(g.input)) {
      const note = el("p", "df-note");
      note.append(el("strong", "", "How to play: "), document.createTextNode(g.input));
      info.append(note);
    }
    const actions = el("p", "df-actions");
    const play = el("a", "btn df-play", "Play " + g.title);
    play.href = ROOT + g.path;
    const arcade = el("a", "btn ghost", "Browse the Arcade");
    arcade.href = ROOT + "arcade/index.html";
    actions.append(play, arcade);
    info.append(actions);

    wrap.append(shot, info);
    body.append(wrap);
  }

  /* ================= JOKE OF THE DAY ================= */
  function jokePool() {
    const seen = {};
    return (Array.isArray(window.JOKES) ? window.JOKES : []).filter(function (j) {
      if (!j || j.approved !== true || !isId(j.id) || seen[j.id]) return false;
      if (!isText(j.setup) || !isText(j.punchline)) return false;
      seen[j.id] = true;
      return true;
    });
  }
  function jokeIndex(key, pool) {
    const overrides = Array.isArray(window.JOKE_OVERRIDES) ? window.JOKE_OVERRIDES : [];
    for (let i = 0; i < overrides.length; i++) {
      const o = overrides[i];
      if (!o || o.date !== key) continue;
      const at = pool.findIndex(function (j) { return j.id === o.joke; });
      if (at > -1) return at;
    }
    return Cal.mod(Cal.dayIndex(key), pool.length);
  }

  function renderJoke(box, key) {
    const body = box.querySelector(".df-body");
    const pool = jokePool();
    if (!pool.length) return;   // keep the plain backup joke already in the page
    const todayIdx = jokeIndex(key, pool);
    let bonus = 0;               // 0 = today's joke, 1+ = bonus jokes

    body.textContent = "";
    box.hidden = false;
    const label = el("p", "df-when");
    const live = el("div", "df-joke");
    live.setAttribute("aria-live", "polite");
    const setup = el("p", "df-joke-setup");
    const det = el("details", "df-punch");
    const sum = el("summary", "", "Reveal punchline");
    const punch = el("p", "df-punchline");
    det.append(sum, punch);
    live.append(setup);

    const controls = el("p", "df-actions");
    const more = el("button", "btn small ghost", "Another joke");
    more.type = "button";
    const back = el("button", "btn small ghost", "Back to today's joke");
    back.type = "button";
    back.hidden = true;
    controls.append(more, back);
    if (pool.length < 2) more.hidden = true;

    function show() {
      const j = pool[Cal.mod(todayIdx + bonus, pool.length)];
      label.textContent = bonus === 0 ? prettyDate(key) : "Bonus joke " + bonus + " (today's joke stays the same)";
      setup.textContent = j.setup;
      punch.textContent = j.punchline;
      det.open = false;
      back.hidden = bonus === 0;
    }
    more.addEventListener("click", function () {
      bonus = bonus + 1 >= pool.length ? 1 : bonus + 1;
      show();
    });
    back.addEventListener("click", function () { bonus = 0; show(); more.focus(); });

    body.append(label, live, det, controls);
    show();
  }

  /* ================= SCIENCE FACT OF THE DAY ================= */
  function factPool() {
    const sources = window.FACT_SOURCES || {};
    const seen = {};
    return (Array.isArray(window.SCIENCE_FACTS) ? window.SCIENCE_FACTS : []).filter(function (f) {
      if (!f || f.enabled === false || !isId(f.id) || seen[f.id]) return false;
      if (!isText(f.title) || !isText(f.fact) || !Array.isArray(f.sources) || !f.sources.length) return false;
      // every listed source must exist and use a secure web address
      const ok = f.sources.every(function (sid) {
        const s = sources[sid];
        return s && isText(s.title) && isText(s.publisher) && /^https:\/\/[^\s"'<>]+$/.test(s.url || "");
      });
      if (!ok) return false;
      if (f.related && !(isPage(f.related.path) && isText(f.related.label))) f.related = null;
      seen[f.id] = true;
      return true;
    });
  }
  function factIndex(key, pool) {
    const overrides = Array.isArray(window.FACT_OVERRIDES) ? window.FACT_OVERRIDES : [];
    for (let i = 0; i < overrides.length; i++) {
      const o = overrides[i];
      if (!o || o.date !== key) continue;
      const at = pool.findIndex(function (f) { return f.id === o.fact; });
      if (at > -1) return at;
    }
    return Cal.mod(Cal.dayIndex(key), pool.length);
  }

  function renderFact(box, key) {
    const body = box.querySelector(".df-body");
    const pool = factPool();
    if (!pool.length) { box.hidden = true; return; }
    const f = pool[factIndex(key, pool)];
    const sources = window.FACT_SOURCES;

    body.textContent = "";
    const top = el("p", "df-when");
    top.append(document.createTextNode(prettyDate(key)));
    if (isText(f.category)) { top.append(document.createTextNode(" • ")); top.append(el("span", "df-tag", f.category)); }
    body.append(top);
    body.append(el("h3", "df-fact-title", f.title));
    body.append(el("p", "df-fact", f.fact));
    if (isText(f.question)) {
      const q = el("p", "df-question");
      q.append(el("strong", "", "Think about it: "), document.createTextNode(f.question));
      body.append(q);
    }
    if (f.related) {
      const rel = el("p", "df-actions");
      const a = el("a", "btn small ghost", "Explore more: " + f.related.label);
      a.href = ROOT + f.related.path;
      rel.append(a);
      body.append(rel);
    }
    const src = el("p", "df-source");
    src.append(document.createTextNode(f.sources.length > 1 ? "Sources: " : "Source: "));
    f.sources.forEach(function (sid, i) {
      const s = sources[sid];
      if (i) src.append(document.createTextNode("; "));
      const a = el("a", "", s.title);
      a.href = s.url;
      a.target = "_blank";
      a.rel = "noopener";
      src.append(a, document.createTextNode(" (" + s.publisher + ")"));
    });
    body.append(src);
    box.hidden = false;
  }

  /* ---------- run ---------- */
  function renderAll(key) {
    const game = document.getElementById("game-of-week");
    const joke = document.getElementById("joke-of-day");
    const fact = document.getElementById("fact-of-day");
    try { if (game) renderGame(game, key); } catch (e) { /* keep the plain backup content */ }
    try { if (joke) renderJoke(joke, key); } catch (e) { /* keep the plain backup content */ }
    try { if (fact) renderFact(fact, key); } catch (e) { fact.hidden = true; }
  }
  renderAll(today());
  if (!previewDate) Cal.watch(renderAll);

  // For testing: lets a test page ask what would show on any date.
  window.__daily = {
    gameFor: function (k) { const p = pickGame(k, gamePool()); return p && p.game.id; },
    jokeFor: function (k) { const p = jokePool(); return p.length ? p[jokeIndex(k, p)].id : null; },
    factFor: function (k) { const p = factPool(); return p.length ? p[factIndex(k, p)].id : null; },
    render: renderAll
  };
})();
