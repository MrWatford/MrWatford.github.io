/* Deep Dive Expedition — the Aquatic Life wing activity.
   Students pilot a submersible from the surface to the bottom of the
   Challenger Deep, photograph sea life, and fill a dive log with real photos.
   Data (creatures, zones, facts, photos): js/museum/revamp/oceans-data.js
   Drawings here are illustrations for the game only; the dive log and the
   gallery use real photographs.
   Test hook: window.__dive */
(function () {
  "use strict";
  const D = window.OCEAN_DIVE;
  const host = document.getElementById("ocean-dive");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";

  /* ---------- small DOM helper ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fmt(n) { return Math.round(n).toLocaleString("en-US"); }

  /* ---------- world shape ---------- */
  const WORLD_W = 2400;
  const DEPTHS = [0, 200, 1000, 4000, 6000, 10935];
  const YS = [0, 900, 1900, 3300, 4300, 5700];
  const MAX_DEPTH = 10935;
  function depthToY(d) {
    if (d <= 0) return d * 4.5;
    for (let i = 1; i < DEPTHS.length; i++) {
      if (d <= DEPTHS[i]) return YS[i - 1] + (d - DEPTHS[i - 1]) / (DEPTHS[i] - DEPTHS[i - 1]) * (YS[i] - YS[i - 1]);
    }
    return YS[YS.length - 1];
  }
  function yToDepth(y) {
    if (y <= 0) return 0;
    for (let i = 1; i < YS.length; i++) {
      if (y <= YS[i]) return DEPTHS[i - 1] + (y - YS[i - 1]) / (YS[i] - YS[i - 1]) * (DEPTHS[i] - DEPTHS[i - 1]);
    }
    return MAX_DEPTH;
  }
  // [x, depth in meters] along the sea floor: left reef shelf, vent ridge, trench, right kelp shelf
  const FLOOR = [[0, 22], [430, 45], [560, 200], [700, 1400], [800, 2480], [1010, 2520], [1090, 4400],
    [1200, 5000], [1290, 5100], [1350, 6600], [1440, 10935], [1565, 10935], [1650, 6600], [1730, 5100],
    [1900, 4700], [2010, 3000], [2130, 1000], [2230, 200], [2300, 42], [2400, 24]];
  function floorDepth(x) {
    if (x <= FLOOR[0][0]) return FLOOR[0][1];
    for (let i = 1; i < FLOOR.length; i++) {
      if (x <= FLOOR[i][0]) {
        const a = FLOOR[i - 1], b = FLOOR[i];
        const f = (x - a[0]) / (b[0] - a[0]);
        const s = f * f * (3 - 2 * f);
        return a[1] + (b[1] - a[1]) * (0.35 * f + 0.65 * s);
      }
    }
    return FLOOR[FLOOR.length - 1][1];
  }
  const floorCache = new Float32Array(WORLD_W / 4 + 2);
  for (let i = 0; i < floorCache.length; i++) floorCache[i] = depthToY(floorDepth(i * 4));
  function floorY(x) {
    const i = Math.max(0, Math.min(floorCache.length - 2, x / 4));
    const j = Math.floor(i), f = i - j;
    return floorCache[j] * (1 - f) + floorCache[j + 1] * f;
  }
  const BOTTOM_Y = depthToY(MAX_DEPTH);

  let seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  const rocks = [];
  for (let x = 20; x < WORLD_W; x += 26 + rand() * 40) rocks.push({ x, r: 5 + rand() * 12, s: rand() });

  /* ---------- zones, light, water ---------- */
  const ZONES = D.zones;
  function zoneAt(d) {
    for (let i = ZONES.length - 1; i >= 0; i--) if (d >= ZONES[i].from) return ZONES[i];
    return ZONES[0];
  }
  function ambient(d) {
    if (d <= 0) return 1;
    if (d < 200) return 1 - 0.84 * (d / 200);
    if (d < 1000) return 0.16 * Math.pow(1 - (d - 200) / 800, 1.6);
    return 0;
  }
  const WATER = [[0, [88, 196, 228]], [60, [44, 150, 204]], [200, [22, 92, 156]], [600, [12, 52, 104]],
    [1000, [6, 26, 60]], [4000, [3, 12, 30]], [11000, [1, 4, 12]]];
  function water(d) {
    for (let i = 1; i < WATER.length; i++) {
      if (d <= WATER[i][0]) {
        const a = WATER[i - 1], b = WATER[i], f = (d - a[0]) / (b[0] - a[0]);
        return "rgb(" + a[1].map((v, k) => Math.round(v + (b[1][k] - v) * f)).join(",") + ")";
      }
    }
    return "rgb(1,4,12)";
  }
  function tempWords(d, nearVent) {
    if (nearVent) return "Vent water: very hot!";
    if (d < 60) return "Warm";
    if (d < 200) return "Cool";
    if (d < 1000) return "Cold";
    return "Near freezing";
  }

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Submarine dive. Arrow keys or W A D steer, Space takes a photo, L turns the lights on or off, S sends a sonar ping.");
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d");

  const hud = el("div", "dive-hud");
  const depthBox = el("div", "dive-hud-depth");
  const depthNum = el("strong", "", "0 m");
  const depthFt = el("small", "", "0 ft");
  depthBox.append(el("span", "dive-hud-label", "Depth"), depthNum, depthFt);
  const zoneTag = el("div", "dive-hud-zone", ZONES[0].name);
  const readouts = el("dl", "dive-hud-readouts");
  function readout(label) {
    const dt = el("dt", "", label), dd = el("dd", "", "—");
    readouts.append(dt, dd);
    return dd;
  }
  const rPressure = readout("Pressure");
  const rLight = readout("Sunlight");
  const rTemp = readout("Water");
  hud.append(depthBox, zoneTag, readouts);

  const counter = el("div", "dive-hud-count");
  const meter = el("div", "dive-meter");
  meter.setAttribute("aria-hidden", "true");
  ZONES.forEach(function (z, i) {
    const band = el("span", "dive-meter-band");
    const next = ZONES[i + 1] ? ZONES[i + 1].from : MAX_DEPTH;
    band.style.flexGrow = String(depthToY(next) - depthToY(z.from));
    band.style.background = z.color;
    band.append(el("em", "", z.short || z.name));
    meter.append(band);
  });
  const meterSub = el("i", "dive-meter-sub");
  meter.append(meterSub);

  const banner = el("div", "dive-banner");
  banner.hidden = true;
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot");
  const copilotImg = el("img");
  copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flash = el("div", "dive-flash");

  const start = el("div", "dive-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Deep Dive Expedition"),
    el("h3", "", "Pilot the submersible to the bottom of the ocean"),
    el("p", "", "Photograph the animals you meet. Each new photo goes in your dive log with a real photo and facts. Watch the light, pressure, and temperature change as you sink.")
  );
  const keys = el("ul", "dive-keys");
  [["⬅ ⬆ ⬇ ➡", "Steer (or press and hold on the water)"], ["Space", "Snap a photo"], ["L", "Lights on / off"], ["S", "Sonar ping"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Start the dive");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);

  stage.append(canvas, hud, counter, meter, banner, toast, copilot, flash, start);

  const controls = el("div", "dive-controls");
  function ctrl(label, title) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bSnap = ctrl("📷 Snap photo", "Space");
  bSnap.classList.add("dive-btn-snap");
  const bLights = ctrl("💡 Lights: off", "L");
  const bSonar = ctrl("📡 Sonar", "S");
  const bSurface = ctrl("⬆ Back to the ship");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Expedition goals and dive log");
  side.append(el("h3", "", "Expedition goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Dive log ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Photograph an animal to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start a new expedition");
  resetBtn.type = "button";
  side.append(resetBtn);

  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().oceanDive || {};
  const state = {
    started: false, running: false,
    found: new Set(Array.isArray(saved.found) ? saved.found : []),
    deepest: Number(saved.deepest) || 0,
    lights: false, sound: Boolean(saved.sound), zone: ZONES[0].id,
    sonar: null, sonarReady: 0, flash: 0, shake: 0, keys: {}, steer: null,
    time: 0, still: 0, nearVent: false, bottomSaid: false, lightTip: false, celebrated: false
  };
  const sub = { x: 300, y: 2, vx: 0, vy: 0, face: 1, prop: 0 };
  const cam = { x: 0, y: -120 };
  let vw = 960, vh = 540, scale = 1;

  /* ---------- creatures ---------- */
  const SPECIES = {};
  D.creatures.forEach(function (c) { SPECIES[c.id] = c; });
  const actors = [];
  D.creatures.forEach(function (c) {
    const n = c.count || 1;
    for (let i = 0; i < n; i++) {
      const x1 = c.x[0], x2 = c.x[1] != null ? c.x[1] : c.x[0];
      const x = x1 + (x2 - x1) * ((i + 0.5) / n) + (n > 1 ? (rand() - 0.5) * 60 : 0);
      const d = c.depth[0] + (c.depth[1] - c.depth[0]) * (n > 1 ? rand() : 0.5);
      const a = { sp: c, x, y: depthToY(d), baseY: depthToY(d), dir: rand() < 0.5 ? -1 : 1,
        phase: rand() * 6.28, t: 0, camo: 0, retract: 0, timer: 4 + rand() * 10 };
      if (c.move === "floor" || c.move === "fixed") a.y = floorY(x) - (c.lift || 0);
      actors.push(a);
    }
  });
  const decorFish = [];
  for (let i = 0; i < 26; i++) {
    decorFish.push({ x: 40 + rand() * 520, y: depthToY(4 + rand() * 30), dir: rand() < 0.5 ? -1 : 1,
      hue: ["#ffb02e", "#ff6f61", "#ffe14d", "#5ad1ff", "#b388ff"][i % 5], s: 0.6 + rand() * 0.5, ph: rand() * 6, reef: true });
  }
  for (let i = 0; i < 10; i++) {
    decorFish.push({ x: 2210 + rand() * 170, y: depthToY(6 + rand() * 30), dir: rand() < 0.5 ? -1 : 1,
      hue: "#c9b27a", s: 0.7, ph: rand() * 6, reef: false });
  }
  const snow = [];
  for (let i = 0; i < 90; i++) snow.push({ x: rand(), y: rand(), s: 0.6 + rand() * 1.6, v: 6 + rand() * 14 });
  const bubbles = [];
  const smoke = [];
  const ventX = 905;
  const ventTop = depthToY(2500) - 70;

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
      g.gain.setValueAtTime(vol || 0.12, a.currentTime);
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
      f.type = "lowpass"; f.frequency.value = freq || 1200;
      g.gain.value = vol || 0.15;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    snap: function () { noise(0.12, 0.25, 4000); tone(1800, 0.06, "square", 0.04); },
    found: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.2, "triangle", 0.1); }, 110); },
    sonar: function () { tone(1250, 0.9, "sine", 0.12, 1150); },
    creak: function () { noise(0.7, 0.18, 260); tone(70, 0.6, "sawtooth", 0.03, 50); }
  };

  /* ---------- talking, toasts, banners ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 4200);
  }
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3000);
  }
  let bannerTimer = 0;
  function showBanner(z) {
    banner.textContent = "";
    banner.style.setProperty("--zone", z.color);
    banner.append(el("small", "", z.range), el("strong", "", z.name), el("p", "", z.fact));
    banner.hidden = false;
    banner.classList.remove("is-in"); void banner.offsetWidth; banner.classList.add("is-in");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.hidden = true; }, 5200);
  }

  /* ---------- goals ---------- */
  const GOALS = [
    { id: "sun4", text: "Photograph 4 animals in the sunlight zone",
      done: () => D.creatures.filter((c) => c.zone === "sunlight" && state.found.has(c.id)).length >= 4 },
    { id: "glow", text: "Photograph an animal that makes its own light",
      done: () => D.creatures.some((c) => c.glow && state.found.has(c.id)) },
    { id: "midnight", text: "Dive past 1,000 m into the midnight zone", done: () => state.deepest >= 1000 },
    { id: "vent", text: "Find life living around a deep-sea vent", done: () => state.found.has("tube-worms") },
    { id: "deep", text: "Touch bottom in the Challenger Deep", done: () => state.deepest >= MAX_DEPTH - 1 },
    { id: "all", text: "Fill every page of the dive log", done: () => D.creatures.every((c) => state.found.has(c.id)) }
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
        setTimeout(function () { showToast(t, 3200); }, 4400);
      }
      goalDone[g.id] = ok;
    });
    if (GOALS[GOALS.length - 1].done() && announce && !state.celebrated) celebrate();
  }

  /* ---------- dive log ---------- */
  function photoFor(c) { return c.photo && PHOTOS[c.photo] ? PHOTOS[c.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    ZONES.forEach(function (z) {
      const list = D.creatures.filter((c) => c.zone === z.id);
      if (!list.length) return;
      const head = el("p", "dive-log-zone", z.name);
      head.style.setProperty("--zone", z.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (c) {
        const got = state.found.has(c.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", z.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(c);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "📷" : "?";
        b.append(pic, el("span", "dive-page-name", got ? c.name : "???"));
        b.setAttribute("aria-label", got ? c.name + ": open dive log page" : "Undiscovered " + z.name + " animal: show clue");
        b.addEventListener("click", function () { openCard(c); });
        row.append(b);
      });
      logGrid.append(row);
    });
    logCount.textContent = state.found.size + " / " + D.creatures.length;
    counter.textContent = "📷 " + state.found.size + " / " + D.creatures.length;
  }
  function credit(ph) {
    const p = el("p", "dive-card-credit");
    p.append("Photo: ");
    const a = el("a", "", ph.author || "Source");
    a.href = ph.source; a.target = "_blank"; a.rel = "noopener";
    p.append(a);
    if (ph.licenseUrl) {
      p.append(" · ");
      const l = el("a", "", ph.license); l.href = ph.licenseUrl; l.target = "_blank"; l.rel = "noopener";
      p.append(l);
    } else p.append(" · " + (ph.license || ""));
    if (ph.changes) p.append(" · " + ph.changes);
    return p;
  }
  function openCard(c) {
    const got = state.found.has(c.id);
    const z = ZONES.find((zz) => zz.id === c.zone);
    card.textContent = "";
    card.style.setProperty("--zone", z.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", z.name + " · not found yet"), el("h3", "", "Mystery animal"),
        el("p", "dive-card-clue", "Clue: " + c.clue));
    } else {
      const ph = photoFor(c);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || c.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", z.name + " · " + c.range), el("h3", "", c.name));
      if (c.sci) card.append(el("p", "dive-card-sci", c.sci));
      const ul = el("ul", "dive-card-facts");
      c.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (c.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · ");
        first = false;
        const a = el("a", "", s.title); a.href = s.url; a.target = "_blank"; a.rel = "noopener";
        src.append(a, " (" + s.publisher + ")");
      });
      card.append(src);
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  function save() {
    Progress.save({ oceanDive: { found: Array.from(state.found), deepest: Math.round(state.deepest), sound: state.sound } });
  }

  /* ---------- discovery ---------- */
  function discover(c) {
    if (!c || state.found.has(c.id)) return;
    state.found.add(c.id);
    save();
    sfx.found();
    const t = el("div", "dive-toast-find");
    const ph = photoFor(c);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "New discovery! Added to your dive log"), el("strong", "", c.name), el("span", "", c.facts[0]));
    t.append(txt);
    showToast(t, 4200);
    if (c.say) say(c.say, 4200);
    renderLog();
    renderGoals(true);
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { oceans: true }) });
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "OCEAN EXPLORER"), el("strong", "", "Expedition complete!"),
      el("small", "", "Every page of the dive log is filled. The Ocean Explorer stamp is now in your museum collection."));
    setTimeout(function () { showToast(t, 7000); }, 8000);
    setTimeout(function () { say("You did it, captain! Every page of the dive log is filled. Outstanding work!", 6000); }, 4400);
  }

  /* ---------- visibility, snap, sonar ---------- */
  function headAngle() {
    const tilt = Math.max(-0.45, Math.min(0.45, sub.vy / 500));
    return sub.face > 0 ? tilt : Math.PI - tilt;
  }
  function actorVisible(a, d) {
    const dx = a.x - sub.x, dy = a.y - sub.y, dist = Math.hypot(dx, dy);
    if (a.sp.id === "octopus" && a.camo > 0.55) return { ok: false, dist, why: "camo" };
    if (ambient(d) > 0.14) return { ok: true, dist };
    if (a.sp.glow) return { ok: true, dist };
    if (state.lights) {
      const ang = Math.atan2(dy, dx), aim = headAngle();
      let diff = Math.abs(ang - aim); if (diff > Math.PI) diff = 2 * Math.PI - diff;
      if (dist < 80 || (dist < 340 && diff < 0.6)) return { ok: true, dist };
    }
    return { ok: false, dist, why: "dark" };
  }
  function snap() {
    if (!state.started) return;
    state.flash = 1;
    flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
    sfx.snap();
    let best = null, bestDist = 1e9, tooDark = null, already = null, hiding = null;
    actors.forEach(function (a) {
      const v = actorVisible(a, yToDepth(a.y));
      if (v.dist > (a.sp.reach || 220)) return;
      if (!v.ok) { if (v.why === "camo") hiding = a; else tooDark = a; return; }
      if (state.found.has(a.sp.id)) { if (!already || v.dist < already.d) already = { a, d: v.dist }; return; }
      if (v.dist < bestDist) { best = a; bestDist = v.dist; }
    });
    if (best) { discover(best.sp); return; }
    if (hiding) { say("Something on the reef just changed color to blend in! Stay still for a moment and let it relax.", 4800); return; }
    if (tooDark) { say(state.lights ? "Too dark for a good photo. Point the lights right at it." : "Too dark for the camera. Press L to turn on the lights.", 4000); return; }
    if (already) { showToast(el("div", "dive-toast-small", already.a.sp.name + " is already in your dive log."), 1800); return; }
    say(["Nothing close enough to photograph. Try a sonar ping!", "Get closer to an animal, then snap.", "Just water there. Sonar can find animals nearby."][Math.floor(Math.random() * 3)], 3000);
  }
  function sonar() {
    if (!state.started || state.time < state.sonarReady) return;
    state.sonar = { t: 0, x: sub.x, y: sub.y };
    state.sonarReady = state.time + 2.6;
    sfx.sonar();
  }
  function setLights(on) {
    state.lights = on;
    bLights.textContent = on ? "💡 Lights: on" : "💡 Lights: off";
    bLights.setAttribute("aria-pressed", String(on));
  }
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  function toSurface() {
    sub.x = 300; sub.y = 2; sub.vx = 0; sub.vy = 0; sub.face = 1;
    cam.x = 0; cam.y = -140;
    setLights(false);
    state.zone = ZONES[0].id;
    say("Back aboard the research ship. Ready for another dive?", 3000);
  }

  /* ---------- input ---------- */
  const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "l", A: "l", d: "r", D: "r", w: "u", W: "u" };
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    const k = KEYMAP[e.key];
    if (k) { state.keys[k] = true; e.preventDefault(); return; }
    if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); if (!e.repeat) snap(); }
    else if (e.key === "l" || e.key === "L") { setLights(!state.lights); }
    else if (e.key === "s" || e.key === "S") { sonar(); }
  });
  stage.addEventListener("keyup", function (e) { const k = KEYMAP[e.key]; if (k) state.keys[k] = false; });
  canvas.addEventListener("blur", function () { state.keys = {}; });
  function pointerWorld(e) {
    const r = canvas.getBoundingClientRect();
    return { x: cam.x + (e.clientX - r.left) / r.width * vw, y: cam.y + (e.clientY - r.top) / r.height * vh };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    state.steer = pointerWorld(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) { if (state.steer) state.steer = pointerWorld(e); });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { state.steer = null; }); });

  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    say("Welcome aboard! Hold ⬇ to dive. Snap a photo of every animal you find.", 5000);
    loop();
  });
  bSnap.addEventListener("click", function () { snap(); refocus(); });
  bLights.addEventListener("click", function () { setLights(!state.lights); refocus(); });
  bSonar.addEventListener("click", function () { sonar(); refocus(); });
  bSurface.addEventListener("click", function () { toSurface(); refocus(); });
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.found(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your dive log and start a new expedition?")) return;
    state.found.clear(); state.deepest = 0; state.celebrated = false; state.bottomSaid = false;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderLog(); renderGoals(false); toSurface();
  });

  /* ---------- sizing ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    vh = 540;
    vw = vh * (r.width / r.height);
    scale = canvas.height / vh;
    mask.width = Math.max(1, Math.round(canvas.width / 2));
    mask.height = Math.max(1, Math.round(canvas.height / 2));
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  function collide(x, y) {
    if (x < 36 || x > WORLD_W - 36) return true;
    for (let i = -1; i <= 1; i++) if (y + 15 > floorY(x + i * 26)) return true;
    return false;
  }
  function update(dt) {
    state.time += dt;
    const k = state.keys;
    let ax = (k.r ? 1 : 0) - (k.l ? 1 : 0), ay = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    if (state.steer) {
      const dx = state.steer.x - sub.x, dy = state.steer.y - sub.y, len = Math.hypot(dx, dy);
      if (len > 18) { ax = dx / len; ay = dy / len; }
    }
    const ACC = 760, MAX = 250;
    sub.vx += ax * ACC * dt; sub.vy += ay * ACC * dt;
    const drag = Math.pow(0.12, dt);
    if (!ax) sub.vx *= drag;
    if (!ay) sub.vy *= drag;
    const sp = Math.hypot(sub.vx, sub.vy);
    if (sp > MAX) { sub.vx *= MAX / sp; sub.vy *= MAX / sp; }
    if (Math.abs(ax) > 0.3) sub.face = ax > 0 ? 1 : -1;
    let nx = sub.x + sub.vx * dt;
    if (collide(nx, sub.y)) { sub.vx = 0; nx = sub.x; }
    let ny = sub.y + sub.vy * dt;
    if (ny < 2) { ny = 2; sub.vy = Math.max(0, sub.vy); }
    if (collide(nx, ny)) { sub.vy = Math.min(0, sub.vy) * 0.2; ny = sub.y; if (collide(nx, ny)) ny -= 40 * dt; }
    sub.x = nx; sub.y = ny;
    sub.prop += (2 + Math.abs(sub.vx) / 30 + Math.abs(sub.vy) / 40) * dt * 10;
    state.still = sp < 22 ? state.still + dt : 0;

    const tx = Math.max(0, Math.min(WORLD_W - vw, sub.x - vw / 2));
    const ty = Math.max(-170, Math.min(BOTTOM_Y + 210 - vh, sub.y - vh * 0.45));
    const f = 1 - Math.pow(0.003, dt);
    cam.x += (tx - cam.x) * f; cam.y += (ty - cam.y) * f;

    let d = yToDepth(sub.y);
    if (d > MAX_DEPTH - 120) d = MAX_DEPTH; // hull is touching the trench floor
    if (d > state.deepest + 5) { const before = state.deepest; state.deepest = d; if (Math.floor(d / 250) !== Math.floor(before / 250)) save(); }
    const z = zoneAt(d);
    if (z.id !== state.zone) {
      const deeper = ZONES.indexOf(z) > ZONES.findIndex((zz) => zz.id === state.zone);
      state.zone = z.id;
      if (deeper) {
        showBanner(z); sfx.creak(); state.shake = reduced ? 0 : 0.5;
        if (z.say) setTimeout(function () { say(z.say, 4800); }, 1800);
      }
      renderGoals(true);
    }
    if (d > 260 && !state.lights && !state.lightTip) {
      state.lightTip = true;
      say("It's getting dark. Press L for the lights, or leave them off and watch for animals that glow!", 5200);
    }
    if (d >= MAX_DEPTH && !state.bottomSaid) {
      state.bottomSaid = true; save(); renderGoals(true);
      say("We touched bottom in the Challenger Deep, about 10,935 meters down! Mount Everest could fit in here with room to spare.", 6500);
    }
    state.nearVent = Math.abs(sub.x - ventX) < 130 && Math.abs(sub.y - ventTop) < 220;

    actors.forEach(function (a) { moveActor(a, dt); });
    decorFish.forEach(function (fi) {
      fi.x += fi.dir * 22 * fi.s * dt;
      if (Math.hypot(fi.x - sub.x, fi.y - sub.y) < 70) fi.x += (fi.x > sub.x ? 1 : -1) * 70 * dt;
      const lo = fi.reef ? 40 : 2210, hi = fi.reef ? 560 : 2385;
      if (fi.x < lo) fi.dir = 1;
      if (fi.x > hi) fi.dir = -1;
    });
    if (sp > 30 && Math.random() < dt * 14) bubbles.push({ x: sub.x - sub.face * 34, y: sub.y + 2, r: 1.5 + Math.random() * 2.5, t: 0 });
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i]; b.t += dt; b.y -= (30 + b.r * 10) * dt; b.x += Math.sin(b.t * 6 + b.r) * 10 * dt;
      if (b.t > 2.4 || b.y < 0) bubbles.splice(i, 1);
    }
    if (Math.abs(cam.y - ventTop) < 900 && Math.random() < dt * 22) smoke.push({ x: ventX + (Math.random() - 0.5) * 8, y: ventTop, r: 6, t: 0 });
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i]; s.t += dt; s.y -= 46 * dt; s.r += 9 * dt; s.x += Math.sin(s.t * 1.7 + i) * 8 * dt;
      if (s.t > 4.5) smoke.splice(i, 1);
    }
    if (state.sonar) { state.sonar.t += dt; if (state.sonar.t > 2.8) state.sonar = null; }
    state.flash = Math.max(0, state.flash - dt * 3.5);
    state.shake = Math.max(0, state.shake - dt);
    updateHud(d);
  }

  function moveActor(a, dt) {
    const c = a.sp;
    a.t += dt;
    const dist = Math.hypot(a.x - sub.x, a.y - sub.y);
    if (c.move === "swim") {
      a.x += a.dir * (c.speed || 30) * dt;
      if (a.x < c.x[0]) { a.x = c.x[0]; a.dir = 1; }
      if (a.x > c.x[1]) { a.x = c.x[1]; a.dir = -1; }
      let ty = a.baseY + Math.sin(a.t * 0.4 + a.phase) * (c.bob || 40);
      if (c.breathe) {
        a.timer -= dt;
        if (a.timer < 0 && !a.rising) { a.timer = c.breathe + Math.random() * 8; a.rising = 1; }
        if (a.rising) {
          ty = 14;
          if (a.y < 24) { a.spout = (a.spout || 0) + dt; if (a.spout > 3.2) { a.spout = 0; a.rising = 0; } }
        }
      }
      a.y += (ty - a.y) * Math.min(1, dt * (a.rising ? 0.6 : 1.2));
      const lim = floorY(a.x) - (c.clear || 40);
      if (a.y > lim) a.y = lim;
      if (a.y < 12) a.y = 12;
    } else if (c.move === "drift") {
      a.x += Math.sin(a.t * 0.2 + a.phase) * 8 * dt;
      a.y = a.baseY + Math.sin(a.t * 0.5 + a.phase) * (c.bob || 30);
      const lim = floorY(a.x) - (c.clear || 40);
      if (a.y > lim) a.y = lim;
    } else if (c.move === "floor") {
      a.y = floorY(a.x) - (c.lift || 0);
    }
    if (c.id === "octopus") {
      const target = dist < 170 && state.still < 1.4 ? 1 : 0;
      a.camo += (target - a.camo) * Math.min(1, dt * (target ? 3 : 1.2));
    }
    if (c.id === "tube-worms") {
      const target = dist < 90 ? 1 : 0;
      a.retract += (target - a.retract) * Math.min(1, dt * (target ? 6 : 0.8));
    }
  }

  let lastHud = "";
  function updateHud(d) {
    const z = zoneAt(d);
    const key = Math.round(d) + "|" + state.nearVent + "|" + z.id;
    if (key === lastHud) return;
    lastHud = key;
    const pressure = 1 + d / 10;
    const light = Math.round(ambient(d) * 100);
    depthNum.textContent = fmt(d) + " m";
    depthFt.textContent = fmt(d * 3.28084) + " ft";
    zoneTag.textContent = z.name;
    zoneTag.style.background = z.color;
    rPressure.textContent = pressure < 1.05 ? "1× (surface)" : fmt(pressure) + "× surface air";
    rLight.textContent = light >= 1 ? light + "%" : (d < 1000 ? "a faint glow" : "none");
    rTemp.textContent = tempWords(d, state.nearVent);
    meterSub.style.top = (depthToY(d) / BOTTOM_Y * 100) + "%";
  }

  /* ---------- drawing helpers ---------- */
  const INK = "rgba(8,22,36,.9)";
  function E(x, y, rx, ry, fill, stroke, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || INK; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function eye(x, y, r) {
    E(x, y, r, r, "#fff", INK);
    E(x + r * 0.25, y, r * 0.55, r * 0.55, "#111", false);
    E(x + r * 0.05, y - r * 0.3, r * 0.22, r * 0.22, "#fff", false);
  }
  function poly(pts, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke !== false) { ctx.strokeStyle = stroke || INK; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(); }
  }
  function glowDot(x, y, r, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color.replace("A", String(alpha)));
    g.addColorStop(1, color.replace("A", "0"));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  /* ---------- creature drawings (game illustrations only) ---------- */
  const ART = {
    "green-sea-turtle": function (a, t) {
      const fl = Math.sin(t * 3) * 0.5;
      ctx.save(); ctx.translate(14, 10); ctx.rotate(0.5 + fl); E(10, 0, 16, 5, "#7aa65a"); ctx.restore();
      ctx.save(); ctx.translate(14, -10); ctx.rotate(-0.5 - fl); E(10, 0, 16, 5, "#7aa65a"); ctx.restore();
      ctx.save(); ctx.translate(-18, 9); ctx.rotate(0.3 - fl * 0.5); E(-5, 0, 9, 4, "#7aa65a"); ctx.restore();
      ctx.save(); ctx.translate(-18, -9); ctx.rotate(-0.3 + fl * 0.5); E(-5, 0, 9, 4, "#7aa65a"); ctx.restore();
      E(30, 0, 10, 8, "#8cb86a");
      eye(34, -3, 2.6);
      E(0, 0, 26, 17, "#6b5a2e");
      ctx.strokeStyle = "#c9a35a"; ctx.lineWidth = 1.6;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(i * 12, 0, 6, 9, 0, 0, Math.PI * 2); ctx.stroke(); }
    },
    "moon-jelly": function (a, t) {
      const p = 1 + Math.sin(t * 2.4) * 0.12;
      ctx.strokeStyle = "rgba(230,240,255,.7)"; ctx.lineWidth = 1.2;
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(i * 5, 4);
        ctx.quadraticCurveTo(i * 6 + Math.sin(t * 2 + i) * 5, 20, i * 5 + Math.sin(t * 2.4 + i) * 6, 34); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(0, 4, 26 * p, 20 / p, 0, Math.PI, 0);
      ctx.fillStyle = "rgba(210,230,255,.55)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.stroke();
      for (let i = 0; i < 4; i++) E(-9 + i * 6, -4, 3, 2.4, "rgba(240,140,190,.85)", false);
    },
    "blue-whale": function (a, t) {
      const w = Math.sin(t * 1.4) * 8;
      ctx.beginPath();
      ctx.moveTo(110, 0);
      ctx.bezierCurveTo(108, -22, 60, -30, 0, -26);
      ctx.bezierCurveTo(-60, -22, -100, -10, -128, w * 0.4);
      ctx.bezierCurveTo(-100, 8, -40, 22, 20, 24);
      ctx.bezierCurveTo(70, 26, 108, 18, 110, 0);
      ctx.fillStyle = "#5b7ea6"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.strokeStyle = "rgba(220,235,255,.45)"; ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(90 - i * 9, 12); ctx.lineTo(40 - i * 9, 20); ctx.stroke(); }
      poly([-62, -16, -54, -28, -46, -15], "#4d6f96");
      poly([-126, w * 0.4, -150, -16 + w, -142, w * 0.4, -150, 16 + w], "#4d6f96");
      ctx.save(); ctx.translate(40, 18); ctx.rotate(0.5 + Math.sin(t) * 0.1); E(0, 6, 6, 16, "#4d6f96"); ctx.restore();
      eye(80, 4, 3);
    },
    "white-shark": function (a, t) {
      const w = Math.sin(t * 5) * 6;
      ctx.beginPath();
      ctx.moveTo(62, 2); ctx.bezierCurveTo(50, -18, 0, -20, -40, -8);
      ctx.lineTo(-56, w * 0.5); ctx.lineTo(-40, 8);
      ctx.bezierCurveTo(0, 18, 50, 16, 62, 2);
      ctx.fillStyle = "#8a99a8"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(60, 4); ctx.bezierCurveTo(40, 14, 0, 14, -38, 6); ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 4; ctx.stroke();
      poly([-2, -15, 10, -36, 18, -14], "#7a8a99");
      poly([-54, w * 0.5, -76, -22 + w, -66, w * 0.5, -72, 16 + w], "#7a8a99");
      poly([14, 8, 0, 26, 26, 10], "#7a8a99");
      ctx.strokeStyle = INK; ctx.lineWidth = 1.3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(30 - i * 4, -4); ctx.lineTo(28 - i * 4, 6); ctx.stroke(); }
      eye(46, -4, 2.6);
    },
    "octopus": function (a, t) {
      const c = a.camo;
      const r = Math.round(196 * (1 - c) + 214 * c), g = Math.round(70 * (1 - c) + 150 * c), b = Math.round(60 * (1 - c) + 120 * c);
      const col = "rgb(" + r + "," + g + "," + b + ")";
      ctx.globalAlpha = 1 - c * 0.65;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const sx = -14 + i * 4, dir = i < 4 ? -1 : 1;
        ctx.beginPath(); ctx.moveTo(sx, 4);
        ctx.quadraticCurveTo(sx + dir * 14, 16 + Math.sin(t * 2 + i) * 4, sx + dir * (20 + i % 3 * 4), 10 + Math.sin(t * 2.4 + i) * 6);
        ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.stroke();
      }
      E(0, -10, 16, 18, col);
      eye(-6, -4, 3.4); eye(7, -4, 3.4);
      ctx.globalAlpha = 1;
    },
    "sea-star": function (a, t) {
      ctx.rotate(Math.sin(t * 0.3) * 0.05);
      const pts = [];
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 6 : 18, an = -Math.PI / 2 + i * Math.PI / 5; pts.push(Math.cos(an) * r, Math.sin(an) * r * 0.75); }
      poly(pts, "#b4508a");
    },
    "lanternfish": function (a, t) {
      for (let i = 0; i < 7; i++) {
        const ox = (i % 4) * 22 - 30 + Math.sin(t + i) * 4, oy = Math.floor(i / 4) * 16 - 8 + Math.cos(t * 1.3 + i) * 3;
        ctx.save(); ctx.translate(ox, oy);
        poly([12, 0, -8, -5, -14, 0, -8, 5], "#5c6f85");
        poly([-12, 0, -19, -5, -19, 5], "#4a5a6c");
        E(7, -1, 2.6, 2.6, "#fff", false); E(7.6, -1, 1.5, 1.5, "#111", false);
        ctx.restore();
      }
    },
    "vampire-squid": function (a, t) {
      const fl = Math.sin(t * 3) * 0.4;
      ctx.save(); ctx.translate(-20, -8); ctx.rotate(-0.6 - fl); E(-6, 0, 9, 4, "#6b1e2a"); ctx.restore();
      ctx.save(); ctx.translate(-20, 8); ctx.rotate(0.6 + fl); E(-6, 0, 9, 4, "#6b1e2a"); ctx.restore();
      E(-6, 0, 18, 12, "#7a2230");
      ctx.beginPath(); ctx.moveTo(8, -12);
      ctx.quadraticCurveTo(34, -18 + Math.sin(t * 2) * 4, 40, 0); ctx.quadraticCurveTo(34, 18 + Math.sin(t * 2) * 4, 8, 12); ctx.closePath();
      ctx.fillStyle = "#5a1622"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      E(6, -4, 4, 4, "#8fd3ff", INK); E(6.5, -4, 2, 2, "#0c2440", false);
    },
    "sperm-whale": function (a, t) {
      const w = Math.sin(t * 1.2) * 7;
      ctx.beginPath();
      ctx.moveTo(100, -10); ctx.lineTo(100, 12); ctx.quadraticCurveTo(96, 24, 60, 24);
      ctx.bezierCurveTo(0, 26, -70, 14, -110, w * 0.4);
      ctx.bezierCurveTo(-70, -16, -10, -28, 50, -28); ctx.quadraticCurveTo(98, -28, 100, -10);
      ctx.fillStyle = "#4a4f57"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(90, 18); ctx.lineTo(50, 20); ctx.strokeStyle = "#d9d9d9"; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-10 - i * 14, -18); ctx.quadraticCurveTo(-14 - i * 14, 0, -10 - i * 14, 14); ctx.stroke(); }
      poly([-108, w * 0.4, -132, -14 + w, -124, w * 0.4, -132, 14 + w], "#3d4249");
      eye(52, 4, 2.6);
    },
    "anglerfish": function (a, t) {
      const bob = Math.sin(t * 2) * 3;
      ctx.beginPath(); ctx.moveTo(8, -18); ctx.quadraticCurveTo(24, -42 + bob, 40, -30 + bob);
      ctx.strokeStyle = "#3b3530"; ctx.lineWidth = 2.4; ctx.stroke();
      E(40, -30 + bob, 4, 4, "#cfffff", false);
      poly([-26, 0, -42, -14, -40, 14], "#2b2622");
      E(0, 0, 28, 22, "#2f2925");
      ctx.beginPath(); ctx.moveTo(26, -4); ctx.lineTo(10, 10); ctx.lineTo(28, 14); ctx.fillStyle = "#120e0c"; ctx.fill();
      for (let i = 0; i < 5; i++) poly([12 + i * 3.5, 9 - i * 2.4, 14 + i * 3.5, 2 - i * 2.4, 16 + i * 3.5, 9 - i * 2.4], "#f2efe6", false);
      E(14, -8, 2.6, 2.6, "#8a8a8a", false);
    },
    "atolla-jelly": function (a, t) {
      const p = 1 + Math.sin(t * 2) * 0.08;
      ctx.strokeStyle = "rgba(160,30,40,.8)"; ctx.lineWidth = 1.2;
      for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 4, 2); ctx.lineTo(i * 5 + Math.sin(t + i) * 3, 22); ctx.stroke(); }
      ctx.beginPath(); ctx.ellipse(0, 0, 24 * p, 10 / p, 0, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = "#a3172a"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      E(0, -3, 9, 4, "#6e0d1c", false);
    },
    "gulper-eel": function (a, t) {
      ctx.beginPath(); ctx.moveTo(-10, 0);
      for (let i = 1; i <= 14; i++) ctx.lineTo(-10 - i * 8, Math.sin(t * 3 - i * 0.6) * (2 + i * 0.5));
      ctx.strokeStyle = "#1c1a24"; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke();
      const o = 6 + Math.sin(t * 1.2) * 4;
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.quadraticCurveTo(10, -18 - o, 30, -12 - o * 0.6); ctx.lineTo(4, 0);
      ctx.lineTo(30, 12 + o * 0.6); ctx.quadraticCurveTo(10, 18 + o, -14, 4); ctx.closePath();
      ctx.fillStyle = "#26222e"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      E(-4, -6, 1.8, 1.8, "#9aa", false);
    },
    "tube-worms": function (a, t) {
      const r = a.retract;
      for (let i = 0; i < 9; i++) {
        const x = -34 + i * 8.5, h = 34 + (i * 37 % 23);
        ctx.fillStyle = "#e9e2cf"; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.rect(x - 3, -h, 6, h); ctx.fill(); ctx.stroke();
        const s = 1 - r * 0.9;
        if (s > 0.08) {
          ctx.save(); ctx.translate(x + Math.sin(t * 1.5 + i) * 2, -h); ctx.scale(s, s);
          E(0, -6, 5, 8, "#d4233a", INK); ctx.restore();
        }
      }
    },
    "hydrothermal-vent": function () {
      poly([-30, 0, -18, -40, -12, -70, 0, -78, 12, -70, 16, -40, 32, 0], "#3a3532");
      ctx.strokeStyle = "rgba(255,140,60,.55)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -70); ctx.lineTo(-4, -50); ctx.lineTo(-8, -30); ctx.stroke();
      E(0, -76, 7, 3, "#1a1715", false);
    },
    "dumbo-octopus": function (a, t) {
      const f = Math.sin(t * 3) * 0.5;
      ctx.save(); ctx.translate(-12, -12); ctx.rotate(-0.4 - f); E(-6, 0, 9, 5, "#f0a880"); ctx.restore();
      ctx.save(); ctx.translate(12, -12); ctx.rotate(0.4 + f); E(6, 0, 9, 5, "#f0a880"); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-18, 2);
      for (let i = 0; i <= 8; i++) ctx.lineTo(-18 + i * 4.5, 18 + (i % 2 ? 4 : 0) + Math.sin(t * 2 + i) * 2);
      ctx.lineTo(18, 2); ctx.closePath(); ctx.fillStyle = "#eb9d78"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      E(0, -6, 16, 15, "#f3b08e");
      eye(-6, 0, 3); eye(6, 0, 3);
    },
    "sea-cucumber": function (a, t) {
      const s = Math.sin(t * 1.4) * 3;
      ctx.beginPath(); ctx.moveTo(-16, -6); ctx.quadraticCurveTo(-10, -24 - s, 6, -18 - s); ctx.lineTo(4, -8); ctx.closePath();
      ctx.fillStyle = "rgba(240,120,170,.6)"; ctx.fill(); ctx.strokeStyle = "rgba(120,20,60,.8)"; ctx.lineWidth = 1.5; ctx.stroke();
      E(4, -6, 22, 9, "rgba(236,100,150,.82)", "rgba(110,20,60,.9)");
      ctx.strokeStyle = "rgba(255,220,235,.6)"; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 7, -13); ctx.lineTo(-12 + i * 7, 1); ctx.stroke(); }
    },
    "tripod-fish": function (a, t) {
      ctx.strokeStyle = "#d8d2c4"; ctx.lineWidth = 1.6;
      [-14, 6, -2].forEach(function (lx) { ctx.beginPath(); ctx.moveTo(lx, -26); ctx.lineTo(lx - 6, 0); ctx.stroke(); });
      poly([30, -30, 0, -36, -26, -30, -36, -24, -26, -26, 0, -22], "#8d8a86");
      E(24, -31, 2.2, 2.2, "#111", false);
      ctx.beginPath(); ctx.moveTo(18, -34); ctx.lineTo(30 + Math.sin(t) * 3, -46); ctx.moveTo(14, -34); ctx.lineTo(22 + Math.sin(t + 1) * 3, -48);
      ctx.strokeStyle = "#b8b2a6"; ctx.lineWidth = 1.2; ctx.stroke();
    },
    "brittle-star": function (a, t) {
      ctx.lineCap = "round";
      for (let i = 0; i < 5; i++) {
        const an = -Math.PI / 2 + i * 2 * Math.PI / 5;
        ctx.beginPath(); ctx.moveTo(0, -3);
        const mx = Math.cos(an) * 12, my = Math.sin(an) * 5 - 3;
        ctx.quadraticCurveTo(mx + Math.sin(t * 2 + i) * 6, my, Math.cos(an + Math.sin(t + i) * 0.4) * 24, Math.sin(an) * 7 - 2);
        ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.stroke();
        ctx.strokeStyle = "#e9a46a"; ctx.lineWidth = 2.6; ctx.stroke();
      }
      E(0, -3, 6, 4, "#e9a46a");
    },
    "hadal-snailfish": function (a, t) {
      const w = Math.sin(t * 3) * 5;
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.bezierCurveTo(26, -16, 0, -16, -10, -8);
      ctx.quadraticCurveTo(-30, -2 + w * 0.4, -40, w); ctx.quadraticCurveTo(-30, 4 + w * 0.4, -10, 8);
      ctx.bezierCurveTo(0, 14, 26, 14, 26, 0);
      ctx.fillStyle = "rgba(244,206,206,.85)"; ctx.fill(); ctx.strokeStyle = "rgba(140,70,80,.9)"; ctx.lineWidth = 1.8; ctx.stroke();
      E(16, -3, 2.4, 2.4, "#3a2a2a", false);
    },
    "amphipod": function (a, t) {
      ctx.strokeStyle = "rgba(120,90,70,.9)"; ctx.lineWidth = 1.4;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-8 + i * 5, 4); ctx.lineTo(-10 + i * 5 + Math.sin(t * 8 + i) * 2, 12); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(14, -2); ctx.lineTo(24, -12); ctx.moveTo(14, 0); ctx.lineTo(26, -6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 0);
      ctx.bezierCurveTo(14, -12, -12, -12, -16, 2); ctx.quadraticCurveTo(-18, 8, -12, 6); ctx.bezierCurveTo(-4, 8, 10, 8, 16, 0);
      ctx.fillStyle = "rgba(240,220,200,.92)"; ctx.fill(); ctx.strokeStyle = "rgba(120,90,70,.9)"; ctx.lineWidth = 1.6; ctx.stroke();
      E(11, -3, 1.6, 1.6, "#222", false);
    }
  };

  const GLOW = {
    "anglerfish": function (a, t) { glowDot(40, -30 + Math.sin(t * 2) * 3, 26 + Math.sin(t * 4) * 3, "rgba(150,255,255,A)", 0.95); },
    "lanternfish": function (a, t) {
      for (let i = 0; i < 7; i++) {
        const ox = (i % 4) * 22 - 30 + Math.sin(t + i) * 4, oy = Math.floor(i / 4) * 16 - 8 + Math.cos(t * 1.3 + i) * 3;
        for (let k = 0; k < 3; k++) glowDot(ox + 4 - k * 6, oy + 4, 5, "rgba(120,200,255,A)", 0.9);
      }
    },
    "atolla-jelly": function (a, t) {
      const alarm = !state.lights && Math.hypot(a.x - sub.x, a.y - sub.y) < 230;
      const n = 10;
      for (let i = 0; i < n; i++) {
        const an = (i / n) * Math.PI * 2 + (alarm ? t * 5 : 0);
        const on = alarm ? (Math.floor(t * 10) % n === i || Math.floor(t * 10 + 5) % n === i) : (i % 3 === 0);
        glowDot(Math.cos(an) * 22, -2 + Math.sin(an) * 7, on ? 12 : 6, "rgba(90,170,255,A)", on ? 1 : 0.35);
      }
    },
    "vampire-squid": function (a, t) { glowDot(-22, 0, 8 + Math.sin(t * 3) * 2, "rgba(120,200,255,A)", 0.7); },
    "gulper-eel": function (a, t) { glowDot(-122, Math.sin(t * 3 - 8.4) * 9, 8 + Math.sin(t * 6) * 2, "rgba(255,120,190,A)", 0.9); }
  };

  function place(a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    const s = a.sp.size || 1;
    ctx.scale(s * (a.sp.move === "swim" ? a.dir : 1), s);
  }
  function drawActor(a, t) {
    const f = ART[a.sp.art || a.sp.id];
    if (!f) return;
    place(a); f(a, t + a.phase); ctx.restore();
  }
  function drawGlow(a, t) {
    const g = GLOW[a.sp.art || a.sp.id];
    if (!g) return;
    place(a); g(a, t + a.phase); ctx.restore();
  }

  const faceImg = new Image();
  faceImg.src = FACE;
  function drawSub(t) {
    ctx.save();
    ctx.translate(sub.x, sub.y + (sub.y < 8 ? Math.sin(t * 2) * 2 : 0));
    ctx.scale(sub.face, 1);
    ctx.rotate(Math.max(-0.18, Math.min(0.18, sub.vy / 1400)));
    const p = Math.sin(sub.prop);
    E(-42, 0, 3, 11 * Math.abs(p) + 2, "#8a8f96");
    poly([-34, -5, -40, -3, -40, 3, -34, 5], "#d79a1f");
    ctx.beginPath();
    ctx.moveTo(34, 0); ctx.bezierCurveTo(34, -20, 10, -22, -10, -20); ctx.quadraticCurveTo(-34, -18, -36, 0);
    ctx.quadraticCurveTo(-34, 18, -10, 20); ctx.bezierCurveTo(10, 22, 34, 20, 34, 0);
    ctx.fillStyle = "#f5c431"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = "#e3a813"; ctx.fillRect(-26, 8, 46, 4);
    poly([-12, -20, -8, -30, 8, -30, 12, -20], "#f5c431");
    ctx.fillStyle = "#2f6fc4"; ctx.fillRect(-30, -2, 6, 4);
    ctx.strokeStyle = "#5d6066"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, 18); ctx.lineTo(22, 26); ctx.lineTo(30, 24); ctx.stroke();
    E(14, -4, 12, 12, "#bfe8ff", INK);
    if (faceImg.complete && faceImg.naturalWidth) {
      ctx.save(); ctx.beginPath(); ctx.arc(14, -4, 10.5, 0, Math.PI * 2); ctx.clip();
      ctx.translate(14, 0); ctx.scale(sub.face, 1); ctx.translate(-14, 0); // keep his face the right way round
      ctx.drawImage(faceImg, 3, -15, 22, 22);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(14, -4, 12, 0, Math.PI * 2); ctx.strokeStyle = "#8a8f96"; ctx.lineWidth = 3; ctx.stroke();
    E(34, 6, 4, 4, state.lights ? "#fffbe0" : "#9aa0a6", INK);
    ctx.restore();
  }

  function drawShip(t) {
    ctx.save();
    ctx.translate(300, -4 + Math.sin(t * 1.2) * 2);
    ctx.rotate(Math.sin(t * 0.9) * 0.015);
    poly([-110, -4, 120, -4, 100, 22, -96, 22], "#ffffff");
    ctx.fillStyle = "#c6362c"; ctx.fillRect(-98, 14, 196, 7);
    poly([-60, -4, -60, -34, 30, -34, 40, -4], "#e8eef3");
    ctx.fillStyle = "#2f6fc4";
    for (let i = 0; i < 5; i++) ctx.fillRect(-50 + i * 17, -26, 10, 8);
    ctx.fillStyle = "#26292b"; ctx.fillRect(-20, -50, 8, 16);
    ctx.strokeStyle = "#5d6066"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(70, -4); ctx.lineTo(96, -48); ctx.lineTo(108, -48); ctx.lineTo(108, -10); ctx.stroke();
    ctx.fillStyle = "#163d24"; ctx.font = "bold 11px 'Nunito Sans', sans-serif"; ctx.fillText("R/V DISCOVERY", -50, 10);
    ctx.restore();
  }

  function coralReef(t) {
    const cols = ["#ff7a8a", "#ffb347", "#c77dff", "#ff5d73", "#ffd166", "#ef8fbf"];
    for (let x = 30; x < 520; x += 22) {
      const y = floorY(x);
      const k = Math.floor(x / 22) % 6;
      ctx.save(); ctx.translate(x, y);
      if (k % 3 === 0) {
        E(0, -6, 14, 10, cols[k]);
        ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.quadraticCurveTo(0, -14, 10, -6); ctx.stroke();
      } else if (k % 3 === 1) {
        ctx.strokeStyle = cols[k]; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.moveTo(0, -14); ctx.lineTo(-10, -26); ctx.moveTo(0, -10); ctx.lineTo(10, -22); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-18, -30, 0, -36); ctx.quadraticCurveTo(18, -30, 0, 0);
        ctx.fillStyle = cols[k]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -32); ctx.stroke();
      }
      ctx.restore();
    }
    [120, 300, 450].forEach(function (x) {
      const y = floorY(x);
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.moveTo(x - 8 + i * 2, y);
        ctx.quadraticCurveTo(x - 10 + i * 2.5 + Math.sin(t * 2 + i) * 4, y - 12, x - 12 + i * 3 + Math.sin(t * 2 + i) * 6, y - 20);
        ctx.strokeStyle = "#7ee0c3"; ctx.lineWidth = 2.5; ctx.lineCap = "round"; ctx.stroke();
      }
    });
  }
  function kelpForest(t) {
    for (let i = 0; i < 9; i++) {
      const x = 2215 + i * 20, base = floorY(x), top = 30 + (i * 13 % 20);
      ctx.beginPath(); ctx.moveTo(x, base);
      const segs = 10;
      for (let s = 1; s <= segs; s++) ctx.lineTo(x + Math.sin(t * 0.8 + s * 0.5 + i) * (s * 1.6), base + (top - base) * (s / segs));
      ctx.strokeStyle = "#6b5a1e"; ctx.lineWidth = 3; ctx.stroke();
      for (let s = 2; s <= segs; s++) {
        const y = base + (top - base) * (s / segs), xx = x + Math.sin(t * 0.8 + s * 0.5 + i) * (s * 1.6);
        ctx.save(); ctx.translate(xx, y); ctx.rotate((s % 2 ? 0.9 : -0.9) + Math.sin(t + s) * 0.15);
        E(0, -8, 4, 10, "#a08a2a", "rgba(60,50,10,.8)"); ctx.restore();
      }
    }
  }
  function drawDecorFish(t) {
    decorFish.forEach(function (f) {
      ctx.save(); ctx.translate(f.x, f.y + Math.sin(t * 2 + f.ph) * 3); ctx.scale(f.dir * f.s, f.s);
      poly([9, 0, -5, -5, -9, 0, -5, 5], f.hue, "rgba(0,0,0,.5)");
      poly([-8, 0, -13, -4, -13, 4], f.hue, "rgba(0,0,0,.5)");
      E(5, -1, 1.2, 1.2, "#111", false);
      ctx.restore();
    });
  }
  function hole(x, y, r, a) {
    const gr = mctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
    mctx.fillStyle = gr; mctx.beginPath(); mctx.arc(x, y, r, 0, Math.PI * 2); mctx.fill();
  }
  function onScreen(a, pad) {
    return !(a.x < cam.x - pad || a.x > cam.x + vw + pad || a.y < cam.y - pad || a.y > cam.y + vh + pad);
  }

  /* ---------- render ---------- */
  function draw() {
    const t = state.time;
    const W = canvas.width, H = canvas.height;
    let sx = 0, sy = 0;
    if (state.shake > 0) { sx = (Math.random() - 0.5) * 6 * state.shake; sy = (Math.random() - 0.5) * 6 * state.shake; }
    ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sx, -cam.y * scale + sy);

    const topD = yToDepth(Math.max(0, cam.y)), botD = yToDepth(Math.max(0, cam.y + vh));
    const g = ctx.createLinearGradient(0, Math.max(0, cam.y), 0, cam.y + vh);
    g.addColorStop(0, water(topD)); g.addColorStop(1, water(botD));
    ctx.fillStyle = g;
    ctx.fillRect(cam.x - 20, Math.max(0, cam.y) - 2, vw + 40, vh + 40);
    if (cam.y < 0) {
      const sky = ctx.createLinearGradient(0, cam.y, 0, 0);
      sky.addColorStop(0, "#8fd3ff"); sky.addColorStop(1, "#e6f7ff");
      ctx.fillStyle = sky; ctx.fillRect(cam.x - 20, cam.y - 20, vw + 40, -cam.y + 20);
      E(cam.x + vw - 120, cam.y + 50, 26, 26, "#ffe27a", false);
      [[0.2, 40], [0.55, 70], [0.8, 30]].forEach(function (cl, i) {
        const cx = cam.x + ((cl[0] * vw + t * 6 * (i + 1)) % (vw + 200)) - 100, cy = cam.y + cl[1];
        E(cx, cy, 30, 10, "rgba(255,255,255,.9)", false); E(cx + 20, cy - 6, 18, 10, "rgba(255,255,255,.9)", false);
      });
      drawShip(t);
      ctx.beginPath(); ctx.moveTo(cam.x - 20, 0);
      for (let x = cam.x - 20; x < cam.x + vw + 30; x += 12) ctx.lineTo(x, Math.sin(x * 0.04 + t * 2) * 2.5);
      ctx.lineTo(cam.x + vw + 30, 8); ctx.lineTo(cam.x - 20, 8); ctx.closePath();
      ctx.fillStyle = "rgba(140,220,245,.9)"; ctx.fill();
    }
    if (cam.y < 900) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6; i++) {
        const x = cam.x * 0.6 + i * 260 + Math.sin(t * 0.3 + i) * 30;
        const gr = ctx.createLinearGradient(0, 0, 0, 700);
        gr.addColorStop(0, "rgba(255,255,220,.13)"); gr.addColorStop(1, "rgba(255,255,220,0)");
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 170, 700); ctx.lineTo(x + 70, 700); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    if (cam.y + vh > 700) {
      ctx.fillStyle = "rgba(230,240,255,.55)";
      snow.forEach(function (p) {
        const px = cam.x + ((p.x * vw * 1.2 + Math.sin(t * 0.3 + p.y * 9) * 10) % (vw + 20));
        const py = cam.y + ((p.y * vh + t * p.v) % vh);
        if (py > 650) ctx.fillRect(px, py, p.s, p.s);
      });
    }

    const x0 = Math.max(0, Math.floor(cam.x / 8) * 8 - 16), x1 = Math.min(WORLD_W, cam.x + vw + 16);
    ctx.beginPath(); ctx.moveTo(x0, BOTTOM_Y + 400);
    for (let x = x0; x <= x1; x += 8) ctx.lineTo(x, floorY(x));
    ctx.lineTo(x1, BOTTOM_Y + 400); ctx.closePath();
    const fg = ctx.createLinearGradient(0, 0, 0, BOTTOM_Y);
    fg.addColorStop(0, "#e8d29a"); fg.addColorStop(0.05, "#b49a68"); fg.addColorStop(0.2, "#5d5448"); fg.addColorStop(1, "#2a2724");
    ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 3; ctx.stroke();
    rocks.forEach(function (r) {
      if (r.x < x0 - 20 || r.x > x1 + 20) return;
      const y = floorY(r.x);
      if (y < cam.y - 30 || y > cam.y + vh + 30) return;
      E(r.x, y + 2, r.r, r.r * 0.55, r.s > 0.5 ? "#6d655a" : "#544d45", "rgba(0,0,0,.35)");
    });
    const ty = depthToY(MAX_DEPTH);
    if (cam.y + vh > ty - 200) {
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(1502, ty); ctx.lineTo(1502, ty - 46); ctx.stroke();
      poly([1502, ty - 46, 1534, ty - 39, 1502, ty - 32], "#c6362c", "#fff");
    }

    if (cam.y < 600 && cam.x < 640) coralReef(t);
    if (cam.y < 600 && cam.x + vw > 2150) kelpForest(t);
    if (cam.y < 500) drawDecorFish(t);
    actors.forEach(function (a) { if (onScreen(a, 200)) drawActor(a, t); });
    smoke.forEach(function (s) { E(s.x, s.y, s.r, s.r, "rgba(20,18,18," + (0.55 * (1 - s.t / 4.5)) + ")", false); });
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1.2;
    bubbles.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); });
    actors.forEach(function (a) {
      if (!a.spout) return;
      const s = a.sp.size || 1, hx = a.x + a.dir * 70 * s;
      for (let i = 0; i < 8; i++) E(hx + Math.sin(i + t * 3) * 6, -10 - i * 7 - (a.spout * 10 % 10), 4 + i, 3 + i * 0.6, "rgba(255,255,255," + (0.6 - i * 0.06) + ")", false);
    });
    drawSub(t);

    // darkness with light holes cut out
    const amb = ambient(yToDepth(Math.max(0, cam.y + vh / 2)));
    const dark = Math.min(0.985, 1 - amb);
    if (dark > 0.03) {
      const ms = mask.width / vw;
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.globalCompositeOperation = "source-over";
      mctx.clearRect(0, 0, mask.width, mask.height);
      mctx.fillStyle = "rgba(1,4,12," + dark + ")";
      mctx.fillRect(0, 0, mask.width, mask.height);
      mctx.globalCompositeOperation = "destination-out";
      mctx.setTransform(ms, 0, 0, ms, -cam.x * ms, -cam.y * ms);
      hole(sub.x, sub.y, state.lights ? 90 : 46, state.lights ? 1 : 0.55);
      if (state.lights) {
        const ang = headAngle(), nx = sub.x + Math.cos(ang) * 30, ny = sub.y + 6;
        const gr = mctx.createRadialGradient(nx, ny, 0, nx, ny, 360);
        gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.7, "rgba(0,0,0,.95)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        mctx.fillStyle = gr;
        mctx.beginPath(); mctx.moveTo(nx, ny); mctx.arc(nx, ny, 360, ang - 0.5, ang + 0.5); mctx.closePath(); mctx.fill();
      }
      actors.forEach(function (a) {
        if (!a.sp.glow || !onScreen(a, 120)) return;
        const at = a.sp.glowAt || [0, 0], s = a.sp.size || 1;
        hole(a.x + at[0] * s * (a.sp.move === "swim" ? a.dir : 1), a.y + at[1] * s, a.sp.glowR || 40, 0.75);
      });
      if (Math.abs(cam.y - ventTop) < 600) hole(ventX, ventTop + 40, 70, 0.25);
      if (state.flash > 0) { mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = "rgba(0,0,0," + state.flash + ")"; mctx.fillRect(0, 0, mask.width, mask.height); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sx, -cam.y * scale + sy);
    }
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = (state.lights ? 0.55 : 1) * Math.min(1, dark + 0.2);
    actors.forEach(function (a) { if (onScreen(a, 200)) drawGlow(a, t); });
    ctx.globalAlpha = 1;
    if (state.lights && dark > 0.3) glowDot(sub.x + sub.face * 34, sub.y + 6, 14, "rgba(255,250,210,A)", 0.9);
    ctx.restore();

    if (state.sonar) {
      const s = state.sonar, r = s.t * 300;
      ctx.strokeStyle = "rgba(120,255,200," + Math.max(0, 0.7 - s.t / 2.2) + ")"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.font = "bold 15px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const seen = {};
      actors.forEach(function (a) {
        const dist = Math.hypot(a.x - s.x, a.y - s.y);
        const key = a.sp.id + Math.round(a.x / 120);
        if (dist > 760 || dist > r || seen[key]) return;
        seen[key] = 1;
        const got = state.found.has(a.sp.id);
        const al = Math.max(0, Math.min(1, 1 - (s.t - dist / 300) / 2));
        const px = Math.max(cam.x + 18, Math.min(cam.x + vw - 18, a.x)), py = Math.max(cam.y + 18, Math.min(cam.y + vh - 18, a.y));
        ctx.globalAlpha = al;
        const rr = 13 + Math.sin(t * 8) * 2;
        E(px, py, rr, rr, got ? "rgba(70,190,110,.85)" : "rgba(245,196,49,.92)", "#fff");
        ctx.fillStyle = got ? "#fff" : "#1d2a12"; ctx.fillText(got ? "✓" : "?", px, py + 1);
        ctx.globalAlpha = 1;
      });
      ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
    }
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
  setLights(false);
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  renderLog();
  renderGoals(false);
  resize();
  if (state.found.size) startBtn.textContent = "Continue the expedition (" + state.found.size + " / " + D.creatures.length + " found)";
  window.__dive = {
    state, sub, actors, cam, depthToY, yToDepth, floorY, snap, sonar, update, draw, setLights,
    teleport: function (depth, x) {
      if (x != null) sub.x = x;
      sub.y = Math.min(depthToY(depth), floorY(sub.x) - 20); sub.vx = sub.vy = 0;
      cam.x = Math.max(0, Math.min(WORLD_W - vw, sub.x - vw / 2));
      cam.y = Math.max(-170, Math.min(BOTTOM_Y + 210 - vh, sub.y - vh * 0.45));
    },
    goTo: function (id) {
      const a = actors.find((q) => q.sp.id === id);
      if (!a) return null;
      sub.face = 1; sub.x = Math.max(60, a.x - 90);
      this.teleport(yToDepth(Math.min(a.y, floorY(sub.x) - 24)));
      return a;
    },
    discover: function (id) { discover(SPECIES[id]); }
  };
})();
