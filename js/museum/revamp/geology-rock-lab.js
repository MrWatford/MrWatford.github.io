/* Rock Detective Lab: the Geology & Earth Science wing activity.
   Students identify 12 mystery samples by running real geologist tests
   (hand lens, scratch tests, streak, vinegar, float, magnet, scale).
   Every result is an evidence chip; suspects get crossed off until the
   evidence leaves only one, and the sample reveals itself.
   Mode 2, the Rock Cycle Machine, turns rocks into other rocks.
   Data (rocks, results, facts, photos): js/museum/revamp/geology-data.js
   Drawings here are illustrations for the game only. Sample surfaces, the
   hand lens view, the collection, and the gallery use real photographs.
   Test hook: window.__geology */
(function () {
  "use strict";
  const D = window.ROCK_LAB;
  const host = document.getElementById("rock-lab");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";
  const R = D.rocks, TOOLS = D.tools, FAM = D.families;
  const TOOL = {}; TOOLS.forEach(function (t) { TOOL[t.id] = t; });

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);

  /* ---------- photos for textures, lens, and collection ---------- */
  const IMG = {};
  Object.keys(R).forEach(function (id) {
    const ph = PHOTOS[R[id].photo];
    if (!ph) return;
    const im = new Image();
    im.onload = function () { if (!state.running) draw(); };
    im.src = PHOTO_DIR + ph.file;
    IMG[id] = im;
  });

  /* ---------- rock outlines (seeded so each rock keeps its shape) ---------- */
  function hash(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return h || 1; }
  const SHAPE = {};
  Object.keys(R).forEach(function (id) {
    const r = R[id];
    if (r.crystal) {
      SHAPE[id] = [[-0.62, 0.78], [-0.72, -0.05], [-0.5, -0.5], [-0.32, -0.12], [-0.12, -1], [0.1, -0.7], [0.22, -0.05], [0.42, -0.62], [0.62, -0.3], [0.66, 0.78]];
      return;
    }
    let s = hash(id);
    const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    const n = 11 + Math.round(rnd() * 3), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.25;
      const rad = 0.82 + rnd() * 0.18 * (0.6 + r.jag) - (i % 2 ? r.jag * 0.1 : 0);
      pts.push([Math.cos(a) * rad, Math.sin(a) * rad * (r.flat ? 0.62 : 0.86)]);
    }
    SHAPE[id] = pts;
  });

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive geo");
  const left = el("div", "dive-main");
  const tabs = el("div", "geo-tabs");
  tabs.setAttribute("role", "group");
  tabs.setAttribute("aria-label", "Activity mode");
  const tabLab = el("button", "geo-tab", "🔬 Lab bench");
  const tabMachine = el("button", "geo-tab", "⚙️ Rock Cycle Machine");
  [tabLab, tabMachine].forEach(function (b) { b.type = "button"; tabs.append(b); });
  const stage = el("div", "dive-stage geo-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  const ctx = canvas.getContext("2d");
  const counter = el("div", "dive-hud-count geo-count");
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot geo-copilot");
  const copilotImg = el("img"); copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flash = el("div", "dive-flash");

  const start = el("div", "dive-start geo-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Rock Detective Lab"),
    el("h3", "", "Twelve mystery samples. Real geologist tests. You crack the case."),
    el("p", "", "Drag a tool onto the sample on the test mat (or tap the tool) and watch what happens. Each result becomes evidence and crosses off suspects. When only one suspect is left, the sample reveals itself and goes into your Rock Collection.")
  );
  const keys = el("ul", "dive-keys");
  [["Drag", "a tool onto the sample"], ["1 – 0", "Use a tool"], ["⬅ ➡", "Switch samples"], ["Tap", "a tray sample to test it"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Open the lab");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);
  stage.append(canvas, counter, toast, copilot, flash, start);

  const controls = el("div", "dive-controls");
  function ctrl(label, title) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bNext = ctrl("➡ Next sample", "Right arrow");
  const bRock = ctrl("🪨 Grab a new rock", "N");
  const bCool = ctrl("🎚 Cooling: slow", "V");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(tabs, stage, controls);

  const side = el("aside", "dive-side geo-side");
  side.setAttribute("aria-label", "Goals, case file, and rock collection");
  side.append(el("h3", "", "Lab goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const caseBox = el("section", "geo-case");
  const caseHead = el("h3", "");
  const caseChips = el("ul", "geo-chips");
  caseChips.setAttribute("aria-live", "polite");
  const suspectHead = el("p", "geo-sub", "");
  const suspectList = el("ul", "geo-suspects");
  caseBox.append(caseHead, el("p", "geo-sub", "Evidence"), caseChips, suspectHead, suspectList);
  const machineBox = el("section", "geo-case");
  const machineHead = el("h3", "");
  const machineCount = el("span", "dive-log-count", "");
  machineHead.append("Machine log ", machineCount);
  const machineGrid = el("div", "geo-drawer");
  machineBox.append(machineHead, el("p", "dive-side-note", "Every new rock you make lands here with a real photo."), machineGrid);
  const drawerHead = el("h3", "");
  const drawerCount = el("span", "dive-log-count", "");
  drawerHead.append("Rock Collection ", drawerCount);
  const drawer = el("div", "geo-drawer");
  const resetBtn = el("button", "dive-link", "Start a new case");
  resetBtn.type = "button";
  side.append(caseBox, machineBox, drawerHead, el("p", "dive-side-note", "Solved samples go in this drawer. Tap one to read about it."), drawer, resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().geologyActivity || {};
  function shuffled(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  const validOrder = Array.isArray(saved.order) && saved.order.length === D.samples.length && D.samples.every((s) => saved.order.indexOf(s) >= 0);
  const COOL = [
    { id: "slow", label: "slow (deep underground)", short: "Slow", out: "granite" },
    { id: "fast", label: "fast (lava at the surface)", short: "Fast", out: "basalt" },
    { id: "foam", label: "foamy (gas-filled lava)", short: "Foamy", out: "pumice" },
    { id: "glass", label: "instant (no time for crystals)", short: "Instant", out: "obsidian" }
  ];
  const state = {
    started: false, running: false, mode: "lab",
    order: validOrder ? saved.order.slice() : shuffled(D.samples),
    evidence: {}, solved: new Set(), tools: new Set(Array.isArray(saved.tools) ? saved.tools : []),
    made: new Set(Array.isArray(saved.made) ? saved.made : []), stations: new Set(Array.isArray(saved.stations) ? saved.stations : []),
    sound: Boolean(saved.sound), active: 0, anim: null, reveal: null, drag: null, hover: null,
    lensT: 0, marks: {}, cool: 0, item: { kind: "rock", id: "granite" }, mAnim: null,
    celebrated: false, finale: 0, time: 0, shake: 0, hintT: 0
  };
  if (saved.evidence && typeof saved.evidence === "object") {
    Object.keys(saved.evidence).forEach(function (id) {
      if (!R[id] || !Array.isArray(saved.evidence[id])) return;
      state.evidence[id] = {};
      saved.evidence[id].forEach(function (t) { if (TOOL[t]) state.evidence[id][t] = true; });
    });
  }
  (Array.isArray(saved.solved) ? saved.solved : []).forEach(function (id) { if (D.samples.indexOf(id) >= 0) state.solved.add(id); });
  state.made.forEach(function (id) { if (D.machineRocks.indexOf(id) < 0) state.made.delete(id); });
  if (saved.done) state.celebrated = true;
  const particles = [];
  let vw = 960, vh = 540, scale = 1, L = null;

  function save() {
    const ev = {};
    Object.keys(state.evidence).forEach(function (id) { ev[id] = Object.keys(state.evidence[id]); });
    Progress.save({ geologyActivity: { order: state.order, evidence: ev, solved: Array.from(state.solved), tools: Array.from(state.tools),
      made: Array.from(state.made), stations: Array.from(state.stations), sound: state.sound, done: state.celebrated } });
  }

  /* ---------- sound (tiny synth, off by default) ---------- */
  let audio = null;
  function ac() { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); return audio; }
  function tone(freq, dur, type, vol, slide, delay) {
    if (!state.sound) return;
    try {
      const a = ac(), o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (delay || 0);
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(vol || 0.1, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  function noise(dur, vol, freq, type) {
    if (!state.sound) return;
    try {
      const a = ac(), len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      f.type = type || "lowpass"; f.frequency.value = freq || 1200;
      g.gain.value = vol || 0.12;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    scratch: () => noise(0.5, 0.12, 2600, "bandpass"),
    skid: () => { tone(1900, 0.18, "square", 0.025, 2400); noise(0.15, 0.06, 5000, "highpass"); },
    fizz: () => noise(1.4, 0.09, 6000, "highpass"),
    drop: () => tone(900, 0.08, "sine", 0.08, 500),
    splash: () => noise(0.4, 0.16, 900),
    clack: () => { tone(220, 0.12, "square", 0.08, 110); noise(0.08, 0.2, 3000); },
    beep: () => tone(1320, 0.08, "square", 0.04),
    chip: () => { tone(660, 0.09, "triangle", 0.08); tone(880, 0.12, "triangle", 0.08, null, 0.08); },
    solve: () => { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, "triangle", 0.09, null, i * 0.11); }); },
    machine: () => { tone(110, 0.6, "sawtooth", 0.03, 70); noise(0.6, 0.06, 400); },
    whoosh: () => noise(0.35, 0.08, 1500)
  };

  /* ---------- co-pilot and toasts ---------- */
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
  function photoToast(id, small, line) {
    const r = R[id], ph = PHOTOS[r.photo];
    const t = el("div", "dive-toast-find");
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", small), el("strong", "", r.name + " · " + FAM[r.family].short), el("span", "", line || r.facts[0]));
    t.append(txt);
    showToast(t, 5200);
  }

  /* ---------- evidence logic ---------- */
  function activeId() { return state.order[state.active]; }
  function letter(i) { return String.fromCharCode(65 + i); }
  function evOf(id) { return state.evidence[id] || {}; }
  function clueCount(id) { return Object.keys(evOf(id)).length; }
  function suspects(id) {
    const ev = evOf(id), r = R[id];
    return D.samples.filter(function (c) {
      return Object.keys(ev).every(function (t) { return R[c].codes[t] === r.codes[t]; });
    });
  }
  function chipText(id, tool) {
    const r = R[id], code = r.codes[tool];
    if (r.text && r.text[tool]) return r.text[tool];
    if (tool === "scale") return "About " + r.mass + " g, an ordinary weight for a rock";
    const d = D.defaults[tool];
    return d && d[code] ? d[code] : code;
  }
  function chipHot(id, tool) {
    const c = R[id].codes[tool];
    return ["yes", "fizz", "floats", "sticks", "light", "heavy", "soapy", "red", "black", "white", "none"].indexOf(c) >= 0;
  }

  /* ---------- goals ---------- */
  function famSolved(f) { return D.samples.some((s) => state.solved.has(s) && R[s].family === f); }
  function famMade(f) { return Array.from(state.made).some((s) => R[s].family === f); }
  const GOALS = [
    { id: "tools", text: "Try all 10 lab tools", done: () => state.tools.size >= TOOLS.length },
    { id: "fams", text: "Identify an igneous, a sedimentary, and a metamorphic rock", done: () => famSolved("igneous") && famSolved("sedimentary") && famSolved("metamorphic") },
    { id: "float", text: "Find the rock that floats", done: () => Boolean(evOf("pumice").water) },
    { id: "magnet", text: "Find the mineral a magnet grabs", done: () => Boolean(evOf("magnetite").magnet) },
    { id: "all", text: "Identify all 12 mystery samples", done: () => D.samples.every((s) => state.solved.has(s)) },
    { id: "stations", text: "Rock Cycle Machine: use all 5 stations", done: () => state.stations.size >= 5 },
    { id: "mfams", text: "Machine: make an igneous, a sedimentary, and a metamorphic rock", done: () => famMade("igneous") && famMade("sedimentary") && famMade("metamorphic") },
    { id: "m8", text: "Machine: make 8 different rocks", done: () => state.made.size >= 8 },
    { id: "m11", text: "Bonus: make all 11 rocks in the machine", done: () => state.made.size >= D.machineRocks.length, bonus: true }
  ];
  const goalDone = {};
  function renderGoals(announce) {
    goalList.textContent = "";
    let delay = 0;
    GOALS.forEach(function (g) {
      const ok = g.done();
      const li = el("li", ok ? "is-done" : "");
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", g.text));
      goalList.append(li);
      if (ok && !goalDone[g.id] && announce) {
        const t = el("div", "dive-toast-goal");
        t.append(el("small", "", "🏅 Goal complete"), el("strong", "", g.text));
        delay += 3600;
        setTimeout(function () { showToast(t, 3200); }, delay + 1800);
      }
      goalDone[g.id] = ok;
    });
    if (announce && !state.celebrated && GOALS.every((g) => g.bonus || g.done())) celebrate();
  }

  /* ---------- side panel ---------- */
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
  function openCard(id) {
    const r = R[id], f = FAM[r.family], ph = PHOTOS[r.photo];
    card.textContent = "";
    card.style.setProperty("--zone", f.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (ph) {
      const fig = el("figure", "dive-card-photo");
      const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || r.name;
      fig.append(img);
      card.append(fig, credit(ph));
    }
    card.append(el("p", "dive-kicker", f.name), el("h3", "", r.name), el("p", "dive-card-sci", f.how));
    const ev = evOf(id), tl = Object.keys(ev);
    if (tl.length) {
      const chips = el("ul", "geo-chips geo-chips-card");
      TOOLS.forEach(function (t) {
        if (!ev[t.id]) return;
        const li = el("li", "geo-chip" + (chipHot(id, t.id) ? " is-hot" : ""));
        li.append(el("b", "", t.name + ": "), chipText(id, t.id));
        chips.append(li);
      });
      card.append(el("p", "geo-sub", "Your evidence"), chips);
    }
    const ul = el("ul", "dive-card-facts");
    r.facts.forEach(function (x) { ul.append(el("li", "", x)); });
    card.append(ul);
    const src = el("p", "dive-card-source");
    let first = true;
    (r.sources || []).forEach(function (sid) {
      const s = SOURCES[sid]; if (!s) return;
      src.append(first ? "Source: " : " · "); first = false;
      const a = el("a", "", s.title); a.href = s.url; a.target = "_blank"; a.rel = "noopener";
      src.append(a, " (" + s.publisher + ")");
    });
    card.append(src);
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  function drawerTile(id, got, unknownLabel) {
    const r = R[id], f = FAM[r.family];
    const b = el("button", "dive-page" + (got ? " is-found" : ""));
    b.type = "button";
    b.style.setProperty("--zone", f.color);
    const pic = el("span", "dive-page-pic");
    const ph = PHOTOS[r.photo];
    if (got && ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy"; pic.append(img); }
    else pic.textContent = "?";
    b.append(pic, el("span", "dive-page-name", got ? r.name : unknownLabel));
    if (got) {
      b.append(el("span", "geo-fam", f.short));
      b.setAttribute("aria-label", r.name + ", " + f.name + ": open its page");
      b.addEventListener("click", function () { openCard(id); });
    } else {
      b.disabled = true;
      b.setAttribute("aria-label", unknownLabel + ": not found yet");
    }
    return b;
  }
  function renderDrawer() {
    drawer.textContent = "";
    state.order.forEach(function (id, i) { drawer.append(drawerTile(id, state.solved.has(id), "Sample " + letter(i))); });
    drawerCount.textContent = state.solved.size + " / " + D.samples.length;
    machineGrid.textContent = "";
    D.machineRocks.forEach(function (id) { machineGrid.append(drawerTile(id, state.made.has(id), "???")); });
    machineCount.textContent = state.made.size + " / " + D.machineRocks.length;
    counter.textContent = state.mode === "lab" ? "🪨 " + state.solved.size + " / " + D.samples.length + " identified" : "⚙️ " + state.made.size + " / " + D.machineRocks.length + " rocks made";
  }
  function renderCase(newTool) {
    const id = activeId(), solved = state.solved.has(id);
    caseHead.textContent = "Case file: Sample " + letter(state.active) + (solved ? " · " + R[id].name : "");
    caseChips.textContent = "";
    const ev = evOf(id);
    TOOLS.forEach(function (t) {
      if (!ev[t.id]) return;
      const li = el("li", "geo-chip" + (chipHot(id, t.id) ? " is-hot" : "") + (t.id === newTool ? " is-new" : ""));
      li.append(el("b", "", t.name + ": "), chipText(id, t.id));
      caseChips.append(li);
    });
    if (!caseChips.children.length) caseChips.append(el("li", "geo-chip geo-chip-empty", "No evidence yet. Drag a tool onto the sample."));
    const sus = suspects(id);
    suspectHead.textContent = solved ? "Solved! Every other suspect was ruled out." : "Suspects left: " + sus.length + " of " + D.samples.length;
    suspectList.textContent = "";
    D.samples.slice().sort((a, b) => R[a].name.localeCompare(R[b].name)).forEach(function (s) {
      const out = sus.indexOf(s) < 0;
      const li = el("li", out ? "is-out" : "", R[s].name);
      li.style.setProperty("--fam", FAM[R[s].family].color);
      suspectList.append(li);
    });
  }
  function renderMode() {
    const lab = state.mode === "lab";
    tabLab.setAttribute("aria-pressed", String(lab));
    tabMachine.setAttribute("aria-pressed", String(!lab));
    caseBox.hidden = !lab; machineBox.hidden = lab;
    bNext.hidden = !lab; bRock.hidden = lab; bCool.hidden = lab;
    canvas.setAttribute("aria-label", lab
      ? "Rock lab bench. Number keys 1 to 0 use a tool on the sample: 1 hand lens, 2 fingernail, 3 copper coin, 4 glass plate, 5 steel nail, 6 streak plate, 7 vinegar, 8 water tank, 9 magnet, 0 scale. Left and right arrows switch samples."
      : "Rock Cycle Machine. M melt, C cool, W weather and erode, P pack and cement, H heat and pressure, V change the cooling speed, N grab a new rock.");
    bCool.textContent = "🎚 Cooling: " + COOL[state.cool].short;
    renderDrawer();
  }

  /* ---------- layout ---------- */
  function layout() {
    const lab = { tools: [], tray: [] };
    const portrait = vw < 700;
    if (!portrait) {
      const cw = 68, ch = 74, x0 = 14, y0 = 16;
      TOOLS.forEach(function (t, i) {
        lab.tools.push({ id: t.id, x: x0 + (i % 2) * (cw + 6), y: y0 + Math.floor(i / 2) * (ch + 6), w: cw, h: ch });
      });
      const tx = 170, tw = vw - tx - 12, sw = tw / 12;
      D.samples.forEach(function (s, i) { lab.tray.push({ x: tx + i * sw + 3, y: 452, w: sw - 6, h: 76 }); });
      lab.mat = { x: tx + tw / 2, y: 236, r: Math.min(108, (vw - tx) * 0.13 + 34) };
      lab.matBox = { x: tx + 20, y: 54, w: tw - 40, h: 380 };
    } else {
      const cw = (vw - 20) / 5;
      TOOLS.forEach(function (t, i) {
        lab.tools.push({ id: t.id, x: 10 + (i % 5) * cw + 2, y: 8 + Math.floor(i / 5) * 70, w: cw - 4, h: 66 });
      });
      const sw = (vw - 16) / 6;
      D.samples.forEach(function (s, i) { lab.tray.push({ x: 8 + (i % 6) * sw + 2, y: 404 + Math.floor(i / 6) * 66, w: sw - 4, h: 62 }); });
      lab.mat = { x: vw / 2, y: 272, r: Math.min(78, vw * 0.18) };
      lab.matBox = { x: 14, y: 152, w: vw - 28, h: 244 };
    }
    // machine
    const m = { stations: [] };
    const cx = vw / 2, cy = portrait ? 286 : 286;
    const rx = portrait ? vw * 0.33 : Math.min(350, vw * 0.32), ry = portrait ? 196 : 172;
    const bw = portrait ? 118 : 178, bh = portrait ? 108 : 138;
    const ids = ["melt", "cool", "weather", "cement", "heat"];
    const angles = portrait ? [-90, -25, 32, 148, 205] : [-90, -18, 42, 138, 198];
    ids.forEach(function (id, i) {
      const a = angles[i] * Math.PI / 180;
      let x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      x = clamp(x, bw / 2 + 8, vw - bw / 2 - 8); y = clamp(y, bh / 2 + 8, vh - bh / 2 - 8);
      m.stations.push({ id, x, y, w: bw, h: bh });
    });
    m.hub = { x: cx, y: cy, r: portrait ? 44 : 50 };
    L = { lab, m, portrait };
  }
  function hitRect(b, x, y) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; }
  function hitStation(s, x, y) { return Math.abs(x - s.x) <= s.w / 2 && Math.abs(y - s.y) <= s.h / 2; }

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
    layout();
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- particles ---------- */
  function puff(x, y, n, o) {
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = (o.angle != null ? o.angle : Math.random() * Math.PI * 2) + (Math.random() - 0.5) * (o.spread || 6.3);
      const sp = (o.speed || 60) * (0.4 + Math.random() * 0.8);
      particles.push({ x: x + (Math.random() - 0.5) * (o.jitter || 0), y: y + (Math.random() - 0.5) * (o.jitterY != null ? o.jitterY : o.jitter || 0),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g != null ? o.g : 120, life: 0, max: (o.life || 0.8) * (0.6 + Math.random() * 0.6),
        r: (o.r || 3) * (0.5 + Math.random()), color: o.color || "#fff", type: o.type || "dot" });
    }
  }
  function updateParticles(dt) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.type === "bubble") { p.vx += (Math.random() - 0.5) * 60 * dt; p.vy -= 40 * dt; }
      else p.vy += p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life > p.max) particles.splice(i, 1);
    }
  }
  function drawParticles() {
    particles.forEach(function (p) {
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = Math.max(0, a);
      if (p.type === "bubble") {
        ctx.strokeStyle = "rgba(25,70,100,.85)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, Math.PI * 2); ctx.fill();
      } else if (p.type === "spark") {
        ctx.strokeStyle = p.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      } else if (p.type === "confetti") {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 8 + p.r);
        ctx.fillStyle = p.color; ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- drawing helpers ---------- */
  const INK = "rgba(20,14,10,.85)";
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function rockPath(id, x, y, r, sy) {
    const pts = SHAPE[id];
    ctx.beginPath();
    pts.forEach(function (p, i) {
      const px = x + p[0] * r, py = y + p[1] * r * (sy || 1);
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.closePath();
  }
  // a sample drawn as its real photo clipped into a rock outline, with lighting
  function drawRock(id, x, y, r, o) {
    o = o || {};
    const rk = R[id], sy = o.sy || 1;
    ctx.save();
    if (!o.noShadow) {
      ctx.fillStyle = "rgba(0,0,0,.28)";
      ctx.beginPath(); ctx.ellipse(x + r * 0.08, y + r * 0.82 * sy, r * 0.85, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    }
    rockPath(id, x, y, r, sy);
    ctx.save();
    ctx.clip();
    ctx.fillStyle = rk.color; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    const im = IMG[id];
    if (im && im.complete && im.naturalWidth) {
      const c = rk.crop, sw = im.naturalWidth * c[2], sh = im.naturalHeight * c[3];
      const k = Math.max((r * 2) / sw, (r * 2 * sy) / sh);
      ctx.drawImage(im, im.naturalWidth * c[0], im.naturalHeight * c[1], sw, sh, x - sw * k / 2, y - sh * k / 2, sw * k, sh * k);
    }
    if (o.glow) { ctx.fillStyle = o.glow; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, "rgba(255,255,255,.28)"); g.addColorStop(0.55, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.45)");
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    (state.marks[id] || []).forEach(function (m) {
      if (o.noMarks) return;
      ctx.strokeStyle = m.c; ctx.lineWidth = Math.max(1.5, r * 0.035); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x + m.a[0] * r, y + m.a[1] * r); ctx.lineTo(x + m.a[2] * r, y + m.a[3] * r); ctx.stroke();
    });
    ctx.restore();
    rockPath(id, x, y, r, sy);
    ctx.strokeStyle = o.stroke || "rgba(0,0,0,.55)"; ctx.lineWidth = o.lw || 2; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
  function text(str, x, y, size, color, align, weight, font) {
    ctx.font = (weight || "800") + " " + size + "px " + (font || "'Nunito Sans', sans-serif");
    ctx.fillStyle = color; ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    ctx.fillText(str, x, y);
  }
  function wrapText(str, x, y, maxW, size, color, lh) {
    ctx.font = "800 " + size + "px 'Nunito Sans', sans-serif";
    const words = str.split(" "), lines = [];
    let line = "";
    words.forEach(function (w) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    lines.push(line);
    lines.forEach(function (l, i) { text(l, x, y + (i - (lines.length - 1) / 2) * (lh || size * 1.2), size, color); });
  }

  /* ---------- tool icons (illustrations) ---------- */
  function drawTool(id, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (rot) ctx.rotate(rot);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    if (id === "lens") {
      ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(8, 8); ctx.lineTo(20, 20); ctx.stroke();
      ctx.fillStyle = "rgba(190,230,255,.55)"; ctx.beginPath(); ctx.arc(-4, -4, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2b2b2b"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-4, -4, 8, 3.6, 4.6); ctx.stroke();
    } else if (id === "fingernail") {
      ctx.fillStyle = "#e9b48f"; rr(-8, -20, 16, 40, 8); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#fbe3dc"; rr(-5.5, -17, 11, 12, 5); ctx.fill(); ctx.strokeStyle = "rgba(120,60,40,.6)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.strokeStyle = "rgba(120,60,40,.5)"; ctx.beginPath(); ctx.moveTo(-5, 6); ctx.lineTo(5, 6); ctx.moveTo(-5, 10); ctx.lineTo(5, 10); ctx.stroke();
    } else if (id === "coin") {
      const g = ctx.createRadialGradient(-5, -5, 2, 0, 0, 16);
      g.addColorStop(0, "#f2a66b"); g.addColorStop(1, "#a4532a");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#6b3216"; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.strokeStyle = "rgba(107,50,22,.5)"; ctx.stroke();
      text("1¢", 0, 1, 11, "#5a2a12", "center", "900");
    } else if (id === "nail") {
      ctx.fillStyle = "#c9d0d6"; ctx.strokeStyle = "#4b5258"; ctx.lineWidth = 2;
      rr(-12, -20, 24, 6, 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, -14); ctx.lineTo(3, -14); ctx.lineTo(3, 12); ctx.lineTo(0, 21); ctx.lineTo(-3, 12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-1, -12); ctx.lineTo(-1, 10); ctx.stroke();
    } else if (id === "glass") {
      ctx.fillStyle = "rgba(180,225,240,.55)"; ctx.strokeStyle = "#5c9fb5"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-18, -10); ctx.lineTo(12, -16); ctx.lineTo(18, 10); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(4, -9); ctx.stroke();
    } else if (id === "streak") {
      ctx.fillStyle = "#fbfaf6"; ctx.strokeStyle = "#8c877c"; ctx.lineWidth = 2;
      rr(-17, -13, 34, 26, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#a3462f"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(9, -4); ctx.stroke();
    } else if (id === "vinegar") {
      ctx.fillStyle = "rgba(235,240,210,.8)"; ctx.strokeStyle = "#5a5a3a"; ctx.lineWidth = 2;
      rr(-11, -6, 22, 26, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#c33"; rr(-6, -16, 12, 11, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; rr(-8, 2, 16, 9, 2); ctx.fill();
      text("V", 0, 7, 8, "#5a5a3a", "center", "900");
    } else if (id === "water") {
      ctx.fillStyle = "rgba(220,240,250,.6)"; ctx.strokeStyle = "#4f7f99"; ctx.lineWidth = 2;
      rr(-17, -15, 34, 32, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "rgba(60,150,220,.7)"; ctx.beginPath(); ctx.moveTo(-15, -2);
      for (let i = 0; i <= 6; i++) ctx.lineTo(-15 + i * 5, -2 + Math.sin(i * 1.5 + state.time * 3) * 1.5);
      ctx.lineTo(15, 15); ctx.lineTo(-15, 15); ctx.closePath(); ctx.fill();
    } else if (id === "magnet") {
      ctx.lineWidth = 9; ctx.strokeStyle = "#d33b2f";
      ctx.beginPath(); ctx.arc(0, -2, 11, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-11, 12); ctx.moveTo(11, -2); ctx.lineTo(11, 12); ctx.stroke();
      ctx.strokeStyle = "#dfe3e6"; ctx.beginPath(); ctx.moveTo(-11, 12); ctx.lineTo(-11, 19); ctx.moveTo(11, 12); ctx.lineTo(11, 19); ctx.stroke();
    } else if (id === "scale") {
      ctx.fillStyle = "#e7e9eb"; ctx.strokeStyle = "#555"; ctx.lineWidth = 2;
      rr(-18, -4, 36, 20, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#9aa3a8"; rr(-15, -10, 30, 6, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1d2a1d"; rr(-10, 1, 20, 10, 2); ctx.fill();
      text("88", 0, 6.5, 8, "#7dff8a", "center", "900", "monospace");
    }
    ctx.restore();
  }

  /* ---------- lab bench ---------- */
  function drawBench() {
    // wall
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, "#3d2f45"); g.addColorStop(0.62, "#2c2333"); g.addColorStop(0.62, "#7a5232"); g.addColorStop(1, "#5b3b22");
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    // pegboard dots
    ctx.fillStyle = "rgba(255,255,255,.05)";
    for (let y = 18; y < vh * 0.6; y += 26) for (let x = 14 + (y % 52 ? 13 : 0); x < vw; x += 26) { ctx.beginPath(); ctx.arc(x, y, 2, 0, Math.PI * 2); ctx.fill(); }
    // wood grain on bench
    ctx.strokeStyle = "rgba(0,0,0,.12)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) {
      const y = vh * 0.64 + i * 22;
      ctx.beginPath(); ctx.moveTo(0, y);
      for (let x = 0; x <= vw; x += 60) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 4);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, vh * 0.62, vw, 3);
    // lamp light on the mat
    const m = L.lab.mat;
    const lg = ctx.createRadialGradient(m.x, m.y - 40, 10, m.x, m.y, m.r * 3.4);
    lg.addColorStop(0, "rgba(255,240,200,.32)"); lg.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = lg; ctx.fillRect(0, 0, vw, vh);
  }
  function drawMat() {
    const m = L.lab.mat;
    ctx.save();
    ctx.fillStyle = "#1f5a4a"; ctx.strokeStyle = "#0f2f27"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(m.x, m.y + m.r * 0.72, m.r * 1.75, m.r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(m.x, m.y + m.r * 0.72, m.r * 1.75 * i / 4, m.r * 0.42 * i / 4, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }
  function drawToolRack() {
    L.lab.tools.forEach(function (b) {
      const hot = state.hover && state.hover.tool === b.id, drag = state.drag && state.drag.tool === b.id;
      ctx.fillStyle = hot ? "rgba(255,236,170,.95)" : "rgba(250,244,232,.92)";
      rr(b.x, b.y, b.w, b.h, 12); ctx.fill();
      ctx.strokeStyle = hot ? "#f5c431" : "rgba(0,0,0,.35)"; ctx.lineWidth = hot ? 3 : 1.5; ctx.stroke();
      if (!drag) drawTool(b.id, b.x + b.w / 2, b.y + b.h * 0.42, L.portrait ? 0.95 : 1.05);
      text(TOOL[b.id].name, b.x + b.w / 2, b.y + b.h - 11, L.portrait ? 9.5 : 10.5, "#2b2118");
      ctx.fillStyle = "#3b2a4a"; rr(b.x + 4, b.y + 4, 16, 16, 5); ctx.fill();
      text(TOOL[b.id].key, b.x + 12, b.y + 12.5, 10, "#fff");
      if (state.tools.has(b.id)) { ctx.fillStyle = "#2e7d4a"; ctx.beginPath(); ctx.arc(b.x + b.w - 10, b.y + 11, 5, 0, Math.PI * 2); ctx.fill(); }
    });
  }
  function drawTray() {
    const t = L.lab.tray;
    const x0 = t[0].x - 6, x1 = t[t.length - 1].x + t[t.length - 1].w + 6, y0 = Math.min.apply(null, t.map((b) => b.y)) - 6, y1 = Math.max.apply(null, t.map((b) => b.y + b.h)) + 6;
    ctx.fillStyle = "rgba(40,25,14,.55)"; rr(x0, y0, x1 - x0, y1 - y0, 14); ctx.fill();
    state.order.forEach(function (id, i) {
      const b = t[i], act = i === state.active, solved = state.solved.has(id);
      ctx.fillStyle = act ? "rgba(255,226,140,.95)" : "rgba(235,224,205,.85)";
      rr(b.x, b.y, b.w, b.h, 10); ctx.fill();
      ctx.strokeStyle = act ? "#f5c431" : "rgba(0,0,0,.3)"; ctx.lineWidth = act ? 3 : 1; ctx.stroke();
      const r = Math.min(b.w, b.h) * 0.3;
      if (solved) {
        ctx.fillStyle = FAM[R[id].family].color; ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h * 0.42, r, 0, Math.PI * 2); ctx.fill();
        text("✓", b.x + b.w / 2, b.y + b.h * 0.43, r * 1.2, "#fff");
      } else if (!(state.drag && state.drag.sample === i) && !(act && state.mode === "lab")) {
        drawRock(id, b.x + b.w / 2, b.y + b.h * 0.42, r, { noShadow: true, lw: 1.2 });
      } else if (act) {
        ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h * 0.42, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      text(solved ? R[id].name : letter(i), b.x + b.w / 2, b.y + b.h - 10, solved ? Math.min(10, b.w / 6.5) : 12, "#2b2118");
    });
  }
  function drawLabHud() {
    const m = L.lab.mat, id = activeId();
    const y = L.portrait ? 166 : 44;
    const label = "Sample " + letter(state.active);
    const n = suspects(id).length, c = clueCount(id);
    ctx.fillStyle = "rgba(20,12,24,.62)"; rr(m.x - 150, y - 18, 300, 36, 18); ctx.fill();
    text(state.solved.has(id) ? label + ": " + R[id].name : label, m.x - 64, y, 17, "#fff", "center", "600", "Fredoka, sans-serif");
    text(state.solved.has(id) ? "Solved ✓" : "Clues " + c + " · Suspects " + n, m.x + 76, y + 1, 12.5, "#ffd76a");
  }

  /* lens view: magnifies the REAL photo of the sample */
  function drawLens(px, py, id, sx, sy, sr) {
    const im = IMG[id], rk = R[id];
    const LR = L.portrait ? 58 : 74;
    ctx.save();
    ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = 14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(px + LR * 0.72, py + LR * 0.72); ctx.lineTo(px + LR * 1.35, py + LR * 1.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(px, py, LR, 0, Math.PI * 2);
    ctx.save(); ctx.clip();
    ctx.fillStyle = rk.color; ctx.fillRect(px - LR, py - LR, LR * 2, LR * 2);
    if (im && im.complete && im.naturalWidth) {
      const c = rk.crop;
      const u = clamp((px - sx) / (sr * 2) + 0.5, 0, 1), v = clamp((py - sy) / (sr * 2) + 0.5, 0, 1);
      const cw = im.naturalWidth * c[2], chh = im.naturalHeight * c[3];
      const sw = Math.min(cw, chh) / 2.6;
      const cx = im.naturalWidth * c[0] + u * cw, cy = im.naturalHeight * c[1] + v * chh;
      const x0 = clamp(cx - sw / 2, 0, im.naturalWidth - sw), y0 = clamp(cy - sw / 2, 0, im.naturalHeight - sw);
      ctx.drawImage(im, x0, y0, sw, sw, px - LR, py - LR, LR * 2, LR * 2);
    }
    const g = ctx.createRadialGradient(px - LR * 0.4, py - LR * 0.4, 2, px, py, LR);
    g.addColorStop(0, "rgba(255,255,255,.25)"); g.addColorStop(0.6, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.35)");
    ctx.fillStyle = g; ctx.fillRect(px - LR, py - LR, LR * 2, LR * 2);
    ctx.restore();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "#b9b9b9"; ctx.lineWidth = 2; ctx.stroke();
    text("real photo, magnified", px, py + LR + 13, 10, "rgba(255,255,255,.85)");
    ctx.restore();
  }

  /* ---------- tests ---------- */
  const DUR = { lens: 2.4, fingernail: 1.6, coin: 1.6, nail: 1.6, glass: 1.9, streak: 1.7, vinegar: 2.3, water: 2.5, magnet: 2.3, scale: 1.9 };
  function busy() { return Boolean(state.anim || state.reveal || state.finale > 0); }
  function runTest(tool) {
    if (state.mode !== "lab" || busy() || !TOOL[tool]) return false;
    const id = activeId();
    state.anim = { tool, t: 0, dur: DUR[tool], id, res: R[id].codes[tool], did: {} };
    if (tool === "vinegar" || tool === "magnet" || tool === "water") sfx.whoosh();
    return true;
  }
  function addMark(id, a, c) { (state.marks[id] = state.marks[id] || []).push({ a, c }); }
  function giveEvidence(id, tool) {
    const first = !evOf(id)[tool];
    state.evidence[id] = state.evidence[id] || {};
    state.evidence[id][tool] = true;
    const newTool = !state.tools.has(tool);
    state.tools.add(tool);
    save();
    renderCase(tool);
    if (newTool || first) sfx.chip();
    const sus = suspects(id), r = R[id];
    const special = { pumice: "water", magnetite: "magnet", talc: "fingernail", quartz: "streak", hematite: "streak", limestone: "vinegar", marble: "vinegar", obsidian: "lens", granite: "lens" };
    if (state.solved.has(id)) { if (first && special[id] === tool) say(chipText(id, tool).replace(/([^.!?])$/, "$1.") + " Another clue for your case file!", 3600); else if (first) showToast(el("div", "dive-toast-small", "Extra evidence logged for " + r.name + "."), 2200); }
    else if (sus.length === 1 && clueCount(id) >= 2) { startReveal(id); }
    else if (sus.length === 1) say("Only one suspect fits that! A good detective double-checks, so run one more test to confirm.", 4600);
    else if (first && special[id] === tool) say(chipText(id, tool).replace(/([^.!?])$/, "$1.") + " That's a big clue!", 3600);
    else if (first) {
      const lines = ["Evidence logged. " + sus.length + " suspects still fit.", "Good test! That crossed off some suspects.", "Write it down! Now try a different tool.", sus.length + " suspects left. Keep testing!"];
      if (Math.random() < 0.6) say(lines[Math.floor(Math.random() * lines.length)], 2800);
    } else showToast(el("div", "dive-toast-small", "Same result as before: " + chipText(id, tool)), 2200);
    renderGoals(true);
  }
  function startReveal(id) {
    state.reveal = { id, t: 0 };
    sfx.solve();
    if (!reduced) {
      flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
      const m = L.lab.mat;
      puff(m.x, m.y, 60, { speed: 260, g: 160, life: 1.6, r: 5, type: "confetti", color: ["#f5c431", "#e85d4a", "#55c4e8", "#7bd36b", "#b88cf0"][Math.floor(Math.random() * 5)] });
      puff(m.x, m.y, 40, { speed: 220, g: 160, life: 1.6, r: 5, type: "confetti", color: "#f5c431" });
    }
  }
  function finishReveal() {
    const id = state.reveal.id;
    state.reveal = null;
    state.solved.add(id);
    save();
    photoToast(id, "Case solved! Added to your Rock Collection");
    say(R[id].say, 6000);
    renderDrawer(); renderCase();
    renderGoals(true);
    const next = nextUnsolved(1);
    if (next >= 0) setTimeout(function () { if (!busy() && state.mode === "lab") select(next); }, 900);
  }
  function nextUnsolved(dir) {
    const n = state.order.length;
    for (let k = 1; k <= n; k++) {
      const i = (state.active + dir * k + n * 2) % n;
      if (!state.solved.has(state.order[i])) return i;
    }
    return -1;
  }
  function select(i) {
    if (busy() || i < 0 || i >= state.order.length) return;
    state.active = i;
    state.lensT = 0;
    renderCase();
    if (!state.running) draw();
  }

  function finishAnim() {
    const a = state.anim;
    state.anim = null;
    giveEvidence(a.id, a.tool);
  }
  function updateAnim(dt) {
    const a = state.anim; if (!a) return;
    a.t += dt;
    const p = a.t / a.dur, m = L.lab.mat, r = m.r, rk = R[a.id];
    const once = (k, fn) => { if (!a.did[k]) { a.did[k] = true; fn(); } };
    if (a.tool === "fingernail" || a.tool === "coin" || a.tool === "nail") {
      if (p > 0.2 && p < 0.75) {
        const q = seg(p, 0.2, 0.75), x = lerp(m.x - r * 0.7, m.x + r * 0.55, q), y = lerp(m.y - r * 0.35, m.y + r * 0.15, q);
        once("snd", a.res === "no" ? sfx.skid : sfx.scratch);
        if (a.res === "no") { if (Math.random() < dt * 30) puff(x, y, 2, { speed: 120, g: 200, life: 0.3, r: 1.6, type: a.tool === "nail" ? "spark" : "dot", color: a.tool === "nail" ? "#ffe9a0" : "rgba(255,255,255,.7)" }); }
        else if (Math.random() < dt * 40) puff(x, y, 1, { speed: 50, g: 300, life: 0.7, r: a.res === "crumbly" ? 2.6 : 1.6, color: rk.powder });
      }
      if (p >= 0.75) once("mark", function () {
        if (a.res !== "no") addMark(a.id, [-0.7, -0.35 + (state.marks[a.id] || []).length * 0.12, 0.55, 0.15 + (state.marks[a.id] || []).length * 0.12], a.res === "crumbly" ? "rgba(255,240,220,.55)" : "rgba(255,255,255,.75)");
      });
    } else if (a.tool === "glass") {
      if (p > 0.3 && p < 0.8) once("snd", a.res === "yes" ? function () { sfx.scratch(); tone(2600, 0.4, "sine", 0.02, 3100); } : sfx.skid);
    } else if (a.tool === "streak") {
      if (p > 0.25 && p < 0.7) {
        once("snd", sfx.scratch);
        const q = seg(p, 0.25, 0.7);
        if (Math.random() < dt * 30) puff(lerp(m.x - r * 0.9, m.x + r * 0.7, q), m.y + r * 0.35, 1, { speed: 30, g: 200, life: 0.5, r: 1.5, color: a.res === "none" ? "#fff" : streakColor(a.id) });
      }
    } else if (a.tool === "vinegar") {
      [0.25, 0.36, 0.47].forEach(function (t0, k) { if (p > t0) once("d" + k, function () { sfx.drop(); puff(m.x - 10 + k * 10, m.y - r * 0.55, 5, { speed: 40, g: 200, life: 0.4, r: 1.5, color: "rgba(230,240,200,.9)" }); }); });
      if (a.res === "fizz" && p > 0.45 && p < 0.95) {
        once("fz", sfx.fizz);
        if (Math.random() < dt * 120) puff(m.x + (Math.random() - 0.5) * r * 1.2, m.y - r * 0.3 + (Math.random() - 0.5) * r * 0.6, 1, { speed: 12, life: 1.2, r: 2 + Math.random() * 3, type: "bubble" });
      }
    } else if (a.tool === "water") {
      if (p > 0.38) once("splash", function () { sfx.splash(); puff(m.x, m.y - r * 0.5, 26, { angle: -Math.PI / 2, spread: 2, speed: 200, g: 500, life: 0.7, r: 3, color: "rgba(160,215,255,.9)" }); });
      if (a.res === "sinks" && p > 0.45 && Math.random() < dt * 14) puff(m.x + (Math.random() - 0.5) * r * 0.4, (a.sy || m.y) - r * 0.2, 1, { speed: 8, life: 1, r: 2 + Math.random() * 2, type: "bubble" });
    } else if (a.tool === "magnet") {
      if (a.res === "sticks" && p > 0.4) once("clack", function () { sfx.clack(); state.shake = reduced ? 0 : 0.25; puff(m.x, m.y - r * 0.9, 14, { speed: 140, g: 120, life: 0.4, r: 1.6, type: "spark", color: "#bfe6ff" }); });
    } else if (a.tool === "scale") {
      if (p > 0.3 && p < 0.75 && Math.floor(a.t * 18) !== a.lastBeep) { a.lastBeep = Math.floor(a.t * 18); if (a.lastBeep % 3 === 0) sfx.beep(); }
    }
    if (a.t >= a.dur) finishAnim();
  }
  function streakColor(id) {
    const c = R[id].codes.streak;
    return c === "red" ? "#a7432c" : c === "black" ? "#161616" : c === "white" ? "#f2f2ee" : R[id].powder;
  }

  function drawAnim() {
    const a = state.anim, m = L.lab.mat, r = m.r, id = a.id, rk = R[id];
    const p = a.t / a.dur;
    if (a.tool === "lens") {
      drawRock(id, m.x, m.y, r);
      const q = ease(seg(p, 0.08, 0.92)), ang = q * Math.PI * 2;
      const px = m.x + Math.sin(ang) * r * 0.55, py = m.y + Math.sin(ang * 2) * r * 0.25;
      const appear = ease(seg(p, 0, 0.12)) * (1 - ease(seg(p, 0.9, 1)));
      ctx.globalAlpha = appear; drawLens(px, py, id, m.x, m.y, r); ctx.globalAlpha = 1;
    } else if (a.tool === "fingernail" || a.tool === "coin" || a.tool === "nail") {
      drawRock(id, m.x, m.y, r);
      const q = seg(p, 0.2, 0.75);
      const x0 = m.x - r * 0.7, y0 = m.y - r * 0.35 + (state.marks[id] || []).length * 0.12 * r, x1 = m.x + r * 0.55, y1 = m.y + r * 0.15 + (state.marks[id] || []).length * 0.12 * r;
      if (a.res !== "no" && q > 0 && p < 0.75) {
        ctx.save(); rockPath(id, m.x, m.y, r); ctx.clip();
        ctx.strokeStyle = a.res === "crumbly" ? "rgba(255,240,220,.55)" : "rgba(255,255,255,.75)"; ctx.lineWidth = Math.max(1.5, r * 0.035); ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); ctx.stroke(); ctx.restore();
      }
      const inP = ease(seg(p, 0, 0.2)), outP = ease(seg(p, 0.78, 1));
      let tx = lerp(x0, x1, q), ty = lerp(y0, y1, q);
      if (p < 0.2) { tx = lerp(m.x - r * 1.8, x0, inP); ty = lerp(m.y - r * 1.4, y0, inP); }
      if (p > 0.78) { tx = lerp(x1, m.x + r * 1.8, outP); ty = lerp(y1, m.y - r * 1.3, outP); }
      if (a.res === "no" && q > 0 && q < 1) { tx += (Math.random() - 0.5) * 3; ty += (Math.random() - 0.5) * 3; }
      const rot = a.tool === "fingernail" ? 2.6 : a.tool === "nail" ? 2.3 : 0;
      drawTool(a.tool, tx + (a.tool === "fingernail" ? 0 : 6), ty - (a.tool === "fingernail" ? 0 : 14), 1.8, rot);
    } else if (a.tool === "glass" || a.tool === "streak") {
      const inP = ease(seg(p, 0, 0.2)), outP = ease(seg(p, 0.85, 1));
      const py = m.y + r * 0.45, slide = (1 - inP) * -vw * 0.6 + outP * vw * 0.6;
      ctx.save(); ctx.translate(slide, 0);
      if (a.tool === "glass") {
        ctx.fillStyle = "rgba(190,230,245,.5)"; ctx.strokeStyle = "#7fb7c9"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(m.x - r * 1.6, py - r * 0.2); ctx.lineTo(m.x + r * 1.4, py - r * 0.42); ctx.lineTo(m.x + r * 1.7, py + r * 0.3); ctx.lineTo(m.x - r * 1.3, py + r * 0.52); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x - r * 1.2, py - r * 0.12); ctx.lineTo(m.x + r * 0.2, py - r * 0.28); ctx.stroke();
        const q = seg(p, 0.3, 0.8);
        if (a.res === "yes" && q > 0) {
          ctx.strokeStyle = "rgba(255,255,255,.95)"; ctx.lineWidth = 2.2;
          for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(m.x - r * 0.8, py + k * 5 - 4); ctx.lineTo(m.x - r * 0.8 + r * 1.5 * q, py + k * 5 - 4 - r * 0.15 * q); ctx.stroke(); }
        } else if (q > 0) {
          ctx.fillStyle = "rgba(255,255,255," + (0.5 * (1 - seg(p, 0.7, 0.85))) + ")";
          ctx.beginPath(); ctx.ellipse(m.x, py, r * 0.7 * q, 5, -0.1, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        ctx.fillStyle = "#fbfaf4"; ctx.strokeStyle = "#a59f92"; ctx.lineWidth = 3;
        rr(m.x - r * 1.5, py - r * 0.35, r * 3, r * 0.7, 6); ctx.fill(); ctx.stroke();
        const q = seg(p, 0.25, 0.7);
        if (q > 0) {
          if (a.res === "none") {
            ctx.strokeStyle = "rgba(120,120,120,.55)"; ctx.lineWidth = 1.2;
            for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(m.x - r * 0.9, py + k * 4 - 4); ctx.lineTo(m.x - r * 0.9 + r * 1.6 * q, py + k * 4 - 4); ctx.stroke(); }
          } else {
            ctx.strokeStyle = streakColor(id); ctx.lineWidth = r * 0.16; ctx.lineCap = "round"; ctx.globalAlpha = 0.85;
            ctx.beginPath(); ctx.moveTo(m.x - r * 0.9, py); ctx.lineTo(m.x - r * 0.9 + r * 1.6 * q, py); ctx.stroke(); ctx.globalAlpha = 1;
          }
        }
      }
      ctx.restore();
      // the sample rubs across the plate
      const q = seg(p, 0.2, 0.8);
      const sx = a.tool === "streak" ? lerp(m.x - r * 0.9, m.x + r * 0.7, seg(p, 0.25, 0.7)) : m.x + Math.sin(q * Math.PI * 4) * r * 0.5;
      const lift = ease(seg(p, 0.1, 0.25)) * (1 - ease(seg(p, 0.75, 0.9)));
      drawRock(id, lerp(m.x, sx, lift), lerp(m.y, py - r * 0.42, lift), r * lerp(1, 0.55, lift), { noShadow: lift > 0.3 });
    } else if (a.tool === "vinegar") {
      drawRock(id, m.x, m.y, r);
      if (a.res === "no" && p > 0.3) {
        ctx.fillStyle = "rgba(240,248,220,.75)";
        [[-8, -0.5], [4, -0.48], [14, -0.52]].forEach(function (d, k) { if (p > 0.25 + k * 0.11) { ctx.beginPath(); ctx.ellipse(m.x + d[0], m.y + r * d[1] + r * 0.1, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill(); } });
      }
      if (a.res === "fizz" && p > 0.45) {
        ctx.fillStyle = "rgba(255,255,255," + (0.35 * (1 - seg(p, 0.85, 1))) + ")";
        ctx.beginPath(); ctx.ellipse(m.x, m.y - r * 0.35, r * 0.5, r * 0.18, 0, 0, Math.PI * 2); ctx.fill();
      }
      const dIn = ease(seg(p, 0, 0.2)), dOut = ease(seg(p, 0.8, 1));
      const dy = lerp(-r * 2.2, -r * 1.1, dIn) - dOut * r * 1.4;
      ctx.save(); ctx.translate(m.x, m.y + dy); ctx.rotate(Math.PI);
      drawTool("vinegar", 0, 0, 2.1); ctx.restore();
      [0.25, 0.36, 0.47].forEach(function (t0, k) {
        const q = seg(p, t0 - 0.08, t0);
        if (q > 0 && q < 1) { ctx.fillStyle = "rgba(230,240,200,.95)"; ctx.beginPath(); ctx.ellipse(m.x - 8 + k * 10, lerp(m.y + dy + 40, m.y - r * 0.55, q), 3, 5, 0, 0, Math.PI * 2); ctx.fill(); }
      });
    } else if (a.tool === "water") {
      const tIn = ease(seg(p, 0, 0.15)), tOut = ease(seg(p, 0.88, 1));
      const tw = r * 3.1, th = r * 2.3, tx = m.x - tw / 2, ty = m.y - th * 0.45 + (1 - tIn) * vh + tOut * vh;
      const wl = ty + th * 0.3;
      // sample path
      let sy, sx = m.x, sr = r * 0.62;
      const drop = seg(p, 0.15, 0.38);
      if (p < 0.38) sy = lerp(m.y - r * 2, wl, drop * drop);
      else if (a.res === "floats") sy = wl + sr * 0.15 + Math.sin(a.t * 5) * 4 * (1 - seg(p, 0.4, 0.9) * 0.5);
      else sy = lerp(wl, ty + th - sr * 0.75, ease(seg(p, 0.38, 0.75)));
      if (p > 0.85) sy = lerp(sy, m.y, ease(seg(p, 0.86, 1)));
      a.sy = sy;
      ctx.save();
      // back of tank
      ctx.fillStyle = "rgba(200,230,245,.25)"; rr(tx, ty, tw, th, 8); ctx.fill();
      ctx.restore();
      drawRock(id, sx, sy, sr, { noShadow: true });
      ctx.fillStyle = "rgba(60,150,220,.45)";
      ctx.beginPath(); ctx.moveTo(tx + 4, wl);
      for (let x = 0; x <= tw - 8; x += 10) ctx.lineTo(tx + 4 + x, wl + Math.sin(x * 0.08 + a.t * 4) * 3);
      ctx.lineTo(tx + tw - 4, ty + th - 4); ctx.lineTo(tx + 4, ty + th - 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(220,245,255,.9)"; ctx.lineWidth = 4; rr(tx, ty, tw, th, 8); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx + 12, ty + 14); ctx.lineTo(tx + 12, ty + th - 20); ctx.stroke();
    } else if (a.tool === "magnet") {
      const mIn = ease(seg(p, 0, 0.35));
      let my = lerp(-40, m.y - r * 1.25, mIn), sy = m.y;
      if (a.res === "sticks") {
        if (p > 0.4) sy = m.y - r * 0.55;
        const lift = ease(seg(p, 0.5, 0.75)) * (1 - ease(seg(p, 0.85, 1)));
        my -= lift * r * 0.5; if (p > 0.4) sy -= lift * r * 0.5;
        if (p > 0.95) sy = lerp(sy, m.y, seg(p, 0.95, 1));
      } else {
        my += Math.sin(a.t * 18) * 2 * seg(p, 0.35, 0.7);
        my -= ease(seg(p, 0.7, 1)) * (r * 2.5);
      }
      const sw = a.res === "sticks" && p > 0.45 ? Math.sin(a.t * 6) * 0.08 : 0;
      ctx.save(); ctx.translate(m.x, sy); ctx.rotate(sw); drawRock(id, 0, 0, r, { noShadow: sy < m.y - 5 }); ctx.restore();
      if (sy < m.y - 5) { ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(m.x, m.y + r * 0.8, r * 0.6, r * 0.12, 0, 0, Math.PI * 2); ctx.fill(); }
      if (a.res !== "sticks" && p > 0.35 && p < 0.7) {
        ctx.strokeStyle = "rgba(190,230,255,.35)"; ctx.lineWidth = 1.5;
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(m.x, my + 30, 20 + k * 12 + (a.t * 40 % 12), 0.2, Math.PI - 0.2); ctx.stroke(); }
      }
      drawTool("magnet", m.x, my, 2.6, Math.PI);
    } else if (a.tool === "scale") {
      const sIn = ease(seg(p, 0, 0.15)), sOut = ease(seg(p, 0.88, 1));
      const by = m.y + r * 0.7 + (1 - sIn) * 200 + sOut * 200;
      ctx.fillStyle = "#e3e6e8"; ctx.strokeStyle = "#555"; ctx.lineWidth = 3;
      rr(m.x - r * 1.3, by - 4, r * 2.6, r * 0.62, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#9aa3a8"; rr(m.x - r * 1.1, by - 12, r * 2.2, 12, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#13210f"; rr(m.x - r * 0.5, by + 6, r, r * 0.34, 5); ctx.fill();
      const q = seg(p, 0.25, 0.72);
      const val = q >= 1 ? rk.mass : Math.round(rk.mass * ease(q) + (q > 0 && q < 1 ? Math.random() * 3 : 0));
      text(val + " g", m.x, by + 6 + r * 0.17, Math.round(r * 0.22), "#7dff8a", "center", "900", "monospace");
      const press = ease(seg(p, 0.15, 0.3)) * 3;
      drawRock(id, m.x, by - 12 - r * 0.65 + press, r * 0.82);
      if (rk.codes.scale === "soapy" && p > 0.6) text("feels soapy!", m.x + r * 1.2, m.y - r * 0.6, 15, "#fff7c2");
      if (rk.codes.scale === "light" && p > 0.6) text("so light!", m.x + r * 1.2, m.y - r * 0.6, 15, "#fff7c2");
      if (rk.codes.scale === "heavy" && p > 0.6) text("heavy!", m.x + r * 1.2, m.y - r * 0.6, 15, "#fff7c2");
    }
  }
  function drawReveal() {
    const v = state.reveal, m = L.lab.mat, r = m.r, rk = R[v.id], f = FAM[rk.family];
    const p = v.t / 2.8;
    ctx.fillStyle = "rgba(10,6,14," + (0.55 * ease(seg(p, 0, 0.15))) + ")"; ctx.fillRect(0, 0, vw, vh);
    if (!reduced) {
      ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(v.t * 0.6);
      for (let i = 0; i < 12; i++) {
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = "rgba(255,220,120," + (0.16 * ease(seg(p, 0.05, 0.3))) + ")";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 4, -r * 0.35); ctx.lineTo(r * 4, r * 0.35); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    const pop = 1 + 0.25 * Math.sin(seg(p, 0.05, 0.35) * Math.PI);
    drawRock(v.id, m.x, m.y, r * pop, { stroke: "#ffd76a", lw: 4 });
    const tq = ease(seg(p, 0.2, 0.4));
    ctx.globalAlpha = tq;
    const ty = m.y - r * 1.25 - 10;
    text("IDENTIFIED!", m.x, ty - 34, 15, "#ffd76a", "center", "900");
    text(rk.name, m.x, ty, L.portrait ? 30 : 38, "#fff", "center", "600", "Fredoka, sans-serif");
    ctx.fillStyle = f.color; rr(m.x - 80, m.y + r * 1.05, 160, 28, 14); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    text(f.name, m.x, m.y + r * 1.05 + 14.5, 14, "#fff");
    ctx.globalAlpha = 1;
  }

  /* ---------- Rock Cycle Machine ---------- */
  const STATION = {
    melt: { name: "Melt", sub: "Furnace", color: "#d9542b", key: "M" },
    cool: { name: "Cool", sub: "Cooling chamber", color: "#2f86c2", key: "C" },
    weather: { name: "Weather & Erode", sub: "Rain, wind, ice", color: "#4f9a5a", key: "W" },
    cement: { name: "Pack & Cement", sub: "Sediment press", color: "#b07b2c", key: "P" },
    heat: { name: "Heat & Pressure", sub: "Squeeze press", color: "#8a4fb8", key: "H" }
  };
  const SED = { sand: { name: "Sand", color: "#d9b77c", out: "sandstone" }, mud: { name: "Mud (silt and clay)", color: "#6d5b4f", out: "shale" }, lime: { name: "Lime mud and shell bits", color: "#e3dccb", out: "limestone" } };
  const WEATHER = { granite: "sand", gneiss: "sand", sandstone: "sand", quartzite: "sand", basalt: "mud", shale: "mud", slate: "mud", obsidian: "mud", pumice: "mud", limestone: "lime", marble: "lime" };
  const HEAT = { shale: "slate", limestone: "marble", sandstone: "quartzite", granite: "gneiss", slate: "gneiss" };
  function itemName(it) {
    if (it.kind === "magma") return "Magma (melted rock)";
    if (it.kind === "sed") return SED[it.id].name + " (sediment)";
    return R[it.id].name + " (" + FAM[R[it.id].family].short.toLowerCase() + ")";
  }
  function machineResult(st, it) {
    if (st === "melt") {
      if (it.kind === "magma") return { msg: "It's already melted! Send the magma to the Cool station." };
      return { out: { kind: "magma" }, say: "Into the furnace! Get any rock hot enough and it melts into magma." };
    }
    if (st === "cool") {
      if (it.kind !== "magma") return { msg: "Only melted rock can cool into igneous rock. Melt it in the furnace first!" };
      const c = COOL[state.cool], out = c.out;
      const lines = { granite: "Cooled slowly, deep underground. The crystals had room to grow big: granite!", basalt: "Lava cooled fast at the surface, so the crystals stayed tiny: basalt!",
        pumice: "Frothy, gas-filled lava cooled with the bubbles trapped inside: pumice!", obsidian: "Cooled so fast that no crystals formed at all: obsidian, natural glass!" };
      return { out: { kind: "rock", id: out }, say: lines[out] };
    }
    if (st === "weather") {
      if (it.kind === "magma") return { msg: "Too hot to weather! Let the magma cool into rock first." };
      if (it.kind === "sed") return { msg: "It's already sediment. Send it to the Pack & Cement press." };
      const s = WEATHER[it.id];
      return { out: { kind: "sed", id: s }, say: "Rain, wind, and ice break rock into bits called sediment, and water carries them away. This " + R[it.id].name.toLowerCase() + " became " + SED[s].name.toLowerCase() + "." };
    }
    if (st === "cement") {
      if (it.kind !== "sed") return { msg: it.kind === "magma" ? "Magma can't be packed. Cool it into rock first." : "The press packs loose sediment. Break the rock down at Weather & Erode first." };
      const out = SED[it.id].out;
      const lines = { sandstone: "Sand grains pressed and cemented together: sandstone!", shale: "Mud pressed into thin layers: shale!", limestone: "Lime mud and shell bits cemented together: limestone!" };
      return { out: { kind: "rock", id: out }, say: lines[out] };
    }
    if (st === "heat") {
      if (it.kind === "magma") return { msg: "It's already melted! Heat and pressure change SOLID rock without melting it." };
      if (it.kind === "sed") return { msg: "Pack the sediment into rock first, then squeeze it." };
      const out = HEAT[it.id];
      if (!out) {
        if (R[it.id].family === "metamorphic") return { msg: R[it.id].name + " has already been changed by heat and pressure. Any hotter and it would melt. Try the furnace!" };
        return { msg: "This press only has settings for granite, sandstone, shale, slate, and limestone. Try a different station!" };
      }
      const lines = { slate: "Heat and pressure lined up shale's tiny minerals: slate!", marble: "Heat and pressure grew limestone into sparkly crystals: marble!",
        quartzite: "Sand grains squeezed and grown together into tough quartzite!", gneiss: it.id === "slate" ? "Even more heat and pressure: slate changed all the way into gneiss!" : "The minerals squeezed into light and dark stripes: gneiss!" };
      return { out: { kind: "rock", id: out }, say: lines[out] };
    }
    return { msg: "" };
  }
  function runStation(st) {
    if (state.mode !== "machine" || busy() || state.mAnim || !STATION[st]) return false;
    const res = machineResult(st, state.item);
    if (!res.out) { say(res.msg, 4200); sfx.skid(); state.shake = reduced ? 0 : 0.15; return false; }
    state.mAnim = { st, t: 0, input: state.item, output: res.out, say: res.say };
    sfx.machine();
    return true;
  }
  const M_FLY = 0.45, M_WORK = 1.9, M_BACK = 0.45;
  function updateMachine(dt) {
    const a = state.mAnim; if (!a) return;
    a.t += dt;
    const s = L.m.stations.find((q) => q.id === a.st);
    const w = a.t - M_FLY;
    if (w > 0 && w < M_WORK && !reduced) {
      if (a.st === "melt" && Math.random() < dt * 30) puff(s.x + (Math.random() - 0.5) * s.w * 0.5, s.y + s.h * 0.3, 1, { angle: -Math.PI / 2, spread: 0.8, speed: 60, g: -40, life: 0.6, r: 3, color: Math.random() < 0.5 ? "#ffb02e" : "#ff6a2b" });
      if (a.st === "weather" && Math.random() < dt * 40) puff(s.x + (Math.random() - 0.5) * s.w * 0.7, s.y - s.h * 0.3, 1, { angle: Math.PI / 2, spread: 0.2, speed: 220, g: 300, life: 0.3, r: 1.5, color: "rgba(160,210,255,.9)" });
      if (a.st === "cool" && Math.random() < dt * 20) puff(s.x + (Math.random() - 0.5) * s.w * 0.5, s.y, 1, { speed: 20, g: -20, life: 0.8, r: 2, color: COOL[state.cool].id === "foam" ? "rgba(255,255,255,.8)" : "rgba(200,240,255,.9)", type: COOL[state.cool].id === "foam" ? "bubble" : "dot" });
      if ((a.st === "heat" || a.st === "cement") && !a.slam && w > 0.5) { a.slam = true; sfx.clack(); state.shake = reduced ? 0 : 0.2; puff(s.x, s.y + s.h * 0.15, 16, { speed: 120, g: 200, life: 0.5, r: 2, color: a.st === "heat" ? "#ff9a5a" : "#e3c48a" }); }
    }
    if (a.t >= M_FLY + M_WORK + M_BACK) finishMachine();
  }
  function finishMachine() {
    const a = state.mAnim;
    state.mAnim = null;
    state.item = a.output;
    state.stations.add(a.st);
    let isNew = false;
    if (a.output.kind === "rock" && !state.made.has(a.output.id)) { state.made.add(a.output.id); isNew = true; }
    save();
    renderDrawer();
    say(a.say, 5200);
    if (isNew) { sfx.solve(); photoToast(a.output.id, "New rock for the machine log!"); }
    renderGoals(true);
  }
  function stationPos(st) { return L.m.stations.find((q) => q.id === st); }
  function drawItem(it, x, y, r, t) {
    if (it.kind === "rock") { drawRock(it.id, x, y, r); return; }
    if (it.kind === "magma") {
      const g = ctx.createRadialGradient(x, y - r * 0.2, 2, x, y, r * 1.2);
      g.addColorStop(0, "#fff3a0"); g.addColorStop(0.4, "#ff9a2b"); g.addColorStop(1, "#b3260f");
      ctx.fillStyle = g; ctx.beginPath();
      for (let i = 0; i <= 20; i++) {
        const a = i / 20 * Math.PI * 2, rad = r * (0.85 + Math.sin(a * 3 + t * 3) * 0.07 + Math.sin(a * 5 - t * 2) * 0.04);
        const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * 0.8;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.35;
      const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 2); gl.addColorStop(0, "#ff8a2b"); gl.addColorStop(1, "rgba(255,138,43,0)");
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 2, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      return;
    }
    const s = SED[it.id];
    let sd = 11;
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 9 - row * 1.6; i++) {
        sd = (sd * 16807) % 2147483647;
        const jx = (sd % 100) / 100 - 0.5;
        const px = x + (i - (8 - row * 1.6) / 2) * r * 0.2 + jx * 4, py = y + r * 0.55 - row * r * 0.2;
        ctx.fillStyle = s.color; ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(px, py, r * (it.id === "mud" ? 0.08 : 0.11), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (it.id === "lime" && i % 3 === 0) { ctx.strokeStyle = "#a59c86"; ctx.beginPath(); ctx.arc(px, py, r * 0.13, Math.PI, 0); ctx.stroke(); }
      }
    }
  }
  function drawStation(s, t, active, work) {
    const S2 = STATION[s.id], x = s.x - s.w / 2, y = s.y - s.h / 2;
    const hot = state.hover && state.hover.station === s.id;
    ctx.fillStyle = "rgba(0,0,0,.35)"; rr(x + 4, y + 6, s.w, s.h, 16); ctx.fill();
    ctx.fillStyle = "#e8e2d6"; rr(x, y, s.w, s.h, 16); ctx.fill();
    ctx.strokeStyle = hot ? "#f5c431" : "#2a2230"; ctx.lineWidth = hot ? 4 : 3; ctx.stroke();
    ctx.fillStyle = S2.color; rr(x, y, s.w, 26, 16); ctx.fill(); ctx.fillRect(x, y + 14, s.w, 12);
    text(S2.name, s.x - 9, y + 13.5, s.w < 130 ? 10 : 13, "#fff");
    ctx.fillStyle = "#2a2230"; rr(x + s.w - 22, y + 4, 18, 18, 5); ctx.fill();
    text(S2.key, x + s.w - 13, y + 13.5, 10, "#fff");
    // window
    const wx = x + 10, wy = y + 32, ww = s.w - 20, wh = s.h - (s.id === "cool" ? 64 : 50);
    ctx.fillStyle = "#1b1622"; rr(wx, wy, ww, wh, 10); ctx.fill();
    ctx.save(); rr(wx, wy, ww, wh, 10); ctx.clip();
    const cx = s.x, cy = wy + wh / 2, k = work;
    if (s.id === "melt") {
      for (let i = 0; i < 6; i++) {
        const fx = wx + 8 + i * (ww - 16) / 5, fh = wh * (0.35 + 0.25 * Math.sin(t * 9 + i * 2)) * (1 + k * 0.8);
        const g = ctx.createLinearGradient(0, wy + wh, 0, wy + wh - fh);
        g.addColorStop(0, "#ff4b1f"); g.addColorStop(0.6, "#ffb02e"); g.addColorStop(1, "rgba(255,240,150,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx - 9, wy + wh); ctx.quadraticCurveTo(fx, wy + wh - fh * 1.3, fx + 9, wy + wh); ctx.fill();
      }
    } else if (s.id === "cool") {
      const c = COOL[state.cool].id;
      if (c === "slow") { ctx.fillStyle = "#4a3b33"; ctx.fillRect(wx, wy, ww, wh); ctx.fillStyle = "#6b5546"; for (let i = 0; i < 4; i++) ctx.fillRect(wx, wy + i * wh / 4, ww, 2); }
      else if (c === "fast") { ctx.fillStyle = "#3b6ea8"; ctx.fillRect(wx, wy, ww, wh * 0.45); ctx.fillStyle = "#3a2c2a"; ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(cx - 12, wy + wh * 0.35); ctx.lineTo(cx + 12, wy + wh * 0.35); ctx.lineTo(wx + ww, wy + wh); ctx.fill(); }
      else if (c === "foam") { for (let i = 0; i < 14; i++) { ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.arc(wx + (i * 37 % ww), wy + wh - ((t * 20 + i * 23) % wh), 3 + i % 4, 0, Math.PI * 2); ctx.stroke(); } }
      else { ctx.fillStyle = "#5fa8d8"; ctx.fillRect(wx, wy + wh * 0.5, ww, wh * 0.5); for (let i = 0; i < 6; i++) { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(wx + 6 + i * 16, wy + wh * 0.5 + 6 + (i % 2) * 8, 8, 8); } }
      ctx.fillStyle = "rgba(170,220,255," + (0.25 + k * 0.3) + ")"; ctx.fillRect(wx, wy, ww, wh);
    } else if (s.id === "weather") {
      ctx.fillStyle = "#cfd8de"; [[-20, 0], [0, -6], [20, 0]].forEach(function (c) { ctx.beginPath(); ctx.arc(cx + c[0], wy + 14 + c[1], 14, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = "rgba(150,200,255,.8)"; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) { const rx = wx + 8 + i * (ww - 16) / 6, ry = wy + 26 + ((t * 80 + i * 13) % (wh - 26)); ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 7); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const wxx = wx + ((t * 90 + i * 40) % (ww + 30)) - 20, wyy = wy + wh * 0.6 + i * 8; ctx.beginPath(); ctx.moveTo(wxx, wyy); ctx.quadraticCurveTo(wxx + 10, wyy - 5, wxx + 22, wyy); ctx.stroke(); }
    } else if (s.id === "cement" || s.id === "heat") {
      const down = k > 0 ? Math.min(1, Math.sin(Math.min(1, k * 1.3) * Math.PI / 2)) : 0.1 + Math.sin(t * 2) * 0.05;
      if (s.id === "heat") { ctx.fillStyle = "rgba(255,80,40," + (0.2 + k * 0.5) + ")"; ctx.fillRect(wx, wy, ww, wh); }
      ctx.fillStyle = "#8c8f94"; ctx.fillRect(cx - 5, wy, 10, wh * 0.45 * down + 4);
      ctx.fillStyle = "#b9bcc1"; ctx.strokeStyle = "#333"; ctx.lineWidth = 2;
      rr(cx - ww * 0.36, wy + wh * 0.45 * down, ww * 0.72, 12, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#5a5148"; ctx.fillRect(wx, wy + wh - 8, ww, 8);
      if (s.id === "cement") { ctx.strokeStyle = "rgba(230,200,140,.5)"; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(wx, wy + wh - 10 - i * 5); ctx.lineTo(wx + ww, wy + wh - 10 - i * 5); ctx.stroke(); } }
    }
    ctx.restore();
    if (s.id === "cool") {
      // cooling lever
      const lx = x + 10, ly = y + s.h - 28, lw2 = s.w - 20;
      ctx.fillStyle = "#2a2230"; rr(lx, ly, lw2, 22, 8); ctx.fill();
      for (let i = 0; i < 4; i++) {
        const on = i === state.cool;
        ctx.fillStyle = on ? "#f5c431" : "#5b5266"; rr(lx + 3 + i * (lw2 - 6) / 4, ly + 3, (lw2 - 6) / 4 - 3, 16, 5); ctx.fill();
        text(COOL[i].short, lx + 3 + (i + 0.5) * (lw2 - 6) / 4 - 1.5, ly + 11.5, s.w < 130 ? 8 : 9, on ? "#2b2205" : "#ddd");
      }
      s.lever = { x: lx, y: ly, w: lw2, h: 22 };
    } else {
      text(S2.sub, s.x, y + s.h - 8, 9.5, "#5a4f60");
    }
  }
  function drawMachine() {
    const t = state.time;
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, "#2b3440"); g.addColorStop(1, "#151a21");
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    ctx.strokeStyle = "rgba(255,255,255,.04)"; ctx.lineWidth = 1;
    for (let x = 0; x < vw; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, vh); ctx.stroke(); }
    for (let y = 0; y < vh; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(vw, y); ctx.stroke(); }
    const hub = L.m.hub, a = state.mAnim;
    // pipes
    L.m.stations.forEach(function (s) {
      const act = a && a.st === s.id;
      ctx.strokeStyle = "#4b5563"; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.strokeStyle = act ? STATION[s.id].color : "#6b7685"; ctx.lineWidth = 6; ctx.stroke();
      ctx.setLineDash([6, 12]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = "rgba(255,255,255," + (act ? 0.8 : 0.18) + ")"; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    });
    // ring arrows (decoration)
    ctx.strokeStyle = "rgba(245,196,49,.18)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(hub.x, hub.y, hub.r * 2.1, hub.r * 1.7, 0, 0, Math.PI * 2); ctx.stroke();
    L.m.stations.forEach(function (s) {
      const act = a && a.st === s.id;
      const work = act ? clamp((a.t - M_FLY) / M_WORK, 0, 1) * (a.t < M_FLY + M_WORK ? 1 : 0) : 0;
      drawStation(s, t, act, work);
    });
    // hub pedestal
    ctx.fillStyle = "#3a4250"; ctx.strokeStyle = "#f5c431"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(hub.x, hub.y + hub.r * 0.75, hub.r * 1.35, hub.r * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    text("HOPPER", hub.x, hub.y + hub.r * 1.4, 10, "rgba(245,196,49,.8)");
    // item
    let it = state.item, ix = hub.x, iy = hub.y, ir = hub.r * 0.75, vis = true;
    if (a) {
      const s = stationPos(a.st);
      if (a.t < M_FLY) { const q = ease(a.t / M_FLY); ix = lerp(hub.x, s.x, q); iy = lerp(hub.y, s.y, q) - Math.sin(q * Math.PI) * 50; ir *= lerp(1, 0.55, q); it = a.input; }
      else if (a.t < M_FLY + M_WORK) {
        const w = (a.t - M_FLY) / M_WORK; ix = s.x; iy = s.y + 4; ir *= 0.55;
        it = w < 0.55 ? a.input : a.output;
        if (a.st === "cement" || a.st === "heat") { vis = true; }
      } else { const q = ease((a.t - M_FLY - M_WORK) / M_BACK); ix = lerp(s.x, hub.x, q); iy = lerp(s.y, hub.y, q) - Math.sin(q * Math.PI) * 50; ir *= lerp(0.55, 1, q); it = a.output; }
    }
    if (state.drag && state.drag.item) { ix = state.drag.x; iy = state.drag.y; }
    if (vis) {
      if (a && a.t > M_FLY && a.t < M_FLY + M_WORK) {
        const w = (a.t - M_FLY) / M_WORK;
        ctx.save(); ctx.translate(ix, iy);
        if (a.st === "cement" || a.st === "heat") ctx.scale(1 + 0.25 * Math.sin(w * Math.PI), 1 - 0.3 * Math.sin(w * Math.PI));
        if (a.st === "weather" && w < 0.55) ctx.rotate(Math.sin(w * 40) * 0.1);
        drawItem(it, 0, 0, ir, state.time);
        if (Math.abs(w - 0.55) < 0.06) { ctx.fillStyle = "rgba(255,255,255," + (1 - Math.abs(w - 0.55) / 0.06) + ")"; ctx.beginPath(); ctx.arc(0, 0, ir * 1.3, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      } else drawItem(it, ix, iy, ir, state.time);
    }
    // label
    const lab = a ? "" : "In the hopper: " + itemName(state.item);
    if (lab) {
      ctx.font = "800 13px 'Nunito Sans', sans-serif";
      const w = ctx.measureText(lab).width + 26;
      const ly = L.portrait ? vh - 20 : vh - 22;
      ctx.fillStyle = "rgba(0,0,0,.55)"; rr(hub.x - w / 2, ly - 14, w, 28, 14); ctx.fill();
      text(lab, hub.x, ly, 13, "#fff");
    }
    if (!a && !state.drag && Math.floor(t * 1.2) % 2 === 0 && state.made.size < 2) text("Drag me to a station!", hub.x, hub.y - hub.r - 14, 12, "#ffd76a");
  }

  /* ---------- finale ---------- */
  function celebrate() {
    state.celebrated = true;
    state.finale = 4;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { geology: true }) });
    save();
    sfx.solve();
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "ROCK DETECTIVE"), el("strong", "", "Case closed, detective!"),
      el("small", "", "All 12 samples identified and the Rock Cycle Machine mastered. The Rock Detective award is now in your museum collection."));
    setTimeout(function () { showToast(t, 8000); }, 2400);
    setTimeout(function () { say("Outstanding work! You tested like a real geologist and let the evidence do the talking.", 6500); }, 900);
  }
  function drawFinale() {
    const p = 1 - state.finale / 4;
    ctx.fillStyle = "rgba(10,6,14," + (0.5 * ease(seg(p, 0, 0.15)) * (1 - ease(seg(p, 0.85, 1)))) + ")"; ctx.fillRect(0, 0, vw, vh);
    ctx.save();
    ctx.globalAlpha = ease(seg(p, 0.05, 0.25)) * (1 - ease(seg(p, 0.85, 1)));
    ctx.translate(vw / 2, vh / 2); ctx.rotate(-0.08);
    const s = 1 + 0.5 * (1 - ease(seg(p, 0.05, 0.2)));
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(30,12,16,.82)"; rr(-170, -48, 340, 96, 16); ctx.fill();
    ctx.strokeStyle = "#e85d4a"; ctx.lineWidth = 6; rr(-170, -48, 340, 96, 16); ctx.stroke();
    ctx.lineWidth = 2; rr(-160, -38, 320, 76, 12); ctx.stroke();
    text("ROCK DETECTIVE", 0, -6, 34, "#e85d4a", "center", "600", "Fredoka, sans-serif");
    text("CASE CLOSED · 12 / 12", 0, 24, 13, "#ffd0c8");
    ctx.restore();
  }

  /* ---------- update + draw ---------- */
  function update(dt) {
    state.time += dt;
    if (state.mode === "lab") {
      updateAnim(dt);
      if (state.reveal) { state.reveal.t += dt; if (state.reveal.t >= 2.8) finishReveal(); }
      // lens dragged over the sample
      const d = state.drag;
      if (d && d.tool === "lens" && !busy()) {
        const m = L.lab.mat;
        if (Math.hypot(d.x - m.x, d.y - m.y) < m.r * 1.05) {
          state.lensT += dt;
          if (state.lensT > 0.9 && !d.gave) { d.gave = true; giveEvidence(activeId(), "lens"); }
        }
      }
      state.hintT += dt;
      if (state.hintT > 26 && !busy() && !state.solved.has(activeId())) {
        state.hintT = 0;
        const ev = evOf(activeId());
        const untried = TOOLS.filter((t) => !ev[t.id]);
        if (untried.length) say("Stuck? Try the " + untried[Math.floor(Math.random() * untried.length)].name.toLowerCase() + " on Sample " + letter(state.active) + ".", 4200);
      }
    } else updateMachine(dt);
    if (state.finale > 0) {
      state.finale -= dt;
      if (!reduced && Math.random() < dt * 8) puff(Math.random() * vw, -10, 6, { angle: Math.PI / 2, spread: 1, speed: 120, g: 100, life: 2.5, r: 5, type: "confetti", color: ["#f5c431", "#e85d4a", "#55c4e8", "#7bd36b", "#b88cf0"][Math.floor(Math.random() * 5)] });
    }
    updateParticles(dt);
    state.shake = Math.max(0, state.shake - dt);
  }
  function draw() {
    if (!L) return;
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const sx = state.shake > 0 ? (Math.random() - 0.5) * 8 * state.shake * scale : 0;
    ctx.setTransform(scale, 0, 0, scale, sx, 0);
    if (state.mode === "lab") {
      drawBench();
      drawMat();
      drawToolRack();
      drawTray();
      drawLabHud();
      const m = L.lab.mat, id = activeId();
      if (state.reveal) drawReveal();
      else if (state.anim) drawAnim();
      else if (!state.solved.has(id)) {
        const bob = reduced ? 0 : Math.sin(state.time * 2) * 2;
        drawRock(id, m.x, m.y + bob, m.r);
        if (!state.drag && clueCount(id) === 0) text("Drag a tool onto me!", m.x, m.y + m.r * 1.15 + 6, 13, "rgba(255,240,200,.9)");
      } else {
        drawRock(id, m.x, m.y, m.r, { stroke: "#ffd76a", lw: 3 });
        text("Solved! Keep testing it, or pick a lettered sample.", m.x, m.y + m.r * 1.15 + 6, 13, "rgba(255,240,200,.9)");
      }
      const d = state.drag;
      if (d && d.tool) {
        if (d.tool === "lens") drawLens(d.x, d.y, id, m.x, m.y, m.r);
        else drawTool(d.tool, d.x, d.y, 1.6);
      }
      if (d && d.sample != null) drawRock(state.order[d.sample], d.x, d.y, m.r * 0.5);
    } else drawMachine();
    drawParticles();
    if (state.finale > 0) drawFinale();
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

  /* ---------- input ---------- */
  function pt(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * vw, y: (e.clientY - r.top) / r.height * vh };
  }
  function hitAt(p) {
    if (state.mode === "lab") {
      const t = L.lab.tools.find((b) => hitRect(b, p.x, p.y));
      if (t) return { tool: t.id };
      const i = L.lab.tray.findIndex((b) => hitRect(b, p.x, p.y));
      if (i >= 0) return { sample: i };
      const m = L.lab.mat;
      if (Math.hypot(p.x - m.x, p.y - m.y) < m.r) return { mat: true };
    } else {
      const lever = L.m.stations.find((s) => s.id === "cool").lever;
      if (lever && hitRect(lever, p.x, p.y)) return { lever: Math.floor((p.x - lever.x) / lever.w * 4) };
      const hub = L.m.hub;
      if (Math.hypot(p.x - hub.x, p.y - hub.y) < hub.r * 1.1) return { item: true };
      const s = L.m.stations.find((q) => hitStation(q, p.x, p.y));
      if (s) return { station: s.id };
    }
    return null;
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    const p = pt(e), h = hitAt(p);
    state.hintT = 0;
    if (!h) return;
    if (h.lever != null) { setCool(clamp(h.lever, 0, 3)); return; }
    if ((h.tool || h.sample != null) && busy()) return;
    if (h.item && (busy() || state.mAnim)) return;
    state.drag = Object.assign({ x: p.x, y: p.y, sx: p.x, sy: p.y, moved: false }, h);
    if (h.tool === "lens") state.lensT = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (!state.running) draw();
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!state.started) return;
    const p = pt(e), d = state.drag;
    if (d) {
      d.x = p.x; d.y = p.y;
      if (Math.hypot(p.x - d.sx, p.y - d.sy) > 8) d.moved = true;
    } else {
      const h = hitAt(p);
      state.hover = h;
      canvas.style.cursor = h ? (h.mat ? "default" : "grab") : "default";
    }
    if (!state.running) draw();
  });
  function endDrag(e, cancel) {
    const d = state.drag;
    state.drag = null;
    if (!d || cancel) { if (!state.running) draw(); return; }
    const p = e ? pt(e) : d;
    if (state.mode === "lab") {
      const m = L.lab.mat, overMat = Math.hypot(p.x - m.x, p.y - m.y) < m.r * 1.25;
      if (d.tool) {
        if (d.tool === "lens") {
          if (d.gave) { /* evidence already logged while looking */ }
          else if (!d.moved || overMat) runTest("lens");
        } else if (!d.moved || overMat) runTest(d.tool);
        else if (d.moved) say("Drop the " + TOOL[d.tool].name.toLowerCase() + " right on the sample on the green mat.", 2600);
      } else if (d.sample != null) {
        if (!d.moved || overMat || Math.hypot(p.x - d.sx, p.y - d.sy) > 30) select(d.sample);
      }
    } else if (d.item) {
      const s = L.m.stations.find((q) => hitStation(q, p.x, p.y));
      if (s) runStation(s.id);
    } else if (d.station && !d.moved) runStation(d.station);
    if (!state.running) draw();
  }
  canvas.addEventListener("pointerup", function (e) { endDrag(e, false); });
  canvas.addEventListener("pointercancel", function () { endDrag(null, true); });
  canvas.addEventListener("pointerleave", function () { state.hover = null; });

  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    state.hintT = 0;
    if (state.mode === "lab") {
      const t = TOOLS.find((q) => q.key === e.key);
      if (t) { e.preventDefault(); runTest(t.id); return; }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); select((state.active + (e.key === "ArrowRight" ? 1 : -1) + 12) % 12); }
    } else {
      const k = e.key.toLowerCase();
      const map = { m: "melt", c: "cool", w: "weather", p: "cement", h: "heat" };
      if (map[k]) { e.preventDefault(); runStation(map[k]); }
      else if (k === "v") setCool((state.cool + 1) % 4);
      else if (k === "n") newRock();
    }
  });
  function refocus() { canvas.focus({ preventScroll: true }); }
  function setCool(i) {
    state.cool = i;
    bCool.textContent = "🎚 Cooling: " + COOL[i].short;
    showToast(el("div", "dive-toast-small", "Cooling chamber set to " + COOL[i].label + "."), 2200);
    sfx.beep();
    if (!state.running) draw();
  }
  function newRock() {
    if (state.mAnim) return;
    const pool = D.machineRocks.filter((id) => id === "granite" || state.made.has(id) || state.solved.has(id));
    const cur = state.item.kind === "rock" ? pool.indexOf(state.item.id) : -1;
    state.item = { kind: "rock", id: pool[(cur + 1) % pool.length] };
    say("Fresh sample in the hopper: " + R[state.item.id].name + ". Rocks you solve on the lab bench or make here show up in this rotation.", 3600);
    if (!state.running) draw();
  }
  function setMode(mode) {
    if (busy() || state.mAnim) return;
    state.mode = mode;
    state.drag = null;
    particles.length = 0;
    renderMode();
    if (mode === "machine" && state.started) say(state.stations.size ? "Back at the machine. Drag the rock in the hopper into a station." : "This is the Rock Cycle Machine! Drag the rock from the hopper into any station and watch it change.", 5200);
    if (!state.running) draw();
    refocus();
  }

  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    if (state.mode === "lab") say(state.solved.size ? "Welcome back, detective! Pick up where you left off." : "Welcome to the lab, detective! Drag the hand lens onto Sample A to take a close look.", 5200);
    loop();
  });
  tabLab.addEventListener("click", function () { setMode("lab"); });
  tabMachine.addEventListener("click", function () { setMode("machine"); });
  bNext.addEventListener("click", function () { const n = nextUnsolved(1); select(n >= 0 ? n : (state.active + 1) % 12); refocus(); });
  bRock.addEventListener("click", function () { newRock(); refocus(); });
  bCool.addEventListener("click", function () { setCool((state.cool + 1) % 4); refocus(); });
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.chip(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your evidence, collection, and machine log, and start a new case with freshly shuffled samples?")) return;
    state.order = shuffled(D.samples); state.evidence = {}; state.solved.clear(); state.tools.clear();
    state.made.clear(); state.stations.clear(); state.marks = {}; state.active = 0; state.celebrated = false;
    state.item = { kind: "rock", id: "granite" }; state.anim = null; state.reveal = null; state.mAnim = null; state.finale = 0;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderCase(); renderMode(); renderGoals(false);
    if (!state.running) draw();
  });

  /* ---------- go ---------- */
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  const firstOpen = nextUnsolved(1);
  state.active = state.solved.has(state.order[0]) && firstOpen >= 0 ? firstOpen : 0;
  renderMode();
  renderCase();
  renderGoals(false);
  resize();
  if (state.solved.size || state.made.size) startBtn.textContent = "Back to the lab (" + state.solved.size + " / 12 identified)";

  window.__geology = {
    state, R, L: () => L, update, draw, runTest, runStation, select, setMode, setCool, newRock, suspects, giveEvidence,
    // finish the current animation instantly (tests stub requestAnimationFrame)
    skip: function () {
      for (let i = 0; i < 400 && (state.anim || state.reveal || state.mAnim); i++) update(0.05);
    },
    solve: function (id) {
      const i = state.order.indexOf(id); if (i < 0) return;
      select(i);
      const needed = TOOLS.map((t) => t.id);
      for (const t of needed) {
        if (state.solved.has(id)) break;
        if (state.evidence[id] && state.evidence[id][t]) continue;
        runTest(t); this.skip();
      }
      this.skip();
    }
  };
})();
