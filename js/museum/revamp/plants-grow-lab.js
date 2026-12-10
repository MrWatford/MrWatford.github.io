/* Greenhouse Grow Lab — the Plant & Botany Gallery wing activity.
   Students plant a pea, a bean, two sunflowers, fern spores, and a pine seed in
   clear glass pots, then water them, steer the light, run the time-lapse dial,
   fly a bee between sunflowers, and fill a plant journal with real photos.
   Data (journal pages, facts, photos): js/museum/revamp/plants-data.js
   The greenhouse and plants here are drawings for the game only; the journal
   and the gallery use real photographs.
   Test hook: window.__plants */
(function () {
  "use strict";
  const D = window.GROW_LAB;
  const host = document.getElementById("grow-lab");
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
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  function prog(g, a, b) { return clamp((g - a) / (b - a), 0, 1); }
  function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
  function mix(a, b, t) {
    const x = hex(a), y = hex(b);
    return "rgb(" + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t, 0, 1)))).join(",") + ")";
  }

  /* ---------- plants ---------- */
  const KINDS = ["pea", "bean", "sunflower", "fern", "pine"];
  const INFO = {
    pea: { name: "Pea", seed: "Pea seed", cap: 22, final: "pods popped open" },
    bean: { name: "Bean", seed: "Bean seed", cap: 21, final: "long pods" },
    sunflower: { name: "Sunflower", seed: "Sunflower seeds", cap: 14, final: "seed-filled heads" },
    fern: { name: "Fern", seed: "Fern spores", cap: 16, final: "spores" },
    pine: { name: "Pine", seed: "Pine cone", cap: 14, final: "first needles" }
  };
  const PAGE = {};
  D.pages.forEach(function (p) { PAGE[p.id] = p; });
  const GROUP = {};
  D.groups.forEach(function (g) { GROUP[g.id] = g; });
  const MAIN_PAGES = D.pages.filter((p) => !p.bonus);

  /* ---------- DOM ---------- */
  const wrap = el("div", "dive gl");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage gl-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Greenhouse Grow Lab. Arrow keys move the hand. Space picks up or drops a tool or seed, or taps a plant. L switches the grow lamp, Q and E raise or lower the window shades, and the square bracket keys slow down or speed up time.");
  const ctx = canvas.getContext("2d");

  const counter = el("div", "dive-hud-count gl-count");
  const toast = el("div", "dive-toast gl-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot gl-copilot");
  const copilotImg = el("img");
  copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flash = el("div", "dive-flash");

  const start = el("div", "dive-start gl-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Greenhouse Grow Lab"),
    el("h3", "", "Grow five plants from seed to seed"),
    el("p", "", "Plant a pea, a bean, sunflowers, fern spores, and a pine seed in glass pots so you can watch the roots. Water them, steer the light, spin the time dial, and fly the bee. Every milestone unlocks a page in your plant journal.")
  );
  const keys = el("ul", "dive-keys");
  [["Drag", "Seeds, the watering can, the bee, the X-ray lens, the lamp"], ["Lower", "the watering can over a pot to pour"], ["Arrows + Space", "Move the hand, pick up, drop, tap"], ["[  ]", "Slow down or speed up time"], ["L", "Grow lamp on / off"], ["Q  E", "Left / right window shade"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Open the greenhouse");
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
  const bPlay = ctrl("▶ Run time", "Space on the dial, or [ and ]");
  bPlay.classList.add("dive-btn-snap");
  const bLamp = ctrl("💡 Lamp: off", "L");
  const bLeft = ctrl("🪟 Left shade", "Q");
  const bRight = ctrl("🪟 Right shade", "E");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Grow Lab goals and plant journal");
  side.append(el("h3", "", "Grow Lab goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Plant journal ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Each milestone unlocks a page with a real photo. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start a new greenhouse");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().plantsActivity || {};
  const state = {
    started: false, running: false, time: 0,
    day: Number(saved.day) || 0.3, speed: 0,
    pages: new Set(Array.isArray(saved.pages) ? saved.pages.filter((id) => PAGE[id]) : []),
    flags: Object.assign({ dry: false, wet: false, bend: false }, saved.flags || {}),
    lamp: { on: saved.lampOn != null ? Boolean(saved.lampOn) : false, x: 0.5 },
    shades: { left: 0, right: 1 },
    sound: Boolean(saved.sound), celebrated: Boolean(saved.celebrated),
    coneOpen: Boolean(saved.coneOpen), said: {}, held: null, kb: { x: 480, y: 300, on: false },
    dialDrag: false, dirty: false, saveT: 0, shake: 0
  };
  const sp = saved.plants || [];
  const plants = KINDS.map(function (k, i) {
    const s = sp[i] || {};
    return {
      kind: k, i, planted: Boolean(s.planted), g: Number(s.g) || 0, m: s.m != null ? Number(s.m) : 0.3,
      lean: Number(s.lean) || 0, wilt: 0, soggy: 0, light: 0, lampShare: 0, rate: 0,
      poll: [Number(s.pA) || 0, Number(s.pB) || 0], seeds: [Number(s.sA) || 0, Number(s.sB) || 0],
      podsOpen: Boolean(s.podsOpen), sporesOut: Boolean(s.sporesOut), roots: [], heads: [], pour: 0, spill: 0
    };
  });
  const P = {};
  plants.forEach(function (p) { P[p.kind] = p; });
  let seed = 7;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  plants.forEach(function (p) {
    // a little root tree for each pot: [start fraction along main root, angle, length]
    for (let i = 0; i < 9; i++) p.roots.push([0.15 + rand() * 0.75, (rand() < 0.5 ? -1 : 1) * (0.5 + rand() * 0.6), 0.3 + rand() * 0.5]);
  });

  /* ---------- layout (logical units; the canvas scales to fit) ---------- */
  let vw = 960, vh = 540, scale = 1, L = null;
  function layout() {
    const portrait = vh > vw;
    const o = { portrait, rail: 30, lampY: 92, win: portrait ? 40 : 54 };
    const pot = { wT: 104, wB: 84, h: 94 };
    o.pot = pot;
    let pos;
    if (!portrait) {
      o.bench = [Math.round(vh * 0.69)];
      const k = vw / 960, X = (v) => Math.round(v * k);
      pos = [[X(150), 0], [X(312), 0], [X(480), 0], [X(648), 0], [X(810), 0]];
      const ty = o.bench[0] + 24, th = vh - ty - 8, my = ty + th / 2;
      o.tray = { x: X(70), y: ty, w: X(660), h: th };
      o.homes = { can: [X(126), my], bee: [X(222), my], lens: [X(310), my], pea: [X(404), my], bean: [X(466), my], sunflower: [X(528), my], fern: [X(590), my], pine: [X(656), my] };
      o.dial = { x: X(830), y: my + 2, r: Math.min(52, th / 2 - 4) };
    } else {
      o.bench = [Math.round(vh * 0.40), Math.round(vh * 0.68)];
      const k = vw / 720, X = (v) => Math.round(v * k);
      pos = [[X(130), 0], [X(360), 0], [X(590), 0], [X(250), 1], [X(470), 1]];
      const ty = o.bench[1] + 24, th = vh - ty - 8;
      const r1 = ty + th * 0.27, r2 = ty + th * 0.73;
      o.tray = { x: X(44), y: ty, w: X(480), h: th };
      o.homes = { can: [X(120), r1], bee: [X(240), r1], lens: [X(360), r1], pea: [X(100), r2], bean: [X(184), r2], sunflower: [X(268), r2], fern: [X(352), r2], pine: [X(446), r2] };
      o.dial = { x: X(616), y: ty + th / 2, r: Math.min(60, th / 2 - 8) };
    }
    o.pots = pos.map(function (q) {
      const bench = o.bench[q[1]], rim = bench - pot.h;
      return { x: q[0], rim, bottom: bench - 2, soil: rim + 12, shelf: q[1] };
    });
    o.lampMin = o.win + 40; o.lampMax = vw - o.win - 40;
    return o;
  }

  /* ---------- draggable items ---------- */
  const items = [];
  function addItem(type, extra) {
    const it = Object.assign({ type, x: 0, y: 0, vx: 0, vy: 0, held: false, gone: false, home: true }, extra || {});
    items.push(it);
    return it;
  }
  const can = addItem("can", { tilt: 0 });
  const bee = addItem("bee", { pollen: 0, from: -1, wing: 0, dwell: 0, at: -1, flyHome: false });
  const lens = addItem("lens");
  const seedItems = {};
  KINDS.forEach(function (k) { seedItems[k] = addItem("seed", { kind: k, gone: P[k].planted || (k === "pine" && state.coneOpen) }); });
  const wingSeeds = [];
  function placeHomes() {
    items.forEach(function (it) {
      if (it.held || !it.home) return;
      const h = L.homes[it.type === "seed" ? it.kind : it.type];
      if (h) { it.x = h[0]; it.y = h[1]; }
    });
  }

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
      f.type = "lowpass"; f.frequency.value = freq || 1200; g.gain.value = vol || 0.12;
      src.buffer = buf; src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    plant: function () { noise(0.18, 0.2, 500); tone(140, 0.15, "sine", 0.12, 90); },
    pour: function () { noise(0.25, 0.06, 2400); },
    page: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.22, "triangle", 0.1); }, 110); },
    pop: function () { tone(520, 0.08, "square", 0.05, 900); noise(0.08, 0.15, 3000); },
    buzz: function () { tone(210, 0.18, "sawtooth", 0.025, 240); },
    pollen: function () { tone(1200, 0.1, "sine", 0.06, 1600); },
    click: function () { tone(900, 0.04, "square", 0.03); }
  };

  /* ---------- talking, toasts ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 5200);
  }
  function hint(key, text, ms) {
    if (state.said[key]) return false;
    state.said[key] = true;
    say(text, ms);
    return true;
  }
  const toastQueue = [];
  let toastBusy = false;
  function showToast(node, ms) {
    toastQueue.push([node, ms || 3600]);
    if (!toastBusy) nextToast();
  }
  function nextToast() {
    const t = toastQueue.shift();
    if (!t) { toastBusy = false; return; }
    toastBusy = true;
    toast.textContent = "";
    toast.append(t[0]);
    toast.classList.add("is-on");
    setTimeout(function () { toast.classList.remove("is-on"); setTimeout(nextToast, 380); }, t[1]);
  }

  /* ---------- particles ---------- */
  const parts = [];
  function puff(x, y, n, color, o) {
    o = o || {};
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = (o.dir != null ? o.dir : -Math.PI / 2) + (Math.random() - 0.5) * (o.spread || 2.4);
      const v = (o.speed || 90) * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: (o.life || 0.9) * (0.6 + Math.random() * 0.6),
        r: (o.r || 2.4) * (0.6 + Math.random() * 0.8), c: color, grav: o.grav != null ? o.grav : 220, drag: o.drag || 0, kind: o.kind, floor: o.floor });
    }
  }

  /* ---------- light ---------- */
  function daylight() { return clamp(0.5 - 0.62 * Math.cos(2 * Math.PI * (state.day % 1)), 0, 1); }
  function lampPos() { return { x: lerp(L.lampMin, L.lampMax, state.lamp.x), y: L.lampY + 22 }; }
  function lightAt(x, y) {
    const day = daylight(), src = [];
    src.push({ x: -60, y: vh * 0.3, s: 0.95 * day * (1 - state.shades.left) });
    src.push({ x: vw + 60, y: vh * 0.3, s: 0.95 * day * (1 - state.shades.right) });
    const lp = lampPos();
    if (state.lamp.on) src.push({ x: lp.x, y: lp.y, s: 1.25, lamp: true });
    let tot = 0.12 * day, dir = 0, lamp = 0;
    src.forEach(function (s) {
      if (s.s <= 0) return;
      const dx = s.x - x, dy = s.y - y, d = Math.hypot(dx, dy);
      const f = s.s / (1 + (d / (s.lamp ? 330 : 620)) * (d / (s.lamp ? 330 : 620)));
      tot += f; dir += f * dx / Math.max(1, d);
      if (s.lamp) lamp += f;
    });
    return { amount: tot, dir: tot > 0.01 ? dir / tot : 0, lamp: tot > 0.01 ? lamp / tot : 0 };
  }

  /* ---------- geometry of each plant (used by draw, taps, and the bee) ---------- */
  function shoot(p) {
    // how tall the visible shoot is (0 = nothing above the soil)
    const g = p.g, k = p.kind;
    if (!p.planted) return 0;
    if (k === "pea") return ease(prog(g, 2, 17)) * 148 + prog(g, 1.6, 2) * 8;
    if (k === "bean") return g < 3.5 ? prog(g, 1.5, 3.5) * 26 : 26 + ease(prog(g, 3.5, 16)) * 128;
    if (k === "sunflower") return ease(prog(g, 1.6, 13)) * 142 + prog(g, 1.4, 1.6) * 6;
    if (k === "fern") return prog(g, 2.5, 3.5) * 6 + ease(prog(g, 6, 13)) * 82;
    return ease(prog(g, 2.4, 13)) * 46 + prog(g, 2, 2.4) * 6;
  }
  function stemPts(x0, y0, H, lean, droop, n) {
    const pts = [{ x: x0, y: y0, th: 0 }];
    let x = x0, y = y0;
    const sideS = lean >= 0 ? 1 : -1;
    for (let i = 1; i <= n; i++) {
      const s = i / n, th = lean * s * 1.25 + droop * sideS * s * s * 2.1;
      x += Math.sin(th) * H / n; y -= Math.cos(th) * H / n;
      pts.push({ x, y, th });
    }
    return pts;
  }
  function droopOf(p) { return Math.max(p.wilt, p.soggy * 0.8); }
  function geom(p) {
    const pot = L.pots[p.i], H = shoot(p), dr = droopOf(p);
    const G = { pot, H, stems: [] };
    if (!H) return G;
    if (p.kind === "sunflower") {
      [-20, 20].forEach(function (off, j) {
        const h = H * (j ? 0.9 : 1);
        G.stems.push(stemPts(pot.x + off, pot.soil, h, p.lean + off * 0.004, dr, 12));
      });
      p.heads = G.stems.map(function (pts, j) {
        const t = pts[pts.length - 1];
        return { x: t.x, y: t.y - 4, r: 8 + 16 * ease(prog(p.g, 10, 14)) * (j ? 0.92 : 1), open: prog(p.g, 13, 14), th: t.th };
      });
    } else if (p.kind === "bean") {
      G.stems.push(stemPts(pot.x, pot.soil, H, p.g < 6 ? p.lean * 0.7 : p.lean * 0.15, dr * 0.7, 12));
    } else if (p.kind === "pea") {
      G.stems.push(stemPts(pot.x - 6, pot.soil, H, p.g >= 8 ? p.lean * 0.4 : p.lean, dr, 12));
    } else if (p.kind === "pine") {
      G.stems.push(stemPts(pot.x, pot.soil, H, p.lean * 0.6, dr * 0.5, 6));
    }
    return G;
  }
  function potHit(x, y, pad) {
    pad = pad || 0;
    for (const p of plants) {
      const pot = L.pots[p.i];
      if (Math.abs(x - pot.x) < L.pot.wT / 2 + pad && y > pot.rim - 30 - pad && y < pot.bottom + 4) return p;
    }
    return null;
  }
  function potUnderX(x, yMax) {
    for (const p of plants) {
      const pot = L.pots[p.i];
      if (Math.abs(x - pot.x) < L.pot.wT / 2 - 6 && yMax < pot.rim + 4 && yMax > pot.rim - 260) return p;
    }
    return null;
  }

  /* ---------- goals ---------- */
  function finalOf(p) {
    if (!p.planted) return false;
    if (p.kind === "pea") return p.podsOpen;
    if (p.kind === "bean") return p.g >= 20;
    if (p.kind === "sunflower") return p.seeds[0] >= 1 && p.seeds[1] >= 1;
    if (p.kind === "fern") return p.sporesOut;
    return p.g >= 13;
  }
  const GOALS = [
    { id: "plant", text: "Plant all five: pea, bean, sunflowers, fern spores, and a pine seed", done: () => plants.every((p) => p.planted) },
    { id: "water", text: "Find out what too little and too much water do", done: () => state.flags.dry && state.flags.wet },
    { id: "bend", text: "Make a plant bend toward the grow lamp", done: () => state.flags.bend },
    { id: "pollinate", text: "Fly the bee to pollinate both sunflower heads", done: () => P.sunflower.poll[0] >= 1 && P.sunflower.poll[1] >= 1 },
    { id: "grow", text: "Grow every plant to its seeds, spores, or first needles", done: () => plants.every(finalOf) }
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
        showToast(t, 3200);
      }
      goalDone[g.id] = ok;
    });
    if (announce && !state.celebrated && GOALS.every((g) => g.done())) celebrate();
  }

  /* ---------- journal ---------- */
  function photoFor(pg) { return pg.photo && PHOTOS[pg.photo] ? PHOTOS[pg.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    D.groups.forEach(function (gr) {
      const list = D.pages.filter((pg) => pg.group === gr.id);
      const head = el("p", "dive-log-zone", gr.name);
      head.style.setProperty("--zone", gr.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (pg) {
        const got = state.pages.has(pg.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", gr.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(pg);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "🌱" : (pg.bonus ? "★" : "?");
        b.append(pic, el("span", "dive-page-name", got ? pg.name : (pg.bonus ? "Bonus page" : "???")));
        b.setAttribute("aria-label", got ? pg.name + ": open journal page" : "Locked " + gr.name + " page: show clue");
        b.addEventListener("click", function () { openCard(pg); });
        row.append(b);
      });
      logGrid.append(row);
    });
    const n = MAIN_PAGES.filter((pg) => state.pages.has(pg.id)).length;
    logCount.textContent = n + " / " + MAIN_PAGES.length;
    const bonus = D.pages.length - MAIN_PAGES.length, nb = state.pages.size - n;
    counter.textContent = "📖 " + n + " / " + MAIN_PAGES.length + (nb ? "  ★ " + nb + "/" + bonus : "");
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
  function openCard(pg) {
    const got = state.pages.has(pg.id), gr = GROUP[pg.group];
    card.textContent = "";
    card.style.setProperty("--zone", gr.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", gr.name + " · not unlocked yet"), el("h3", "", pg.bonus ? "Bonus page" : "Locked page"),
        el("p", "dive-card-clue", "How to unlock it: " + pg.clue));
    } else {
      const ph = photoFor(pg);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || pg.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", gr.name + " · " + (ph ? ph.name : "")), el("h3", "", pg.name));
      if (pg.sci) card.append(el("p", "dive-card-sci", pg.sci));
      const ul = el("ul", "dive-card-facts");
      pg.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (pg.sources || []).forEach(function (sid) {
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
    state.dirty = false;
    Progress.save({ plantsActivity: {
      v: 1, day: Math.round(state.day * 100) / 100, pages: Array.from(state.pages), flags: state.flags,
      lampOn: state.lamp.on, sound: state.sound, celebrated: state.celebrated, coneOpen: state.coneOpen,
      plants: plants.map((p) => ({ planted: p.planted, g: Math.round(p.g * 100) / 100, m: Math.round(p.m * 100) / 100,
        lean: Math.round(p.lean * 100) / 100, pA: p.poll[0], pB: p.poll[1], sA: Math.round(p.seeds[0] * 100) / 100,
        sB: Math.round(p.seeds[1] * 100) / 100, podsOpen: p.podsOpen, sporesOut: p.sporesOut }))
    } });
  }

  function unlock(id, at) {
    const pg = PAGE[id];
    if (!pg || state.pages.has(id)) return;
    state.pages.add(id);
    save();
    sfx.page();
    flash.classList.remove("is-on"); void flash.offsetWidth; if (!reduced) flash.classList.add("is-on");
    if (at) puff(at.x, at.y, 22, "#ffe066", { speed: 120, grav: -10, life: 1, r: 3, spread: 6.3, kind: "spark" });
    const t = el("div", "dive-toast-find");
    const ph = photoFor(pg);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", (pg.bonus ? "★ Bonus page" : "New journal page") + "!"), el("strong", "", pg.name), el("span", "", pg.facts[0]));
    t.append(txt);
    showToast(t, 4200);
    if (pg.say) say(pg.say, 5600);
    renderLog();
    renderGoals(true);
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { plants: true }) });
    save();
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "MASTER GARDENER"), el("strong", "", "Every plant grew from seed to seed!"),
      el("span", "", "Your Botany award is now in the Dig Kit collection."));
    showToast(t, 7000);
    setTimeout(function () { say("You did it! Seeds, spores, and a baby pine, all from one greenhouse. Fantastic gardening!", 7000); }, 600);
    for (let i = 0; i < (reduced ? 30 : 110); i++) {
      parts.push({ x: Math.random() * vw, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 40, vy: 40 + Math.random() * 60,
        life: 0, max: 5 + Math.random() * 2, r: 4 + Math.random() * 3, c: ["#ffd23f", "#ff8fb1", "#ffffff", "#9be15d", "#ffb347"][i % 5], grav: 8, kind: "petal", spin: Math.random() * 6 });
    }
  }

  /* ---------- actions ---------- */
  function plantSeed(kind, at) {
    const p = P[kind];
    if (p.planted) return;
    p.planted = true; p.g = 0; p.lean = 0;
    const pot = L.pots[p.i];
    puff(pot.x, pot.soil, 14, "#6b4a2b", { speed: 70, r: 3, life: 0.7 });
    if (kind === "fern") puff(pot.x, pot.soil - 30, 30, "#8a5a2b", { speed: 30, grav: 30, r: 1.4, life: 1.4, spread: 6.3 });
    sfx.plant();
    if (kind === "pine") wingSeeds.forEach(function (w) { w.gone = true; });
    state.dirty = true;
    const n = plants.filter((q) => q.planted).length;
    if (n === 1) say("Planted! Now grab the watering can and lower it over the pot to tip it. Seeds need water to sprout.", 6500);
    else if (kind === "fern") say("Fern spores are as fine as dust. Ferns love damp soil, so keep that pot moist.", 5600);
    else if (kind === "pine") say("A pine seed planted! Pines grow slowly, so give it time.", 4600);
    else if (kind === "sunflower") say("Two sunflower seeds went in. Sunflowers need help from a pollinator later.", 5000);
    renderGoals(true);
    return at;
  }
  function openCone(it) {
    if (state.coneOpen) return;
    state.coneOpen = true;
    it.opening = 0; it.open = true; it.home = false;
    puff(it.x, it.y, 10, "#c8a060", { speed: 50, r: 2, life: 0.6, spread: 6.3 });
    for (let i = 0; i < 2; i++) spawnWingSeed(it.x + (i ? 10 : -10), it.y - 10);
    unlock("pine-cone", it);
    state.dirty = true;
  }
  function spawnWingSeed(x, y) {
    wingSeeds.push(addItem("wing", { x, y, vx: (Math.random() - 0.5) * 30, vy: -60, spin: Math.random() * 6, falling: true, home: false }));
  }
  function popPods() {
    const p = P.pea;
    if (p.podsOpen || p.g < 21) return false;
    p.podsOpen = true;
    sfx.pop();
    const G = geom(p);
    const pts = G.stems[0];
    [5, 7, 9].forEach(function (ni) {
      const q = pts[Math.min(ni, pts.length - 1)];
      for (let k = 0; k < 4; k++) parts.push({ x: q.x + 12, y: q.y + 20, vx: (Math.random() - 0.3) * 160, vy: -80 - Math.random() * 120, life: 0, max: 4,
        r: 4.2, c: "#7cc243", grav: 520, kind: "pea", floor: L.pots[p.i].rim + L.pot.h - 4, bounce: 0.5 });
    });
    unlock("pea-seeds", { x: pts[7].x, y: pts[7].y });
    state.dirty = true;
    return true;
  }
  function releaseSpores() {
    const p = P.fern;
    if (p.g < 15 || p.sporesOut) return false;
    p.sporesOut = true;
    const pot = L.pots[p.i];
    for (let i = 0; i < 3; i++) puff(pot.x + (i - 1) * 30, pot.soil - 50, 26, "#8a5a2b", { speed: 40, grav: -6, drag: 1.2, r: 1.6, life: 2.6, spread: 6.3 });
    sfx.pop();
    unlock("fern-spores", { x: pot.x, y: pot.soil - 60 });
    state.dirty = true;
    return true;
  }
  function tapAt(x, y) {
    // returns true if something was tapped
    const pea = P.pea, peaPot = L.pots[pea.i];
    if (pea.g >= 21 && !pea.podsOpen && Math.abs(x - peaPot.x) < 70 && y < peaPot.rim && y > peaPot.rim - 200) return popPods();
    const fern = P.fern, fp = L.pots[fern.i];
    if (fern.g >= 15 && !fern.sporesOut && Math.abs(x - fp.x) < 80 && y < fp.rim + 10 && y > fp.rim - 110) return releaseSpores();
    if (fern.g >= 11 && !fern.sporesOut && Math.abs(x - fp.x) < 80 && y < fp.rim + 10 && y > fp.rim - 110) {
      say("No brown dots under the fronds yet. Give the fern a few more days.", 3800);
      return true;
    }
    if (pea.g >= 16 && pea.g < 21 && Math.abs(x - peaPot.x) < 70 && y < peaPot.rim && y > peaPot.rim - 200) {
      say("Those pods are still filling up. Wait until they look plump.", 3600);
      return true;
    }
    return false;
  }
  function setLamp(on) {
    state.lamp.on = on;
    bLamp.textContent = on ? "💡 Lamp: on" : "💡 Lamp: off";
    bLamp.setAttribute("aria-pressed", String(on));
    sfx.click();
    state.dirty = true;
  }
  function toggleShade(side) {
    state.shades[side] = state.shades[side] > 0.5 ? 0 : 1;
    sfx.click();
  }
  function setSpeed(v) {
    state.speed = clamp(v, 0, 1);
    bPlay.textContent = state.speed > 0 ? "⏸ Pause time" : "▶ Run time";
    if (state.speed > 0 && !plants.some((p) => p.planted)) hint("noseed", "Time is running, but nothing is planted yet. Drag a seed into its pot!", 4200);
  }
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
  }

  /* ---------- picking up and dropping ---------- */
  function itemAt(x, y) {
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (it.gone || (it.type === "seed" && it.kind === "pine" && it.open)) continue;
      const r = it.type === "can" ? 40 : it.type === "wing" ? 22 : 30;
      if (Math.hypot(x - it.x, y - it.y) < r) return it;
    }
    return null;
  }
  function lampHit(x, y) { const lp = lampPos(); return Math.hypot(x - lp.x, y - (lp.y - 8)) < 36; }
  function shadeHit(x, y) {
    if (y < 60 || y > L.bench[L.bench.length - 1]) return null;
    if (x < L.win + 4) return "left";
    if (x > vw - L.win - 4) return "right";
    return null;
  }
  function dialHit(x, y) { return Math.hypot(x - L.dial.x, y - L.dial.y) < L.dial.r + 10; }
  function dialFrom(x, y) {
    let a = Math.atan2(x - L.dial.x, -(y - L.dial.y));
    a = clamp(a, -2.4, 2.4);
    setSpeed((a + 2.4) / 4.8 < 0.05 ? 0 : (a + 2.4) / 4.8);
  }
  function grab(it) {
    state.held = it; it.held = true; it.home = false;
    if (it.type === "bee") { it.flyHome = false; sfx.buzz(); hint("bee", "Fly the bee to an open sunflower, then to the other one. It carries pollen between them.", 5600); }
    if (it.type === "lens") hint("lens", "X-ray lens! Hold it over any pot to see inside the seeds and roots.", 4800);
    if (it.type === "can") hint("can", "Lower the can over a pot to tip it and pour. Raise it to stop.", 4600);
  }
  function drop() {
    const it = state.held;
    if (!it) return;
    it.held = false; state.held = null;
    if (it.type === "seed") {
      if (it.kind === "pine") { openCone(it); return; }
      const p = potHit(it.x, it.y, 18);
      if (p && p.kind === it.kind && !p.planted) { it.gone = true; plantSeed(it.kind); return; }
      if (p && p.kind !== it.kind) say("That pot's label says " + INFO[p.kind].name + ". This one goes in the " + INFO[it.kind].name + " pot.", 3600);
      it.home = true;
    } else if (it.type === "wing") {
      const p = potHit(it.x, it.y, 18);
      if (p && p.kind === "pine" && !p.planted) { it.gone = true; plantSeed("pine"); return; }
      it.falling = true; it.vy = 0;
    } else if (it.type === "bee") {
      it.flyHome = true;
    } else {
      it.home = true;
      if (it.type === "can") it.tilt = 0;
    }
  }

  /* ---------- input ---------- */
  let ptr = null;
  function world(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * vw / r.width, y: (e.clientY - r.top) * vh / r.height };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    state.kb.on = false;
    const w = world(e);
    ptr = { x: w.x, y: w.y, sx: w.x, sy: w.y, mode: null, id: e.pointerId };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    const it = itemAt(w.x, w.y);
    if (it) { grab(it); ptr.mode = "item"; it.offY = 0; return; }
    if (lampHit(w.x, w.y)) { ptr.mode = "lamp"; return; }
    if (dialHit(w.x, w.y)) { ptr.mode = "dial"; state.dialDrag = true; dialFrom(w.x, w.y); return; }
    const sh = shadeHit(w.x, w.y);
    if (sh) { ptr.mode = "shade"; ptr.side = sh; ptr.startV = state.shades[sh]; return; }
    if (tapAt(w.x, w.y)) { ptr.mode = "tap"; return; }
    ptr.mode = "none";
  });
  canvas.addEventListener("pointermove", function (e) {
    const w = world(e);
    if (!ptr || ptr.id !== e.pointerId) {
      if (!state.started) return;
      canvas.style.cursor = itemAt(w.x, w.y) || lampHit(w.x, w.y) || dialHit(w.x, w.y) || shadeHit(w.x, w.y) ? "grab" : "default";
      return;
    }
    ptr.x = w.x; ptr.y = w.y;
    if (ptr.mode === "lamp") state.lamp.x = clamp((w.x - L.lampMin) / (L.lampMax - L.lampMin), 0, 1);
    else if (ptr.mode === "dial") dialFrom(w.x, w.y);
    else if (ptr.mode === "shade") state.shades[ptr.side] = clamp(ptr.startV + (w.y - ptr.sy) / 200, 0, 1);
  });
  function endPtr(e) {
    if (!ptr || ptr.id !== e.pointerId) return;
    const moved = Math.hypot(ptr.x - ptr.sx, ptr.y - ptr.sy);
    if (ptr.mode === "item") drop();
    else if (ptr.mode === "lamp" && moved < 6) setLamp(!state.lamp.on);
    else if (ptr.mode === "lamp") state.dirty = true;
    else if (ptr.mode === "shade" && moved < 6) toggleShade(ptr.side);
    state.dialDrag = false;
    ptr = null;
  }
  canvas.addEventListener("pointerup", endPtr);
  canvas.addEventListener("pointercancel", endPtr);

  const kbKeys = {};
  canvas.addEventListener("keydown", function (e) {
    if (!state.started) return;
    const k = e.key;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)) {
      kbKeys[k] = true; state.kb.on = true; e.preventDefault(); return;
    }
    if (k === " " || k === "Enter") {
      e.preventDefault();
      if (e.repeat) return;
      state.kb.on = true;
      const x = state.kb.x, y = state.kb.y;
      if (state.held) { drop(); return; }
      const it = itemAt(x, y);
      if (it) { grab(it); return; }
      if (lampHit(x, y)) { setLamp(!state.lamp.on); return; }
      const sh = shadeHit(x, y);
      if (sh) { toggleShade(sh); return; }
      if (dialHit(x, y)) { setSpeed(state.speed > 0 ? 0 : 0.5); return; }
      tapAt(x, y);
      return;
    }
    if (k === "[" || k === "-" || e.code === "BracketLeft") { setSpeed(state.speed - 0.2); e.preventDefault(); }
    else if (k === "]" || k === "=" || k === "+" || e.code === "BracketRight") { setSpeed(state.speed + 0.2); e.preventDefault(); }
    else if (k === "l" || k === "L") setLamp(!state.lamp.on);
    else if (k === "q" || k === "Q") toggleShade("left");
    else if (k === "e" || k === "E") toggleShade("right");
  });
  canvas.addEventListener("keyup", function (e) { kbKeys[e.key] = false; });
  canvas.addEventListener("blur", function () { Object.keys(kbKeys).forEach((k) => { kbKeys[k] = false; }); });

  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    start.hidden = true; state.started = true;
    refocus();
    if (!plants.some((p) => p.planted)) say("Welcome to my greenhouse! Drag a seed from the seed tray into the pot with its name. The glass pots let you watch the roots.", 7000);
    else say("Welcome back! Your plants waited for you. Check their water first.", 4200);
    loop();
  });
  bPlay.addEventListener("click", function () { setSpeed(state.speed > 0 ? 0 : 0.5); refocus(); });
  bLamp.addEventListener("click", function () { setLamp(!state.lamp.on); refocus(); });
  bLeft.addEventListener("click", function () { toggleShade("left"); refocus(); });
  bRight.addEventListener("click", function () { toggleShade("right"); refocus(); });
  bSound.addEventListener("click", function () { setSound(!state.sound); state.dirty = true; if (state.sound) sfx.page(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear the greenhouse and your plant journal and start over?")) return;
    plants.forEach(function (p) {
      p.planted = false; p.g = 0; p.m = 0.3; p.lean = 0; p.wilt = 0; p.soggy = 0;
      p.poll = [0, 0]; p.seeds = [0, 0]; p.podsOpen = false; p.sporesOut = false;
    });
    state.pages.clear(); state.flags = { dry: false, wet: false, bend: false };
    state.celebrated = false; state.coneOpen = false; state.day = 0.3; state.said = {};
    wingSeeds.forEach(function (w) { w.gone = true; });
    wingSeeds.length = 0;
    KINDS.forEach(function (k) { const it = seedItems[k]; it.gone = false; it.open = false; it.opening = 0; it.home = true; });
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    setSpeed(0); setLamp(false);
    placeHomes(); save(); renderLog(); renderGoals(false);
    if (!state.running) draw();
  });

  /* ---------- sizing ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    vw = r.height > r.width ? 660 : 860;
    vh = vw * r.height / r.width;
    scale = canvas.width / vw;
    L = layout();
    state.kb.x = clamp(state.kb.x, 0, vw); state.kb.y = clamp(state.kb.y, 0, vh);
    placeHomes();
    wingSeeds.forEach(function (w) { if (!w.held) { w.x = clamp(w.x, 20, vw - 20); w.falling = true; } });
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  function growPlant(p, days) {
    const pot = L.pots[p.i];
    const H = shoot(p);
    const top = H ? pot.soil - H * 0.8 : pot.soil;
    const li = lightAt(pot.x, top);
    p.light = li.amount; p.lampShare = li.lamp;
    // water
    const size = clamp(p.g / 14, 0, 1);
    if (p.planted) p.m = Math.max(0.02, p.m - days * (0.05 + 0.035 * size + 0.025 * clamp(li.amount - 0.6, 0, 1)));
    else p.m = Math.max(0.05, p.m - days * 0.03);
    const dry = p.m < 0.18, wet = p.m > 1.05;
    p.wilt = clamp(p.wilt + (dry && H > 10 ? days * 0.9 : -days * 1.6), 0, 1);
    p.soggy = clamp(p.soggy + (wet && H > 10 ? days * 0.7 : -days * 0.9), 0, 1);
    if (!p.planted) { p.rate = 0; return; }
    let wf = p.m < 0.18 ? 0 : p.m < 0.25 ? 0.5 : p.m > 1.05 ? 0 : p.m > 0.95 ? 0.5 : 1;
    if (p.kind === "fern" && p.m < 0.42) wf *= 0.15;
    const lf = p.g < 1.5 ? 1 : clamp((li.amount - 0.1) / 0.45, 0, 1);
    p.rate = wf * lf;
    let cap = INFO[p.kind].cap;
    if (p.kind === "sunflower" && !(p.poll[0] > 0 || p.poll[1] > 0)) cap = 14;
    p.g = Math.min(cap, p.g + days * p.rate);
    if (p.kind === "sunflower") {
      for (let j = 0; j < 2; j++) if (p.poll[j] >= 1) p.seeds[j] = Math.min(1, p.seeds[j] + days * p.rate / 5);
    }
    // bending toward light (phototropism): needs a shoot, happens over days
    if (H > 8) {
      const target = clamp(li.dir * 1.6, -1, 1) * 0.55;
      p.lean += (target - p.lean) * clamp(days * 0.55 * (0.3 + p.rate), 0, 1);
    }
  }
  function checkMilestones() {
    const pea = P.pea, bean = P.bean, sun = P.sunflower, fern = P.fern, pine = P.pine;
    const at = function (p, dy) { const pot = L.pots[p.i]; return { x: pot.x, y: pot.soil - (dy || shoot(p) * 0.8) }; };
    if (pea.g >= 2) unlock("pea-sprout", at(pea));
    if (pea.g >= 8) unlock("pea-tendril", at(pea));
    if (pea.g >= 13) unlock("pea-flower", at(pea));
    if (bean.g >= 1.6) unlock("bean-hook", at(bean, 20));
    if (bean.g >= 20) unlock("bean-pods", at(bean));
    if (sun.g >= 2) unlock("sun-sprout", at(sun));
    if (sun.g >= 14) unlock("sun-flower", at(sun));
    if (sun.poll[0] >= 1 && sun.poll[1] >= 1) unlock("sun-pollinated", at(sun));
    if (sun.seeds[0] >= 1 && sun.seeds[1] >= 1) unlock("sun-seeds", at(sun));
    if (fern.g >= 2.6) unlock("fern-prothallus", at(fern, 8));
    if (fern.g >= 7) unlock("fern-fiddlehead", at(fern));
    if (pine.g >= 13) unlock("pine-seedling", at(pine));
    if (plants.some((p) => p.planted && p.kind !== "fern" && p.g >= 10)) unlock("lab-roots", at(plants.find((p) => p.planted && p.kind !== "fern" && p.g >= 10), -40));
    // water experiments
    plants.forEach(function (p) {
      if (p.wilt > 0.6 && !state.flags.dry) { state.flags.dry = true; state.dirty = true; say("The " + INFO[p.kind].name.toLowerCase() + " is wilting! Without water, its cells go limp. Give it a drink and watch it perk up.", 6000); renderGoals(true); }
      if (p.soggy > 0.6 && !state.flags.wet) { state.flags.wet = true; state.dirty = true; say("The " + INFO[p.kind].name.toLowerCase() + " pot is flooded. Water filled the air spaces, so the roots can't breathe. Look at the yellow, droopy leaves.", 6500); renderGoals(true); }
    });
    if (state.flags.dry && state.flags.wet) unlock("lab-water");
    // bending toward the lamp
    if (!state.flags.bend && state.lamp.on) {
      const lp = lampPos();
      plants.forEach(function (p) {
        if (state.flags.bend || shoot(p) < 20 || p.kind === "bean" && p.g >= 6) return;
        const side = Math.sign(lp.x - L.pots[p.i].x);
        if (side && Math.sign(p.lean) === side && Math.abs(p.lean) > 0.28 && p.lampShare > 0.5) {
          state.flags.bend = true; state.dirty = true;
          unlock("lab-light", at(p));
        }
      });
    }
    if (!state.flags.bend && plants.some((p) => Math.abs(p.lean) > 0.25 && shoot(p) > 20)) hint("lean", "See how the plants lean toward the window light? Move the grow lamp to the other side and see what they do.", 6200);
  }
  function update(dt) {
    state.time += dt;
    // keyboard hand
    const kb = state.kb;
    if (kb.on) {
      const s = 340 * dt;
      if (kbKeys.ArrowLeft) kb.x -= s;
      if (kbKeys.ArrowRight) kb.x += s;
      if (kbKeys.ArrowUp) kb.y -= s;
      if (kbKeys.ArrowDown) kb.y += s;
      kb.x = clamp(kb.x, 10, vw - 10); kb.y = clamp(kb.y, 10, vh - 10);
      if (state.held && state.held.type !== "bee") { state.held.x = kb.x; state.held.y = kb.y; }
    }
    const aim = kb.on ? kb : ptr;
    const held = state.held;
    if (held && aim && held.type !== "bee") {
      held.x = aim.x; held.y = aim.y;
    }
    // time
    const days = state.speed * 1.4 * dt;
    if (days > 0) {
      const before = daylight();
      state.day += days;
      plants.forEach(function (p) { growPlant(p, days); });
      if (before > 0.2 && daylight() <= 0.2 && !state.lamp.on && plants.some((p) => p.planted)) hint("night", "Night time! No sunlight now. Click the grow lamp to switch it on so the plants keep growing.", 6000);
      state.dirty = true;
    } else {
      plants.forEach(function (p) { growPlant(p, 0); });
    }
    // hints about water
    plants.forEach(function (p) {
      if (p.planted && p.m < 0.18 && shoot(p) < 4 && state.speed > 0) hint("dryseed" + p.kind, "The " + INFO[p.kind].name.toLowerCase() + " pot is bone dry. A seed can't sprout without water.", 4600);
      if (p.kind === "fern" && p.planted && p.m < 0.42 && p.m >= 0.18 && state.speed > 0) hint("ferndamp", "The fern isn't growing. Ferns need extra damp soil. Give it more water.", 4600);
    });
    if (plants.some((p) => p.planted && p.m > 0.3) && state.speed === 0) hint("dial", "Watered! Now drag the time dial to the right to fast-forward the days.", 5200);
    // watering can
    can.tilt = 0;
    if (can.held) {
      const near = potUnderX(can.x - 34, can.y);
      const lowY = near ? L.pots[near.i].rim - 150 : L.bench[0] - 150;
      can.tilt = clamp((can.y - lowY) / 70, 0, 1);
      if (can.tilt > 0.35) {
        const sx = can.x - 44 - can.tilt * 6, sy = can.y - 6 + can.tilt * 16;
        if (Math.random() < (reduced ? 0.35 : 1)) for (let i = 0; i < 2; i++) parts.push({ x: sx + Math.random() * 6, y: sy, vx: -20 - Math.random() * 30, vy: 40, life: 0, max: 1.5, r: 2.2, c: "#6fc3ff", grav: 600, kind: "drop", floor: near ? L.pots[near.i].soil + 2 : L.bench[0] });
        if (near) {
          near.m = Math.min(1.45, near.m + dt * 0.55 * can.tilt);
          if (near.m > 1.4) near.spill += dt;
        }
        if (Math.random() < dt * 4) sfx.pour();
      }
    }
    // bee
    bee.wing += dt * 40;
    if (bee.held && aim) {
      const ax = (aim.x - bee.x) * 26 - bee.vx * 7, ay = (aim.y - 18 - bee.y) * 26 - bee.vy * 7;
      bee.vx += ax * dt; bee.vy += ay * dt;
    } else if (bee.flyHome) {
      const h = L.homes.bee;
      bee.vx += ((h[0] - bee.x) * 8 - bee.vx * 4) * dt; bee.vy += ((h[1] - bee.y) * 8 - bee.vy * 4) * dt;
      if (Math.hypot(h[0] - bee.x, h[1] - bee.y) < 4) { bee.flyHome = false; bee.home = true; bee.vx = bee.vy = 0; }
    }
    if (!bee.home) {
      bee.vx += Math.sin(state.time * 9) * 30 * dt; bee.vy += Math.cos(state.time * 7) * 30 * dt;
      bee.x += bee.vx * dt; bee.y += bee.vy * dt;
      if (Math.random() < dt * 1.5) sfx.buzz();
    }
    if (bee.held) beeVisit(dt);
    // cone opening + winged seeds
    const cone = seedItems.pine;
    if (cone.open && cone.opening < 1) cone.opening = Math.min(1, cone.opening + dt * 0.9);
    if (cone.open && !cone.held && !cone.gone) { const fy = surfaceY(cone.x, cone.y + 16) - 16; if (cone.y < fy) cone.y = Math.min(fy, cone.y + 320 * dt); }
    // tools and seeds glide back to their spots in the tray
    items.forEach(function (it) {
      if (!it.home || it.held || it.gone) return;
      const h = L.homes[it.type === "seed" ? it.kind : it.type];
      if (!h) return;
      const k = Math.min(1, dt * 12);
      it.x += (h[0] - it.x) * k; it.y += (h[1] - it.y) * k;
    });
    wingSeeds.forEach(function (w) {
      if (w.gone || w.held || !w.falling) return;
      w.spin += dt * 14;
      w.vy = Math.min(48, w.vy + 200 * dt);
      w.vx = Math.sin(w.spin * 0.4) * 30;
      w.x += w.vx * dt; w.y += w.vy * dt;
      const pp = L.pots[P.pine.i];
      if (!P.pine.planted && Math.abs(w.x - pp.x) < L.pot.wT / 2 - 8 && w.y > pp.soil - 4 && w.y < pp.soil + 10) { w.gone = true; plantSeed("pine"); return; }
      const floor = surfaceY(w.x, w.y);
      if (w.y >= floor) { w.y = floor; w.falling = false; hint("wing", "Winged seeds! Catch one and drop it into the Pine pot.", 4600); }
    });
    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const q = parts[i];
      q.life += dt;
      if (q.life > q.max) { parts.splice(i, 1); continue; }
      q.vy += q.grav * dt;
      if (q.drag) { q.vx *= 1 - q.drag * dt; q.vy *= 1 - q.drag * dt; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.floor != null && q.y > q.floor) {
        if (q.kind === "pea" && q.bounce && Math.abs(q.vy) > 60) { q.y = q.floor; q.vy *= -q.bounce; q.vx *= 0.8; }
        else if (q.kind === "pea") { q.y = q.floor; q.vy = 0; q.vx *= 0.9; }
        else { parts.splice(i, 1); }
      }
    }
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    checkMilestones();
    state.saveT += dt;
    if (state.dirty && state.saveT > 2) { state.saveT = 0; save(); }
  }
  function surfaceY(x, y) {
    // the first surface at or below y: a pot rim, a bench, or the bottom of the tray
    const c = [];
    plants.forEach(function (p) {
      const pot = L.pots[p.i];
      if (Math.abs(x - pot.x) < L.pot.wT / 2 && !(p.kind === "pine" && !p.planted)) c.push(pot.rim - 2);
    });
    L.bench.forEach(function (b) { c.push(b - 2); });
    c.push(L.tray.y + L.tray.h - 12);
    c.sort((a, b) => a - b);
    for (const v of c) if (v >= y - 2) return v;
    return vh - 10;
  }
  function beeVisit(dt) {
    const sun = P.sunflower, pea = P.pea;
    let at = -1;
    if (sun.g >= 14) sun.heads.forEach(function (h, j) { if (Math.hypot(bee.x - h.x, bee.y + 6 - h.y) < h.r + 6) at = j; });
    if (at < 0) { bee.dwell = 0; if (bee.at >= 0 && bee.vx * bee.vx + bee.vy * bee.vy > 0) bee.at = -1; }
    else if (bee.at !== at) {
      bee.dwell += dt;
      if (bee.dwell > 0.3) {
        bee.at = at; bee.dwell = 0;
        const h = sun.heads[at];
        if (bee.pollen > 0 && bee.from !== at && sun.poll[at] < 1) {
          sun.poll[at] = Math.min(1, sun.poll[at] + 0.5);
          puff(h.x, h.y, 18, "#ffd23f", { speed: 60, grav: 40, r: 2, life: 0.8, spread: 6.3 });
          sfx.pollen();
          if (sun.poll[at] < 1) say("Pollen delivered! That head needs one more visit with pollen from the other sunflower.", 4200);
          else if (sun.poll[1 - at] < 1) say("That sunflower is pollinated! Now carry pollen back to the other one.", 4200);
          state.dirty = true;
          renderGoals(true);
        } else if (bee.pollen > 0 && bee.from === at) {
          hint("samehead", "That pollen came from this same sunflower. Carry it over to the OTHER head.", 4200);
        }
        bee.pollen = 3; bee.from = at;
        puff(bee.x, bee.y, 8, "#ffe066", { speed: 30, grav: 20, r: 1.6, life: 0.6, spread: 6.3 });
        hint("pollen1", "The bee is dusty with pollen now. Fly it to the other sunflower head.", 4200);
      }
    }
    if (pea.g >= 13 && !state.said.peabee) {
      const G = geom(pea), t = G.stems[0] && G.stems[0][9];
      if (t && Math.hypot(bee.x - t.x, bee.y - t.y) < 40) hint("peabee", "Pea flowers usually pollinate themselves, often before the flower even opens. The pea doesn't need the bee!", 6000);
    }
  }

  /* ---------- drawing helpers ---------- */
  function E(x, y, rx, ry, fill, stroke, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function rr(x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }
  function leaf(x, y, ang, len, wid, color, vein) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
    ctx.fillStyle = color; ctx.fill();
    if (vein) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, 0); ctx.stroke(); }
    ctx.restore();
  }
  function line(pts, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }
  function label(text, x, y, o) {
    o = o || {};
    ctx.font = (o.bold ? "800 " : "700 ") + (o.size || 12) + "px 'Nunito Sans', sans-serif";
    ctx.textAlign = o.align || "center"; ctx.textBaseline = "middle";
    if (o.bg) {
      const w = ctx.measureText(text).width + 12;
      rr(x - (o.align === "left" ? 6 : w / 2), y - 9, w, 18, 9, o.bg);
    }
    ctx.fillStyle = o.color || "#fff";
    ctx.fillText(text, x, y + 0.5);
  }
  function leafColor(p) {
    return p.soggy >= p.wilt ? mix("#4d9a2c", "#c9b43c", p.soggy * 0.9) : mix("#4d9a2c", "#93a84e", p.wilt);
  }

  /* ---------- scene ---------- */
  function drawBackground() {
    const day = daylight();
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, mix("#0d1838", "#8fd0f5", day)); g.addColorStop(0.6, mix("#1a2a50", "#d8f0ff", day));
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
    // sun or moon arc
    const f = state.day % 1, sx = lerp(vw * 0.1, vw * 0.9, f), sy = vh * 0.32 - Math.sin(f * Math.PI) * vh * 0.22;
    if (day > 0.05) E(sx, sy, 22, 22, "rgba(255,236,150," + day + ")");
    else {
      E(vw * 0.75, vh * 0.12, 14, 14, "#f4f1d0");
      ctx.fillStyle = "rgba(255,255,255,.8)";
      for (let i = 0; i < 30; i++) ctx.fillRect((i * 97) % vw, (i * 53) % (vh * 0.4), 1.6, 1.6);
    }
    // back wall
    const wallY = L.bench[0] - 70;
    ctx.fillStyle = mix("#3e3230", "#b7745a", day * 0.7 + 0.3);
    ctx.fillRect(0, wallY, vw, vh - wallY);
    ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 1;
    for (let y = wallY + 12; y < vh; y += 14) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(vw, y); ctx.stroke(); }
    // glass panes
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 4;
    for (let x = 0; x <= vw; x += vw / 6) { ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, wallY); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, wallY); ctx.lineTo(vw, wallY); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.08)";
    for (let x = 0; x < vw; x += vw / 6) { ctx.beginPath(); ctx.moveTo(x + 20, 20); ctx.lineTo(x + 50, 20); ctx.lineTo(x + 10, wallY); ctx.lineTo(x - 20, wallY); ctx.fill(); }
    // roof beam and lamp rail
    rr(0, 0, vw, 20, 0, "#e9ece6");
    rr(L.lampMin - 30, L.rail - 4, L.lampMax - L.lampMin + 60, 8, 4, "#9aa3a8");
  }
  function drawShades() {
    const bot = L.bench[L.bench.length - 1] - 4;
    ["left", "right"].forEach(function (s) {
      const x = s === "left" ? 0 : vw - L.win, w = L.win, top = 24, h = bot - top;
      const day = daylight();
      ctx.fillStyle = "rgba(255,248,200," + (0.25 * day) + ")"; ctx.fillRect(x, top, w, h);
      rr(x + 2, top, w - 4, h, 4, null, "#f2f2ee");
      const amt = state.shades[s], sh = h * amt;
      const gr = ctx.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, "#efe3c4"); gr.addColorStop(1, "#d8c79c");
      ctx.fillStyle = gr; ctx.fillRect(x + 4, top, w - 8, Math.max(6, sh));
      ctx.strokeStyle = "rgba(120,90,40,.25)"; ctx.lineWidth = 1;
      for (let y = top + 10; y < top + sh; y += 12) { ctx.beginPath(); ctx.moveTo(x + 4, y); ctx.lineTo(x + w - 4, y); ctx.stroke(); }
      rr(x + 2, top + Math.max(6, sh) - 3, w - 4, 7, 3, "#a58a55");
      E(x + w / 2, top + Math.max(6, sh) + 12, 6, 6, null, "#a58a55");
      // sunbeam into the room
      if (day > 0.1 && amt < 0.95) {
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const a = 0.12 * day * (1 - amt);
        const bx = s === "left" ? x + w : x;
        const g2 = ctx.createLinearGradient(bx, 0, s === "left" ? bx + 360 : bx - 360, 0);
        g2.addColorStop(0, "rgba(255,240,170," + a + ")"); g2.addColorStop(1, "rgba(255,240,170,0)");
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.moveTo(bx, top + sh); ctx.lineTo(bx, bot); ctx.lineTo(s === "left" ? bx + 360 : bx - 360, bot); ctx.lineTo(s === "left" ? bx + 360 : bx - 360, top + sh + 120); ctx.fill();
        ctx.restore();
      }
    });
  }
  function drawBenches() {
    L.bench.forEach(function (b, i) {
      const x0 = L.portrait ? L.win + 4 : L.win + 6, x1 = vw - x0;
      rr(x0, b, x1 - x0, 14, 3, "#a8743f");
      ctx.fillStyle = "#7c5229"; ctx.fillRect(x0, b + 14, x1 - x0, 6);
      ctx.fillStyle = "#6a4421";
      if (i === L.bench.length - 1 || !L.portrait) [x0 + 16, x1 - 26].forEach(function (lx) { ctx.fillRect(lx, b + 20, 10, vh - b - 20); });
    });
  }
  function drawTray() {
    const t = L.tray;
    rr(t.x, t.y, t.w, t.h, 12, "rgba(60,40,22,.55)");
    rr(t.x + 4, t.y + 4, t.w - 8, t.h - 8, 10, null, "rgba(255,255,255,.18)");
    // seed tray cells
    KINDS.forEach(function (k) {
      const h = L.homes[k];
      rr(h[0] - 26, h[1] - 24, 52, 48, 8, "#1f2326", "#3a4045");
      label(INFO[k].name, h[0], h[1] + 31, { size: 11, color: "#f3ead8" });
    });
    [["can", "Water"], ["bee", "Bee"], ["lens", "X-ray"]].forEach(function (q) {
      const h = L.homes[q[0]];
      label(q[1], h[0], h[1] + 33, { size: 11, color: "#f3ead8" });
    });
    // hive box for the bee
    const hb = L.homes.bee;
    rr(hb[0] - 24, hb[1] - 20, 48, 40, 6, "#e6c26b", "#9b7a2a");
    ctx.fillStyle = "#3a2b10"; E(hb[0], hb[1] + 8, 7, 4, "#3a2b10");
  }
  function drawDial() {
    const d = L.dial, a = -2.4 + state.speed * 4.8;
    E(d.x, d.y, d.r + 6, d.r + 6, "#2b3a44");
    E(d.x, d.y, d.r, d.r, "#f6f1e3", "#c9b98d");
    ctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      const t = -2.4 + i * 0.6;
      ctx.strokeStyle = i === 0 ? "#c6362c" : "#7b6a43";
      ctx.beginPath(); ctx.moveTo(d.x + Math.sin(t) * (d.r - 4), d.y - Math.cos(t) * (d.r - 4));
      ctx.lineTo(d.x + Math.sin(t) * (d.r - 11), d.y - Math.cos(t) * (d.r - 11)); ctx.stroke();
    }
    ctx.strokeStyle = "#2e7d4a"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r - 16, -2.4 - Math.PI / 2, a - Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = "#c6362c"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + Math.sin(a) * (d.r - 10), d.y - Math.cos(a) * (d.r - 10)); ctx.stroke();
    E(d.x, d.y, 6, 6, "#2b3a44");
    label("Day " + Math.floor(state.day), d.x, d.y + d.r * 0.42, { size: 13, bold: true, color: "#2b3a44" });
    const sp = state.speed === 0 ? "paused" : state.speed < 0.35 ? "slow" : state.speed < 0.7 ? "faster" : "time-lapse";
    label(sp, d.x, d.y + d.r * 0.68, { size: 9.5, bold: true, color: state.speed ? "#2e7d4a" : "#9a3a2a" });
    label("TIME", d.x, d.y - d.r * 0.45, { size: 9, bold: true, color: "#7b6a43" });
    if (state.speed === 0 && plants.some((p) => p.planted) && Math.sin(state.time * 5) > 0) {
      ctx.strokeStyle = "rgba(255,210,63,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 10, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function drawLamp() {
    const lp = lampPos();
    ctx.strokeStyle = "#555"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lp.x, L.rail); ctx.lineTo(lp.x, lp.y - 30); ctx.stroke();
    rr(lp.x - 10, L.rail - 6, 20, 10, 3, "#6b747a");
    if (state.lamp.on) {
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(lp.x, lp.y, 4, lp.x, lp.y + 60, 300);
      g.addColorStop(0, "rgba(255,180,255,.42)"); g.addColorStop(0.5, "rgba(255,160,240,.12)"); g.addColorStop(1, "rgba(255,160,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(lp.x - 20, lp.y); ctx.lineTo(lp.x - 250, vh); ctx.lineTo(lp.x + 250, vh); ctx.lineTo(lp.x + 20, lp.y); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.moveTo(lp.x - 30, lp.y); ctx.quadraticCurveTo(lp.x, lp.y - 40, lp.x + 30, lp.y); ctx.closePath();
    ctx.fillStyle = "#3c4a52"; ctx.fill();
    rr(lp.x - 26, lp.y - 3, 52, 6, 3, state.lamp.on ? "#ffc8f5" : "#8d969b");
    if (!state.lamp.on && state.started && daylight() < 0.25 && plants.some((p) => p.planted) && Math.sin(state.time * 5) > 0) {
      ctx.strokeStyle = "rgba(255,210,63,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(lp.x, lp.y - 8, 40, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function drawPot(p, back) {
    const pot = L.pots[p.i], w1 = L.pot.wT / 2, w2 = L.pot.wB / 2;
    const top = pot.rim, bot = pot.bottom;
    if (back) {
      if (p.kind === "pea") {
        ctx.strokeStyle = "#b89a6a"; ctx.lineWidth = 2;
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(pot.x + i * 22, top + 4); ctx.lineTo(pot.x + i * 22, top - 165); ctx.stroke(); }
        for (let y = top - 10; y > top - 165; y -= 24) { ctx.beginPath(); ctx.moveTo(pot.x - 48, y); ctx.lineTo(pot.x + 48, y); ctx.stroke(); }
      }
      if (p.kind === "bean") rr(pot.x + 8, top - 168, 5, 180, 2, "#c7a76b");
      return;
    }
    const tl = { x: pot.x - w1, y: top }, tr = { x: pot.x + w1, y: top }, br = { x: pot.x + w2, y: bot }, bl = { x: pot.x - w2, y: bot };
    const at = function (y) { const t = (y - top) / (bot - top); return [lerp(tl.x, bl.x, t), lerp(tr.x, br.x, t)]; };
    // soil, darker when wet
    const m = clamp(p.m, 0, 1.45);
    const soilC = mix("#c4a074", "#4a321e", clamp(m / 1.0, 0, 1));
    ctx.beginPath();
    let a = at(pot.soil);
    ctx.moveTo(a[0] + 2, pot.soil); ctx.lineTo(a[1] - 2, pot.soil); ctx.lineTo(br.x - 2, bot - 2); ctx.lineTo(bl.x + 2, bot - 2); ctx.closePath();
    ctx.fillStyle = soilC; ctx.fill();
    // grains and air spaces
    ctx.fillStyle = "rgba(255,255,255,.12)";
    for (let i = 0; i < 26; i++) {
      const yy = pot.soil + 6 + ((i * 37) % (bot - pot.soil - 10)), ab = at(yy);
      const xx = lerp(ab[0] + 6, ab[1] - 6, ((i * 53) % 97) / 97);
      ctx.fillRect(xx, yy, 2, 2);
    }
    // standing water when soggy
    if (m > 0.95) {
      const wh = clamp((m - 0.95) / 0.5, 0, 1) * (bot - pot.soil - 4);
      const wy = bot - 2 - wh;
      ctx.fillStyle = "rgba(70,140,220,.55)";
      a = at(wy);
      ctx.beginPath(); ctx.moveTo(a[0] + 2, wy); ctx.lineTo(a[1] - 2, wy); ctx.lineTo(br.x - 2, bot - 2); ctx.lineTo(bl.x + 2, bot - 2); ctx.closePath(); ctx.fill();
      if (m > 1.38) { ctx.fillStyle = "rgba(90,160,230,.6)"; ctx.fillRect(a[0] + 3, pot.soil - 3, a[1] - a[0] - 6, 4); }
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        const by = bot - 6 - ((state.time * 18 + i * 13) % Math.max(4, wh));
        ctx.beginPath(); ctx.arc(pot.x - 20 + i * 20, by, 2, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // cracks when very dry
    if (m < 0.18) {
      ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 1;
      [-28, -6, 18].forEach(function (dx) { ctx.beginPath(); ctx.moveTo(pot.x + dx, pot.soil); ctx.lineTo(pot.x + dx + 4, pot.soil + 8); ctx.lineTo(pot.x + dx, pot.soil + 14); ctx.stroke(); });
    }
    drawUnderground(p);
    // glass
    ctx.beginPath(); ctx.moveTo(tl.x, tl.y); ctx.lineTo(bl.x, bl.y); ctx.lineTo(br.x, br.y); ctx.lineTo(tr.x, tr.y);
    ctx.fillStyle = "rgba(220,245,255,.13)"; ctx.fill();
    ctx.strokeStyle = "rgba(235,250,255,.9)"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.moveTo(tl.x + 8, top + 6); ctx.lineTo(tl.x + 14, top + 6); ctx.lineTo(bl.x + 14, bot - 8); ctx.lineTo(bl.x + 8, bot - 8); ctx.fill();
    rr(tl.x - 3, top - 3, tr.x - tl.x + 6, 6, 3, "rgba(240,252,255,.85)");
    // name tag + water gauge
    rr(pot.x - 30, bot - 22, 60, 16, 4, "#fffbe9", "#c9b98d");
    label(INFO[p.kind].name, pot.x, bot - 14, { size: 10.5, color: "#3a2b10", bold: true });
    const gx = pot.x + w1 + 6, gy = top + 6, gh = bot - top - 12;
    rr(gx, gy, 7, gh, 3, "rgba(0,0,0,.35)");
    const mm = clamp(p.m / 1.45, 0, 1);
    const gc = p.m < 0.18 ? "#e0623a" : p.m > 1.05 ? "#3b7bd8" : p.m < 0.25 || p.m > 0.95 ? "#f2c037" : "#5fbf55";
    rr(gx + 1, gy + gh * (1 - mm), 5, gh * mm, 2, gc);
    ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 1;
    [0.25, 0.95].forEach(function (v) { const yy = gy + gh * (1 - v / 1.45); ctx.beginPath(); ctx.moveTo(gx - 2, yy); ctx.lineTo(gx + 9, yy); ctx.stroke(); });
  }
  function drawUnderground(p) {
    if (!p.planted) return;
    const pot = L.pots[p.i], sy = pot.soil + 18, g = p.g;
    const depthMax = pot.bottom - pot.soil - 10;
    const k = p.kind;
    if (k === "fern") {
      if (g > 2.5) { ctx.strokeStyle = "rgba(240,230,210,.8)"; ctx.lineWidth = 1; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(pot.x + i * 8, pot.soil + 2); ctx.lineTo(pot.x + i * 11, pot.soil + 8 + prog(g, 2.5, 12) * 26); ctx.stroke(); } }
      return;
    }
    const rootLen = ease(prog(g, 0.6, 11)) * depthMax * (k === "pine" ? 0.8 : 1);
    const xs = k === "sunflower" ? [-20, 20] : [k === "pea" ? -6 : 0];
    xs.forEach(function (dx) {
      const x0 = pot.x + dx;
      // seed (stays underground for the pea; lifted for bean/sunflower)
      const lifted = k === "bean" ? prog(g, 2.6, 3.5) : k === "sunflower" ? prog(g, 1.4, 2) : k === "pine" ? prog(g, 2, 2.6) : 0;
      if (lifted < 1) {
        const yy = lerp(sy, pot.soil - 2, lifted);
        if (k === "pea") E(x0, yy, 7, 7, mix("#b8c46a", "#8b7a3a", prog(g, 6, 14)), "rgba(0,0,0,.3)");
        else if (k === "bean") E(x0, yy, 9, 6, "#f4ead8", "rgba(0,0,0,.3)");
        else if (k === "sunflower") E(x0, yy, 4, 7, "#3b3b3b", "#ddd", 0.3);
        else E(x0, yy, 3.5, 5, "#5a3a22", null);
      }
      if (rootLen > 1) {
        ctx.strokeStyle = "rgba(250,244,225,.92)"; ctx.lineWidth = 2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x0, sy); ctx.quadraticCurveTo(x0 + Math.sin(dx) * 6, sy + rootLen * 0.5, x0 + 3, sy + rootLen); ctx.stroke();
        ctx.lineWidth = 1;
        p.roots.forEach(function (r) {
          const by = sy + r[0] * rootLen, bl = r[2] * rootLen * 0.55;
          if (bl < 2) return;
          ctx.beginPath(); ctx.moveTo(x0, by); ctx.quadraticCurveTo(x0 + Math.sign(r[1]) * bl * 0.6, by + bl * 0.2, x0 + Math.sin(r[1]) * bl, by + Math.cos(r[1]) * bl * 0.7); ctx.stroke();
          // root hairs
          ctx.strokeStyle = "rgba(250,244,225,.45)";
          for (let h = 0; h < 4; h++) { const hx = x0 + Math.sin(r[1]) * bl * (0.5 + h * 0.12), hy = by + Math.cos(r[1]) * bl * 0.7 * (0.5 + h * 0.12); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 2, hy + 3); ctx.stroke(); }
          ctx.strokeStyle = "rgba(250,244,225,.92)";
          // nodules on pea and bean roots
          if ((k === "pea" || k === "bean") && g > 7) E(x0 + Math.sin(r[1]) * bl * 0.6, by + Math.cos(r[1]) * bl * 0.42, 2.6, 2.6, "#f1d6c6");
        });
      }
    });
  }
  function drawPea(p, G) {
    const pts = G.stems[0], g = p.g, lc = leafColor(p), dr = droopOf(p);
    if (!pts) {
      if (g > 1.6) { ctx.strokeStyle = lc; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(L.pots[p.i].x - 6, L.pots[p.i].soil, 4, Math.PI, 0); ctx.stroke(); }
      return;
    }
    line(pts, 3, mix("#5ea33a", "#9aa64a", dr));
    for (let n = 2; n < pts.length; n += 2) {
      const q = pts[n];
      if (n / pts.length > G.H / 148 + 0.1) break;
      const fr = 1 - n / pts.length;
      [-1, 1].forEach(function (s) { leaf(q.x, q.y, -Math.PI / 2 + s * (1.1 + dr * 0.9) + q.th, 14 + fr * 6, 6, lc, true); });
    }
    // tendrils reach for the trellis and coil
    const coil = prog(g, 6, 9);
    [pts.length - 1, pts.length - 4].forEach(function (n, j) {
      const q = pts[n];
      if (!q || g < 4) return;
      const tx = q.x + (j ? 18 : -20), ty = q.y - 6;
      ctx.strokeStyle = mix("#7bc24f", "#a8b45a", dr); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(lerp(q.x, tx, 0.5), q.y - 14, tx, ty); ctx.stroke();
      if (coil > 0) {
        ctx.beginPath();
        for (let a = 0; a < coil * 14; a += 0.4) { const r = 4 - a * 0.15; ctx.lineTo(tx + Math.cos(a) * Math.max(1, r), ty + Math.sin(a) * Math.max(1, r) + a * 0.6); }
        ctx.stroke();
      }
    });
    // flowers
    if (g >= 12) {
      const fo = prog(g, 12, 13.5);
      [6, 8, 10].forEach(function (n, j) {
        const q = pts[n]; if (!q) return;
        const x = q.x + (j % 2 ? 14 : -14), y = q.y + 2;
        if (g < 16 || j === 1) {
          E(x, y, 6 * fo, 5 * fo, "#fbe9f2", "#d98cb3");
          E(x + 3, y + 2, 3 * fo, 3 * fo, "#e7a6c8");
        }
        if (g >= 16) drawPod(x, y + 4, prog(g, 16, 21), p.podsOpen, j);
      });
    }
  }
  function drawPod(x, y, t, open, j) {
    const len = 10 + t * 26, w = 3 + t * 5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(1.25 + (j - 1) * 0.25);
    if (open) {
      leaf(0, -3, -0.2, len, w * 0.8, "#78b648");
      leaf(0, 3, 0.2, len, w * 0.8, "#6aa63c");
      for (let i = 0; i < 5; i++) E(5 + i * len / 6, 0, 3.4, 3.4, "#a6d86b", "#5e9a35");
    } else {
      leaf(0, 0, 0, len, w, "#6fb34a", true);
      if (t > 0.6) for (let i = 0; i < 5; i++) E(5 + i * len / 6, 0, 3 * t, 3 * t, "rgba(255,255,255,.22)");
    }
    ctx.restore();
  }
  function drawBean(p, G) {
    const pot = L.pots[p.i], g = p.g, lc = leafColor(p), dr = droopOf(p);
    if (g >= 1.5 && g < 3.5) {
      // the hook pushes up first, pulling the seed leaves behind it
      const h = prog(g, 1.5, 2.8) * 24, open = prog(g, 2.8, 3.5);
      ctx.strokeStyle = "#8cc152"; ctx.lineWidth = 3.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(pot.x - 6, pot.soil + 2);
      ctx.quadraticCurveTo(pot.x - 4, pot.soil - h * 1.4, lerp(pot.x + 8, pot.x - 2, open), pot.soil - h * lerp(0.4, 1.1, open));
      ctx.stroke();
      if (open > 0) { E(pot.x - 6, pot.soil - h * 1.1, 7, 4.5, "#e9dfb0", null, -0.4); E(pot.x + 4, pot.soil - h * 1.1, 7, 4.5, "#e9dfb0", null, 0.4); }
      return;
    }
    const pts = G.stems[0];
    if (!pts) return;
    // twines around the pole once it is tall enough
    const tw = prog(g, 5, 8), poleX = pot.x + 10;
    const twPts = pts.map(function (q, n) {
      const s = n / (pts.length - 1);
      return { x: lerp(q.x, poleX + Math.sin(s * 14 + 1) * 6, tw * s), y: q.y };
    });
    line(twPts, 3, mix("#6aa83a", "#9aa64a", dr));
    // seed leaves (cotyledons) low on the stem, then true leaves
    const c = twPts[2];
    if (g < 9) { E(c.x - 7, c.y, 7, 4.5, "#e3d79a", null, -0.5 - dr); E(c.x + 7, c.y, 7, 4.5, "#e3d79a", null, 0.5 + dr); }
    for (let n = 4; n < twPts.length; n += 2) {
      const q = twPts[n], s = n % 4 ? 1 : -1;
      if (G.H < n * 13) break;
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(s * (0.4 + dr * 0.9));
      leaf(0, 0, -Math.PI / 2 - 0.5, 15, 8, lc, true); leaf(0, 0, -Math.PI / 2 + 0.5, 15, 8, lc, true); leaf(0, 0, -Math.PI / 2, 18, 9, lc, true);
      ctx.restore();
    }
    if (g >= 13) [5, 8, 10].forEach(function (n, j) {
      const q = twPts[n]; if (!q) return;
      if (g < 16) E(q.x + (j ? 9 : -9), q.y + 4, 4, 3.5, "#efe2f6", "#b08bc6");
      else {
        const t = prog(g, 16, 20), len = 12 + t * 36;
        ctx.strokeStyle = "#4f9a2f"; ctx.lineWidth = 3 + t * 2.5; ctx.lineCap = "round";
        [-1, 1].forEach(function (s) {
          ctx.beginPath(); ctx.moveTo(q.x + s * 4, q.y + 2);
          ctx.quadraticCurveTo(q.x + s * 10, q.y + len * 0.6, q.x + s * 6, q.y + len); ctx.stroke();
        });
      }
    });
  }
  function drawSunflower(p, G) {
    const g = p.g, lc = leafColor(p), dr = droopOf(p);
    G.stems.forEach(function (pts, j) {
      line(pts, 2 + prog(g, 3, 12) * 3.5, mix("#5c9b36", "#a2a24c", dr));
      const H = G.H;
      // seed leaves early, big heart leaves later
      if (g < 7) {
        const t = pts[pts.length - 1];
        leaf(t.x, t.y, -Math.PI + 0.3 + dr, 10, 5, "#73b043"); leaf(t.x, t.y, -0.3 - dr, 10, 5, "#73b043");
      }
      for (let n = 3; n < pts.length - 1; n += 2) {
        const q = pts[n], s = (n + j) % 4 ? 1 : -1;
        if (H < 40) break;
        leaf(q.x, q.y, s > 0 ? -0.2 + dr * 1.2 : Math.PI + 0.2 - dr * 1.2, 16 + prog(g, 4, 12) * 12, 8 + prog(g, 4, 12) * 5, lc, true);
      }
      if (g >= 9) {
        const h = p.heads[j];
        if (!h) return;
        const face = clamp(Math.sin(h.th) * 2.2, -1, 1);
        ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.th * 0.6);
        if (h.open < 1) {
          E(0, 0, h.r * 0.75, h.r * 0.75, "#4f8f2e", "#2f6d1c");
          for (let i = 0; i < 8; i++) leaf(0, 0, i * 0.785, h.r * 0.95, 3, "#5aa33a");
        }
        if (h.open > 0) {
          const sx = 1 - Math.abs(face) * 0.35;
          ctx.scale(sx, 1);
          const pr = h.r * (0.6 + 0.4 * h.open);
          for (let i = 0; i < 18; i++) leaf(0, 0, i * 0.349 + 0.1, pr * 1.55 * h.open + 2, 4.5, mix("#ffd23f", "#d1a41c", p.seeds[j]));
          E(0, 0, h.r * 0.62, h.r * 0.62, mix("#9a5b14", "#4a2d10", p.seeds[j]));
          // florets or seeds in a sunflower spiral
          const n = Math.round(30 + h.r * 2);
          for (let i = 0; i < n; i++) {
            const a = i * 2.39996, rr2 = Math.sqrt(i / n) * h.r * 0.58;
            const seedNow = i / n < p.seeds[j];
            ctx.fillStyle = seedNow ? (i % 2 ? "#2c2219" : "#e8e0cc") : (p.poll[j] > 0 && i % 3 === 0 ? "#ffe066" : "#c07a1e");
            ctx.fillRect(Math.cos(a) * rr2 - 1, Math.sin(a) * rr2 - 1, seedNow ? 2.4 : 2, seedNow ? 2.4 : 2);
          }
          if (p.poll[j] >= 1 && p.seeds[j] < 1 && !reduced) { ctx.strokeStyle = "rgba(255,230,100," + (0.5 + 0.4 * Math.sin(state.time * 6)) + ")"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, h.r * 0.68, 0, Math.PI * 2); ctx.stroke(); }
        }
        ctx.restore();
        if (h.open >= 1 && p.poll[j] < 1 && state.started) {
          const bob = Math.sin(state.time * 4) * 3;
          label(p.poll[j] > 0 ? "½ pollinated" : "needs pollen", h.x, h.y - h.r * 1.6 - 8 + bob, { size: 10.5, bg: "rgba(160,90,0,.85)" });
        }
      }
    });
  }
  function drawFern(p) {
    const pot = L.pots[p.i], g = p.g, lc = leafColor(p), dr = droopOf(p);
    if (g >= 2.5 && g < 9) {
      const s = prog(g, 2.5, 3.5) * (1 - prog(g, 8, 9));
      ctx.save(); ctx.translate(pot.x - 18, pot.soil - 2); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-10, -4, -10, -14, -2, -12); ctx.lineTo(0, -9); ctx.lineTo(2, -12); ctx.bezierCurveTo(10, -14, 10, -4, 0, 0);
      ctx.fillStyle = "#6cc04a"; ctx.fill(); ctx.restore();
    }
    if (g < 6) return;
    const fronds = [[-0.55, 1], [0.05, 0.9], [0.6, 1], [-0.25, 0.75], [0.35, 0.7]];
    fronds.forEach(function (f, i) {
      const start = 6 + i * 1.1;
      if (g < start) return;
      const u = ease(prog(g, start, start + 4.5));
      const len = 84 * f[1] * (0.55 + 0.45 * u);
      const base = f[0] + p.lean * 0.6 + Math.sign(f[0] || 1) * dr * 0.9;
      drawFrond(pot.x + f[0] * 10, pot.soil, base, len, u, lc, g >= 15 + i * 0.2 && !p.sporesOut ? 1 : g >= 15 ? 0.5 : 0);
    });
  }
  function drawFrond(x0, y0, ang, len, u, color, sori) {
    let x = x0, y = y0, th = ang;
    const n = 30, ds = len / n, pts = [{ x, y, th }];
    const coilStart = u;
    for (let i = 1; i <= n; i++) {
      const s = i / n;
      let k = 0.012 * (ang >= 0 ? 1 : -1);
      if (s > coilStart) k = (ang >= 0 ? 1 : -1) * (0.08 + (s - coilStart) * 1.6);
      th += k * ds;
      x += Math.sin(th) * ds; y -= Math.cos(th) * ds;
      pts.push({ x, y, th, s });
    }
    line(pts, 2, "#4a7d2a");
    for (let i = 2; i < pts.length; i += 2) {
      const q = pts[i];
      if (q.s > coilStart + 0.02) break;
      const pl = 12 * (1 - q.s * 0.75);
      leaf(q.x, q.y, q.th - Math.PI / 2 + 0.4, pl, 3.2, color);
      leaf(q.x, q.y, q.th + Math.PI / 2 - 0.4, pl, 3.2, color);
      if (sori) {
        ctx.fillStyle = sori > 0.7 ? "#8a4f1f" : "rgba(138,79,31,.4)";
        [-1, 1].forEach(function (sd) { const a = q.th + sd * (Math.PI / 2 - 0.4); ctx.beginPath(); ctx.arc(q.x + Math.cos(a - Math.PI / 2) * pl * 0.5, q.y + Math.sin(a - Math.PI / 2) * pl * 0.5 + 1.5, 2, 0, Math.PI * 2); ctx.fill(); });
      }
    }
  }
  function drawPine(p, G) {
    const pts = G.stems[0], g = p.g;
    if (!pts) return;
    line(pts, 2 + prog(g, 8, 14) * 1.5, mix("#7aa04a", "#7a5a32", prog(g, 8, 14)));
    const t = pts[pts.length - 1];
    const ring = prog(g, 4, 8), dr = droopOf(p);
    if (ring > 0) {
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.32 + p.lean * 0.4;
        ctx.strokeStyle = mix("#3f8a3a", "#9aa64a", dr); ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x + Math.cos(a + dr * Math.sign(a + Math.PI / 2) * 0.8) * 16 * ring, t.y + Math.sin(a + dr * 0.6) * 16 * ring); ctx.stroke();
      }
    }
    const more = prog(g, 9, 13);
    if (more > 0) for (let n = 2; n < pts.length; n++) {
      const q = pts[n];
      [-1, 1].forEach(function (s) { ctx.strokeStyle = "#2f7a33"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x + s * 11 * more, q.y - 7 * more); ctx.stroke(); });
    }
    if (g < 6) E(t.x, t.y - 4, 3.5, 6, "#6b4a2b", "#3d2a18");
  }
  function drawItems() {
    items.forEach(function (it) {
      if (it.gone) return;
      if (it.type === "seed") drawSeedItem(it);
      else if (it.type === "wing") drawWing(it);
    });
    if (!lens.held) drawLensItem(lens.x, lens.y, false);
    if (!can.held) drawCan(can.x, can.y, 0);
    drawBee();
    if (lens.held) drawLensItem(lens.x, lens.y, true);
    if (can.held) drawCan(can.x, can.y, can.tilt);
  }
  function drawSeedItem(it) {
    const x = it.x, y = it.y, k = it.kind;
    if (it.held) { ctx.fillStyle = "rgba(0,0,0,.25)"; E(x + 4, y + 12, 16, 5, "rgba(0,0,0,.25)"); }
    if (k === "pea") { E(x - 6, y, 7, 7, "#a9c45e", "#6a8a2e"); E(x + 6, y + 3, 7, 7, "#b8d06a", "#6a8a2e"); }
    else if (k === "bean") { E(x - 5, y, 10, 6.5, "#f3e9d6", "#b9a98a", 0.3); E(x + 7, y + 4, 10, 6.5, "#f3e9d6", "#b9a98a", -0.2); }
    else if (k === "sunflower") { E(x - 6, y, 4.5, 9, "#2f2f2f", "#ddd", 0.3); E(x + 6, y + 2, 4.5, 9, "#2f2f2f", "#ddd", -0.2); }
    else if (k === "fern") {
      rr(x - 14, y - 16, 28, 32, 3, "#f6efdc", "#b9a98a");
      ctx.fillStyle = "#8a5a2b"; for (let i = 0; i < 12; i++) ctx.fillRect(x - 9 + (i * 7) % 18, y - 8 + Math.floor(i / 3) * 5, 1.6, 1.6);
      label("spores", x, y + 10, { size: 7.5, color: "#5a4020", bold: true });
    } else drawCone(x, y, it.opening || 0);
    if (!it.held && state.started && it.home && !plants.some((p) => p.planted) && Math.sin(state.time * 4) > 0.3) {
      ctx.strokeStyle = "rgba(255,210,63,.85)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    }
  }
  function drawCone(x, y, open) {
    ctx.save(); ctx.translate(x, y);
    const w = 11 + open * 9, h = 18 + open * 3;
    E(0, 0, w, h, "#6b4a2b");
    for (let r = 0; r < 6; r++) for (let c = -2; c <= 2; c++) {
      const yy = -h + 6 + r * (h * 2 - 10) / 5, xx = c * (w / 2.6) * (1 - Math.abs(yy) / (h * 1.2));
      ctx.save(); ctx.translate(xx, yy); ctx.rotate(c * 0.25 * (1 + open));
      E(0, 0, 3.5 + open * 2, 2.4 + open * 1.5, open > 0.3 ? "#b88a52" : "#8a6238", "#4d331c");
      ctx.restore();
    }
    ctx.restore();
  }
  function drawWing(it) {
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.falling ? it.spin : 0.4);
    E(0, 0, 4, 3, "#3d2a18");
    ctx.beginPath(); ctx.moveTo(2, -2); ctx.quadraticCurveTo(16, -8, 20, 0); ctx.quadraticCurveTo(14, 4, 2, 2); ctx.closePath();
    ctx.fillStyle = "rgba(200,160,110,.75)"; ctx.fill(); ctx.strokeStyle = "rgba(90,60,30,.6)"; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.restore();
    if (!it.falling && !it.held && Math.sin(state.time * 5) > 0) { ctx.strokeStyle = "rgba(255,210,63,.85)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(it.x + 6, it.y, 18, 0, Math.PI * 2); ctx.stroke(); }
  }
  function drawCan(x, y, tilt) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-tilt * 0.75);
    ctx.strokeStyle = "#2c6a8a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(-40, -22); ctx.stroke();
    E(-42, -23, 5, 3.5, "#3b86ad", null, -0.5);
    rr(-16, -18, 34, 34, 7, "#3b86ad", "#1f5470");
    ctx.lineWidth = 4; ctx.strokeStyle = "#1f5470";
    ctx.beginPath(); ctx.arc(14, -6, 13, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    rr(-12, -12, 10, 22, 4, "rgba(255,255,255,.25)");
    ctx.restore();
  }
  function drawBee() {
    const x = bee.x, y = bee.y;
    ctx.save(); ctx.translate(x, y); ctx.rotate(clamp(bee.vx / 400, -0.5, 0.5));
    const fl = bee.home ? 0.2 : Math.sin(bee.wing) * 0.9;
    E(-4, -8, 9, 5 + fl * 2, "rgba(230,245,255,.8)", "rgba(120,140,160,.6)", -0.5);
    E(5, -8, 9, 5 - fl * 2, "rgba(230,245,255,.8)", "rgba(120,140,160,.6)", 0.5);
    E(0, 0, 13, 9, "#f2b51d", "#3a2b05");
    ctx.fillStyle = "#2a1f05"; ctx.fillRect(-5, -8, 3.5, 16); ctx.fillRect(2, -8, 3.5, 16);
    E(13, -1, 6, 6, "#2a1f05");
    E(15, -3, 1.6, 1.6, "#fff");
    if (bee.pollen > 0) { E(-4, 8, 4, 3, "#ffe066"); E(4, 8, 4, 3, "#ffe066"); }
    ctx.restore();
  }
  function drawLensItem(x, y, active) {
    const R = active ? 64 : 22;
    if (active) {
      const p = potHit(x, y, 30);
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = "rgba(30,90,170,.35)"; ctx.fillRect(x - R, y - R, R * 2, R * 2);
      ctx.strokeStyle = "rgba(180,230,255,.3)"; ctx.lineWidth = 1;
      for (let gx = x - R; gx < x + R; gx += 12) { ctx.beginPath(); ctx.moveTo(gx, y - R); ctx.lineTo(gx, y + R); ctx.stroke(); }
      ctx.restore();
      if (p) drawXray(p, x, y, R);
    }
    ctx.strokeStyle = "#2b3a44"; ctx.lineWidth = active ? 6 : 4;
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = active ? 9 : 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.25, y + R * 1.25); ctx.stroke();
    if (!active) { ctx.fillStyle = "rgba(120,190,255,.35)"; ctx.beginPath(); ctx.arc(x, y, R - 2, 0, Math.PI * 2); ctx.fill(); }
  }

  /* ---------- X-ray diagram (an animated labeled drawing, opened by the lens) ---------- */
  function drawXray(p, lx, ly) {
    const pw = 270, ph = 170;
    let bx = lx + 90, by = ly - ph - 30;
    if (bx + pw > vw - 10) bx = lx - 90 - pw;
    bx = clamp(bx, 10, vw - pw - 10); by = clamp(by, 26, vh - ph - 10);
    rr(bx, by, pw, ph, 14, "rgba(8,30,60,.92)", "rgba(150,220,255,.8)");
    const t = state.time, cx = bx + pw / 2, cy = by + ph / 2 + 8;
    const k = p.kind;
    let title = "Inside the pot";
    ctx.lineWidth = 2;
    const show = function (i) { return reduced ? 1 : clamp((t * 1.5) % 6 - i * 0.5, 0, 1); };
    const tag = function (txt, x1, y1, x2, y2, i) {
      const a = show(i); if (a <= 0) return;
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      E(x1, y1, 2.5, 2.5, "#ffe066");
      label(txt, x2, y2, { size: 11, bold: true, bg: "rgba(255,224,102,.95)", color: "#1d2a12", align: x2 < x1 ? "center" : "center" });
      ctx.globalAlpha = 1;
    };
    if (!p.planted) {
      title = "Empty pot: soil, water, and air";
      for (let i = 0; i < 40; i++) E(bx + 30 + (i * 47) % (pw - 60), by + 40 + (i * 29) % (ph - 60), 6, 5, "#a0784a");
      E(cx - 30, cy + 10, 5, 4, "rgba(255,255,255,.4)"); E(cx + 40, cy - 10, 5, 4, "rgba(110,180,255,.7)");
      tag("air space", cx - 30, cy + 10, cx - 80, cy + 50, 0);
      tag("water", cx + 40, cy - 10, cx + 80, cy - 40, 1);
    } else if (k === "fern" && p.g >= 13) {
      title = "Under a fern frond";
      ctx.strokeStyle = "#7ec850"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + 30, cy - 30); ctx.lineTo(bx + pw - 30, cy - 30); ctx.stroke();
      for (let i = 0; i < 6; i++) { leaf(bx + 50 + i * 34, cy - 30, 0.9, 30, 8, "#5aa33a"); E(bx + 62 + i * 34, cy - 14, 4, 4, "#8a4f1f"); }
      for (let i = 0; i < 10; i++) E(bx + 70 + i * 16, cy + 10 + ((t * 20 + i * 9) % 40), 1.5, 1.5, "#c08a4a");
      tag("sori (spore clusters)", bx + 96, cy - 14, cx - 40, cy + 55, 0);
      tag("spores", bx + 150, cy + 25, cx + 80, cy + 60, 1);
    } else if ((k === "pea" || k === "bean") && p.g >= 7) {
      title = "Roots of a " + INFO[k].name.toLowerCase();
      ctx.strokeStyle = "#f5eedc"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, by + 34); ctx.lineTo(cx, by + ph - 20); ctx.stroke();
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) { const yy = by + 50 + i * 22, s = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(cx, yy); ctx.lineTo(cx + s * 70, yy + 18); ctx.stroke(); E(cx + s * 40, yy + 10, 5 + Math.sin(t * 3 + i) * 0.8, 5, "#f1c6b6", "#c98a7a"); }
      for (let i = 0; i < 16; i++) { const yy = by + 40 + i * 7; ctx.beginPath(); ctx.moveTo(cx, yy); ctx.lineTo(cx + (i % 2 ? 5 : -5), yy + 3); ctx.stroke(); }
      tag("root nodules", cx - 40, by + 60, bx + 60, by + 44, 0);
      tag("root hairs", cx + 4, by + 120, bx + pw - 60, by + ph - 26, 1);
      tag("main root", cx, by + 90, bx + pw - 56, by + 70, 2);
      if (show(0) > 0.9) unlock("lab-nodules", { x: lx, y: ly });
    } else if (p.g < 3 && k !== "fern") {
      title = k === "pine" ? "Inside a pine seed" : "Inside a " + (k === "sunflower" ? "sunflower" : k) + " seed";
      const grow = reduced ? 1 : (t * 0.5) % 1;
      E(cx, cy, 58, 40, "#c9a86a", "#f3e3b8");
      E(cx - 2, cy, 50, 33, "#efe1b4");
      ctx.strokeStyle = "#b8a27a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 48, cy); ctx.lineTo(cx + 46, cy); ctx.stroke();
      ctx.strokeStyle = "#9ccf6a"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(cx + 34, cy - 4); ctx.lineTo(cx + 44 + grow * 30, cy + 4 + grow * 20); ctx.stroke();
      leaf(cx + 30, cy - 6, -2.4, 14, 5, "#7cbf4a");
      tag("seed coat", cx - 52, cy - 18, bx + 54, by + 30, 0);
      tag("cotyledon (stored food)", cx - 20, cy + 12, cx - 40, by + ph - 18, 1);
      tag("radicle (baby root)", cx + 50 + grow * 24, cy + 12 + grow * 16, bx + pw - 64, by + ph - 40, 2);
      tag("baby shoot", cx + 24, cy - 14, bx + pw - 60, by + 32, 3);
      if (show(1) > 0.9 && k !== "pine") unlock("lab-seed", { x: lx, y: ly });
    } else {
      title = "How the " + INFO[k].name.toLowerCase() + " works";
      ctx.strokeStyle = "#8fd06a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, by + ph - 28); ctx.lineTo(cx, by + 40); ctx.stroke();
      leaf(cx, by + 70, -0.5, 60, 18, "#5aa33a", true); leaf(cx, by + 92, Math.PI + 0.5, 60, 18, "#5aa33a", true);
      ctx.strokeStyle = "#f5eedc"; ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(cx, by + ph - 28); ctx.lineTo(cx + i * 18, by + ph - 6); ctx.stroke(); }
      for (let i = 0; i < 4; i++) E(cx, by + ph - 30 - ((t * 40 + i * 30) % 110), 3, 4, "#6fc3ff");
      E(cx + 70 + Math.sin(t * 2) * 6, by + 46, 12, 12, "rgba(255,224,102,.9)");
      tag("leaves make food from light", cx + 40, by + 60, bx + pw - 80, by + 24, 0);
      tag("stem carries water up", cx, by + 110, bx + 70, by + 96, 1);
      tag("roots take in water", cx - 30, by + ph - 10, bx + 66, by + ph - 18, 2);
    }
    label(title, bx + 12, by + 14, { size: 12, bold: true, align: "left", color: "#bfe6ff" });
  }

  function drawParticles() {
    parts.forEach(function (q) {
      const a = clamp(1 - q.life / q.max, 0, 1);
      if (q.kind === "pea") { E(q.x, q.y, q.r, q.r, "#86c94a", "#4f8a2a"); return; }
      ctx.globalAlpha = q.kind === "petal" ? 1 : a;
      if (q.kind === "petal") { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.life * 3 + q.spin); E(0, 0, q.r, q.r * 0.5, q.c); ctx.restore(); }
      else if (q.kind === "spark") { ctx.fillStyle = q.c; ctx.fillRect(q.x - q.r / 2, q.y - q.r / 2, q.r, q.r); }
      else E(q.x, q.y, q.r, q.r, q.c);
      ctx.globalAlpha = 1;
    });
  }
  function drawHand() {
    if (!state.kb.on || !state.started) return;
    const x = state.kb.x, y = state.kb.y;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#c6362c"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 20, y); ctx.moveTo(x, y - 20); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 20); ctx.stroke();
  }
  function drawStatus() {
    // small status tag above each pot: thirsty, flooded, needs light
    plants.forEach(function (p) {
      if (!p.planted || !state.started) return;
      const pot = L.pots[p.i];
      let msg = null, c = "rgba(0,0,0,.6)";
      if (p.m < 0.18) { msg = "💧 thirsty"; c = "rgba(200,80,40,.9)"; }
      else if (p.m > 1.05) { msg = "🌊 too wet"; c = "rgba(40,90,190,.9)"; }
      else if (p.rate < 0.2 && p.g >= 1.5 && state.speed > 0 && p.light < 0.3) { msg = "🌙 needs light"; c = "rgba(60,50,120,.9)"; }
      else if (p.kind === "fern" && p.m < 0.42) { msg = "💧 likes damp"; c = "rgba(200,120,40,.9)"; }
      else if (finalOf(p)) { msg = "✓ " + INFO[p.kind].final; c = "rgba(46,125,74,.92)"; }
      if (msg) label(msg, pot.x, pot.bottom + 10, { size: 10.5, bg: c });
    });
  }

  function draw() {
    if (!L) return;
    const W = canvas.width, H = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    drawBackground();
    drawShades();
    drawBenches();
    plants.forEach(function (p) { drawPot(p, true); });
    plants.forEach(function (p) {
      const G = geom(p);
      if (p.kind === "pea") drawPea(p, G);
      else if (p.kind === "bean") drawBean(p, G);
      else if (p.kind === "sunflower") drawSunflower(p, G);
      else if (p.kind === "fern") drawFern(p);
      else drawPine(p, G);
    });
    plants.forEach(function (p) { drawPot(p, false); });
    // night shading
    const night = 1 - daylight();
    if (night > 0.02) {
      ctx.fillStyle = "rgba(10,16,45," + (night * 0.42) + ")"; ctx.fillRect(0, 0, vw, vh);
    }
    drawLamp();
    drawTray();
    drawDial();
    drawStatus();
    drawItems();
    drawParticles();
    drawHand();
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
    else { state.running = false; if (state.dirty) save(); }
  }
  function loop() {
    if (state.running || !state.started) return;
    state.running = true; last = 0;
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }).observe(stage);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) loop(); else if (state.dirty) save(); });
  window.addEventListener("pagehide", function () { if (state.dirty) save(); });

  /* ---------- go ---------- */
  setLamp(state.lamp.on);
  setSound(state.sound);
  setSpeed(0);
  renderLog();
  renderGoals(false);
  resize();
  if (state.coneOpen && !P.pine.planted) {
    const c = seedItems.pine;
    c.open = true; c.opening = 1; c.home = false; c.gone = false;
    const pp = L.pots[P.pine.i];
    c.x = pp.x + 70; c.y = pp.rim - 20;
    for (let i = 0; i < 2; i++) spawnWingSeed(c.x + i * 14, c.y);
  } else if (state.coneOpen) seedItems.pine.gone = true;
  if (state.pages.size || plants.some((p) => p.planted)) startBtn.textContent = "Back to the greenhouse (" + MAIN_PAGES.filter((pg) => state.pages.has(pg.id)).length + " / " + MAIN_PAGES.length + " pages)";

  window.__plants = {
    state, plants, items, bee, can, lens, wingSeeds, update, draw, unlock, geom, lightAt,
    layout: function () { return L; },
    start: function () { startBtn.click(); },
    plant: function (kind) { if (kind === "pine" && !state.coneOpen) openCone(seedItems.pine); seedItems[kind].gone = true; plantSeed(kind); },
    water: function (i, m) { plants[i].m = m; },
    grow: function (days, step) {
      step = step || 0.1;
      const s = state.speed; state.speed = 1;
      for (let d = 0; d < days; d += step) update(step);
      state.speed = s;
    },
    pollinate: function () { const s = P.sunflower; s.poll = [1, 1]; },
    popPods, releaseSpores, setLamp, setSpeed, toggleShade,
    xray: function (kind) { const p = P[kind], pot = L.pots[p.i]; lens.held = true; lens.x = pot.x; lens.y = pot.soil + 20; state.held = lens; draw(); },
    goals: function () { return GOALS.map((g) => [g.id, g.done()]); }
  };
})();
