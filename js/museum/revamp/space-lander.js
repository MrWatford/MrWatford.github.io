/* Mission Control: Lander Missions — the Space & Planetarium wing activity.
   Students fly a lander down to Earth (flight school), the Moon, Mars,
   Mercury, and Titan, each with its real surface gravity. After a soft
   landing on the pad, a rover rolls out and scans features. Each scan
   unlocks a mission-log card with a real NASA photo and facts.
   Data (worlds, features, facts, photos): js/museum/revamp/space-data.js
   Drawings here are game art only; the mission log and gallery use real photos.
   Test hook: window.__space */
(function () {
  "use strict";
  const D = window.SPACE_LANDER;
  const host = document.getElementById("space-lander");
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
  function fmt1(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function gnum(g) { return String(Number(g.toFixed(2))); }

  const WORLDS = D.worlds;
  const WORLD = {};
  WORLDS.forEach(function (w) { WORLD[w.id] = w; });
  const FEATS = D.features;
  const FEAT = {};
  FEATS.forEach(function (f) { FEAT[f.id] = f; });
  function featsOf(id) { return FEATS.filter((f) => f.world === id); }
  const EARTH_G = WORLD.earth.g;
  const THRUST = 15;        // m/s² from the engine (same lander on every world)
  const SAFE_SIDE = 2.5;      // m/s sideways
  const SAFE_TILT = 0.22;   // radians (about 12°)
  const VIEW_ROVER = 38;    // meters of sky shown while driving

  /* ---------- terrain ---------- */
  function hashStr(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h || 7; }
  const TER = {};
  function buildTerrain(w) {
    let sd = hashStr(w.id);
    const r = function () { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    const amp = { earth: 1.2, moon: 2.6, mars: 3.2, mercury: 3, titan: 2 }[w.id] || 2;
    const waves = [0, 1, 2, 3].map(function (i) { return { k: (0.012 + r() * 0.02) * (i + 1), p: r() * 6.28, a: amp / (i + 1) }; });
    const x0 = w.left - 80, x1 = w.right + 80, step = 0.5, n = Math.floor((x1 - x0) / step) + 1;
    const h = new Float32Array(n);
    const fs = featsOf(w.id);
    let roverL = w.left + 8, roverR = w.right - 8, cliffX = null, lakeX = null;
    fs.forEach(function (f) {
      if (f.kind === "canyon") { cliffX = f.x + 12; roverR = f.x + 7; }
      if (f.kind === "lake") { lakeX = f.x + 9; roverR = f.x + 5; }
    });
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      let y = 0;
      waves.forEach(function (v) { y += v.a * Math.sin(x * v.k + v.p); });
      y += 0.14 * Math.sin(x * 1.55 + 0.7) + 0.09 * Math.sin(x * 2.9 + 2.1);
      fs.forEach(function (f) {
        const dx = x - f.x, ad = Math.abs(dx);
        if (f.kind === "crater" || f.kind === "rays") {
          const R = f.kind === "crater" ? 16 : 11, dep = f.kind === "crater" ? 5 : 3.5;
          if (ad < R) y -= dep * (1 - (dx / R) * (dx / R));
          y += (f.kind === "crater" ? 2.2 : 1.6) * Math.exp(-Math.pow((ad - R) / 3, 2));
        } else if (f.kind === "lookout") y += 5 * Math.exp(-Math.pow(dx / 10, 2));
        else if (f.kind === "haze") y += 3 * Math.exp(-Math.pow(dx / 9, 2));
        else if (f.kind === "mare") { const m = Math.exp(-Math.pow(dx / 34, 4)); y = y * (1 - 0.8 * m) - 1.4 * m; }
      });
      if (cliffX != null && x > cliffX) y -= Math.min(70, (x - cliffX) * 7);
      h[i] = y;
    }
    const iOf = (x) => Math.round((x - x0) / step);
    if (lakeX != null) {
      const lv = h[iOf(lakeX)] - 1.4;
      for (let i = iOf(lakeX); i < n; i++) h[i] = lv;
    }
    const padH = h[iOf(0)];
    const ph = w.padHalf;
    for (let i = 0; i < n; i++) {
      const ax = Math.abs(x0 + i * step);
      if (ax <= ph) h[i] = padH;
      else if (ax < ph + 7) { const f = (ax - ph) / 7, s = f * f * (3 - 2 * f); h[i] = padH * (1 - s) + h[i] * s; }
    }
    // scenery rocks
    const rocks = [];
    for (let x = x0; x < x1; x += 3 + r() * 9) {
      if (Math.abs(x) < ph + 3) continue;
      if (lakeX != null && x > lakeX - 1) continue;
      if (cliffX != null && x > cliffX - 1) continue;
      rocks.push({ x, s: 0.3 + r() * (w.id === "titan" ? 0.5 : 1.1), t: r() });
    }
    const pebbles = [];
    for (let i = 0; i < 160; i++) pebbles.push({ x: x0 + r() * (x1 - x0), s: 0.08 + r() * 0.18, d: r() });
    TER[w.id] = { x0, step, n, h, padH, roverL, roverR, cliffX, lakeX, lakeLevel: lakeX != null ? h[iOf(lakeX)] : null, rocks, pebbles };
  }
  WORLDS.forEach(buildTerrain);
  function groundAt(x, wid) {
    const t = TER[wid || state.world];
    const i = clamp((x - t.x0) / t.step, 0, t.n - 2);
    const j = Math.floor(i), f = i - j;
    return t.h[j] * (1 - f) + t.h[j + 1] * f;
  }

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive lm");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage lm-stage");
  const canvas = el("canvas", "dive-canvas lm-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Lander game. Up arrow or Space fires the engine, left and right arrows tilt, P opens the parachute. After landing, left and right drive the rover and Space scans.");
  const ctx = canvas.getContext("2d");

  // HUD (left)
  const hud = el("div", "lm-hud");
  const hudWorld = el("div", "lm-hud-world", "");
  const gBox = el("div", "lm-gauge");
  const gLabel = el("div", "lm-gauge-label");
  const gTrack = el("div", "lm-gauge-track");
  const gFill = el("i", "lm-gauge-fill");
  const gEarth = el("b", "lm-gauge-earth", "Earth");
  gTrack.append(gFill, gEarth);
  gBox.append(gLabel, gTrack);
  const fuelBox = el("div", "lm-gauge lm-fuel");
  const fuelLabel = el("div", "lm-gauge-label");
  const fuelTrack = el("div", "lm-gauge-track");
  const fuelFill = el("i", "lm-gauge-fill");
  fuelTrack.append(fuelFill);
  fuelBox.append(fuelLabel, fuelTrack);
  const altLine = el("div", "lm-hud-line", "");
  hud.append(hudWorld, gBox, fuelBox, altLine);

  // speed meter (right)
  const meter = el("div", "lm-speed");
  const meterBar = el("div", "lm-speed-bar");
  const meterSafe = el("i", "lm-speed-safe");
  const meterPtr = el("b", "lm-speed-ptr");
  meterBar.append(meterSafe, meterPtr);
  const vDown = el("div", "lm-speed-num");
  const vSide = el("div", "lm-speed-sub");
  const vTilt = el("div", "lm-speed-sub");
  const vLamp = el("div", "lm-speed-lamp", "SAFE");
  meter.append(el("span", "lm-speed-label", "Speed"), meterBar, vDown, vSide, vTilt, vLamp);
  meter.setAttribute("aria-hidden", "true");

  const counter = el("div", "dive-hud-count lm-count");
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
  const prompt = el("div", "lm-prompt");
  prompt.hidden = true;

  // start screen
  const start = el("div", "dive-start lm-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Mission Control"),
    el("h3", "", "Lander Missions"),
    el("p", "", "Fly a lander down to the Moon, Mars, Mercury, and Titan. Each world pulls with its real gravity. Touch down softly on the pad, then drive the rover to scan what's there. Every scan adds a real photo to your mission log.")
  );
  const keys = el("ul", "dive-keys");
  [["⬆ / Space", "Fire the engine"], ["⬅ ➡", "Tilt the lander"], ["P", "Open the parachute"], ["Hold on screen", "Fire the engine (sides tilt)"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Open Mission Control");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);

  // mission control map
  const map = el("div", "lm-map");
  map.hidden = true;
  const mapCard = el("div", "lm-map-card");
  const mapHead = el("div", "lm-map-head");
  const mapFace = el("img"); mapFace.src = FACE; mapFace.alt = "";
  const mapTitle = el("div");
  mapTitle.append(el("p", "dive-kicker", "Mission Control"), el("h3", "", "Pick your landing site"));
  mapHead.append(mapFace, mapTitle);
  const mapSay = el("p", "lm-map-say", "");
  const mapGrid = el("div", "lm-map-grid");
  mapCard.append(mapHead, mapSay, mapGrid);
  map.append(mapCard);

  // retry / result overlay
  const result = el("div", "lm-result");
  result.hidden = true;

  stage.append(canvas, hud, meter, counter, banner, toast, copilot, prompt, flash, result, map, start);

  // controls under the stage
  const pad = el("div", "lm-pad");
  function holdBtn(cls, label, key) {
    const b = el("button", "dive-btn lm-hold " + cls, label);
    b.type = "button";
    b.dataset.key = key;
    const on = function (e) { e.preventDefault(); state.btn[key] = true; b.classList.add("is-down"); if (key === "c") chute(); try { b.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
    const off = function () { state.btn[key] = false; b.classList.remove("is-down"); };
    b.addEventListener("pointerdown", on);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { b.addEventListener(t, off); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (key === "c") chute(); else if (key === "s" && state.mode === "rover") state.btn.s = true; } });
    b.addEventListener("keyup", function () { state.btn[key] = false; });
    pad.append(b);
    return b;
  }
  const bLeft = holdBtn("lm-l", "⟲ Tilt", "l");
  const bThrust = holdBtn("lm-thrust", "🔥 Thrust", "u");
  const bRight = holdBtn("lm-r", "Tilt ⟳", "r");
  const bChute = holdBtn("lm-chute", "🪂 Parachute", "c");
  const bScan = holdBtn("lm-scan", "📡 Hold to scan", "s");

  const controls = el("div", "dive-controls");
  function ctrl(label) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    controls.append(b);
    return b;
  }
  const bMap = ctrl("🛰 Mission Control");
  const bRetry = ctrl("↺ Try again");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, pad, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Mission goals and mission log");
  side.append(el("h3", "", "Mission goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Mission log ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Scan a feature with the rover to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start the missions over");
  resetBtn.type = "button";
  side.append(resetBtn);

  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().spaceActivity || {};
  const arr = (v) => (Array.isArray(v) ? v : []);
  const state = {
    mode: "title", world: "earth", started: false, running: false, time: 0, modeT: 0,
    keys: {}, btn: {}, hold: null,
    landed: new Set(arr(saved.landed).filter((id) => WORLD[id])),
    scanned: new Set(arr(saved.scanned).filter((id) => FEAT[id])),
    chuteTitan: Boolean(saved.chuteTitan), fuelSpare: Boolean(saved.fuelSpare), feather: Boolean(saved.feather),
    sound: Boolean(saved.sound), celebrated: false, said: {}, shake: 0, flash: 0, result: null
  };
  const lander = { x: 0, y: 50, vx: 0, vy: 0, ang: 0, av: 0, fuel: 10, thrust: false, chute: 0, chuteOpen: 0, rot: 0, touch: null };
  const rover = { x: 0, y: 0, vx: 0, vy: 0, dir: 1, tilt: 0, air: false, scan: 0, target: null, wheel: 0, out: 0 };
  const cam = { x: 0, b: 0, sc: 3 };
  let vw = 960, vh = 540, scale = 1;
  const parts = [];
  const stars = [];
  let seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  for (let i = 0; i < 140; i++) stars.push({ x: rand(), y: rand() * 0.8, s: 0.5 + rand() * 1.4, tw: rand() * 6 });
  const motes = [];
  for (let i = 0; i < 60; i++) motes.push({ x: rand(), y: rand(), s: 0.6 + rand() * 1.8, v: 0.3 + rand() });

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
  let rumbleT = 0;
  const sfx = {
    rumble: function () { noise(0.14, 0.07, 380); },
    land: function () { tone(523, 0.12, "triangle", 0.1); setTimeout(function () { tone(659, 0.12, "triangle", 0.1); }, 110); setTimeout(function () { tone(784, 0.25, "triangle", 0.1); }, 220); },
    bump: function () { noise(0.35, 0.22, 220); tone(90, 0.3, "sine", 0.12, 50); },
    chute: function () { noise(0.2, 0.15, 2400); tone(300, 0.15, "triangle", 0.06, 500); },
    blip: function () { tone(880 + Math.random() * 200, 0.05, "square", 0.03); },
    found: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.2, "triangle", 0.1); }, 110); },
    nope: function () { tone(200, 0.15, "sine", 0.08, 150); }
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
  function sayOnce(key, text, ms) { if (state.said[key]) return; state.said[key] = true; say(text, ms); }
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3000);
  }
  function smallToast(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2000); }
  let bannerTimer = 0;
  function showBanner(w) {
    banner.textContent = "";
    banner.style.setProperty("--zone", w.color);
    banner.append(el("small", "", w.place), el("strong", "", w.name),
      el("p", "", "Gravity " + gnum(w.g) + " m/s² · " + ratio(w) + "× Earth. " + w.gNote));
    banner.hidden = false;
    banner.classList.remove("is-in"); void banner.offsetWidth; banner.classList.add("is-in");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.hidden = true; }, 4600);
  }
  function ratio(w) { return (Math.round(w.g / EARTH_G * 100) / 100).toFixed(2); }

  /* ---------- goals ---------- */
  const OTHER = WORLDS.filter((w) => !w.training);
  const GOALS = [
    { id: "school", text: "Pass flight school: land on the Earth training pad", done: () => state.landed.has("earth") },
    { id: "worlds", text: () => "Land on the Moon, Mars, Mercury, and Titan (" + OTHER.filter((w) => state.landed.has(w.id)).length + " / " + OTHER.length + ")",
      done: () => OTHER.every((w) => state.landed.has(w.id)) },
    { id: "chute", text: "Ride a parachute down to Titan", done: () => state.chuteTitan },
    { id: "fuel", text: "Land on a new world with half your fuel left", done: () => state.fuelSpare },
    { id: "feather", text: "Feather touch: land slower than 1 m/s", done: () => state.feather },
    { id: "scan", text: () => "Scan every feature with the rover (" + state.scanned.size + " / " + FEATS.length + ")",
      done: () => FEATS.every((f) => state.scanned.has(f.id)) }
  ];
  const goalDone = {};
  function allDone() { return WORLDS.every((w) => state.landed.has(w.id)) && FEATS.every((f) => state.scanned.has(f.id)); }
  function renderGoals(announce) {
    goalList.textContent = "";
    GOALS.forEach(function (g) {
      const ok = g.done();
      const text = typeof g.text === "function" ? g.text() : g.text;
      const li = el("li", ok ? "is-done" : "");
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", text));
      goalList.append(li);
      if (ok && !goalDone[g.id] && announce) {
        const t = el("div", "dive-toast-goal");
        t.append(el("small", "", "🏅 Goal complete"), el("strong", "", text));
        setTimeout(function () { showToast(t, 3200); }, 3600);
      }
      goalDone[g.id] = ok;
    });
    if (announce && allDone() && !state.celebrated) celebrate();
  }

  /* ---------- mission log ---------- */
  function photoFor(f) { return f.photo && PHOTOS[f.photo] ? PHOTOS[f.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    OTHER.forEach(function (w) {
      const list = featsOf(w.id);
      const head = el("p", "dive-log-zone", w.name + (state.landed.has(w.id) ? " ✓" : ""));
      head.style.setProperty("--zone", w.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (f) {
        const got = state.scanned.has(f.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", w.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(f);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "📡" : "?";
        b.append(pic, el("span", "dive-page-name", got ? f.name : "???"));
        b.setAttribute("aria-label", got ? f.name + ": open mission log page" : "Unscanned feature on " + w.name + ": show hint");
        b.addEventListener("click", function () { openCard(f); });
        row.append(b);
      });
      logGrid.append(row);
    });
    logCount.textContent = state.scanned.size + " / " + FEATS.length;
    updateCounter();
  }
  function updateCounter() {
    if (state.mode === "rover" || state.mode === "worlddone") {
      const fs = featsOf(state.world);
      counter.textContent = "📡 " + fs.filter((f) => state.scanned.has(f.id)).length + " / " + fs.length + " scanned here";
    } else counter.textContent = "📡 " + state.scanned.size + " / " + FEATS.length;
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
  function openCard(f) {
    const got = state.scanned.has(f.id);
    const w = WORLD[f.world];
    card.textContent = "";
    card.style.setProperty("--zone", w.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", w.name + " · not scanned yet"), el("h3", "", "Unscanned feature"),
        el("p", "dive-card-clue", "Land on " + w.name + ", drive the rover to the beacon marked “" + f.beacon + ",” and hold Scan."));
    } else {
      const ph = photoFor(f);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || f.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", w.name + " · mission log"), el("h3", "", f.name));
      const ul = el("ul", "dive-card-facts");
      f.facts.forEach(function (t) { ul.append(el("li", "", t)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (f.sources || []).forEach(function (sid) {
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
    Progress.save({ spaceActivity: { landed: Array.from(state.landed), scanned: Array.from(state.scanned),
      chuteTitan: state.chuteTitan, fuelSpare: state.fuelSpare, feather: state.feather, sound: state.sound } });
  }

  /* ---------- mission control map ---------- */
  function openMap() {
    state.mode = "map";
    state.btn = {}; state.keys = {};
    result.hidden = true; prompt.hidden = true;
    mapGrid.textContent = "";
    const school = state.landed.has("earth");
    WORLDS.forEach(function (w) {
      const fs = featsOf(w.id);
      const got = fs.filter((f) => state.scanned.has(f.id)).length;
      const locked = !w.training && !school;
      const b = el("button", "lm-world" + (state.landed.has(w.id) ? " is-landed" : "") + (locked ? " is-locked" : ""));
      b.type = "button";
      b.style.setProperty("--world", w.color);
      b.disabled = locked;
      const ball = el("span", "lm-ball lm-ball-" + w.id);
      const txt = el("span", "lm-world-txt");
      txt.append(el("strong", "", w.name), el("small", "", w.training ? "Flight school" : w.place));
      const gauge = el("span", "lm-world-g");
      const bar = el("i"); bar.style.width = Math.max(6, w.g / EARTH_G * 100) + "%";
      gauge.append(bar);
      txt.append(gauge, el("small", "lm-world-gnum", "Gravity " + ratio(w) + "× Earth"));
      let status;
      if (locked) status = "🔒 Pass flight school first";
      else if (w.training) status = state.landed.has(w.id) ? "✓ Passed" : "Start here";
      else status = (state.landed.has(w.id) ? "✓ Landed · " : "") + got + " / " + fs.length + " scanned";
      txt.append(el("em", "lm-world-status", status));
      b.append(ball, txt);
      b.addEventListener("click", function () { startWorld(w.id); });
      mapGrid.append(b);
    });
    if (allDone()) mapSay.textContent = "Every world landed and every feature scanned. Outstanding flying, mission specialist! Fly any mission again for fun.";
    else if (!school) mapSay.textContent = "Every pilot starts at flight school. Land on the Earth training pad to unlock the other worlds.";
    else mapSay.textContent = "Flight school passed! Pick any world. Watch the gravity bars: the shorter the bar, the weaker the pull.";
    map.hidden = false;
    setPadMode("none");
    updateHud();
    const firstOpen = mapGrid.querySelector("button:not([disabled])");
    if (firstOpen) firstOpen.focus({ preventScroll: true });
  }

  /* ---------- starting a world ---------- */
  function startWorld(id) {
    const w = WORLD[id];
    state.world = id;
    state.mode = "fly"; state.modeT = 0; state.said = {}; state.result = null;
    state.btn = {}; state.keys = {};
    map.hidden = true; result.hidden = true; prompt.hidden = true;
    const t = TER[id];
    lander.x = w.startX; lander.y = t.padH + w.startAlt; lander.vx = w.startVx; lander.vy = -2;
    lander.ang = 0; lander.av = 0; lander.fuel = w.fuel; lander.thrust = false; lander.chute = 0; lander.chuteOpen = 0;
    rover.out = 0; rover.scan = 0; rover.target = null;
    parts.length = 0;
    cam.x = lander.x; cam.sc = vh / 220; cam.b = t.padH - 20;
    snapCam();
    showBanner(w);
    setPadMode("fly");
    bChute.disabled = false;
    setTimeout(function () { if (state.mode === "fly" && state.world === id) say(w.intro, 6500); }, 4700);
    if (w.training) setTimeout(function () { if (state.mode === "fly" && state.world === id) say("Tip: tilt with ⬅ ➡ to slide toward the pad, then straighten up before you touch down.", 5200); }, 11500);
    updateCounter();
    refocus();
    loop();
  }
  function setPadMode(m) {
    pad.dataset.mode = m;
    [bLeft, bThrust, bRight, bChute].forEach(function (b) { b.hidden = m !== "fly"; });
    bScan.hidden = m !== "rover";
    if (m === "rover") { bLeft.hidden = false; bRight.hidden = false; bLeft.textContent = "◀ Drive"; bRight.textContent = "Drive ▶"; }
    else { bLeft.textContent = "⟲ Tilt"; bRight.textContent = "Tilt ⟳"; }
    bRetry.hidden = !(m === "fly" || m === "rover");
  }

  /* ---------- lander physics ---------- */
  function liftDir(a) { return { x: Math.sin(a), y: Math.cos(a) }; }
  function rotv(dx, dy, a) { return { x: dx * Math.cos(a) + dy * Math.sin(a), y: -dx * Math.sin(a) + dy * Math.cos(a) }; }
  function landerPoints() {
    const cx = lander.x + 3.5 * Math.sin(lander.ang), cy = lander.y + 3.5 * Math.cos(lander.ang);
    const fl = rotv(-3.2, -3.5, lander.ang), fr = rotv(3.2, -3.5, lander.ang), bell = rotv(0, -2.6, lander.ang);
    return { cx, cy, fl: { x: cx + fl.x, y: cy + fl.y }, fr: { x: cx + fr.x, y: cy + fr.y }, bell: { x: cx + bell.x, y: cy + bell.y } };
  }
  function chute() {
    if (state.mode !== "fly") return;
    const w = WORLD[state.world];
    if (lander.chute === 1) { lander.chute = 2; sfx.chute(); smallToast("Parachute released. Engine only from here!"); return; }
    if (lander.chute) { smallToast("The parachute is used up for this flight."); return; }
    if (!w.chute) {
      sfx.nope();
      if (w.training) say("The training lander has no parachute. Use your engine!", 3200);
      else say("No air on " + w.name + ", so a parachute has nothing to push against. Engine only!", 4200);
      return;
    }
    lander.chute = 1;
    sfx.chute();
    if (w.id === "titan") say("Look how gently we're floating! Thick air plus weak gravity makes a parachute work great.", 5200);
    else say("See? The chute helps a little, but the air on Mars is thin. You'll still need the engine.", 5200);
  }
  function hold(k) { return state.keys[k] || state.btn[k] || (state.hold && state.hold[k]); }

  function updateFly(dt) {
    const w = WORLD[state.world];
    const rot = (hold("r") ? 1 : 0) - (hold("l") ? 1 : 0);
    lander.rot = rot;
    lander.ang = clamp(lander.ang + rot * 1.6 * dt, -1.3, 1.3);
    const wantThrust = Boolean(hold("u"));
    lander.thrust = wantThrust && lander.fuel > 0;
    let ax = 0, ay = -w.g;
    if (lander.thrust) {
      const d = liftDir(lander.ang);
      ax += d.x * THRUST; ay += d.y * THRUST;
      lander.fuel = Math.max(0, lander.fuel - dt);
      rumbleT -= dt;
      if (rumbleT <= 0) { sfx.rumble(); rumbleT = 0.12; }
    } else if (wantThrust && lander.fuel <= 0) sayOnce("empty", "Out of fuel! Keep the lander straight and hope for a soft bump. You can try again anytime.", 4600);
    if (lander.chute === 1) lander.chuteOpen = Math.min(1, lander.chuteOpen + dt * 1.6);
    const k = w.air + (lander.chute === 1 ? w.chute * lander.chuteOpen : 0);
    const sp = Math.hypot(lander.vx, lander.vy);
    ax -= k * sp * lander.vx; ay -= k * sp * lander.vy;
    if (w.wind) {
      const gust = w.wind * (Math.sin(state.time * 0.33 + 1.3) + 0.5 * Math.sin(state.time * 1.1));
      ax += gust * (1 + 1.2 * lander.chuteOpen * (lander.chute === 1 ? 1 : 0));
    }
    lander.vx += ax * dt; lander.vy += ay * dt;
    lander.x += lander.vx * dt; lander.y += lander.vy * dt;
    const t = TER[state.world];
    if (lander.x < w.left) { lander.x = w.left; lander.vx = Math.abs(lander.vx) * 0.4; sayOnce("edge", "That's the edge of the landing zone. Head back toward the pad!", 3000); }
    if (lander.x > w.right) { lander.x = w.right; lander.vx = -Math.abs(lander.vx) * 0.4; sayOnce("edge", "That's the edge of the landing zone. Head back toward the pad!", 3000); }
    const ceil = t.padH + w.startAlt + 60;
    if (lander.y > ceil) { lander.y = ceil; lander.vy = Math.min(0, lander.vy); sayOnce("high", "Whoa, that's high enough! Ease off the engine and come back down.", 3200); }

    // exhaust + dust
    const pts = landerPoints();
    if (lander.thrust) {
      const d = liftDir(lander.ang);
      const n = reduced ? 1 : 3;
      for (let i = 0; i < n; i++) {
        parts.push({ x: pts.bell.x, y: pts.bell.y, vx: -d.x * (16 + Math.random() * 8) + (Math.random() - 0.5) * 4 + lander.vx,
          vy: -d.y * (16 + Math.random() * 8) + (Math.random() - 0.5) * 4 + lander.vy, life: 0, max: 0.3 + Math.random() * 0.2, r: 0.5 + Math.random() * 0.5, kind: "flame" });
      }
      const gy = groundAt(pts.bell.x);
      const alt = pts.bell.y - gy;
      if (alt < 22 && Math.random() < (reduced ? 0.4 : 1)) {
        const s = 1 - alt / 22;
        for (let i = 0; i < 2; i++) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          parts.push({ x: pts.bell.x + dir * Math.random() * 2, y: gy + 0.2, vx: dir * (6 + Math.random() * 10) * s, vy: 1 + Math.random() * 3 * s,
            life: 0, max: 1 + Math.random(), r: 0.6 + Math.random() * 1.2, kind: "dust" });
        }
      }
    }
    // tips
    const alt = Math.min(pts.fl.y - groundAt(pts.fl.x), pts.fr.y - groundAt(pts.fr.x));
    if (alt < 45 && -lander.vy > w.safeV + 3) sayOnce("fast", "Coming in fast! Fire the engine to slow down.", 3200);
    if (lander.fuel < w.fuel * 0.25 && lander.fuel > 0) sayOnce("low", "Fuel's getting low. Save some for the very end!", 3200);
    if (w.chute && !lander.chute && state.modeT > 7) sayOnce("chute", w.id === "titan" ? "Pop the parachute! Press P or tap 🪂." : "Try the parachute (P) to see what thin air can do.", 4200);
    if (alt < 20 && safeNow(w)) sayOnce("green", "The speed meter is green. Perfect, hold it right there!", 3000);
    if (w.training && Math.abs(lander.x) > 40 && state.modeT > 3) sayOnce("pad", "The yellow arrow points to the pad. Tilt toward it, then tilt back to stop.", 4200);

    // touchdown
    const hitL = pts.fl.y <= groundAt(pts.fl.x), hitR = pts.fr.y <= groundAt(pts.fr.x), hitB = pts.bell.y <= groundAt(pts.bell.x) - 0.2;
    if (hitL || hitR || hitB) touchdown(w, pts);
  }
  function safeNow(w) {
    return -lander.vy <= w.safeV && Math.abs(lander.vx) <= SAFE_SIDE && Math.abs(lander.ang) <= SAFE_TILT;
  }
  function touchdown(w, pts) {
    const ph = w.padHalf;
    const onPad = Math.abs(lander.x) <= ph + 0.5;
    const down = -lander.vy, side = Math.abs(lander.vx), tilt = Math.abs(lander.ang) * 180 / Math.PI;
    if (onPad && down <= w.safeV && side <= SAFE_SIDE && tilt <= SAFE_TILT * 180 / Math.PI) { landed(w, down); return; }
    let why;
    if (down > w.safeV) why = { head: "Bumpy landing!", text: "You touched down at " + fmt1(down) + " m/s. Aim for under " + w.safeV + " m/s: fire the engine a little earlier to slow down." };
    else if (tilt > SAFE_TILT * 180 / Math.PI) why = { head: "Tipped over!", text: "The lander was tilted " + Math.round(tilt) + "°. Straighten up (under 12°) before your legs touch the ground." };
    else if (side > SAFE_SIDE) why = { head: "Sideways skid!", text: "You were sliding sideways at " + fmt1(side) + " m/s. Tilt against the slide to stop it before touchdown." };
    else why = { head: "Missed the pad!", text: "Soft touchdown, but on rocky ground. The rover needs the flat yellow pad. Follow the yellow arrow." };
    bump(why);
  }
  function landed(w, down) {
    state.mode = "landed"; state.modeT = 0;
    const first = !state.landed.has(w.id);
    state.landed.add(w.id);
    const fuelPct = Math.round(lander.fuel / w.fuel * 100);
    if (down < 1) state.feather = true;
    if (!w.training && fuelPct >= 50) state.fuelSpare = true;
    if (w.id === "titan" && lander.chute === 1) state.chuteTitan = true;
    lander.y = TER[w.id].padH; lander.vy = 0; lander.vx = 0; lander.thrust = false;
    if (lander.chute === 1) lander.chute = 2;
    save();
    sfx.land();
    state.flash = 0.6;
    for (let i = 0; i < (reduced ? 10 : 40); i++) {
      const a = Math.random() * Math.PI;
      parts.push({ x: lander.x + (Math.random() - 0.5) * 6, y: lander.y + 0.3, vx: Math.cos(a) * (4 + Math.random() * 8), vy: Math.sin(a) * 3, life: 0, max: 1.4, r: 0.6 + Math.random(), kind: "dust" });
    }
    for (let i = 0; i < (reduced ? 0 : 50); i++) {
      parts.push({ x: lander.x, y: lander.y + 8, vx: (Math.random() - 0.5) * 18, vy: 6 + Math.random() * 10, life: 0, max: 2.2, r: 0.35, kind: "confetti", c: ["#f5c431", "#5ad1ff", "#ff6f61", "#7ee08a", "#ffffff"][i % 5] });
    }
    const t = el("div", "dive-toast-goal");
    t.append(el("small", "", "Touchdown on " + w.name + "!"), el("strong", "", fmt1(down) + " m/s · " + fuelPct + "% fuel left"));
    showToast(t, 3600);
    setPadMode("none");
    if (w.training) {
      say(first ? "Beautiful landing, pilot! You passed flight school. Now the real missions begin!" : "Nice landing! You've still got it.", 5200);
    } else {
      say(first ? "The Eagle has— oh wait, wrong mission. Great landing! Rolling out the rover now." : "Touchdown! The rover is rolling out.", 4800);
    }
    renderLog();
    renderGoals(true);
  }
  function bump(why) {
    state.mode = "bumped"; state.modeT = 0; state.result = why;
    lander.vy = Math.abs(lander.vy) * 0.3 + 1.6;
    lander.vx *= 0.4;
    lander.av = (lander.ang >= 0 ? 1 : -1) * (0.6 + Math.random() * 0.4);
    lander.thrust = false;
    if (lander.chute === 1) lander.chute = 2;
    state.shake = reduced ? 0 : 0.35;
    sfx.bump();
    for (let i = 0; i < (reduced ? 12 : 46); i++) {
      const a = Math.random() * Math.PI;
      parts.push({ x: lander.x + (Math.random() - 0.5) * 5, y: lander.y + 0.2, vx: Math.cos(a) * (3 + Math.random() * 9), vy: Math.sin(a) * (2 + Math.random() * 5), life: 0, max: 1.6 + Math.random(), r: 0.8 + Math.random() * 1.6, kind: "dust" });
    }
  }
  function updateBumped(dt) {
    const w = WORLD[state.world];
    lander.vy -= w.g * dt;
    lander.x += lander.vx * dt; lander.y += lander.vy * dt;
    lander.ang = clamp(lander.ang + lander.av * dt, -1.45, 1.45);
    const gy = groundAt(lander.x);
    if (lander.y < gy) {
      lander.y = gy;
      if (lander.vy < -0.6) lander.vy = -lander.vy * 0.3; else lander.vy = 0;
      lander.vx *= 0.7;
      lander.av *= 0.85;
    }
    if (state.modeT > 1.9 && result.hidden) showRetry();
  }
  function showRetry() {
    const why = state.result || { head: "Try again!", text: "" };
    result.textContent = "";
    const c = el("div", "dive-start-card lm-result-card");
    c.append(el("p", "dive-kicker", WORLD[state.world].name), el("h3", "", why.head), el("p", "", why.text));
    const row = el("div", "lm-result-row");
    const again = el("button", "dive-btn dive-btn-go", "↺ Try again");
    again.type = "button";
    again.addEventListener("click", function () { startWorld(state.world); });
    const back = el("button", "dive-btn", "🛰 Mission Control");
    back.type = "button";
    back.addEventListener("click", openMap);
    row.append(again, back);
    c.append(row, el("p", "lm-result-hint", "Press R to try again."));
    result.append(c);
    result.hidden = false;
    again.focus({ preventScroll: true });
    say(["No harm done. Shake it off and try again!", "Every great pilot bumps a few landings. Again!", "Close! You're getting the feel for this gravity."][Math.floor(Math.random() * 3)], 3600);
  }

  /* ---------- rover ---------- */
  function startRover() {
    state.mode = "rover"; state.modeT = 0;
    rover.x = 1.5; rover.y = lander.y + 1.6; rover.vx = 1.5; rover.vy = 0; rover.dir = 1; rover.tilt = 0; rover.air = true; rover.scan = 0;
    setPadMode("rover");
    updateCounter();
    const fs = featsOf(state.world).filter((f) => !state.scanned.has(f.id));
    setTimeout(function () {
      if (state.mode !== "rover") return;
      if (fs.length) say("Drive with ⬅ ➡ to a beacon, then hold Space (or 📡 Scan) to scan it. " + fs.length + " to find here!", 5600);
      else say("You've scanned everything here. Drive around, or head back to Mission Control.", 4200);
    }, 600);
  }
  function updateRover(dt) {
    const w = WORLD[state.world], t = TER[state.world];
    const drive = (hold("r") ? 1 : 0) - (hold("l") ? 1 : 0);
    const MAX = 6;
    if (drive) { rover.vx = clamp(rover.vx + drive * 6 * dt, -MAX, MAX); rover.dir = drive; }
    else if (!rover.air) rover.vx *= Math.pow(0.04, dt);
    rover.x += rover.vx * dt;
    if (rover.x < t.roverL) { rover.x = t.roverL; rover.vx = 0; sayOnce("redge", "That's as far as the rover's radio reaches. Turn around!", 2800); }
    if (rover.x > t.roverR) {
      rover.x = t.roverR; rover.vx = 0;
      if (t.cliffX != null) sayOnce("cliff", "Whoa, stop! That's a cliff edge. The rover stays up here.", 3000);
      else if (t.lakeX != null) sayOnce("lake", "Stop at the shore! The rover can't swim in liquid methane.", 3000);
      else sayOnce("redge", "That's as far as the rover's radio reaches. Turn around!", 2800);
    }
    rover.vy -= w.g * dt;
    rover.y += rover.vy * dt;
    const gy = groundAt(rover.x);
    const slope = (groundAt(rover.x + 0.4) - groundAt(rover.x - 0.4)) / 0.8;
    if (rover.y <= gy + 0.02) {
      if (rover.air && rover.vy < -2.5) {
        for (let i = 0; i < (reduced ? 2 : 8); i++) parts.push({ x: rover.x + (Math.random() - 0.5) * 2, y: gy + 0.1, vx: (Math.random() - 0.5) * 5, vy: Math.random() * 2, life: 0, max: 0.9, r: 0.3 + Math.random() * 0.4, kind: "dust" });
        if (w.g < 2) sayOnce("hop", "Wheee! In low gravity the rover floats over every bump.", 3200);
      }
      rover.y = gy; rover.vy = clamp(slope * rover.vx, -8, 2.4); rover.air = false;
    } else rover.air = true;
    rover.tilt += (Math.atan(slope) - rover.tilt) * Math.min(1, dt * (rover.air ? 1 : 8));
    rover.wheel += rover.vx * dt / 0.5;
    if (Math.abs(rover.vx) > 1 && !rover.air && Math.random() < dt * 10) parts.push({ x: rover.x - rover.dir * 1.4, y: gy + 0.1, vx: -rover.vx * 0.3, vy: 0.5 + Math.random(), life: 0, max: 0.8, r: 0.25 + Math.random() * 0.3, kind: "dust" });

    // scanning
    let near = null, nd = 1e9;
    featsOf(state.world).forEach(function (f) { const d = Math.abs(f.x - rover.x); if (d < 7 && d < nd) { near = f; nd = d; } });
    rover.target = near;
    const scanning = hold("s") || hold("scan");
    if (near && !state.scanned.has(near.id)) {
      prompt.hidden = false;
      prompt.textContent = scanning ? "Scanning " + near.beacon + "… " + Math.round(rover.scan * 100) + "%" : "📡 Hold Space or Scan to scan: " + near.beacon;
      if (scanning) {
        rover.scan += dt / 1.3;
        if (Math.random() < dt * 12) sfx.blip();
        if (Math.random() < dt * (reduced ? 6 : 30)) parts.push({ x: near.x + (Math.random() - 0.5) * 6, y: groundAt(near.x) + Math.random() * 3, vx: 0, vy: 1.2, life: 0, max: 0.8, r: 0.2, kind: "spark" });
        if (rover.scan >= 1) { rover.scan = 0; discover(near); }
      } else rover.scan = Math.max(0, rover.scan - dt);
    } else {
      rover.scan = 0;
      if (near) { prompt.hidden = false; prompt.textContent = "✓ " + near.name + " is in your mission log"; }
      else prompt.hidden = true;
    }
  }
  function discover(f) {
    if (!f || state.scanned.has(f.id)) return;
    state.scanned.add(f.id);
    save();
    sfx.found();
    state.flash = 0.7;
    flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
    const t = el("div", "dive-toast-find");
    const ph = photoFor(f);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "Scan complete! Added to your mission log"), el("strong", "", f.name), el("span", "", f.facts[0]));
    t.append(txt);
    showToast(t, 4600);
    if (f.say) say(f.say, 4400);
    renderLog();
    renderGoals(true);
    const left = featsOf(f.world).filter((q) => !state.scanned.has(q.id)).length;
    if (!left) setTimeout(function () { if (state.mode === "rover" && state.world === f.world) worldDone(); }, 4800);
  }
  function worldDone() {
    state.mode = "worlddone";
    prompt.hidden = true;
    const w = WORLD[state.world];
    result.textContent = "";
    const c = el("div", "dive-start-card lm-result-card");
    c.append(el("span", "dive-stamp", w.name.replace("The ", "").toUpperCase() + " MISSION"), el("h3", "", "Mission complete!"),
      el("p", "", "You landed on " + w.name + " and scanned every feature. Their real photos are waiting in your mission log."));
    const row = el("div", "lm-result-row");
    const back = el("button", "dive-btn dive-btn-go", "🛰 Next mission");
    back.type = "button";
    back.addEventListener("click", openMap);
    const stay = el("button", "dive-btn", "Keep driving");
    stay.type = "button";
    stay.addEventListener("click", function () { result.hidden = true; state.mode = "rover"; refocus(); });
    row.append(back, stay);
    c.append(row);
    result.append(c);
    result.hidden = false;
    back.focus({ preventScroll: true });
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { space: true }) });
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "MISSION SPECIALIST"), el("strong", "", "All missions complete!"),
      el("small", "", "Every world landed and every feature scanned. The Mission Specialist award is now in your museum collection."));
    setTimeout(function () { showToast(t, 7000); }, 7600);
    setTimeout(function () { say("You did it! Five worlds, five landings, and a full mission log. Mission Control is proud of you!", 6000); }, 5200);
  }

  /* ---------- input ---------- */
  const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", a: "l", A: "l", d: "r", D: "r", w: "u", W: "u" };
  wrap.addEventListener("keydown", function (e) {
    if (!state.started || card.open) return;
    const onBtn = e.target.closest && e.target.closest("button");
    if (e.key === "r" || e.key === "R") {
      if (state.mode === "fly" || state.mode === "bumped" || state.mode === "rover") { startWorld(state.world); e.preventDefault(); }
      return;
    }
    if (onBtn) return;
    const k = KEYMAP[e.key];
    if (k) { state.keys[k] = true; e.preventDefault(); return; }
    if (e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      if (state.mode === "rover") state.keys.scan = true; else state.keys.u = true;
    } else if (e.key === "p" || e.key === "P") chute();
    else if (e.key === "s" || e.key === "S") state.keys.scan = true;
  });
  wrap.addEventListener("keyup", function (e) {
    const k = KEYMAP[e.key];
    if (k) state.keys[k] = false;
    if (e.key === " " || e.key === "Spacebar") { state.keys.u = false; state.keys.scan = false; }
    if (e.key === "s" || e.key === "S") state.keys.scan = false;
  });
  canvas.addEventListener("blur", function () { state.keys = {}; });
  function holdFrom(e) {
    const r = canvas.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width;
    if (state.mode === "rover") return fx < 0.4 ? { l: true } : fx > 0.6 ? { r: true } : { s: true };
    return { u: true, l: fx < 0.25, r: fx > 0.75 };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    state.hold = holdFrom(e);
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) { if (state.hold) state.hold = holdFrom(e); });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { state.hold = null; }); });
  canvas.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    openMap();
    loop();
  });
  pad.addEventListener("pointerup", function () { setTimeout(refocus, 0); });
  bMap.addEventListener("click", function () { if (state.started) openMap(); });
  bRetry.addEventListener("click", function () { if (state.started && state.world) startWorld(state.world); });
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.found(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your mission log and start all the missions over?")) return;
    state.landed.clear(); state.scanned.clear();
    state.chuteTitan = state.fuelSpare = state.feather = false; state.celebrated = false;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderLog(); renderGoals(false);
    if (state.started) openMap();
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
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  function snapCam() { camTarget(); cam.x = camT.x; cam.b = camT.b; cam.sc = camT.sc; }
  const camT = { x: 0, b: 0, sc: 3 };
  function camTarget() {
    const t = TER[state.world];
    if (state.mode === "rover" || state.mode === "worlddone") {
      camT.sc = vh / VIEW_ROVER;
      const viewW = vw / camT.sc;
      camT.x = rover.x + rover.dir * Math.min(10, viewW * 0.18);
      camT.b = Math.min(groundAt(rover.x), rover.y) - VIEW_ROVER * 0.32;
      return;
    }
    const gy = groundAt(lander.x);
    const alt = Math.max(0, lander.y - Math.min(gy, t.padH));
    const viewH = clamp(alt * 1.75 + 30, 42, 330);
    camT.sc = vh / viewH;
    const viewW = vw / camT.sc;
    // keep the pad in view when we can
    camT.x = lander.x - 0.4 * lander.x * clamp(1 - Math.abs(lander.x) / (viewW * 0.8), 0, 1);
    camT.b = Math.max(Math.min(gy, t.padH) - viewH * 0.12, lander.y + 7 + viewH * 0.3 - viewH);
  }
  function update(dt) {
    state.time += dt; state.modeT += dt;
    if (state.mode === "fly") updateFly(dt);
    else if (state.mode === "bumped") updateBumped(dt);
    else if (state.mode === "landed") {
      lander.ang *= Math.pow(0.02, dt);
      if (state.modeT > 2.6) {
        if (WORLD[state.world].training) { state.mode = "graduated"; setTimeout(openMap, 2600); }
        else startRover();
      }
    } else if (state.mode === "rover") updateRover(dt);
    if (state.mode !== "rover") { prompt.hidden = state.mode !== "rover"; }
    if (state.mode !== "map" && state.mode !== "title") {
      camTarget();
      const f = 1 - Math.pow(0.02, dt);
      cam.x += (camT.x - cam.x) * f; cam.b += (camT.b - cam.b) * f; cam.sc += (camT.sc - cam.sc) * f;
    }
    // particles
    const w = WORLD[state.world];
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life > p.max) { parts.splice(i, 1); continue; }
      if (p.kind === "dust") {
        p.vy -= w.g * dt * 0.6;
        const dr = Math.pow(w.air > 0.003 ? 0.2 : w.air > 0 ? 0.5 : 0.85, dt);
        p.vx *= dr; if (w.air > 0) p.vy *= dr;
        const gy = groundAt(p.x);
        if (p.y < gy) { p.y = gy; p.vy = Math.abs(p.vy) * 0.2; p.vx *= 0.6; }
      } else if (p.kind === "confetti") { p.vy -= Math.max(2, w.g) * dt * 0.5; p.vx *= Math.pow(0.4, dt); }
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === "dust") p.r += dt * (w.air ? 1.2 : 0.5);
    }
    if (parts.length > 500) parts.splice(0, parts.length - 500);
    state.shake = Math.max(0, state.shake - dt);
    state.flash = Math.max(0, state.flash - dt * 2.5);
    updateHud();
  }

  /* ---------- HUD ---------- */
  let hudKey = "";
  function updateHud() {
    const w = WORLD[state.world];
    const show = state.mode !== "map" && state.mode !== "title";
    hud.hidden = !show; counter.hidden = !show;
    const flying = state.mode === "fly" || state.mode === "bumped";
    meter.hidden = !flying;
    fuelBox.hidden = !(flying || state.mode === "landed");
    if (!show) return;
    const key = state.world + state.mode;
    if (key !== hudKey) {
      hudKey = key;
      hudWorld.textContent = (state.mode === "rover" || state.mode === "worlddone" ? "🚙 Rover · " : "🚀 ") + w.name;
      hudWorld.style.background = w.color;
      gLabel.textContent = "Gravity " + gnum(w.g) + " m/s² · " + ratio(w) + "× Earth";
      gFill.style.width = Math.max(3, w.g / EARTH_G * 100) + "%";
      gFill.style.background = w.color;
      updateCounter();
    }
    const pct = lander.fuel / w.fuel;
    fuelLabel.textContent = "Fuel " + Math.round(pct * 100) + "%";
    fuelFill.style.width = (pct * 100) + "%";
    fuelBox.classList.toggle("is-low", pct < 0.25);
    if (state.mode === "rover" || state.mode === "worlddone") {
      altLine.textContent = "Rover speed " + fmt1(Math.abs(rover.vx)) + " m/s" + (rover.air ? " · airborne!" : "");
    } else {
      const pts = landerPoints();
      const alt = Math.max(0, Math.min(pts.fl.y - groundAt(pts.fl.x), pts.fr.y - groundAt(pts.fr.x)));
      altLine.textContent = "Altitude " + Math.round(alt) + " m";
    }
    if (flying) {
      const down = -lander.vy;
      const MAXV = 15;
      meterSafe.style.height = (w.safeV / MAXV * 100) + "%";
      meterPtr.style.top = (clamp(down, 0, MAXV) / MAXV * 100) + "%";
      const okD = down <= w.safeV, okS = Math.abs(lander.vx) <= SAFE_SIDE, okT = Math.abs(lander.ang) <= SAFE_TILT;
      vDown.textContent = (down >= 0 ? "↓ " : "↑ ") + fmt1(Math.abs(down)) + " m/s";
      vDown.className = "lm-speed-num " + (okD ? "is-ok" : "is-bad");
      vSide.textContent = "↔ " + fmt1(Math.abs(lander.vx));
      vSide.className = "lm-speed-sub " + (okS ? "is-ok" : "is-bad");
      vTilt.textContent = "∠ " + Math.round(Math.abs(lander.ang) * 180 / Math.PI) + "°";
      vTilt.className = "lm-speed-sub " + (okT ? "is-ok" : "is-bad");
      vLamp.classList.toggle("is-ok", okD && okS && okT);
      meterPtr.classList.toggle("is-ok", okD);
    }
  }

  /* ---------- drawing helpers ---------- */
  function X(x) { return (x - cam.x) * cam.sc + vw / 2; }
  function Y(y) { return vh - (y - cam.b) * cam.sc; }
  function circle(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }

  const LOOK = {
    earth: { sky: ["#3d8fd8", "#a9dcf7"], ground: ["#5aa244", "#3b6e2c", "#6b4a2b"], rock: "#7d7a72", dust: "rgba(170,140,100,A)", far: "#7fb38a" },
    moon: { sky: ["#000004", "#0a0c16"], ground: ["#a7a9ad", "#7d8086", "#55585e"], rock: "#6d7075", dust: "rgba(190,190,195,A)", far: "#4a4c52" },
    mars: { sky: ["#c98d5e", "#efc79c"], ground: ["#c0603a", "#9a4428", "#6e2e1a"], rock: "#7a3a22", dust: "rgba(205,120,80,A)", far: "#b5714d" },
    mercury: { sky: ["#000000", "#05050a"], ground: ["#8d8277", "#6b6157", "#4a433c"], rock: "#5c544c", dust: "rgba(170,160,150,A)", far: "#3e3833" },
    titan: { sky: ["#8a5a1c", "#d79a45"], ground: ["#8a6a3a", "#6a4f2a", "#4a361c"], rock: "#5c4526", dust: "rgba(180,140,80,A)", far: "#9b6d33" }
  };

  function drawSky(L, w) {
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, L.sky[0]); g.addColorStop(1, L.sky[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    const t = state.time;
    const par = (cam.x * 0.02) % vw;
    if (w.id === "moon" || w.id === "mercury") {
      stars.forEach(function (s) {
        let x = (s.x * vw - par) % vw; if (x < 0) x += vw;
        ctx.globalAlpha = (w.id === "mercury" ? 0.35 : 0.85) * (0.6 + 0.4 * Math.sin(t * 1.5 + s.tw));
        ctx.fillStyle = "#fff"; ctx.fillRect(x, s.y * vh, s.s, s.s);
      });
      ctx.globalAlpha = 1;
    }
    if (w.id === "moon") {
      // Earth hanging in the black sky
      const ex = vw * 0.8, ey = vh * 0.2, er = 26;
      circle(ex, ey, er + 6, "rgba(90,160,255,.18)");
      circle(ex, ey, er, "#2d6cc4");
      ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#4f9a4a"; ctx.beginPath(); ctx.ellipse(ex - 6, ey - 4, 10, 7, 0.5, 0, 6.3); ctx.fill();
      ctx.beginPath(); ctx.ellipse(ex + 9, ey + 8, 7, 5, -0.4, 0, 6.3); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ex - 4, ey + 2, 16, 3.6, 4.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + 6, ey - 8, 12, 0.2, 1.4); ctx.stroke();
      ctx.fillStyle = "rgba(0,0,10,.55)"; ctx.beginPath(); ctx.arc(ex + 12, ey, er, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (w.id === "mercury") {
      // a huge, blazing Sun
      const sx = vw * 0.82, sy = vh * 0.24, sr = 78;
      const gl = ctx.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 3);
      gl.addColorStop(0, "rgba(255,240,200,.55)"); gl.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = gl; ctx.fillRect(0, 0, vw, vh);
      circle(sx, sy, sr, "#fff7dc");
      circle(sx, sy, sr * 0.9, "#fffef5");
    } else if (w.id === "mars") {
      circle(vw * 0.75, vh * 0.16, 9, "rgba(255,250,235,.95)");
      circle(vw * 0.75, vh * 0.16, 22, "rgba(200,220,255,.18)");
    } else if (w.id === "earth") {
      circle(vw * 0.82, vh * 0.15, 30, "rgba(255,245,180,.4)");
      circle(vw * 0.82, vh * 0.15, 22, "#fff3b0");
      for (let i = 0; i < 5; i++) {
        let cx = ((i * 260 + t * 6 - cam.x * 0.3) % (vw + 300)); if (cx < -150) cx += vw + 300;
        const cy = 60 + (i % 3) * 40;
        ctx.fillStyle = "rgba(255,255,255,.85)";
        ctx.beginPath(); ctx.ellipse(cx, cy, 44, 13, 0, 0, 6.3); ctx.ellipse(cx + 26, cy - 8, 26, 12, 0, 0, 6.3); ctx.fill();
      }
    } else if (w.id === "titan") {
      const gl = ctx.createRadialGradient(vw * 0.7, vh * 0.12, 4, vw * 0.7, vh * 0.12, 120);
      gl.addColorStop(0, "rgba(255,225,160,.5)"); gl.addColorStop(1, "rgba(255,200,120,0)");
      ctx.fillStyle = gl; ctx.fillRect(0, 0, vw, vh);
    }
  }
  function drawFar(L, w) {
    const t = TER[w.id];
    const hy = Y(t.padH) - 6;
    if (hy < -40) return;
    const off = cam.x * 0.25;
    ctx.fillStyle = L.far;
    if (w.id === "mars") {
      // Olympus Mons: a low, very wide volcano on the horizon
      const bx = vw / 2 + (-150 * 1.4 - off) * 1.2;
      ctx.beginPath(); ctx.moveTo(bx - 460, hy);
      ctx.bezierCurveTo(bx - 300, hy - 30, bx - 150, hy - 70, bx - 40, hy - 76);
      ctx.lineTo(bx + 40, hy - 76);
      ctx.bezierCurveTo(bx + 150, hy - 70, bx + 300, hy - 30, bx + 460, hy); ctx.fill();
      ctx.fillStyle = "rgba(120,50,30,.35)"; ctx.fillRect(bx - 30, hy - 76, 60, 4);
      // far canyon wall to the east
      const cx = vw / 2 + (170 * 1.4 - off) * 1.2;
      ctx.fillStyle = "#a35a3a";
      ctx.beginPath(); ctx.moveTo(cx, hy + 40); ctx.lineTo(cx + 40, hy - 26); ctx.lineTo(cx + 900, hy - 30); ctx.lineTo(cx + 900, hy + 40); ctx.fill();
      ctx.fillStyle = "#8c4a30"; ctx.fillRect(cx + 50, hy - 12, 900, 5);
    } else if (w.id === "mercury") {
      // Caloris rim mountains
      ctx.beginPath(); ctx.moveTo(-10, hy);
      for (let x = -10; x <= vw + 20; x += 24) {
        const wx = x + off;
        const k = Math.exp(-Math.pow((wx - (120 * 1.4 + vw * 0.4)) / 300, 2));
        ctx.lineTo(x, hy - 10 - 40 * k - 8 * Math.abs(Math.sin(wx * 0.05)) * (0.4 + k));
      }
      ctx.lineTo(vw + 20, hy); ctx.fill();
    } else if (w.id === "earth") {
      ctx.beginPath(); ctx.moveTo(-10, hy);
      for (let x = -10; x <= vw + 20; x += 20) ctx.lineTo(x, hy - 22 - 16 * Math.sin((x + off) * 0.012) - 8 * Math.sin((x + off) * 0.031));
      ctx.lineTo(vw + 20, hy); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(-10, hy);
      for (let x = -10; x <= vw + 20; x += 20) ctx.lineTo(x, hy - 8 - 10 * Math.abs(Math.sin((x + off) * 0.009)) - 5 * Math.sin((x + off) * 0.04));
      ctx.lineTo(vw + 20, hy); ctx.fill();
    }
  }
  function drawGround(L, w) {
    const t = TER[w.id];
    const xa = cam.x - vw / 2 / cam.sc - 2, xb = cam.x + vw / 2 / cam.sc + 2;
    const step = Math.max(0.5, 1.5 / cam.sc);
    ctx.beginPath(); ctx.moveTo(X(xa), vh + 10);
    for (let x = xa; x <= xb; x += step) ctx.lineTo(X(x), Y(groundAt(x)));
    ctx.lineTo(X(xb), vh + 10); ctx.closePath();
    const top = Y(t.padH + 4), bot = Y(t.padH - 40);
    const g = ctx.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, L.ground[0]); g.addColorStop(0.35, L.ground[1]); g.addColorStop(1, L.ground[2]);
    ctx.fillStyle = g; ctx.fill();
    // surface rim line
    ctx.beginPath();
    for (let x = xa; x <= xb; x += step) { if (x === xa) ctx.moveTo(X(x), Y(groundAt(x))); else ctx.lineTo(X(x), Y(groundAt(x))); }
    ctx.strokeStyle = w.id === "earth" ? "#7cc55a" : "rgba(255,255,255,.18)"; ctx.lineWidth = Math.max(1.5, cam.sc * 0.3); ctx.stroke();

    // special ground features
    featsOf(w.id).forEach(function (f) {
      if (f.x < xa - 60 || f.x > xb + 60) return;
      drawFeature(f, w);
    });
    // rocks
    ctx.fillStyle = L.rock;
    t.rocks.forEach(function (r) {
      if (r.x < xa || r.x > xb) return;
      const gy = groundAt(r.x), s = r.s;
      ctx.beginPath(); ctx.ellipse(X(r.x), Y(gy) + 1, s * cam.sc * 1.3, s * cam.sc * 0.8, 0, Math.PI, 0); ctx.fill();
    });
    if (w.id === "earth") {
      // trees and the launch tower
      [-70, -52, 38, 64, 90, -95].forEach(function (x, i) {
        if (x < xa - 5 || x > xb + 5) return;
        const gx = X(x), gy = Y(groundAt(x)), s = cam.sc;
        ctx.fillStyle = "#6b4a2b"; ctx.fillRect(gx - 0.4 * s, gy - 4 * s, 0.8 * s, 4 * s);
        circle(gx, gy - 5.5 * s, (2.6 + (i % 2) * 0.6) * s, "#2f7a35");
        circle(gx - 1.2 * s, gy - 4.6 * s, 1.8 * s, "#3c8f3f");
      });
      const tx = 22;
      if (tx > xa - 10 && tx < xb + 10) {
        const gx = X(tx), gy = Y(t.padH), s = cam.sc;
        ctx.strokeStyle = "#c0392b"; ctx.lineWidth = Math.max(1, 0.35 * s);
        ctx.strokeRect(gx - 1.5 * s, gy - 18 * s, 3 * s, 18 * s);
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(gx - 1.5 * s, gy - k * 3 * s); ctx.lineTo(gx + 1.5 * s, gy - (k + 1) * 3 * s); ctx.stroke(); }
        circle(gx, gy - 18.6 * s, 0.6 * s, Math.sin(state.time * 4) > 0 ? "#ff4b3a" : "#5a1a14");
      }
    }
    if (w.id === "titan" && t.lakeX != null) {
      const lx = t.lakeX, ly = t.lakeLevel;
      if (lx < xb + 5) {
        ctx.fillStyle = "#2b2418";
        ctx.fillRect(X(lx), Y(ly + 0.05), X(xb + 5) - X(lx), vh);
        ctx.strokeStyle = "rgba(255,200,120,.35)"; ctx.lineWidth = 1.5;
        for (let k = 0; k < 8; k++) {
          const sx = X(lx + 4 + k * 7 + Math.sin(state.time + k) * 1.5);
          ctx.beginPath(); ctx.moveTo(sx, Y(ly) + 3 + (k % 3) * 4); ctx.lineTo(sx + 2.4 * cam.sc, Y(ly) + 3 + (k % 3) * 4); ctx.stroke();
        }
      }
    }
  }
  function drawFeature(f, w) {
    const s = cam.sc;
    if (f.kind === "mare") {
      ctx.save();
      ctx.globalAlpha = 0.35; ctx.fillStyle = "#3a3c42";
      ctx.beginPath(); ctx.moveTo(X(f.x - 34), vh + 10);
      for (let x = f.x - 34; x <= f.x + 34; x += 1) ctx.lineTo(X(x), Y(groundAt(x)));
      ctx.lineTo(X(f.x + 34), vh + 10); ctx.fill();
      ctx.restore();
    } else if (f.kind === "bootprint") {
      ctx.fillStyle = "rgba(60,62,68,.8)";
      for (let i = 0; i < 9; i++) {
        const x = f.x - 8 + i * 2 + (i % 2) * 0.4;
        ctx.beginPath(); ctx.ellipse(X(x), Y(groundAt(x)) + 1.5, 0.45 * s, 0.14 * s, 0, 0, 6.3); ctx.fill();
      }
      const fx = f.x + 4, gy = Y(groundAt(fx));
      ctx.strokeStyle = "#ddd"; ctx.lineWidth = Math.max(1, 0.12 * s);
      ctx.beginPath(); ctx.moveTo(X(fx), gy); ctx.lineTo(X(fx), gy - 3.4 * s); ctx.stroke();
      ctx.fillStyle = "#e9e9e9"; ctx.fillRect(X(fx), gy - 3.4 * s, 1.6 * s, 1 * s);
      ctx.fillStyle = "#b22234"; for (let k = 0; k < 3; k++) ctx.fillRect(X(fx), gy - 3.4 * s + k * 0.33 * s, 1.6 * s, 0.14 * s);
      ctx.fillStyle = "#3c3b6e"; ctx.fillRect(X(fx), gy - 3.4 * s, 0.65 * s, 0.5 * s);
    } else if (f.kind === "tracks") {
      ctx.strokeStyle = "rgba(90,35,20,.55)"; ctx.lineWidth = Math.max(1, 0.12 * s);
      for (let x = f.x - 14; x < f.x + 14; x += 0.7) {
        const gy = Y(groundAt(x));
        ctx.beginPath(); ctx.moveTo(X(x), gy + 2); ctx.lineTo(X(x + 0.35), gy + 4); ctx.lineTo(X(x + 0.7), gy + 2); ctx.stroke();
      }
    } else if (f.kind === "pebbles") {
      TER[w.id].pebbles.forEach(function (p) {
        const x = f.x - 14 + p.d * 28;
        const gy = Y(groundAt(x));
        circle(X(x), gy + 2 + p.s * 10, Math.max(1, p.s * 1.6 * s), p.d > 0.5 ? "#c9a46a" : "#a6834f");
      });
    } else if (f.kind === "rays") {
      ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = "#f1ece4"; ctx.lineWidth = Math.max(1, 0.25 * s);
      for (let k = -6; k <= 6; k++) {
        if (!k) continue;
        const x1 = f.x + k * 6, x2 = f.x + k * 11;
        ctx.beginPath(); ctx.moveTo(X(x1), Y(groundAt(x1)) + 2); ctx.lineTo(X(x2), Y(groundAt(x2)) + 4 + Math.abs(k)); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawPad(w) {
    const t = TER[w.id], ph = w.padHalf, s = cam.sc;
    const x1 = X(-ph), x2 = X(ph), y = Y(t.padH);
    ctx.fillStyle = "#3b3b3b"; ctx.fillRect(x1, y - 0.15 * s, x2 - x1, 0.7 * s);
    ctx.fillStyle = "#f5c431"; ctx.fillRect(x1, y - 0.5 * s, x2 - x1, 0.45 * s);
    ctx.fillStyle = "#1d1d1d";
    for (let k = -ph; k < ph; k += 1.6) { ctx.beginPath(); ctx.moveTo(X(k), y - 0.05 * s); ctx.lineTo(X(k + 0.6), y - 0.5 * s); ctx.lineTo(X(k + 1.1), y - 0.5 * s); ctx.lineTo(X(k + 0.5), y - 0.05 * s); ctx.fill(); }
    const on = Math.sin(state.time * 5) > 0;
    circle(x1, y - 0.8 * s, Math.max(2, 0.4 * s), on ? "#7dff8a" : "#1f5a26");
    circle(x2, y - 0.8 * s, Math.max(2, 0.4 * s), on ? "#7dff8a" : "#1f5a26");
    // arrow if the pad is off screen
    if (state.mode === "fly" && (x2 < 0 || x1 > vw || y < 0)) {
      const right = x1 > vw;
      const ax = x2 < 0 ? 28 : right ? vw - 28 : clamp((x1 + x2) / 2, 28, vw - 28);
      const ay = clamp(y, 140, vh - 30);
      ctx.save(); ctx.translate(ax, ay);
      ctx.rotate(x2 < 0 ? Math.PI : right ? 0 : Math.PI / 2 * (y < 0 ? -1 : 1));
      ctx.fillStyle = "#f5c431"; ctx.strokeStyle = "#2b2205"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -12); ctx.lineTo(-8, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.font = "800 13px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "#f5c431";
      ctx.fillText("PAD " + Math.round(Math.abs(lander.x)) + " m", clamp(ax, 46, vw - 46), ay + 30);
      ctx.textAlign = "start";
    }
  }
  function drawBeacons(w) {
    const t = state.time, s = cam.sc;
    const roverMode = state.mode === "rover" || state.mode === "worlddone";
    ctx.font = "800 " + (roverMode ? 14 : 11) + "px 'Nunito Sans', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    featsOf(w.id).forEach(function (f) {
      const got = state.scanned.has(f.id);
      const gx = X(f.x), gy = Y(groundAt(f.x));
      if (gx < -80 || gx > vw + 80) {
        if (roverMode && !got) {
          // edge hint
          const ex = gx < 0 ? 18 : vw - 18;
          ctx.globalAlpha = 0.75 + 0.25 * Math.sin(t * 4);
          circle(ex, vh * 0.42, 11, "#f5c431");
          ctx.fillStyle = "#2b2205"; ctx.fillText(gx < 0 ? "◀" : "▶", ex, vh * 0.42 + 1);
          ctx.globalAlpha = 1;
        }
        return;
      }
      const h = roverMode ? 6.5 : 4;
      const by = gy - h * s - (roverMode ? 4 : 0) + Math.sin(t * 2 + f.x) * 3;
      ctx.strokeStyle = got ? "rgba(126,224,138,.7)" : "rgba(245,196,49,.75)"; ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, by + 12); ctx.stroke();
      ctx.setLineDash([]);
      if (!got) { const pr = 14 + ((t * 18) % 16); ctx.strokeStyle = "rgba(245,196,49," + (1 - ((t * 18) % 16) / 16) + ")"; ctx.beginPath(); ctx.arc(gx, by, pr, 0, 6.3); ctx.stroke(); }
      circle(gx, by, 12, got ? "#2e7d4a" : "#f5c431");
      ctx.fillStyle = got ? "#fff" : "#2b2205"; ctx.fillText(got ? "✓" : "?", gx, by + 1);
      if (roverMode) {
        const label = got ? f.name : f.beacon;
        const wdt = ctx.measureText(label).width + 14;
        ctx.fillStyle = "rgba(3,12,28,.7)"; ctx.fillRect(gx - wdt / 2, by - 36, wdt, 20);
        ctx.fillStyle = "#fff"; ctx.fillText(label, gx, by - 25);
      }
      if (roverMode && rover.target === f && rover.scan > 0) {
        ctx.strokeStyle = "#5ad1ff"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(gx, by, 17, -Math.PI / 2, -Math.PI / 2 + rover.scan * Math.PI * 2); ctx.stroke();
      }
    });
    ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }
  function drawLander() {
    const pts = landerPoints();
    const s = Math.max(cam.sc, 4.2);
    ctx.save();
    ctx.translate(X(pts.cx), Y(pts.cy) - (s - cam.sc) * 3.5);
    ctx.rotate(lander.ang);
    ctx.scale(s, s);
    // parachute
    if (lander.chute === 1 && lander.chuteOpen > 0) {
      const o = lander.chuteOpen, top = -3.4 - 10 * o, r = 5.5 * o + 0.5;
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 0.08;
      [-r, -r / 2, r / 2, r].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(0, -3.4); ctx.lineTo(dx, top); ctx.stroke(); });
      for (let k = 0; k < 6; k++) {
        ctx.fillStyle = k % 2 ? "#ffffff" : "#ff7a2f";
        ctx.beginPath(); ctx.moveTo(0, top); ctx.arc(0, top, r, Math.PI + k * Math.PI / 6, Math.PI + (k + 1) * Math.PI / 6); ctx.closePath(); ctx.fill();
      }
    }
    // flame
    if (lander.thrust) {
      const len = 3 + Math.random() * 2.2;
      const g = ctx.createLinearGradient(0, 2.6, 0, 2.6 + len);
      g.addColorStop(0, "rgba(255,255,220,1)"); g.addColorStop(0.4, "rgba(255,190,60,.95)"); g.addColorStop(1, "rgba(255,90,20,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-0.85, 2.6); ctx.lineTo(0.85, 2.6); ctx.lineTo(0, 2.6 + len); ctx.closePath(); ctx.fill();
    }
    // side puffs while tilting
    if (lander.rot && state.mode === "fly") {
      ctx.fillStyle = "rgba(255,255,255,.75)";
      const sd = lander.rot > 0 ? -1 : 1;
      ctx.beginPath(); ctx.arc(sd * 2.4, -2.6, 0.35 + Math.random() * 0.3, 0, 6.3); ctx.fill();
    }
    // legs
    ctx.strokeStyle = "#c9cdd3"; ctx.lineWidth = 0.28; ctx.lineCap = "round";
    [-1, 1].forEach(function (d) {
      ctx.beginPath(); ctx.moveTo(d * 1.7, 0.6); ctx.lineTo(d * 3.2, 3.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d * 1.9, 1.5); ctx.lineTo(d * 3.0, 3.0); ctx.stroke();
    });
    ctx.fillStyle = "#9aa0a8";
    [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.ellipse(d * 3.2, 3.45, 0.75, 0.22, 0, 0, 6.3); ctx.fill(); });
    // engine bell
    ctx.fillStyle = "#4a4f57";
    ctx.beginPath(); ctx.moveTo(-0.6, 1.6); ctx.lineTo(0.6, 1.6); ctx.lineTo(0.95, 2.65); ctx.lineTo(-0.95, 2.65); ctx.closePath(); ctx.fill();
    // descent stage (gold foil)
    ctx.fillStyle = "#d9a93a";
    ctx.beginPath(); ctx.moveTo(-2.3, -0.1); ctx.lineTo(2.3, -0.1); ctx.lineTo(2.0, 1.7); ctx.lineTo(-2.0, 1.7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(140,90,20,.5)"; ctx.fillRect(-2.1, 0.6, 4.2, 0.18); ctx.fillRect(-0.9, -0.1, 0.16, 1.8); ctx.fillRect(0.8, -0.1, 0.16, 1.8);
    // cabin
    ctx.fillStyle = "#e3e7ec";
    ctx.beginPath(); ctx.moveTo(-1.9, -0.1); ctx.lineTo(-1.9, -2.4); ctx.lineTo(-1.1, -3.4); ctx.lineTo(1.1, -3.4); ctx.lineTo(1.9, -2.4); ctx.lineTo(1.9, -0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8d949c"; ctx.lineWidth = 0.12; ctx.stroke();
    ctx.fillStyle = "#1d3f6e"; ctx.beginPath(); ctx.moveTo(0.1, -2.9); ctx.lineTo(1.2, -2.9); ctx.lineTo(1.5, -2.0); ctx.lineTo(0.1, -2.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(0.3, -2.8, 0.3, 0.6);
    ctx.fillStyle = "#c6362c"; ctx.fillRect(-1.6, -1.2, 1.2, 0.35);
    ctx.strokeStyle = "#c9cdd3"; ctx.lineWidth = 0.12;
    ctx.beginPath(); ctx.moveTo(-0.6, -3.4); ctx.lineTo(-0.9, -4.6); ctx.stroke();
    circle(-0.9, -4.7, 0.25, "#c9cdd3");
    ctx.restore();
  }
  function drawRover() {
    const s = cam.sc;
    ctx.save();
    ctx.translate(X(rover.x), Y(rover.y));
    ctx.rotate(-rover.tilt);
    ctx.scale(s * rover.dir, s);
    // scan beam
    if (rover.target && rover.scan > 0) {
      const dx = (rover.target.x - rover.x) * rover.dir;
      ctx.fillStyle = "rgba(90,209,255," + (0.25 + 0.15 * Math.sin(state.time * 20)) + ")";
      ctx.beginPath(); ctx.moveTo(1.1, -3.1); ctx.lineTo(dx - 2.5, 0.2); ctx.lineTo(dx + 2.5, 0.2); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#2c2f35";
    [-1.3, 0, 1.3].forEach(function (wx) {
      ctx.beginPath(); ctx.arc(wx, -0.5, 0.5, 0, 6.3); ctx.fill();
      ctx.strokeStyle = "#8d949c"; ctx.lineWidth = 0.08;
      ctx.beginPath(); ctx.moveTo(wx, -0.5); ctx.lineTo(wx + Math.cos(rover.wheel) * 0.45, -0.5 + Math.sin(rover.wheel) * 0.45); ctx.stroke();
    });
    ctx.fillStyle = "#e9ecef"; ctx.fillRect(-1.7, -1.55, 3.4, 0.75);
    ctx.fillStyle = "#d9a93a"; ctx.fillRect(-1.7, -0.95, 3.4, 0.15);
    ctx.fillStyle = "#2f56b0"; ctx.fillRect(-1.9, -1.8, 2.6, 0.22);
    ctx.strokeStyle = "#c9cdd3"; ctx.lineWidth = 0.14;
    ctx.beginPath(); ctx.moveTo(1.1, -1.55); ctx.lineTo(1.1, -2.9); ctx.stroke();
    ctx.fillStyle = "#e9ecef"; ctx.fillRect(0.75, -3.35, 0.8, 0.5);
    circle(1.4, -3.1, 0.13, "#1d3f6e");
    ctx.strokeStyle = "#c9cdd3"; ctx.beginPath(); ctx.moveTo(-1.4, -1.8); ctx.lineTo(-1.6, -2.7); ctx.stroke();
    circle(-1.6, -2.75, 0.12, Math.sin(state.time * 6) > 0 ? "#7dff8a" : "#2e7d4a");
    ctx.restore();
  }
  function drawParts(L) {
    parts.forEach(function (p) {
      const a = 1 - p.life / p.max;
      const x = X(p.x), y = Y(p.y), r = Math.max(1, p.r * cam.sc);
      if (p.kind === "flame") {
        ctx.globalCompositeOperation = "lighter";
        circle(x, y, r * (0.6 + a * 0.6), "rgba(255," + Math.round(140 + 100 * a) + ",60," + (a * 0.8) + ")");
        ctx.globalCompositeOperation = "source-over";
      } else if (p.kind === "dust") circle(x, y, r, L.dust.replace("A", String(a * 0.55)));
      else if (p.kind === "spark") circle(x, y, Math.max(1.5, r), "rgba(120,230,255," + a + ")");
      else if (p.kind === "confetti") { ctx.fillStyle = p.c; ctx.globalAlpha = a; ctx.fillRect(x, y, 5, 3); ctx.globalAlpha = 1; }
    });
  }
  function drawOverlay(w) {
    if (w.id === "titan") {
      const t = TER.titan;
      const viewTop = cam.b + vh / cam.sc;
      const alt = clamp(((state.mode === "rover" ? rover.y : lander.y) - t.padH) / 200, 0, 1);
      const g = ctx.createLinearGradient(0, 0, 0, vh);
      g.addColorStop(0, "rgba(214,150,60," + (0.45 + 0.3 * alt) + ")");
      g.addColorStop(1, "rgba(214,150,60," + (0.12 + 0.35 * alt) + ")");
      ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
      void viewTop;
      motes.forEach(function (m) {
        const x = ((m.x * vw + state.time * 8 * m.v - cam.x * 2) % vw + vw) % vw, y = ((m.y * vh + state.time * 4 * m.v) % vh);
        circle(x, y, m.s, "rgba(255,220,160,.25)");
      });
    } else if (w.id === "mars") {
      motes.forEach(function (m) {
        const x = ((m.x * vw + state.time * 40 * m.v - cam.x * 3) % vw + vw) % vw, y = m.y * vh;
        circle(x, y, m.s * 0.8, "rgba(230,160,110,.35)");
      });
    } else if (w.id === "mercury") {
      const g = ctx.createRadialGradient(vw * 0.82, vh * 0.24, 10, vw * 0.82, vh * 0.24, vw * 0.9);
      g.addColorStop(0, "rgba(255,250,230,.18)"); g.addColorStop(1, "rgba(255,250,230,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    }
  }
  function drawTitle() {
    // a calm starfield behind the start screen and the map
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, "#030716"); g.addColorStop(1, "#14234e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    stars.forEach(function (s) {
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(state.time * 1.3 + s.tw);
      ctx.fillStyle = "#fff"; ctx.fillRect(s.x * vw, s.y * vh * 1.2, s.s, s.s);
    });
    ctx.globalAlpha = 1;
    circle(vw * 0.15, vh * 1.25, vh * 0.55, "#2d6cc4");
    circle(vw * 0.15, vh * 1.25, vh * 0.55 - 6, "#3b80d4");
  }

  function draw() {
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const sx = state.shake > 0 ? (Math.random() - 0.5) * 8 * state.shake : 0;
    const sy = state.shake > 0 ? (Math.random() - 0.5) * 8 * state.shake : 0;
    ctx.setTransform(scale, 0, 0, scale, sx * scale, sy * scale);
    if (state.mode === "title" || state.mode === "map") { drawTitle(); return; }
    const w = WORLD[state.world], L = LOOK[w.id];
    drawSky(L, w);
    drawFar(L, w);
    drawGround(L, w);
    drawPad(w);
    drawBeacons(w);
    drawLander();
    if (state.mode === "rover" || state.mode === "worlddone") drawRover();
    drawParts(L);
    drawOverlay(w);
    if (state.flash > 0) { ctx.fillStyle = "rgba(255,255,255," + (state.flash * 0.35) + ")"; ctx.fillRect(0, 0, vw, vh); }
  }

  /* ---------- loop ---------- */
  let last = 0, visible = true;
  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    if (!card.open) update(dt);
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
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  setPadMode("none");
  renderLog();
  renderGoals(false);
  state.celebrated = allDone();
  updateHud();
  resize();
  if (state.landed.size) startBtn.textContent = "Back to Mission Control (" + state.landed.size + " / " + WORLDS.length + " worlds landed)";
  window.__space = {
    state, lander, rover, cam, parts, TER, groundAt, update, draw, startWorld, openMap, discover: function (id) { discover(FEAT[id]); },
    start: function () { startBtn.click(); },
    // put the lander just above the pad, slow and level
    hover: function (alt, vy) {
      const t = TER[state.world];
      lander.x = 0; lander.y = t.padH + (alt || 3); lander.vx = 0; lander.vy = vy == null ? -1 : vy; lander.ang = 0;
    },
    driveTo: function (id) {
      const f = FEAT[id];
      if (!f || state.mode !== "rover") return false;
      rover.x = f.x - 2; rover.y = groundAt(rover.x); rover.vx = 0; rover.vy = 0; rover.air = false;
      return true;
    }
  };
})();
