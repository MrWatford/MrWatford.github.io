/* Microscope Workbench: the Microscope Lab wing activity.
   Students run a drawn compound microscope: drag a slide from the slide box onto the
   stage, switch on the lamp, turn the objective turret, spin the focus knobs, set the
   iris, and move the slide with the stage knobs. The view in the eyepiece is a REAL
   micrograph that blurs and sharpens live. Hidden finds on each slide are "captured"
   by centering them in sharp focus at the right power; each one fills a Lab Notebook
   page with the real photo and facts, and writes a note to slideNotes for the Dig Kit
   collection ("Microscope observations" and the "Microscope Master" award).
   The microscope, the slide box, and the pond swimmers are drawings for the game only.
   Data: js/museum/revamp/microscope-data.js   Test hook: window.__microscope */
(function () {
  "use strict";
  const D = window.MICROSCOPE_LAB;
  const host = document.getElementById("microscope-workbench");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";
  const MAG = [40, 100, 400];
  const OBJ = ["4×", "10×", "40×"];
  const OBJ_COLOR = ["#d8432f", "#e6b422", "#2f7fd8"];
  const POW = [0.98, 0.5, 0.26];          // field of view as a share of the photo's short side
  const BLUR_K = [70, 140, 320];          // how fast each objective goes blurry when out of focus
  const OBJ_SHIFT = [0, 0.006, -0.004];   // "nearly" parfocal: tiny refocus needed after a turn
  const OBJ_LEN = [80, 108, 145];         // drawn length of each objective (40× nearly touches the slide)
  const CRASH_AT = 0.66;                  // stage height where the 40× lens meets the slide
  const SLIDES = D.slides;
  const FINDS = [];
  SLIDES.forEach(function (s) { s.finds.forEach(function (f) { f.slide = s; FINDS.push(f); }); });

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  let seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive mw");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage mw-stage");
  const canvas = el("canvas", "dive-canvas mw-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Microscope workbench. Drag a slide onto the stage. L switches the lamp, 1 2 3 turn the objectives, W and S turn the coarse focus, E and D turn the fine focus, arrow keys move the slide, the bracket keys open and close the iris, N places the next slide.");
  const ctx = canvas.getContext("2d");
  const vc = document.createElement("canvas");
  const vx = vc.getContext("2d");
  const tmp = document.createElement("canvas");
  const tx = tmp.getContext("2d");
  const FILTER_OK = typeof vx.filter === "string";

  const hud = el("div", "mw-hud");
  const hudMag = el("span", "mw-chip mw-chip-mag", "");
  const hudFocus = el("span", "mw-chip mw-chip-focus");
  const focusLabel = el("em", "", "Focus");
  const focusBar = el("span", "mw-bar");
  const focusFill = el("b");
  focusBar.append(focusFill);
  hudFocus.append(focusLabel, focusBar);
  const hudLight = el("span", "mw-chip mw-chip-light", "");
  hud.append(hudMag, hudFocus, hudLight);
  const counter = el("div", "dive-hud-count mw-count");
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot");
  const copilotImg = el("img");
  copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;

  const start = el("div", "dive-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Microscope Workbench"),
    el("h3", "", "Run a real lab microscope"),
    el("p", "", "Drag a slide onto the stage, switch on the lamp, and focus. Hidden on every slide are things to find. Center one under the pointer, sharp and bright, at the right power, and the camera captures it for your Lab Notebook.")
  );
  const keys = el("ul", "dive-keys");
  [["Drag", "Slides, knobs, iris, stage knobs"], ["1 2 3", "4×, 10×, 40× objective"], ["W / S", "Coarse focus"], ["E / D", "Fine focus"],
    ["Arrows", "Move the slide"], ["[ ]", "Close / open iris"], ["L", "Lamp on / off"], ["N", "Next slide"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Open the lab");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);

  const finish = el("div", "dive-start mw-finish");
  finish.hidden = true;

  stage.append(canvas, hud, counter, toast, copilot, start, finish);

  const controls = el("div", "dive-controls");
  function ctrl(label, title) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bLamp = ctrl("💡 Lamp: off", "L");
  const bObj = ctrl("🔭 Turn turret", "1, 2, 3");
  const bNext = ctrl("🧫 Next slide", "N");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, controls);

  const side = el("aside", "dive-side mw-side");
  side.setAttribute("aria-label", "Lab goals and notebook");
  side.append(el("h3", "", "Lab goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Lab Notebook ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Each capture adds a real micrograph and facts. Tap a page to read it."));
  const logGrid = el("div", "dive-log mw-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Clear the notebook and start over");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card mw-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().microscopeActivity || {};
  const state = {
    started: false, running: false, time: 0,
    lamp: false, glow: 0, iris: 0.55,
    obj: 0, turret: 0, focus: 0.12, coarseAng: 0, fineAng: 0,
    slide: null, clip: 1, drop: 1, u: 0, v: 0,
    found: Object.assign({}, saved.found && typeof saved.found === "object" ? saved.found : {}),
    usedObj: new Set(Array.isArray(saved.usedObj) ? saved.usedObj : []),
    setup: Boolean(saved.setup), perfect: Boolean(saved.perfect), done: Boolean(saved.done),
    sound: Boolean(saved.sound),
    hold: 0, holdFind: null, near: null, flash: 0, shake: 0, cracks: {},
    drag: null, keys: {}, said: {}, hintAt: -99, invertSaid: false, viewDirty: true, sparks: [], confetti: []
  };
  let VW = 1280, VH = 720, k = 1, portrait = false;
  const L = { box: {}, scope: {}, eye: {} };

  /* ---------- photos for the slides ---------- */
  const imgs = {};
  SLIDES.forEach(function (s) {
    const ph = PHOTOS[s.photo];
    if (!ph) return;
    const im = new Image();
    im.onload = function () { state.viewDirty = true; if (!state.running) draw(); };
    im.src = PHOTO_DIR + ph.file;
    imgs[s.id] = im;
  });
  function imgOf(s) { const im = s && imgs[s.id]; return im && im.complete && im.naturalWidth ? im : null; }
  function dims(s) { const im = imgOf(s); return im ? [im.naturalWidth, im.naturalHeight] : [1000, 750]; }
  function fieldD() { const d = dims(state.slide); return Math.min(d[0], d[1]) * POW[state.obj]; }
  function clampView() {
    if (!state.slide) return;
    const d = dims(state.slide), h = fieldD() / 2;
    state.u = clamp(state.u, h, d[0] - h);
    state.v = clamp(state.v, h, d[1] - h);
  }
  function fEff() { return state.slide ? state.slide.f0 + OBJ_SHIFT[state.obj] : 0.5; }
  function blurAmt() { return state.slide ? Math.min(18, Math.abs(state.focus - fEff()) * BLUR_K[state.obj]) : 0; }
  function turning() { return Math.abs(state.turret - state.obj) > 0.04; }
  function lightState() {
    if (!state.lamp) return "off";
    if (state.iris < 0.26) return "dim";
    if (state.iris > 0.84) return "bright";
    return "good";
  }

  /* ---------- pond swimmers (drawings) ---------- */
  const swimmers = [];
  function makeSwimmers() {
    swimmers.length = 0;
    const pond = SLIDES.find((s) => s.pond);
    const d = dims(pond), W = d[0], H = d[1];
    function spot() { return [80 + rand() * (W - 160), 80 + rand() * (H - 160)]; }
    for (let i = 0; i < 3; i++) { const p = spot(); swimmers.push({ type: "paramecium", x: p[0], y: p[1], a: rand() * 6.28, sp: 34 + rand() * 12, ph: rand() * 6, len: 64 }); }
    let p = spot(); swimmers.push({ type: "amoeba", x: p[0], y: p[1], a: rand() * 6.28, sp: 6, ph: rand() * 6, r: 42 });
    p = spot(); swimmers.push({ type: "rotifer", x: p[0], y: p[1], a: rand() * 6.28, mode: "hold", t: 3 + rand() * 4, ph: 0, stretch: 1, tx: 0, ty: 0 });
    p = spot(); swimmers.push({ type: "volvox", x: p[0], y: p[1], a: rand() * 6.28, sp: 11, rot: 0, r: 40 });
  }
  function updateSwimmers(dt) {
    const pond = SLIDES.find((s) => s.pond), d = dims(pond), W = d[0], H = d[1], m = 46;
    swimmers.forEach(function (s) {
      s.ph += dt;
      if (s.type === "rotifer") {
        s.t -= dt;
        if (s.mode === "hold") {
          s.stretch = 0.85 + 0.15 * Math.sin(s.ph * 1.6);
          if (s.t <= 0) { s.mode = "jump"; s.t = 1.3; const ang = rand() * 6.28; s.tx = clamp(s.x + Math.cos(ang) * 120, m, W - m); s.ty = clamp(s.y + Math.sin(ang) * 120, m, H - m); s.a = Math.atan2(s.ty - s.y, s.tx - s.x); }
        } else {
          s.stretch = 0.7;
          s.x += (s.tx - s.x) * Math.min(1, dt * 2.6); s.y += (s.ty - s.y) * Math.min(1, dt * 2.6);
          if (s.t <= 0) { s.mode = "hold"; s.t = 5 + rand() * 5; }
        }
        return;
      }
      s.a += (rand() - 0.5) * dt * (s.type === "paramecium" ? 1.4 : 0.6);
      s.x += Math.cos(s.a) * s.sp * dt; s.y += Math.sin(s.a) * s.sp * dt;
      if (s.x < m || s.x > W - m) { s.a = Math.PI - s.a; s.x = clamp(s.x, m, W - m); }
      if (s.y < m || s.y > H - m) { s.a = -s.a; s.y = clamp(s.y, m, H - m); }
      if (s.type === "volvox") s.rot += dt * 0.9;
    });
    // paramecia bounce off each other like bumper cars
    for (let i = 0; i < swimmers.length; i++) {
      const a = swimmers[i]; if (a.type !== "paramecium") continue;
      for (let j = i + 1; j < swimmers.length; j++) {
        const b = swimmers[j]; if (b.type !== "paramecium") continue;
        const dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy);
        if (dd < 50 && dd > 0) {
          a.a = Math.atan2(-dy, -dx); b.a = Math.atan2(dy, dx);
          if (state.slide && state.slide.pond && onScreenImg(a.x, a.y)) once("bump", "Boing! Paramecia bump into each other and bounce off like bumper cars.", 4200);
        }
      }
    }
  }
  function onScreenImg(x, y) { return Math.hypot(x - state.u, y - state.v) < fieldD() / 2; }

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
      f.type = "bandpass"; f.frequency.value = freq || 1800;
      g.gain.value = vol || 0.2;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    click: function () { noise(0.05, 0.35, 2600); tone(900, 0.05, "square", 0.04); },
    tick: function () { tone(2600, 0.012, "square", 0.02); },
    snap: function () { tone(1500, 0.04, "square", 0.05); setTimeout(function () { tone(1900, 0.04, "square", 0.05); }, 70); },
    lamp: function (on) { tone(on ? 180 : 120, 0.18, "sawtooth", 0.03); noise(0.03, 0.25, 3000); },
    shutter: function () { noise(0.08, 0.3, 4200); setTimeout(function () { noise(0.06, 0.25, 3000); }, 90); },
    found: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.22, "triangle", 0.1); }, 110); },
    crack: function () { noise(0.35, 0.5, 3800); tone(500, 0.3, "sawtooth", 0.05, 90); },
    clunk: function () { tone(90, 0.12, "triangle", 0.12); },
    fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { tone(f, 0.25, "triangle", 0.1); }, i * 140); }); }
  };

  /* ---------- talking, toasts ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 4200);
  }
  function once(key, text, ms) { if (state.said[key]) return false; state.said[key] = true; say(text, ms); return true; }
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3000);
  }

  /* ---------- goals ---------- */
  function slidesDone() { return SLIDES.filter((s) => s.finds.some((f) => state.found[f.id])).length; }
  const GOALS = [
    { id: "setup", text: () => "Switch on the lamp and clip a slide onto the stage", done: () => state.setup },
    { id: "powers", text: () => "Look at a slide through all three objectives: 4×, 10×, and 40×", done: () => state.usedObj.size >= 3 },
    { id: "perfect", text: () => "Focus a slide perfectly at 400×", done: () => state.perfect },
    { id: "swim", text: () => "Catch a swimming organism in pond water", done: () => SLIDES.find((s) => s.pond).finds.some((f) => state.found[f.id]) },
    { id: "every", text: () => "Capture a view from every slide (" + slidesDone() + " / " + SLIDES.length + ")", done: () => slidesDone() >= SLIDES.length },
    { id: "all", text: () => "Bonus: fill every page of the Lab Notebook", done: () => FINDS.every((f) => state.found[f.id]), bonus: true }
  ];
  const goalDone = {};
  function renderGoals(announce) {
    goalList.textContent = "";
    GOALS.forEach(function (g) {
      const ok = g.done();
      const li = el("li", ok ? "is-done" : "");
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", g.text()));
      goalList.append(li);
      if (ok && !goalDone[g.id] && announce) {
        const t = el("div", "dive-toast-goal");
        t.append(el("small", "", "🏅 Goal complete"), el("strong", "", g.text()));
        setTimeout(function () { showToast(t, 3200); }, 3600);
      }
      goalDone[g.id] = ok;
    });
    if (announce && !state.done && GOALS.filter((g) => !g.bonus).every((g) => g.done())) celebrate();
  }

  /* ---------- lab notebook ---------- */
  function photoOf(f) { return PHOTOS[f.photo || f.slide.photo] || null; }
  function renderLog() {
    logGrid.textContent = "";
    SLIDES.forEach(function (s) {
      const head = el("p", "dive-log-zone", s.name);
      head.style.setProperty("--zone", s.label);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      s.finds.forEach(function (f) {
        const got = Boolean(state.found[f.id]);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", s.label);
        const pic = el("span", "dive-page-pic");
        const ph = photoOf(f);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          const sp = !f.photo && f.spots ? f.spots[0] : null;
          if (sp) { img.style.objectPosition = Math.round(sp[0] * 100) + "% " + Math.round(sp[1] * 100) + "%"; img.style.transform = "scale(1.6)"; img.style.transformOrigin = Math.round(sp[0] * 100) + "% " + Math.round(sp[1] * 100) + "%"; }
          pic.append(img);
        } else pic.textContent = "?";
        b.append(pic, el("span", "dive-page-name", got ? f.name : "???"));
        b.setAttribute("aria-label", got ? f.name + ": open notebook page" : "Not captured yet on the " + s.name + " slide: show clue");
        b.addEventListener("click", function () { openCard(f); });
        row.append(b);
      });
      logGrid.append(row);
    });
    const n = FINDS.filter((f) => state.found[f.id]).length;
    logCount.textContent = n + " / " + FINDS.length;
    counter.textContent = "📷 " + n + " / " + FINDS.length;
  }
  function link(text, url) { const a = el("a", "", text); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; }
  function credit(ph) {
    const p = el("p", "dive-card-credit");
    p.append("Photo: ", link(ph.author || "Source", ph.source), " · ");
    if (ph.licenseUrl) p.append(link(ph.license, ph.licenseUrl)); else p.append(ph.license || "");
    if (ph.changes) p.append(" · " + ph.changes);
    return p;
  }
  function openCard(f) {
    const got = Boolean(state.found[f.id]);
    card.textContent = "";
    card.style.setProperty("--zone", f.slide.label);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", f.slide.name + " slide · not captured yet"), el("h3", "", "Mystery find"),
        el("p", "dive-card-clue", "Clue: " + f.clue + (f.power ? " You need at least the " + OBJ[f.power] + " objective." : "")));
    } else {
      const ph = photoOf(f);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || f.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", f.slide.name + " slide · captured at " + state.found[f.id] + "×"), el("h3", "", f.name));
      const ul = el("ul", "dive-card-facts");
      f.facts.forEach(function (t) { ul.append(el("li", "", t)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (f.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · "); first = false;
        src.append(link(s.title, s.url), " (" + s.publisher + ")");
      });
      card.append(src);
      if (f.swimmer) card.append(el("p", "dive-card-source", "The swimmers in the workbench are drawings. The photo above is the real thing."));
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  /* ---------- saving ---------- */
  function save() {
    Progress.save({ microscopeActivity: { found: state.found, usedObj: Array.from(state.usedObj), setup: state.setup, perfect: state.perfect, done: state.done, sound: state.sound } });
  }
  // Notes for the Dig Kit collection: slideNotes[slideId] = observation text
  function writeNotes(s) {
    const got = s.finds.filter((f) => state.found[f.id]);
    if (!got.length || !s.notes) return;
    const text = "Captured in the Microscope Workbench: " + got.map((f) => f.name + " (" + state.found[f.id] + "×)").join(", ") + ".";
    const notes = Object.assign({}, Progress.read().slideNotes || {});
    s.notes.forEach(function (id) {
      const old = notes[id];
      if (old && old.indexOf("Captured in the Microscope Workbench") === -1) {
        const cut = old.indexOf(" · Captured in the Microscope Workbench");
        notes[id] = (cut >= 0 ? old.slice(0, cut) : old) + " · " + text;
      } else notes[id] = text;
    });
    Progress.save({ slideNotes: notes });
  }
  function writeAllNotes() { SLIDES.forEach(writeNotes); }

  /* ---------- actions ---------- */
  function setLamp(on) {
    if (state.lamp === on) return;
    state.lamp = on;
    bLamp.textContent = on ? "💡 Lamp: on" : "💡 Lamp: off";
    bLamp.setAttribute("aria-pressed", String(on));
    sfx.lamp(on);
    state.viewDirty = true;
    if (on) {
      if (!state.slide) once("lamp", "The lamp sends light up through the hole in the stage. Now drag a slide from the slide box onto the stage!", 4800);
      else once("lamp2", "Light on! Now the slide is lit from underneath.", 3600);
    }
    checkSetup();
  }
  function checkSetup() {
    if (!state.setup && state.lamp && state.slide) { state.setup = true; save(); renderGoals(true); }
  }
  function setObj(i) {
    i = clamp(i, 0, 2);
    if (i === state.obj) return;
    const was = state.obj;
    state.obj = i;
    state.viewDirty = true;
    clampView();
    if (i === 2 && state.focus > CRASH_AT) {
      state.focus = CRASH_AT - 0.02;
    }
    if (i > was && i === 2) once("forty", "40× is the strongest lens. It almost touches the slide, so use only the FINE focus knob now.", 5200);
    else if (i === 1) once("ten", "Higher power shows a smaller part of the slide, but everything looks bigger. Touch up the focus.", 4600);
  }
  function placeSlide(s) {
    if (!s) return;
    if (state.slide && state.slide.id === s.id) return;
    state.slide = s;
    state.clip = 0; state.drop = 0;
    const d = dims(s);
    state.u = d[0] * (0.3 + rand() * 0.4); state.v = d[1] * (0.3 + rand() * 0.4);
    clampView();
    state.hold = 0; state.holdFind = null;
    state.viewDirty = true;
    setTimeout(sfx.snap, 160);
    if (s.pond) once("pond", "Pond water! Living things are swimming in this drop. Use the stage knobs or drag the view to chase them.", 5200);
    else if (!state.said.firstSlide) { state.said.firstSlide = true; say(state.lamp ? "Click! The stage clips hold the slide. Now turn the focus knobs until it looks sharp." : "Click! The clips hold the slide. Flip the lamp switch on the base so we can see it.", 4800); }
    checkSetup();
  }
  function nextSlide() {
    const i = state.slide ? SLIDES.indexOf(state.slide) : -1;
    placeSlide(SLIDES[(i + 1) % SLIDES.length]);
  }
  function focusBy(df, fine) {
    if (!df) return;
    const old = state.focus;
    let f = clamp(state.focus + df, 0, 1);
    if (state.obj === 2 && f > CRASH_AT) {
      if (state.slide && !fine && df > 0.004) { crack(); return; }
      f = CRASH_AT; if (old < CRASH_AT) sfx.clunk();
    }
    state.focus = f;
    state.viewDirty = true;
    if (!fine && state.obj === 2 && Math.abs(df) > 0.002) once("coarse40", "Careful! At 40× the coarse knob moves the stage fast. Scientists use only the fine knob at high power.", 5000);
  }
  function crack() {
    const s = state.slide;
    if (!state.cracks[s.id]) {
      const d = dims(s), lines = [];
      for (let i = 0; i < 4; i++) {
        let x = state.u + (rand() - 0.5) * 40, y = state.v + (rand() - 0.5) * 40, a = rand() * 6.28;
        const pts = [[x, y]];
        for (let j = 0; j < 8; j++) { a += (rand() - 0.5) * 0.9; x += Math.cos(a) * d[0] * 0.05; y += Math.sin(a) * d[0] * 0.05; pts.push([x, y]); }
        lines.push(pts);
      }
      state.cracks[s.id] = lines;
    }
    state.focus = CRASH_AT - 0.16;
    state.shake = reduced ? 0 : 0.5;
    state.viewDirty = true;
    sfx.crack();
    say(state.said.crack ? "Crunch again! Remember: fine knob only at 40×." : "CRUNCH! The 40× lens hit the slide and cracked it. That's why we use only the fine knob at high power!", 5200);
    state.said.crack = true;
  }
  function moveSlide(dx, dy) { // dx, dy in image pixels; slide moving right shifts the view the other way
    if (!state.slide) return;
    state.u += dx; state.v += dy;
    clampView();
    state.viewDirty = true;
  }

  /* ---------- captures ---------- */
  function findSpots(f) {
    if (f.swimmer) {
      const pts = swimmers.filter((s) => s.type === f.swimmer).map((s) => [s.x, s.y]);
      if (f.spots) { const d = dims(f.slide); f.spots.forEach((p) => pts.push([p[0] * d[0], p[1] * d[1]])); }
      return pts;
    }
    if (f.anywhere) return [[state.u, state.v]];
    const d = dims(f.slide);
    return f.spots.map((p) => [p[0] * d[0], p[1] * d[1]]);
  }
  function evaluate(dt) {
    state.near = null;
    const s = state.slide;
    if (!s || !state.started) { state.hold = 0; return; }
    const D0 = fieldD(), blur = blurAmt(), light = lightState();
    let best = null;
    s.finds.forEach(function (f) {
      if (state.found[f.id]) return;
      const tol = D0 * (f.swimmer ? 0.15 : 0.12);
      const pts = findSpots(f);
      let dist = 1e9;
      pts.forEach(function (p) { dist = Math.min(dist, Math.hypot(p[0] - state.u, p[1] - state.v)); });
      const near = dist < tol || (f.power > state.obj && dist < Math.min(D0 * 0.3, tol * 2.5));
      if (!near || best) return;
      best = { f, ok: dist < tol };
    });
    if (!best) { state.hold = Math.max(0, state.hold - dt * 2); state.holdFind = null; return; }
    const f = best.f;
    let why = "";
    if (light === "off") why = "off";
    else if (turning()) why = "turn";
    else if (state.obj < f.power) why = "power";
    else if (!best.ok) why = "center";
    else if (blur > 1.2) why = "blur";
    else if (light !== "good") why = light;
    state.near = { f, why };
    if (!why) {
      if (state.holdFind !== f) { state.holdFind = f; state.hold = 0; }
      state.hold += dt / 0.9;
      if (state.hold >= 1) capture(f);
    } else {
      state.hold = Math.max(0, state.hold - dt * 2);
      if (state.time - state.hintAt > 9) {
        const lines = {
          power: "Something interesting is under the pointer! Try a stronger objective: " + OBJ[f.power] + ".",
          blur: blur > 5 ? "Something is under the pointer, but it's a blur. Spin the focus knobs (or W and S) until it gets sharp." : "Almost! It's right under the pointer, but a little blurry. Touch up the fine focus knob.",
          dim: "It's too dark to capture. Open the iris a bit.",
          bright: "Too washed out to capture! Close the iris a little for more contrast."
        };
        if (lines[why]) { say(lines[why], 4200); state.hintAt = state.time; }
      }
    }
  }
  function capture(f) {
    state.hold = 0; state.holdFind = null;
    state.found[f.id] = MAG[state.obj];
    writeNotes(f.slide);
    save();
    state.flash = reduced ? 0.3 : 1;
    sfx.shutter(); setTimeout(sfx.found, 200);
    if (!reduced) for (let i = 0; i < 26; i++) { const a = rand() * 6.28, sp = 60 + rand() * 160; state.sparks.push({ x: 0, y: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, c: ["#ffd23f", "#ffffff", "#7ee0ff", "#9cff9a"][i % 4] }); }
    const t = el("div", "dive-toast-find");
    const ph = photoOf(f);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "📸 Captured at " + MAG[state.obj] + "×! Added to your notebook"), el("strong", "", f.name), el("span", "", f.facts[0]));
    t.append(txt);
    showToast(t, 4200);
    say(f.say, 4800);
    renderLog();
    renderGoals(true);
    const left = f.slide.finds.filter((q) => !state.found[q.id]).length;
    if (!left) setTimeout(function () { if (!state.done) showToast(el("div", "dive-toast-small", "✓ Every find on the " + f.slide.name + " slide is captured. Try another slide!"), 2600); }, 4400);
  }
  function celebrate() {
    state.done = true;
    save();
    const p = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, p.wingChecks, { microscope: true }) });
    sfx.fanfare();
    if (!reduced) for (let i = 0; i < 120; i++) state.confetti.push({ x: rand() * VW, y: -20 - rand() * VH * 0.6, vy: 80 + rand() * 140, vx: (rand() - 0.5) * 60, r: rand() * 6.28, c: ["#ffd23f", "#e85d4a", "#4fb3e8", "#6cd17a", "#c48bf0"][i % 5] });
    setTimeout(showFinish, 1800);
    say("You did it! You ran every part of the microscope like a real scientist. God's design is amazing, even at 400×!", 6500);
  }
  function showFinish() {
    finish.textContent = "";
    const c = el("div", "dive-start-card mw-cert");
    const n = FINDS.filter((f) => state.found[f.id]).length;
    c.append(el("span", "dive-stamp", "CERTIFIED MICROSCOPIST"), el("h3", "", "Lab complete!"),
      el("p", "", "You used every objective, focused perfectly at 400×, caught a pond swimmer, and captured a view from all " + SLIDES.length + " slides. Your notebook has " + n + " of " + FINDS.length + " pages."),
      el("p", "", "Your observations are saved in My Museum Collection in the Dig Kit."));
    const b = el("button", "dive-btn dive-btn-go", "Keep exploring");
    b.type = "button";
    b.addEventListener("click", function () { finish.hidden = true; canvas.focus(); });
    c.append(b);
    finish.append(c);
    finish.hidden = false;
  }

  /* ---------- layout ---------- */
  function layout(w, h) {
    portrait = w / h < 0.95;
    const bw = portrait ? 720 : 1280, bh = portrait ? 1000 : 720;
    k = Math.min(w / bw, h / bh);
    VW = w / k; VH = h / k;
    if (!portrait) {
      const R = Math.min(288, (VH - 90) / 2, (VW - 660) / 2);
      L.eye = { cx: VW - R - 40, cy: VH / 2 + 18, R };
      L.box = { x: 16, y: 66, w: 186, h: VH - 82, cols: 1 };
      const ax = L.box.x + L.box.w + 14, aw = L.eye.cx - R - 34 - ax, ah = VH - 60;
      const s = Math.min(aw / 420, ah / 560);
      L.scope = { s, ox: ax + (aw - 420 * s) / 2, oy: VH - 560 * s - 10 };
    } else {
      const R = Math.min(VW / 2 - 30, 222);
      L.eye = { cx: VW / 2, cy: 66 + R, R };
      const top = L.eye.cy + R + 30;
      L.box = { x: VW - 236, y: top, w: 226, h: VH - top - 10, cols: 1 };
      const aw = L.box.x - 16, ah = VH - top - 6;
      const s = Math.min(aw / 420, ah / 560);
      L.scope = { s, ox: 8 + (aw - 420 * s) / 2, oy: VH - 560 * s - 6 };
    }
    L.box.slotH = (L.box.h - 40) / SLIDES.length;
  }
  function resize() {
    const r = stage.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.max(200, r.width), h = Math.max(200, r.height);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    layout(w, h);
    k *= dpr;
    state.viewDirty = true;
    draw();
  }
  window.addEventListener("resize", resize);
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });

  /* ---------- geometry of the drawn microscope (local units, 420 × 560) ---------- */
  const KNOB = { x: 104, y: 410 };
  function stageY() { return 360 - state.focus * 60; }
  function toLocal(p) { return { x: (p.x - L.scope.ox) / L.scope.s, y: (p.y - L.scope.oy) / L.scope.s }; }
  function hitPart(p) {
    const q = toLocal(p), sY = stageY();
    const dk = Math.hypot(q.x - KNOB.x, q.y - KNOB.y);
    if (dk < 19) return "fine";
    if (dk < 44) return "coarse";
    if (q.x > 44 && q.x < 106 && q.y > 500 && q.y < 548) return "lamp";
    const ix = 296 + state.iris * 48;
    if ((Math.hypot(q.x - ix, q.y - (sY + 37)) < 22) || (q.x > 284 && q.x < 356 && q.y > sY + 22 && q.y < sY + 52)) return "iris";
    if (Math.hypot(q.x - 370, q.y - (sY + 58)) < 30) return "stageknob";
    if (q.x > 196 && q.x < 346 && q.y > 140 && q.y < 166 + OBJ_LEN[state.obj] - 8) return "turret";
    if (q.x > 120 && q.x < 420 && q.y > sY - 70 && q.y < sY + 26) return "stage";
    return null;
  }
  function inEye(p) { return Math.hypot(p.x - L.eye.cx, p.y - L.eye.cy) < L.eye.R; }
  function slotAt(p) {
    const b = L.box;
    if (p.x < b.x || p.x > b.x + b.w || p.y < b.y + 34 || p.y > b.y + b.h) return -1;
    const i = Math.floor((p.y - b.y - 36) / b.slotH);
    return i >= 0 && i < SLIDES.length ? i : -1;
  }

  /* ---------- drawing helpers ---------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
  }
  function grad(c, x0, y0, x1, y1, stops) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (s, i) { g.addColorStop(i / (stops.length - 1), s); });
    return g;
  }
  function tag(text, x, y, align) {
    ctx.font = "800 15px 'Nunito Sans', sans-serif";
    const w = ctx.measureText(text).width + 12;
    const x0 = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    ctx.fillStyle = "rgba(255,255,255,.86)";
    rr(ctx, x0, y - 10, w, 20, 7); ctx.fill();
    ctx.fillStyle = "#24323c"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(text, x0 + 6, y + 1);
  }

  /* ---------- the eyepiece view (real photo with live blur) ---------- */
  function renderView() {
    const e = L.eye, size = Math.max(4, Math.round(2 * e.R * k));
    if (vc.width !== size) { vc.width = size; vc.height = size; }
    vx.setTransform(1, 0, 0, 1, 0, 0);
    vx.filter = "none";
    const light = state.glow * (0.42 + 0.86 * state.iris);
    const contrast = 1.45 - 0.55 * state.iris;
    const s = state.slide, im = imgOf(s);
    if (!s || !im) {
      const g = Math.round(clamp(230 * light, 0, 255));
      vx.fillStyle = "rgb(" + g + "," + Math.round(g * 0.98) + "," + Math.round(g * 0.92) + ")";
      vx.fillRect(0, 0, size, size);
      return;
    }
    const D0 = fieldD(), sc = size / D0, blur = blurAmt();
    let blurPx = blur * k * (size / (2 * e.R * k));
    if (FILTER_OK) vx.filter = "blur(" + blurPx.toFixed(2) + "px) brightness(" + light.toFixed(3) + ") contrast(" + contrast.toFixed(3) + ")";
    vx.fillStyle = "#dde3e6"; vx.fillRect(0, 0, size, size);
    if (FILTER_OK || blurPx < 0.6) {
      vx.drawImage(im, state.u - D0 / 2, state.v - D0 / 2, D0, D0, 0, 0, size, size);
    } else { // older browsers: blur by drawing small and stretching
      const f = 1 / (1 + blurPx * 0.35), ts = Math.max(8, Math.round(size * f));
      tmp.width = ts; tmp.height = ts;
      tx.drawImage(im, state.u - D0 / 2, state.v - D0 / 2, D0, D0, 0, 0, ts, ts);
      vx.imageSmoothingEnabled = true;
      vx.drawImage(tmp, 0, 0, size, size);
    }
    vx.setTransform(sc, 0, 0, sc, -(state.u - D0 / 2) * sc, -(state.v - D0 / 2) * sc);
    if (s.pond) swimmers.forEach(function (w) { if (Math.hypot(w.x - state.u, w.y - state.v) < D0 * 0.75) drawSwimmer(vx, w); });
    const cr = state.cracks[s.id];
    if (cr) {
      vx.strokeStyle = "rgba(255,255,255,.85)"; vx.lineWidth = 2.2 / sc;
      cr.forEach(function (pts) { vx.beginPath(); pts.forEach(function (p, i) { if (i) vx.lineTo(p[0], p[1]); else vx.moveTo(p[0], p[1]); }); vx.stroke(); });
      vx.strokeStyle = "rgba(40,40,40,.5)"; vx.lineWidth = 1 / sc;
      cr.forEach(function (pts) { vx.beginPath(); pts.forEach(function (p, i) { if (i) vx.lineTo(p[0] + 1.5 / sc, p[1] + 1.5 / sc); else vx.moveTo(p[0] + 1.5 / sc, p[1] + 1.5 / sc); }); vx.stroke(); });
    }
    vx.setTransform(1, 0, 0, 1, 0, 0);
    vx.filter = "none";
    if (!FILTER_OK) {
      if (light < 1) { vx.fillStyle = "rgba(0,0,0," + clamp(1 - light, 0, 1) + ")"; vx.fillRect(0, 0, size, size); }
      else { vx.fillStyle = "rgba(255,255,255," + clamp((light - 1) * 0.9, 0, 0.6) + ")"; vx.fillRect(0, 0, size, size); }
    }
  }
  function drawSwimmer(c, s) {
    const t = s.ph;
    c.save();
    c.translate(s.x, s.y);
    if (s.type === "paramecium") {
      c.rotate(s.a);
      const L2 = s.len / 2, W2 = s.len * 0.2;
      c.strokeStyle = "rgba(70,100,60,.55)"; c.lineWidth = 1.2;
      for (let i = 0; i < 34; i++) { // beating cilia
        const a = i / 34 * Math.PI * 2, bx = Math.cos(a) * L2, by = Math.sin(a) * W2;
        const len = 4 + 2 * Math.sin(t * 14 + i * 0.8);
        c.beginPath(); c.moveTo(bx, by); c.lineTo(bx * (1 + len / L2 * 0.6), by * (1 + len / W2 * 0.5)); c.stroke();
      }
      c.beginPath();
      c.moveTo(-L2, 0);
      c.bezierCurveTo(-L2, -W2 * 1.3, L2 * 0.7, -W2 * 1.2, L2, -W2 * 0.1);
      c.bezierCurveTo(L2 * 1.02, W2 * 0.9, L2 * 0.1, W2 * 0.7, 0, W2 * 0.55);
      c.bezierCurveTo(-L2 * 0.3, W2 * 1.3, -L2, W2 * 1.1, -L2, 0);
      c.fillStyle = "rgba(150,190,120,.62)"; c.fill();
      c.strokeStyle = "rgba(55,85,45,.85)"; c.lineWidth = 1.6; c.stroke();
      c.strokeStyle = "rgba(55,85,45,.6)"; c.beginPath(); c.moveTo(L2 * 0.35, W2 * 0.2); c.quadraticCurveTo(0, W2 * 0.25, -L2 * 0.1, -W2 * 0.05); c.stroke();
      c.fillStyle = "rgba(90,110,80,.55)"; c.beginPath(); c.ellipse(-L2 * 0.05, -W2 * 0.25, L2 * 0.22, W2 * 0.35, 0.2, 0, 6.29); c.fill();
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      c.fillStyle = "rgba(230,250,255," + (0.4 + 0.5 * pulse) + ")";
      [[-L2 * 0.6, -W2 * 0.2], [L2 * 0.6, -W2 * 0.3]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 3 + 2 * pulse, 0, 6.29); c.fill(); });
      c.fillStyle = "rgba(60,120,40,.5)";
      for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-L2 * 0.7 + i * L2 * 0.17, Math.sin(i * 2.3) * W2 * 0.5, 2, 0, 6.29); c.fill(); }
    } else if (s.type === "amoeba") {
      const n = 9, pts = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2;
        const r = s.r * (0.72 + 0.34 * Math.sin(t * 0.8 + i * 1.9) + (Math.cos(a - s.a) > 0.6 ? 0.35 : 0));
        pts.push([Math.cos(a) * r, Math.sin(a) * r]);
      }
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const p = pts[i % n], q = pts[(i + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
        if (!i) c.moveTo(mx, my); else c.quadraticCurveTo(p[0], p[1], mx, my);
      }
      c.closePath();
      c.fillStyle = "rgba(205,210,200,.7)"; c.fill();
      c.strokeStyle = "rgba(95,100,90,.85)"; c.lineWidth = 1.8; c.stroke();
      c.fillStyle = "rgba(120,125,110,.55)";
      for (let i = 0; i < 22; i++) { const a = i * 2.4 + t * 0.3, r = (i % 7) / 7 * s.r * 0.6; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.6, 0, 6.29); c.fill(); }
      c.fillStyle = "rgba(150,150,140,.75)"; c.beginPath(); c.ellipse(-s.r * 0.15, s.r * 0.1, s.r * 0.2, s.r * 0.15, 0.4, 0, 6.29); c.fill();
      c.strokeStyle = "rgba(240,250,255,.8)"; c.beginPath(); c.arc(s.r * 0.25, -s.r * 0.2, 5 + 2 * Math.sin(t * 2), 0, 6.29); c.stroke();
    } else if (s.type === "rotifer") {
      c.rotate(s.a);
      const len = 88 * s.stretch;
      c.fillStyle = "rgba(190,215,225,.55)"; c.strokeStyle = "rgba(70,100,115,.8)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(-len * 0.55, 0); c.lineTo(-len * 0.2, -9); c.lineTo(-len * 0.2, 9); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(0, 0, len * 0.3, 15, 0, 0, 6.29); c.fill(); c.stroke();
      c.fillStyle = "rgba(200,80,50,.65)"; c.beginPath(); c.ellipse(-2, 0, len * 0.18, 8, 0, 0, 6.29); c.fill();
      c.fillStyle = "rgba(190,215,225,.55)";
      c.beginPath(); c.ellipse(len * 0.33, 0, 9, 16, 0, 0, 6.29); c.fill(); c.stroke();
      const spin = s.mode === "jump" ? t * 30 : t * 12;
      [-11, 11].forEach(function (oy) {
        c.save(); c.translate(len * 0.42, oy);
        c.strokeStyle = "rgba(60,90,105,.9)"; c.beginPath(); c.arc(0, 0, 8, 0, 6.29); c.stroke();
        for (let i = 0; i < 8; i++) { const a = spin + i * 0.785; c.beginPath(); c.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); }
        c.restore();
      });
      c.fillStyle = "rgba(200,40,40,.8)"; c.beginPath(); c.arc(len * 0.3, -4, 1.8, 0, 6.29); c.arc(len * 0.3, 4, 1.8, 0, 6.29); c.fill();
    } else if (s.type === "volvox") {
      c.fillStyle = "rgba(150,210,120,.32)"; c.strokeStyle = "rgba(60,130,40,.8)"; c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, s.r, 0, 6.29); c.fill(); c.stroke();
      for (let i = 0; i < 60; i++) {
        const th = (i * 2.399) % 6.283 + s.rot, ph = Math.acos(1 - 2 * ((i + 0.5) / 60));
        const x = Math.sin(ph) * Math.cos(th) * s.r, y = Math.cos(ph) * s.r, z = Math.sin(ph) * Math.sin(th);
        c.fillStyle = z > 0 ? "rgba(70,150,40,.9)" : "rgba(70,150,40,.35)";
        c.beginPath(); c.arc(x, y, z > 0 ? 2.2 : 1.6, 0, 6.29); c.fill();
      }
      c.fillStyle = "rgba(40,110,30,.75)";
      [[-0.35, 0.2, 0.26], [0.3, -0.15, 0.22], [0.1, 0.45, 0.2]].forEach(function (d) {
        c.beginPath(); c.arc(d[0] * s.r + Math.sin(t + d[1] * 9) * 2, d[1] * s.r, d[2] * s.r, 0, 6.29); c.fill();
      });
    }
    c.restore();
  }

  /* ---------- main draw ---------- */
  function draw() {
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    let sx = 0, sy = 0;
    if (state.shake > 0) { sx = (Math.random() - 0.5) * 14 * state.shake; sy = (Math.random() - 0.5) * 14 * state.shake; }
    ctx.setTransform(k, 0, 0, k, sx * k, sy * k);
    // room: wall and bench
    const benchY = portrait ? VH - 70 : VH - 60;
    ctx.fillStyle = grad(ctx, 0, 0, 0, benchY, ["#e6eef1", "#cfdde3"]); ctx.fillRect(-20, -20, VW + 40, benchY + 20);
    ctx.fillStyle = grad(ctx, 0, benchY, 0, VH, ["#a77b4f", "#7c5634"]); ctx.fillRect(-20, benchY, VW + 40, VH - benchY + 20);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(-20, benchY, VW + 40, 3);
    drawBox();
    drawScope();
    drawEyepiece();
    drawDrag();
    drawFx();
  }

  function drawBox() {
    const b = L.box;
    ctx.fillStyle = grad(ctx, b.x, b.y, b.x + b.w, b.y + b.h, ["#a8743f", "#7d4f27"]);
    rr(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.strokeStyle = "#4e3016"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#5b3a1d"; rr(ctx, b.x + 8, b.y + 32, b.w - 16, b.h - 40, 8); ctx.fill();
    ctx.fillStyle = "#fbe9cc"; ctx.font = "600 17px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("SLIDE BOX", b.x + b.w / 2, b.y + 17);
    const showGlow = state.started && state.lamp && !state.slide && !state.drag;
    if (showGlow) { ctx.strokeStyle = "rgba(255,210,63," + (0.5 + 0.5 * Math.sin(state.time * 5)) + ")"; ctx.lineWidth = 5; rr(ctx, b.x - 4, b.y - 4, b.w + 8, b.h + 8, 16); ctx.stroke(); }
    const fs = Math.min(15, b.slotH * 0.42);
    SLIDES.forEach(function (s, i) {
      const y = b.y + 36 + i * b.slotH;
      ctx.fillStyle = "rgba(0,0,0,.28)"; ctx.fillRect(b.x + 12, y + b.slotH - 3, b.w - 24, 2);
      if ((state.slide && state.slide.id === s.id) || (state.drag && state.drag.kind === "slide" && state.drag.slide === s && state.drag.moved)) return;
      drawSlideFlat(s, b.x + 14, y + 3, b.w - 28, b.slotH - 8, fs);
    });
  }
  function drawSlideFlat(s, x, y, w, h, fs) {
    ctx.fillStyle = "rgba(226,240,247,.92)"; rr(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 1.2; ctx.stroke();
    const lw = Math.min(34, w * 0.2);
    ctx.fillStyle = s.label; rr(ctx, x + 2, y + 2, lw, h - 4, 2); ctx.fill();
    const done = s.finds.some((f) => state.found[f.id]);
    const all = s.finds.every((f) => state.found[f.id]);
    ctx.fillStyle = "#fff"; ctx.font = "900 " + fs + "px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (done) ctx.fillText(all ? "★" : "✓", x + 2 + lw / 2, y + h / 2 + 1);
    ctx.fillStyle = "rgba(120,100,80,.45)"; ctx.beginPath(); ctx.ellipse(x + lw + (w - lw) * 0.82, y + h / 2, Math.min(9, h * 0.3), Math.min(6, h * 0.22), 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#1d2a33"; ctx.font = "800 " + fs + "px 'Nunito Sans', sans-serif"; ctx.textAlign = "left";
    ctx.fillText(s.name, x + lw + 8, y + h / 2 + 1, w - lw - 34);
  }

  function drawScope() {
    const S = L.scope, sY = stageY(), q = state.glow;
    ctx.save();
    ctx.translate(S.ox, S.oy); ctx.scale(S.s, S.s);
    // shadow
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(210, 552, 200, 10, 0, 0, 6.29); ctx.fill();
    // light beam from the lamp
    if (q > 0.02) {
      ctx.fillStyle = "rgba(255,236,150," + (0.28 * q) + ")";
      ctx.beginPath(); ctx.moveTo(246, 470); ctx.lineTo(290, 470); ctx.lineTo(284, sY + 50); ctx.lineTo(252, sY + 50); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,244,190," + (0.32 * q * (0.4 + state.iris)) + ")";
      ctx.beginPath(); ctx.moveTo(262, sY - 6); ctx.lineTo(278, sY - 6); ctx.lineTo(274, 166 + OBJ_LEN[state.obj]); ctx.lineTo(266, 166 + OBJ_LEN[state.obj]); ctx.closePath(); ctx.fill();
    }
    // arm
    ctx.beginPath();
    ctx.moveTo(62, 502); ctx.lineTo(68, 380); ctx.quadraticCurveTo(74, 250, 150, 130); ctx.lineTo(198, 100); ctx.lineTo(216, 138);
    ctx.quadraticCurveTo(142, 250, 140, 380); ctx.lineTo(142, 502); ctx.closePath();
    ctx.fillStyle = grad(ctx, 60, 0, 220, 0, ["#f4f7f9", "#d7dee4", "#b9c3cb"]); ctx.fill();
    ctx.strokeStyle = "#7d8a95"; ctx.lineWidth = 3; ctx.stroke();
    // stage support block
    ctx.fillStyle = "#aeb8c1"; rr(ctx, 126, sY - 8, 46, 46, 6); ctx.fill(); ctx.strokeStyle = "#7d8a95"; ctx.lineWidth = 2; ctx.stroke();
    // base
    ctx.fillStyle = grad(ctx, 0, 496, 0, 548, ["#46566390", "#3a4855", "#1d262e"]);
    rr(ctx, 26, 496, 368, 52, 20); ctx.fill();
    ctx.strokeStyle = "#151c22"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.12)"; rr(ctx, 40, 500, 340, 6, 3); ctx.fill();
    // lamp switch
    ctx.fillStyle = "#11171c"; rr(ctx, 50, 510, 50, 28, 7); ctx.fill();
    ctx.fillStyle = state.lamp ? "#46d36a" : "#5b6670";
    rr(ctx, state.lamp ? 74 : 54, 513, 22, 22, 5); ctx.fill();
    ctx.fillStyle = state.lamp ? "#0c3a18" : "#cfd6db"; ctx.font = "900 10px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(state.lamp ? "ON" : "OFF", state.lamp ? 85 : 65, 525);
    // lamp housing
    ctx.fillStyle = grad(ctx, 238, 0, 298, 0, ["#7c8892", "#c8d0d6", "#6f7b85"]); rr(ctx, 238, 468, 60, 32, 6); ctx.fill();
    ctx.fillStyle = q > 0.05 ? "rgba(255," + Math.round(220 + 30 * q) + ",120," + (0.5 + 0.5 * q) + ")" : "#3c464e";
    ctx.beginPath(); ctx.ellipse(268, 469, 26, 7, 0, 0, 6.29); ctx.fill();
    if (q > 0.05) { const g = ctx.createRadialGradient(268, 469, 0, 268, 469, 60); g.addColorStop(0, "rgba(255,240,160," + 0.5 * q + ")"); g.addColorStop(1, "rgba(255,240,160,0)"); ctx.fillStyle = g; ctx.fillRect(200, 410, 136, 120); }
    // condenser + iris lever (they ride with the stage)
    ctx.fillStyle = grad(ctx, 248, 0, 292, 0, ["#6e7a84", "#aab4bc", "#66727c"]); rr(ctx, 248, sY + 18, 44, 32, 5); ctx.fill();
    ctx.fillStyle = "#20282e"; rr(ctx, 290, sY + 33, 62, 9, 4); ctx.fill();
    const ix = 296 + state.iris * 48;
    ctx.strokeStyle = "#cfd6db"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(286, sY + 37); ctx.lineTo(ix, sY + 37); ctx.stroke();
    ctx.fillStyle = "#e2a72e"; ctx.beginPath(); ctx.arc(ix, sY + 37, 8, 0, 6.29); ctx.fill(); ctx.strokeStyle = "#6b4a08"; ctx.lineWidth = 2; ctx.stroke();
    // stage plate
    ctx.beginPath(); ctx.moveTo(150, sY - 16); ctx.lineTo(408, sY - 16); ctx.lineTo(392, sY + 8); ctx.lineTo(134, sY + 8); ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, sY - 16, 0, sY + 8, ["#3d4a55", "#26313a"]); ctx.fill();
    ctx.fillStyle = "#161d23"; ctx.fillRect(134, sY + 8, 258, 12);
    ctx.fillStyle = q > 0.05 ? "rgba(255,240,170," + (0.4 + 0.6 * q) + ")" : "#0d1216";
    ctx.beginPath(); ctx.ellipse(270, sY - 4, 17, 5, 0, 0, 6.29); ctx.fill();
    // mechanical stage knobs
    ctx.fillStyle = "#58636d"; ctx.fillRect(366, sY + 20, 8, 26);
    ctx.fillStyle = grad(ctx, 352, 0, 388, 0, ["#2b343c", "#56616b", "#2b343c"]); rr(ctx, 352, sY + 44, 36, 15, 4); ctx.fill();
    ctx.fillStyle = grad(ctx, 356, 0, 384, 0, ["#2b343c", "#66717b", "#2b343c"]); rr(ctx, 356, sY + 61, 28, 13, 4); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(356 + i * 6, sY + 46); ctx.lineTo(356 + i * 6, sY + 57); ctx.stroke(); }
    // the slide
    if (state.slide) {
      const s = state.slide, d = dims(s);
      const ox = (state.u / d[0] - 0.5) * 44, oy = (state.v / d[1] - 0.5) * 8 - (1 - state.drop) * 46;
      ctx.beginPath(); ctx.moveTo(210 + ox, sY - 13 + oy); ctx.lineTo(344 + ox, sY - 13 + oy); ctx.lineTo(338 + ox, sY + 3 + oy); ctx.lineTo(204 + ox, sY + 3 + oy); ctx.closePath();
      ctx.fillStyle = "rgba(225,242,250,.7)"; ctx.fill(); ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = s.label;
      ctx.beginPath(); ctx.moveTo(211 + ox, sY - 12 + oy); ctx.lineTo(238 + ox, sY - 12 + oy); ctx.lineTo(233 + ox, sY + 2 + oy); ctx.lineTo(206 + ox, sY + 2 + oy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(150,120,90,.5)"; ctx.beginPath(); ctx.ellipse(272 + ox, sY - 5 + oy, 15, 4, 0, 0, 6.29); ctx.fill();
      if (state.cracks[s.id]) { ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(262 + ox, sY - 12 + oy); ctx.lineTo(270 + ox, sY - 4 + oy); ctx.lineTo(266 + ox, sY + 2 + oy); ctx.moveTo(270 + ox, sY - 4 + oy); ctx.lineTo(286 + ox, sY - 8 + oy); ctx.stroke(); }
    }
    // stage clips
    const lift = (1 - state.clip) * 9;
    [224, 318].forEach(function (cx) {
      ctx.fillStyle = grad(ctx, cx - 5, 0, cx + 5, 0, ["#9aa5ae", "#e9eef1", "#9aa5ae"]);
      ctx.save(); ctx.translate(cx, sY - 15); ctx.rotate(-lift * 0.04);
      rr(ctx, -5, -2 - lift, 10, 16, 3); ctx.fill(); ctx.strokeStyle = "#6c7780"; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    });
    // head and eyepiece tube
    ctx.save(); ctx.translate(184, 96); ctx.rotate(-0.6);
    ctx.fillStyle = grad(ctx, -16, 0, 16, 0, ["#c6ced5", "#f2f5f7", "#aab4bc"]); rr(ctx, -16, -84, 32, 88, 6); ctx.fill();
    ctx.strokeStyle = "#7d8a95"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#262e35"; rr(ctx, -21, -104, 42, 24, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = grad(ctx, 0, 84, 0, 154, ["#f4f7f9", "#cfd7dd"]); rr(ctx, 150, 84, 214, 68, 18); ctx.fill();
    ctx.strokeStyle = "#7d8a95"; ctx.lineWidth = 3; ctx.stroke();
    // objectives on the turret
    const order = [0, 1, 2].map((i) => ({ i, a: (i - state.turret) * 0.72 })).filter((o) => Math.abs(o.a) < 1.6).sort((a, b) => Math.abs(b.a) - Math.abs(a.a));
    order.forEach(function (o) {
      const Lo = OBJ_LEN[o.i];
      ctx.save(); ctx.translate(270, 162); ctx.rotate(o.a);
      ctx.fillStyle = "#5a646d"; rr(ctx, -15, 0, 30, 18, 4); ctx.fill();
      ctx.fillStyle = grad(ctx, -12, 0, 12, 0, ["#9ea9b2", "#eef2f5", "#8f9aa3"]); rr(ctx, -12, 15, 24, Lo - 28, 5); ctx.fill();
      ctx.fillStyle = OBJ_COLOR[o.i]; ctx.fillRect(-12, 24, 24, 7);
      ctx.fillStyle = "#3d464e"; ctx.beginPath(); ctx.moveTo(-10, Lo - 14); ctx.lineTo(10, Lo - 14); ctx.lineTo(6, Lo); ctx.lineTo(-6, Lo); ctx.closePath(); ctx.fill();
      if (Math.abs(o.a) < 0.4) { ctx.fillStyle = "#24323c"; ctx.font = "900 11px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(OBJ[o.i], 0, 44); }
      ctx.restore();
    });
    ctx.fillStyle = grad(ctx, 216, 0, 324, 0, ["#9aa5ae", "#dfe5ea", "#8f9aa3"]);
    ctx.beginPath(); ctx.ellipse(270, 158, 54, 13, 0, 0, 6.29); ctx.fill(); ctx.strokeStyle = "#6c7780"; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = "rgba(60,70,80,.35)"; ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + state.turret * 2.09; const x = Math.cos(a) * 54; if (Math.sin(a) > 0) { ctx.beginPath(); ctx.moveTo(270 + x, 156); ctx.lineTo(270 + x * 0.98, 168); ctx.stroke(); } }
    // focus knobs
    ctx.fillStyle = grad(ctx, KNOB.x - 38, KNOB.y - 38, KNOB.x + 38, KNOB.y + 38, ["#58646e", "#232b31"]);
    ctx.beginPath(); ctx.arc(KNOB.x, KNOB.y, 38, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 20; i++) { const a = state.coarseAng + i / 20 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(KNOB.x + Math.cos(a) * 30, KNOB.y + Math.sin(a) * 30); ctx.lineTo(KNOB.x + Math.cos(a) * 37, KNOB.y + Math.sin(a) * 37); ctx.stroke(); }
    ctx.fillStyle = grad(ctx, KNOB.x - 18, KNOB.y - 18, KNOB.x + 18, KNOB.y + 18, ["#8c98a2", "#3d4851"]);
    ctx.beginPath(); ctx.arc(KNOB.x, KNOB.y, 18, 0, 6.29); ctx.fill(); ctx.strokeStyle = "#1b2228"; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) { const a = state.fineAng + i / 12 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(KNOB.x + Math.cos(a) * 12, KNOB.y + Math.sin(a) * 12); ctx.lineTo(KNOB.x + Math.cos(a) * 17, KNOB.y + Math.sin(a) * 17); ctx.stroke(); }
    ctx.fillStyle = "#d1d8dd"; ctx.beginPath(); ctx.arc(KNOB.x + Math.cos(state.fineAng) * 6, KNOB.y + Math.sin(state.fineAng) * 6, 2.5, 0, 6.29); ctx.fill();
    // what to do next: a pulsing ring
    if (state.started && !state.drag) {
      let hx = null, hy = 0, hr = 0;
      if (!state.lamp) { hx = 75; hy = 524; hr = 34; }
      else if (state.slide && blurAmt() > 3 && state.time > 1) { hx = KNOB.x; hy = KNOB.y; hr = 46; }
      if (hx != null) {
        ctx.strokeStyle = "rgba(255,210,63," + (0.45 + 0.45 * Math.sin(state.time * 5)) + ")"; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(hx, hy, hr + 3 * Math.sin(state.time * 5), 0, 6.29); ctx.stroke();
      }
    }
    // part labels
    tag("Eyepiece", 214, 22);
    tag("Objectives", 330, 196);
    tag("Stage", 412, sY - 30, "right");
    tag("Iris", 360, sY + 37);
    tag("Stage knobs", 392, sY + 92, "right");
    tag("Coarse + fine focus", KNOB.x, KNOB.y + 58, "center");
    tag("Lamp switch", 106, 540);
    ctx.restore();
  }

  function drawEyepiece() {
    const e = L.eye;
    ctx.fillStyle = grad(ctx, e.cx - e.R, e.cy - e.R, e.cx + e.R, e.cy + e.R, ["#3a434b", "#0d1115"]);
    ctx.beginPath(); ctx.arc(e.cx, e.cy, e.R + 20, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.cx, e.cy, e.R + 17, 0, 6.29); ctx.stroke();
    if (state.viewDirty) { renderView(); state.viewDirty = false; }
    ctx.save();
    ctx.beginPath(); ctx.arc(e.cx, e.cy, e.R, 0, 6.29); ctx.clip();
    ctx.fillStyle = "#000"; ctx.fillRect(e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R);
    ctx.drawImage(vc, e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R);
    const tb = clamp(Math.abs(state.turret - state.obj) * 3, 0, 1);
    if (tb > 0.01) { ctx.fillStyle = "rgba(0,0,0," + tb + ")"; ctx.fillRect(e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R); }
    const lt = lightState();
    if (lt === "bright" && state.slide) { ctx.fillStyle = "rgba(255,255,250," + clamp((state.iris - 0.84) * 3, 0, 0.45) + ")"; ctx.fillRect(e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R); }
    const vg = ctx.createRadialGradient(e.cx, e.cy, e.R * 0.62, e.cx, e.cy, e.R);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(0.8, "rgba(0,0,0,.35)"); vg.addColorStop(1, "rgba(0,0,0,.92)");
    ctx.fillStyle = vg; ctx.fillRect(e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R);
    // eyepiece pointer
    ctx.fillStyle = "rgba(10,10,10,.9)";
    ctx.beginPath(); ctx.moveTo(e.cx - e.R - 4, e.cy + e.R * 0.3 - 5); ctx.lineTo(e.cx, e.cy - 1.2); ctx.lineTo(e.cx, e.cy + 1.2); ctx.lineTo(e.cx - e.R - 4, e.cy + e.R * 0.3 + 5); ctx.closePath(); ctx.fill();
    // capture ring
    if (state.near) {
      const ok = !state.near.why || state.hold > 0;
      ctx.setLineDash(ok ? [] : [6, 6]);
      ctx.strokeStyle = ok ? "rgba(255,210,63,.95)" : "rgba(255,210,63,.6)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.cx, e.cy, e.R * 0.13, 0, 6.29); ctx.stroke();
      ctx.setLineDash([]);
      if (state.hold > 0) { ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(e.cx, e.cy, e.R * 0.13 + 7, -Math.PI / 2, -Math.PI / 2 + state.hold * Math.PI * 2); ctx.stroke(); }
    }
    if (state.flash > 0) { ctx.fillStyle = "rgba(255,255,255," + state.flash + ")"; ctx.fillRect(e.cx - e.R, e.cy - e.R, 2 * e.R, 2 * e.R); }
    ctx.restore();
    // status text in the eyepiece
    let msg = "";
    if (!state.lamp) msg = state.slide ? "Lamp is off" : "Switch on the lamp";
    else if (!state.slide) msg = "Drag a slide onto the stage";
    if (msg) {
      ctx.font = "800 " + Math.round(e.R * 0.085) + "px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = state.lamp ? "rgba(40,50,60,.75)" : "rgba(230,236,240,.7)";
      ctx.fillText(msg, e.cx, e.cy + e.R * 0.45);
    }
    // magnification badge on the eyepiece ring
    ctx.fillStyle = OBJ_COLOR[state.obj]; rr(ctx, e.cx + e.R * 0.5, e.cy + e.R * 0.78, 92, 30, 15); ctx.fill();
    ctx.fillStyle = state.obj === 1 ? "#2b2205" : "#fff"; ctx.font = "900 16px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(MAG[state.obj] + "× total", e.cx + e.R * 0.5 + 46, e.cy + e.R * 0.78 + 15);
  }

  function drawDrag() {
    const d = state.drag;
    if (!d || d.kind !== "slide" || !d.moved) return;
    const w = portrait ? 180 : 160, h = portrait ? 40 : 34;
    ctx.save(); ctx.globalAlpha = 0.95; ctx.translate(d.p.x - w / 2, d.p.y - h / 2); ctx.rotate(-0.05);
    ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    drawSlideFlat(d.slide, 0, 0, w, h, 15);
    ctx.restore();
    if (hitPart(d.p) === "stage" || hitPart(d.p) === "turret") {
      const S = L.scope, sY = stageY();
      ctx.strokeStyle = "rgba(255,210,63,.9)"; ctx.lineWidth = 4; ctx.setLineDash([8, 6]);
      rr(ctx, S.ox + 196 * S.s, S.oy + (sY - 26) * S.s, 156 * S.s, 36 * S.s, 8); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  function drawFx() {
    const e = L.eye;
    state.sparks.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / 0.9);
      ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(e.cx + p.x, e.cy + p.y, 4, 0, 6.29); ctx.fill();
    });
    ctx.globalAlpha = 1;
    state.confetti.forEach(function (c) {
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    });
  }

  /* ---------- update ---------- */
  function update(dt) {
    state.time += dt;
    // lamp warm-up
    const tg = state.lamp ? 1 : 0;
    if (Math.abs(state.glow - tg) > 0.001) { state.glow += (tg - state.glow) * Math.min(1, dt * 6); if (Math.abs(state.glow - tg) < 0.01) state.glow = tg; state.viewDirty = true; }
    // turret turning
    if (turning()) {
      state.turret += (state.obj - state.turret) * Math.min(1, dt * 9);
      if (!turning()) { state.turret = state.obj; sfx.click(); state.shake = reduced ? 0 : Math.max(state.shake, 0.12); state.viewDirty = true; }
    }
    if (state.clip < 1) { state.clip = Math.min(1, state.clip + dt * 4); }
    if (state.drop < 1) { state.drop = Math.min(1, state.drop + dt * 5); }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.5);
    // keys
    const K = state.keys;
    const D0 = fieldD();
    let mx = 0, my = 0;
    if (K.ArrowLeft) mx -= 1; if (K.ArrowRight) mx += 1; if (K.ArrowUp) my -= 1; if (K.ArrowDown) my += 1;
    if ((mx || my) && state.slide) { moveSlide(mx * D0 * 0.55 * dt, my * D0 * 0.55 * dt); invertTip(); }
    if (K.w || K.W) turnKnob("coarse", 2.4 * dt);
    if (K.s || K.S) turnKnob("coarse", -2.4 * dt);
    if (K.e || K.E) turnKnob("fine", 2.2 * dt);
    if (K.d || K.D) turnKnob("fine", -2.2 * dt);
    if (K["["]) setIris(state.iris - dt * 0.6);
    if (K["]"]) setIris(state.iris + dt * 0.6);
    // pond life
    if (state.slide && state.slide.pond) { updateSwimmers(dt); if (state.lamp) state.viewDirty = true; }
    // objectives used with a lit slide
    if (state.slide && state.lamp && !turning() && !state.usedObj.has(state.obj)) {
      state.usedObj.add(state.obj); save(); renderGoals(true);
    }
    // perfect focus at 400×
    if (!state.perfect && state.slide && state.lamp && state.obj === 2 && !turning() && blurAmt() < 0.5) {
      state.perfect = true; save(); renderGoals(true);
      say("Perfectly sharp at 400×! That takes a steady hand on the fine focus knob.", 4200);
    } else if (state.slide && state.lamp && !turning() && blurAmt() < 1 && state.obj === 0) {
      once("sharp", "Sharp! Now explore. Move the slide with the stage knobs, the arrow keys, or by dragging the view.", 4800);
    }
    evaluate(dt);
    state.sparks.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; });
    state.sparks = state.sparks.filter((p) => p.t < 0.9);
    state.confetti.forEach(function (c) { c.y += c.vy * dt; c.x += c.vx * dt; c.r += dt * 4; });
    state.confetti = state.confetti.filter((c) => c.y < VH + 30);
    updateHud();
  }
  function invertTip() {
    if (state.invertSaid) return;
    state.invertSaid = true;
    say("Notice something odd? A microscope flips the image upside down and backward, so the view moves the opposite way from the slide.", 5600);
  }
  let tickAcc = 0;
  function turnKnob(which, dAng) {
    if (which === "coarse") { state.coarseAng += dAng; focusBy(dAng * 0.08, false); }
    else { state.fineAng += dAng; focusBy(dAng * 0.0065, true); }
    tickAcc += Math.abs(dAng);
    if (tickAcc > 0.28) { tickAcc = 0; sfx.tick(); }
  }
  function setIris(v) {
    const n = clamp(v, 0, 1);
    if (n === state.iris) return;
    state.iris = n; state.viewDirty = true;
    if (state.slide && state.lamp) once("iris", "The iris works like the pupil of your eye. Closing it dims the light but makes edges stand out more.", 5200);
  }
  let hudKey = "";
  function updateHud() {
    const b = blurAmt(), lt = lightState();
    const sharp = state.slide ? clamp(1 - b / 10, 0, 1) : 0;
    const key = state.obj + "|" + Math.round(sharp * 40) + "|" + lt + "|" + Boolean(state.slide);
    if (key === hudKey) return;
    hudKey = key;
    hudMag.textContent = OBJ[state.obj] + " objective · " + MAG[state.obj] + "×";
    hudMag.style.background = OBJ_COLOR[state.obj];
    hudMag.style.color = state.obj === 1 ? "#2b2205" : "#fff";
    focusFill.style.transform = "scaleX(" + sharp.toFixed(3) + ")";
    focusFill.style.background = sharp > 0.88 ? "#5be37d" : sharp > 0.5 ? "#ffd23f" : "#ff7a6b";
    focusLabel.textContent = !state.slide ? "Focus" : sharp > 0.88 ? "Sharp!" : sharp > 0.5 ? "Almost" : "Blurry";
    hudLight.textContent = { off: "💡 Lamp off", dim: "🌑 Too dim", bright: "☀️ Too bright", good: "💡 Light good" }[lt];
    hudLight.dataset.level = lt;
  }

  /* ---------- pointer input ---------- */
  function vpt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * VW / r.width, y: (e.clientY - r.top) * VH / r.height };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    const p = vpt(e);
    let d = null;
    const slot = slotAt(p);
    if (slot >= 0 && !(state.slide && state.slide.id === SLIDES[slot].id)) d = { kind: "slide", slide: SLIDES[slot] };
    else if (inEye(p)) d = { kind: "view" };
    else {
      const part = hitPart(p);
      if (part === "lamp") { setLamp(!state.lamp); return; }
      if (part === "coarse" || part === "fine") {
        const S = L.scope, cx = S.ox + KNOB.x * S.s, cy = S.oy + KNOB.y * S.s;
        d = { kind: part, cx, cy, a: Math.atan2(p.y - cy, p.x - cx) };
      } else if (part === "iris") d = { kind: "iris" };
      else if (part === "stageknob") d = { kind: "stageknob" };
      else if (part === "turret") d = { kind: "turret" };
      else if (part === "stage" && state.slide) d = { kind: "stageknob" };
    }
    if (!d) return;
    d.start = p; d.p = p; d.last = p; d.moved = false; d.id = e.pointerId;
    state.drag = d;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", function (e) {
    const d = state.drag;
    const p = vpt(e);
    if (!d) { canvas.style.cursor = state.started ? cursorFor(p) : "default"; return; }
    if (e.pointerId !== d.id) return;
    const dx = p.x - d.last.x, dy = p.y - d.last.y;
    if (Math.hypot(p.x - d.start.x, p.y - d.start.y) > 6) d.moved = true;
    d.p = p;
    if (d.kind === "view" && state.slide) {
      const f = fieldD() / (2 * L.eye.R);
      moveSlide(-dx * f, -dy * f);
    } else if (d.kind === "stageknob" && state.slide) {
      const f = fieldD() / (2 * L.eye.R) * 1.4;
      moveSlide(dx * f, dy * f); invertTip();
    } else if (d.kind === "coarse" || d.kind === "fine") {
      const a = Math.atan2(p.y - d.cy, p.x - d.cx);
      let da = a - d.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
      d.a = a;
      turnKnob(d.kind, da);
    } else if (d.kind === "iris") {
      const q = toLocal(p);
      setIris((q.x - 296) / 48);
    }
    d.last = p;
    if (!state.running) draw();
  });
  function endDrag(e) {
    const d = state.drag;
    if (!d || (e && e.pointerId !== d.id)) return;
    state.drag = null;
    if (d.kind === "slide") {
      const part = hitPart(d.p);
      if (!d.moved || part === "stage" || part === "turret" || inEye(d.p)) placeSlide(d.slide);
    } else if (d.kind === "turret") {
      const dx = d.p.x - d.start.x;
      if (Math.abs(dx) > 20) setObj(state.obj + (dx < 0 ? 1 : -1));
      else setObj((state.obj + 1) % 3);
    }
    if (!state.running) draw();
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  function cursorFor(p) {
    if (slotAt(p) >= 0) return "grab";
    if (inEye(p)) return state.slide ? "move" : "default";
    const part = hitPart(p);
    if (part === "coarse" || part === "fine") return "grab";
    if (part === "iris") return "ew-resize";
    if (part === "stageknob") return "move";
    if (part === "lamp" || part === "turret") return "pointer";
    return "default";
  }
  canvas.addEventListener("wheel", function (e) {
    if (!state.started) return;
    const p = vpt(e);
    const part = hitPart(p);
    let which = null;
    if (part === "coarse") which = "coarse";
    else if (part === "fine" || inEye(p)) which = e.shiftKey ? "coarse" : "fine";
    if (!which) return;
    e.preventDefault();
    const step = clamp(-e.deltaY, -120, 120) / 120;
    turnKnob(which, step * (which === "fine" ? 0.35 : 0.25));
    if (!state.running) draw();
  }, { passive: false });

  /* ---------- keyboard ---------- */
  const HOLD = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "w", "W", "s", "S", "e", "E", "d", "D", "[", "]"];
  canvas.addEventListener("keydown", function (e) {
    if (!state.started) return;
    if (HOLD.indexOf(e.key) >= 0) {
      if (!state.keys[e.key] && !e.repeat) { // a quick tap still nudges the control
        const kk = e.key.toLowerCase();
        if (kk === "w" || kk === "s") turnKnob("coarse", kk === "w" ? 0.12 : -0.12);
        else if (kk === "e" || kk === "d") turnKnob("fine", kk === "e" ? 0.12 : -0.12);
      }
      state.keys[e.key] = true; e.preventDefault(); return;
    }
    if (e.key === "1" || e.key === "2" || e.key === "3") { setObj(Number(e.key) - 1); e.preventDefault(); }
    else if (e.key === "t" || e.key === "T") { setObj((state.obj + 1) % 3); e.preventDefault(); }
    else if (e.key === "l" || e.key === "L") { setLamp(!state.lamp); e.preventDefault(); }
    else if (e.key === "n" || e.key === "N") { nextSlide(); e.preventDefault(); }
  });
  canvas.addEventListener("keyup", function (e) { delete state.keys[e.key]; delete state.keys[e.key.toLowerCase()]; delete state.keys[e.key.toUpperCase()]; });
  canvas.addEventListener("blur", function () { state.keys = {}; });

  /* ---------- buttons ---------- */
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    canvas.focus({ preventScroll: true });
    loop();
    say(Object.keys(state.found).length ? "Welcome back to the lab! Your notebook is right where you left it." : "Welcome to my microscope lab! First, flip the lamp switch on the base of the microscope.", 5200);
  });
  bLamp.addEventListener("click", function () { if (state.started) setLamp(!state.lamp); });
  bObj.addEventListener("click", function () { if (state.started) setObj((state.obj + 1) % 3); });
  bNext.addEventListener("click", function () { if (state.started) nextSlide(); });
  bSound.addEventListener("click", function () {
    state.sound = !state.sound;
    bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(state.sound));
    save();
    if (state.sound) sfx.click();
  });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(function () { /* not allowed */ });
  });
  resetBtn.addEventListener("click", function () {
    state.found = {}; state.usedObj = new Set(); state.setup = false; state.perfect = false; state.done = false;
    state.said = {}; state.invertSaid = false; state.cracks = {};
    save();
    renderLog(); renderGoals(false);
    showToast(el("div", "dive-toast-small", "Notebook cleared. Your saved slide notes in the Dig Kit stay put."), 2600);
  });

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
  makeSwimmers();
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  bLamp.setAttribute("aria-pressed", "false");
  renderLog();
  renderGoals(false);
  resize();
  updateHud();
  const nFound = Object.keys(state.found).length;
  if (nFound) startBtn.textContent = "Back to the lab (" + nFound + " / " + FINDS.length + " captured)";

  window.__microscope = {
    state, swimmers, slides: SLIDES, finds: FINDS, update, draw, setLamp, setObj, placeSlide, setIris, focusBy, turnKnob, fieldD, blurAmt, capture,
    start: function () { startBtn.click(); },
    perfectFocus: function () { state.focus = fEff(); state.viewDirty = true; },
    // move the view onto a find (first spot) at its power, sharp and bright
    goTo: function (id) {
      const f = FINDS.find((q) => q.id === id);
      if (!f) return null;
      if (!state.lamp) setLamp(true);
      placeSlide(f.slide);
      state.drop = 1; state.clip = 1;
      setObj(Math.max(state.obj, f.power)); state.turret = state.obj;
      state.focus = fEff(); setIris(0.55);
      const pts = findSpots(f);
      if (pts.length) { state.u = pts[0][0]; state.v = pts[0][1]; clampView(); }
      if (f.swimmer) swimmers.filter((s) => s.type === f.swimmer).forEach((s) => { s.x = state.u; s.y = state.v; s.sp = 0; s.mode = "hold"; s.t = 99; });
      state.viewDirty = true;
      return f;
    },
    writeAllNotes,
    // screen position (CSS px) of a point in the drawing's own coordinates; local=true for microscope parts
    toClient: function (x, y, local) {
      if (local) { x = L.scope.ox + x * L.scope.s; y = L.scope.oy + y * L.scope.s; }
      const r = canvas.getBoundingClientRect();
      return [r.left + x * r.width / VW, r.top + y * r.height / VH];
    },
    layout: function () { return { L, VW, VH, portrait }; }
  };
}());
