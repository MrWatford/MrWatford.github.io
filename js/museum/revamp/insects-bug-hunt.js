/* Backyard Bug Hunt — the Insects & Arachnids wing activity.
   Students explore a drawn backyard with a magnifying glass, flip rocks,
   roll a log, rustle grass, wait quietly by flowers, and switch to night
   with a flashlight. Holding the glass steady on an animal fills the
   inspect meter and adds a real photo + facts to the field journal.
   Data (animals, facts, photos): js/museum/revamp/insects-data.js
   The animals drawn here are illustrations for the game only; the field
   journal and the gallery use real photographs.
   Test hook: window.__bugs */
(function () {
  "use strict";
  const D = window.BUG_HUNT;
  const host = document.getElementById("bug-hunt-game");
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
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, f) => a + (b - a) * f;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  let seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }

  /* ---------- world ---------- */
  const WORLD_W = 3400, VH = 540;
  const ZOOM = 3, LENS_R = 70, INSPECT_R = 22;
  const CALM = 85, FAST = 200;
  const SPECIES = {};
  D.bugs.forEach(function (b) { SPECIES[b.id] = b; });
  const GROUPS = D.groups;

  const AREAS = [
    { id: "porch", x1: 0, x2: 530, icon: "🏠",
      day: "This is the back porch. Come back at night and flip on the porch light switch by the door.",
      night: "Click the light switch by the door to turn on the porch light. Night flyers love lights!" },
    { id: "flowers", x1: 530, x2: 1080, icon: "🌸",
      day: "Flowers are bug diners. Park the magnifier near a flower and hold very still. Someone may land!",
      night: "The flower visitors are resting now. Try the flower bed again in the daytime." },
    { id: "rocks", x1: 1080, x2: 1450, icon: "🪨",
      both: "Little animals love the cool, damp dirt under rocks. Drag a rock to flip it over." },
    { id: "log", x1: 1450, x2: 1780, icon: "🪵",
      both: "Drag the old log to roll it. Rotting wood is like a bug apartment building!" },
    { id: "grass", x1: 1780, x2: 2235, icon: "🌾",
      day: "Wiggle the magnifier back and forth to rustle the tall grass, and see who jumps out.",
      night: "Listen for chirping in the grass. Crickets go quiet if you rush, so creep in slowly." },
    { id: "shrub", x1: 2235, x2: 2630, icon: "🌹",
      both: "Rustle the rose bush leaves. And look at that web, but move slowly near it!" },
    { id: "pond", x1: 2630, x2: 3030, icon: "💧",
      day: "Dragonflies patrol ponds. Wait quietly near the tall cattails.",
      night: "Watch for blinking lights over the pond and the lawn!" },
    { id: "tree", x1: 3030, x2: WORLD_W, icon: "🌳",
      day: "Something on that low leafy twig might be watching you. Hold still and watch it back.",
      night: "Sweep your flashlight slowly over the ground by the tree. Watch for tiny shining eyes!" }
  ];

  /* scene objects */
  const LAMP = { x: 330, y: 186 };
  const SWITCH = { x: 284, y: 300 };
  const covers = [
    { id: "rockA", kind: "rock", x: 1180, y: 486, w: 124, h: 60, open: false, a: 0, pts: blob(124, 60, 3) },
    { id: "rockB", kind: "rock", x: 1355, y: 498, w: 92, h: 46, open: false, a: 0, pts: blob(92, 46, 9) },
    { id: "log", kind: "log", x: 1612, y: 488, w: 230, h: 62, open: false, a: 0 }
  ];
  const COVER = {}; covers.forEach(function (c) { COVER[c.id] = c; });
  const regions = {
    grass: { id: "grass", x1: 1790, x2: 2230, y1: 320, y2: 530, shake: 0, energy: 0, last: 0 },
    shrub: { id: "shrub", x1: 2245, x2: 2460, y1: 250, y2: 480, shake: 0, energy: 0, last: 0 }
  };
  const WEB = { x: 2530, y: 330, r: 64, shake: 0 };

  function blob(w, h, s) {
    seed = s * 97 + 5;
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i / 13) * Math.PI;
      const r = 0.86 + rand() * 0.16;
      pts.push([Math.cos(a) * w / 2 * r, Math.sin(a) * h * r * 0.95]);
    }
    return pts;
  }
  seed = 23;
  const tufts = [];
  for (let i = 0; i < 300; i++) tufts.push({ x: rand() * WORLD_W, y: 372 + rand() * 166, s: 0.6 + rand() * 0.8, c: rand() });
  const blades = [];
  for (let i = 0; i < 150; i++) {
    const x = 1790 + rand() * 440;
    blades.push({ x, y: 466 + rand() * 58, h: 90 + rand() * 90, lean: (rand() - 0.5) * 0.5, w: 3 + rand() * 3, c: rand() });
  }
  blades.sort((a, b) => a.y - b.y);
  const leaves = [];
  for (let i = 0; i < 110; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand());
    leaves.push({ x: 2352 + Math.cos(a) * r * 104, y: 372 + Math.sin(a) * r * 98 - 10, rot: rand() * 6.3, s: 0.8 + rand() * 0.5, c: rand() });
  }
  leaves.sort((a, b) => a.y - b.y);
  const roses = [[2300, 318], [2392, 296], [2420, 372], [2330, 404], [2265, 372], [2370, 340]];
  const canopy = [];
  for (let i = 0; i < 26; i++) canopy.push({ x: 2930 + rand() * 470, y: -20 + rand() * 190, r: 40 + rand() * 46, c: rand() });
  const stars = [];
  for (let i = 0; i < 90; i++) stars.push({ x: rand(), y: rand() * 0.6, s: 0.6 + rand() * 1.4, p: rand() * 6 });
  const pebbles = [];
  for (let i = 0; i < 60; i++) pebbles.push({ x: rand() * WORLD_W, y: 520 + rand() * 18, r: 2 + rand() * 4, c: rand() });
  const coneflowers = [[612, 360], [652, 342], [694, 372], [735, 336], [776, 356], [814, 380], [846, 352]];
  const milkweed = [[905, 300], [952, 286], [1004, 306], [1046, 330]];
  const cattails = [[2676, 318], [2700, 296], [2724, 330], [2958, 312], [2986, 324], [3010, 340]];

  /* ---------- where each animal lives in the yard ---------- */
  const PLACES = {
    "honey-bee": { how: "wait", spot: [735, 330], wait: 2.4, from: -1, skit: 150 },
    "monarch": { how: "wait", spot: [952, 276], wait: 3.4, from: 1, skit: 150 },
    "dragonfly": { how: "wait", spot: [2700, 284], wait: 3, from: 1, skit: 160 },
    "lady-beetle": { how: "rustle", region: "shrub", spots: [[2300, 336], [2386, 312], [2414, 386], [2330, 398], [2280, 372]], skit: 70 },
    "grasshopper": { how: "rustle", region: "grass", spots: [[1870, 440], [1980, 470], [2100, 446], [2180, 484], [1930, 500]], skit: 120 },
    "ant": { how: "under", cover: "rockA", count: 4, skit: 0 },
    "pill-bug": { how: "under", cover: "log", count: 2, skit: 0 },
    "centipede": { how: "under", cover: "log", skit: 150 },
    "mantis": { how: "watch", spot: [3046, 262], skit: 110 },
    "garden-spider": { how: "web", spot: [WEB.x, WEB.y], skit: 140 },
    "firefly": { how: "glow", count: 6, skit: 90 },
    "luna-moth": { how: "light", spot: [376, 236], skit: 120 },
    "cricket": { how: "chirp", spot: [2076, 486], skit: 170 },
    "wolf-spider": { how: "shine", spots: [[3120, 510], [2990, 522], [3262, 514]], skit: 110 }
  };

  /* ---------- drawing specs for the game sprites (illustrations only) ---------- */
  const ART = {
    "honey-bee": { type: "insect", size: 15, head: [0.36, 0.1, 0.12, "#3b2a14"], thorax: [0.17, 0.13, 0.13, "#a06a24"],
      abdomen: [-0.17, 0.25, 0.15, "#e3a72f"], stripes: "#2b1d0c", wings: "bee", ant: "elbow", antLen: 0.28, leg: 0.36, legCol: "#2b1d0c", fit: 1.15 },
    "monarch": { type: "insect", size: 14, head: [0.4, 0.07, 0.07, "#1d1d1d"], thorax: [0.24, 0.12, 0.08, "#222"],
      abdomen: [-0.12, 0.28, 0.07, "#2c2c2c"], dots: true, wings: "butterfly", span: 1.45, ant: "club", antLen: 0.45, leg: 0.3, legCol: "#222", tinyFront: true, fit: 0.95 },
    "lady-beetle": { type: "insect", size: 9, head: [0.37, 0.09, 0.11, "#141414"], thorax: [0.24, 0.1, 0.2, "#151515"],
      abdomen: [-0.06, 0.33, 0.3, "#3a1410"], wings: "elytra", elytra: "#d62c1f", spots: 7, ant: "short", antLen: 0.15, leg: 0.27, legCol: "#141414", pron: true, fit: 1.25 },
    "ant": { type: "insect", size: 10, head: [0.36, 0.12, 0.11, "#8a3218"], thorax: [0.12, 0.15, 0.06, "#9a3a1c"],
      abdomen: [-0.28, 0.18, 0.14, "#5a1e0e"], petiole: true, ant: "elbow", antLen: 0.42, leg: 0.45, legCol: "#2a120a", fit: 1.15 },
    "grasshopper": { type: "insect", size: 26, head: [0.4, 0.09, 0.09, "#7f9e3c"], thorax: [0.22, 0.12, 0.1, "#768f36"],
      abdomen: [-0.15, 0.32, 0.08, "#8aa548"], wings: "folded", wingCol: "#94a04e", tail: -0.55, jump: true, ant: "short", antLen: 0.26, leg: 0.3, legCol: "#6c8432", fit: 1.15 },
    "dragonfly": { type: "insect", size: 34, head: [0.43, 0.06, 0.09, "#3a6fa8"], thorax: [0.3, 0.08, 0.07, "#4fa83d"],
      abdomen: [-0.14, 0.4, 0.035, "#3d7fd1"], bigEyes: true, wings: "dragonfly", span: 0.78, ant: "short", antLen: 0.05, leg: 0.17, legCol: "#2a2a2a", fit: 1.0 },
    "mantis": { type: "insect", size: 34, head: [0.47, 0.07, 0.085, "#86cf58"], thorax: [0.26, 0.17, 0.04, "#6fb446"],
      abdomen: [-0.18, 0.28, 0.09, "#73b84a"], wings: "folded", wingCol: "#7cc152", tail: -0.46, rapt: true, ant: "thread", antLen: 0.35, leg: 0.38, legCol: "#5f9e3c", fit: 1.15 },
    "firefly": { type: "insect", size: 12, head: [0.4, 0.05, 0.06, "#222"], thorax: [0.27, 0.1, 0.14, "#e59a8f"],
      abdomen: [-0.1, 0.32, 0.13, "#3a3226"], wings: "elytra", elytra: "#2e2a24", edge: "#e9d77a", glow: true, ant: "thread", antLen: 0.35, leg: 0.25, legCol: "#222", pron: true, fit: 1.2 },
    "luna-moth": { type: "insect", size: 16, head: [0.38, 0.06, 0.06, "#f4f1e0"], thorax: [0.24, 0.11, 0.09, "#fbfbf3"],
      abdomen: [-0.1, 0.26, 0.08, "#e8f0d0"], wings: "luna", span: 1.25, ant: "feather", antLen: 0.3, leg: 0.24, legCol: "#c27a8a", fit: 0.9 },
    "cricket": { type: "insect", size: 20, head: [0.4, 0.1, 0.1, "#2a1a10"], thorax: [0.24, 0.11, 0.11, "#2b1b10"],
      abdomen: [-0.12, 0.28, 0.12, "#3a2414"], wings: "folded", wingCol: "#4a3220", tail: -0.32, cerci: true, jump: true, ant: "thread", antLen: 0.85, leg: 0.3, legCol: "#2b1b10", fit: 1.05 },
    "garden-spider": { type: "spider", size: 20, ceph: [0.16, 0.14, 0.12, "#d9d9d0"], abdomen: [-0.22, 0.27, 0.22, "#f3c623"],
      leg: 0.85, legCol: "#1c1c1c", band: "#e0a92b", pattern: "garden", fit: 0.85 },
    "wolf-spider": { type: "spider", size: 18, ceph: [0.18, 0.17, 0.13, "#6b4a2b"], abdomen: [-0.2, 0.22, 0.16, "#5a3d24"],
      leg: 0.62, legCol: "#4e3520", band: "#8a6a48", pattern: "wolf", babies: true, fit: 0.95 },
    "pill-bug": { type: "isopod", size: 13, col: "#6d6f78", fit: 1.15 },
    "centipede": { type: "centipede", size: 34, col: "#b59a6e", stripe: "#5b4630", leg: 0.3, fit: 1.0 }
  };

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive bh");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage bh-stage");
  const canvas = el("canvas", "dive-canvas bh-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Backyard bug hunt. Move the magnifying glass with the mouse, your finger, or the arrow keys. Hold it still over an animal to inspect it. E or Space flips rocks, rolls the log, rustles plants, and works the light switch. N switches between day and night.");
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d");

  const hud = el("div", "bh-hud");
  const timeTag = el("div", "bh-time", "☀ Daytime");
  const moves = el("div", "bh-moves");
  const movesBar = el("i", "bh-moves-bar");
  const movesFill = el("b");
  movesBar.append(movesFill);
  const movesWord = el("strong", "", "Still");
  moves.append(el("span", "bh-moves-label", "Your moves"), movesBar, movesWord);
  hud.append(timeTag, moves);
  const counter = el("div", "dive-hud-count bh-count");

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

  const start = el("div", "dive-start bh-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Backyard Bug Hunt"),
    el("h3", "", "Explore my backyard with a magnifying glass"),
    el("p", "", "Flip rocks, roll the log, rustle the grass, and wait quietly by the flowers. Hold the glass steady on an animal to inspect it and add it to your field journal. Move slowly, or bugs will scurry away!")
  );
  const keys = el("ul", "dive-keys");
  [["Mouse / finger", "Move the magnifying glass"], ["Hold still", "Inspect an animal"], ["Drag", "Flip a rock or roll the log"],
    ["Wiggle", "Rustle grass and leaves"], ["E / Space", "Use: flip, rustle, light switch"], ["N", "Switch day and night"],
    ["⬅ ⬆ ⬇ ➡", "Move the glass (Shift = creep)"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Start the bug hunt");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);

  stage.append(canvas, hud, counter, toast, copilot, flash, start);

  const controls = el("div", "dive-controls");
  function ctrl(label, title, cls) {
    const b = el("button", "dive-btn" + (cls ? " " + cls : ""), label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bUse = ctrl("✋ Use (E)", "Flip, roll, rustle, or flip the switch where the magnifier is", "dive-btn-snap");
  const bNight = ctrl("🌙 Switch to night", "N");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, controls);

  const side = el("aside", "dive-side bh-side");
  side.setAttribute("aria-label", "Bug hunt goals and field journal");
  side.append(el("h3", "", "Bug hunt goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Field journal ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Inspect an animal to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start a new bug hunt");
  resetBtn.type = "button";
  side.append(resetBtn);

  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card bh-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().insectsActivity || {};
  const state = {
    started: false, running: false,
    found: new Set((Array.isArray(saved.found) ? saved.found : []).filter((id) => SPECIES[id])),
    sound: Boolean(saved.sound), night: false, dark: 0, porch: false, porchT: 0,
    time: 0, keys: {}, kv: 0, speed: 0, meter: 0, target: null, waiting: null,
    overlay: null, celebrated: false, travel: null, area: null, hinted: {}, scaredAt: -99, flipped: 0, said: {}
  };
  const lens = { x: 700, y: 300, px: 700, py: 300 };
  const pointer = { active: false, sx: 0, sy: 0, touch: false, grab: null, id: null };
  const cam = { x: 380 };
  let vw = 960, scale = 1;

  /* ---------- actors ---------- */
  const actors = [];
  D.bugs.forEach(function (sp) {
    const pl = PLACES[sp.id];
    const n = pl.count || 1;
    for (let i = 0; i < n; i++) {
      const a = { sp, pl, art: ART[sp.id], i, x: 0, y: 0, ang: -Math.PI / 2, st: "hidden", t: rand() * 10, alpha: 1,
        curl: 0, curlT: 0, out: false, hop: null, path: null, revealed: false, watch: 0, waitT: 0, shakeT: 0,
        silent: 0, chirpT: rand(), chirping: 0, blink: rand() * 3, lit: 0, dim: 0, spotI: 0, run: null, cover: pl.cover || null,
        startle: 0, cool: 0, vx: 0, vy: 0, told: false, flap: 1 };
      placeHome(a);
      actors.push(a);
    }
  });
  function placeHome(a) {
    const pl = a.pl;
    if (pl.how === "under") {
      const c = COVER[a.cover];
      const offs = a.sp.id === "ant" ? [[-34, -8], [-8, 2], [18, -6], [36, 4]] : a.sp.id === "pill-bug" ? [[-56, -4], [44, 2]] : [[-6, -2]];
      const o = offs[a.i % offs.length];
      a.hx = c.x + o[0]; a.hy = c.y - 10 + o[1];
      a.x = a.hx; a.y = a.hy; a.ang = rand() * 6.28;
    } else if (pl.spot) { a.x = pl.spot[0]; a.y = pl.spot[1]; }
    else if (pl.spots) { a.spotI = 0; a.x = pl.spots[0][0]; a.y = pl.spots[0][1]; }
    if (pl.how === "glow") { a.x = 1800 + rand() * 1200; a.y = 260 + rand() * 160; a.vx = (rand() - 0.5) * 30; a.vy = (rand() - 0.5) * 10; }
    if (pl.how === "web") a.ang = Math.PI / 2;
    if (pl.how === "watch") a.ang = -2.2;
    if (pl.how === "light") a.ang = -Math.PI / 2;
    if (pl.how === "chirp") a.ang = 0.2;
    if (pl.how === "shine") a.ang = 2.6;
  }
  const decorMoths = [];
  for (let i = 0; i < 5; i++) decorMoths.push({ r: 30 + rand() * 40, p: rand() * 6.3, s: 1.5 + rand() * 2, h: rand() * 6.3 });
  const parts = [];

  function avail(sp) { return sp.when === "both" || (sp.when === "night") === state.night; }
  function shown(a) {
    if (!avail(a.sp)) return false;
    switch (a.pl.how) {
      case "under": return !a.cover || COVER[a.cover].a > 0.85 || a.run;
      case "wait": return a.st === "arriving" || a.st === "landed" || a.st === "leaving";
      case "rustle": return a.out;
      case "light": return a.st !== "away" && a.st !== "hidden";
      case "chirp": return a.silent <= 0;
      default: return true;
    }
  }
  function inspectable(a) {
    if (!shown(a)) return false;
    switch (a.pl.how) {
      case "wait": case "light": return a.st === "landed";
      case "rustle": return !a.hop;
      case "under": return !a.run;
      case "watch": return a.revealed;
      case "web": return a.shakeT <= 0;
      case "shine": return !a.run;
      default: return true;
    }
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
      g.gain.setValueAtTime(0.0001, a.currentTime);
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
      g.gain.value = vol || 0.15;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    thud: function () { noise(0.35, 0.3, 300); tone(90, 0.25, "sine", 0.15, 50); },
    rustle: function () { noise(0.45, 0.16, 2600, "highpass"); },
    tick: function (m) { tone(500 + m * 700, 0.05, "triangle", 0.05); },
    found: function () { [660, 830, 990, 1320].forEach(function (f, i) { tone(f, 0.18, "triangle", 0.09, null, i * 0.09); }); },
    shoo: function () { tone(700, 0.18, "sine", 0.06, 260); },
    click: function () { tone(1400, 0.03, "square", 0.05); tone(700, 0.04, "square", 0.04, null, 0.04); },
    chirp: function (v) { for (let i = 0; i < 3; i++) tone(4300, 0.035, "square", 0.025 * v, null, i * 0.06); },
    buzz: function () { tone(210, 0.5, "sawtooth", 0.025, 240); },
    night: function (on) { tone(on ? 520 : 400, 0.4, "sine", 0.07, on ? 260 : 800); }
  };

  /* ---------- talking, toasts ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 4600);
  }
  function sayOnce(key, text, ms) { if (state.said[key]) return; state.said[key] = 1; say(text, ms); }
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3000);
  }
  function small(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2000); }

  /* ---------- goals ---------- */
  const isInsect = (id) => SPECIES[id].group === "insect";
  const GOALS = [
    { id: "ins5", text: "Find 5 insects (6 legs, 3 body parts)", done: () => Array.from(state.found).filter(isInsect).length >= 5 },
    { id: "non3", text: "Find 3 animals that are NOT insects", done: () => Array.from(state.found).filter((id) => !isInsect(id)).length >= 3 },
    { id: "wait", text: "Wait quietly at a flower until a visitor lands", done: () => state.found.has("honey-bee") || state.found.has("monarch") },
    { id: "glow", text: "Find an animal that makes its own light", done: () => state.found.has("firefly") },
    { id: "eyes", text: "Spot a hunter's eyes shining in your flashlight", done: () => state.found.has("wolf-spider") },
    { id: "all", text: "Fill every page of the field journal", done: () => D.bugs.every((b) => state.found.has(b.id)) }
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

  /* ---------- field journal ---------- */
  function photoFor(b) { return b.photo && PHOTOS[b.photo] ? PHOTOS[b.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    [["insect", "Insects"], ["other", "Not insects"]].forEach(function (row) {
      const list = D.bugs.filter((b) => (row[0] === "insect") === (b.group === "insect"));
      const head = el("p", "dive-log-zone", row[1] + " · " + list.filter((b) => state.found.has(b.id)).length + " / " + list.length);
      head.style.setProperty("--zone", row[0] === "insect" ? GROUPS.insect.color : "#6a4c93");
      logGrid.append(head);
      const r = el("div", "dive-log-row");
      list.forEach(function (b) {
        const got = state.found.has(b.id), g = GROUPS[b.group];
        const btn = el("button", "dive-page" + (got ? " is-found" : ""));
        btn.type = "button";
        btn.style.setProperty("--zone", g.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(b);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "🔍" : "?";
        btn.append(pic, el("span", "dive-page-name", got ? b.name : "Not found yet"));
        btn.setAttribute("aria-label", got ? b.name + ": open field journal page" : "Undiscovered animal: show clue");
        btn.addEventListener("click", function () { openCard(b); });
        r.append(btn);
      });
      logGrid.append(r);
    });
    logCount.textContent = state.found.size + " / " + D.bugs.length;
    counter.textContent = "🔍 " + state.found.size + " / " + D.bugs.length;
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
  function openCard(b) {
    const got = state.found.has(b.id), g = GROUPS[b.group];
    card.textContent = "";
    card.style.setProperty("--zone", g.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", "Field journal · not found yet"), el("h3", "", "Mystery animal"),
        el("p", "dive-card-clue", "Clue: " + b.clue));
    } else {
      const ph = photoFor(b);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || b.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", g.name + " · " + g.legs + " · " + b.where), el("h3", "", b.name));
      if (b.sci) card.append(el("p", "dive-card-sci", b.sci));
      const ul = el("ul", "dive-card-facts");
      b.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (b.sources || []).forEach(function (sid) {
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
    Progress.save({ insectsActivity: { found: Array.from(state.found), sound: state.sound } });
  }

  /* ---------- discovery ---------- */
  function collect(a) {
    const b = a.sp;
    if (state.found.has(b.id)) return;
    state.found.add(b.id);
    save();
    sfx.found();
    flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
    burst(a.x, a.y, 26, state.night ? "#fff6a0" : "#ffd23f");
    state.meter = 0;
    state.overlay = { b, art: a.art, t: 0 };
  }
  function closeOverlay() {
    const o = state.overlay;
    if (!o) return;
    state.overlay = null;
    const b = o.b, g = GROUPS[b.group];
    const t = el("div", "dive-toast-find");
    const ph = photoFor(b);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "New find! Added to your field journal"), el("strong", "", b.name), el("span", "", g.name + " · " + g.legs + ". " + b.facts[0]));
    t.append(txt);
    showToast(t, 4800);
    if (b.say) say(b.say, 5200);
    renderLog();
    renderGoals(true);
    refocus();
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { insects: true }) });
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "INSECT INVESTIGATOR"), el("strong", "", "Field journal complete!"),
      el("small", "", "All 14 animals found. The Insect Investigator award is now in your museum collection."));
    setTimeout(function () { showToast(t, 8000); }, 8600);
    setTimeout(function () {
      say("You found every one! Insects, spiders, a pill bug, and a centipede. You're a real field scientist. Great work!", 6500);
      for (let i = 0; i < 6; i++) setTimeout(function () { burst(lens.x + (Math.random() - 0.5) * 300, 120 + Math.random() * 200, 30, ["#ffd23f", "#ff6f91", "#7ee081", "#6fd3ff"][i % 4]); }, i * 260);
    }, 4600);
  }

  /* ---------- particles ---------- */
  function burst(x, y, n, color) {
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, s = 40 + Math.random() * 140;
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, t: 0, life: 0.7 + Math.random() * 0.6, c: color, r: 1.5 + Math.random() * 2.5, k: "spark" });
    }
  }
  function puff(x, y, n, color, kind) {
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      parts.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * 90, vy: -30 - Math.random() * 80,
        t: 0, life: 0.8 + Math.random() * 0.7, c: color, r: 2 + Math.random() * 3, k: kind || "dirt", rot: Math.random() * 6 });
    }
  }
  function alert(a) { parts.push({ x: a.x, y: a.y - 18, vx: 0, vy: -26, t: 0, life: 0.9, c: "#ff4d4d", r: 9, k: "bang" }); }

  /* ---------- interactions ---------- */
  function flipCover(c) {
    c.open = !c.open;
    state.flipped++;
    sfx.thud();
    puff(c.x, c.y - 8, 12, "#6b4b2a");
    state.shake = reduced ? 0 : 0.25;
    if (c.open) {
      actors.forEach(function (a) {
        if (a.pl.how === "under" && a.cover === c.id) {
          a.startle = 1.6; a.told = false;
          if (a.sp.id === "pill-bug") a.curlT = 1.5;
        }
      });
      if (state.flipped === 1) setTimeout(function () { say(c.kind === "log" ? "Look at all that damp, dark soil! Hold the glass steady over anyone you see." : "Look at that damp soil! Hold the glass steady over anyone you see. Drag it back when you're done so they keep their home.", 5200); }, 600);
    }
  }
  function coverAt(x, y) {
    for (let i = covers.length - 1; i >= 0; i--) {
      const c = covers[i];
      const cx = c.x + (c.kind === "log" ? c.a * 92 : c.a * c.w * 0.5);
      if (Math.abs(x - cx) < c.w / 2 + 8 && y > c.y - c.h - 14 && y < c.y + 16) return c;
    }
    return null;
  }
  function onSwitch(x, y) { return Math.abs(x - SWITCH.x) < 22 && Math.abs(y - SWITCH.y) < 28; }
  function togglePorch() {
    state.porch = !state.porch;
    state.porchT = 0;
    sfx.click();
    if (state.porch) {
      if (state.night) sayOnce("porch", "Porch light on! Give it a few seconds and watch who flutters in.", 4400);
      else sayOnce("porchday", "The porch light is on, but it's daytime. Night flyers come to lights after dark.", 4400);
    }
  }
  function regionAt(x, y) {
    for (const k in regions) { const r = regions[k]; if (x > r.x1 && x < r.x2 && y > r.y1 && y < r.y2) return r; }
    return null;
  }
  function rustle(r) {
    r.shake = 1; r.energy = 0; r.last = state.time;
    sfx.rustle();
    puff(lens.x, lens.y, 10, r.id === "grass" ? "#7fbf4a" : "#4f8f3a", "leaf");
    let any = false;
    actors.forEach(function (a) {
      if (a.pl.how !== "rustle" || a.pl.region !== r.id || !avail(a.sp) || a.out) return;
      any = true;
      a.out = true; a.told = false;
      const s = a.pl.spots[Math.floor(Math.random() * a.pl.spots.length)];
      a.spotI = a.pl.spots.indexOf(s);
      const fx = clamp(lens.x, r.x1 + 20, r.x2 - 20), fy = r.id === "grass" ? 500 : 420;
      a.hop = { fx, fy, tx: s[0], ty: s[1], t: 0, dur: a.sp.id === "grasshopper" ? 0.55 : 0.8, arc: a.sp.id === "grasshopper" ? 70 : 20 };
      a.x = fx; a.y = fy;
      setTimeout(function () { sayOnce("rustle-" + a.sp.id, a.sp.id === "grasshopper" ? "Boing! Something jumped out of the grass. Find where it landed, then hold the glass still on it." : "Something tiny dropped onto a leaf. Look closely at the bush!", 4400); }, 500);
    });
    if (!any && !state.said["rustle-empty-" + r.id]) {
      state.said["rustle-empty-" + r.id] = 1;
      setTimeout(function () { say(state.night && r.id === "grass" ? "Rustling scares the night singers. Hold still and listen instead." : "Nobody new jumped out that time.", 3600); }, 400);
    }
  }
  function use() {
    if (state.overlay) { if (state.overlay.t > 0.6) closeOverlay(); return; }
    if (!state.started) return;
    if (onSwitch(lens.x, lens.y)) { togglePorch(); return; }
    const c = coverAt(lens.x, lens.y);
    if (c) { flipCover(c); return; }
    const r = regionAt(lens.x, lens.y);
    if (r) { rustle(r); return; }
    small("Nothing to flip or rustle here. Try a rock, the log, the tall grass, or the rose bush.", 2600);
  }
  function setNight(on) {
    if (state.night === on) return;
    state.night = on;
    sfx.night(on);
    bNight.textContent = on ? "☀ Switch to day" : "🌙 Switch to night";
    bNight.setAttribute("aria-pressed", String(on));
    timeTag.textContent = on ? "🌙 Night · flashlight on" : "☀ Daytime";
    stage.classList.toggle("is-night", on);
    actors.forEach(function (a) {
      const how = a.pl.how;
      if (how === "wait" || how === "light") { a.st = "away"; a.waitT = 0; }
      if (how === "rustle") { a.out = false; a.hop = null; }
      if (how === "watch") { a.revealed = false; a.watch = 0; }
      if (how === "chirp") a.silent = 1.5;
      if (how === "glow") placeHome(a);
      a.told = false;
    });
    state.meter = 0;
    if (state.started) say(on ? "Nighttime! Your magnifier has a flashlight now. A different crew comes out at night." : "Good morning! The daytime crew is back out.", 4600);
    state.hinted = {};
  }

  /* ---------- input ---------- */
  const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "l", A: "l", d: "r", D: "r", w: "u", W: "u", s: "d", S: "d" };
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    const k = KEYMAP[e.key];
    if (k) { state.keys[k] = true; pointer.active = false; e.preventDefault(); return; }
    if (e.key === "Shift") { state.keys.shift = true; return; }
    if (e.key === " " || e.key === "Spacebar" || e.key === "Enter" || e.key === "e" || e.key === "E") { e.preventDefault(); if (!e.repeat) use(); }
    else if (e.key === "n" || e.key === "N") setNight(!state.night);
    else if (e.key === "Escape" && state.overlay) closeOverlay();
  });
  stage.addEventListener("keyup", function (e) {
    const k = KEYMAP[e.key];
    if (k) state.keys[k] = false;
    if (e.key === "Shift") state.keys.shift = false;
  });
  canvas.addEventListener("blur", function () { state.keys = {}; });
  function toView(e) {
    const r = canvas.getBoundingClientRect();
    return { sx: (e.clientX - r.left) / r.width * vw, sy: (e.clientY - r.top) / r.height * VH };
  }
  function mapRect() {
    const w = vw < 640 ? vw - 24 : Math.min(400, vw * 0.4);
    return { x: (vw - w) / 2, y: vw < 640 ? VH - 30 : 12, w, h: 20 };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    const v = toView(e);
    if (state.overlay) { if (state.overlay.t > 0.6) closeOverlay(); return; }
    const m = mapRect();
    if (v.sx > m.x && v.sx < m.x + m.w && v.sy > m.y - 6 && v.sy < m.y + m.h + 6) {
      state.travel = clamp((v.sx - m.x) / m.w * WORLD_W - vw / 2, 0, WORLD_W - vw);
      return;
    }
    const wx = cam.x + v.sx, wy = v.sy;
    pointer.touch = e.pointerType === "touch" || e.pointerType === "pen";
    pointer.id = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (onSwitch(wx, wy)) { togglePorch(); }
    const c = coverAt(wx, wy);
    if (c) pointer.grab = { c, sx: v.sx, sy: v.sy, moved: false };
    if (pointer.touch && !c) { pointer.active = true; pointer.sx = v.sx; pointer.sy = v.sy; }
    else if (!pointer.touch) { pointer.active = true; pointer.sx = v.sx; pointer.sy = v.sy; }
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!state.started) return;
    const v = toView(e);
    if (pointer.grab) {
      if (dist(v.sx, v.sy, pointer.grab.sx, pointer.grab.sy) > 34) { flipCover(pointer.grab.c); pointer.grab.moved = true; pointer.grab = null; }
      if (pointer.touch) return;
    }
    if (pointer.touch && e.pointerId !== pointer.id) return;
    if (pointer.touch && !(e.buttons & 1) && e.pointerType !== "mouse") return;
    pointer.active = true; pointer.sx = v.sx; pointer.sy = v.sy;
  });
  function endPointer() {
    if (pointer.grab && !pointer.grab.moved) small("Drag it to flip it over (or press E).", 2000);
    pointer.grab = null;
    if (pointer.touch) pointer.active = false;
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") pointer.active = false; });
  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    say("Welcome to my backyard! Move the magnifying glass slowly. Hold it still over a bug to inspect it, and watch your moves meter. Rushing scares bugs away!", 6500);
    loop();
  });
  bUse.addEventListener("click", function () { use(); refocus(); });
  bNight.addEventListener("click", function () { setNight(!state.night); refocus(); });
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.found(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your field journal and start a new bug hunt?")) return;
    state.found.clear(); state.celebrated = false; state.said = {}; state.hinted = {};
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderLog(); renderGoals(false);
  });

  /* ---------- sizing ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    vw = VH * (r.width / r.height);
    scale = canvas.height / VH;
    mask.width = Math.max(1, Math.round(canvas.width / 2));
    mask.height = Math.max(1, Math.round(canvas.height / 2));
    cam.x = clamp(cam.x, 0, Math.max(0, WORLD_W - vw));
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  function scare(a) {
    if (a.cool > 0) return;
    const how = a.pl.how;
    let did = false;
    if (how === "wait" && (a.st === "landed" || a.st === "arriving")) { leave(a); did = true; }
    else if (how === "rustle" && !a.hop) {
      let n = a.spotI; while (n === a.spotI) n = Math.floor(Math.random() * a.pl.spots.length);
      a.spotI = n;
      const s = a.pl.spots[n];
      a.hop = { fx: a.x, fy: a.y, tx: s[0], ty: s[1], t: 0, dur: a.sp.id === "grasshopper" ? 0.55 : 0.9, arc: a.sp.id === "grasshopper" ? 80 : 30 };
      did = true;
    } else if (how === "under" && a.sp.id === "centipede" && a.startle <= 0 && !a.run) {
      const other = covers.filter((c) => c.id !== a.cover && !c.open && c.kind !== "nope");
      let tx, ty, to = null;
      if (other.length) {
        other.sort((p, q) => Math.abs(p.x - a.x) - Math.abs(q.x - a.x));
        to = other[0]; tx = to.x; ty = to.y - 10;
      } else { tx = clamp(a.x + (a.x > lens.x ? 140 : -140), 1100, 1760); ty = 500; }
      a.run = { tx, ty, to: to ? to.id : null };
      did = true;
    } else if (how === "watch" && !a.revealed) { a.watch = 0; }
    else if (how === "web") { if (a.shakeT <= 0) did = true; a.shakeT = 2.4; WEB.shake = 1; }
    else if (how === "glow") { a.dim = 1.6; a.vx = (a.x > lens.x ? 1 : -1) * 70; a.vy = -20; did = true; }
    else if (how === "light" && a.st === "landed") { a.st = "circling"; a.t = 0; did = true; }
    else if (how === "chirp" && a.silent <= 0) { a.silent = 3.6; did = true; }
    else if (how === "shine" && !a.run) {
      a.spotI = (a.spotI + 1 + Math.floor(Math.random() * 2)) % a.pl.spots.length;
      const s = a.pl.spots[a.spotI];
      a.run = { tx: s[0], ty: s[1] };
      did = true;
    }
    if (!did) return;
    a.cool = 0.9;
    alert(a);
    sfx.shoo();
    state.meter = 0;
    if (state.time - state.scaredAt > 10) {
      state.scaredAt = state.time;
      const lines = {
        wait: "Whoa, too fast! It flew off. Bugs feel moving air and spot quick motion. Slow and steady!",
        rustle: "Too fast! It hopped away. Creep up slowly this time.",
        under: "Zoom! Centipedes are speedy hunters. Move slowly and it may stay put.",
        web: "She's shaking her web! Spiders do that when something bothers them. Hold still and let it settle.",
        glow: "Easy does it. Follow the firefly slowly.",
        light: "It fluttered off around the light. It will settle again if you stay calm.",
        chirp: "The chirping stopped! Crickets go quiet when something rushes close. Wait a moment.",
        shine: "It ran off! Wolf spiders are fast. Sweep the light slowly to find its eyes again."
      };
      if (lines[how]) say(lines[how], 4200);
    }
  }
  function leave(a) {
    const dir = a.pl.from || 1;
    a.st = "leaving";
    a.path = { fx: a.x, fy: a.y, cx: a.x + dir * 120, cy: a.y - 160, tx: a.x + dir * 460, ty: a.y - 300, t: 0, dur: 1.4 };
  }
  function arrive(a, short) {
    const dir = a.pl.from || 1, s = a.pl.spot;
    a.st = "arriving";
    const fx = short ? a.x : s[0] + dir * 420, fy = short ? a.y : s[1] - 240;
    a.path = { fx, fy, cx: s[0] + dir * 160, cy: s[1] - 140, tx: s[0], ty: s[1], t: 0, dur: short ? 1.2 : 2.4 };
    a.x = fx; a.y = fy;
    if (a.sp.id === "honey-bee") sfx.buzz();
  }
  function followPath(a, dt) {
    const p = a.path;
    p.t = Math.min(1, p.t + dt / p.dur);
    const f = p.t, u = 1 - f;
    const nx = u * u * p.fx + 2 * u * f * p.cx + f * f * p.tx;
    const ny = u * u * p.fy + 2 * u * f * p.cy + f * f * p.ty + Math.sin(f * 18) * 6 * u;
    if (Math.hypot(nx - a.x, ny - a.y) > 0.5) a.ang = Math.atan2(ny - a.y, nx - a.x);
    a.x = nx; a.y = ny;
    return p.t >= 1;
  }
  function updateActor(a, dt) {
    a.t += dt;
    a.cool = Math.max(0, a.cool - dt);
    const sp = a.sp, how = a.pl.how;
    const ok = avail(sp);
    const d = dist(lens.x, lens.y, a.x, a.y);
    const calm = state.speed < CALM;
    if (how === "wait") {
      if (!ok) { a.st = "away"; return; }
      if (a.st === "hidden" || a.st === "away") {
        const near = dist(lens.x, lens.y, a.pl.spot[0], a.pl.spot[1]) < 150;
        if (near && calm && !state.overlay) { a.waitT += dt; state.waiting = a; }
        else a.waitT = Math.max(0, a.waitT - dt * 2);
        if (a.waitT >= a.pl.wait) { a.waitT = 0; arrive(a); }
      } else if (a.st === "arriving") { a.flap = 1; if (followPath(a, dt)) { a.st = "landed"; a.ang = sp.id === "dragonfly" ? -0.25 : -Math.PI / 2 + (sp.id === "honey-bee" ? 0.4 : 0); } }
      else if (a.st === "leaving") { if (followPath(a, dt)) { a.st = "away"; a.waitT = 0; } }
      else if (a.st === "landed") {
        if (sp.id === "honey-bee") { a.ang += Math.sin(a.t * 1.3) * dt * 1.2; }
      }
    } else if (how === "rustle") {
      if (!ok) { a.out = false; return; }
      if (a.hop) {
        const h = a.hop;
        h.t = Math.min(1, h.t + dt / h.dur);
        const f = h.t;
        const nx = lerp(h.fx, h.tx, f), ny = lerp(h.fy, h.ty, f) - Math.sin(f * Math.PI) * h.arc;
        a.ang = Math.atan2(ny - a.y, nx - a.x) || a.ang;
        a.x = nx; a.y = ny;
        if (f >= 1) { a.hop = null; a.ang = sp.id === "grasshopper" ? (h.tx > h.fx ? -0.2 : Math.PI + 0.2) : -Math.PI / 2; }
      } else if (a.out && sp.id === "lady-beetle") {
        a.ang += Math.sin(a.t * 0.9) * dt * 1.5;
        const s = a.pl.spots[a.spotI];
        a.x = s[0] + Math.cos(a.t * 0.35) * 8; a.y = s[1] + Math.sin(a.t * 0.35) * 5;
      }
    } else if (how === "under") {
      a.startle = Math.max(0, a.startle - dt);
      if (a.run) {
        const dx = a.run.tx - a.x, dy = a.run.ty - a.y, l = Math.hypot(dx, dy);
        a.ang = Math.atan2(dy, dx);
        if (l < 6) {
          a.x = a.run.tx; a.y = a.run.ty;
          a.cover = a.run.to; a.hx = a.x; a.hy = a.y;
          a.run = null; a.startle = 1.2; a.told = false;
        } else { const v = Math.min(l, 260 * dt); a.x += dx / l * v; a.y += dy / l * v; }
        return;
      }
      if (!shown(a)) return;
      if (sp.id === "pill-bug") {
        if (d < 70) a.curlT = 4;
        a.curlT = Math.max(0, a.curlT - dt);
        a.curl += ((a.curlT > 0 ? 1 : 0) - a.curl) * Math.min(1, dt * 5);
        if (a.curl < 0.2 && a.curlT <= 0) wander(a, dt, 4, 26);
        if (a.curlT > 0 && a.curl > 0.5) sayOnce("roll", "It rolled into a ball! Pill bugs do that to protect themselves and keep from drying out.", 4800);
      } else if (sp.id === "ant") wander(a, dt, 16, 40);
      else if (sp.id === "centipede" && a.startle <= 0) wander(a, dt, 10, 30);
    } else if (how === "watch") {
      if (!ok) return;
      if (!a.revealed) {
        if (d < 110 && calm) a.watch += dt; else a.watch = Math.max(0, a.watch - dt);
        if (a.watch > 2.6) { a.revealed = true; a.t = 0; say("There! It turned its head to look at you. That's a praying mantis, hiding in plain sight.", 5200); }
      }
    } else if (how === "web") {
      a.shakeT = Math.max(0, a.shakeT - dt);
    } else if (how === "glow") {
      if (!ok) return;
      a.blink -= dt;
      if (a.blink < 0) { a.lit = 0.7; a.blink = 2 + Math.random() * 2.6; }
      a.lit = Math.max(0, a.lit - dt);
      a.dim = Math.max(0, a.dim - dt);
      a.vx += (Math.random() - 0.5) * 30 * dt; a.vy += (Math.random() - 0.5) * 20 * dt;
      const sMax = a.dim > 0 ? 80 : 18;
      const sp2 = Math.hypot(a.vx, a.vy);
      if (sp2 > sMax) { a.vx *= sMax / sp2; a.vy *= sMax / sp2; }
      if (a.x < 1760) a.vx += 20 * dt; if (a.x > 3060) a.vx -= 20 * dt;
      if (a.y < 250) a.vy += 14 * dt; if (a.y > 440) a.vy -= 14 * dt;
      a.x += a.vx * dt; a.y += a.vy * dt - (a.lit > 0 ? 26 * dt : 0);
      if (Math.abs(a.vx) > 2) a.ang = a.vx > 0 ? -0.4 : Math.PI + 0.4;
    } else if (how === "light") {
      const on = ok && state.porch;
      if (!on) { if (a.st === "landed" || a.st === "circling") leave(a); if (a.st === "leaving") { if (followPath(a, dt)) a.st = "away"; } return; }
      if (a.st === "hidden" || a.st === "away") { if (state.porchT > 2.4) arrive(a); }
      else if (a.st === "arriving") { if (followPath(a, dt)) { a.st = "landed"; a.ang = -Math.PI / 2; } }
      else if (a.st === "leaving") { if (followPath(a, dt)) a.st = "away"; }
      else if (a.st === "circling") {
        const ang = a.t * 2.2;
        const nx = LAMP.x + Math.cos(ang) * 60, ny = LAMP.y + Math.sin(ang) * 30;
        a.ang = Math.atan2(ny - a.y, nx - a.x); a.x = nx; a.y = ny;
        if (a.t > 3) arrive(a, true);
      }
    } else if (how === "chirp") {
      if (!ok) return;
      a.silent = Math.max(0, a.silent - dt);
      if (a.silent <= 0) {
        a.chirpT -= dt;
        a.chirping = Math.max(0, a.chirping - dt);
        if (a.chirpT < 0) {
          a.chirpT = 0.9 + Math.random() * 0.2; a.chirping = 0.25;
          if (d < 600) sfx.chirp(clamp(1 - d / 600, 0.15, 1));
          parts.push({ x: a.x + 6, y: a.y - 14, vx: 6, vy: -22, t: 0, life: 1.1, c: "#fff3a8", r: 8, k: "note" });
        }
      }
    } else if (how === "shine") {
      if (!ok) return;
      if (a.run) {
        const dx = a.run.tx - a.x, dy = a.run.ty - a.y, l = Math.hypot(dx, dy);
        a.ang = Math.atan2(dy, dx);
        if (l < 4) { a.run = null; a.told = false; } else { const v = Math.min(l, 170 * dt); a.x += dx / l * v; a.y += dy / l * v; }
      }
      if (d < 170 && state.night) sayOnce("eyes", "See those sparkles? Eyes shining back in the flashlight! Hold the light steady on them.", 5200);
    }
  }
  function wander(a, dt, speed, range) {
    a.ang += (Math.random() - 0.5) * dt * 7;
    const dx = a.x - a.hx, dy = a.y - a.hy;
    if (Math.hypot(dx, dy * 2) > range) a.ang = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 0.6;
    a.x += Math.cos(a.ang) * speed * dt;
    a.y += Math.sin(a.ang) * speed * dt * 0.5;
  }

  function updateCam(dt) {
    const before = cam.x;
    const maxX = Math.max(0, WORLD_W - vw);
    if (state.travel != null) {
      cam.x += (state.travel - cam.x) * Math.min(1, dt * 5);
      if (Math.abs(state.travel - cam.x) < 2) { cam.x = state.travel; state.travel = null; }
      if (!pointer.active) lens.x += cam.x - before;
    } else if (pointer.active) {
      const m = Math.min(70, vw * 0.12);
      if (pointer.sx < m) cam.x -= (m - pointer.sx) / m * 420 * dt;
      else if (pointer.sx > vw - m) cam.x += (pointer.sx - (vw - m)) / m * 420 * dt;
    } else {
      const lsx = lens.x - cam.x;
      if (lsx < vw * 0.28) cam.x -= (vw * 0.28 - lsx) * Math.min(1, dt * 6);
      else if (lsx > vw * 0.72) cam.x += (lsx - vw * 0.72) * Math.min(1, dt * 6);
    }
    cam.x = clamp(cam.x, 0, maxX);
    if (pointer.active) {
      lens.x = cam.x + pointer.sx;
      lens.y = pointer.sy - (pointer.touch ? 78 : 0);
    }
    lens.x = clamp(lens.x, 10, WORLD_W - 10);
    lens.y = clamp(lens.y, 20, VH - 12);
  }

  function update(dt) {
    state.time += dt;
    state.dark += ((state.night ? 1 : 0) - state.dark) * Math.min(1, dt * (reduced ? 10 : 2.2));
    state.shake = Math.max(0, (state.shake || 0) - dt);
    parts.forEach(function (p) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k !== "note" && p.k !== "bang") p.vy += 160 * dt; });
    for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].life) parts.splice(i, 1);
    covers.forEach(function (c) { c.a += ((c.open ? 1 : 0) - c.a) * Math.min(1, dt * 9); });
    Object.keys(regions).forEach(function (k) { regions[k].shake = Math.max(0, regions[k].shake - dt * 1.4); });
    WEB.shake = Math.max(0, WEB.shake - dt * 0.6);
    if (state.overlay) {
      state.overlay.t += dt;
      if (state.overlay.t > overlayLength(state.overlay) + 3.2) closeOverlay();
      return;
    }
    // lens movement from keys
    const k = state.keys;
    const kx = (k.r ? 1 : 0) - (k.l ? 1 : 0), ky = (k.d ? 1 : 0) - (k.u ? 1 : 0);
    if (kx || ky) {
      state.kv = Math.min(1, state.kv + dt * 1.1);
      const sp = k.shift ? 55 : 60 + state.kv * 240;
      const l = Math.hypot(kx, ky);
      lens.x += kx / l * sp * dt; lens.y += ky / l * sp * dt;
    } else state.kv = 0;
    updateCam(dt);
    const v = dist(lens.x, lens.y, lens.px, lens.py) / Math.max(dt, 0.001);
    state.speed += (Math.min(v, 900) - state.speed) * Math.min(1, dt * 9);
    const lvx = (lens.x - lens.px) / Math.max(dt, 0.001);
    lens.px = lens.x; lens.py = lens.y;
    if (state.night && state.porch) state.porchT += dt;
    // rustle by wiggling
    const r = regionAt(lens.x, lens.y);
    Object.keys(regions).forEach(function (key) {
      const g = regions[key];
      if (g === r && Math.abs(lvx) > 140) {
        g.energy += Math.abs(lvx) * dt;
        g.shake = Math.max(g.shake, 0.35);
      }
      g.energy = Math.max(0, g.energy - dt * 120);
      if (g.energy > 330 && state.time - g.last > 1.2) rustle(g);
    });
    // area hints
    const area = AREAS.find((ar) => lens.x >= ar.x1 && lens.x < ar.x2);
    if (area && area.id !== state.area) {
      state.area = area.id;
      const key = area.id + (state.night ? "-n" : "-d");
      const txt = area.both || (state.night ? area.night : area.day);
      if (!state.hinted[key] && txt && state.time > 3) { state.hinted[key] = 1; say(txt, 5200); }
    }
    state.waiting = null;
    actors.forEach(function (a) { updateActor(a, dt); });
    // scare check
    if (state.speed > FAST) {
      actors.forEach(function (a) {
        if (!shown(a) || !a.pl.skit) return;
        if (a.pl.how === "watch" && a.revealed) return;
        if (dist(lens.x, lens.y, a.x, a.y) < a.pl.skit) scare(a);
      });
    }
    // inspection
    let best = null, bd = 1e9;
    actors.forEach(function (a) {
      if (!inspectable(a)) return;
      const dd = dist(lens.x, lens.y, a.x, a.y);
      const reach = INSPECT_R + a.art.size * 0.25;
      if (dd < reach && dd < bd) { best = a; bd = dd; }
      if (dd > 90) a.told = false;
    });
    if (best && state.found.has(best.sp.id)) {
      if (!best.told && state.speed < CALM) { best.told = true; small("✓ " + best.sp.name + " is already in your field journal.", 1900); }
      best = null;
    }
    if (best !== state.target) { state.target = best; state.meter = 0; }
    if (best) {
      if (state.speed < CALM) {
        const before = state.meter;
        state.meter = Math.min(1, state.meter + dt / 1.7);
        if (Math.floor(before * 6) !== Math.floor(state.meter * 6)) sfx.tick(state.meter);
        if (state.meter >= 1) { const a = best; state.target = null; collect(a); }
      } else state.meter = Math.max(0, state.meter - dt * 1.4);
    } else state.meter = Math.max(0, state.meter - dt * 2);
    updateHud();
  }
  let lastWord = "";
  function updateHud() {
    const s = state.speed;
    const word = s < 14 ? "Still" : s < CALM ? "Calm" : s < FAST ? "Careful" : "Too fast!";
    movesFill.style.transform = "scaleX(" + clamp(s / (FAST * 1.4), 0.03, 1).toFixed(3) + ")";
    if (word !== lastWord) {
      lastWord = word;
      movesWord.textContent = word;
      moves.dataset.level = word === "Too fast!" ? "fast" : word === "Careful" ? "careful" : "calm";
    }
  }

  /* ---------- drawing helpers ---------- */
  const INK = "rgba(20,24,16,.85)";
  function E(x, y, rx, ry, fill, stroke, rot, lw) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }
  function mix(c1, c2, f) {
    const a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    const r = Math.round(((a >> 16) & 255) * (1 - f) + ((b >> 16) & 255) * f);
    const g = Math.round(((a >> 8) & 255) * (1 - f) + ((b >> 8) & 255) * f);
    const bl = Math.round((a & 255) * (1 - f) + (b & 255) * f);
    return "rgb(" + r + "," + g + "," + bl + ")";
  }
  function line(x1, y1, x2, y2, col, w) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }

  /* ---------- animal sprites (dorsal view, head toward +x, 1 unit = body length) ---------- */
  const HL = "#ffcf2e";
  function hlRing(x, y, rx, ry, o) {
    if (!o.hl) return;
    ctx.save();
    ctx.globalAlpha = 0.6 + Math.sin(o.time * 8) * 0.3;
    ctx.strokeStyle = HL; ctx.lineWidth = o.lw * 3.2;
    ctx.beginPath(); ctx.ellipse(x, y, rx + o.lw * 3, ry + o.lw * 3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  function leg(pts, col, lw, hl) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = hl ? HL : col; ctx.lineWidth = hl ? lw * 1.8 : lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
  }
  function drawAnimal(A, o) {
    if (A.type === "insect") return drawInsect(A, o);
    if (A.type === "spider") return drawSpider(A, o);
    if (A.type === "isopod") return drawIsopod(A, o);
    return drawCentipede(A, o);
  }
  function drawInsect(A, o) {
    const H = A.head, T = A.thorax, B = A.abdomen, lw = o.lw, t = o.time;
    const geo = { head: [H[0], 0, H[1], H[2]], thorax: [T[0], 0, T[1], T[2]], abdomen: [B[0], 0, B[1], B[2]], feetA: [], feetB: [], ants: [] };
    const wingAlpha = o.ghost ? 0.3 : 1;
    // wings under the body
    if (A.wings === "butterfly" || A.wings === "luna") drawBigWings(A, o, wingAlpha);
    if (A.wings === "dragonfly") {
      ctx.save(); ctx.globalAlpha *= o.ghost ? 0.5 : 1;
      [[T[0] + 0.03, -0.12], [T[0] - 0.05, 0.1]].forEach(function (w, i) {
        [-1, 1].forEach(function (s) {
          const flick = o.flap < 1 ? Math.sin(t * 60 + i) * 0.4 : 0;
          ctx.save(); ctx.translate(w[0], s * T[2] * 0.6); ctx.rotate(s * (Math.PI / 2 + w[1]) + flick * s);
          E(A.span * 0.5, 0, A.span * 0.5, i ? 0.075 : 0.06, "rgba(225,240,255,.42)", "rgba(90,110,140,.7)", 0, lw * 0.6);
          line(0.02, 0, A.span * 0.95, 0, "rgba(90,110,140,.6)", lw * 0.5);
          E(A.span * 0.85, 0, 0.03, 0.02, "#3a2a1a", null);
          ctx.restore();
        });
      });
      ctx.restore();
    }
    // legs
    const dirs = [-0.8, -1.6, -2.35], lens2 = [0.85, 1, 1.15], bendF = [0.45, 0, -0.45];
    for (let i = 0; i < 3; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const rx = T[0] + T[1] * [0.5, 0, -0.5][i], ry = s * T[2] * 0.7;
        let len = A.leg * lens2[i] * (A.tinyFront && i === 0 ? 0.4 : 1);
        const wig = o.moving ? Math.sin(t * 16 + (i % 2 ? 0 : Math.PI) + (s > 0 ? Math.PI : 0)) * 0.22 * o.moving : 0;
        const a0 = dirs[i] + wig;
        let knee, foot;
        if (A.jump && i === 2) {
          len = A.leg * 1.8;
          knee = [rx - len * 0.62, s * (T[2] + len * 0.2)];
          foot = [knee[0] + len * 0.35, knee[1] + s * len * 0.12];
          ctx.save(); ctx.globalAlpha *= 1;
          leg([[rx, ry], knee], A.legCol, lw * 2.6, o.hl === "legs");
          leg([knee, foot], A.legCol, lw, o.hl === "legs");
          ctx.restore();
        } else if (A.rapt && i === 0) {
          knee = [rx + len * 0.75, s * (T[2] + len * 0.12)];
          foot = [rx + len * 0.32, s * (T[2] + len * 0.05)];
          leg([[rx, ry], knee], A.legCol, lw * 2.2, o.hl === "legs");
          leg([knee, foot], A.legCol, lw * 1.3, o.hl === "legs");
        } else {
          knee = [rx + Math.cos(a0) * len * 0.45, s * (-Math.sin(a0)) * -len * 0.45 * -1 + ry];
          knee = [rx + Math.cos(a0) * len * 0.45, ry + s * Math.abs(Math.sin(a0)) * len * 0.45];
          const a1 = a0 + bendF[i];
          foot = [knee[0] + Math.cos(a1) * len * 0.6, knee[1] + s * Math.abs(Math.sin(a1)) * len * 0.6];
          leg([[rx, ry], knee, foot], A.legCol, lw, o.hl === "legs");
        }
        (s < 0 ? geo.feetA : geo.feetB).push(foot);
      }
    }
    // abdomen
    ctx.save();
    if (A.petiole) E(B[0] + B[1] + 0.03, 0, 0.04, 0.035, A.thorax[3], INK, 0, lw * 0.6);
    E(B[0], 0, B[1], B[2], B[3], INK, 0, lw * 0.7);
    if (A.stripes) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(B[0], 0, B[1], B[2], 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = A.stripes;
      for (let i = 0; i < 3; i++) ctx.fillRect(B[0] - B[1] * 0.7 + i * B[1] * 0.45, -B[2], B[1] * 0.18, B[2] * 2);
      ctx.restore();
    }
    if (A.glow) {
      const on = o.lit;
      E(B[0] - B[1] * 0.72, 0, B[1] * 0.28, B[2] * 0.8, on ? "#f8ff9a" : "#d9d27a", INK, 0, lw * 0.5);
    }
    if (o.hl === "abdomen") hlRing(B[0], 0, B[1], B[2], o);
    ctx.restore();
    // thorax and head
    E(T[0], 0, T[1], T[2], T[3], INK, 0, lw * 0.7);
    if (A.dots) for (let i = 0; i < 4; i++) E(T[0] - 0.06 + i * 0.04, (i % 2 ? 1 : -1) * T[2] * 0.4, 0.012, 0.012, "#fff", null);
    if (A.pron && A.wings === "elytra" && !A.glow) { E(T[0] - 0.01, -T[2] * 0.55, T[1] * 0.4, T[2] * 0.22, "#f4f4f4", null); E(T[0] - 0.01, T[2] * 0.55, T[1] * 0.4, T[2] * 0.22, "#f4f4f4", null); }
    if (A.glow) { E(T[0], 0, T[1] * 0.45, T[2] * 0.35, "#1a1a1a", null); ctx.strokeStyle = "#f2dc6a"; ctx.lineWidth = lw * 0.8; ctx.beginPath(); ctx.ellipse(T[0], 0, T[1], T[2], 0, 0, Math.PI * 2); ctx.stroke(); }
    if (o.hl === "thorax") hlRing(T[0], 0, T[1], T[2], o);
    E(H[0], 0, H[1], H[2], H[3], INK, 0, lw * 0.7);
    if (A.bigEyes) { E(H[0] + 0.01, -H[2] * 0.5, H[1] * 0.9, H[2] * 0.62, "#3e78b8", INK, 0, lw * 0.5); E(H[0] + 0.01, H[2] * 0.5, H[1] * 0.9, H[2] * 0.62, "#3e78b8", INK, 0, lw * 0.5); }
    else { E(H[0] + H[1] * 0.15, -H[2] * 0.72, H[1] * 0.38, H[2] * 0.3, "#111", null); E(H[0] + H[1] * 0.15, H[2] * 0.72, H[1] * 0.38, H[2] * 0.3, "#111", null); }
    if (o.hl === "head") hlRing(H[0], 0, H[1], H[2], o);
    // wings over the body
    if (A.wings === "bee") {
      ctx.save(); ctx.globalAlpha *= o.ghost ? 0.35 : 1;
      const fl = o.flap < 1 ? 0.5 + Math.sin(t * 70) * 0.5 : 0;
      [-1, 1].forEach(function (s) {
        E(T[0] - 0.16, s * (0.16 + fl * 0.12), 0.25, 0.085, "rgba(225,238,255,.55)", "rgba(80,90,110,.6)", s * (0.35 + fl * 0.6), lw * 0.5);
        E(T[0] - 0.2, s * 0.1, 0.17, 0.06, "rgba(225,238,255,.45)", "rgba(80,90,110,.5)", s * 0.2, lw * 0.5);
      });
      ctx.restore();
    } else if (A.wings === "folded") {
      ctx.save(); ctx.globalAlpha *= o.ghost ? 0.3 : 0.95;
      [-1, 1].forEach(function (s) {
        ctx.beginPath(); ctx.moveTo(T[0] - T[1] * 0.4, s * 0.015); ctx.lineTo(T[0] - T[1] * 0.6, s * T[2] * 0.95);
        ctx.quadraticCurveTo(A.tail * 0.6, s * (T[2] * 0.9), A.tail, s * 0.01); ctx.closePath();
        ctx.fillStyle = A.wingCol; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw * 0.5; ctx.stroke();
      });
      ctx.restore();
    } else if (A.wings === "elytra") {
      const fx = A.glow ? B[0] + 0.07 : B[0], frx = A.glow ? B[1] * 0.78 : B[1];
      ctx.save(); ctx.globalAlpha *= o.ghost ? 0.35 : 1;
      [-1, 1].forEach(function (s) {
        ctx.beginPath(); ctx.ellipse(fx, 0, frx, B[2] * 1.02, 0, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : Math.PI * 2);
        ctx.closePath(); ctx.fillStyle = A.elytra; ctx.fill();
        ctx.strokeStyle = A.edge || INK; ctx.lineWidth = lw * (A.edge ? 1 : 0.6); ctx.stroke();
      });
      if (A.spots) {
        [[0.05, 0], [0.1, -0.15], [0.1, 0.15], [-0.12, -0.18], [-0.12, 0.18], [-0.22, -0.07], [-0.22, 0.07]].forEach(function (p) {
          E(B[0] + p[0], p[1], 0.045, 0.045, "#151515", null);
        });
      }
      ctx.restore();
    }
    // antennae
    const bx = H[0] + H[1] * 0.7, by = H[2] * 0.45, L = A.antLen;
    for (let s = -1; s <= 1; s += 2) {
      const sway = Math.sin(t * 3 + s) * 0.06;
      const col = o.hl === "ant" ? HL : A.legCol, w = o.hl === "ant" ? lw * 1.6 : lw * 0.8;
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = "round";
      let tip;
      if (A.ant === "elbow") {
        const e = [bx + Math.cos(0.9) * L * 0.4, s * (by + Math.sin(0.9) * L * 0.4)];
        tip = [e[0] + Math.cos(0.25 + sway) * L * 0.6, e[1] + s * Math.sin(0.25 + sway) * L * 0.6];
        ctx.beginPath(); ctx.moveTo(bx, s * by); ctx.lineTo(e[0], e[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      } else if (A.ant === "feather") {
        tip = [bx + Math.cos(0.6) * L, s * (by + Math.sin(0.6) * L)];
        ctx.save(); ctx.translate(bx, s * by); ctx.rotate(s * 0.6);
        E(L * 0.5, 0, L * 0.5, L * 0.17, o.hl === "ant" ? HL : "#cfa66a", INK, 0, lw * 0.4);
        ctx.restore();
      } else {
        const ang = A.ant === "thread" ? 0.45 : 0.55;
        tip = [bx + Math.cos(ang + sway) * L, s * (by + Math.sin(ang + sway) * L)];
        ctx.beginPath(); ctx.moveTo(bx, s * by);
        ctx.quadraticCurveTo(bx + L * 0.5, s * (by + L * 0.05), tip[0], tip[1]); ctx.stroke();
        if (A.ant === "club") E(tip[0], tip[1], 0.03, 0.03, col, null);
      }
      geo.ants.push(tip);
    }
    if (A.cerci) { line(B[0] - B[1], -0.03, B[0] - B[1] - 0.16, -0.08, A.legCol, lw * 0.7); line(B[0] - B[1], 0.03, B[0] - B[1] - 0.16, 0.08, A.legCol, lw * 0.7); }
    geo.feet = geo.feetA.concat(geo.feetB);
    return geo;
  }
  function drawBigWings(A, o, alpha) {
    const T = A.thorax, S = A.span;
    const f = o.flap;
    ctx.save(); ctx.globalAlpha *= alpha;
    [-1, 1].forEach(function (s) {
      ctx.save(); ctx.translate(T[0], 0); ctx.scale(1, s * Math.max(0.12, f));
      if (A.wings === "butterfly") {
        // hind wing
        ctx.beginPath(); ctx.moveTo(-0.05, 0.04);
        ctx.bezierCurveTo(-0.15, S * 0.5, -0.55, S * 0.72, -0.62, S * 0.45);
        ctx.bezierCurveTo(-0.66, S * 0.2, -0.35, 0.05, -0.05, 0.04);
        ctx.fillStyle = "#f08a1c"; ctx.fill(); ctx.strokeStyle = "#151515"; ctx.lineWidth = 0.06; ctx.stroke();
        // fore wing
        ctx.beginPath(); ctx.moveTo(0.05, 0.05);
        ctx.bezierCurveTo(0.25, S * 0.55, 0.32, S * 0.95, 0.1, S);
        ctx.bezierCurveTo(-0.15, S * 0.95, -0.3, S * 0.45, -0.04, 0.05);
        ctx.fillStyle = "#f39a24"; ctx.fill(); ctx.strokeStyle = "#151515"; ctx.lineWidth = 0.07; ctx.stroke();
        ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 0.025;
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 0.06); ctx.lineTo(0.22 - i * 0.12, S * (0.95 - i * 0.08)); ctx.stroke(); }
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-0.06, 0.06); ctx.lineTo(-0.2 - i * 0.15, S * (0.62 - i * 0.08)); ctx.stroke(); }
        ctx.fillStyle = "#fff";
        for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0.18 - i * 0.07, S * (0.97 - i * 0.02), 0.022, 0, 6.3); ctx.fill(); }
      } else {
        ctx.beginPath(); ctx.moveTo(-0.05, 0.04);
        ctx.bezierCurveTo(-0.2, S * 0.55, -0.45, S * 0.6, -0.55, S * 0.45);
        ctx.quadraticCurveTo(-0.85, S * 0.5, -1.05 - Math.sin(o.time * 2) * 0.03, S * 0.32);
        ctx.quadraticCurveTo(-0.7, S * 0.3, -0.35, 0.06);
        ctx.closePath(); ctx.fillStyle = "#c3eaa8"; ctx.fill(); ctx.strokeStyle = "rgba(60,80,40,.7)"; ctx.lineWidth = 0.035; ctx.stroke();
        E(-0.32, S * 0.4, 0.06, 0.07, "#f5e3a0", "#7a4a3a", 0, 0.02);
        ctx.beginPath(); ctx.moveTo(0.05, 0.05);
        ctx.bezierCurveTo(0.22, S * 0.5, 0.3, S * 0.9, 0.12, S);
        ctx.bezierCurveTo(-0.1, S * 0.9, -0.25, S * 0.45, -0.04, 0.05);
        ctx.fillStyle = "#cdf0b2"; ctx.fill(); ctx.strokeStyle = "rgba(60,80,40,.7)"; ctx.lineWidth = 0.035; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.06, 0.06); ctx.bezierCurveTo(0.22, S * 0.5, 0.3, S * 0.9, 0.12, S);
        ctx.strokeStyle = "#8a5a6a"; ctx.lineWidth = 0.06; ctx.stroke();
        E(0.06, S * 0.55, 0.05, 0.06, "#f5e3a0", "#7a4a3a", 0, 0.02);
      }
      ctx.restore();
    });
    ctx.restore();
  }
  function drawSpider(A, o) {
    const C = A.ceph, B = A.abdomen, lw = o.lw, t = o.time;
    const geo = { ceph: [C[0], 0, C[1], C[2]], abdomen: [B[0], 0, B[1], B[2]], feetA: [], feetB: [], ants: [] };
    const dirs = [-0.55, -1.2, -1.95, -2.55], lens2 = [1, 0.9, 0.85, 1], bend = [0.55, 0.25, -0.25, -0.5];
    for (let i = 0; i < 4; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const wig = o.moving ? Math.sin(t * 14 + i * 1.7 + (s > 0 ? Math.PI : 0)) * 0.18 * o.moving : 0;
        const a0 = dirs[i] + wig, len = A.leg * lens2[i];
        const root = [C[0] + Math.cos(a0) * C[1] * 0.75, s * Math.abs(Math.sin(a0)) * C[2] * 0.8];
        const knee = [root[0] + Math.cos(a0) * len * 0.42, root[1] + s * Math.abs(Math.sin(a0)) * len * 0.42];
        const a1 = a0 + bend[i];
        const foot = [knee[0] + Math.cos(a1) * len * 0.62, knee[1] + s * Math.abs(Math.sin(a1)) * len * 0.62];
        leg([root, knee, foot], A.legCol, lw * 1.1, o.hl === "legs");
        if (A.band && o.hl !== "legs") {
          ctx.save(); ctx.setLineDash([len * 0.1, len * 0.12]);
          leg([root, knee, foot], A.band, lw * 0.9, false);
          ctx.restore();
        }
        (s < 0 ? geo.feetA : geo.feetB).push(foot);
      }
    }
    // pedipalps
    [-1, 1].forEach(function (s) { leg([[C[0] + C[1] * 0.8, s * 0.04], [C[0] + C[1] + 0.06, s * 0.08], [C[0] + C[1] + 0.1, s * 0.05]], A.legCol, lw * 0.9, false); });
    E(B[0], 0, B[1], B[2], B[3], INK, 0, lw * 0.7);
    if (A.pattern === "garden") {
      ctx.save(); ctx.beginPath(); ctx.ellipse(B[0], 0, B[1], B[2], 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "#151515"; ctx.fillRect(B[0] - B[1], -B[2] * 0.28, B[1] * 2, B[2] * 0.56);
      for (let i = 0; i < 4; i++) E(B[0] - B[1] * 0.55 + i * B[1] * 0.35, 0, 0.022, 0.022, "#fff", null);
      for (let i = 0; i < 3; i++) { E(B[0] - B[1] * 0.4 + i * B[1] * 0.4, -B[2] * 0.62, 0.04, 0.05, "#151515", null); E(B[0] - B[1] * 0.4 + i * B[1] * 0.4, B[2] * 0.62, 0.04, 0.05, "#151515", null); }
      ctx.restore();
    } else if (A.pattern === "wolf") {
      ctx.strokeStyle = "#3a2716"; ctx.lineWidth = lw;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(B[0] + 0.05 - i * 0.1, -B[2] * 0.5); ctx.lineTo(B[0] - 0.02 - i * 0.1, 0); ctx.lineTo(B[0] + 0.05 - i * 0.1, B[2] * 0.5); ctx.stroke(); }
      if (A.babies && !o.ghost) {
        seed = 77;
        for (let i = 0; i < 16; i++) E(B[0] + (rand() - 0.5) * B[1] * 1.5, (rand() - 0.5) * B[2] * 1.5, 0.028, 0.024, "#c8ad84", "rgba(40,25,10,.6)", 0, lw * 0.3);
      }
    }
    if (o.hl === "abdomen") hlRing(B[0], 0, B[1], B[2], o);
    E(C[0], 0, C[1], C[2], C[3], INK, 0, lw * 0.7);
    if (A.pattern === "wolf") E(C[0], 0, C[1] * 0.9, C[2] * 0.25, "#a88660", null);
    if (A.pattern === "garden") { ctx.fillStyle = "rgba(255,255,255,.6)"; E(C[0], 0, C[1] * 0.6, C[2] * 0.5, "rgba(255,255,255,.5)", null); }
    const ey = A.pattern === "wolf";
    for (let i = 0; i < 4; i++) E(C[0] + C[1] * (ey ? 0.55 : 0.75), (i - 1.5) * C[2] * 0.22, ey ? 0.018 : 0.014, ey ? 0.018 : 0.014, "#111", null);
    if (ey) { E(C[0] + C[1] * 0.78, -C[2] * 0.18, 0.03, 0.03, "#111", null); E(C[0] + C[1] * 0.78, C[2] * 0.18, 0.03, 0.03, "#111", null); }
    if (o.hl === "ceph") hlRing(C[0], 0, C[1], C[2], o);
    geo.feet = geo.feetA.concat(geo.feetB);
    return geo;
  }
  function drawIsopod(A, o) {
    const lw = o.lw, t = o.time;
    const geo = { head: [0.44, 0, 0.08, 0.13], body: [-0.02, 0, 0.42, 0.28], feetA: [], feetB: [], ants: [] };
    if (o.curl > 0.5 && !o.ghost) {
      E(0, 0, 0.3, 0.3, A.col, INK, 0, lw * 0.8);
      ctx.strokeStyle = "rgba(30,30,40,.6)"; ctx.lineWidth = lw * 0.6;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 0.3, 0.3, 0, -1.2 + i * 0.05, 1.2 + i * 0.05); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i * 0.1, -0.29); ctx.quadraticCurveTo(i * 0.1 + 0.05, 0, i * 0.1, 0.29); ctx.stroke(); }
      E(-0.08, -0.1, 0.08, 0.05, "rgba(255,255,255,.25)", null);
      geo.feet = [];
      return geo;
    }
    for (let i = 0; i < 7; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const x = 0.3 - i * 0.095, wig = o.moving ? Math.sin(t * 18 + i * 0.9 + (s > 0 ? 1 : 0)) * 0.03 : 0;
        const foot = [x + wig - 0.03, s * 0.36];
        leg([[x, s * 0.2], [x + 0.01, s * 0.3], foot], "#4a4c55", lw * 0.8, o.hl === "legs");
        (s < 0 ? geo.feetA : geo.feetB).push(foot);
      }
    }
    E(-0.02, 0, 0.42, 0.28, A.col, INK, 0, lw * 0.8);
    ctx.strokeStyle = "rgba(30,30,40,.55)"; ctx.lineWidth = lw * 0.6;
    for (let i = 0; i < 7; i++) { const x = 0.3 - i * 0.1; ctx.beginPath(); ctx.moveTo(x, -0.27 * Math.sqrt(1 - Math.pow((x + 0.02) / 0.43, 2))); ctx.lineTo(x, 0.27 * Math.sqrt(1 - Math.pow((x + 0.02) / 0.43, 2))); ctx.stroke(); }
    E(-0.15, -0.1, 0.12, 0.04, "rgba(255,255,255,.18)", null);
    if (o.hl === "body") hlRing(-0.02, 0, 0.42, 0.28, o);
    E(0.44, 0, 0.08, 0.13, "#5c5e66", INK, 0, lw * 0.7);
    if (o.hl === "head") hlRing(0.44, 0, 0.08, 0.13, o);
    for (let s = -1; s <= 1; s += 2) {
      const tip = [0.66, s * 0.2];
      leg([[0.5, s * 0.06], [0.58, s * 0.15], tip], o.hl === "ant" ? HL : "#4a4c55", o.hl === "ant" ? lw * 1.6 : lw * 0.9, false);
      geo.ants.push(tip);
    }
    geo.feet = geo.feetA.concat(geo.feetB);
    return geo;
  }
  function drawCentipede(A, o) {
    const lw = o.lw, t = o.time, n = 15;
    const geo = { head: [0.5, 0, 0.05, 0.05], body: [0, 0, 0.45, 0.06], feetA: [], feetB: [], ants: [] };
    const segs = [];
    for (let i = 0; i < n; i++) segs.push([0.42 - i * 0.062, Math.sin(t * 9 * (o.moving || 0.3) + i * 0.7) * 0.02 * (o.moving ? 1 : 0.4)]);
    for (let i = 0; i < n; i++) {
      for (let s = -1; s <= 1; s += 2) {
        const sg = segs[i];
        const last = i === n - 1;
        const len = A.leg * (last ? 2 : 1 + i * 0.02);
        const a0 = -1.85 - i * 0.03 + (o.moving ? Math.sin(t * 22 + i * 0.8 + (s > 0 ? 1.5 : 0)) * 0.15 : 0) + (last ? -0.9 : 0);
        const knee = [sg[0] + Math.cos(a0) * len * 0.45, sg[1] + s * (0.03 + Math.abs(Math.sin(a0)) * len * 0.45)];
        const a1 = a0 - 0.45;
        const foot = [knee[0] + Math.cos(a1) * len * 0.62, knee[1] + s * Math.abs(Math.sin(a1)) * len * 0.62];
        leg([[sg[0], sg[1] + s * 0.03], knee, foot], "#a88d62", lw * 0.7, o.hl === "legs");
        (s < 0 ? geo.feetA : geo.feetB).push(foot);
      }
    }
    for (let i = n - 1; i >= 0; i--) {
      const sg = segs[i];
      E(sg[0], sg[1], 0.036, 0.05, A.col, INK, 0, lw * 0.5);
      E(sg[0], sg[1], 0.03, 0.012, A.stripe, null);
    }
    if (o.hl === "body") hlRing(0, 0, 0.46, 0.07, o);
    E(0.5, 0, 0.05, 0.05, "#9e8358", INK, 0, lw * 0.6);
    if (o.hl === "head") hlRing(0.5, 0, 0.05, 0.05, o);
    for (let s = -1; s <= 1; s += 2) {
      const tip = [1.0, s * (0.2 + Math.sin(t * 3 + s) * 0.03)];
      ctx.beginPath(); ctx.moveTo(0.54, s * 0.02); ctx.quadraticCurveTo(0.75, s * 0.04, tip[0], tip[1]);
      ctx.strokeStyle = o.hl === "ant" ? HL : "#a88d62"; ctx.lineWidth = o.hl === "ant" ? lw * 1.4 : lw * 0.6; ctx.stroke();
      geo.ants.push(tip);
    }
    geo.feet = geo.feetA.concat(geo.feetB);
    return geo;
  }
  function drawActor(a, inLens) {
    const A = a.art, how = a.pl.how;
    let alpha = 1;
    if (how === "watch" && !a.revealed) alpha = 0.32 + clamp(a.watch / 2.6, 0, 1) * 0.4;
    if (how === "rustle" && a.out && a.sp.id === "lady-beetle" && a.hop) alpha = Math.min(1, a.hop.t * 2);
    const flying = (how === "wait" && a.st !== "landed") || (how === "light" && a.st !== "landed") || (how === "rustle" && a.hop && a.sp.id === "lady-beetle") || how === "glow";
    let flap = 1;
    if (a.sp.id === "monarch" || a.sp.id === "luna-moth") flap = flying ? Math.abs(Math.cos(a.t * 14)) : 0.75 + Math.sin(a.t * 1.5) * 0.25;
    else if (flying) flap = 0;
    const moving = how === "under" ? (a.run ? 1.4 : a.curl > 0.3 ? 0 : 0.7) : how === "shine" && a.run ? 1.4 : how === "rustle" && a.sp.id === "lady-beetle" && !a.hop ? 0.4 : 0;
    ctx.save();
    ctx.translate(a.x, a.y);
    let ang = a.ang;
    if (how === "web" && a.shakeT > 0) ctx.translate(Math.sin(state.time * 40) * 3, 0);
    if (how === "watch" && a.revealed) ang += Math.sin(a.t * 0.8) * 0.05;
    ctx.rotate(ang);
    ctx.scale(A.size, A.size);
    ctx.globalAlpha = alpha;
    const o = { time: a.t, lw: Math.max(0.035, (inLens ? 0.6 : 0.9) / A.size), flap, moving, lit: a.lit > 0, curl: a.curl, ghost: false };
    if (how === "watch" && !a.revealed) { ctx.globalAlpha = alpha; }
    drawAnimal(A, o);
    ctx.restore();
  }

  /* ---------- scenery ---------- */
  function hillY(x) { return 250 - 24 * Math.sin(x * 0.0021) - 18 * Math.sin(x * 0.0053 + 1.3); }
  function drawSky(x1, x2) {
    const dk = state.dark;
    const g = ctx.createLinearGradient(0, 0, 0, 380);
    g.addColorStop(0, mix("#7cc6f2", "#060b22", dk));
    g.addColorStop(1, mix("#e3f5ff", "#1d2b55", dk));
    ctx.fillStyle = g; ctx.fillRect(x1, -20, x2 - x1, 400);
    if (dk > 0.05) {
      ctx.fillStyle = "#fff";
      stars.forEach(function (s) {
        const x = cam.x * 0.92 + s.x * vw * 1.1;
        if (x < x1 || x > x2) return;
        ctx.globalAlpha = dk * (0.5 + Math.sin(state.time * 2 + s.p) * 0.4);
        ctx.fillRect(x, s.y * 260, s.s, s.s);
      });
      ctx.globalAlpha = dk;
      const mx = cam.x * 0.9 + vw * 0.78;
      E(mx, 70, 26, 26, "#f6f1d8", null);
      E(mx - 9, 64, 6, 5, "rgba(200,190,160,.6)", null);
      ctx.globalAlpha = 1;
    }
    if (dk < 0.95) {
      ctx.globalAlpha = 1 - dk;
      const sx = cam.x * 0.9 + vw * 0.82;
      E(sx, 70, 46, 46, "rgba(255,240,170,.35)", null);
      E(sx, 70, 30, 30, "#ffe27a", null);
      [[0.25, 60], [0.55, 100], [0.95, 52]].forEach(function (c, i) {
        const cx = cam.x * 0.8 + ((c[0] * vw + state.time * 6 + i * 300) % (vw + 300)) - 150;
        E(cx, c[1], 46, 16, "rgba(255,255,255,.9)", null); E(cx + 26, c[1] - 9, 28, 16, "rgba(255,255,255,.9)", null); E(cx - 24, c[1] - 4, 24, 12, "rgba(255,255,255,.9)", null);
      });
      ctx.globalAlpha = 1;
    }
    // hills
    ctx.beginPath(); ctx.moveTo(x1, 380);
    for (let x = x1; x <= x2 + 40; x += 40) ctx.lineTo(x, hillY(x * 0.6 + cam.x * 0.4));
    ctx.lineTo(x2 + 40, 380); ctx.closePath();
    ctx.fillStyle = mix("#8cc26a", "#16263a", state.dark); ctx.fill();
    for (let x = Math.floor(x1 / 150) * 150; x < x2 + 150; x += 150) {
      const y = hillY(x * 0.6 + cam.x * 0.4);
      E(x + 40, y - 12, 26, 22, mix("#5f9a48", "#122032", state.dark), null);
    }
  }
  function drawFence(x1, x2) {
    const top = 214, base = 368;
    ctx.fillStyle = mix("#c79a62", "#3a3a48", state.dark * 0.6);
    const s0 = Math.max(452, Math.floor(x1 / 32) * 32);
    for (let x = s0; x < Math.min(x2 + 32, WORLD_W); x += 32) {
      ctx.beginPath(); ctx.moveTo(x + 1, base); ctx.lineTo(x + 1, top + 10); ctx.lineTo(x + 15, top); ctx.lineTo(x + 29, top + 10); ctx.lineTo(x + 29, base); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(90,60,30,.35)"; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.fillStyle = "rgba(110,75,40,.5)";
    const fx = Math.max(452, x1);
    ctx.fillRect(fx, 250, Math.max(0, x2 - fx), 8); ctx.fillRect(fx, 330, Math.max(0, x2 - fx), 8);
  }
  function drawLawn(x1, x2) {
    const g = ctx.createLinearGradient(0, 360, 0, 540);
    g.addColorStop(0, "#86c55c"); g.addColorStop(1, "#4e9a3a");
    ctx.fillStyle = g; ctx.fillRect(x1, 362, x2 - x1, 190);
    ctx.strokeStyle = "rgba(40,90,30,.55)"; ctx.lineWidth = 1.2;
    tufts.forEach(function (t) {
      if (t.x < x1 - 10 || t.x > x2 + 10) return;
      const s = t.s * (0.6 + (t.y - 360) / 180);
      ctx.beginPath(); ctx.moveTo(t.x - 3 * s, t.y - 6 * s); ctx.lineTo(t.x, t.y); ctx.lineTo(t.x + 3 * s, t.y - 7 * s); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + 0.5, t.y - 8 * s); ctx.stroke();
    });
  }
  function drawHouse(x1) {
    if (x1 > 540) return;
    const nightGlow = state.dark;
    ctx.fillStyle = "#cfe0ea"; ctx.fillRect(-10, 40, 460, 410);
    ctx.strokeStyle = "rgba(90,120,140,.35)"; ctx.lineWidth = 1.5;
    for (let y = 52; y < 445; y += 16) { ctx.beginPath(); ctx.moveTo(-10, y); ctx.lineTo(450, y); ctx.stroke(); }
    ctx.fillStyle = "#f4f4f0"; ctx.fillRect(440, 40, 14, 410); ctx.fillRect(-10, 30, 470, 14);
    // window
    ctx.fillStyle = "#fff"; ctx.fillRect(32, 140, 104, 124);
    ctx.fillStyle = mix("#9fd0ec", "#ffd77a", nightGlow); ctx.fillRect(40, 148, 88, 108);
    ctx.fillStyle = "#fff"; ctx.fillRect(82, 148, 4, 108); ctx.fillRect(40, 200, 88, 4);
    // door
    ctx.fillStyle = "#f4f4f0"; ctx.fillRect(164, 214, 96, 232);
    ctx.fillStyle = "#3f6f8a"; ctx.fillRect(172, 222, 80, 222);
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(182, 234, 60, 70); ctx.fillRect(182, 316, 60, 110);
    E(242, 340, 4, 4, "#e2c06a", null);
    // light switch
    ctx.fillStyle = "#fafaf6"; ctx.fillRect(SWITCH.x - 8, SWITCH.y - 13, 16, 26);
    ctx.strokeStyle = "#9aa"; ctx.lineWidth = 1; ctx.strokeRect(SWITCH.x - 8, SWITCH.y - 13, 16, 26);
    ctx.fillStyle = "#ddd"; ctx.fillRect(SWITCH.x - 3, state.porch ? SWITCH.y - 8 : SWITCH.y, 6, 8);
    if (state.night && !state.porch) { ctx.strokeStyle = "rgba(255,230,120," + (0.5 + Math.sin(state.time * 4) * 0.4) + ")"; ctx.lineWidth = 2; ctx.strokeRect(SWITCH.x - 12, SWITCH.y - 17, 24, 34); }
    // porch light
    ctx.fillStyle = "#2c2c2c"; ctx.fillRect(LAMP.x - 3, LAMP.y - 26, 6, 12); ctx.fillRect(LAMP.x - 14, LAMP.y - 16, 28, 5);
    ctx.fillStyle = state.porch ? "#fff6c2" : "#e8eef0"; ctx.fillRect(LAMP.x - 10, LAMP.y - 11, 20, 26);
    ctx.strokeStyle = "#2c2c2c"; ctx.lineWidth = 2.5; ctx.strokeRect(LAMP.x - 10, LAMP.y - 11, 20, 26);
    ctx.fillStyle = "#2c2c2c"; ctx.fillRect(LAMP.x - 13, LAMP.y + 15, 26, 4);
    // deck + steps
    ctx.fillStyle = "#a8774a"; ctx.fillRect(-10, 446, 480, 30);
    ctx.fillStyle = "#8d5f38"; ctx.fillRect(-10, 470, 480, 8);
    ctx.strokeStyle = "rgba(60,35,15,.35)"; ctx.lineWidth = 1;
    for (let x = 0; x < 470; x += 40) { ctx.beginPath(); ctx.moveTo(x, 446); ctx.lineTo(x, 470); ctx.stroke(); }
    ctx.fillStyle = "#a8774a"; ctx.fillRect(470, 462, 40, 14); ctx.fillRect(470, 478, 60, 14);
    ctx.fillStyle = "#8d5f38"; ctx.fillRect(470, 474, 40, 4); ctx.fillRect(470, 490, 60, 4);
    // pot
    ctx.fillStyle = "#c0623a"; ctx.beginPath(); ctx.moveTo(380, 446); ctx.lineTo(420, 446); ctx.lineTo(414, 410); ctx.lineTo(386, 410); ctx.closePath(); ctx.fill();
    E(400, 396, 22, 16, "#4f9a3a", null); E(388, 386, 12, 12, "#5fae45", null); E(412, 388, 12, 12, "#5fae45", null);
  }
  function drawFlowers(x1, x2) {
    if (x2 < 540 || x1 > 1100) return;
    E(822, 488, 270, 26, "#6b4a2e", null);
    E(822, 482, 262, 18, "#7d5836", null);
    const w = Math.sin(state.time * 1.5) * (reduced ? 0 : 3);
    milkweed.forEach(function (m, i) {
      const tx = m[0] + w * 0.8, ty = m[1];
      line(m[0], 484, tx, ty, "#5e8f3a", 4);
      for (let k = 0; k < 4; k++) {
        const y = 470 - k * ((484 - ty) / 4.6);
        const lx = lerp(m[0], tx, (484 - y) / (484 - ty));
        E(lx - 14, y, 16, 6, "#6aa548", "rgba(40,80,30,.5)", -0.3, 1); E(lx + 14, y - 4, 16, 6, "#6aa548", "rgba(40,80,30,.5)", 0.3, 1);
      }
      for (let k = 0; k < 14; k++) { const a = k * 0.45, r = 4 + (k % 3) * 4; E(tx + Math.cos(a) * r, ty - 4 + Math.sin(a) * r * 0.6, 3.4, 3.4, k % 2 ? "#e98bb8" : "#d76aa0", null); }
      if (i === 1) E(tx, ty - 4, 18, 10, "rgba(255,180,220,.15)", null);
    });
    coneflowers.forEach(function (c, i) {
      const tx = c[0] + w * (i % 2 ? 1 : -0.7), ty = c[1];
      line(c[0], 486, tx, ty + 6, "#5a8c38", 3);
      E(c[0] - 8, 470, 12, 5, "#5f9a40", null, -0.5); E(c[0] + 9, 460, 12, 5, "#5f9a40", null, 0.5);
      for (let k = 0; k < 12; k++) {
        const a = k / 12 * Math.PI * 2;
        ctx.save(); ctx.translate(tx, ty); ctx.rotate(a);
        E(14, 3, 11, 4, k % 2 ? "#e47fb1" : "#d966a3", null);
        ctx.restore();
      }
      E(tx, ty - 3, 9, 8, "#b5561f", "#7b3410", 0, 1.2);
      for (let k = 0; k < 6; k++) E(tx - 4 + (k % 3) * 4, ty - 7 + Math.floor(k / 3) * 4, 1.2, 1.2, "#e3913e", null);
    });
  }
  function drawCovers(x1, x2) {
    covers.forEach(function (c) {
      if (c.x + c.w < x1 - 120 || c.x - c.w > x2 + 120) return;
      // damp patch under the cover
      if (c.a > 0.02) {
        ctx.globalAlpha = Math.min(1, c.a * 1.5);
        E(c.x, c.y - 6, c.w * 0.5, c.h * 0.34, "#5a3d22", null);
        E(c.x, c.y - 6, c.w * 0.42, c.h * 0.26, "#73502f", null);
        ctx.fillStyle = "#2a1a0e";
        for (let i = 0; i < 6; i++) E(c.x - c.w * 0.3 + i * c.w * 0.12, c.y - 8 + (i % 2) * 6, 2.5, 1.5, "#24160b", null);
        if (c.kind === "log") { ctx.strokeStyle = "#e8d9c0"; ctx.lineWidth = 1; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(c.x - 70 + i * 34, c.y - 4); ctx.lineTo(c.x - 52 + i * 34, c.y - 12); ctx.stroke(); } }
        ctx.globalAlpha = 1;
      }
    });
  }
  function drawCoverTops(x1, x2) {
    covers.forEach(function (c) {
      if (c.x + c.w < x1 - 150 || c.x - c.w > x2 + 150) return;
      if (c.kind === "rock") {
        ctx.save();
        ctx.translate(c.x + c.w / 2, c.y);
        ctx.rotate(c.a * 1.75);
        ctx.translate(-c.w / 2 + c.a * 10, c.a * 4);
        const under = c.a > 0.5;
        ctx.beginPath(); ctx.moveTo(c.pts[0][0], c.pts[0][1]);
        c.pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
        ctx.closePath();
        const g = ctx.createLinearGradient(0, -c.h, 0, 0);
        g.addColorStop(0, under ? "#6d5a45" : "#a9a9a2"); g.addColorStop(1, under ? "#4a3a2a" : "#7a7a74");
        ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "rgba(40,40,40,.6)"; ctx.lineWidth = 2; ctx.stroke();
        if (!under) { E(-c.w * 0.15, -c.h * 0.7, c.w * 0.18, c.h * 0.12, "rgba(255,255,255,.25)", null); E(c.w * 0.18, -c.h * 0.35, 6, 4, "rgba(80,120,60,.6)", null); }
        else { for (let i = 0; i < 5; i++) E(-c.w * 0.3 + i * c.w * 0.14, -c.h * 0.3 - (i % 2) * 8, 3, 2, "#2e2215", null); }
        ctx.restore();
      } else {
        const ox = c.a * 92, oy = c.a * 10, r = c.h / 2;
        const x0 = c.x - c.w / 2 + ox, cy = c.y - r + oy;
        ctx.fillStyle = "#7a5534"; ctx.fillRect(x0, cy - r, c.w, r * 2);
        ctx.strokeStyle = "rgba(40,25,10,.6)"; ctx.lineWidth = 2; ctx.strokeRect(x0, cy - r, c.w, r * 2);
        ctx.strokeStyle = "rgba(45,28,12,.55)"; ctx.lineWidth = 2;
        const roll = c.a * 40;
        for (let i = 0; i < 9; i++) {
          const yy = cy - r + ((i * 14 + roll) % (r * 2));
          ctx.beginPath(); ctx.moveTo(x0 + 6, yy); ctx.bezierCurveTo(x0 + c.w * 0.3, yy - 4, x0 + c.w * 0.6, yy + 4, x0 + c.w - 4, yy); ctx.stroke();
        }
        E(x0 + 40, cy - r + 6, 30, 7, "rgba(90,140,60,.85)", null);
        E(x0 + c.w, cy, r * 0.42, r, "#c79a68", "rgba(40,25,10,.6)", 0, 2);
        ctx.strokeStyle = "rgba(110,70,35,.6)"; ctx.lineWidth = 1.2;
        for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x0 + c.w, cy, r * 0.42 * k / 4, r * k / 4, 0, 0, Math.PI * 2); ctx.stroke(); }
      }
    });
  }
  function drawGrass(x1, x2, front) {
    if (x2 < 1780 || x1 > 2240) return;
    const r = regions.grass;
    blades.forEach(function (b) {
      if ((b.y >= 494) !== front) return;
      if (b.x < x1 - 60 || b.x > x2 + 60) return;
      const sway = (reduced ? 0 : Math.sin(state.time * 1.6 + b.x * 0.02) * 0.07) + r.shake * Math.sin(state.time * 32 + b.x) * 0.3 + b.lean;
      const tx = b.x + Math.sin(sway) * b.h, ty = b.y - Math.cos(sway) * b.h;
      ctx.beginPath(); ctx.moveTo(b.x - b.w / 2, b.y);
      ctx.quadraticCurveTo(b.x + (tx - b.x) * 0.3, b.y - b.h * 0.55, tx, ty);
      ctx.quadraticCurveTo(b.x + (tx - b.x) * 0.3 + 1, b.y - b.h * 0.5, b.x + b.w / 2, b.y);
      ctx.closePath();
      ctx.fillStyle = front ? (b.c > 0.5 ? "#4f9334" : "#5ea53b") : (b.c > 0.5 ? "#6aaa45" : "#7ab84f");
      ctx.fill();
      if (b.c > 0.8 && !front) E(tx, ty, 3, 7, "#b9a66a", null, sway);
    });
  }
  function drawShrub(x1, x2) {
    if (x2 < 2230 || x1 > 2640) return;
    const sh = regions.shrub.shake;
    line(2340, 480, 2330, 420, "#6b4a2e", 6); line(2360, 480, 2385, 410, "#6b4a2e", 5);
    leaves.forEach(function (l) {
      const ox = sh * Math.sin(state.time * 30 + l.x) * 4;
      ctx.save(); ctx.translate(l.x + ox, l.y); ctx.rotate(l.rot + (reduced ? 0 : Math.sin(state.time + l.x) * 0.05));
      E(0, 0, 11 * l.s, 6 * l.s, l.c > 0.66 ? "#3f8a35" : l.c > 0.33 ? "#4d9a3e" : "#5aab48", "rgba(20,60,20,.35)", 0, 1);
      ctx.restore();
    });
    roses.forEach(function (p, i) {
      const ox = sh * Math.sin(state.time * 30 + i) * 4;
      E(p[0] + ox, p[1], 10, 9, i % 2 ? "#d8344a" : "#e25672", "#8a1a2a", 0, 1.2);
      ctx.strokeStyle = "#8a1a2a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0] + ox, p[1], 4.5, 0, 5); ctx.stroke();
    });
  }
  function drawWeb(x1, x2) {
    if (x2 < 2440 || x1 > 2640) return;
    line(2618, 486, 2618, 226, "#8a6a42", 5);
    const sx = WEB.shake * Math.sin(state.time * 40) * 3;
    ctx.save(); ctx.translate(sx, 0);
    ctx.strokeStyle = state.dark > 0.5 ? "rgba(220,230,255,.45)" : "rgba(255,255,255,.75)";
    ctx.lineWidth = 0.8;
    const cx = WEB.x, cy = WEB.y, R = WEB.r;
    const anchors = [[2444, 270], [2616, 236], [2616, 410], [2452, 420]];
    anchors.forEach(function (p) { line(cx, cy, p[0], p[1], ctx.strokeStyle, 0.8); });
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, ctx.strokeStyle, 0.7); }
    for (let r = 10; r < R; r += 6) {
      ctx.beginPath();
      for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(cx, cy - 46);
    for (let y = -40; y <= 46; y += 6) ctx.lineTo(cx + (y % 12 === 0 ? -4 : 4), cy + y);
    ctx.stroke();
    if (state.dark < 0.5) { ctx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 4; i++) { const a = state.time * 0.3 + i * 1.6; ctx.fillRect(cx + Math.cos(a) * (20 + i * 9), cy + Math.sin(a) * (20 + i * 9), 2, 2); } }
    ctx.restore();
  }
  function drawPond(x1, x2) {
    if (x2 < 2620 || x1 > 3040) return;
    E(2832, 492, 190, 44, "#6b5a3a", null);
    const g = ctx.createLinearGradient(0, 452, 0, 532);
    g.addColorStop(0, mix("#4f9ec7", "#14284a", state.dark * 0.5)); g.addColorStop(1, mix("#2d6f99", "#0b1a33", state.dark * 0.5));
    E(2832, 492, 178, 37, g, null);
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) { const r = ((state.time * 12 + i * 20) % 80); ctx.globalAlpha = 1 - r / 80; ctx.beginPath(); ctx.ellipse(2880, 496, r, r * 0.25, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 1;
    [[2780, 500], [2900, 482], [2840, 514]].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], 16, 6, 0, 0.3, Math.PI * 2 - 0.1); ctx.lineTo(p[0], p[1]); ctx.fillStyle = "#5aa848"; ctx.fill(); });
    E(2900, 478, 5, 4, "#f4b3d0", null);
  }
  function drawCattails(x1, x2) {
    if (x2 < 2640 || x1 > 3040) return;
    cattails.forEach(function (c, i) {
      const sw = reduced ? 0 : Math.sin(state.time * 1.3 + i) * 2;
      line(c[0], 500, c[0] + sw, c[1] - 10, "#6b8f3a", 3);
      E(c[0] + sw * 0.8, c[1] + 18, 5, 16, "#6b3f22", "rgba(40,20,10,.6)", 0, 1);
      ctx.beginPath(); ctx.moveTo(c[0] - 4, 500); ctx.quadraticCurveTo(c[0] - 20, 420, c[0] - 24 + sw, c[1] + 40); ctx.strokeStyle = "#7aa548"; ctx.lineWidth = 3; ctx.stroke();
    });
  }
  function drawTree(x1, x2, canopyLayer) {
    if (x2 < 2900) return;
    if (!canopyLayer) {
      ctx.fillStyle = "#6e4f33";
      ctx.beginPath(); ctx.moveTo(3110, -20); ctx.lineTo(3206, -20); ctx.lineTo(3214, 440); ctx.quadraticCurveTo(3240, 488, 3270, 496); ctx.lineTo(3050, 496); ctx.quadraticCurveTo(3090, 488, 3104, 440); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(40,25,12,.45)"; ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(3120 + i * 13, 10); ctx.bezierCurveTo(3115 + i * 13, 160, 3128 + i * 13, 300, 3118 + i * 13, 470); ctx.stroke(); }
      E(3160, 330, 9, 14, "#2e1e10", null);
      // branch + low twig for the mantis
      ctx.strokeStyle = "#6e4f33"; ctx.lineCap = "round";
      ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(3120, 170); ctx.quadraticCurveTo(3030, 150, 2950, 110); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(3112, 300); ctx.quadraticCurveTo(3060, 280, 3004, 238); ctx.stroke();
      [[3010, 236], [3036, 252], [3070, 270], [3020, 268], [3056, 236], [2996, 254]].forEach(function (p, i) {
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(i * 1.1);
        E(0, 0, 16, 8, i % 2 ? "#5aa848" : "#6cb853", "rgba(20,60,20,.4)", 0, 1); ctx.restore();
      });
    } else {
      canopy.forEach(function (c) {
        if (c.x + c.r < x1 || c.x - c.r > x2) return;
        E(c.x, c.y, c.r, c.r * 0.8, c.c > 0.5 ? "#3f8a35" : "#4d9a3e", null);
        E(c.x - c.r * 0.3, c.y - c.r * 0.3, c.r * 0.4, c.r * 0.3, "rgba(140,210,110,.25)", null);
      });
    }
  }
  function drawForeground(x1, x2) {
    pebbles.forEach(function (p) { if (p.x < x1 - 10 || p.x > x2 + 10) return; E(p.x, p.y, p.r * 1.3, p.r, p.c > 0.5 ? "#b9b2a4" : "#9c9586", null); });
  }
  function drawParts(x1, x2) {
    parts.forEach(function (p) {
      if (p.x < x1 - 40 || p.x > x2 + 40) return;
      const f = 1 - p.t / p.life;
      ctx.globalAlpha = Math.max(0, f);
      if (p.k === "spark") { E(p.x, p.y, p.r, p.r, p.c, null); }
      else if (p.k === "leaf") { E(p.x, p.y, p.r * 1.6, p.r * 0.8, p.c, null, p.t * 6 + p.rot); }
      else if (p.k === "dirt") { E(p.x, p.y, p.r, p.r, p.c, null); }
      else if (p.k === "note") { ctx.fillStyle = p.c; ctx.font = "bold 14px 'Nunito Sans', sans-serif"; ctx.fillText("♪", p.x, p.y); }
      else if (p.k === "bang") { ctx.fillStyle = p.c; ctx.font = "900 20px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", p.x, p.y); ctx.textAlign = "start"; }
      ctx.globalAlpha = 1;
    });
  }
  function drawWorld(x1, x2, inLens) {
    drawSky(x1, x2);
    drawFence(x1, x2);
    drawLawn(x1, x2);
    drawHouse(x1);
    drawPond(x1, x2);
    drawTree(x1, x2, false);
    drawFlowers(x1, x2);
    drawCovers(x1, x2);
    actors.forEach(function (a) { if (a.pl.how === "under" && shown(a) && a.x > x1 - 40 && a.x < x2 + 40) drawActor(a, inLens); });
    drawCoverTops(x1, x2);
    drawWeb(x1, x2);
    drawGrass(x1, x2, false);
    drawShrub(x1, x2);
    actors.forEach(function (a) {
      if (a.pl.how === "under" || !shown(a)) return;
      if (a.x < x1 - 80 || a.x > x2 + 80) return;
      if (a.pl.how === "glow" && !inLens) return;
      drawActor(a, inLens);
    });
    drawGrass(x1, x2, true);
    drawCattails(x1, x2);
    drawTree(x1, x2, true);
    drawForeground(x1, x2);
    drawParts(x1, x2);
  }

  /* ---------- night ---------- */
  function drawNight(W, H) {
    const dk = state.dark;
    if (dk < 0.02) return;
    const k = mask.width / vw;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.globalCompositeOperation = "source-over";
    mctx.clearRect(0, 0, mask.width, mask.height);
    mctx.fillStyle = "rgba(3,7,24," + (0.86 * dk) + ")";
    mctx.fillRect(0, 0, mask.width, mask.height);
    mctx.globalCompositeOperation = "destination-out";
    function hole(x, y, r, a) {
      const g = mctx.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * k);
      g.addColorStop(0, "rgba(0,0,0," + a + ")"); g.addColorStop(0.55, "rgba(0,0,0," + a * 0.8 + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
      mctx.fillStyle = g; mctx.beginPath(); mctx.arc(x * k, y * k, r * k, 0, Math.PI * 2); mctx.fill();
    }
    hole(lens.x - cam.x, lens.y, 175, 1);
    if (state.porch) hole(LAMP.x - cam.x, LAMP.y + 40, 250, 0.85);
    if (cam.x < 200) { mctx.fillStyle = "rgba(0,0,0,.5)"; mctx.fillRect((40 - cam.x) * k, 148 * k, 88 * k, 108 * k); }
    actors.forEach(function (a) { if (a.pl.how === "glow" && a.lit > 0) hole(a.x - cam.x, a.y, 30, 0.6); });
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(mask, 0, 0, W, H);
  }
  function drawGlows() {
    const dk = state.dark;
    ctx.setTransform(scale, 0, 0, scale, -cam.x * scale, 0);
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    if (state.porch) {
      const g = ctx.createRadialGradient(LAMP.x, LAMP.y, 0, LAMP.x, LAMP.y, 80);
      g.addColorStop(0, "rgba(255,240,170," + (0.25 + dk * 0.55) + ")"); g.addColorStop(1, "rgba(255,240,170,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(LAMP.x, LAMP.y, 80, 0, Math.PI * 2); ctx.fill();
      if (dk > 0.3) decorMoths.forEach(function (m) {
        const a = state.time * m.s + m.p;
        const x = LAMP.x + Math.cos(a) * m.r, y = LAMP.y + Math.sin(a * 1.3) * m.r * 0.5;
        const f = Math.abs(Math.sin(state.time * 20 + m.h));
        E(x, y, 4, 2 + f * 3, "rgba(230,220,200," + dk * 0.8 + ")", null);
      });
    }
    actors.forEach(function (a) {
      if (!avail(a.sp)) return;
      if (a.pl.how === "glow") {
        const on = a.lit > 0 ? Math.sin(a.lit / 0.7 * Math.PI) : 0;
        const tail = [a.x - Math.cos(a.ang) * 4, a.y - Math.sin(a.ang) * 4];
        if (on > 0.02) {
          const g = ctx.createRadialGradient(tail[0], tail[1], 0, tail[0], tail[1], 22);
          g.addColorStop(0, "rgba(230,255,120," + on * dk + ")"); g.addColorStop(1, "rgba(200,255,90,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tail[0], tail[1], 22, 0, Math.PI * 2); ctx.fill();
          E(tail[0], tail[1], 2.2, 2.2, "rgba(250,255,200," + on * dk + ")", null);
        }
      } else if (a.pl.how === "shine" && state.night) {
        const d = dist(lens.x, lens.y, a.x, a.y);
        if (d < 190) {
          const f = (1 - d / 190) * dk * (0.7 + Math.sin(state.time * 9) * 0.3);
          const ex = a.x + Math.cos(a.ang) * 4, ey = a.y + Math.sin(a.ang) * 4;
          [-1, 1].forEach(function (s) {
            const px = ex - Math.sin(a.ang) * s * 2.2, py = ey + Math.cos(a.ang) * s * 2.2;
            const g = ctx.createRadialGradient(px, py, 0, px, py, 7);
            g.addColorStop(0, "rgba(190,255,200," + f + ")"); g.addColorStop(1, "rgba(120,255,160,0)");
            ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
          });
        }
      }
    });
    ctx.restore();
    // fireflies' bodies (dim) and cricket notes stay visible on top of the dark
    actors.forEach(function (a) {
      if (a.pl.how === "glow" && avail(a.sp) && a.x > cam.x - 40 && a.x < cam.x + vw + 40) drawActor(a, false);
    });
  }

  /* ---------- lens ---------- */
  function drawLens() {
    const lsx = lens.x - cam.x, lsy = lens.y;
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.beginPath(); ctx.arc(lsx, lsy, LENS_R, 0, Math.PI * 2); ctx.clip();
    const z = scale * ZOOM;
    ctx.setTransform(z, 0, 0, z, (lsx - lens.x * ZOOM) * scale, (lsy - lens.y * ZOOM) * scale);
    const rw = LENS_R / ZOOM + 30;
    drawWorld(lens.x - rw, lens.x + rw, true);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (state.dark > 0.02) {
      const g = ctx.createRadialGradient(lsx, lsy, LENS_R * 0.3, lsx, lsy, LENS_R);
      g.addColorStop(0, "rgba(255,240,200," + 0.06 * state.dark + ")"); g.addColorStop(1, "rgba(3,7,24," + 0.55 * state.dark + ")");
      ctx.fillStyle = g; ctx.fillRect(lsx - LENS_R, lsy - LENS_R, LENS_R * 2, LENS_R * 2);
    }
    ctx.restore();
    // frame and handle
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.translate(lsx, lsy);
    ctx.save(); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#6b3f22"; ctx.strokeStyle = "#2b1a0e"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(LENS_R + 4, -9, 74, 18, 8) : ctx.rect(LENS_R + 4, -9, 74, 18); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#c9a54a"; ctx.fillRect(LENS_R, -7, 10, 14);
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, LENS_R + 3, 0, Math.PI * 2); ctx.strokeStyle = "#232323"; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, LENS_R + 3, 0, Math.PI * 2); ctx.strokeStyle = "#c9a54a"; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, LENS_R - 8, -2.6, -1.7); ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 4; ctx.stroke();
    // crosshair dot
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill();
    // inspect meter
    if (state.target || state.meter > 0) {
      const steady = state.speed < CALM;
      ctx.beginPath(); ctx.arc(0, 0, LENS_R + 3, -Math.PI / 2, -Math.PI / 2 + state.meter * Math.PI * 2);
      ctx.strokeStyle = steady ? "#ffd23f" : "#ff5a4f"; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.stroke();
      ctx.font = "800 13px 'Nunito Sans', sans-serif"; ctx.textAlign = "center";
      const txt = steady ? "Inspecting… hold steady" : "Too shaky! Hold still";
      const w = ctx.measureText(txt).width + 16;
      const ty = lsy > VH - 110 ? -LENS_R - 22 : LENS_R + 22;
      ctx.fillStyle = "rgba(20,24,16,.78)"; ctx.fillRect(-w / 2, ty - 11, w, 20);
      ctx.fillStyle = steady ? "#ffe680" : "#ffb0a8"; ctx.fillText(txt, 0, ty + 4);
      ctx.textAlign = "start";
    }
    // waiting quietly ring
    const wa = state.waiting;
    if (wa && wa.waitT > 0.15) {
      const f = clamp(wa.waitT / wa.pl.wait, 0, 1);
      ctx.beginPath(); ctx.arc(0, 0, LENS_R - 6, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
      ctx.strokeStyle = "rgba(126,224,129,.9)"; ctx.lineWidth = 4; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = "800 12px 'Nunito Sans', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(20,40,20,.75)"; ctx.fillRect(-62, -LENS_R - 26, 124, 18);
      ctx.fillStyle = "#c9ffc0"; ctx.fillText("Waiting quietly…", 0, -LENS_R - 13);
      ctx.textAlign = "start";
    }
    ctx.restore();
  }

  /* ---------- minimap ---------- */
  function drawMap() {
    const m = mapRect();
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = "rgba(20,30,16,.6)";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(m.x - 4, m.y - 4, m.w + 8, m.h + 8, 10) : ctx.rect(m.x - 4, m.y - 4, m.w + 8, m.h + 8); ctx.fill();
    ctx.font = "13px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    AREAS.forEach(function (ar, i) {
      const x = m.x + ar.x1 / WORLD_W * m.w, w = (ar.x2 - ar.x1) / WORLD_W * m.w;
      ctx.fillStyle = i % 2 ? "rgba(120,180,90,.35)" : "rgba(150,200,110,.35)";
      ctx.fillRect(x, m.y, w, m.h);
      ctx.fillStyle = "#fff"; ctx.fillText(ar.icon, x + w / 2, m.y + m.h / 2 + 1);
    });
    ctx.strokeStyle = "#ffe680"; ctx.lineWidth = 2;
    ctx.strokeRect(m.x + cam.x / WORLD_W * m.w, m.y - 2, vw / WORLD_W * m.w, m.h + 4);
    ctx.fillStyle = "#ffd23f";
    ctx.beginPath(); ctx.arc(m.x + lens.x / WORLD_W * m.w, m.y + m.h + 1, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- specimen overlay (labeled body parts) ---------- */
  function overlaySteps(A) {
    if (A.type === "insect") {
      const s = [{ part: "head", text: "Head", side: 1 }, { part: "thorax", text: "Thorax", side: -1 }, { part: "abdomen", text: "Abdomen", side: 1 },
        { legs: 6, text: "6 legs, all on the thorax", side: -1 }, { part: "ant", text: "2 antennae", side: 1 }];
      return { steps: s, sum: "INSECT  ·  3 body parts  ·  6 legs  ·  2 antennae" };
    }
    if (A.type === "spider") {
      return { steps: [{ part: "ceph", text: "Cephalothorax (head + chest)", side: 1 }, { part: "abdomen", text: "Abdomen", side: -1 },
        { legs: 8, text: "8 legs", side: 1 }, { none: true, text: "No antennae", side: -1 }], sum: "ARACHNID  ·  2 body parts  ·  8 legs  ·  no antennae" };
    }
    if (A.type === "isopod") {
      return { steps: [{ part: "head", text: "Head", side: 1 }, { part: "body", text: "7 body segments", side: -1 },
        { legs: 14, text: "14 legs (7 pairs)", side: 1 }, { part: "ant", text: "Antennae", side: -1 }], sum: "CRUSTACEAN  ·  14 legs  ·  breathes with gills" };
    }
    return { steps: [{ part: "head", text: "Head", side: 1 }, { part: "body", text: "15 body segments", side: -1 },
      { legs: 30, text: "30 legs: 1 pair per segment", side: 1 }, { part: "ant", text: "Long antennae", side: -1 }], sum: "CENTIPEDE  ·  1 pair of legs on each segment" };
  }
  function stepDur(s) { return s.legs ? s.legs * Math.min(0.2, 2.6 / s.legs) + 0.6 : 0.9; }
  function overlayLength(o) {
    const info = overlaySteps(o.art);
    return 0.5 + info.steps.reduce((t, s) => t + stepDur(s), 0) + 0.4;
  }
  function pill(text, x, y, color, font) {
    ctx.font = font || "800 14px 'Nunito Sans', sans-serif";
    const w = ctx.measureText(text).width + 18;
    const px = clamp(x - w / 2, 6, vw - w - 6);
    ctx.fillStyle = "#fff"; ctx.strokeStyle = color || "#2e5a1c"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px, y - 13, w, 26, 13) : ctx.rect(px, y - 13, w, 26); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d2a12"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, px + 9, y + 1);
    return { x: px, w };
  }
  function drawOverlay() {
    const o = state.overlay, A = o.art, b = o.b, g = GROUPS[b.group];
    const info = overlaySteps(A);
    ctx.save();
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.fillStyle = "rgba(12,22,8," + Math.min(0.62, o.t * 2) + ")"; ctx.fillRect(0, 0, vw, VH);
    const pop = reduced ? 1 : Math.min(1, o.t * 3.2);
    // The pop-in curve starts at exactly 0, and rounding can make it a hair
    // below 0. A negative circle size makes the canvas throw and froze the game.
    const ease = pop < 1 ? Math.max(0.02, 1 + 2.2 * Math.pow(pop - 1, 3) + 1.2 * Math.pow(pop - 1, 2)) : 1;
    const cx = vw / 2, cy = VH * 0.49, R = Math.max(1, Math.min(VH * 0.33, vw * 0.34) * ease);
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = "#fbf6e2"; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = "rgba(90,130,170,.18)"; ctx.lineWidth = 1;
    for (let x = cx - R; x < cx + R; x += 16) line(x, cy - R, x, cy + R, ctx.strokeStyle, 1);
    for (let y = cy - R; y < cy + R; y += 16) line(cx - R, y, cx + R, y, ctx.strokeStyle, 1);
    // timeline
    let tl = o.t - 0.5, cur = null, done = [], legShown = 0;
    for (const s of info.steps) {
      const d = stepDur(s);
      if (tl >= d) { done.push(s); tl -= d; continue; }
      if (tl >= 0) { cur = s; if (s.legs) legShown = Math.min(s.legs, Math.floor(tl / Math.min(0.2, 2.6 / s.legs)) + 1); }
      break;
    }
    const allDone = !cur && done.length === info.steps.length;
    const k = R * A.fit;
    ctx.translate(cx, cy + R * 0.04);
    ctx.rotate(-Math.PI / 2);
    ctx.scale(k, k);
    const hl = cur ? (cur.legs ? "legs" : cur.part) : null;
    const geo = drawAnimal(A, { time: o.t, lw: 2.2 / k, flap: 1, moving: 0.25, lit: true, curl: 0, ghost: true, hl });
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.strokeStyle = "#c9a54a"; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = "#232323"; ctx.lineWidth = 2; ctx.stroke();
    const toS = (p) => [cx + k * p[1], cy + R * 0.04 - k * p[0]];
    // title
    pill("Specimen: " + b.name, cx, cy - R - 18, g.color, "700 17px 'Fredoka', sans-serif");
    // labels
    const shownSteps = done.concat(cur ? [cur] : []);
    shownSteps.forEach(function (s) {
      let anchor;
      if (s.part && s.part !== "ant" && geo[s.part]) anchor = toS(geo[s.part]);
      else if (s.part === "ant" && geo.ants.length) anchor = toS(geo.ants[1] || geo.ants[0]);
      else if (s.legs) anchor = toS(geo.feet[geo.feet.length - 1] || [0, 0]);
      else anchor = toS([A.ceph ? A.ceph[0] + 0.35 : 0.5, 0]);
      const lx = s.side > 0 ? cx + R * 1.02 : cx - R * 1.02;
      const ly = clamp(anchor[1], cy - R + 18, cy + R - 18);
      ctx.strokeStyle = "rgba(30,40,20,.8)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(anchor[0], anchor[1]); ctx.lineTo(lx, ly); ctx.stroke();
      E(anchor[0], anchor[1], 3, 3, "#1d2a12", null);
      pill(s.text, lx, ly, s === cur ? "#d99a00" : g.color);
    });
    // leg counting badges
    const legStep = info.steps.find((s) => s.legs);
    const legsDone = done.indexOf(legStep) >= 0;
    const nBadges = legsDone ? legStep.legs : (cur === legStep ? legShown : 0);
    if (nBadges && legStep.legs <= 14) {
      ctx.font = "800 11px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (let i = 0; i < nBadges; i++) {
        const p = toS(geo.feet[i] || [0, 0]);
        E(p[0], p[1], 9, 9, i === nBadges - 1 && !legsDone ? "#ffcf2e" : "#2e7d4a", "#fff", 0, 1.5);
        ctx.fillStyle = i === nBadges - 1 && !legsDone ? "#1d2a12" : "#fff"; ctx.fillText(String(i + 1), p[0], p[1] + 0.5);
      }
    } else if (nBadges) {
      ctx.font = "800 26px 'Fredoka', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffcf2e"; ctx.strokeStyle = "#1d2a12"; ctx.lineWidth = 4;
      ctx.strokeText(String(nBadges), cx, cy + R * 0.62); ctx.fillText(String(nBadges), cx, cy + R * 0.62);
    }
    if (allDone || (cur && cur.none)) {
      if (allDone) pill(info.sum, cx, cy + R + 22, g.color, "800 14px 'Nunito Sans', sans-serif");
    }
    if (o.t > overlayLength(o) - 0.2) {
      ctx.font = "700 13px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(255,255,255," + (0.6 + Math.sin(o.t * 4) * 0.3) + ")";
      ctx.fillText("Tap or press Space to continue", cx, Math.min(VH - 14, cy + R + 50));
    }
    ctx.restore();
  }

  /* ---------- draw ---------- */
  function draw() {
    const W = canvas.width, H = canvas.height;
    const sh = state.shake > 0 ? Math.sin(state.time * 60) * state.shake * 6 : 0;
    ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sh, 0);
    drawWorld(cam.x - 20, cam.x + vw + 20, false);
    drawNight(W, H);
    drawGlows();
    if (state.started) drawLens();
    drawMap();
    if (state.overlay) drawOverlay();
  }

  /* ---------- loop ---------- */
  let last = 0, visible = true;
  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // One bad frame should never stop the whole game, so keep looping.
    try { update(dt); draw(); } catch (err) { if (window.console) console.error("Bug hunt frame error:", err); }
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
  bNight.setAttribute("aria-pressed", "false");
  renderLog();
  renderGoals(false);
  if (D.bugs.every((b) => state.found.has(b.id))) state.celebrated = true;
  resize();
  if (state.found.size) startBtn.textContent = "Continue the bug hunt (" + state.found.size + " / " + D.bugs.length + " found)";
  window.__bugs = {
    state, lens, cam, actors, covers, regions, update, draw, setNight, use, rustle: (id) => rustle(regions[id]),
    flip: (id) => flipCover(COVER[id]), togglePorch, closeOverlay, shown, inspectable,
    start: function () { startBtn.click(); },
    moveLens: function (x, y) {
      pointer.active = false;
      lens.x = x; lens.y = y; lens.px = x; lens.py = y; state.speed = 0;
      cam.x = clamp(x - vw / 2, 0, Math.max(0, WORLD_W - vw));
    },
    actor: function (id) { return actors.find((a) => a.sp.id === id); },
    step: function (sec, follow) {
      const n = Math.round(sec * 30);
      for (let i = 0; i < n; i++) {
        if (follow) { const a = follow; lens.x = a.x; lens.y = a.y; lens.px = a.x; lens.py = a.y; state.speed = 0; }
        update(1 / 30);
      }
      draw();
    }
  };
})();
