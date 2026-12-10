/* Fossil Maker: the Fossil Gallery wing activity.
   A side-view cutaway of a sea floor, a lakeshore, and a riverbank. Students
   aim and pour mudflows and flood surges to bury creatures quickly and
   deeply, before scavengers, waves, and decay get them. A good burial plays
   a short "how a fossil forms" scene and unlocks a Fossil Log page with a
   real photo and facts.
   Data (fossil types, sites, facts, photos): js/museum/revamp/fossils-data.js
   Drawings here are illustrations for the game only; the log and the gallery
   use real photographs.
   Test hook: window.__fossils */
(function () {
  "use strict";
  const D = window.FOSSIL_MAKER;
  const host = document.getElementById("fossil-maker");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  const TYPES = {}; D.types.forEach(function (t) { TYPES[t.id] = t; });
  const SITES = {}; D.sites.forEach(function (s) { SITES[s.id] = s; });
  const TOTAL = D.types.length;

  /* ---------- game settings for each fossil type ---------- */
  const GAME = {
    brachiopod: { w: 38, h: 16, need: 26, decay: 1 / 70, arrive: "sink", scav: 7, bite: 0.09,
      hint: "A shell is sinking to the sea floor. Drag over the water to aim, and hold to pour mud on it." },
    trilobite: { w: 46, h: 14, need: 26, decay: 0, arrive: "crawl", scav: 0, bite: 0,
      hint: "A live trilobite! Bury it before it crawls off the sea floor." },
    ammonite: { w: 40, h: 36, need: 28, decay: 1 / 50, arrive: "sink", scav: 6, bite: 0.09,
      hint: "An ammonite is sinking. Bury it before the crabs find it." },
    fish: { w: 62, h: 18, need: 24, decay: 1 / 30, arrive: "sink", scav: 6, bite: 0.1,
      hint: "A fish is sinking to the lake bottom. Fish break down fast, so a quick burial keeps every detail." },
    "fish-meal": { w: 84, h: 22, need: 24, decay: 0, arrive: "hunt", scav: 0, bite: 0,
      hint: "A big fish is chasing a little one! The moment it catches it, bury it fast." },
    trackway: { w: 0, h: 4, need: 9, decay: 1 / 120, arrive: "walk", scav: 0, bite: 0,
      hint: "Something is walking across the soft mud! Let it pass, then cover the tracks with a gentle pour, not a surge." },
    leaf: { w: 42, h: 6, need: 14, decay: 1 / 26, arrive: "drift", scav: 0, bite: 0,
      hint: "A leaf is falling from the tree. Leaves crumble fast, so bury it right away." },
    insect: { w: 30, h: 8, need: 16, decay: 1 / 22, arrive: "splash", scav: 7, bite: 0.14,
      hint: "An insect landed on the water! It's very delicate, so be quick." },
    bone: { w: 156, h: 28, need: 26, decay: 1 / 75, arrive: "washup", scav: 4, bite: 0.06, many: 3,
      hint: "A huge animal washed up on the riverbank! Bury it deep before the birds arrive. Big surges help." },
    wood: { w: 124, h: 26, need: 24, decay: 1 / 80, arrive: "float", scav: 0, bite: 0,
      hint: "A log is floating down the river. When it sinks, bury it before it rots." }
  };

  /* ---------- world ---------- */
  const W = 960, H = 600, CW = 4, COLS = W / CW;
  const SITE_SHAPE = {
    sea: { surface: 18, base: (x) => 468 + 12 * Math.sin(x / 90) + 6 * Math.sin(x / 37 + 1),
      zone: [150, 810], erode: () => 1, colors: ["#8a7a5c", "#a8946c", "#76684d", "#b9a37a", "#94856a"], waveSize: 9 },
    lake: { surface: 352, base: function (x) {
        const shore = 404 + 5 * Math.sin(x / 50);
        const floor = 520 + 8 * Math.sin(x / 70);
        const f = clamp((x - 430) / 110, 0, 1), s = f * f * (3 - 2 * f);
        return shore + (floor - shore) * s;
      },
      zone: [470, 880], erode: (x) => (x > 450 ? 1 : clamp(1 - (450 - x) / 360, 0.15, 1)),
      colors: ["#8f856f", "#c6bfac", "#7c7159", "#b3a78a", "#d2ccbc"], waveSize: 8 },
    river: { surface: 470, base: function (x) {
        if (x < 330) return 432 + 4 * Math.sin(x / 40);
        if (x < 420) { const f = (x - 330) / 90, s = f * f * (3 - 2 * f); return 432 + 90 * s; }
        if (x < 640) return 522 + 5 * Math.sin(x / 33);
        if (x < 730) { const f = (x - 640) / 90, s = f * f * (3 - 2 * f); return 522 - 84 * s; }
        return 438 + 4 * Math.sin(x / 45);
      },
      zone: [430, 630], erode: (x) => (x > 330 && x < 730 ? 1 : 0.55),
      colors: ["#8c6a46", "#a8825a", "#73573a", "#bb9462", "#9a7650"], waveSize: 8 }
  };

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive fm");
  const left = el("div", "dive-main");
  const tabs = el("div", "fm-sites");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "Dig sites");
  const tabBtns = {};
  D.sites.forEach(function (s, i) {
    const b = el("button", "fm-site-btn");
    b.type = "button";
    b.style.setProperty("--site", s.color);
    b.addEventListener("click", function () { setSite(s.id, true); refocus(); });
    tabBtns[s.id] = b;
    tabs.append(b);
    b.dataset.key = String(i + 1);
  });
  const stage = el("div", "dive-stage fm-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Fossil Maker. Left and right arrows aim, hold Space to pour mud, F sends a flood surge. You can also press and drag on the scene to aim and pour.");
  const ctx = canvas.getContext("2d");

  const hud = el("div", "dive-hud fm-hud");
  const siteBox = el("div", "fm-site");
  const siteName = el("strong", "", "");
  const siteFlow = el("span", "", "");
  siteBox.append(el("small", "", "Dig site"), siteName, siteFlow);
  const tankBox = el("div", "fm-meter fm-tank");
  const tankFill = el("b");
  const tankBar = el("i"); tankBar.append(tankFill);
  tankBox.append(el("span", "", "Mud"), tankBar);
  const surgeBox = el("div", "fm-meter fm-surge");
  const surgeNeedle = el("b", "fm-needle");
  const surgeBar = el("i"); surgeBar.append(el("em", "fm-sweet"), surgeNeedle);
  surgeBox.append(el("span", "", "Surge"), surgeBar);
  hud.append(siteBox, tankBox, surgeBox);

  const counter = el("div", "dive-hud-count fm-count");
  const burial = el("div", "fm-burial");
  const burialName = el("strong", "", "");
  const burialBar = el("i", "fm-bar fm-bar-bury");
  const burialFill = el("b"); burialBar.append(burialFill);
  const detailBar = el("i", "fm-bar fm-bar-detail");
  const detailFill = el("b"); detailBar.append(detailFill);
  const burialNote = el("small", "", "");
  const lab1 = el("span", "fm-bar-label", "Burial"), lab2 = el("span", "fm-bar-label", "Detail");
  burial.append(burialName, lab1, burialBar, lab2, detailBar, burialNote);
  burial.hidden = true;

  const banner = el("div", "dive-banner fm-banner");
  banner.hidden = true;
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot");
  const copilotImg = el("img"); copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flash = el("div", "dive-flash");

  const start = el("div", "dive-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Fossil Maker"),
    el("h3", "", "Bury creatures fast enough to make fossils"),
    el("p", "", "A fossil only forms when remains are buried quickly and deeply. Pour mudflows and time flood surges to bury creatures before scavengers, waves, and decay get them. Each fossil you make adds a real photo to your Fossil Log.")
  );
  const keys = el("ul", "dive-keys");
  [["Drag", "Aim and pour on the scene"], ["⬅ ➡", "Aim the mudflow"], ["Space", "Hold to pour mud"], ["F", "Flood surge (time it!)"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Start making fossils");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);
  stage.append(canvas, hud, counter, burial, banner, toast, copilot, flash, start);

  const controls = el("div", "dive-controls");
  function ctrl(label, title) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bPour = ctrl("⛰ Hold to pour", "Space");
  bPour.classList.add("fm-btn-pour");
  const bSurge = ctrl("🌊 Flood surge", "F");
  bSurge.classList.add("dive-btn-snap");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(tabs, stage, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Fossil goals and Fossil Log");
  side.append(el("h3", "", "Fossil goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Fossil Log ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Make a fossil to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const digLink = el("a", "fm-dig-link", "Next: dig fossils up in the Virtual Dig Kit →");
  digLink.href = "dig.html";
  side.append(digLink);
  const resetBtn = el("button", "dive-link", "Start over with an empty log");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().fossilsActivity || {};
  const state = {
    started: false, running: false, time: 0,
    found: Object.assign({}, saved.found || {}),
    scared: Number(saved.scared) || 0, perfectFish: Boolean(saved.perfectFish),
    sound: Boolean(saved.sound), celebrated: Boolean(saved.done),
    site: "sea", tank: 100, gauge: 0, surgeReady: 0, pourHeld: false, keys: {},
    spec: null, walker: null, scavs: [], parts: [], fx: [], next: 2, attempts: 0, losses: 0,
    waveT: 10, waveWarn: false, wave: null, shake: 0, cine: null, fade: 0, lahar: 0,
    told: {}, layer: 0, lastType: null
  };
  const aim = { x: W / 2 };
  const cam = { x: 0 };
  let vw = W, scale = 1, cw = 960, ch = 540;

  /* terrain: base ground + sediment layers per column */
  const base = new Float32Array(COLS + 1);
  const total = new Float32Array(COLS + 1);
  let layers = [];
  function shape() { return SITE_SHAPE[state.site]; }
  function newLayer() {
    const sh = shape();
    const last = layers[layers.length - 1];
    if (last && last.sum < 30) return;
    if (layers.length >= 9) {
      const a = layers[0], b = layers[1];
      for (let i = 0; i <= COLS; i++) a.th[i] += b.th[i];
      a.sum += b.sum;
      layers.splice(1, 1);
    }
    state.layer++;
    layers.push({ color: sh.colors[state.layer % sh.colors.length], th: new Float32Array(COLS + 1), sum: 0 });
  }
  function resetTerrain() {
    const sh = shape();
    for (let i = 0; i <= COLS; i++) { base[i] = sh.base(i * CW + CW / 2); total[i] = 0; }
    layers = [];
    state.layer = Math.floor(Math.random() * 5);
    newLayer();
  }
  function topY(c) { c = clamp(c | 0, 0, COLS); return base[c] - total[c]; }
  function topAt(x) { return topY(Math.floor(x / CW)); }
  function surfaceY() { return shape().surface; }
  function inWater(x, y) { return y > surfaceY() && (state.site === "sea" || base[clamp(Math.floor(x / CW), 0, COLS)] > surfaceY()); }
  function addSed(c, amt) {
    if (c < 0 || c > COLS || amt <= 0) return;
    if (topY(c) < 120) return;
    const L = layers[layers.length - 1];
    L.th[c] += amt; L.sum += amt; total[c] += amt;
  }
  function removeTop(c, amt) {
    if (c < 0 || c > COLS) return 0;
    let left2 = Math.min(amt, total[c]);
    const took = left2;
    for (let k = layers.length - 1; k >= 0 && left2 > 0; k--) {
      const t = Math.min(layers[k].th[c], left2);
      layers[k].th[c] -= t; layers[k].sum -= t; left2 -= t;
    }
    total[c] -= took;
    return took;
  }
  function deposit(x, amt) {
    const c = Math.floor(x / CW);
    addSed(c - 2, amt * 0.12); addSed(c - 1, amt * 0.22); addSed(c, amt * 0.32); addSed(c + 1, amt * 0.22); addSed(c + 2, amt * 0.12);
  }
  const SLOPE = 5;
  let relaxDir = 1;
  function relax() {
    relaxDir = -relaxDir;
    for (let n = 0; n < COLS; n++) {
      const i = relaxDir > 0 ? n : COLS - 1 - n, j = i + 1;
      const yi = base[i] - total[i], yj = base[j] - total[j];
      if (yj - yi > SLOPE && total[i] > 0) { const m = Math.min((yj - yi - SLOPE) / 2, total[i]); removeTop(i, m); addSedTo(j, m); }
      else if (yi - yj > SLOPE && total[j] > 0) { const m = Math.min((yi - yj - SLOPE) / 2, total[j]); removeTop(j, m); addSedTo(i, m); }
    }
  }
  function addSedTo(c, amt) { const L = layers[layers.length - 1]; L.th[c] += amt; L.sum += amt; total[c] += amt; }

  /* ---------- sound (tiny synth, off by default) ---------- */
  let audio = null;
  function ac() { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); return audio; }
  function tone(freq, dur, type, vol, slide) {
    if (!state.sound) return;
    try {
      const a = ac(), o = a.createOscillator(), g = a.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, a.currentTime);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, a.currentTime + dur);
      g.gain.setValueAtTime(vol || 0.1, a.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
      o.connect(g); g.connect(a.destination);
      o.start(); o.stop(a.currentTime + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  function noise(dur, vol, freq) {
    if (!state.sound) return;
    try {
      const a = ac(), len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = "lowpass"; f.frequency.value = freq || 900;
      g.gain.value = vol || 0.12;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    pour: function () { noise(0.18, 0.05, 500); },
    surge: function (p) { noise(0.9, 0.12 + p * 0.12, 700); tone(90, 0.5, "sawtooth", 0.03, 50); },
    perfect: function () { tone(523, 0.1, "triangle", 0.1); setTimeout(function () { tone(784, 0.18, "triangle", 0.1); }, 90); },
    bite: function () { tone(220, 0.05, "square", 0.04, 120); },
    scare: function () { tone(880, 0.12, "triangle", 0.07, 1300); },
    wave: function () { noise(1.1, 0.12, 400); },
    lost: function () { tone(330, 0.25, "triangle", 0.08, 160); },
    fossil: function () { [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { tone(f, 0.22, "triangle", 0.09); }, i * 110); }); },
    rumble: function () { noise(1.8, 0.22, 160); tone(45, 1.4, "sawtooth", 0.05, 30); }
  };

  /* ---------- talking, toasts, banners ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 4600);
  }
  function tell(key, text, ms) { if (state.told[key]) return; state.told[key] = true; say(text, ms); }
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3200);
  }
  function small(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2000); }
  let bannerTimer = 0;
  function showBanner(kicker, title, text, color, ms) {
    banner.textContent = "";
    banner.style.setProperty("--zone", color || SITES[state.site].color);
    banner.append(el("small", "", kicker), el("strong", "", title));
    if (text) banner.append(el("p", "", text));
    banner.hidden = false;
    banner.classList.remove("is-in"); void banner.offsetWidth; banner.classList.add("is-in");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.hidden = true; }, ms || 4200);
  }
  function doFlash() { flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on"); }

  /* ---------- goals ---------- */
  function has(id) { return Object.prototype.hasOwnProperty.call(state.found, id); }
  const GOALS = [
    { id: "first", text: "Make your first fossil", done: () => Object.keys(state.found).length >= 1 },
    { id: "sea", text: "Fossilize all three sea creatures", done: () => has("brachiopod") && has("trilobite") && has("ammonite") },
    { id: "scare", text: "Chase off 3 scavengers with mud", done: () => state.scared >= 3 },
    { id: "track", text: "Preserve a footprint trackway", done: () => has("trackway") },
    { id: "perfect", text: "Make a \"lagerstätte\" fish with 95% detail or better", done: () => state.perfectFish },
    { id: "surprise", text: "Find both surprise fossils", done: () => has("fish-meal") && has("wood") },
    { id: "all", text: "Fill every page of the Fossil Log", done: () => D.types.every((t) => has(t.id)) }
  ];
  const goalDone = {};
  function renderGoals(announce) {
    goalList.textContent = "";
    GOALS.forEach(function (g) {
      const ok = g.done();
      const li = el("li", ok ? "is-done" : "");
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", g.text));
      goalList.append(li);
      if (ok && !goalDone[g.id] && announce) {
        const t = el("div", "dive-toast-goal");
        t.append(el("small", "", "🏅 Goal complete"), el("strong", "", g.text));
        setTimeout(function () { showToast(t, 3200); }, 4600);
      }
      goalDone[g.id] = ok;
    });
    if (GOALS[GOALS.length - 1].done() && announce && !state.celebrated) celebrate();
  }

  /* ---------- Fossil Log ---------- */
  function photoFor(t) { return t.photo && PHOTOS[t.photo] ? PHOTOS[t.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    D.sites.forEach(function (s) {
      const list = D.types.filter((t) => t.site === s.id);
      const head = el("p", "dive-log-zone", s.name);
      head.style.setProperty("--zone", s.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (t) {
        const got = has(t.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", s.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(t);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "🦴" : (t.surprise ? "★" : "?");
        b.append(pic, el("span", "dive-page-name", got ? t.name : (t.surprise ? "Surprise!" : "???")));
        b.setAttribute("aria-label", got ? t.name + ": open Fossil Log page" : "Empty " + s.name + " page: show clue");
        b.addEventListener("click", function () { openCard(t); });
        row.append(b);
      });
      logGrid.append(row);
    });
    const n = Object.keys(state.found).filter((k) => TYPES[k]).length;
    logCount.textContent = n + " / " + TOTAL;
    counter.textContent = "🦴 " + n + " / " + TOTAL + " fossils";
  }
  function link(text, url) { const a = el("a", "", text); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; }
  function credit(ph) {
    const p = el("p", "dive-card-credit");
    p.append("Photo: ", link(ph.author || "Source", ph.source));
    if (ph.licenseUrl) p.append(" · ", link(ph.license, ph.licenseUrl)); else p.append(" · " + (ph.license || ""));
    if (ph.changes) p.append(" · " + ph.changes);
    return p;
  }
  function openCard(t) {
    const got = has(t.id);
    const s = SITES[t.site];
    card.textContent = "";
    card.style.setProperty("--zone", s.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", s.name + " · not made yet"), el("h3", "", t.surprise ? "Surprise fossil" : "Empty page"),
        el("p", "dive-card-clue", "Clue: " + t.clue));
    } else {
      const ph = photoFor(t);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || t.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", s.name + " · " + t.kind), el("h3", "", t.name));
      card.append(el("p", "dive-card-sci", "Your best fossil: " + state.found[t.id] + "% detail"));
      const ul = el("ul", "dive-card-facts");
      t.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (t.sources || []).forEach(function (sid) {
        const so = SOURCES[sid]; if (!so) return;
        src.append(first ? "Source: " : " · "); first = false;
        src.append(link(so.title, so.url), " (" + so.publisher + ")");
      });
      card.append(src);
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  function save() {
    Progress.save({ fossilsActivity: { found: state.found, scared: state.scared, perfectFish: state.perfectFish,
      sound: state.sound, done: state.celebrated } });
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { fossils: true }) });
    save();
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "FOSSIL MAKER"), el("strong", "", "Fossil Log complete!"),
      el("small", "", "Every page is filled. The Fossil Maker stamp is now in your museum collection."));
    setTimeout(function () { showToast(t, 8000); }, 8200);
    setTimeout(function () { say("You did it! Every page of the Fossil Log is filled. Now head to the Dig Kit and dig some fossils back up!", 7000); }, 4800);
    state.fx.push({ kind: "confetti", t: 0 });
    for (let i = 0; i < (reduced ? 20 : 90); i++) {
      state.parts.push({ fx: true, kind: "conf", x: cam.x + Math.random() * vw, y: -10 - Math.random() * 200, vx: rnd(-30, 30), vy: rnd(60, 160),
        c: ["#f5c431", "#e25b45", "#3fa66b", "#4aa3df", "#b07ad9"][i % 5], t: 0, r: Math.random() * 6 });
    }
  }

  /* ---------- sites ---------- */
  function unlocked(id) { return Object.keys(state.found).length >= SITES[id].unlock; }
  function renderTabs() {
    D.sites.forEach(function (s) {
      const b = tabBtns[s.id], open = unlocked(s.id);
      b.textContent = "";
      b.append(el("span", "fm-site-name", (open ? "" : "🔒 ") + s.name));
      const n = D.types.filter((t) => t.site === s.id && has(t.id)).length, all = D.types.filter((t) => t.site === s.id).length;
      b.append(el("small", "", open ? n + " / " + all + " fossils" : "Make " + s.unlock + " fossils to open"));
      b.disabled = !open;
      b.setAttribute("aria-pressed", String(state.site === s.id));
    });
  }
  function setSite(id, announce) {
    if (!SITES[id] || !unlocked(id)) return;
    const changed = state.site !== id;
    state.site = id;
    state.spec = null; state.walker = null; state.scavs = []; state.parts = state.parts.filter((p) => p.fx && p.kind === "conf");
    state.cine = null; state.wave = null; state.waveWarn = false; state.waveT = 9 + Math.random() * 4;
    state.next = 2.2; state.lahar = 0; state.fade = 1;
    resetTerrain();
    aim.x = W / 2;
    siteName.textContent = SITES[id].name;
    siteFlow.textContent = SITES[id].flow;
    renderTabs();
    burial.hidden = true;
    if (announce && changed) showBanner("New dig site", SITES[id].name, SITES[id].intro, SITES[id].color, 4800);
    if (announce) setTimeout(function () { say(SITES[id].tip, 5200); }, 1200);
    if (!state.running) draw();
  }

  /* ---------- specimens ---------- */
  function chooseType() {
    const list = D.types.filter((t) => t.site === state.site);
    const normal = list.filter((t) => !t.surprise);
    const unfound = normal.filter((t) => !has(t.id));
    const surprises = list.filter(function (t) {
      if (!t.surprise || has(t.id)) return false;
      if (t.id === "fish-meal") return has("fish") || state.attempts >= 3;
      if (t.id === "wood") return has("bone") || state.attempts >= 2;
      return true;
    });
    if (surprises.length && (!unfound.length || Math.random() < 0.35)) return surprises[0].id;
    let pool = unfound.length ? unfound : list;
    if (pool.length > 1) pool = pool.filter((t) => t.id !== state.lastType || Math.random() < 0.3);
    return pool[Math.floor(Math.random() * pool.length)].id;
  }
  function makeSpec(type, x) {
    const g = GAME[type], sh = shape();
    const s = { type, g, x: x != null ? x : rnd(sh.zone[0], sh.zone[1]), y: 0, w: g.w, h: g.h, cols: [], phase: "arrive",
      vy: 0, vx: 0, intact: 1, prog: 0, full: false, seal: 0, t: 0, stone: 0, lastHit: "rot", alpha: 1, dir: Math.random() < 0.5 ? -1 : 1,
      scavT: g.scav || 0, scavN: 0, alive: false, meal: 0, prints: [] };
    if (type === "trilobite") { s.alive = true; s.dir = 1; s.x = -30; s.target = rnd(220, 520); s.life = 30; }
    if (type === "fish-meal") { s.alive = true; s.dir = -1; s.x = W + 60; s.target = rnd(560, 820); s.swimY = 0; s.prey = { x: s.x - 120 }; }
    if (type === "bone") { s.x = 205; s.dir = 1; }
    if (type === "wood") { s.x = 370; s.target = rnd(470, 590); s.dir = 1; }
    if (type === "leaf") { s.x = 210; s.target = rnd(560, 720); s.y = 250; }
    if (type === "insect") { s.target = s.x; }
    if (type === "trackway") { s.x = 300; s.w = 300; s.lastHit = "washed"; }
    setCols(s);
    if (g.arrive === "sink") s.y = surfaceY() - 20;
    if (g.arrive === "washup") { s.y = groundUnder(s); s.alpha = 0; }
    if (g.arrive === "crawl" || g.arrive === "walk") s.y = groundUnder(s);
    if (g.arrive === "float") s.y = surfaceY() + 6;
    if (g.arrive === "splash") s.y = 120;
    if (g.arrive === "hunt") s.y = groundUnder(s) - 40;
    return s;
  }
  function setCols(s) {
    if (s.type === "trackway") { s.cols = []; s.prints.forEach(function (p) { for (let c = Math.floor((p.x - 7) / CW); c <= Math.floor((p.x + 7) / CW); c++) s.cols.push(c); }); return; }
    s.cols = [];
    const c0 = Math.max(0, Math.floor((s.x - s.w / 2) / CW)), c1 = Math.min(COLS, Math.floor((s.x + s.w / 2) / CW));
    for (let c = c0; c <= c1; c++) s.cols.push(c);
  }
  function groundUnder(s) {
    let m = 1e9;
    s.cols.forEach(function (c) { m = Math.min(m, topY(c)); });
    return m === 1e9 ? topAt(s.x) : m;
  }
  function measure(s) {
    if (!s.cols.length) { s.prog = 0; s.full = false; return; }
    const top = s.y - s.h;
    let sum = 0, min = 1e9;
    s.cols.forEach(function (c) { const cov = top - topY(c); sum += clamp(cov / s.g.need, 0, 1); if (cov < min) min = cov; });
    s.prog = sum / s.cols.length;
    s.full = min >= s.g.need;
    if (s.type === "trackway" && s.prints.length < 8) s.full = false;
  }
  function spawn(type) {
    const t = type || chooseType();
    state.lastType = t;
    state.attempts++;
    const s = makeSpec(t);
    state.spec = s;
    if (t === "trackway") startWalker(s);
    burial.hidden = false;
    burialName.textContent = TYPES[t].name;
    setTimeout(function () { if (state.spec === s) say(s.g.hint, 5600); }, 400);
    return s;
  }
  function startWalker(s) {
    state.walker = { x: -60, t: 0, step: 0, spec: s, nextPrint: 70 };
  }

  /* ---------- scavengers ---------- */
  function scavKind(s) {
    if (state.site === "sea") return Math.random() < 0.6 ? "crab" : "fish";
    if (state.site === "lake") return inWater(s.x, s.y - 4) ? "fish" : "bird";
    return "bird";
  }
  function addScav(s) {
    const kind = scavKind(s), fromLeft = Math.random() < 0.5;
    const sc = { kind, x: fromLeft ? cam.x - 40 : cam.x + vw + 40, y: 0, mode: "in", t: 0, bite: 0.6, off: rnd(-s.w * 0.35, s.w * 0.35), dir: fromLeft ? 1 : -1 };
    if (kind === "crab") sc.y = topAt(clamp(sc.x, 0, W));
    if (kind === "fish") sc.y = s.y - 50;
    if (kind === "bird") sc.y = 60;
    state.scavs.push(sc);
    if (!state.told.scav) tell("scav", kind === "bird" ? "Here come the birds! Drop mud right on them to chase them off." : "A scavenger is coming! Pour mud right on it to chase it off.", 4800);
  }
  function updateScavs(dt) {
    const s = state.spec;
    for (let i = state.scavs.length - 1; i >= 0; i--) {
      const sc = state.scavs[i];
      sc.t += dt;
      if (sc.mode === "flee" || !s || s.phase !== "rest") {
        sc.mode = "flee";
        sc.x += sc.dir * -200 * dt * (sc.kind === "crab" ? 0.7 : 1);
        if (sc.kind !== "crab") sc.y -= 120 * dt;
        if (sc.x < cam.x - 120 || sc.x > cam.x + vw + 120 || sc.y < -120) state.scavs.splice(i, 1);
        continue;
      }
      const tx = s.x + sc.off, ty = s.y - s.h - (sc.kind === "bird" ? 6 : sc.kind === "fish" ? 14 : 2);
      const dx = tx - sc.x, dy = ty - sc.y, d = Math.hypot(dx, dy);
      sc.dir = dx >= 0 ? 1 : -1;
      if (d > 8) {
        const sp = sc.kind === "crab" ? 46 : sc.kind === "fish" ? 70 : 110;
        sc.x += dx / d * sp * dt;
        if (sc.kind === "crab") sc.y = topAt(clamp(sc.x, 0, W)); else sc.y += dy / d * sp * dt;
        sc.mode = "in";
      } else {
        sc.mode = "eat";
        sc.bite -= dt;
        if (sc.bite <= 0) {
          sc.bite = 0.9;
          if (s.prog < 0.55) {
            s.intact -= s.g.bite; s.lastHit = "eaten";
            sfx.bite();
            for (let k = 0; k < 5; k++) state.parts.push({ fx: true, kind: "crumb", x: sc.x, y: sc.y, vx: rnd(-50, 50), vy: rnd(-80, -20), t: 0, c: "#d8cdb0" });
          } else {
            sc.mode = "flee";
            tell("deep", "Too deep to dig up! Once it's buried well, scavengers give up.", 3800);
          }
        }
      }
    }
  }
  function scare(x, y, r) {
    state.scavs.forEach(function (sc) {
      if (sc.mode === "flee") return;
      if (Math.hypot(sc.x - x, sc.y - y) < r) {
        sc.mode = "flee";
        state.scared++;
        sfx.scare();
        save();
        renderGoals(true);
        for (let k = 0; k < 6; k++) state.parts.push({ fx: true, kind: "star", x: sc.x, y: sc.y - 10, vx: rnd(-60, 60), vy: rnd(-90, -30), t: 0 });
        if (state.scared === 1) say("Ha! A face full of mud. Scavengers back off when the mud starts flying.", 4200);
      }
    });
  }

  /* ---------- pouring ---------- */
  function sourceY() { return state.site === "sea" ? 66 : 70; }
  function emit(n, spread, speed, rough, x0) {
    for (let i = 0; i < n; i++) {
      state.parts.push({ x: (x0 != null ? x0 : aim.x) + rnd(-spread, spread), y: sourceY() + rnd(-6, 10), vx: rnd(-12, 12) + (rough ? rnd(-30, 30) : 0),
        vy: speed + rnd(0, 40), amt: rough ? 2.8 : 2.4, rough, t: 0 });
    }
  }
  function pourStart() {
    if (!state.started || state.cine) return;
    if (!state.pourHeld) newLayer();
    state.pourHeld = true;
    bPour.setAttribute("aria-pressed", "true");
  }
  function pourStop() { state.pourHeld = false; bPour.setAttribute("aria-pressed", "false"); }
  function surge(power) {
    if (!state.started || state.cine || state.time < state.surgeReady) return;
    if (state.tank < 30) { small("Not enough mud for a surge. Let the tank refill.", 1800); return; }
    const p = power != null ? power : state.gauge;
    const perfect = p >= 0.84;
    state.tank -= 30;
    state.surgeReady = state.time + 1.1;
    newLayer();
    const n = Math.round(reduced ? (30 + 70 * p) : (50 + 150 * p)) * (perfect ? 1.3 : 1);
    const amtScale = reduced ? 2 : 1;
    for (let i = 0; i < n; i++) {
      state.parts.push({ x: aim.x + rnd(-40 - 50 * p, 40 + 50 * p), y: sourceY() + rnd(-10, 20), vx: rnd(-40, 40), vy: 200 + rnd(0, 120),
        amt: 2.4 * amtScale * (perfect ? 1.25 : 1), rough: true, t: 0 });
    }
    sfx.surge(p);
    state.shake = reduced ? 0 : 0.25 + p * 0.3;
    if (perfect) { sfx.perfect(); small("🌊 PERFECT SURGE!", 1500); doFlash(); }
    else if (p < 0.4) small("A weak surge. Press when the needle is in the gold zone.", 2000);
    tell("surgeTip", perfect ? "Perfect timing! A big surge dumps a thick load of mud at once." : "Surges are strongest when the needle swings into the gold zone.", 4000);
  }

  /* ---------- waves and surprises ---------- */
  function doWave(strong) {
    const sh = shape();
    const size = sh.waveSize * (strong ? 1.8 : 1);
    for (let c = 0; c <= COLS; c++) removeTop(c, size * sh.erode(c * CW) * (0.75 + Math.random() * 0.25));
    state.wave = { t: 0, strong };
    sfx.wave();
    const s = state.spec;
    if (s && s.phase === "rest") {
      if (s.type === "trackway") {
        let hit = false;
        s.prints.forEach(function (p) {
          const cov = (s.y - s.h) - topAt(p.x);
          if (cov < 4) { p.depth = Math.max(0, p.depth - 0.34 * sh.erode(p.x)); hit = true; }
        });
        if (hit) { s.lastHit = "washed"; tell("trackWave", "The waves are smoothing the mud! Cover the prints before they wash away.", 4200); }
      } else if (s.prog < 0.3 && sh.erode(s.x) > 0.5) {
        s.intact -= 0.06; s.lastHit = "wave";
      }
    }
    if (strong) say("A storm wave! It scoured away the loose mud on top. Only a deep burial holds.", 4600);
    else tell("wave1", "That wave washed away the thin mud on top. A thick blanket of mud stays put.", 4600);
  }
  function lahar() {
    state.lahar = 1;
    sfx.rumble();
    state.shake = reduced ? 0 : 1.4;
    showBanner("Surprise!", "Volcanic mudflow!", "A fast flow of volcanic ash and mud pours down the valley.", "#7a4d2a", 4200);
    newLayer();
    for (let i = 0; i < (reduced ? 160 : 320); i++) {
      state.parts.push({ x: rnd(-30, 300), y: rnd(90, 260), vx: rnd(10, 80), vy: rnd(40, 160), amt: reduced ? 10 : 5, rough: true, t: 0, lahar: true });
    }
    setTimeout(function () { say("A volcanic mudflow! At Florissant, Colorado, a mudflow like this buried giant redwood trees, and their stumps turned to stone.", 6400); }, 1400);
  }

  /* ---------- results ---------- */
  function lose(s, why) {
    s.phase = "lost"; s.t = 0;
    state.losses++;
    sfx.lost();
    const msg = {
      rot: "Too slow! Out in the open, bacteria and oxygen broke it down. Fossils need a fast burial.",
      eaten: "The scavengers got it first. Bury remains quickly, or drop mud on scavengers to chase them away.",
      wave: "The waves tossed it around and broke it apart. A deep, quick burial protects it.",
      washed: "The waves smoothed out the mud, and the tracks are gone. Cover tracks with a gentle pour right away.",
      smeared: "That surge smeared the prints! Footprints need a gentle pour, not a flood surge.",
      escaped: s.type === "trilobite" ? "It crawled away! A living creature has to be buried while it's still close by." : "It swam off with its lunch. Bury it the moment it catches its meal!"
    };
    say(msg[why] || msg.rot, 6000);
    small(why === "escaped" ? "Got away" : "No fossil this time", 2000);
    state.next = 1.2;
  }
  function beginForming(s) {
    s.phase = "form";
    pourStop();
    state.cine = { s, t: 0, step: -1, dur: reduced ? 0.9 : 1.7 };
    state.scavs.forEach(function (sc) { sc.mode = "flee"; });
    burialNote.textContent = "Fossil forming…";
    doFlash();
  }
  function updateCine(dt) {
    const c = state.cine, s = c.s;
    c.t += dt;
    const step = Math.min(3, Math.floor(c.t / c.dur));
    if (step !== c.step) {
      c.step = step;
      const f = D.forming[step];
      showBanner("Step " + (step + 1) + " of 4", f.step, f.text, "#5a4632", c.dur * 1000 + 300);
      if (step === 1) newLayer();
      if (step === 2) sfx.perfect();
    }
    const k = (c.t - step * c.dur) / c.dur;
    if (step === 0) {
      s.stone = Math.min(0.4, s.stone + dt / (c.dur * 2.5));
      if (Math.random() < dt * 40) {
        const x = s.x + rnd(-s.w / 2, s.w / 2);
        state.parts.push({ fx: true, kind: "drop", x, y: topAt(x) + 2, vx: 0, vy: 40, t: 0, stopY: s.y - s.h / 2 });
      }
    } else if (step === 1) {
      for (let i = 0; i <= COLS; i++) if (topY(i) > 140) addSedTo(i, 26 * dt / c.dur);
      s.stone = Math.min(0.7, s.stone + dt / (c.dur * 2));
    } else if (step === 2) {
      s.stone = Math.min(1, s.stone + dt / c.dur);
      if (Math.random() < dt * 18) state.parts.push({ fx: true, kind: "spark", x: s.x + rnd(-s.w / 2, s.w / 2), y: s.y - rnd(0, s.h), vx: 0, vy: -20, t: 0 });
    } else {
      const reveal = Math.min(1, k * 1.3);
      const top = s.y - s.h + Math.min(s.h * 0.5, 6);
      const c0 = s.cols[0], c1 = s.cols[s.cols.length - 1];
      for (let i = 0; i <= COLS; i++) {
        const away = i < c0 ? c0 - i : i > c1 ? i - c1 : 0;
        const target = top - away * 2.2;
        const now = topY(i);
        if (now < target) removeTop(i, Math.min(target - now, (target - now) * reveal * 0.25 + 30 * dt));
      }
      if (c.t >= c.dur * 4) finishFossil(s);
    }
  }
  function finishFossil(s) {
    state.cine = null;
    s.phase = "done"; s.t = 0;
    const t = TYPES[s.type];
    const detail = Math.round(clamp(s.intact, 0, 1) * 100);
    const isNew = !has(s.type);
    state.found[s.type] = Math.max(state.found[s.type] || 0, detail);
    if ((s.type === "fish" || s.type === "fish-meal") && detail >= 95 && !state.perfectFish) {
      state.perfectFish = true;
      setTimeout(function () { say("A lagerstätte-quality fish! Paleontologists use that German word for fossil beds with amazing detail. You can count the scales!", 6400); }, 5200);
    }
    save();
    sfx.fossil();
    for (let i = 0; i < (reduced ? 10 : 40); i++) state.parts.push({ fx: true, kind: "spark", x: s.x + rnd(-s.w / 2, s.w / 2), y: s.y - s.h, vx: rnd(-90, 90), vy: rnd(-160, -40), t: 0 });
    const toastNode = el("div", "dive-toast-find");
    const ph = photoFor(t);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; toastNode.append(img); }
    const txt = el("div");
    const word = detail >= 95 ? "Perfect detail!" : detail >= 75 ? "Great detail" : detail >= 45 ? "Some parts missing" : "Just fragments";
    txt.append(el("small", "", (isNew ? "New page in your Fossil Log · " : "Fossil formed · ") + detail + "% detail"), el("strong", "", t.name), el("span", "", word + ". " + t.facts[0]));
    toastNode.append(txt);
    showToast(toastNode, 5200);
    say(t.say + (detail < 60 ? " It lost some detail before it was buried, though." : ""), 5200);
    burialNote.textContent = "Fossil formed!";
    renderLog(); renderTabs(); renderGoals(true);
    const opened = D.sites.find((si) => si.unlock > 0 && Object.keys(state.found).length === si.unlock && isNew);
    if (opened) setTimeout(function () { showBanner("New dig site open", opened.name, opened.intro + " Pick it in the tabs above the scene.", opened.color, 5200); }, 5600);
    state.next = 1.5;
  }

  /* ---------- input ---------- */
  function refocus() { canvas.focus({ preventScroll: true }); }
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") { if (!state.keys.l) aim.x = clamp(aim.x - 14, 10, W - 10); state.keys.l = true; e.preventDefault(); }
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") { if (!state.keys.r) aim.x = clamp(aim.x + 14, 10, W - 10); state.keys.r = true; e.preventDefault(); }
    else if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); if (!e.repeat) pourStart(); }
    else if (e.key === "f" || e.key === "F" || e.key === "Enter") { e.preventDefault(); if (!e.repeat) surge(); }
    else if (e.key === "1" || e.key === "2" || e.key === "3") { const s = D.sites[Number(e.key) - 1]; if (s) setSite(s.id, true); }
  });
  stage.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.l = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.r = false;
    if (e.key === " " || e.key === "Spacebar") pourStop();
  });
  canvas.addEventListener("blur", function () { state.keys = {}; pourStop(); });
  function pointerX(e) { const r = canvas.getBoundingClientRect(); return cam.x + (e.clientX - r.left) / r.width * vw; }
  let dragging = false;
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    refocus();
    dragging = true;
    aim.x = clamp(pointerX(e), 10, W - 10);
    pourStart();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!state.started) return;
    if (dragging || e.pointerType === "mouse") aim.x = clamp(pointerX(e), 10, W - 10);
  });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { dragging = false; pourStop(); }); });
  bPour.addEventListener("pointerdown", function (e) { e.preventDefault(); pourStart(); });
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { bPour.addEventListener(t, function () { pourStop(); }); });
  bPour.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pourStart(); } });
  bPour.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") pourStop(); });
  bPour.addEventListener("click", function (e) { e.preventDefault(); });
  bSurge.addEventListener("click", function () { surge(); refocus(); });
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.perfect(); refocus(); });
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    say("Welcome to Fossil Maker! A creature will show up soon. Drag on the scene (or use ⬅ ➡ and hold Space) to pour mud on it.", 6000);
    loop();
  });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Empty your Fossil Log and start over?")) return;
    state.found = {}; state.scared = 0; state.perfectFish = false; state.celebrated = false; state.attempts = 0;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderLog(); renderGoals(false); setSite("sea", false);
  });

  /* ---------- sizing ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    cw = r.width; ch = r.height;
    scale = canvas.height / H;
    vw = canvas.width / scale;
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  function update(dt) {
    state.time += dt;
    const k = state.keys;
    if (!state.cine) aim.x = clamp(aim.x + ((k.r ? 1 : 0) - (k.l ? 1 : 0)) * 360 * dt, 10, W - 10);
    // camera: show the whole site if it fits, otherwise follow the aim
    const tx = vw >= W ? (W - vw) / 2 : clamp(aim.x - vw / 2, 0, W - vw);
    cam.x += (tx - cam.x) * (1 - Math.pow(0.002, dt));
    if (vw >= W) cam.x = tx;

    // mud tank and pouring
    const pouring = state.pourHeld && !state.cine && state.tank > 0;
    if (pouring) {
      state.tank = Math.max(0, state.tank - 24 * dt);
      state.emitAcc = (state.emitAcc || 0) + dt * (reduced ? 40 : 80);
      const n = Math.floor(state.emitAcc);
      state.emitAcc -= n;
      emit(n, 9, 170, false);
      if (reduced && n) for (let i = state.parts.length - n; i < state.parts.length; i++) state.parts[i].amt = 4;
      if (Math.random() < dt * 5) sfx.pour();
      if (state.tank <= 0) tell("empty", "The mud tank is empty. Let go for a moment and it refills.", 3600);
    } else state.tank = Math.min(100, state.tank + 17 * dt);
    state.gauge = 0.5 - 0.5 * Math.cos(state.time * Math.PI * 2 / 1.7);

    // falling sediment
    for (let i = state.parts.length - 1; i >= 0; i--) {
      const p = state.parts[i];
      p.t += dt;
      if (p.fx) {
        if (p.kind === "drop") { p.y += p.vy * dt; if (p.y >= p.stopY) state.parts.splice(i, 1); continue; }
        p.vy += (p.kind === "conf" ? 30 : 260) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.t > (p.kind === "conf" ? 5 : 1.2)) state.parts.splice(i, 1);
        continue;
      }
      const wet = inWater(p.x, p.y);
      p.vy += (wet ? 140 : 520) * dt;
      const cap = wet ? (p.rough ? 340 : 250) : 560;
      if (p.vy > cap) p.vy = cap;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (wet) p.vx *= Math.pow(0.4, dt);
      if (p.x < -10 || p.x > W + 10) { state.parts.splice(i, 1); continue; }
      if (state.scavs.length && Math.random() < 0.5) scare(p.x, p.y, p.rough ? 34 : 22);
      const gy = topAt(p.x);
      if (p.y >= gy) {
        const s = state.spec;
        if (s && s.type === "trackway" && s.phase === "rest" && p.rough && !p.lahar) {
          s.prints.forEach(function (pr) {
            if (Math.abs(pr.x - p.x) < 10 && (s.y - s.h) - topAt(pr.x) < 5) { pr.depth -= 0.025; s.lastHit = "smeared"; }
          });
        }
        if (s && s.type === "trilobite" && !s.stuck && Math.abs(p.x - s.x) < s.w / 2 + 4) s.mud = (s.mud || 0) + p.amt;
        deposit(p.x, p.amt);
        if (!reduced && Math.random() < 0.08) state.parts.push({ fx: true, kind: "puff", x: p.x, y: gy, vx: rnd(-20, 20), vy: rnd(-40, -10), t: 0 });
        state.parts.splice(i, 1);
      }
    }
    relax(); relax();

    updateSpec(dt);
    updateScavs(dt);
    if (state.cine) updateCine(dt);

    // waves
    if (state.spec && !state.cine && (state.spec.phase === "rest" || state.spec.phase === "arrive")) {
      state.waveT -= dt;
      if (state.waveT < 1.6 && !state.waveWarn) { state.waveWarn = true; small(state.site === "river" ? "🌊 Flood pulse coming!" : "🌊 Wave coming!", 1500); }
      if (state.waveT <= 0) {
        const strong = state.site === "sea" && Math.random() < 0.2;
        doWave(strong);
        state.waveWarn = false;
        state.waveT = 9 + Math.random() * 5;
      }
    }
    if (state.wave) { state.wave.t += dt; if (state.wave.t > 1.6) state.wave = null; }

    // the volcanic mudflow surprise (riverbank, once per visit)
    if (state.site === "river" && !state.lahar && state.spec && state.spec.phase === "rest" && !state.cine && state.spec.t > 9 && state.spec.prog < 0.6 && Math.random() < dt * 0.12) lahar();

    // next creature
    if (!state.spec && !state.cine) {
      state.next -= dt;
      if (state.next <= 0) spawn();
    }
    state.shake = Math.max(0, state.shake - dt);
    state.fade = Math.max(0, state.fade - dt * 2);
    updateHud();
  }

  function updateSpec(dt) {
    const s = state.spec;
    if (!s) return;
    s.t += dt;
    const g = s.g, surf = surfaceY();
    if (s.phase === "arrive") {
      if (g.arrive === "sink") {
        s.vy = Math.min(95, s.vy + 90 * dt);
        s.y += s.vy * dt;
        s.x += Math.sin(s.t * 2) * 10 * dt;
        setCols(s);
        if (s.y >= groundUnder(s)) { s.y = groundUnder(s); rest(s); }
      } else if (g.arrive === "washup") {
        s.alpha = Math.min(1, s.alpha + dt);
        if (s.alpha >= 1) rest(s);
      } else if (g.arrive === "crawl") {
        crawl(s, dt);
        if (Math.abs(s.x - s.target) < 4 || (s.mud || 0) > 20) rest(s);
      } else if (g.arrive === "walk") {
        walk(dt);
      } else if (g.arrive === "drift") {
        const tx = s.target;
        s.x += (tx - s.x) * dt * 0.5 + Math.sin(s.t * 3) * 30 * dt;
        s.y += 34 * dt;
        s.tilt = Math.sin(s.t * 3) * 0.5;
        setCols(s);
        if (s.y >= groundUnder(s)) { s.y = groundUnder(s); s.tilt = 0; rest(s); }
      } else if (g.arrive === "splash") {
        if (s.y < surf - 2 && !s.floating) { s.y += 160 * dt; if (s.y >= surf - 2) { s.y = surf - 2; s.floating = 2.4; splash(s.x, surf); } }
        else if (s.floating > 0) { s.floating -= dt; s.x += Math.sin(s.t * 5) * 6 * dt; if (s.floating <= 0) s.floating = -1; }
        else { s.y += 36 * dt; setCols(s); if (s.y >= groundUnder(s)) { s.y = groundUnder(s); rest(s); } }
      } else if (g.arrive === "float") {
        if (!s.sinking) { s.x += 46 * dt; s.y = surf + 6 + Math.sin(s.t * 2) * 2; if (s.x >= s.target) s.sinking = true; }
        else { s.y += 30 * dt; s.x += 6 * dt; }
        setCols(s);
        if (s.sinking && s.y >= groundUnder(s)) { s.y = groundUnder(s); rest(s); }
      } else if (g.arrive === "hunt") {
        s.x -= 90 * dt;
        s.prey.x = Math.min(s.prey.x, s.x - 70) - 30 * dt;
        s.y = groundUnder(s) - 30 + Math.sin(s.t * 3) * 6;
        setCols(s);
        if (s.x <= s.target) { s.prey.caught = true; s.y = groundUnder(s); rest(s); s.meal = 16; say("Gulp! It caught the little fish. Bury it right now!", 3400); }
      }
      return;
    }
    if (s.phase === "rest") {
      measure(s);
      if (s.alive && s.type === "trilobite") {
        if (!s.stuck && (s.prog > 0.12 || (s.mud || 0) > 20)) { s.stuck = true; tell("stuck", "It's stuck in the mud! Keep pouring and bury it completely.", 3600); }
        if (!s.stuck) {
          crawl(s, dt);
          s.life -= dt;
          if (s.life < 8) tell("triloLeave", "The trilobite is heading off! Bury it before it crawls away.", 3600);
          if (s.life <= 0 || s.x > W + 40) { lose(s, "escaped"); return; }
        }
      }
      if (s.type === "fish-meal") {
        s.meal -= dt;
        if (s.meal <= 0 && s.prog < 0.3) { lose(s, "escaped"); return; }
      }
      if (s.type === "trackway") {
        s.intact = s.prints.reduce((a, p) => a + Math.max(0, p.depth), 0) / Math.max(1, s.prints.length);
        s.intact -= 0; // drying is handled per print
        s.prints.forEach(function (p) { if ((s.y - s.h) - topAt(p.x) < 4) p.depth -= g.decay * dt; });
      } else if (!s.alive) {
        const wet = inWater(s.x, s.y - 4);
        s.intact -= g.decay * Math.pow(1 - s.prog, 1.6) * (wet ? 1 : 1.3) * dt;
        if (g.scav && s.scavN < (g.many || 1)) {
          s.scavT -= dt * (1 - s.prog);
          if (s.scavT <= 0) { addScav(s); s.scavN++; s.scavT = 5; }
        }
      }
      if (s.intact <= 0.02) { lose(s, s.lastHit); return; }
      if (s.full) {
        s.seal += dt;
        if (s.seal >= 1.1) beginForming(s);
      } else s.seal = Math.max(0, s.seal - dt * 2);
      if (s.prog > 0.5) tell("halfway", "Good, it's half buried. Less oxygen reaches it now, so it breaks down more slowly.", 4400);
      return;
    }
    if (s.phase === "lost" || s.phase === "done") {
      if (s.phase === "lost") s.alpha = Math.max(0, 1 - s.t / 1.2);
      if (s.t > (s.phase === "done" ? 3.6 : 2.4)) {
        state.spec = null; state.walker = null; state.scavs = [];
        burial.hidden = true;
        state.fade = 1;
        resetTerrain();
        state.lahar = 0;
      }
    }
  }
  function rest(s) {
    s.phase = "rest"; s.t = 0;
    setCols(s);
    s.y = s.type === "trackway" ? s.y : groundUnder(s);
    if (s.type !== "trilobite") s.alive = s.type === "fish-meal";
  }
  function crawl(s, dt) {
    s.x += (s.phase === "rest" ? 12 : 44) * dt * (s.x < s.target ? 1 : -1);
    if (s.phase === "rest" && Math.abs(s.x - s.target) < 4) s.target = s.target > W / 2 ? W + 80 : s.target + 200;
    setCols(s);
    // it can climb over a thin sprinkle of mud, but a fast, thick pour traps it
    s.y = Math.max(groundUnder(s), s.y - 20 * dt);
  }
  function walk(dt) {
    const wk = state.walker;
    if (!wk) return;
    const s = wk.spec;
    wk.t += dt;
    wk.x += 70 * dt;
    if (wk.x >= wk.nextPrint && s.prints.length < 8) {
      const px = wk.nextPrint;
      s.prints.push({ x: px, depth: 1, foot: s.prints.length % 2 });
      wk.nextPrint += 44;
      if (s.prints.length === 1) s.y = topAt(px) + 1;
      setCols(s);
    }
    if (wk.x > W + 80 || (s.prints.length >= 8 && wk.x > 560)) {
      state.walker = null;
      s.y = Math.min.apply(null, s.prints.map((p) => topAt(p.x))) + 1;
      s.phase = "rest"; s.t = 0;
      tell("trackGo", "There's the trackway! Pour gently along the prints. A flood surge would smear them.", 4600);
    }
  }
  function splash(x, y) {
    for (let i = 0; i < (reduced ? 4 : 14); i++) state.parts.push({ fx: true, kind: "splash", x, y, vx: rnd(-70, 70), vy: rnd(-140, -40), t: 0 });
  }

  /* ---------- HUD ---------- */
  let lastHud = "";
  function updateHud() {
    tankFill.style.width = state.tank.toFixed(0) + "%";
    tankBox.classList.toggle("is-low", state.tank < 30);
    surgeNeedle.style.left = (state.gauge * 100).toFixed(1) + "%";
    surgeBox.classList.toggle("is-hot", state.gauge >= 0.84 && state.time >= state.surgeReady);
    const s = state.spec;
    if (!s) return;
    const key = Math.round(s.prog * 100) + "|" + Math.round(s.intact * 100) + "|" + s.phase + "|" + s.full + "|" + (s.seal > 0);
    if (key === lastHud) return;
    lastHud = key;
    burialFill.style.width = Math.round(s.prog * 100) + "%";
    burialBar.classList.toggle("is-full", s.full);
    detailFill.style.width = Math.round(clamp(s.intact, 0, 1) * 100) + "%";
    detailBar.classList.toggle("is-low", s.intact < 0.4);
    if (s.phase === "arrive") burialNote.textContent = s.type === "trackway" ? "Wait for the tracks…" : "Arriving…";
    else if (s.phase === "rest") burialNote.textContent = s.full ? "Deep enough! Sealing…" : s.prog > 0.6 ? "Almost deep enough" : s.prog > 0.05 ? "Keep pouring" : "Not buried";
    else if (s.phase === "lost") burialNote.textContent = "Lost";
  }

  /* ---------- drawing helpers ---------- */
  const INK = "rgba(30,22,14,.85)";
  function E(x, y, rx, ry, fill, stroke, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || INK; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function poly(pts, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || INK; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(); }
  }
  function mix(a, b, f) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const r = Math.round((pa >> 16) + (((pb >> 16) - (pa >> 16)) * f));
    const g = Math.round(((pa >> 8) & 255) + ((((pb >> 8) & 255) - ((pa >> 8) & 255)) * f));
    const bl = Math.round((pa & 255) + (((pb & 255) - (pa & 255)) * f));
    return "rgb(" + r + "," + g + "," + bl + ")";
  }
  // a specimen's colors fade toward brown as it rots and toward gray stone as it fossilizes
  function col(c, s) {
    const rot = 1 - clamp(s.intact, 0, 1);
    const a = mix(c, "#6b5a3e", rot * 0.6);
    return s.stone > 0 ? mix(c, "#b9ae98", s.stone) : a;
  }

  /* ---------- specimen drawings (game illustrations only) ---------- */
  const ART = {
    brachiopod: function (s) {
      ctx.beginPath(); ctx.moveTo(-18, -1); ctx.quadraticCurveTo(-19, -18, 0, -17); ctx.quadraticCurveTo(19, -18, 18, -1); ctx.closePath();
      ctx.fillStyle = col("#d9b27c", s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(60,40,20,.45)"; ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(i * 5.5, -15); ctx.stroke(); }
      E(0, -1, 5, 3, col("#b88d58", s));
    },
    trilobite: function (s, t) {
      if (s.alive && s.phase !== "form") {
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) { const l = Math.sin(t * 12 + i) * 3; ctx.beginPath(); ctx.moveTo(-14 + i * 6, -3); ctx.lineTo(-16 + i * 6 + l, 1); ctx.stroke(); }
      }
      E(0, -7, 22, 7, col("#7d6a55", s));
      E(15, -7, 8, 7, col("#8e7a63", s));
      ctx.strokeStyle = "rgba(30,20,10,.6)"; ctx.lineWidth = 1.2;
      for (let i = -3; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 5, -13); ctx.lineTo(i * 5, -1); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(-20, -9.5); ctx.lineTo(10, -9.5); ctx.moveTo(-20, -4.5); ctx.lineTo(10, -4.5); ctx.stroke();
      E(17, -10, 2, 2, "#222", false);
    },
    ammonite: function (s, t) {
      if (s.phase === "arrive" && !s.stone) {
        ctx.strokeStyle = col("#c98f6a", s); ctx.lineWidth = 2.5; ctx.lineCap = "round";
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(14, -14 + i * 2); ctx.quadraticCurveTo(24, -12 + i * 3, 30 + Math.sin(t * 4 + i) * 3, -6 + i * 4); ctx.stroke(); }
      }
      E(0, -18, 18, 18, col("#e0c69a", s));
      ctx.strokeStyle = "rgba(80,50,25,.7)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 5; a += 0.15) { const r = 2 + a * 1.05; const x = Math.cos(a) * r, y = -18 + Math.sin(a) * r; if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11, -18 + Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 17, -18 + Math.sin(a) * 17); ctx.stroke(); }
    },
    fish: function (s, t) { fishArt(s, t, 1, "#8fb3c9", false); },
    "fish-meal": function (s, t) { fishArt(s, t, 1.3, "#a9b98c", true); },
    leaf: function (s) {
      ctx.save(); ctx.rotate(s.tilt || 0);
      ctx.beginPath();
      ctx.moveTo(-20, -3); ctx.quadraticCurveTo(-8, -16, 4, -12); ctx.lineTo(9, -15); ctx.lineTo(10, -9); ctx.lineTo(18, -8); ctx.quadraticCurveTo(10, 2, -20, -3);
      ctx.fillStyle = col("#6fa848", s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = "rgba(40,60,20,.6)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-24, -2); ctx.lineTo(14, -8); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-12 + i * 7, -3.5 - i); ctx.lineTo(-8 + i * 7, -11 - i); ctx.moveTo(-12 + i * 7, -3.5 - i); ctx.lineTo(-7 + i * 7, 0 - i); ctx.stroke(); }
      ctx.restore();
    },
    insect: function (s, t) {
      const flap = s.phase === "arrive" && s.y < surfaceY() - 4 ? Math.sin(t * 40) * 0.6 : 0;
      ctx.fillStyle = s.stone ? "rgba(150,140,120,.6)" : "rgba(220,235,255,.65)";
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
      ctx.save(); ctx.translate(-2, -6); ctx.rotate(-0.3 - flap); E(-8, -4, 11, 3.5, ctx.fillStyle, INK); ctx.restore();
      ctx.save(); ctx.translate(2, -6); ctx.rotate(0.3 + flap); E(8, -4, 11, 3.5, ctx.fillStyle, INK); ctx.restore();
      E(0, -4, 10, 3, col("#4b3a28", s));
      E(10, -4, 3, 3, col("#3a2c1e", s));
      ctx.beginPath(); ctx.moveTo(-4, -2); ctx.lineTo(-7, 2); ctx.moveTo(1, -2); ctx.lineTo(0, 2); ctx.moveTo(5, -2); ctx.lineTo(8, 2); ctx.stroke();
    },
    bone: function (s) {
      const c = col("#efe3c6", s);
      E(60, -18, 14, 10, c);
      E(70, -14, 6, 4, c);
      for (let i = 0; i < 9; i++) E(44 - i * 12, -22 + Math.sin(i * 0.6) * 3, 6, 5, c);
      for (let i = 0; i < 9; i++) E(-64 - i * 2, -20 + i * 2.2, 3, 3, c);
      ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(10 - i * 11, -20); ctx.quadraticCurveTo(14 - i * 11, -6, 4 - i * 11, -3); ctx.stroke(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(10 - i * 11, -20); ctx.quadraticCurveTo(14 - i * 11, -6, 4 - i * 11, -3); ctx.stroke(); }
      ctx.lineWidth = 6; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.moveTo(8, -6); ctx.lineTo(26, -3); ctx.moveTo(-46, -8); ctx.lineTo(-30, -3); ctx.moveTo(-50, -6); ctx.lineTo(-66, -3); ctx.stroke();
      E(58, -20, 2.5, 2.5, "#3a2f24", false);
    },
    wood: function (s) {
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-60, -26, 116, 26, 8) : ctx.rect(-60, -26, 116, 26);
      ctx.fillStyle = col("#7a5434", s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(40,24,10,.5)"; ctx.lineWidth = 1.2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-52 + i * 18, -22); ctx.lineTo(-40 + i * 18, -5); ctx.stroke(); }
      E(56, -13, 9, 13, col("#c99a63", s));
      ctx.strokeStyle = "rgba(90,55,25,.7)";
      for (let r = 3; r < 12; r += 3) { ctx.beginPath(); ctx.ellipse(56, -13, r * 0.7, r, 0, 0, Math.PI * 2); ctx.stroke(); }
      ctx.strokeStyle = col("#6a4a2c", s); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-30, -26); ctx.lineTo(-38, -38); ctx.stroke();
    }
  };
  function fishArt(s, t, k, color, meal) {
    ctx.save(); ctx.scale(k * (s.dir || 1), k);
    const dead = !s.alive;
    const wag = dead || s.stone ? 0 : Math.sin(t * 10) * 4;
    poly([-24, -9, -36, -17 + wag, -34, -9, -36, -1 + wag], col(mix(color, "#557085", 0.3), s));
    ctx.beginPath(); ctx.moveTo(26, -9); ctx.quadraticCurveTo(10, -22, -12, -15); ctx.quadraticCurveTo(-26, -11, -26, -9); ctx.quadraticCurveTo(-24, -3, -10, -2); ctx.quadraticCurveTo(14, 0, 26, -9);
    ctx.fillStyle = col(color, s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly([-4, -16, 4, -24, 10, -15], col(mix(color, "#557085", 0.3), s));
    ctx.strokeStyle = "rgba(30,40,50,.35)"; ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(14 - i * 6, -16); ctx.lineTo(14 - i * 6, -3); ctx.stroke(); }
    if (s.stone > 0.5) { ctx.strokeStyle = "rgba(60,50,40,.6)"; ctx.beginPath(); ctx.moveTo(-22, -9); ctx.lineTo(20, -9); ctx.stroke(); }
    if (dead && !meal) { ctx.strokeStyle = "#222"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(15, -13); ctx.lineTo(19, -9); ctx.moveTo(19, -13); ctx.lineTo(15, -9); ctx.stroke(); }
    else E(17, -11, 2.4, 2.4, "#fff", INK);
    if (meal && s.prey && s.prey.caught) {
      ctx.save(); ctx.translate(30, -8); ctx.rotate(0.2);
      ctx.beginPath(); ctx.ellipse(6, 0, 9, 3.5, 0, 0, Math.PI * 2); ctx.fillStyle = col("#c9d3d8", s); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
      poly([14, 0, 20, -4, 20, 4], col("#c9d3d8", s));
      ctx.restore();
    }
    ctx.restore();
  }
  function drawSpec(s, t, ghost) {
    if (s.type === "trackway") { drawPrints(s, ghost); return; }
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.type === "fish-meal" && s.phase === "arrive") ctx.translate(0, 0);
    ctx.globalAlpha = (s.alpha != null ? s.alpha : 1) * (ghost ? 0.55 : 1) * (0.55 + 0.45 * clamp(s.intact, 0, 1));
    if (ghost) { ctx.setLineDash([4, 3]); }
    (ART[s.type] || ART.brachiopod)(s, t);
    ctx.setLineDash([]);
    ctx.restore();
    // rot spots and buzzing flies
    if (!ghost && s.phase === "rest" && !s.alive && s.intact < 0.85 && s.type !== "trackway") {
      const n = Math.round((1 - s.intact) * 7);
      for (let i = 0; i < n; i++) E(s.x - s.w / 2 + ((i * 37) % s.w), s.y - s.h * 0.5 + ((i * 13) % 7) - 3, 3, 2, "rgba(70,55,25,.55)", false);
      if (!inWater(s.x, s.y - 4)) for (let i = 0; i < 3; i++) E(s.x + Math.sin(t * 7 + i * 2) * 20, s.y - s.h - 12 + Math.cos(t * 9 + i) * 8, 1.6, 1.6, "#222", false);
    }
    if (s.type === "fish-meal" && s.phase === "arrive" && s.prey && !s.prey.caught) {
      ctx.save(); ctx.translate(s.prey.x, s.y - 6); ctx.scale(-1, 1);
      E(0, 0, 9, 3.5, "#c9d3d8"); poly([8, 0, 14, -4, 14, 4], "#c9d3d8");
      ctx.restore();
    }
  }
  function drawPrints(s, ghost) {
    s.prints.forEach(function (p) {
      const d = clamp(p.depth, 0, 1);
      if (d <= 0.02) return;
      const y = s.y - 1;
      ctx.save(); ctx.translate(p.x, y + (p.foot ? 4 : -2));
      ctx.globalAlpha = (ghost ? 0.6 : 1) * (0.25 + 0.75 * d);
      ctx.fillStyle = s.stone ? "#8a806c" : "#4a3a26";
      ctx.strokeStyle = ghost ? "#fff3c4" : "rgba(0,0,0,.35)"; ctx.lineWidth = 1.2;
      if (ghost) ctx.setLineDash([3, 2]);
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 2.6, 0, 0, Math.PI * 2); ctx.fill(); if (ghost) ctx.stroke();
      ctx.beginPath(); ctx.ellipse(8, -1, 6, 1.6, -0.25, 0, Math.PI * 2); ctx.ellipse(8, 1.5, 6, 1.6, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }
  function drawWalker(t) {
    const wk = state.walker;
    if (!wk) return;
    const y = topAt(clamp(wk.x, 0, W)) - 2, step = Math.sin(wk.t * 9);
    ctx.save(); ctx.translate(wk.x, y);
    ctx.strokeStyle = "#5f6b3c"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-4, -40); ctx.lineTo(-4 + step * 10, -2); ctx.moveTo(4, -40); ctx.lineTo(4 - step * 10, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, -50); ctx.quadraticCurveTo(-40, -52, -64, -40); ctx.lineWidth = 9; ctx.stroke();
    E(0, -50, 22, 14, "#7a8a4c");
    ctx.beginPath(); ctx.moveTo(14, -56); ctx.quadraticCurveTo(24, -78, 30, -80); ctx.strokeStyle = "#7a8a4c"; ctx.lineWidth = 9; ctx.stroke();
    E(36, -82, 11, 7, "#7a8a4c");
    E(40, -84, 2, 2, "#111", false);
    ctx.restore();
  }
  function drawScav(sc, t) {
    ctx.save(); ctx.translate(sc.x, sc.y); ctx.scale(sc.dir, 1);
    if (sc.kind === "crab") {
      const w = Math.sin(t * 14) * 3;
      ctx.strokeStyle = "#7a2414"; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 6, -6); ctx.lineTo(-10 + i * 6 + w, 0); ctx.moveTo(-6 + i * 6, -6); ctx.lineTo(-2 + i * 6 - w, 0); ctx.stroke(); }
      E(0, -9, 13, 7, "#d2553a");
      E(14, -14, 5, 4, "#d2553a"); E(-14, -14, 5, 4, "#d2553a");
      E(4, -16, 1.8, 1.8, "#111", false); E(-4, -16, 1.8, 1.8, "#111", false);
    } else if (sc.kind === "fish") {
      const w = Math.sin(t * 12) * 4;
      poly([-14, 0, -24, -7 + w, -24, 7 + w], "#6e8f9e");
      E(0, 0, 16, 7, "#88a9b8");
      E(9, -2, 2, 2, "#111", false);
      if (sc.mode === "eat") { ctx.strokeStyle = "#111"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(15, 1); ctx.lineTo(12, 3); ctx.stroke(); }
    } else {
      const flap = sc.mode === "eat" ? 0.1 : Math.sin(t * 14) * 0.8;
      E(0, -8, 12, 7, "#3b3b46");
      E(12, -14, 6, 5, "#3b3b46");
      poly([17, -14, 24, -12, 17, -11], "#e0a526");
      ctx.save(); ctx.translate(-2, -10); ctx.rotate(-0.4 - flap); E(-6, -6, 12, 4, "#2c2c35"); ctx.restore();
      E(14, -15, 1.4, 1.4, "#fff", false);
      if (sc.mode === "eat") { ctx.strokeStyle = "#e0a526"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(-2, 2); ctx.moveTo(4, -2); ctx.lineTo(4, 2); ctx.stroke(); }
    }
    ctx.restore();
  }

  /* ---------- scenery ---------- */
  function drawScenery(t) {
    const site = state.site, x0 = cam.x - 4, x1 = cam.x + vw + 4;
    if (site === "sea") {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#5fb7d6"); g.addColorStop(0.5, "#2c7fa6"); g.addColorStop(1, "#164a6b");
      ctx.fillStyle = g; ctx.fillRect(x0, 0, x1 - x0, H);
      ctx.fillStyle = "rgba(255,255,255,.08)";
      for (let i = 0; i < 5; i++) { const bx = 80 + i * 210 + Math.sin(t * 0.3 + i) * 20; poly([bx, 0, bx + 60, 0, bx + 140, 460, bx + 40, 460], "rgba(255,255,255,.06)", false); }
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, 16 + Math.sin(x / 30 + t * 2) * 3); ctx.stroke();
      ctx.strokeStyle = "rgba(30,90,60,.5)"; ctx.lineWidth = 5; ctx.lineCap = "round";
      [60, 120, 860, 910].forEach(function (sx, i) {
        ctx.beginPath(); ctx.moveTo(sx, base[Math.floor(sx / CW)]);
        for (let k = 1; k < 7; k++) ctx.lineTo(sx + Math.sin(t * 1.3 + k + i) * 7, base[Math.floor(sx / CW)] - k * 16);
        ctx.stroke();
      });
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, 380);
      sky.addColorStop(0, site === "lake" ? "#8fd0f0" : "#f3c48e"); sky.addColorStop(1, site === "lake" ? "#dff1f7" : "#fbe7c4");
      ctx.fillStyle = sky; ctx.fillRect(x0, 0, x1 - x0, H);
      E(site === "lake" ? 820 : 140, 70, 30, 30, site === "lake" ? "#fff6c8" : "#fff1b8", false);
      ctx.fillStyle = site === "lake" ? "#8bb07a" : "#c79a6a";
      ctx.beginPath(); ctx.moveTo(x0, 330);
      for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, 300 - 40 * Math.sin(x / 160) - 20 * Math.sin(x / 61));
      ctx.lineTo(x1, 400); ctx.lineTo(x0, 400); ctx.fill();
      if (site === "river") {
        poly([600, 300, 700, 170, 760, 180, 860, 300], "#8a6a58", false);
        if (state.lahar) { ctx.fillStyle = "rgba(120,110,100,.5)"; E(728, 150, 40 + Math.sin(t) * 4, 24, "rgba(120,110,100,.5)", false); }
      }
      // shore trees
      const trees = site === "lake" ? [[90, 1], [200, 1.25], [330, 0.9]] : [[60, 1], [810, 1.1], [900, 0.9]];
      trees.forEach(function (tr) {
        const bx = tr[0], by = base[Math.floor(bx / CW)] - total[Math.floor(bx / CW)], k = tr[1];
        ctx.fillStyle = "#6b4a2b"; ctx.fillRect(bx - 6 * k, by - 120 * k, 12 * k, 120 * k);
        E(bx, by - 140 * k, 52 * k, 44 * k, site === "lake" ? "#4f8f3a" : "#5f8a3a", "rgba(0,0,0,.2)");
        E(bx - 30 * k, by - 120 * k, 30 * k, 26 * k, site === "lake" ? "#5e9e45" : "#6c9a45", false);
        E(bx + 28 * k, by - 124 * k, 30 * k, 26 * k, site === "lake" ? "#5e9e45" : "#6c9a45", false);
      });
    }
  }
  function drawWater(t) {
    if (state.site === "sea") return;
    const sy = surfaceY();
    ctx.fillStyle = state.site === "lake" ? "rgba(52,128,160,.45)" : "rgba(64,118,128,.55)";
    ctx.beginPath();
    ctx.moveTo(cam.x - 4, sy);
    for (let x = cam.x - 4; x <= cam.x + vw + 4; x += 8) ctx.lineTo(x, sy + Math.sin(x / 26 + t * 2) * 1.5);
    ctx.lineTo(cam.x + vw + 4, H); ctx.lineTo(cam.x - 4, H); ctx.closePath();
    ctx.save(); ctx.clip();
    // water only above the ground
    ctx.beginPath(); ctx.moveTo(cam.x - 4, sy - 4);
    for (let c = 0; c <= COLS; c++) ctx.lineTo(c * CW, base[c] - total[c]);
    ctx.lineTo(cam.x + vw + 4, base[COLS]); ctx.lineTo(cam.x + vw + 4, sy - 4); ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2;
    ctx.beginPath();
    let on = false;
    for (let x = 0; x <= W; x += 8) {
      const wet = base[Math.floor(x / CW)] - total[Math.floor(x / CW)] > sy;
      const y = sy + Math.sin(x / 26 + t * 2) * 1.5;
      if (wet) { if (!on) { ctx.moveTo(x, y); on = true; } else ctx.lineTo(x, y); } else on = false;
    }
    ctx.stroke();
  }
  // cutaway: older rock layers below the ground line
  function drawBedrock() {
    const x0 = cam.x - 4, x1 = cam.x + vw + 4;
    const bands = state.site === "sea" ? ["#6e6450", "#857860", "#5d5443", "#7b6e57"] : state.site === "lake" ? ["#7d735e", "#968a70", "#6a614f", "#8b7f66"] : ["#7a5c40", "#916f4d", "#664c34", "#846547"];
    for (let b = 0; b < 4; b++) {
      ctx.beginPath();
      ctx.moveTo(x0, base[0] + b * 34);
      for (let c = 0; c <= COLS; c++) ctx.lineTo(c * CW, base[c] + b * 34 + 4 * Math.sin(c / 9 + b));
      ctx.lineTo(x1, base[COLS] + b * 34); ctx.lineTo(x1, H + 10); ctx.lineTo(x0, H + 10); ctx.closePath();
      ctx.fillStyle = bands[b]; ctx.fill();
    }
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, base[0]);
    for (let c = 0; c <= COLS; c++) ctx.lineTo(c * CW, base[c]);
    ctx.lineTo(x1, base[COLS]); ctx.stroke();
  }
  function drawSediment() {
    const cum = new Float32Array(COLS + 1);
    layers.forEach(function (L) {
      if (L.sum < 0.5) return;
      ctx.beginPath();
      for (let c = 0; c <= COLS; c++) { const y = base[c] - cum[c] - L.th[c]; if (c === 0) ctx.moveTo(c * CW, y); else ctx.lineTo(c * CW, y); }
      for (let c = COLS; c >= 0; c--) ctx.lineTo(c * CW, base[c] - cum[c] + 0.5);
      ctx.closePath();
      ctx.fillStyle = L.color; ctx.fill();
      for (let c = 0; c <= COLS; c++) cum[c] += L.th[c];
    });
    ctx.strokeStyle = "rgba(40,28,14,.45)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let c = 0; c <= COLS; c++) { const y = base[c] - total[c]; if (c === 0) ctx.moveTo(0, y); else ctx.lineTo(c * CW, y); }
    ctx.stroke();
  }
  function drawSource(t) {
    if (!state.started || state.cine) return;
    const x = aim.x, y = sourceY();
    const pouring = state.pourHeld && state.tank > 0;
    const c = state.site === "lake" ? ["#9c927d", "#b9b09a"] : state.site === "river" ? ["#8a6544", "#a57d55"] : ["#7d6c4f", "#9b8763"];
    for (let i = 0; i < 5; i++) E(x - 24 + i * 12, y - 12 + Math.sin(t * 5 + i) * 3, 16 - Math.abs(i - 2) * 2, 12, c[i % 2], "rgba(40,28,14,.5)");
    poly([x - 8, y, x + 8, y, x, y + 12], "#f5c431", "#5a4200");
    // aim guide down to the ground
    const gy = topAt(x);
    ctx.save();
    ctx.strokeStyle = pouring ? "rgba(255,240,180,.0)" : "rgba(255,240,180,.75)"; ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
    ctx.beginPath(); ctx.moveTo(x, y + 16); ctx.lineTo(x, gy - 6); ctx.stroke();
    ctx.setLineDash([]);
    E(x, gy - 2, 14, 4, false, "rgba(255,224,120,.95)");
    ctx.restore();
  }
  function drawParts() {
    state.parts.forEach(function (p) {
      if (!p.fx) { ctx.fillStyle = p.rough ? "#7a5f3e" : "#8f7653"; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); return; }
      const a = Math.max(0, 1 - p.t / (p.kind === "conf" ? 5 : 1.2));
      if (p.kind === "drop") E(p.x, p.y, 2, 3, "rgba(90,180,255,.9)", false);
      else if (p.kind === "spark") { ctx.globalAlpha = a; E(p.x, p.y, 3, 3, "#fff3a6", false); ctx.globalAlpha = 1; }
      else if (p.kind === "star") { ctx.globalAlpha = a; ctx.fillStyle = "#ffd84d"; ctx.font = "bold 14px sans-serif"; ctx.fillText("✦", p.x, p.y); ctx.globalAlpha = 1; }
      else if (p.kind === "crumb") { ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 3, 3); ctx.globalAlpha = 1; }
      else if (p.kind === "splash") { ctx.globalAlpha = a; E(p.x, p.y, 2, 2, "rgba(230,245,255,.9)", false); ctx.globalAlpha = 1; }
      else if (p.kind === "puff") { ctx.globalAlpha = a * 0.6; E(p.x, p.y, 5 + p.t * 10, 3 + p.t * 5, "#a28d6a", false); ctx.globalAlpha = 1; }
      else if (p.kind === "conf") { ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 4 + p.r); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
    });
  }
  function drawWave() {
    const w = state.wave;
    if (!w) return;
    const k = w.t / 1.6;
    const x = cam.x - 80 + (vw + 160) * k;
    const y = state.site === "sea" ? 0 : surfaceY();
    ctx.save();
    ctx.globalAlpha = Math.sin(k * Math.PI) * 0.8;
    const g = ctx.createLinearGradient(x - 120, 0, x + 40, 0);
    g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,.55)");
    ctx.fillStyle = g;
    ctx.fillRect(x - 120, y, 160, H - y);
    ctx.restore();
  }

  /* ---------- draw ---------- */
  function draw() {
    const t = state.time;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const sx = state.shake > 0 ? (Math.random() - 0.5) * 8 * state.shake : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * 6 * state.shake : 0;
    ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sx, sy);
    drawScenery(t);
    drawBedrock();
    const s = state.spec;
    if (s) drawSpec(s, t, false);
    drawSediment();
    if (s && s.phase !== "lost" && (s.prog > 0.15 || s.phase === "form" || s.phase === "done")) {
      ctx.save(); ctx.globalAlpha = 0.9;
      drawSpec(s, t, true);
      ctx.restore();
    }
    drawWater(t);
    drawWalker(t);
    state.scavs.forEach(function (sc) { drawScav(sc, t); });
    drawParts();
    drawWave();
    drawSource(t);
    if (state.fade > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "rgba(20,14,8," + state.fade * 0.8 + ")"; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  }

  /* ---------- loop ---------- */
  let last = 0, visible = true;
  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    update(dt);
    draw();
    if (visible && !document.hidden) requestAnimationFrame(frame);
    else state.running = false;
  }
  function loop() {
    if (state.running || !state.started) return;
    state.running = true; last = 0;
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }).observe(stage);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); });

  /* ---------- go ---------- */
  setSite("sea", false);
  setSound(state.sound);
  renderLog();
  renderGoals(false);
  resize();
  const nFound = Object.keys(state.found).length;
  if (nFound) startBtn.textContent = "Keep making fossils (" + nFound + " / " + TOTAL + " in your log)";
  window.__fossils = {
    state, aim, cam, GAME, topY, total, base, update, draw, setSite, spawn, surge, doWave, lahar, celebrate,
    start: function () { startBtn.click(); },
    // run the game for a number of seconds with a fixed step (for tests)
    sim: function (seconds, fn) { const n = Math.round(seconds * 30); for (let i = 0; i < n; i++) { if (fn) fn(i / 30); update(1 / 30); } draw(); },
    pour: function (x, seconds) { aim.x = x; pourStart(); this.sim(seconds); pourStop(); },
    // pour on the current creature until it is formed (or lost)
    bury: function (maxSeconds) {
      const s = state.spec; if (!s) return null;
      for (let i = 0; i < (maxSeconds || 60) * 30; i++) {
        if (state.spec !== s || s.phase === "done" || s.phase === "lost") break;
        if (s.phase === "rest") { aim.x = s.type === "trackway" ? s.prints[Math.floor(i / 20) % s.prints.length].x : s.x + Math.sin(i / 6) * s.w * 0.45; if (s.w > 100 && state.tank >= 30 && state.gauge >= 0.85 && state.time >= state.surgeReady) { pourStop(); surge(); } else if (s.w <= 100 && !state.pourHeld && state.tank > 20) pourStart(); if (state.tank <= 1) pourStop(); }
        update(1 / 30);
      }
      pourStop(); draw();
      return s.phase;
    }
  };
})();
