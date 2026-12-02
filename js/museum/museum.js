/* =========================================================
   Virtual Science Museum — lobby + wing pages
   Content: js/museum/museum-data.js   Art: js/museum/museum-art.js
   Activities and checks: js/museum/activities.js
   Styles: css/museum.css (museum pages only)
   Lobby:  <body data-museum="lobby">
   Wing:   <body data-museum="wing" data-wing="dinosaurs">
   All text is added as plain text. Nothing is saved except the last
   lobby search, kept for this browser tab only (sessionStorage).
   ========================================================= */
(function () {
  "use strict";
  const WINGS = window.MUSEUM_WINGS || [], EXHIBITS = window.MUSEUM_EXHIBITS || [];
  const ANIMALS = window.MUSEUM_ANIMALS || [], SOURCES = window.MUSEUM_SOURCES || {};
  const ART = window.MuseumArt || { svg: function () { return ""; } };
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const EXHIBIT_PHOTOS = window.MUSEUM_EXHIBIT_PHOTOS || {};
  const mode = document.body.dataset.museum;
  const wingById = {};
  WINGS.forEach(function (w) { wingById[w.id] = w; });

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function photoImage(photo) {
    const img = el("img");
    img.src = "../../images/science/museum/photos/" + photo.file;
    img.alt = photo.alt;
    img.loading = "lazy";
    img.decoding = "async";
    return img;
  }
  function photoCredit(photo) {
    const credit = el("span", "mu-photo-credit");
    const source = el("a", "", photo.author);
    source.href = photo.source;
    credit.append(source, " · ");
    const license = el(photo.licenseUrl ? "a" : "span", "", photo.license);
    if (photo.licenseUrl) license.href = photo.licenseUrl;
    credit.append(license, " · " + photo.changes);
    return credit;
  }
  function sourceLinks(ids) {
    const p = el("p", "mu-src");
    p.append(document.createTextNode(ids.length > 1 ? "Sources: " : "Source: "));
    ids.forEach(function (sid, i) {
      const s = SOURCES[sid];
      if (!s || !/^https:\/\//.test(s.url)) return;
      if (i) p.append(document.createTextNode("; "));
      const a = el("a", "", s.title);
      a.href = s.url; a.target = "_blank"; a.rel = "noopener";
      p.append(a, document.createTextNode(" (" + s.publisher + ")"));
    });
    return p;
  }
  function store(key, val) { try { sessionStorage.setItem(key, val); } catch (e) { /* private window: fine */ } }
  function recall(key) { try { return sessionStorage.getItem(key) || ""; } catch (e) { return ""; } }
  const LIVE = el("p", "sr-only");
  LIVE.setAttribute("aria-live", "polite");
  document.body.append(LIVE);
  function announce(t) { LIVE.textContent = ""; setTimeout(function () { LIVE.textContent = t; }, 30); }
  window.MuseumUI = { el: el, sourceLinks: sourceLinks, announce: announce, art: ART,
    photos: PHOTOS, photoImage: photoImage, photoCredit: photoCredit };

  /* Search text for an exhibit or animal (title, scientific name, tags, wing). */
  function searchItems() {
    const items = EXHIBITS.map(function (x) {
      const w = wingById[x.wing] || {};
      return { kind: "exhibit", id: x.id, title: x.title, sci: x.sciName || "", wing: x.wing, summary: x.summary, art: x.art,
        href: w.page + "#" + x.id, hay: [x.title, x.sciName, (x.tags || []).join(" "), x.summary, w.title].join(" ").toLowerCase() };
    });
    (window.MUSEUM_SEARCH_LINKS || []).forEach(function (entry) {
      items.push(Object.assign({ kind: "activity", hay: [entry.title, entry.summary, entry.tags].join(" ").toLowerCase() }, entry));
    });
    ANIMALS.forEach(function (a) {
      const g = (window.MUSEUM_GROUPS || {})[a.group] || "";
      items.push({ kind: "animal", id: a.id, title: a.name, sci: a.sciName, wing: "animals", summary: a.fact, art: a.art,
        href: "animals.html#animal-" + a.id,
        hay: [a.name, a.sciName, g, a.groupDetail, (a.habitats || []).join(" "), (a.adaptations || []).join(" "), "animal", a.fact].join(" ").toLowerCase() });
    });
    return items;
  }

  /* =========================================================
     LOBBY
     ========================================================= */
  function lobby() {
    // Directory search
    const form = document.getElementById("mu-search");
    const q = document.getElementById("mu-q");
    const wingSel = document.getElementById("mu-wing");
    const results = document.getElementById("mu-results");
    const count = document.getElementById("mu-count");
    WINGS.forEach(function (w) { wingSel.append(new Option(w.title, w.id)); });
    const items = searchItems();
    let showAll = false;

    function run(push) {
      const text = q.value.trim().toLowerCase();
      const words = text.split(/\s+/).filter(Boolean);
      const wing = wingSel.value;
      const hits = items.filter(function (it) {
        if (wing && it.wing !== wing) return false;
        return words.every(function (wd) { return it.hay.indexOf(wd) > -1; });
      });
      results.textContent = "";
      const browsing = Boolean(text || wing || showAll);
      if (browsing) hits.forEach(function (it) {
        const li = el("li", "mu-result");
        li.style.setProperty("--wing", (wingById[it.wing] || {}).color);
        const a = el("a", "mu-result-link");
        a.href = it.href;
        const t = el("span", "mu-result-text");
        t.append(el("strong", "", it.title));
        if (it.sci && it.sci !== it.title) t.append(el("em", "", it.sci));
        t.append(el("span", "", it.summary), el("small", "", (wingById[it.wing] || {}).title || ""));
        a.append(t);
        li.append(a);
        results.append(li);
      });
      const what = (text ? " for \"" + q.value.trim() + "\"" : "") + (wing ? " in " + wingById[wing].title : "");
      count.textContent = !browsing ? hits.length + " exhibits in the directory. Search to narrow your results." : hits.length ? hits.length + (hits.length === 1 ? " exhibit" : " exhibits") + what + "." :
        "No exhibits found" + what + ". Try a shorter word, check the spelling, or choose \"All wings.\"";
      document.getElementById("mu-empty").hidden = hits.length > 0;
      // Keep the search in the address so Back/refresh returns to it.
      try {
        const u = new URL(location.href);
        text ? u.searchParams.set("q", q.value.trim()) : u.searchParams.delete("q");
        wing ? u.searchParams.set("wing", wing) : u.searchParams.delete("wing");
        history.replaceState(null, "", u);
        store("museum-lobby", u.search + "#directory");
      } catch (e) { /* ignore */ }
      if (push) announce(count.textContent);
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); run(true); });
    q.addEventListener("input", function () { run(false); });
    wingSel.addEventListener("change", function () { run(true); });
    document.getElementById("mu-reset").addEventListener("click", function () {
      q.value = ""; wingSel.value = ""; showAll = true; run(true); q.focus();
    });
    try {
      const p = new URLSearchParams(location.search);
      q.value = (p.get("q") || "").slice(0, 60);
      if (wingById[p.get("wing")]) wingSel.value = p.get("wing");
    } catch (e) { /* defaults */ }
    run(false);
  }

  /* =========================================================
     WING PAGE
     ========================================================= */
  function wingPage() {
    const wid = document.body.dataset.wing;
    const w = wingById[wid];
    if (!w) return;
    document.documentElement.style.setProperty("--wing", w.color);

    // Back to museum keeps the last lobby search (this tab only)
    document.querySelectorAll("[data-back-museum]").forEach(function (a) {
      const saved = recall("museum-lobby");
      if (/^\?[A-Za-z0-9_%=&+.\-]*#directory$/.test(saved)) a.href = "index.html" + saved;
    });

    const grid = document.getElementById("mu-exhibits");
    const mine = EXHIBITS.filter(function (x) { return x.wing === wid || (x.alsoIn || []).indexOf(wid) > -1; });
    const allSources = {};
    mine.forEach(function (x) {
      const card = el("article", "mu-exhibit");
      card.id = x.id;
      card.tabIndex = -1;
      const pic = el("div", "mu-exhibit-art");
      const photos = (EXHIBIT_PHOTOS[x.id] || []).map(function (id) { return PHOTOS[id]; });
      if (photos.length === 1) {
        pic.classList.add("mu-specimen-photo");
        pic.append(photoImage(photos[0]));
      } else if (photos.length > 1) {
        pic.classList.add("mu-photo-grid");
        photos.forEach(function (photo) {
          const fig = el("figure", "mu-photo-tile");
          const caption = el("figcaption");
          caption.append(el("strong", "", photo.name), photoCredit(photo));
          fig.append(photoImage(photo), caption);
          pic.append(fig);
        });
      } else if (x.photo) {
        const img = el("img");
        img.src = x.photo; img.alt = x.alt || ""; img.loading = "lazy";
        pic.append(img);
      } else if (x.art) pic.innerHTML = ART.svg(x.art, 220);
      const label = el("p", "mu-art-label", x.interpretation ? "Reconstruction: an artist's best picture based on fossils" : "Drawing made for this museum");
      const body = el("div", "mu-exhibit-body");
      body.append(el("h3", "", x.title));
      if (x.sciName && x.sciName !== x.title) body.append(el("p", "mu-sci", x.sciName));
      body.append(el("p", "mu-summary", x.summary));
      const see = el("p", "mu-see");
      see.append(el("strong", "", "See it: "), document.createTextNode(x.see));
      body.append(see);
      if (x.facts && x.facts.length) {
        const ul = el("ul", "mu-facts");
        x.facts.forEach(function (f) { ul.append(el("li", "", f)); });
        body.append(ul);
      }
      const ex = el("p", "mu-explain");
      ex.append(el("strong", "", "Explain it: "), document.createTextNode(x.explain));
      body.append(ex);
      if (x.link && /^[A-Za-z0-9_\-\/.?=#]+$/.test(x.link.path) && x.link.path.indexOf("//") < 0) {
        const a = el("a", "btn small", x.link.label);
        a.href = x.link.path;
        const p = el("p", "mu-related");
        p.append(a);
        body.append(p);
      }
      const tags = el("ul", "mu-tags");
      tags.setAttribute("aria-label", "Topics");
      (x.tags || []).forEach(function (t) { tags.append(el("li", "", t)); });
      body.append(tags, sourceLinks(x.sources || []));
      (x.sources || []).forEach(function (s) { allSources[s] = true; });
      if (pic.childNodes.length) {
        card.append(pic);
        if (photos.length === 1) {
          const photo = photos[0];
          const caption = el("p", "mu-art-label");
          caption.append(photo.name + " · ", photoCredit(photo));
          card.append(caption);
        } else if (!photos.length) {
          card.append(x.photo ? el("p", "mu-art-label", x.credit || "Specimen image") : label);
        }
      }
      card.append(body);
      grid.append(card);
    });

    // Activities and checks for this wing
    if (window.MuseumActivities && window.MuseumActivities[wid]) {
      try { window.MuseumActivities[wid](document.getElementById("mu-activity"), allSources); }
      catch (e) { document.getElementById("mu-activity").append(el("p", "mu-note", "This activity couldn't load. The exhibits above still work.")); }
    }
    if (window.MuseumChecks && window.MuseumChecks[wid]) buildCheck(document.getElementById("mu-check"), window.MuseumChecks[wid]);

    // Credits for the whole wing
    const credits = document.getElementById("mu-credits");
    const hero = document.querySelector("[data-hero-photo]");
    const heroPhoto = hero && PHOTOS[hero.dataset.heroPhoto];
    if (heroPhoto) {
      const heroCredit = el("p", "", "Gallery header photo · " + heroPhoto.name + " · ");
      heroCredit.append(photoCredit(heroPhoto));
      credits.after(heroCredit);
    }
    Object.keys(allSources).forEach(function (sid) {
      const s = SOURCES[sid];
      if (!s) return;
      const li = el("li"), a = el("a", "", s.title);
      a.href = s.url; a.target = "_blank"; a.rel = "noopener";
      li.append(a, document.createTextNode(" (" + s.publisher + ")"));
      credits.append(li);
    });

    // Jump to an exhibit from the address (#tyrannosaurus) and highlight it
    function showHash() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (error) { return; }
      if (!/^[a-z0-9-]+$/.test(id)) return;
      const t = document.getElementById(id);
      if (!t) return;
      document.querySelectorAll(".mu-exhibit.is-target, .mu-animal.is-target").forEach(function (n) { n.classList.remove("is-target"); });
      t.classList.add("is-target");
      t.scrollIntoView({ block: "start" });
      if (t.tabIndex === -1) t.focus({ preventScroll: true });
    }
    window.addEventListener("hashchange", showHash);
    setTimeout(showHash, 0);
  }

  /* ---------- a short check with feedback (no score penalty) ---------- */
  function buildCheck(box, questions) {
    if (!box) return;
    let done = 0;
    const cue = el("p", "mu-done");
    cue.setAttribute("aria-live", "polite");
    questions.forEach(function (qq, qi) {
      const fs = el("fieldset", "mu-q");
      fs.append(el("legend", "", (qi + 1) + ". " + qq.q));
      const name = "q-" + box.id + "-" + qi;
      qq.choices.forEach(function (c, ci) {
        const lab = el("label", "mu-choice");
        const inp = el("input");
        inp.type = "radio"; inp.name = name; inp.value = String(ci);
        lab.append(inp, el("span", "", c));
        fs.append(lab);
      });
      const btn = el("button", "btn small", "Check");
      btn.type = "button";
      const fb = el("p", "mu-feedback");
      fb.setAttribute("aria-live", "polite");
      let solved = false;
      btn.addEventListener("click", function () {
        const picked = fs.querySelector("input:checked");
        if (!picked) { fb.textContent = "Pick an answer first."; fb.className = "mu-feedback"; return; }
        const right = Number(picked.value) === qq.answer;
        fb.className = "mu-feedback " + (right ? "is-right" : "is-wrong");
        fb.textContent = (right ? "✓ Yes! " : "✗ Not quite. ") + (right ? qq.why : (qq.hint || qq.why) + " Try again.");
        if (right && !solved) {
          solved = true; done++;
          if (done === questions.length) {
            cue.textContent = "🎉 You finished this wing's check. Nice thinking!";
            const progress = window.MuseumProgress;
            const category = document.body.dataset.wing;
            if (progress && category) {
              progress.save({ wingChecks: { ...progress.read().wingChecks, [category]: true } });
            }
          }
        }
      });
      fs.append(btn, fb);
      box.append(fs);
    });
    box.append(cue);
  }

  if (mode === "lobby") lobby();
  if (mode === "wing") wingPage();
  window.__museum = { searchItems: searchItems };
})();
