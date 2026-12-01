/* =========================================================
   Interactive Solar System (science/solar-system.html)
   Numbers and words: js/discovery/solar-data.js
   Styles: css/solar-system.css (only loaded on this page)
   Everything is drawn here with SVG — no 3D engine, no images
   from other websites, nothing saved or sent anywhere.
   Direct links:  solar-system.html?body=saturn#compare
   ========================================================= */
(function () {
  "use strict";
  const BODIES = window.SOLAR_BODIES, SOURCES = window.SOLAR_SOURCES || {};
  const app = document.getElementById("ss-app");
  if (!app || !Array.isArray(BODIES) || !BODIES.length) return;   // the plain page still works

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const byId = {};
  BODIES.forEach(function (b) { byId[b.id] = b; });
  const EARTH = byId.earth;
  const PLANETS = BODIES.filter(function (b) { return b.orbitAu; });   // things that orbit the Sun (planets + Pluto)

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function num(n, digits) {
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: digits || 0, maximumFractionDigits: digits || 0 });
  }
  function round(n, d) { const p = Math.pow(10, d); return Math.round(n * p) / p; }
  const KM_TO_MI = 0.621371;
  const live = el("p", "sr-only");
  live.setAttribute("aria-live", "polite");
  app.append(live);
  function announce(text) { live.textContent = ""; setTimeout(function () { live.textContent = text; }, 30); }

  /* ---------- measurement wording (the same definitions everywhere) ---------- */
  const NA = "Doesn't apply";
  const fmt = {
    diameter: function (b) { return num(b.diameterKm) + " km (" + num(b.diameterKm * KM_TO_MI) + " mi)"; },
    distance: function (b) {
      if (b.distanceMkm == null) return b.distanceNote || NA;
      if (b.distanceMkm < 1) return num(b.distanceMkm * 1e6, 0) + " km (" + num(b.distanceMkm * 1e6 * KM_TO_MI, 0) + " mi) from " + (b.distanceFrom || "the Sun");
      return num(b.distanceMkm, 1) + " million km (" + num(b.distanceMkm * KM_TO_MI, 1) + " million mi)" + (b.distanceFrom ? " from " + b.distanceFrom : "");
    },
    orbit: function (b) {
      if (b.orbitDays == null) return b.orbitNote || NA;
      const days = num(b.orbitDays, b.orbitDays < 1000 ? 1 : 0) + " Earth days";
      if (b.orbitsAround) return days + " to go around " + b.orbitsAround;
      return days + " (" + num(b.orbitDays / 365.25, b.orbitDays < 3650 ? 2 : 1) + " Earth years)";
    },
    hours: function (h) {
      const a = Math.abs(h);
      return num(a, 1) + " hours" + (a >= 48 ? " (" + num(a / 24, 1) + " Earth days)" : "");
    },
    rotation: function (b) {
      if (b.rotationHrs == null) return NA;
      return fmt.hours(b.rotationHrs) + (b.rotationHrs < 0 ? ", spinning backward" : "") + (b.rotationNote ? " (" + b.rotationNote + ")" : "");
    },
    day: function (b) { return b.dayHrs == null ? (b.dayNote || NA) : fmt.hours(b.dayHrs); },
    gravity: function (b) {
      return num(b.gravity, 1) + " m/s² (" + num(b.gravity / EARTH.gravity, 2) + " × Earth's)" + (b.gravityNote ? ", " + b.gravityNote : "");
    },
    temp: function (b) {
      if (b.tempC == null) return b.tempNote || NA;
      return num(b.tempC) + " °C (" + num(b.tempC * 9 / 5 + 32) + " °F)" + (b.tempNote ? ", " + b.tempNote : "");
    },
    moons: function (b) {
      if (b.moons == null) return NA;
      return b.moons.length ? "Some of them: " + b.moons.join(", ") : "None";
    }
  };
  const ROWS = [
    ["Kind of object", function (b) { return b.kind; }],
    ["Diameter (width through the middle)", fmt.diameter],
    ["Average distance from the Sun", fmt.distance],
    ["One year (one trip around the Sun)", fmt.orbit],
    ["One spin, compared with the stars (rotation)", fmt.rotation],
    ["One solar day (noon to noon)", fmt.day],
    ["Gravity", fmt.gravity],
    ["Average temperature", fmt.temp],
    ["Moons", fmt.moons],
    ["Rings", function (b) { return b.rings ? "Yes" : "No"; }]
  ];

  /* =========================================================
     PLANET ART (drawn for this page — not photographs)
     ========================================================= */
  let artCount = 0;
  function art(b, r) {
    const p = "a" + (artCount++) + "-";
    const shade = '<circle r="' + r + '" fill="url(#' + p + 'sh)"/>';
    const defs = '<defs><radialGradient id="' + p + 'sh" cx="35%" cy="30%" r="75%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.5"/></radialGradient>' +
      '<clipPath id="' + p + 'clip"><circle r="' + r + '"/></clipPath>';
    function ball(c1, c2) {
      return '<radialGradient id="' + p + 'g" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient></defs><circle r="' + r + '" fill="url(#' + p + 'g)"/>';
    }
    function bands(cols, list) {
      return '<g clip-path="url(#' + p + 'clip)">' + list.map(function (y, i) {
        return '<rect x="' + (-r) + '" y="' + (y * r) + '" width="' + (2 * r) + '" height="' + (r * 0.16) + '" fill="' + cols[i % cols.length] + '" opacity=".75"/>';
      }).join("") + "</g>";
    }
    const s = r / 50;
    switch (b.art) {
      case "sun":
        return '<defs><radialGradient id="' + p + 'glow"><stop offset=".6" stop-color="#ffcf4a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf4a" stop-opacity="0"/></radialGradient>' +
          '<radialGradient id="' + p + 'g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffd34a"/><stop offset="1" stop-color="#f08a24"/></radialGradient></defs>' +
          '<circle r="' + (r * 1.35) + '" fill="url(#' + p + 'glow)"/><circle r="' + r + '" fill="url(#' + p + 'g)"/>';
      case "mercury":
        return defs + ball("#d6d0c8", "#6f675e") + '<g fill="#5f584f" opacity=".45"><circle cx="' + (-18 * s) + '" cy="' + (-10 * s) + '" r="' + (8 * s) + '"/><circle cx="' + (15 * s) + '" cy="' + (12 * s) + '" r="' + (11 * s) + '"/><circle cx="' + (6 * s) + '" cy="' + (-25 * s) + '" r="' + (5 * s) + '"/></g>' + shade;
      case "venus":
        return defs + ball("#fbeec4", "#c9944a") + '<g clip-path="url(#' + p + 'clip)" fill="none" stroke="#e7c27c" stroke-width="' + (6 * s) + '" opacity=".7"><path d="M' + (-50 * s) + ' ' + (-12 * s) + 'q' + (30 * s) + ' ' + (-16 * s) + ' ' + (60 * s) + ' 0t' + (60 * s) + ' 0"/><path d="M' + (-50 * s) + ' ' + (14 * s) + 'q' + (30 * s) + ' ' + (-14 * s) + ' ' + (60 * s) + ' 0t' + (60 * s) + ' 0"/></g>' + shade;
      case "earth":
        return defs + ball("#5aa7f0", "#1b4a96") + '<g clip-path="url(#' + p + 'clip)" fill="#4caf50"><path d="M' + (-30 * s) + ' ' + (-30 * s) + 'c' + (12 * s) + ' ' + (-8 * s) + ' ' + (26 * s) + ' ' + (-2 * s) + ' ' + (24 * s) + ' ' + (10 * s) + 's' + (-8 * s) + ' ' + (18 * s) + ' ' + (-20 * s) + ' ' + (20 * s) + 's' + (-14 * s) + ' ' + (-18 * s) + ' ' + (-4 * s) + ' ' + (-30 * s) + 'z"/><path d="M' + (8 * s) + ' ' + (4 * s) + 'c' + (14 * s) + ' ' + (-4 * s) + ' ' + (28 * s) + ' ' + (6 * s) + ' ' + (22 * s) + ' ' + (22 * s) + 's' + (-18 * s) + ' ' + (20 * s) + ' ' + (-26 * s) + ' ' + (6 * s) + 's' + (-6 * s) + ' ' + (-24 * s) + ' ' + (4 * s) + ' ' + (-28 * s) + 'z"/></g><g fill="#fff" opacity=".8"><ellipse cx="' + (5 * s) + '" cy="' + (-38 * s) + '" rx="' + (22 * s) + '" ry="' + (5 * s) + '"/><ellipse cx="' + (-12 * s) + '" cy="' + (30 * s) + '" rx="' + (16 * s) + '" ry="' + (4 * s) + '"/></g>' + shade;
      case "moon":
        return defs + ball("#f1f1ef", "#8d8d8a") + '<g fill="#7d7d79" opacity=".45"><circle cx="' + (-14 * s) + '" cy="' + (-12 * s) + '" r="' + (10 * s) + '"/><circle cx="' + (18 * s) + '" cy="' + (8 * s) + '" r="' + (7 * s) + '"/><circle cx="' + (-4 * s) + '" cy="' + (24 * s) + '" r="' + (6 * s) + '"/></g>' + shade;
      case "mars":
        return defs + ball("#f39a66", "#9c3a1a") + '<g fill="#7a2c12" opacity=".45"><path d="M' + (-35 * s) + ' ' + (5 * s) + 'q' + (20 * s) + ' ' + (-14 * s) + ' ' + (45 * s) + ' ' + (-2 * s) + 'q' + (-10 * s) + ' ' + (14 * s) + ' ' + (-45 * s) + ' ' + (2 * s) + 'z"/><circle cx="' + (20 * s) + '" cy="' + (22 * s) + '" r="' + (8 * s) + '"/></g><ellipse cy="' + (-44 * s) + '" rx="' + (16 * s) + '" ry="' + (5 * s) + '" fill="#fff" opacity=".85"/>' + shade;
      case "jupiter":
        return defs + ball("#f3dcbc", "#b9895c") + bands(["#c98a5a", "#e2b98c", "#a8714a"], [-0.62, -0.32, -0.05, 0.22, 0.5]) + '<ellipse cx="' + (16 * s) + '" cy="' + (22 * s) + '" rx="' + (11 * s) + '" ry="' + (6 * s) + '" fill="#c0563a"/>' + shade;
      case "saturn": {
        const ring = function (half) {
          return '<path d="M' + (-r * 2.1) + ' 0a' + (r * 2.1) + ' ' + (r * 0.5) + ' 0 0 ' + (half ? 1 : 0) + ' ' + (r * 4.2) + ' 0" fill="none" stroke="#d9c08a" stroke-width="' + (r * 0.32) + '" opacity=".9"/>' +
            '<path d="M' + (-r * 1.75) + ' 0a' + (r * 1.75) + ' ' + (r * 0.4) + ' 0 0 ' + (half ? 1 : 0) + ' ' + (r * 3.5) + ' 0" fill="none" stroke="#f1e2b8" stroke-width="' + (r * 0.16) + '" opacity=".9"/>';
        };
        return defs + '<g transform="rotate(-14)">' + ring(false) + "</g>" + ball("#f8e6b4", "#c9a259").replace("</defs>", "</defs>") + bands(["#d9b878", "#e9d49c"], [-0.5, -0.15, 0.25]) + shade + '<g transform="rotate(-14)">' + ring(true) + "</g>";
      }
      case "uranus":
        return defs + '<path d="M0 ' + (-r * 1.7) + 'a' + (r * 0.35) + ' ' + (r * 1.7) + ' 0 0 0 0 ' + (r * 3.4) + '" fill="none" stroke="#bfe8ea" stroke-width="' + (r * 0.07) + '" opacity=".6"/>' + ball("#cff7f6", "#5aaebd") + shade + '<path d="M0 ' + (-r * 1.7) + 'a' + (r * 0.35) + ' ' + (r * 1.7) + ' 0 0 1 0 ' + (r * 3.4) + '" fill="none" stroke="#bfe8ea" stroke-width="' + (r * 0.07) + '" opacity=".6"/>';
      case "neptune":
        return defs + ball("#6f9cf5", "#22389a") + bands(["#5a85e0"], [-0.4, 0.3]) + '<ellipse cx="' + (-12 * s) + '" cy="' + (8 * s) + '" rx="' + (9 * s) + '" ry="' + (5 * s) + '" fill="#1a2a70" opacity=".7"/>' + shade;
      case "pluto":
        return defs + ball("#ead6bb", "#8f6c4d") + '<path d="M' + (4 * s) + ' ' + (10 * s) + 'c' + (-12 * s) + ' ' + (-20 * s) + ' ' + (10 * s) + ' ' + (-26 * s) + ' ' + (12 * s) + ' ' + (-12 * s) + 'c' + (4 * s) + ' ' + (-14 * s) + ' ' + (24 * s) + ' ' + (-6 * s) + ' ' + (12 * s) + ' ' + (14 * s) + 'l' + (-12 * s) + ' ' + (14 * s) + 'z" fill="#fbf1e2" opacity=".85"/>' + shade;
      default:
        return '<circle r="' + r + '" fill="#999"/>';
    }
  }
  function artSvg(b, size) {
    const r = size / 2 * (b.art === "saturn" ? 0.42 : b.art === "uranus" ? 0.55 : b.art === "sun" ? 0.72 : 0.9);
    return '<svg viewBox="' + (-size / 2) + ' ' + (-size / 2) + ' ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + art(b, r) + "</svg>";
  }

  /* =========================================================
     ORBIT DIAGRAM (used by Explore and Orbits)
     Distances squeezed, sizes enlarged — the page says so.
     ========================================================= */
  const RING = { mercury: 80, venus: 106, earth: 134, mars: 162, jupiter: 236, saturn: 296, uranus: 356, neptune: 410, pluto: 458 };
  const DRAW_R = { sun: 46, mercury: 6, venus: 9.5, earth: 10, mars: 7.5, jupiter: 22, saturn: 17, uranus: 13, neptune: 12.5, pluto: 5 };
  const START_DEG = { mercury: 30, venus: 150, earth: 240, mars: 320, jupiter: 60, saturn: 200, uranus: 300, neptune: 115, pluto: 250 };

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  function buildDiagram(holder, opts) {
    const NS = "http://www.w3.org/2000/svg";
    const rand = rng(42);
    let html = '<svg class="ss-svg" viewBox="-500 -500 1000 1000" role="img" aria-label="' + esc(opts.label) + '">';
    // stars
    html += '<g class="ss-stars">';
    for (let i = 0; i < 140; i++) html += '<circle cx="' + (rand() * 1000 - 500).toFixed(0) + '" cy="' + (rand() * 1000 - 500).toFixed(0) + '" r="' + (rand() * 1.6 + 0.4).toFixed(1) + '" opacity="' + (rand() * 0.6 + 0.3).toFixed(2) + '"/>';
    html += "</g>";
    // orbit rings
    PLANETS.forEach(function (b) { html += '<circle class="ss-ring' + (b.id === "pluto" ? " ss-ring-dwarf" : "") + '" r="' + RING[b.id] + '"/>'; });
    // asteroid belt
    html += '<g class="ss-belt">';
    for (let i = 0; i < 260; i++) {
      const a = rand() * Math.PI * 2, d = 186 + rand() * 26;
      html += '<circle cx="' + (Math.cos(a) * d).toFixed(1) + '" cy="' + (Math.sin(a) * d).toFixed(1) + '" r="' + (rand() * 1.4 + 0.6).toFixed(1) + '"/>';
    }
    html += '</g><text class="ss-belt-label" x="0" y="-216" text-anchor="middle">Main asteroid belt</text>';
    // the Sun
    html += '<g class="ss-obj" data-id="sun">' + art(byId.sun, DRAW_R.sun) + '<circle class="ss-hit" r="' + (DRAW_R.sun + 8) + '"/></g>';
    // planets
    PLANETS.forEach(function (b) {
      html += '<g class="ss-obj" data-id="' + b.id + '"><g class="ss-body">' + art(b, DRAW_R[b.id]) + "</g>";
      if (b.id === "earth" && opts.moon) html += '<g class="ss-moon" data-id="moon" transform="translate(' + (DRAW_R.earth + 9) + ' -' + (DRAW_R.earth + 3) + ')">' + art(byId.moon, 3.4) + '<circle class="ss-hit" r="8"/></g>';
      html += '<circle class="ss-hit" r="' + (DRAW_R[b.id] + 12) + '"/><text class="ss-label" y="' + (DRAW_R[b.id] + 26) + '" text-anchor="middle">' + esc(b.name) + "</text></g>";
    });
    html += '<circle class="ss-sel" r="20"/></svg>';
    holder.innerHTML = html;
    const svg = holder.querySelector("svg");
    const objs = {};
    svg.querySelectorAll(".ss-obj").forEach(function (g) { objs[g.dataset.id] = g; });
    if (opts.moon) objs.moon = svg.querySelector(".ss-moon");
    svg.addEventListener("click", function (e) {
      const hit = e.target.closest("[data-id]");
      if (hit) select(hit.dataset.id, { from: "picture" });
    });
    const sel = svg.querySelector(".ss-sel");
    const pos = {};
    const labels = {};
    PLANETS.forEach(function (b) { labels[b.id] = objs[b.id].querySelector(".ss-label"); });
    function place(t) {   // t = model days
      PLANETS.forEach(function (b) {
        const deg = START_DEG[b.id] + 360 * (t / b.orbitDays);
        const a = -deg * Math.PI / 180;
        const x = Math.cos(a) * RING[b.id], y = Math.sin(a) * RING[b.id];
        pos[b.id] = [x, y];
        objs[b.id].setAttribute("transform", "translate(" + x.toFixed(2) + " " + y.toFixed(2) + ")");
        // Put the name on the outside of the orbit, away from the Sun.
        const lab = labels[b.id], c = Math.cos(a), sn = Math.sin(a), d = DRAW_R[b.id] + (b.id === "saturn" ? 26 : 12);
        lab.setAttribute("x", (c * d).toFixed(1));
        lab.setAttribute("y", (sn * d + 8 + (sn > 0.3 ? 10 : sn < -0.3 ? -4 : 0)).toFixed(1));
        lab.setAttribute("text-anchor", c > 0.35 ? "start" : c < -0.35 ? "end" : "middle");
      });
      pos.sun = [0, 0];
      if (opts.moon) pos.moon = [pos.earth[0] + DRAW_R.earth + 9, pos.earth[1] - DRAW_R.earth - 3];
      mark();
    }
    function mark() {
      const id = state.body;
      const p = pos[id];
      if (!p) { sel.style.display = "none"; return; }
      sel.style.display = "";
      const r = id === "sun" ? DRAW_R.sun + 10 : id === "moon" ? 9 : (DRAW_R[id] || 8) + (id === "saturn" ? 22 : 8);
      sel.setAttribute("r", r);
      sel.setAttribute("cx", p[0].toFixed(2));
      sel.setAttribute("cy", p[1].toFixed(2));
      Object.keys(objs).forEach(function (k) { objs[k].classList.toggle("is-selected", k === id); });
    }
    place(0);
    return { place: place, mark: mark };
  }

  /* ---------- Sizes to scale ---------- */
  function buildSizes(holder) {
    const order = ["mercury", "venus", "earth", "moon", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
    const s = 70 / (byId.jupiter.diameterKm / 2);   // Jupiter's radius = 70 drawing units
    const sunR = byId.sun.diameterKm / 2 * s;
    let x = 112, html = '<svg class="ss-svg ss-svg-wide" viewBox="0 0 1000 330" role="img" aria-label="Planets drawn to scale with each other. Only a sliver of the Sun fits on the left.">';
    html += '<g class="ss-obj" data-id="sun" transform="translate(' + (90 - sunR).toFixed(1) + ' 160)">' + art(byId.sun, sunR) + "</g>";
    html += '<text class="ss-label ss-label-sm" x="16" y="320">The Sun (edge only)</text>';
    order.forEach(function (id, i) {
      const b = byId[id], r = b.diameterKm / 2 * s;
      const gap = r < 10 ? 34 : 24;
      x += gap + r;
      const ringR = id === "saturn" ? r * 2.1 : 0;
      if (ringR) x += ringR - r;
      html += '<g class="ss-obj" data-id="' + id + '" transform="translate(' + x.toFixed(1) + ' 160)">' + art(b, r) + '<circle class="ss-hit" r="' + Math.max(r, 12) + '"/></g>';
      html += '<text class="ss-label ss-label-sm" x="' + x.toFixed(1) + '" y="' + (r < 10 ? (i % 2 ? 268 : 296) : 268) + '" text-anchor="middle">' + esc(b.name.replace("The ", "")) + "</text>";
      x += (ringR || r);
    });
    html += "</svg>";
    holder.innerHTML = html;
    // relative size table
    const tbl = el("table", "ss-table");
    tbl.innerHTML = '<caption>Sizes compared with Earth</caption><thead><tr><th scope="col">Object</th><th scope="col">Diameter</th><th scope="col">Times as wide as Earth</th></tr></thead><tbody></tbody>';
    BODIES.forEach(function (b) {
      const tr = el("tr");
      tr.append(el("th", "", b.name), el("td", "", fmt.diameter(b)), el("td", "", num(b.diameterKm / EARTH.diameterKm, 2)));
      tr.firstChild.scope = "row";
      tbl.tBodies[0].append(tr);
    });
    const wrap = el("div", "ss-table-wrap");
    wrap.append(tbl);
    holder.append(wrap);
    holder.querySelector("svg").addEventListener("click", function (e) {
      const hit = e.target.closest("[data-id]");
      if (hit) select(hit.dataset.id, { from: "picture" });
    });
  }

  /* ---------- Distances to scale ---------- */
  function buildDistances(holder) {
    const AU = 149.6;   // million km
    function line(y, maxAu, label, ids, step) {
      const x0 = 40, x1 = 960, k = (x1 - x0) / maxAu;
      let h = '<text class="ss-label ss-label-sm" x="' + x0 + '" y="' + (y - 44) + '">' + esc(label) + "</text>";
      h += '<line class="ss-axis" x1="' + x0 + '" y1="' + y + '" x2="' + x1 + '" y2="' + y + '"/>';
      for (let a = 0; a <= maxAu + 1e-9; a += step) {
        const x = x0 + a * k;
        h += '<line class="ss-tick" x1="' + x + '" y1="' + (y + 6) + '" x2="' + x + '" y2="' + (y + 14) + '"/><text class="ss-tick-label" x="' + x + '" y="' + (y + 32) + '" text-anchor="middle">' + num(a, step < 1 ? 1 : 0) + " AU</text>";
      }
      h += '<g class="ss-obj" data-id="sun" transform="translate(' + x0 + ' ' + y + ')"><circle r="9" fill="#ffd34a"/></g>';
      ids.forEach(function (id, i) {
        const b = byId[id], x = x0 + (b.distanceMkm / AU) * k;
        h += '<g class="ss-obj" data-id="' + id + '" transform="translate(' + x.toFixed(1) + ' ' + y + ')">' + art(b, 6) + '<circle class="ss-hit" r="12"/></g>';
        h += '<text class="ss-label ss-label-sm" x="' + x.toFixed(1) + '" y="' + (y - (i % 2 ? 14 : 26)) + '" text-anchor="middle">' + esc(b.name) + "</text>";
      });
      return h;
    }
    let html = '<svg class="ss-svg ss-svg-wide" viewBox="0 0 1000 320" role="img" aria-label="Distances from the Sun drawn to a straight, even scale. The four inner planets are bunched close to the Sun, so a zoomed-in line shows them below.">';
    html += line(90, 40, "Whole solar system (0 to 40 AU)", ["jupiter", "saturn", "uranus", "neptune", "pluto"], 5);
    html += line(250, 1.6, "Zoomed in on the inner planets (0 to 1.6 AU)", ["mercury", "venus", "earth", "mars"], 0.2);
    html += "</svg>";
    holder.innerHTML = html;
    const note = el("p", "ss-help", "1 AU (astronomical unit) = Earth's average distance from the Sun, about 150 million km (93 million mi). On the top line, Mercury, Venus, Earth, and Mars would all be squeezed into the first tiny bit next to the Sun.");
    holder.append(note);
    const tbl = el("table", "ss-table");
    tbl.innerHTML = '<caption>Average distance from the Sun</caption><thead><tr><th scope="col">Planet</th><th scope="col">Distance</th><th scope="col">In AU</th></tr></thead><tbody></tbody>';
    PLANETS.forEach(function (b) {
      const tr = el("tr");
      const th = el("th", "", b.name); th.scope = "row";
      tr.append(th, el("td", "", fmt.distance(b)), el("td", "", num(b.distanceMkm / AU, 2)));
      tbl.tBodies[0].append(tr);
    });
    const wrap = el("div", "ss-table-wrap");
    wrap.append(tbl);
    holder.append(wrap);
    holder.querySelector("svg").addEventListener("click", function (e) {
      const hit = e.target.closest("[data-id]");
      if (hit) select(hit.dataset.id, { from: "picture" });
    });
  }

  /* =========================================================
     STATE + SELECTION
     ========================================================= */
  const state = { body: "earth", view: "diagram", tab: "explore", touched: false };
  const list = document.getElementById("ss-list");
  const card = document.getElementById("ss-card");
  const buttons = {};

  BODIES.forEach(function (b) {
    const li = el("li");
    const btn = el("button", "ss-pick");
    btn.type = "button";
    btn.dataset.id = b.id;
    btn.setAttribute("aria-pressed", "false");
    btn.innerHTML = artSvg(b, 30);
    btn.append(el("span", "ss-pick-name", b.name), el("span", "ss-pick-kind", b.kind));
    btn.addEventListener("click", function () { select(b.id, { from: "list" }); });
    li.append(btn);
    list.append(li);
    buttons[b.id] = btn;
  });

  function renderCard(b) {
    card.textContent = "";
    const head = el("div", "ss-card-head");
    const pic = el("div", "ss-card-art");
    pic.innerHTML = artSvg(b, 96);
    const titles = el("div");
    titles.append(el("h3", "ss-card-title", b.name), el("p", "ss-kind", b.kind));
    head.append(pic, titles);
    card.append(head, el("p", "ss-card-art-note", "Drawing, not a photograph"), el("p", "ss-overview", b.overview));
    const dl = el("dl", "ss-stats");
    ROWS.slice(1).forEach(function (row) {
      let label = row[0];
      if (b.id === "moon" && label.indexOf("distance") > -1) label = "Average distance from Earth";
      if (b.id === "moon" && label.indexOf("One year") === 0) label = "One trip around Earth";
      const dt = el("dt", "", label), dd = el("dd", "", row[1](b));
      dl.append(dt, dd);
    });
    card.append(dl);
    const foot = el("p", "ss-card-src");
    foot.append(document.createTextNode("Sources: "));
    (b.sources || []).forEach(function (sid, i) {
      const s = SOURCES[sid];
      if (!s) return;
      if (i) foot.append(document.createTextNode("; "));
      const a = el("a", "", s.title);
      a.href = s.url; a.target = "_blank"; a.rel = "noopener";
      foot.append(a, document.createTextNode(" (" + s.publisher + ")"));
    });
    card.append(foot);
    if (b.link === "planet-poster") {
      const a = el("a", "btn small", "Planet Poster Project");
      a.href = "planet-poster-project.html";
      const p = el("p", "ss-card-link");
      p.append(a);
      card.append(p);
    }
  }

  let diagram, orbitDiagram;
  function select(id, opts) {
    if (!byId[id]) return;
    opts = opts || {};
    state.body = id;
    Object.keys(buttons).forEach(function (k) {
      buttons[k].setAttribute("aria-pressed", k === id ? "true" : "false");
      buttons[k].classList.toggle("is-selected", k === id);
    });
    renderCard(byId[id]);
    if (diagram) diagram.mark();
    if (orbitDiagram) orbitDiagram.mark();
    document.querySelectorAll(".ss-view [data-id]").forEach(function (g) { g.classList.toggle("is-selected", g.dataset.id === id); });
    if (opts.from) {
      state.touched = true;
      document.getElementById("ss-learn").hidden = false;
      announce(byId[id].name + " selected.");
      if (opts.from === "picture" && state.tab !== "explore") setTab("explore");
    }
    saveUrl();
  }

  function saveUrl() {
    try {
      const u = new URL(location.href);
      u.searchParams.set("body", state.body);
      u.hash = state.tab;
      history.replaceState(null, "", u);
    } catch (e) { /* ignore */ }
  }

  /* ---------- picture views ---------- */
  const scaleNote = document.getElementById("ss-scale-note");
  const NOTES = {
    diagram: "Sizes and distances are exaggerated so everything fits. Orbits are drawn as circles, and the planets are not shown where they are in the sky today.",
    sizes: "Sizes are to scale with each other. The Sun is so big (about 109 times as wide as Earth) that only its edge fits. Distances between objects are not to scale.",
    distances: "Distances are to an even (linear) scale. The dots are not to scale: at this scale every planet would be far too tiny to see."
  };
  const built = {};
  function setView(v) {
    state.view = v;
    document.querySelectorAll(".ss-chip[data-view]").forEach(function (c) { c.setAttribute("aria-pressed", c.dataset.view === v ? "true" : "false"); });
    document.querySelectorAll("[data-view-box]").forEach(function (box) { box.hidden = box.dataset.viewBox !== v; });
    if (!built[v]) {
      const box = document.querySelector('[data-view-box="' + v + '"]');
      if (v === "sizes") buildSizes(box);
      if (v === "distances") buildDistances(box);
      built[v] = true;
    }
    scaleNote.textContent = NOTES[v];
    select(state.body);
  }
  document.querySelectorAll(".ss-chip[data-view]").forEach(function (c) {
    c.addEventListener("click", function () { setView(c.dataset.view); announce(c.textContent + " view."); });
  });

  diagram = buildDiagram(document.querySelector('[data-view-box="diagram"]'), { label: "Diagram of the Sun with the planets and Pluto on their orbits. Sizes and distances are not to scale. Use the list to choose an object.", moon: true });
  built.diagram = true;

  function step(dir) {
    const i = BODIES.findIndex(function (b) { return b.id === state.body; });
    select(BODIES[(i + dir + BODIES.length) % BODIES.length].id, { from: "list" });
  }
  document.getElementById("ss-prev").addEventListener("click", function () { step(-1); });
  document.getElementById("ss-next").addEventListener("click", function () { step(1); });
  document.getElementById("ss-reset").addEventListener("click", function () {
    setView("diagram");
    select("earth", { from: "list" });
    announce("View reset: full diagram, Earth selected.");
  });

  /* =========================================================
     TABS (arrow keys move between tabs)
     ========================================================= */
  const TABS = ["explore", "orbits", "compare", "gravity", "missions"];
  const tabBtns = TABS.map(function (t) { return document.getElementById("tab-" + t); });
  function setTab(t, focus) {
    if (TABS.indexOf(t) < 0) t = "explore";
    state.tab = t;
    TABS.forEach(function (name, i) {
      const on = name === t;
      tabBtns[i].setAttribute("aria-selected", on ? "true" : "false");
      tabBtns[i].tabIndex = on ? 0 : -1;
      document.getElementById(name).hidden = !on;
    });
    if (focus) tabBtns[TABS.indexOf(t)].focus();
    if (t !== "orbits") pause();
    if (t === "compare") renderCompare();
    saveUrl();
  }
  tabBtns.forEach(function (btn, i) {
    btn.addEventListener("click", function () { setTab(TABS[i]); });
    btn.addEventListener("keydown", function (e) {
      let n = null;
      if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
      if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
      if (e.key === "Home") n = 0;
      if (e.key === "End") n = TABS.length - 1;
      if (n !== null) { e.preventDefault(); setTab(TABS[n], true); }
    });
  });

  /* =========================================================
     ORBITS (model time; pause keeps the spot)
     ========================================================= */
  orbitDiagram = buildDiagram(document.getElementById("ss-orbit-view"), { label: "Model of the planets and Pluto moving around the Sun. Not to scale.", moon: false });
  const orbit = { t: 0, playing: false, raf: 0, timer: 0, last: 0 };
  const playBtn = document.getElementById("ss-play");
  const speedSel = document.getElementById("ss-speed");
  const timeOut = document.getElementById("ss-time");
  const orbitLive = document.getElementById("ss-orbit-live");
  const orbitRows = {};
  const otb = document.querySelector("#ss-orbit-table tbody");
  PLANETS.forEach(function (b) {
    const tr = el("tr"), th = el("th", "", b.name);
    th.scope = "row";
    const trips = el("td", "", "0");
    tr.append(th, el("td", "", num(b.orbitDays, b.orbitDays < 1000 ? 1 : 0) + " Earth days"), trips);
    otb.append(tr);
    orbitRows[b.id] = trips;
  });
  function timeText() {
    return "Model time: " + num(Math.floor(orbit.t)) + " Earth days (" + num(orbit.t / 365.25, 1) + " Earth years)";
  }
  function drawOrbit() {
    orbitDiagram.place(orbit.t);
    timeOut.textContent = timeText();
    PLANETS.forEach(function (b) { orbitRows[b.id].textContent = num(Math.floor(orbit.t / b.orbitDays)); });
  }
  function frame(ts) {
    if (!orbit.playing) return;
    if (orbit.last) orbit.t += Number(speedSel.value) * Math.min(ts - orbit.last, 100) / 1000;
    orbit.last = ts;
    drawOrbit();
    orbit.raf = requestAnimationFrame(frame);
  }
  function play() {
    if (orbit.playing) return;
    orbit.playing = true;
    playBtn.textContent = "⏸ Pause";
    playBtn.setAttribute("aria-label", "Pause the model");
    if (reduceMotion) {
      // Reduced motion: no smooth movement, just one jump each second.
      orbit.timer = setInterval(function () { orbit.t += Number(speedSel.value); drawOrbit(); }, 1000);
    } else {
      orbit.last = 0;
      orbit.raf = requestAnimationFrame(frame);
    }
  }
  function pause() {
    if (!orbit.playing) return;
    orbit.playing = false;
    cancelAnimationFrame(orbit.raf);
    clearInterval(orbit.timer);
    playBtn.textContent = "▶ Start";
    playBtn.removeAttribute("aria-label");
    orbitLive.textContent = "Paused. " + timeText() + ".";
  }
  playBtn.addEventListener("click", function () { orbit.playing ? pause() : play(); });
  document.getElementById("ss-step").addEventListener("click", function () {
    pause();
    orbit.t += Number(speedSel.value);
    drawOrbit();
    orbitLive.textContent = timeText() + ".";
  });
  document.getElementById("ss-orbit-reset").addEventListener("click", function () {
    pause();
    orbit.t = 0;
    drawOrbit();
    orbitLive.textContent = "Reset to the starting positions. " + timeText() + ".";
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) pause(); });
  drawOrbit();

  /* =========================================================
     COMPARE
     ========================================================= */
  const selA = document.getElementById("ss-cmp-a"), selB = document.getElementById("ss-cmp-b");
  BODIES.forEach(function (b) {
    selA.append(new Option(b.name, b.id));
    selB.append(new Option(b.name, b.id));
  });
  selA.value = "earth";
  selB.value = "mars";
  // say(big, small, times) builds the sentence; same(a, b) is used when the values are equal.
  function ratioSentence(a, b, value, say, same) {
    const va = value(a), vb = value(b);
    if (va == null || vb == null) return null;
    if (va === vb) return same(a, b);
    const big = va > vb ? a : b, small = va > vb ? b : a;
    const r = Math.max(va, vb) / Math.min(va, vb);
    return say(big.name, small.name, num(r, r < 10 ? 1 : 0));
  }
  function renderCompare() {
    const a = byId[selA.value] || EARTH, b = byId[selB.value] || byId.mars;
    const t = document.getElementById("ss-cmp-table");
    t.textContent = "";
    const cap = el("caption", "", a.name + " compared with " + b.name);
    const thead = el("thead"), hr = el("tr");
    const c0 = el("th", "", "Measurement"); c0.scope = "col";
    const c1 = el("th", "", a.name); c1.scope = "col";
    const c2 = el("th", "", b.name); c2.scope = "col";
    hr.append(c0, c1, c2); thead.append(hr);
    const tbody = el("tbody");
    ROWS.forEach(function (row) {
      const tr = el("tr"), th = el("th", "", row[0]);
      th.scope = "row";
      tr.append(th, el("td", "", row[1](a)), el("td", "", row[1](b)));
      tbody.append(tr);
    });
    t.append(cap, thead, tbody);
    const out = document.getElementById("ss-cmp-sentences");
    out.textContent = "";
    if (a.id === b.id) { out.append(el("p", "", "You picked the same world twice. Choose a different second world to compare.")); return; }
    const lines = [
      ratioSentence(a, b, function (x) { return x.diameterKm; },
        function (big, small, r) { return big + " is " + r + " times as wide as " + small + "."; },
        function (x, y) { return x.name + " and " + y.name + " are the same width."; }),
      ratioSentence(a, b, function (x) { return x.gravity; },
        function (big, small, r) { return "Gravity on " + big + " is " + r + " times as strong as on " + small + "."; },
        function (x, y) { return x.name + " and " + y.name + " have the same gravity (to one decimal place)."; }),
      ratioSentence(a, b, function (x) { return x.orbitsAround ? null : x.orbitDays; },
        function (big, small, r) { return "A year on " + big + " is " + r + " times as long as a year on " + small + "."; },
        function (x, y) { return x.name + " and " + y.name + " have years of the same length."; })
    ];
    const h = el("h3", "", "What the numbers say");
    out.append(h);
    lines.forEach(function (s) { if (s) out.append(el("p", "", s)); });
    if (!lines[2]) out.append(el("p", "", "Years can't be compared here: " + (a.orbitDays == null || b.orbitDays == null ? "the Sun doesn't travel around itself." : "the Moon travels around Earth, not straight around the Sun.")));
    out.append(el("p", "ss-help", "Each row uses the same definition for both worlds. For example, \"gravity\" for a giant planet is measured at its cloud level, because it has no solid ground."));
  }
  selA.addEventListener("change", renderCompare);
  selB.addEventListener("change", renderCompare);

  /* =========================================================
     GRAVITY (the typed number stays in memory only)
     ========================================================= */
  const gForm = document.getElementById("ss-grav-form");
  const gInput = document.getElementById("ss-weight");
  const gMsg = document.getElementById("ss-weight-msg");
  const gBody = document.querySelector("#ss-grav-table tbody");
  let lastGood = 100;
  function renderGravity(w) {
    gBody.textContent = "";
    BODIES.filter(function (b) { return b.id !== "sun"; }).forEach(function (b) {
      const tr = el("tr"), th = el("th", "", b.name);
      th.scope = "row";
      const giant = /giant/i.test(b.kind);
      tr.append(th, el("td", "", num(b.gravity, 1)), el("td", "", num(b.gravity / EARTH.gravity, 2) + " ×"),
        el("td", "", num(round(w * b.gravity / EARTH.gravity, 1), 1) + " lb" + (giant ? " (at cloud level)" : "")));
      if (b.id === "earth") tr.className = "is-earth";
      gBody.append(tr);
    });
  }
  gForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const raw = gInput.value.trim();
    const w = Number(raw);
    if (raw === "" || !isFinite(w) || w < 1 || w > 1000) {
      gMsg.textContent = "Please type a number from 1 to 1,000. Still showing weights for " + num(lastGood, 1).replace(/\.0$/, "") + " lb.";
      gMsg.className = "ss-msg is-error";
      return;
    }
    lastGood = round(w, 1);
    renderGravity(lastGood);
    gMsg.className = "ss-msg";
    gMsg.textContent = "Showing weights for " + num(lastGood, 1).replace(/\.0$/, "") + " lb on Earth. On the Moon that would be " + num(round(lastGood * byId.moon.gravity / EARTH.gravity, 1), 1) + " lb.";
  });
  document.getElementById("ss-weight-example").addEventListener("click", function () {
    gInput.value = "100";
    gForm.requestSubmit ? gForm.requestSubmit() : gForm.dispatchEvent(new Event("submit", { cancelable: true }));
  });
  renderGravity(100);

  /* =========================================================
     MISSIONS
     ========================================================= */
  const types = document.getElementById("ss-types");
  Object.keys(window.MISSION_TYPES || {}).forEach(function (k) {
    const t = window.MISSION_TYPES[k], i = t.indexOf(":");
    const li = el("li");
    li.append(el("strong", "", t.slice(0, i + 1)), document.createTextNode(t.slice(i + 1)));
    types.append(li);
  });
  const mBox = document.getElementById("ss-missions");
  const ICON = { "Completed": "✅", "Active": "🟢", "On its way": "🛰️" };
  (window.SOLAR_MISSIONS || []).forEach(function (m) {
    if (!/^https:\/\//.test(m.url || "")) return;
    const c = el("article", "ss-mission");
    c.id = "mission-" + m.id;
    c.append(el("h3", "", m.name));
    const tags = el("p", "ss-mission-tags");
    tags.append(el("span", "ss-tag", m.type.charAt(0).toUpperCase() + m.type.slice(1)));
    if (byId[m.target]) tags.append(el("span", "ss-tag ss-tag-target", "Target: " + byId[m.target].name));
    c.append(tags);
    if (m.typeNote) c.append(el("p", "ss-help", "This one " + m.typeNote + "."));
    const st = el("p", "ss-status");
    st.append(el("strong", "", (ICON[m.status] || "•") + " " + m.status + ": "), document.createTextNode(m.statusDate));
    c.append(st, el("p", "", m.summary));
    const q = el("p", "ss-q");
    q.append(el("strong", "", "Think about it: "), document.createTextNode(m.question));
    c.append(q);
    const row = el("p", "ss-mission-links");
    if (byId[m.target]) {
      const go = el("button", "btn small ghost", "See " + byId[m.target].name + " in Explore");
      go.type = "button";
      go.addEventListener("click", function () { setTab("explore"); select(m.target, { from: "list" }); buttons[m.target].focus(); });
      row.append(go);
    }
    const a = el("a", "btn small", "Read more at " + m.publisher);
    a.href = m.url; a.target = "_blank"; a.rel = "noopener";
    row.append(a);
    c.append(row, el("p", "ss-checked", "Status checked " + new Date(m.checked + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }) + "."));
    mBox.append(c);
  });

  /* ---------- sources list ---------- */
  const srcList = document.getElementById("ss-sources");
  Object.keys(SOURCES).forEach(function (k) {
    const s = SOURCES[k], li = el("li"), a = el("a", "", s.title);
    a.href = s.url; a.target = "_blank"; a.rel = "noopener";
    li.append(a, document.createTextNode(" (" + s.publisher + ")"));
    srcList.append(li);
  });

  /* ---------- start ---------- */
  app.hidden = false;
  let startBody = "earth", startTab = "explore";
  try {
    const q = new URLSearchParams(location.search).get("body");
    if (q && byId[q.toLowerCase()]) startBody = q.toLowerCase();
    const h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    if (TABS.indexOf(h) > -1) startTab = h;
  } catch (e) { /* use defaults */ }
  setView("diagram");
  select(startBody);
  setTab(startTab);
  if (location.search.indexOf("body=") > -1) { state.touched = true; document.getElementById("ss-learn").hidden = false; }

  // For testing
  window.__solar = { state: state, select: select, setTab: setTab, setView: setView, orbit: orbit, play: play, pause: pause };
})();
