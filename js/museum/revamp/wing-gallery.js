/* Shared photo gallery for the revamped museum wings.
   Real photos + short facts, a zoom view, and the wing's source list.
   WingGallery.render(container, items) where each item is
   { id, title, sci, tag, tagColor, photo, extra, facts, sources }.
   WingGallery.credits(list, sourceIds, heroPhotoId) fills the Sources panel. */
(function () {
  "use strict";
  const PHOTO_DIR = "../../images/science/museum/photos/";
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function link(text, url) {
    const a = el("a", "", text);
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    return a;
  }
  function photoCredit(ph) {
    const p = el("p", "wg-credit");
    p.append(link(ph.author || "Photo source", ph.source), " · ");
    if (ph.licenseUrl) p.append(link(ph.license, ph.licenseUrl)); else p.append(ph.license || "");
    if (ph.changes) p.append(" · " + ph.changes);
    return p;
  }

  let viewer = null;
  function zoom(ph, title) {
    if (!viewer) {
      viewer = el("dialog", "wg-viewer");
      document.body.append(viewer);
      viewer.addEventListener("click", function (e) { if (e.target === viewer) viewer.close(); });
    }
    viewer.textContent = "";
    const close = el("button", "wg-viewer-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close photo");
    close.addEventListener("click", function () { viewer.close(); });
    const img = el("img");
    img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || title;
    viewer.append(close, img, el("p", "wg-viewer-title", title + " · " + ph.name), photoCredit(ph));
    viewer.showModal();
  }

  function render(box, items) {
    const PHOTOS = window.MUSEUM_PHOTOS || {};
    const SOURCES = window.MUSEUM_SOURCES || {};
    box.textContent = "";
    items.forEach(function (it, i) {
      const ph = PHOTOS[it.photo];
      const card = el("article", "wg-card" + (i % 5 === 0 ? " wg-wide" : ""));
      card.id = it.id;
      card.tabIndex = -1;
      if (ph) {
        const btn = el("button", "wg-photo");
        btn.type = "button";
        btn.setAttribute("aria-label", "Zoom in on the photo: " + it.title);
        const img = el("img");
        img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || it.title; img.loading = "lazy";
        btn.append(img, el("span", "wg-zoom", "🔍"));
        btn.addEventListener("click", function () { zoom(ph, it.title); });
        card.append(btn);
      }
      const body = el("div", "wg-body");
      if (it.tag) {
        const tag = el("span", "wg-tag", it.tag);
        if (it.tagColor) tag.style.background = it.tagColor;
        body.append(tag);
      }
      body.append(el("h3", "", it.title));
      if (it.sci) body.append(el("p", "wg-sci", it.sci));
      const ul = el("ul", "wg-facts");
      (it.facts || []).forEach(function (f) { ul.append(el("li", "", f)); });
      body.append(ul);
      const extra = it.extra && PHOTOS[it.extra];
      if (extra) {
        const mini = el("button", "wg-extra");
        mini.type = "button";
        const im = el("img"); im.src = PHOTO_DIR + extra.file; im.alt = ""; im.loading = "lazy";
        mini.append(im, el("span", "", "Close-up: " + extra.name));
        mini.addEventListener("click", function () { zoom(extra, it.title); });
        body.append(mini);
      }
      if (ph) body.append(photoCredit(ph));
      const src = el("p", "wg-source");
      let first = true;
      (it.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · "); first = false;
        src.append(link(s.title, s.url), " (" + s.publisher + ")");
      });
      body.append(src);
      card.append(body);
      box.append(card);
    });
    // jump to a gallery card from the address, e.g. oceans.html#anglerfish
    function showHash() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
      if (!/^[a-z0-9-]+$/.test(id)) return;
      const t = box.querySelector("#" + id);
      if (!t) return;
      box.querySelectorAll(".is-target").forEach(function (n) { n.classList.remove("is-target"); });
      t.classList.add("is-target");
      t.scrollIntoView({ block: "center" });
      t.focus({ preventScroll: true });
    }
    window.addEventListener("hashchange", showHash);
    setTimeout(showHash, 0);
    // pictures above the card change the layout as they load, so jump again once the page is ready
    if (document.readyState !== "complete") window.addEventListener("load", function () { setTimeout(showHash, 50); }, { once: true });
  }

  function credits(list, sourceIds, heroPhotoId) {
    const SOURCES = window.MUSEUM_SOURCES || {};
    const PHOTOS = window.MUSEUM_PHOTOS || {};
    const seen = {};
    sourceIds.forEach(function (sid) {
      if (seen[sid] || !SOURCES[sid]) return;
      seen[sid] = 1;
      const s = SOURCES[sid], li = el("li");
      li.append(link(s.title, s.url), " (" + s.publisher + ")");
      list.append(li);
    });
    const hero = PHOTOS[heroPhotoId];
    if (hero) {
      const p = el("p", "", "Header photo · " + hero.name + " · ");
      p.append(link(hero.author, hero.source), " · " + hero.license);
      list.after(p);
    }
  }

  window.WingGallery = { render, credits, zoom };
}());
