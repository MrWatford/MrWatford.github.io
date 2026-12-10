/* Beaks & Wings Challenge — the Birds & Aviary wing activity.
   Part 1, Beak Buffet: pick a beak tool and use it hands-on at seven feeding
   stations. The right tool works; the wrong one fumbles. Each station then
   reveals the real bird with that kind of beak.
   Part 2, Flight School: fly five side-scrolling courses as birds with very
   different wings (soaring, hovering, swimming, silent, fast).
   Every bird unlocks an aviary-log page with a REAL photo and facts.
   Drawings here are game illustrations only; the log and gallery use real photos.
   Data: js/museum/revamp/birds-data.js. Test hook: window.__birds */
(function () {
  "use strict";
  const D = window.BIRD_AVIARY;
  const host = document.getElementById("beaks-wings");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";
  const STATION_TIME = 35, FEATHER_TIME = 12;

  const BIRD = {}; D.birds.forEach(function (b) { BIRD[b.id] = b; });
  const TOOL = {}; D.tools.forEach(function (t) { TOOL[t.id] = t; });
  const STATION = {}; D.stations.forEach(function (s) { STATION[s.id] = s; });
  const COURSE = {}; D.courses.forEach(function (c) { COURSE[c.id] = c; });

  /* ---------- DOM helpers ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(label, cls) { const b = el("button", cls || "dive-btn", label); b.type = "button"; return b; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function approach(v, target, step) { return v < target ? Math.min(target, v + step) : Math.max(target, v - step); }
  let seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function rr(a, b) { return a + Math.random() * (b - a); }

  /* ---------- tool icons (small SVGs for the tool rack) ---------- */
  const ICONS = {
    dropper: '<svg viewBox="0 0 40 40"><rect x="17" y="12" width="6" height="24" rx="3" fill="#cfefff" stroke="#3a6b80" stroke-width="2"/><ellipse cx="20" cy="9" rx="6" ry="6" fill="#e53935" stroke="#7a1c15" stroke-width="2"/><rect x="19" y="26" width="2" height="9" fill="#f9a825"/></svg>',
    pliers: '<svg viewBox="0 0 40 40"><path d="M14 4 L19 22 M26 4 L21 22" stroke="#c62828" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="23" r="3.5" fill="#90a4ae" stroke="#37474f" stroke-width="2"/><path d="M17 25 L16 36 L20 32 L24 36 L23 25" fill="#90a4ae" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/></svg>',
    chopsticks: '<svg viewBox="0 0 40 40"><path d="M12 3 L19 37 M28 3 L21 37" stroke="#a1683a" stroke-width="3.5" stroke-linecap="round"/><path d="M12 3 L14 12 M28 3 L26 12" stroke="#5d3a1a" stroke-width="4" stroke-linecap="round"/></svg>',
    chisel: '<svg viewBox="0 0 40 40"><rect x="15" y="3" width="10" height="17" rx="4" fill="#a1683a" stroke="#5d3a1a" stroke-width="2"/><path d="M17 20 L23 20 L24 31 L16 31 Z" fill="#b0bec5" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/><path d="M15 31 L25 31 L22 37 L18 37 Z" fill="#eceff1" stroke="#37474f" stroke-width="2" stroke-linejoin="round"/></svg>',
    tweezers: '<svg viewBox="0 0 40 40"><path d="M18 2 Q15 20 19 38 M22 2 Q25 20 21 38" fill="none" stroke="#78909c" stroke-width="3" stroke-linecap="round"/></svg>',
    strainer: '<svg viewBox="0 0 40 40"><rect x="18" y="2" width="4" height="20" rx="2" fill="#78909c"/><circle cx="20" cy="29" r="9" fill="#eceff1" stroke="#455a64" stroke-width="2.5"/><path d="M14 27 h12 M14 31 h12 M18 22 v14 M22 22 v14" stroke="#90a4ae" stroke-width="1.2"/></svg>',
    hook: '<svg viewBox="0 0 40 40"><rect x="18" y="2" width="5" height="18" rx="2" fill="#a1683a"/><path d="M20.5 19 L20.5 28 Q20.5 36 27 34 Q31 32 29 27" fill="none" stroke="#546e7a" stroke-width="3.5" stroke-linecap="round"/></svg>'
  };

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive bw");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage bw-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Beaks and Wings aviary. In the aviary, arrow keys choose a place and Enter opens it. At a feeding station, number keys 1 to 7 pick a tool, arrow keys move it, and Space uses it. In Flight School, Space or the up arrow flaps and the arrow keys steer.");
  let ctx = canvas.getContext("2d");

  const hud = el("div", "bw-hud");
  const chip = el("div", "bw-chip", "The Aviary");
  const meter = el("div", "bw-meter");
  const meterLabel = el("span", "bw-meter-label", "");
  const meterBar = el("span", "bw-meter-bar");
  const meterFill = el("b");
  meterBar.append(meterFill);
  const meterVal = el("strong", "", "");
  meter.append(meterLabel, meterBar, meterVal);
  meter.hidden = true;
  hud.append(chip, meter);
  const counter = el("div", "dive-hud-count bw-count");
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot");
  const copilotImg = el("img"); copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flash = el("div", "dive-flash");
  const tools = el("div", "bw-tools");
  tools.setAttribute("role", "toolbar");
  tools.setAttribute("aria-label", "Beak tools");
  const toolBtns = {};
  D.tools.forEach(function (t, i) {
    const b = el("button", "bw-tool");
    b.type = "button";
    b.innerHTML = ICONS[t.id];
    b.append(el("span", "", (i + 1) + " " + t.short));
    b.title = t.name + " (key " + (i + 1) + ")";
    b.setAttribute("aria-label", t.name);
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function () { pickTool(t.id); refocus(); });
    toolBtns[t.id] = b;
    tools.append(b);
  });
  tools.hidden = true;
  const overlay = el("div", "dive-start bw-overlay");
  const overlayCard = el("div", "dive-start-card");
  overlay.append(overlayCard);
  stage.append(canvas, hud, counter, tools, toast, copilot, flash, overlay);

  const controls = el("div", "dive-controls");
  const bHome = btn("🏠 Back to the aviary");
  const bFlight = btn("🪶 Flight School");
  const bRetry = btn("↺ Restart this");
  const bSound = btn("🔇 Sound: off");
  const bFull = btn("⛶ Full screen");
  controls.append(bHome, bFlight, bRetry, bSound, bFull);
  left.append(stage, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Challenge goals and aviary log");
  side.append(el("h3", "", "Challenge goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Aviary log ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Each bird you meet unlocks a page with a real photo. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start the challenge over");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card bw-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().birdsActivity || {};
  const state = {
    mode: "intro", started: false, running: false, time: 0,
    birds: new Set(Array.isArray(saved.birds) ? saved.birds.filter((b) => BIRD[b]) : []),
    feathers: new Set(Array.isArray(saved.feathers) ? saved.feathers : []),
    courses: new Set(Array.isArray(saved.courses) ? saved.courses : []),
    sound: Boolean(saved.sound), celebrated: false, hubSel: 0, shake: 0, said: {}
  };
  if (state.birds.size === D.birds.length) state.celebrated = true;
  let vw = 960, vh = 540, scale = 1;
  const ptr = { x: 480, y: 270, down: false, edge: false, upEdge: false, downAt: 0, px: 480, py: 270, speed: 0, inside: false, kb: false };
  const input = { up: false, down: false, left: false, right: false, upEdge: false, space: false };
  let station = null, flight = null, reveal = null;
  const parts = [], pops = [];

  function save() {
    Progress.save({ birdsActivity: { birds: Array.from(state.birds), feathers: Array.from(state.feathers), courses: Array.from(state.courses), sound: state.sound } });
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
    good: function () { tone(660, 0.1, "triangle", 0.09); setTimeout(function () { tone(990, 0.16, "triangle", 0.09); }, 90); },
    boing: function () { tone(300, 0.25, "square", 0.05, 120); },
    crunch: function () { noise(0.12, 0.25, 2500); },
    splash: function () { noise(0.3, 0.18, 900); },
    knock: function () { tone(180, 0.07, "square", 0.08); noise(0.05, 0.15, 1800); },
    sip: function () { tone(880 + Math.random() * 200, 0.05, "sine", 0.04); },
    flap: function () { noise(0.08, 0.06, 700); },
    found: function () { [523, 659, 784, 1047].forEach(function (f, i) { setTimeout(function () { tone(f, 0.18, "triangle", 0.08); }, i * 90); }); },
    bump: function () { tone(120, 0.18, "sawtooth", 0.06, 70); }
  };

  /* ---------- talking, toasts, pops, particles ---------- */
  let sayTimer = 0;
  function say(text, ms) {
    copilotSay.textContent = text;
    copilot.hidden = false;
    copilot.classList.remove("is-in"); void copilot.offsetWidth; copilot.classList.add("is-in");
    clearTimeout(sayTimer);
    sayTimer = setTimeout(function () { copilot.hidden = true; }, ms || 4200);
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
  function pop(x, y, text, color) { pops.push({ x, y, text, color: color || "#fff", t: 0 }); }
  function burst(x, y, n, colors, speed, grav, size) {
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (speed || 160) * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (speed || 160) * 0.3, t: 0, life: 0.6 + Math.random() * 0.6,
        c: colors[i % colors.length], s: (size || 4) * (0.6 + Math.random() * 0.8), g: grav == null ? 500 : grav });
    }
  }
  function doFlash() { flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on"); }

  /* ---------- canvas drawing helpers ---------- */
  function E(x, y, rx, ry, fill, stroke, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function poly(pts, fill, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
  }
  function rect(x, y, w, h, fill, stroke, r) {
    ctx.beginPath();
    if (ctx.roundRect && r) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
  }
  function line(x1, y1, x2, y2, color, w) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = color; ctx.lineWidth = w || 2; ctx.lineCap = "round"; ctx.stroke();
  }
  function label(text, x, y, size, color, align, weight) {
    ctx.font = (weight || "800") + " " + size + "px 'Nunito Sans', sans-serif";
    ctx.textAlign = align || "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.strokeText(text, x, y);
    ctx.fillStyle = color || "#fff"; ctx.fillText(text, x, y);
  }
  function sky(top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, vh);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(-10, -10, vw + 20, vh + 20);
  }

  /* ---------- drawn birds (game sprites only) ---------- */
  const LOOK = {
    hummingbird: { body: "#3f9b4a", belly: "#e8f5e9", head: "#3f9b4a", throat: "#d81b60", beak: "thin", bl: 26, bc: "#222", wing: "#7cb342", wl: 26, ww: 7, tail: "#2e7d32", s: 0.6 },
    cardinal: { body: "#d32f2f", belly: "#e53935", head: "#e53935", mask: true, crest: "#e53935", beak: "cone", bl: 11, bc: "#ff7043", wing: "#b71c1c", wl: 26, ww: 10, tail: "#b71c1c", s: 0.85 },
    heron: { body: "#78909c", belly: "#b0bec5", head: "#eceff1", neck: "#90a4ae", legs: "#8d6e63", beak: "dagger", bl: 34, bc: "#f9a825", wing: "#607d8b", wl: 44, ww: 14, tail: "#546e7a", s: 1.15, cap: "#263238" },
    woodpecker: { body: "#212121", belly: "#2b2b2b", head: "#212121", crest: "#e53935", stripe: true, beak: "chisel", bl: 18, bc: "#455a64", wing: "#111", wl: 30, ww: 11, tail: "#111", s: 0.95 },
    curlew: { body: "#a1887f", belly: "#d7ccc8", head: "#a1887f", neck: null, legs: "#78909c", beak: "curve", bl: 46, bc: "#5d4037", wing: "#8d6e63", wl: 34, ww: 12, tail: "#8d6e63", s: 0.95, speck: true },
    flamingo: { body: "#f48fb1", belly: "#f8bbd0", head: "#f48fb1", neck: "#f48fb1", legs: "#ec407a", beak: "bent", bl: 22, bc: "#fce4ec", wing: "#ec407a", wl: 42, ww: 14, tail: "#ec407a", s: 1.1 },
    eagle: { body: "#4e342e", belly: "#4e342e", head: "#fafafa", beak: "hook", bl: 16, bc: "#fbc02d", wing: "#3e2723", wl: 70, ww: 22, tail: "#fafafa", s: 1.1, feet: "#fbc02d" },
    penguin: { body: "#263238", belly: "#fafafa", head: "#263238", beak: "tiny", bl: 10, bc: "#ff9800", wing: "#263238", wl: 20, ww: 7, tail: "#263238", s: 1, cheek: "#ffb300" },
    "snowy-owl": { body: "#f5f5f5", belly: "#ffffff", head: "#f5f5f5", owl: true, beak: "tiny", bl: 6, bc: "#424242", wing: "#eceff1", wl: 52, ww: 20, tail: "#e0e0e0", s: 1.05, speck: true },
    swift: { body: "#455a64", belly: "#607d8b", head: "#455a64", beak: "tiny", bl: 5, bc: "#222", wing: "#37474f", wl: 54, ww: 8, tail: "#37474f", s: 0.7, curved: true }
  };
  // flap: 0..1 wing phase (0 = up, 1 = down); glide = wings held out flat
  function drawBird(kind, x, y, sc, flap, face, opt) {
    const L = LOOK[kind] || LOOK.cardinal;
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.scale((face || 1) * sc * L.s, sc * L.s);
    if (opt.rot) ctx.rotate(opt.rot);
    const upright = opt.upright;
    if (upright && kind === "penguin") {
      // standing penguin
      const w = opt.waddle || 0;
      ctx.rotate(Math.sin(w) * 0.12);
      E(0, 0, 15, 26, L.body, "#111");
      E(3, 4, 10, 20, L.belly, false);
      E(2, -22, 11, 10, L.head, "#111");
      E(6, -18, 4, 3, L.cheek, false);
      E(6, -24, 1.6, 1.6, "#fff", false);
      poly([11, -22, 19, -19, 11, -18], L.bc, false);
      E(-11, -2, 5, 15, L.wing, "#111", 0.15 + (opt.flapArm || 0));
      E(-4, 26, 6, 3, "#ff9800", false); E(6, 26, 6, 3, "#ff9800", false);
      ctx.restore();
      return;
    }
    // legs (waders, standing birds)
    if (L.legs && !opt.flying) {
      line(-2, 10, -4, 52, L.legs, 2.5); line(4, 10, 6, 52, L.legs, 2.5);
    }
    if (opt.perch && !L.legs) { line(-3, 10, -5, 16, L.feet || "#795548", 2); line(4, 10, 5, 16, L.feet || "#795548", 2); }
    // tail
    poly([-18, -3, -36, -8 + (L.curved ? -2 : 0), -38, 4, -18, 5], L.tail, "rgba(0,0,0,.35)");
    // far wing
    const g = opt.glide;
    const ang = g ? -0.12 : -1.15 + flap * 1.7;
    function wing(alpha, dx) {
      ctx.save();
      ctx.translate(dx, -4);
      ctx.rotate(ang - (opt.flying ? 0 : 0));
      ctx.globalAlpha *= alpha;
      if (!opt.flying && !g) {
        ctx.rotate(-ang + 0.12);
        E(-4, 2, L.wl * 0.45, L.ww * 0.55, L.wing, "rgba(0,0,0,.35)", -0.1);
      } else if (L.curved) {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-L.wl * 0.3, -L.ww * 1.6, -L.wl * 0.9, -L.ww * 0.2 - L.wl * 0.45);
        ctx.quadraticCurveTo(-L.wl * 0.25, -L.ww * 0.2, 6, 3); ctx.closePath();
        ctx.fillStyle = L.wing; ctx.fill();
      } else {
        poly([2, 0, -L.wl * 0.25, -L.ww, -L.wl * 0.75, -L.ww * 0.9, -L.wl, -L.ww * 0.3, -L.wl * 0.8, L.ww * 0.15, -L.wl * 0.2, L.ww * 0.5],
          L.wing, "rgba(0,0,0,.35)");
        if (kind === "eagle") { for (let i = 0; i < 4; i++) line(-L.wl * 0.82, -L.ww * 0.5 + i * 5, -L.wl - 8, -L.ww * 0.6 + i * 7, L.wing, 3); }
        if (L.owl || kind === "snowy-owl") { for (let i = 0; i < 4; i++) E(-L.wl * (0.3 + i * 0.15), -L.ww * 0.2, 2, 2, "#455a64", false); }
      }
      ctx.restore();
    }
    if (opt.flying || g) wing(0.55, 4);
    // body
    E(0, 0, 21, 12, L.body, "rgba(0,0,0,.45)");
    E(3, 4, 15, 7, L.belly, false);
    if (L.speck) for (let i = 0; i < 7; i++) E(-12 + i * 4, -4 + (i % 3) * 3, 1.4, 1.2, kind === "snowy-owl" ? "#546e7a" : "#5d4037", false);
    // head (and neck)
    let hx = 18, hy = -9;
    if (L.neck && !opt.flying) {
      const nx = kind === "flamingo" ? 20 : 22, ny = kind === "flamingo" ? -46 : -40;
      ctx.beginPath(); ctx.moveTo(14, -4);
      ctx.quadraticCurveTo(30, -18, nx - 4, ny + 14);
      ctx.quadraticCurveTo(nx - 8, ny + 4, nx, ny);
      ctx.strokeStyle = L.neck; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.stroke();
      hx = nx + 2; hy = ny;
    } else if (L.neck) { hx = 30; hy = -4; line(14, -2, 26, -4, L.neck, 7); }
    if (opt.headDip) { hy += opt.headDip; }
    E(hx, hy, L.owl ? 13 : 9.5, L.owl ? 12 : 9, L.head, "rgba(0,0,0,.45)");
    if (L.cap) poly([hx - 7, hy - 6, hx + 4, hy - 9, hx - 16, hy - 3], L.cap, false);
    if (L.crest) poly([hx - 4, hy - 7, hx - 14, hy - 18, hx + 3, hy - 9], L.crest, false);
    if (L.stripe) line(hx - 6, hy + 3, hx + 6, hy + 2, "#fafafa", 2.2);
    if (L.mask) E(hx + 5, hy + 1, 5, 4, "#111", false);
    if (L.throat) E(hx + 2, hy + 7, 6, 4, L.throat, false);
    if (L.owl) {
      E(hx + 5, hy - 2, 3.2, 3.2, "#fdd835", "#333"); E(hx + 5.5, hy - 2, 1.4, 1.6, "#111", false);
      E(hx - 3, hy - 2, 3, 3, "#fdd835", "#333"); E(hx - 2.6, hy - 2, 1.3, 1.5, "#111", false);
    } else {
      E(hx + 3, hy - 2, 2, 2, "#fff", false); E(hx + 3.4, hy - 2, 1.1, 1.1, "#111", false);
    }
    // beak
    const bx = hx + (L.owl ? 11 : 8), by = hy + 1, bl = L.bl, bc = L.bc;
    const open = opt.beakOpen || 0;
    ctx.lineJoin = "round";
    if (L.beak === "thin") { line(bx - 2, by, bx + bl, by + 1, bc, 2.2); }
    else if (L.beak === "cone") { poly([bx - 3, by - 6, bx + bl, by + open, bx - 3, by + 6], bc, "rgba(0,0,0,.4)"); }
    else if (L.beak === "dagger") { poly([bx - 3, by - 3.5, bx + bl, by - open, bx - 3, by + 1], bc, false); poly([bx - 3, by + 1, bx + bl - 2, by + open, bx - 3, by + 4], bc, "rgba(0,0,0,.3)"); }
    else if (L.beak === "chisel") { poly([bx - 3, by - 4, bx + bl, by - 1, bx + bl, by + 1, bx - 3, by + 4], bc, "rgba(0,0,0,.4)"); }
    else if (L.beak === "curve") {
      ctx.beginPath(); ctx.moveTo(bx - 3, by - 1.5); ctx.quadraticCurveTo(bx + bl * 0.6, by - 2, bx + bl * 0.9, by + bl * 0.45);
      ctx.strokeStyle = bc; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.stroke();
    } else if (L.beak === "bent") {
      poly([bx - 3, by - 5, bx + 10, by - 4, bx + 18, by + 8, bx + 13, by + 10, bx + 7, by + 3, bx - 3, by + 4], bc, "rgba(0,0,0,.35)");
      poly([bx + 13, by + 3, bx + 18, by + 8, bx + 13, by + 10], "#212121", false);
    } else if (L.beak === "hook") {
      ctx.beginPath(); ctx.moveTo(bx - 4, by - 6); ctx.lineTo(bx + bl - 3, by - 4);
      ctx.quadraticCurveTo(bx + bl + 4, by - 2, bx + bl - 1, by + 7); ctx.lineTo(bx + bl - 5, by + 2); ctx.lineTo(bx - 4, by + 5); ctx.closePath();
      ctx.fillStyle = bc; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.5; ctx.stroke();
    } else { poly([bx - 3, by - 3, bx + bl, by, bx - 3, by + 3], bc, false); }
    // near wing
    wing(1, 0);
    ctx.restore();
  }

  /* ---------- drawn beak tools (tip at 0,0, tool pointing down) ---------- */
  function drawTool(id, x, y, squeeze, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt || 0);
    const sq = squeeze || 0;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (id === "dropper") {
      rect(-4, -92, 8, 92, "rgba(210,240,255,.9)", "#3a6b80", 3);
      rect(-2, -30, 4, 28, "#f9a825", false, 2);
      E(0, -102, 9 - sq * 2, 13 + sq * 2, "#e53935", "#7a1c15");
    } else if (id === "pliers") {
      const o = 8 * (1 - sq);
      poly([-o - 9, -26, -o - 3, -26, -o - 1, 0, -o - 10, -4], "#90a4ae", "#37474f");
      poly([o + 9, -26, o + 3, -26, o + 1, 0, o + 10, -4], "#90a4ae", "#37474f");
      E(0, -30, 6, 6, "#b0bec5", "#37474f");
      line(-4, -34, -22 - o, -100, "#c62828", 9); line(4, -34, 22 + o, -100, "#c62828", 9);
    } else if (id === "chopsticks") {
      const o = 5 * (1 - sq);
      line(-o, 0, -16 - o, -170, "#b5793f", 5); line(o, 0, 16 + o, -170, "#b5793f", 5);
      line(-14 - o, -150, -16 - o, -170, "#5d3a1a", 6); line(14 + o, -150, 16 + o, -170, "#5d3a1a", 6);
    } else if (id === "chisel") {
      poly([-8, -3, 8, -3, 5, -40, -5, -40], "#cfd8dc", "#37474f");
      line(-8, -2, 8, -2, "#fff", 2);
      rect(-8, -100, 16, 62, "#a1683a", "#5d3a1a", 6);
    } else if (id === "tweezers") {
      const o = 4 * (1 - sq);
      ctx.beginPath(); ctx.moveTo(-o, 0); ctx.quadraticCurveTo(-10 - o, -110, -6, -215);
      ctx.moveTo(o, 0); ctx.quadraticCurveTo(10 + o, -110, 6, -215);
      ctx.strokeStyle = "#90a4ae"; ctx.lineWidth = 4; ctx.stroke();
      ctx.strokeStyle = "#455a64"; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (id === "strainer") {
      line(0, -18, 0, -120, "#78909c", 6);
      E(0, -6, 26, 14, "rgba(236,239,241,.75)", "#455a64");
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, -6, 25, 13, 0, 0, Math.PI * 2); ctx.clip();
      for (let i = -24; i <= 24; i += 6) { line(i, -22, i, 10, "rgba(84,110,122,.55)", 1); line(-26, -6 + i / 2, 26, -6 + i / 2, "rgba(84,110,122,.55)", 1); }
      ctx.restore();
    } else if (id === "hook") {
      ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -10); ctx.quadraticCurveTo(0, 8, 14, 4); ctx.quadraticCurveTo(22, 0, 17, -10);
      ctx.strokeStyle = "#546e7a"; ctx.lineWidth = 6; ctx.stroke();
      poly([14, -14, 21, -10, 17, -5], "#cfd8dc", false);
      rect(-6, -105, 12, 68, "#a1683a", "#5d3a1a", 5);
    }
    ctx.restore();
  }

  /* ======================================================================
     BEAK BUFFET: feeding stations
     ====================================================================== */
  function toolOf() { return station && station.tool ? TOOL[station.tool] : null; }
  function fumble(text, x, y, quiet) {
    if (!station || station.fumbleCd > 0) return;
    station.fumbleCd = 0.7;
    station.fumbles += 1;
    station.wobble = 1;
    pop(x, y, text, "#ffd54f");
    if (!quiet) sfx.boing();
    if (station.fumbles === 2 || station.fumbles === 6) say(STATION[station.id].hint, 5200);
    else if (station.fumbles === 4) say("Try a different tool from the rack. Each beak is built for one kind of food.", 4200);
  }
  function score(n, x, y) {
    station.progress += n || 1;
    if (x != null) { burst(x, y, 12, ["#ffd54f", "#fff", "#81c784"], 170, 300, 4); }
    sfx.good();
    if (station.progress >= station.goal) stationDone();
  }

  const BUILD = {
    nectar: function (s) {
      s.items = [0, 1, 2].map(function (i) { return { i, n: 1, done: false, shake: 0 }; });
    },
    seeds: function (s) {
      s.items = [];
      const W = Math.min(640, vw - 60);
      for (let i = 0; i < 10; i++) s.items.push({ x: vw / 2 - W / 2 + 40 + rand() * (W - 80), y: 325 + rand() * 110, a: rand() * 6, z: 0, vz: 0, vx: 0, vy: 0, spin: 0, cracked: false });
      s.squeeze = null;
    },
    fish: function (s) {
      s.items = [];
      for (let i = 0; i < 6; i++) s.items.push({ x: 60 + rand() * (vw - 120), y: 318 + i * 22 + rand() * 10, dir: rand() < 0.5 ? -1 : 1, sp: 60 + rand() * 60, boost: 0, ph: rand() * 6, caught: false });
      s.strike = null;
    },
    bark: function (s) {
      const W = Math.min(720, vw - 40);
      s.items = [];
      for (let i = 0; i < 6; i++) s.items.push({ x: vw / 2 - W / 2 + W * (i + 0.5) / 6 + (rand() - 0.5) * 20, y: 300 + (i % 2 ? 50 : 0) + rand() * 20, hole: 0, bug: i % 3 === 1 ? "grub" : "ant", out: false, probe: 0 });
    },
    mud: function (s) {
      s.items = [];
      for (let i = 0; i < 5; i++) s.items.push({ x: vw * (i + 0.5) / 5, d: 150 + rand() * 35, ph: rand() * 6, out: false });
      s.probe = null;
    },
    float: function (s) {
      s.items = [];
      for (let i = 0; i < 70; i++) s.items.push(newSpeck());
    },
    meat: function (s) {
      s.items = [];
      for (let i = 0; i < 6; i++) s.items.push({ f: (i + 0.5) / 6, gone: false });
      s.hooked = null;
    }
  };
  function newSpeck(edge) {
    return { x: edge ? (Math.random() < 0.5 ? -10 : vw + 10) : rr(10, vw - 10), y: rr(258, 448), vx: rr(-14, 14), vy: rr(-6, 6), ph: rr(0, 6), kind: Math.random() < 0.3 ? 1 : 0 };
  }

  function openStation(id) {
    const def = STATION[id];
    station = { id, def, tool: null, time: STATION_TIME, timing: false, progress: 0, goal: def.goal, fumbles: 0, fumbleCd: 0, wobble: 0, t: 0, items: [], done: false };
    BUILD[id](station);
    reveal = null;
    parts.length = 0; pops.length = 0;
    setMode("station");
    Object.keys(toolBtns).forEach(function (k) { toolBtns[k].setAttribute("aria-pressed", "false"); });
    ptr.x = vw / 2; ptr.y = 200;
    say(state.birds.has(def.bird) ? "Back at the " + def.name + ". Beat the clock for a golden feather!" : def.name + ": " + def.food.toLowerCase() + ". Pick a beak tool from the rack to start the clock.", 4800);
    renderHud();
  }
  function pickTool(id) {
    if (state.mode !== "station" || !station || station.done) return;
    station.tool = id;
    if (!station.timing) { station.timing = true; }
    Object.keys(toolBtns).forEach(function (k) { toolBtns[k].setAttribute("aria-pressed", String(k === id)); });
    station.squeeze = null; station.probe = null; station.hooked = null;
    tone(500, 0.06, "triangle", 0.06);
    pop(ptr.x, ptr.y - 40, TOOL[id].name, "#fff");
    if (!state.said["how-" + station.id]) { state.said["how-" + station.id] = 1; setTimeout(function () { if (station && station.tool) say(STATION[station.id].how, 4200); }, 600); }
  }
  function stationDone() {
    const s = station;
    if (s.done) return;
    s.done = true;
    s.timing = false;
    const def = s.def;
    const fast = s.time >= FEATHER_TIME;
    const firstFeather = fast && !state.feathers.has(def.id);
    if (fast) state.feathers.add(def.id);
    const isNew = !state.birds.has(def.bird);
    reveal = { t: 0, bird: def.bird, isNew, feather: firstFeather, fast };
    doFlash();
    sfx.found();
    burst(vw / 2, 260, 40, ["#ffd54f", "#ff8a65", "#4fc3f7", "#aed581", "#fff"], 320, 400, 5);
    tools.hidden = true;
    discover(def.bird, true);
    save();
    renderGoals(true);
  }
  function stationFail() {
    station.timing = false;
    say("Out of time! The bird is still hungry. Give it another try" + (station.tool === STATION[station.id].tool ? ", and work quickly!" : " with a different tool."), 4800);
    const tool = station.tool;
    openStation(station.id);
    if (tool) pickTool(tool);
  }

  // where each station's tool tip may go (some foods block wide tools)
  function stationUpdate(dt) {
    const s = station;
    s.t += dt;
    s.fumbleCd = Math.max(0, s.fumbleCd - dt);
    s.wobble = Math.max(0, s.wobble - dt * 3);
    if (s.done) return;
    if (s.timing) {
      s.time -= dt;
      if (s.time <= 0) { s.time = 0; stationFail(); return; }
    }
    const tool = toolOf();
    const id = s.id;
    if (id === "nectar") {
      const sp = Math.min(240, vw * 0.29);
      s.items.forEach(function (f) {
        f.shake = Math.max(0, f.shake - dt * 3);
        f.bx = vw / 2 + (f.i - 1) * sp;
        f.hx = f.bx + Math.sin(s.t * 1.1 + f.i * 2.1) * 16 + Math.sin(f.shake * 30) * 6 * f.shake;
        f.hy = 230 + [10, -30, 40][f.i];
      });
      s.tipY = ptr.y; s.tipX = ptr.x;
      if (!tool) return;
      s.items.forEach(function (f) {
        if (f.done) return;
        const dx = Math.abs(ptr.x - f.hx);
        if (dx < 28 && ptr.y > f.hy - 6 && ptr.y < f.hy + 110) {
          if (tool.width > 1) {
            s.tipY = Math.min(ptr.y, f.hy - 8);
            if (ptr.down || ptr.y > f.hy + 4) {
              f.shake = 1;
              fumble({ pliers: "Too wide! Clunk!", chopsticks: "Can't fit both sticks in!", chisel: "Chop! That hurt the flower!", strainer: "Way too wide!", hook: "Snag! Petals everywhere!" }[tool.id] || "Doesn't fit!", f.hx, f.hy - 30);
              if (tool.id === "chisel" || tool.id === "hook") burst(f.hx, f.hy, 6, ["#ef5350", "#ff8a65"], 120, 300, 4);
            }
          } else if (ptr.down && dx < 10 && ptr.y > f.hy + 25) {
            const rate = tool.id === "dropper" ? 0.55 : 0.06;
            f.n -= rate * dt;
            if (Math.random() < dt * (tool.id === "dropper" ? 14 : 3)) { parts.push({ x: f.hx, y: ptr.y, vx: rr(-10, 10), vy: -rr(60, 120), t: 0, life: 0.5, c: "#ffca28", s: 3, g: 0 }); sfx.sip(); }
            if (tool.id === "tweezers" && s.fumbleCd <= 0) fumble("Only one tiny drop at a time…", f.hx, f.hy - 40, true);
            if (f.n <= 0) { f.n = 0; f.done = true; score(1, f.hx, f.hy); }
          }
        }
      });
    } else if (id === "seeds") {
      const W = Math.min(640, vw - 60), x0 = vw / 2 - W / 2, x1 = vw / 2 + W / 2;
      s.items.forEach(function (sd) {
        if (sd.cracked) return;
        sd.x += sd.vx * dt; sd.y += sd.vy * dt; sd.a += sd.spin * dt;
        sd.vz -= 900 * dt; sd.z = Math.max(0, sd.z + sd.vz * dt);
        if (sd.z === 0) { sd.vz = 0; sd.vx *= Math.pow(0.05, dt); sd.vy *= Math.pow(0.05, dt); sd.spin *= Math.pow(0.05, dt); }
        if (sd.x < x0 + 20) { sd.x = x0 + 20; sd.vx = Math.abs(sd.vx); }
        if (sd.x > x1 - 20) { sd.x = x1 - 20; sd.vx = -Math.abs(sd.vx); }
        if (sd.y < 318) { sd.y = 318; sd.vy = Math.abs(sd.vy); }
        if (sd.y > 444) { sd.y = 444; sd.vy = -Math.abs(sd.vy); }
      });
      if (s.squeeze) {
        const sd = s.squeeze.seed;
        if (!ptr.down || Math.hypot(ptr.x - sd.x, ptr.y - sd.y) > 34) s.squeeze = null;
        else {
          s.squeeze.t += dt;
          if (s.squeeze.t >= 0.45) {
            sd.cracked = true; s.squeeze = null;
            burst(sd.x, sd.y, 10, ["#263238", "#eceff1", "#546e7a"], 220, 700, 4);
            pop(sd.x, sd.y - 30, "Crack!", "#fff59d");
            sfx.crunch();
            score(1, sd.x, sd.y);
          }
        }
      }
    } else if (id === "fish") {
      s.items.forEach(function (f) {
        if (f.caught) return;
        f.ph += dt * 6;
        f.boost = Math.max(0, f.boost - dt);
        f.x += f.dir * (f.sp + f.boost * 260) * dt;
        if (f.x < 30) { f.x = 30; f.dir = 1; }
        if (f.x > vw - 30) { f.x = vw - 30; f.dir = -1; }
        if (Math.random() < dt * 0.3) f.dir *= -1;
      });
      if (s.strike) {
        const k = s.strike;
        k.t += dt / 0.32;
        if (k.t >= 0.5 && !k.checked) {
          k.checked = true;
          const depth = k.depth;
          let hit = null;
          s.items.forEach(function (f) { if (!f.caught && !hit && Math.abs(f.x - k.x) < 30 && f.y < depth + 10) hit = f; });
          sfx.splash();
          burst(k.x, 282, 10, ["#b3e5fc", "#fff"], 160, 600, 3);
          if (hit && tool.id === "chopsticks") { hit.caught = true; k.fish = hit; pop(k.x, 250, "Got one!", "#fff59d"); }
          else if (hit) {
            hit.boost = 1.2; hit.dir = hit.x > k.x ? 1 : -1;
            fumble({ hook: "It wriggled off the hook!", tweezers: "Too wobbly! It slipped away!", strainer: "Splash! It darted out!", pliers: "Too short and clunky!", dropper: "Glug… you slurped up water!", chisel: "Clonk! It got away!" }[tool.id] || "Missed!", k.x, 240);
          } else {
            s.items.forEach(function (f) { if (Math.abs(f.x - k.x) < 140) { f.boost = 0.9; f.dir = f.x > k.x ? 1 : -1; } });
            if (depth < 400 && s.items.some((f) => !f.caught && Math.abs(f.x - k.x) < 30)) fumble("Too short! The fish are deeper.", k.x, 240);
            else pop(k.x, 250, "Splash!", "#e1f5fe");
          }
        }
        if (k.t >= 1) {
          if (k.fish) score(1, k.x, 230);
          s.strike = null;
        }
      }
    } else if (id === "bark") {
      s.items.forEach(function (n) {
        if (n.hole >= 3 && !n.out && tool && ptr.down && Math.hypot(ptr.x - n.x, ptr.y - n.y) < 22) {
          if (tool.id === "chisel") {
            n.probe += dt;
            if (n.probe > 0.55) { n.out = true; n.flyT = 0; pop(n.x, n.y - 40, n.bug === "grub" ? "Grub!" : "Ants!", "#fff59d"); score(1, n.x, n.y); }
          } else fumble("The bugs grip the tunnel walls!", n.x, n.y - 40);
        } else n.probe = 0;
        if (n.out) n.flyT = (n.flyT || 0) + dt;
      });
    } else if (id === "mud") {
      s.items.forEach(function (w) { w.ph += dt * 3; });
      const pr = s.probe;
      if (pr) {
        const w = pr.worm;
        const maxY = 250 + tool.reach;
        pr.y = clamp(ptr.y, 240, maxY);
        if (!ptr.down) {
          if (pr.grab) { pop(w.x, 230, "Hold on and pull it up!", "#ffd54f"); }
          s.probe = null;
        } else {
          if (ptr.y > maxY + 14 && !pr.grab) fumble(tool.reach < 150 ? "Too short! The worm is deeper." : "Reach the worm!", w.x, 220);
          const wy = 250 + w.d;
          if (!pr.grab && Math.abs(pr.y - wy) < 22) {
            if (tool.id === "tweezers") { pr.hold += dt; if (pr.hold > 0.2) { pr.grab = true; pop(w.x, 230, "Pinch! Now pull up!", "#fff"); tone(700, 0.08, "triangle", 0.06); } }
            else fumble("It can't grip the slippery worm!", w.x, 220);
          }
          if (pr.grab && pr.y < 252) { w.out = true; w.flyT = 0; s.probe = null; score(1, w.x, 240); burst(w.x, 250, 10, ["#6d4c41", "#8d6e63"], 160, 600, 4); }
        }
      }
      s.items.forEach(function (w) { if (w.out) w.flyT = (w.flyT || 0) + dt; });
    } else if (id === "float") {
      s.items.forEach(function (p) {
        p.ph += dt; p.x += (p.vx + Math.sin(p.ph) * 8) * dt; p.y += (p.vy + Math.cos(p.ph * 0.7) * 5) * dt;
        p.vx *= Math.pow(0.6, dt); p.vy *= Math.pow(0.6, dt);
        if (p.y < 250) p.y = 250; if (p.y > 452) p.y = 452;
      });
      for (let i = s.items.length - 1; i >= 0; i--) { const p = s.items[i]; if (p.x < -20 || p.x > vw + 20 || p.gone) s.items.splice(i, 1); }
      while (s.items.length < 55) s.items.push(newSpeck(true));
      if (tool && ptr.down && ptr.y > 245 && ptr.speed > 50) {
        if (tool.id === "strainer") {
          let got = 0;
          s.items.forEach(function (p) { if (!p.gone && Math.hypot(p.x - ptr.x, p.y - (ptr.y - 6)) < 30) { p.gone = true; got++; } });
          if (got) { station.progress += got; for (let i = 0; i < got; i++) parts.push({ x: ptr.x + rr(-14, 14), y: ptr.y - 6, vx: 0, vy: -rr(40, 90), t: 0, life: 0.4, c: "#ff8a65", s: 3, g: 0 }); tone(1200, 0.03, "sine", 0.03); if (station.progress >= station.goal) { station.progress = station.goal; sfx.good(); stationDone(); } }
        } else {
          s.items.forEach(function (p) {
            const dx = p.x - ptr.x, dy = p.y - ptr.y, d = Math.hypot(dx, dy);
            if (d < 50 && d > 0.1) { p.vx += dx / d * 260 * dt * 10; p.vy += dy / d * 260 * dt * 10; }
          });
          if (Math.random() < dt * 8) burst(ptr.x, Math.max(250, ptr.y - 20), 2, ["#b3e5fc", "#fff"], 90, 300, 3);
          if (s.fumbleCd <= 0) fumble({ dropper: "Slurp… mostly water!", pliers: "Snap… snap… caught nothing!", chopsticks: "It all slips right through!", chisel: "Swish… nothing!", tweezers: "Too tiny to pinch!", hook: "Swish… nothing sticks!" }[tool.id] || "Nothing caught!", ptr.x, ptr.y - 50, true);
        }
      }
    } else if (id === "meat") {
      const k = s.hooked;
      if (k) {
        if (!ptr.down) s.hooked = null;
        else if (Math.hypot(ptr.x - k.x, ptr.y - k.y) > 85) {
          k.zone.gone = true; s.hooked = null;
          parts.push({ x: ptr.x, y: ptr.y, vx: (ptr.x - k.x) * 2, vy: -200, t: 0, life: 0.8, c: "#f48fb1", s: 12, g: 700, chunk: true });
          burst(k.x, k.y, 8, ["#f8bbd0", "#eceff1"], 140, 500, 3);
          noise(0.2, 0.2, 1400);
          pop(k.x, k.y - 40, "Rip!", "#fff59d");
          score(1, null, null);
        }
      }
    }
  }
  function fishGeom() {
    const rx = Math.min(vw * 0.38, 190);
    return { cx: vw / 2, cy: 390, rx, ry: 50 };
  }
  function stationPress() {
    const s = station;
    if (!s || s.done) return;
    const tool = toolOf();
    if (!tool) { say("First pick a beak tool from the rack at the bottom (or press 1 to 7).", 3200); return; }
    s.timing = true;
    const id = s.id;
    if (id === "seeds") {
      let best = null, bd = 30;
      s.items.forEach(function (sd) { if (!sd.cracked) { const d = Math.hypot(ptr.x - sd.x, ptr.y - (sd.y - sd.z)); if (d < bd) { bd = d; best = sd; } } });
      if (!best) return;
      if (tool.id === "pliers") { s.squeeze = { seed: best, t: 0 }; tone(240, 0.1, "square", 0.04); }
      else {
        best.vx = (Math.random() < 0.5 ? -1 : 1) * rr(200, 360); best.vy = rr(-120, 120); best.vz = rr(260, 380); best.spin = rr(-14, 14);
        fumble({ dropper: "Slurp… a seed won't fit!", chopsticks: "Boing! Too slippery!", chisel: "Skid! It shot away!", tweezers: "Ping! It flew off!", strainer: "Scoop… it rolled out!", hook: "Clink! It spun away!" }[tool.id] || "Boing!", best.x, best.y - 30);
      }
    } else if (id === "fish") {
      if (s.strike) return;
      const depth = Math.min(470, 282 + tool.reach * 1.6);
      s.strike = { x: ptr.x, t: 0, depth, checked: false };
      tone(400, 0.12, "sine", 0.05, 200);
    } else if (id === "bark") {
      let hit = null;
      s.items.forEach(function (n) { if (!n.out && Math.hypot(ptr.x - n.x, ptr.y - n.y) < 30) hit = n; });
      const onLog = ptr.y > 235 && ptr.y < 425;
      if (tool.id === "chisel") {
        if (hit && hit.hole < 3) {
          hit.hole++;
          sfx.knock();
          state.shake = reduced ? 0 : 0.25;
          burst(hit.x, hit.y, 9, ["#8d6e63", "#bcaaa4", "#5d4037"], 220, 700, 4);
          pop(hit.x, hit.y - 34, hit.hole < 3 ? "Chip!" : "A tunnel! Hold to probe.", "#fff");
        } else if (onLog && !hit) { sfx.knock(); burst(ptr.x, ptr.y, 5, ["#8d6e63", "#bcaaa4"], 150, 700, 3); pop(ptr.x, ptr.y - 30, "Just wood. Try a crack.", "#eee"); }
      } else if (onLog) {
        burst(ptr.x, ptr.y, 5, ["#fff59d", "#fff"], 140, 300, 2);
        fumble({ dropper: "Crack! Glass vs. wood…", pliers: "Clank! Can't bite wood!", chopsticks: "Snap! That's hard wood!", tweezers: "Boing! They bent!", strainer: "Bonk!", hook: "Scratch… barely a mark." }[tool.id] || "Tink!", ptr.x, ptr.y - 34);
      }
    } else if (id === "mud") {
      let hit = null;
      s.items.forEach(function (w) { if (!w.out && Math.abs(ptr.x - w.x) < 30 && ptr.y < 300 && ptr.y > 200) hit = w; });
      if (hit) s.probe = { worm: hit, y: 250, hold: 0, grab: false };
      else if (ptr.y > 245) { burst(ptr.x, 252, 6, ["#6d4c41", "#8d6e63"], 150, 700, 4); pop(ptr.x, 220, "Splat! Aim for a worm hole.", "#eee"); noise(0.08, 0.12, 400); }
    } else if (id === "meat") {
      const g = fishGeom();
      const inFish = ((ptr.x - g.cx) / g.rx) ** 2 + ((ptr.y - g.cy) / g.ry) ** 2 < 1.1;
      if (!inFish) return;
      const f = (ptr.x - (g.cx - g.rx)) / (2 * g.rx);
      let zone = null, zd = 1;
      s.items.forEach(function (z) { if (!z.gone && Math.abs(z.f - f) < zd) { zd = Math.abs(z.f - f); zone = z; } });
      if (!zone) return;
      if (tool.id === "hook") { s.hooked = { x: ptr.x, y: ptr.y, zone }; tone(300, 0.08, "square", 0.05); pop(ptr.x, ptr.y - 30, "Hooked! Pull!", "#fff"); }
      else fumble({ dropper: "Slurp… no use!", pliers: "Pinch… just crumbs.", chopsticks: "Too slippery to pull!", chisel: "Chop… splat! Messy!", tweezers: "Pinch… a tiny crumb.", strainer: "Bonk! It just slides." }[tool.id] || "Slip!", ptr.x, ptr.y - 34);
    }
  }

  /* ---------- station drawing ---------- */
  function stationDraw() {
    const s = station, id = s.id, t = s.t;
    if (id === "nectar") {
      sky("#bfe9ff", "#e8f8e0");
      E(vw * 0.15, 80, 60, 20, "rgba(255,255,255,.8)"); E(vw * 0.75, 60, 80, 22, "rgba(255,255,255,.8)");
      rect(-10, 500, vw + 20, 60, "#7cb342");
      s.items.forEach(function (f) {
        ctx.beginPath(); ctx.moveTo(f.bx, 520); ctx.quadraticCurveTo(f.bx, f.hy + 160, f.hx, f.hy + 100);
        ctx.strokeStyle = "#558b2f"; ctx.lineWidth = 6; ctx.stroke();
        E(f.bx + 22, 440, 26, 9, "#689f38", false, -0.5); E(f.bx - 22, 400, 26, 9, "#689f38", false, 0.5);
        const col = f.done ? "#bcaaa4" : "#ff7043";
        // tube with nectar level
        poly([f.hx - 13, f.hy, f.hx + 13, f.hy, f.hx + 6, f.hy + 100, f.hx - 6, f.hy + 100], col, "#bf360c");
        if (f.n > 0) { const top = f.hy + 100 - 80 * f.n; poly([f.hx - 4, top, f.hx + 4, top, f.hx + 4, f.hy + 98, f.hx - 4, f.hy + 98], "rgba(255,213,79,.9)", false); }
        ctx.save(); ctx.translate(f.hx, f.hy);
        for (let k = 0; k < 5; k++) { ctx.rotate(Math.PI * 2 / 5); E(0, -12, 9, 14, f.done ? "#d7ccc8" : "#ff8a65", "#bf360c"); }
        ctx.restore();
        E(f.hx, f.hy, 8, 5, "#4e342e", false);
        if (f.done) label("✓", f.hx, f.hy - 40, 22, "#c5e1a5");
      });
    } else if (id === "seeds") {
      sky("#cfe8f5", "#f4ead2");
      const W = Math.min(640, vw - 60);
      rect(vw / 2 - W / 2 - 14, 296, W + 28, 172, "#8d6e63", "#4e342e", 18);
      rect(vw / 2 - W / 2, 306, W, 152, "#d7b98c", false, 12);
      line(vw / 2 - 60, 466, vw / 2 - 80, 560, "#5d4037", 12); line(vw / 2 + 60, 466, vw / 2 + 80, 560, "#5d4037", 12);
      s.items.forEach(function (sd) {
        if (sd.cracked) return;
        E(sd.x, sd.y + 4, 13, 5, "rgba(0,0,0,.2)");
        ctx.save(); ctx.translate(sd.x, sd.y - sd.z); ctx.rotate(sd.a);
        E(0, 0, 14, 7, "#263238", "#111");
        for (let k = -1; k <= 1; k++) line(-11, k * 3, 11, k * 3, "#eceff1", 1.3);
        ctx.restore();
      });
      if (s.squeeze) {
        const sd = s.squeeze.seed;
        rect(sd.x - 24, sd.y - 52, 48, 8, "rgba(0,0,0,.5)", false, 4);
        rect(sd.x - 24, sd.y - 52, 48 * Math.min(1, s.squeeze.t / 0.45), 8, "#ffd54f", false, 4);
      }
    } else if (id === "fish") {
      sky("#bde4f7", "#e0f2f1");
      rect(-10, 230, vw + 20, 60, "#9ccc65");
      const g = ctx.createLinearGradient(0, 280, 0, 540);
      g.addColorStop(0, "#4fc3f7"); g.addColorStop(1, "#01579b");
      ctx.fillStyle = g; ctx.fillRect(-10, 280, vw + 20, 280);
      for (let x = 0; x < vw; x += 50) line(x + Math.sin(t + x) * 6, 290 + (x % 3) * 6, x + 26 + Math.sin(t + x) * 6, 290 + (x % 3) * 6, "rgba(255,255,255,.35)", 2);
      s.items.forEach(function (f) {
        if (f.caught) return;
        ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1);
        poly([-16, 0, -28, -8 + Math.sin(f.ph) * 3, -28, 8 + Math.sin(f.ph) * 3], "#90a4ae", false);
        E(0, 0, 18, 7, "#b0bec5", "rgba(0,0,0,.35)");
        E(10, -2, 1.6, 1.6, "#111");
        ctx.restore();
      });
      for (let i = 0; i < 5; i++) { const x = (i * 211 + 40) % vw; E(x, 525, 30, 10, "#33691e"); line(x, 525, x + Math.sin(t + i) * 8, 470, "#558b2f", 4); }
    } else if (id === "bark") {
      sky("#cfe3d1", "#e9f1df");
      for (let i = 0; i < 6; i++) rect((i * 173) % vw, 0, 34, 260, "rgba(93,64,55,.25)");
      rect(-10, 470, vw + 20, 80, "#6d8b3a");
      const W = Math.min(720, vw - 40);
      rect(vw / 2 - W / 2, 235, W, 190, "#795548", "#3e2723", 30);
      for (let i = 0; i < 9; i++) line(vw / 2 - W / 2 + 20, 255 + i * 19, vw / 2 + W / 2 - 20, 252 + i * 19 + Math.sin(i) * 4, "rgba(62,39,35,.5)", 2);
      E(vw / 2 + W / 2 - 6, 330, 22, 95, "#a1887f", "#3e2723");
      E(vw / 2 + W / 2 - 6, 330, 12, 70, "#bcaaa4", false);
      s.items.forEach(function (n) {
        if (n.hole === 0) { line(n.x - 8, n.y - 6, n.x + 2, n.y + 2, "#3e2723", 2); line(n.x + 2, n.y + 2, n.x - 3, n.y + 9, "#3e2723", 2); line(n.x + 2, n.y + 2, n.x + 9, n.y - 4, "#3e2723", 2); }
        else {
          const w = 8 + n.hole * 5, h = 10 + n.hole * 6;
          rect(n.x - w / 2, n.y - h / 2, w, h, n.hole >= 3 ? "#1b0f0a" : "#4e342e", "#3e2723", 3);
          if (n.hole >= 3 && !n.out) {
            if (n.bug === "grub") E(n.x + Math.sin(t * 4) * 3, n.y + 4, 6, 3.5, "#fff3e0", "#bcaaa4");
            else { E(n.x - 3 + Math.sin(t * 6) * 2, n.y + 4, 3, 2, "#3e2723"); E(n.x + 3, n.y + 4, 2.4, 2, "#3e2723"); }
          }
          if (n.probe > 0) { rect(n.x - 16, n.y - 34, 32, 6, "rgba(0,0,0,.5)", false, 3); rect(n.x - 16, n.y - 34, 32 * Math.min(1, n.probe / 0.55), 6, "#ffd54f", false, 3); }
        }
        if (n.out && n.flyT < 0.8) { const k = n.flyT / 0.8; E(n.x, n.y - k * 90, 6, 3.5, n.bug === "grub" ? "#fff3e0" : "#3e2723", false); }
      });
    } else if (id === "mud") {
      sky("#cfe9f2", "#f1e7cf");
      rect(-10, 210, vw + 20, 45, "rgba(144,202,249,.6)");
      const g = ctx.createLinearGradient(0, 250, 0, 540);
      g.addColorStop(0, "#8d6e63"); g.addColorStop(1, "#4e342e");
      ctx.fillStyle = g; ctx.fillRect(-10, 250, vw + 20, 300);
      line(-10, 251, vw + 10, 251, "#a1887f", 4);
      for (let i = 0; i < 30; i++) E((i * 97) % vw, 280 + (i * 53) % 240, 3, 2, "rgba(255,255,255,.12)");
      label("cut-away view: mud", 70, 525, 12, "rgba(255,255,255,.75)", "left", "700");
      s.items.forEach(function (w) {
        E(w.x, 252, 9, 3.5, "#3e2723");
        if (!w.out) {
          ctx.setLineDash([3, 4]); line(w.x, 256, w.x, 250 + w.d - 10, "rgba(62,39,35,.7)", 3); ctx.setLineDash([]);
          const wy = 250 + w.d, grabbed = station.probe && station.probe.worm === w && station.probe.grab;
          const yy = grabbed ? station.probe.y : wy;
          ctx.beginPath(); ctx.moveTo(w.x - 16, yy);
          for (let k = 0; k <= 8; k++) ctx.lineTo(w.x - 16 + k * 4, yy + Math.sin(w.ph + k) * 4);
          ctx.strokeStyle = "#f48fb1"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
        } else if (w.flyT < 0.9) { E(w.x, 240 - w.flyT * 100, 12, 4, "#f48fb1"); }
      });
      if (station.probe) {
        const tool = toolOf(), maxY = 250 + tool.reach;
        if (ptr.y > maxY) line(station.probe.worm.x, maxY + 6, station.probe.worm.x, Math.min(ptr.y, 530), "rgba(255,213,79,.6)", 2);
      }
    } else if (id === "float") {
      sky("#ffe0b2", "#ffccbc");
      E(vw * 0.8, 90, 40, 40, "#fff59d");
      const g = ctx.createLinearGradient(0, 240, 0, 540);
      g.addColorStop(0, "#80cbc4"); g.addColorStop(1, "#00695c");
      ctx.fillStyle = g; ctx.fillRect(-10, 240, vw + 20, 300);
      for (let x = 0; x < vw; x += 40) line(x, 246 + Math.sin(t * 2 + x) * 2, x + 22, 246 + Math.sin(t * 2 + x) * 2, "rgba(255,255,255,.5)", 2);
      s.items.forEach(function (p) { if (p.kind) { E(p.x, p.y, 3, 1.6, "#ff8a65"); line(p.x - 3, p.y, p.x - 6, p.y - 2, "#ff8a65", 1); } else E(p.x, p.y, 1.8, 1.8, "#c8e6c9"); });
    } else if (id === "meat") {
      sky("#b3d9f2", "#e3f2fd");
      for (let i = 0; i < 4; i++) poly([i * vw / 3 - 80, 360, i * vw / 3 + 40, 200 + (i % 2) * 40, i * vw / 3 + 160, 360], "#90a4ae", false);
      rect(-10, 350, vw + 20, 200, "#4fc3f7");
      E(vw / 2, 470, Math.min(vw * 0.45, 260), 80, "#78909c", "#37474f");
      const fg = fishGeom();
      ctx.save();
      E(fg.cx, fg.cy, fg.rx, fg.ry, "#b0bec5", "#37474f");
      poly([fg.cx - fg.rx + 6, fg.cy, fg.cx - fg.rx - 46, fg.cy - 40, fg.cx - fg.rx - 46, fg.cy + 40], "#90a4ae", "#37474f");
      E(fg.cx + fg.rx - 30, fg.cy - 12, 5, 5, "#fff", "#333");
      s.items.forEach(function (z) {
        const x = fg.cx - fg.rx + z.f * fg.rx * 2;
        if (z.gone) E(x, fg.cy - 18, 22, 18, "#f48fb1", "#c2185b");
        else line(x, fg.cy - fg.ry + 14, x - 6, fg.cy + fg.ry - 14, "rgba(55,71,79,.35)", 2);
      });
      ctx.restore();
      if (s.hooked) line(s.hooked.x, s.hooked.y, ptr.x, ptr.y, "rgba(255,255,255,.6)", 2);
    }
    // the reveal bird
    if (reveal) drawReveal();
    // the tool
    if (s.tool && !s.done) {
      let tx = ptr.x, ty = ptr.y, sq = ptr.down ? 1 : 0;
      if (id === "nectar") ty = s.tipY;
      if (id === "fish") {
        ty = Math.min(ptr.y, 262);
        if (s.strike) { const k = s.strike, d = Math.sin(Math.min(1, k.t) * Math.PI); tx = k.x; ty = 262 + (k.depth - 262) * d; sq = k.t > 0.5 ? 1 : 0; }
      }
      if (id === "mud" && s.probe) { tx = s.probe.worm.x; ty = s.probe.y; sq = s.probe.grab ? 1 : 0; }
      if (id === "seeds") sq = s.squeeze ? Math.min(1, s.squeeze.t / 0.45) : 0;
      const wob = Math.sin(s.t * 40) * 0.25 * s.wobble;
      drawTool(s.tool, tx, ty, sq, wob + clamp((ptr.x - ptr.px) * 0.01, -0.2, 0.2));
      if (id === "fish" && s.strike && s.strike.fish && s.strike.t > 0.5) {
        ctx.save(); ctx.translate(tx, ty + 4); ctx.rotate(Math.sin(s.t * 30) * 0.3);
        E(0, 0, 7, 16, "#b0bec5", "#37474f"); ctx.restore();
      }
      if (id === "mud" && s.probe && s.probe.grab) { ctx.beginPath(); ctx.moveTo(tx - 10, ty); for (let k = 0; k <= 5; k++) ctx.lineTo(tx - 10 + k * 4, ty + 4 + Math.sin(s.t * 20 + k) * 3); ctx.strokeStyle = "#f48fb1"; ctx.lineWidth = 5; ctx.stroke(); }
    } else if (!s.tool && !s.done) {
      label("Pick a beak tool from the rack below ⬇", vw / 2, 150, vw < 600 ? 16 : 22, "#fff");
    }
  }

  /* ---------- the bird reveal ---------- */
  const EAT_SPOT = {
    nectar: function () { const f = station.items[1]; return { x: f.hx - 40, y: f.hy - 8, face: 1, flying: true }; },
    seeds: function () { return { x: vw / 2, y: 330, face: 1 }; },
    fish: function () { return { x: vw / 2 - 30, y: 240, face: 1 }; },
    bark: function () { return { x: vw / 2 - 10, y: 220, face: 1 }; },
    mud: function () { return { x: vw / 2 - 70, y: 196, face: 1 }; },
    float: function () { return { x: vw / 2 - 30, y: 196, face: 1, dip: 18 }; },
    meat: function () { const g = fishGeom(); return { x: g.cx + g.rx * 0.2, y: g.cy - g.ry - 10, face: -1, perch: true }; }
  };
  function drawReveal() {
    const r = reveal, spot = EAT_SPOT[station.id]();
    const k = clamp(r.t / 1.3, 0, 1), e = 1 - Math.pow(1 - k, 3);
    const x = vw + 80 + (spot.x - vw - 80) * e, y = 60 + (spot.y - 60) * e;
    const flying = k < 1 || spot.flying;
    const flap = (Math.sin(state.time * (r.bird === "hummingbird" ? 60 : 14)) + 1) / 2;
    const dip = !flying ? Math.max(0, Math.sin((r.t - 1.3) * 5)) * (spot.dip || 6) : 0;
    ctx.globalAlpha = 1;
    drawBird(r.bird, x, y, 1.6, flap, k < 1 ? -1 : spot.face, { flying, glide: false, headDip: dip, perch: spot.perch, beakOpen: dip > 3 ? 3 : 0 });
    if (r.t > 1.3) {
      const b = BIRD[r.bird];
      rect(vw / 2 - Math.min(260, vw * 0.3), 14, Math.min(520, vw * 0.6), 64, "rgba(16,33,43,.82)", "rgba(255,255,255,.5)", 16);
      label("It's a " + b.name + "!", vw / 2, 36, fitText("It's a " + b.name + "!", Math.min(500, vw * 0.58), vw < 600 ? 17 : 24), "#fff59d");
      label(b.tag, vw / 2, 62, vw < 600 ? 11 : 15, "#e0f2f1", "center", "700");
    }
  }

  /* ======================================================================
     HUB: the aviary
     ====================================================================== */
  function hubCells() {
    const n = D.stations.length + 1;
    const cols = vw >= 700 ? 4 : 2, rows = Math.ceil(n / cols);
    const top = 64, h = (vh - top - 40) / rows, w = vw / cols;
    const cells = [];
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      cells.push({ x: w * c + w / 2, y: top + h * r + h * 0.62, w, h, st: D.stations[i] || null, i });
    }
    return cells;
  }
  const AWNING = { nectar: "#e91e63", seeds: "#f57c00", fish: "#0288d1", bark: "#6d4c41", mud: "#8d6e63", float: "#00897b", meat: "#5e35b1" };
  function txt(text, x, y, size, color, weight) {
    ctx.font = (weight || "800") + " " + size + "px 'Nunito Sans', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(text, x, y);
  }
  function fitText(text, max, size) { ctx.font = "800 " + size + "px 'Nunito Sans', sans-serif"; while (size > 8 && ctx.measureText(text).width > max) { size--; ctx.font = "800 " + size + "px 'Nunito Sans', sans-serif"; } return size; }
  function hubDraw() {
    const t = state.time;
    sky("#a7dcf5", "#e6f4d9");
    // distant trees and the aviary mesh dome
    for (let i = 0; i < 9; i++) { const x = (i + 0.5) * vw / 9; E(x, vh - 70, 60, 70 + (i % 3) * 14, i % 2 ? "#9ccc65" : "#8bc34a", false); }
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.5;
    for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(vw / 2 + i * vw / 10, vh); ctx.quadraticCurveTo(vw / 2 + i * vw / 20, -40, vw / 2, -60); ctx.stroke(); }
    for (let j = 1; j < 6; j++) { ctx.beginPath(); ctx.ellipse(vw / 2, vh, vw * 0.7, j * 110, 0, Math.PI, Math.PI * 2); ctx.stroke(); }
    rect(-10, vh - 34, vw + 20, 50, "#7cb342");
    for (let i = 0; i < 3; i++) { const x = ((t * 30 + i * 340) % (vw + 200)) - 100, y = 40 + i * 18; drawBird(i === 1 ? "swift" : "cardinal", x, y, 0.35, (Math.sin(t * 9 + i) + 1) / 2, 1, { flying: true }); }
    const cells = hubCells();
    cells.forEach(function (c, i) {
      const sel = state.hubSel === i, hov = ptr.inside && !ptr.kb && Math.abs(ptr.x - c.x) < c.w * 0.45 && Math.abs(ptr.y - (c.y - c.h * 0.25)) < c.h * 0.5;
      const hi = (sel && ptr.kb) || hov;
      const lift = hi ? -4 : 0;
      const bw = Math.min(c.w * 0.86, 200), top = c.y - c.h * 0.48 + lift, bot = c.y + c.h * 0.32;
      const small = vw < 600;
      if (c.st) {
        const got = state.birds.has(c.st.bird), col = AWNING[c.st.id];
        // posts and counter
        line(c.x - bw / 2 + 8, top + 22, c.x - bw / 2 + 8, bot, "#5d4037", 6);
        line(c.x + bw / 2 - 8, top + 22, c.x + bw / 2 - 8, bot, "#5d4037", 6);
        rect(c.x - bw / 2, bot - 26, bw, 26, "#a1683a", "#5d3a1a", 6);
        // striped awning
        const ah = small ? 22 : 26;
        for (let k = 0; k < 6; k++) rect(c.x - bw / 2 + k * bw / 6, top, bw / 6 + 0.5, ah, k % 2 ? "#fff" : col, false);
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(c.x - bw / 2 + (k + 0.5) * bw / 6, top + ah, bw / 12, 0, Math.PI); ctx.fillStyle = k % 2 ? "#fff" : col; ctx.fill(); }
        rect(c.x - bw / 2, top, bw, ah, false, hi ? "#f5c431" : "rgba(0,0,0,.25)", 4);
        if (hi) { ctx.strokeStyle = "#f5c431"; ctx.lineWidth = 4; ctx.strokeRect(c.x - bw / 2 - 4, top - 4, bw + 8, bot - top + 8); }
        // sign
        const name = c.st.name, fs = fitText(name, bw - 16, small ? 12 : 15);
        rect(c.x - bw / 2 + 6, top + ah + bw / 12 + 2, bw - 12, small ? 22 : 26, "rgba(255,248,231,.95)", "#5d3a1a", 6);
        txt(name, c.x, top + ah + bw / 12 + 2 + (small ? 11 : 13), fs, "#3e2723");
        // food on the counter
        ctx.save(); ctx.translate(small ? c.x - bw * 0.18 : c.x, small ? bot - 14 : bot - 36); ctx.scale(small ? 1.15 : 2, small ? 1.15 : 2); foodIcon(c.st.id, 0, 0, t); ctx.restore();
        // the bird (or a mystery silhouette)
        const by = bot - (small ? 62 : 76);
        if (got) drawBird(c.st.bird, c.x + bw * 0.3, by, small ? 0.5 : 0.65, 0.5, -1, { perch: true });
        else { E(c.x + bw * 0.3, by, small ? 12 : 15, small ? 9 : 11, "rgba(38,57,26,.35)", false); txt("?", c.x + bw * 0.3, by, small ? 13 : 16, "#fff"); }
        txt(got ? "✓ " + BIRD[c.st.bird].name : "Mystery bird", c.x, bot + 12, fitText(got ? "✓ " + BIRD[c.st.bird].name : "x", c.w - 8, small ? 10 : 12), got ? "#1b5e20" : "#33691e");
        if (state.feathers.has(c.st.id)) { ctx.font = (small ? 16 : 20) + "px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🪶", c.x - bw / 2 + 14, bot - 40); }
      } else {
        // Flight School: a blue launch tower
        rect(c.x - 14, top + 30, 28, bot - top - 30, "#90a4ae", "#455a64", 4);
        for (let y = top + 40; y < bot; y += 18) line(c.x - 14, y, c.x + 14, y + 12, "#607d8b", 2);
        rect(c.x - bw / 2, top, bw, small ? 40 : 48, "#1565c0", hi ? "#f5c431" : "#0d47a1", 12);
        txt("Flight School", c.x, top + (small ? 14 : 17), small ? 13 : 17, "#fff");
        txt(state.courses.size + " / " + D.courses.length + " courses flown", c.x, top + (small ? 30 : 36), small ? 10 : 12, "#bbdefb", "700");
        const fl = (Math.sin(t * 6) + 1) / 2;
        drawBird("eagle", c.x + Math.sin(t * 0.8) * bw * 0.35, top + (small ? 64 : 80) + Math.cos(t * 1.1) * 8, small ? 0.4 : 0.5, 0.3, Math.cos(t * 0.8) > 0 ? 1 : -1, { flying: true, glide: true });
        drawBird("hummingbird", c.x + Math.cos(t * 1.4) * bw * 0.3, bot - 30 + Math.sin(t * 2) * 6, 0.6, fl, Math.sin(t * 1.4) < 0 ? 1 : -1, { flying: true });
        if (hi) { ctx.strokeStyle = "#f5c431"; ctx.lineWidth = 4; ctx.strokeRect(c.x - bw / 2 - 4, top - 4, bw + 8, bot - top + 8); }
      }
    });
    rect(vw / 2 - Math.min(330, vw * 0.48), vh - 30, Math.min(660, vw * 0.96), 24, "rgba(38,57,26,.7)", false, 12);
    txt("Tap a feeding station to try it, then visit Flight School!", vw / 2, vh - 18, vw < 600 ? 11 : 14, "#fff");
  }
  function foodIcon(id, x, y, t) {
    if (id === "nectar") { E(x, y, 6, 12, "#ff7043", false); E(x, y - 12, 9, 5, "#ff8a65", false); }
    else if (id === "seeds") { for (let i = 0; i < 4; i++) E(x - 12 + i * 8, y + 2, 4, 2.5, "#263238", false, i); }
    else if (id === "fish") { E(x, y + 2, 10, 4, "#90a4ae", false); poly([x - 9, y + 2, x - 15, y - 2, x - 15, y + 6], "#90a4ae", false); }
    else if (id === "bark") { rect(x - 16, y - 4, 32, 12, "#795548", false, 4); E(x + 4, y + 2, 2, 1.5, "#111"); }
    else if (id === "mud") { E(x, y + 4, 16, 5, "#5d4037", false); line(x - 6, y + 2, x + 6, y + Math.sin(t * 4) * 2, "#f48fb1", 3); }
    else if (id === "float") { E(x, y + 4, 16, 5, "#4db6ac", false); E(x - 4, y + 3, 1.6, 1.6, "#ff8a65"); E(x + 5, y + 5, 1.6, 1.6, "#ff8a65"); }
    else if (id === "meat") { E(x, y + 2, 14, 5, "#b0bec5", false); poly([x - 13, y + 2, x - 20, y - 3, x - 20, y + 7], "#b0bec5", false); }
  }
  function hubPick(i) {
    const c = hubCells()[i];
    if (!c) return;
    if (c.st) openStation(c.st.id);
    else openFlightMenu();
  }

  /* ======================================================================
     FLIGHT SCHOOL
     ====================================================================== */
  function courseOpen(c) {
    if (c.needs) return state.birds.has(c.needs);
    return state.courses.size >= (c.wings || 0);
  }
  function lockText(c) {
    if (c.needs) return "Unlock it at the Beak Buffet: find the " + BIRD[c.needs].name.toLowerCase() + ".";
    const need = c.wings - state.courses.size;
    return "Finish " + need + " more course" + (need === 1 ? "" : "s") + " to unlock it.";
  }
  function openFlightMenu() {
    setMode("menu");
    overlayCard.textContent = "";
    overlayCard.classList.add("bw-menu-card");
    overlayCard.append(el("p", "dive-kicker", "Flight School"), el("h3", "", "Pick a bird and a course"),
      el("p", "", "Every wing shape flies differently. Earn flight wings to unlock new birds."));
    const grid = el("div", "bw-courses");
    D.courses.forEach(function (c) {
      const ok = courseOpen(c), done = state.courses.has(c.id);
      const b = el("button", "bw-course" + (ok ? "" : " is-locked") + (done ? " is-done" : ""));
      b.type = "button";
      const cv = el("canvas", "bw-course-pic"); cv.width = 120; cv.height = 70;
      b.append(cv, el("strong", "", c.name), el("small", "", BIRD[c.bird].name), el("span", "", ok ? (done ? "✓ Flight wings earned" : c.wing) : "🔒 " + lockText(c)));
      if (!ok) b.setAttribute("aria-disabled", "true");
      b.addEventListener("click", function () {
        if (!courseOpen(c)) { say(lockText(c), 3500); return; }
        openCourseCard(c.id);
      });
      grid.append(b);
      paintPic(cv, c.bird, ok);
    });
    const back = btn("⬅ Back to the aviary");
    back.addEventListener("click", toHub);
    overlayCard.append(grid, back);
    overlay.hidden = false;
    sayOnce("menu", "Welcome to Flight School! Each course shows how a bird's wing shape changes the way it moves.", 5000);
  }
  function paintPic(cv, kind, ok) {
    const c2 = cv.getContext("2d");
    c2.fillStyle = ok ? "#bbdefb" : "#cfd8dc"; c2.fillRect(0, 0, 120, 70);
    // reuse drawBird by temporarily swapping the context
    ctxSwap(c2, function () { drawBird(kind, 62, 40, 0.75, 0.25, 1, { flying: kind !== "penguin", glide: kind === "eagle" || kind === "snowy-owl" }); });
    if (!ok) { c2.fillStyle = "rgba(255,255,255,.55)"; c2.fillRect(0, 0, 120, 70); }
  }
  function ctxSwap(c2, fn) { const old = ctx; ctx = c2; try { fn(); } finally { ctx = old; } }

  function openCourseCard(id) {
    const c = COURSE[id];
    setMode("menu");
    overlayCard.textContent = "";
    overlayCard.classList.remove("bw-menu-card");
    const cv = el("canvas", "bw-card-pic"); cv.width = 240; cv.height = 110;
    overlayCard.append(el("p", "dive-kicker", "Flight School · " + BIRD[c.bird].name), el("h3", "", c.name), cv,
      el("p", "bw-wing", "Wing shape: " + c.wing), el("p", "", c.intro));
    const keys = el("ul", "dive-keys");
    c.keys.forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
    overlayCard.append(keys, el("p", "bw-touch", "📱 " + c.touch));
    const row = el("div", "bw-row");
    const go = btn("Take off!", "dive-btn dive-btn-go");
    go.addEventListener("click", function () { startCourse(id); });
    const back = btn("⬅ Other courses");
    back.addEventListener("click", openFlightMenu);
    row.append(go, back);
    overlayCard.append(row);
    overlay.hidden = false;
    const c2 = cv.getContext("2d");
    c2.fillStyle = "#e3f2fd"; c2.fillRect(0, 0, 240, 110);
    ctxSwap(c2, function () { drawBird(c.bird, 120, 62, 1.25, 0.3, 1, { flying: c.bird !== "penguin", glide: c.bird === "eagle" || c.bird === "snowy-owl" }); });
    setTimeout(function () { go.focus({ preventScroll: true }); }, 30);
  }

  function startCourse(id) {
    const c = COURSE[id];
    overlay.hidden = true;
    parts.length = 0; pops.length = 0;
    const f = flight = { id, c, t: 0, done: false, cam: 0, flaps: 0, crashes: 0, meter: 100, count: 0, goal: 0, items: [], b: { x: 120, y: 240, vx: 0, vy: 0, flap: 0, flapT: 0, glide: false, face: 1, inv: 0 } };
    seed = 31 + id.length * 7;
    if (id === "eagle") {
      f.L = 5200; f.b.y = 230; f.b.vx = 160; f.check = { x: 120, y: 230 };
      f.thermals = [430, 1080, 1730, 2380, 3030, 3680, 4330].map(function (x) { return { x, w: 120 }; });
      f.spires = [[760, 70, 260], [1400, 80, 225], [2050, 70, 240], [2700, 90, 205], [3350, 80, 230], [4000, 80, 210], [4640, 70, 255]].map(function (a) { return { x: a[0], w: a[1], top: a[2] }; });
      f.cliff = { x: 4900, top: 175 };
      f.goal = 14;
      say("Spread your wings over the shimmering air and let it lift you. Flapping wears you out!", 5200);
    } else if (id === "hummingbird") {
      f.L = 3300; f.b.y = 280; f.goal = 6;
      f.items = [[460, 320], [900, 190], [1360, 420], [1840, 250], [2340, 390], [2860, 210]].map(function (a) { return { x: a[0], y: a[1], sip: 0, done: false }; });
      f.vines = [[680, 280], [1120, 350], [1600, 230], [2100, 300], [2620, 260]].map(function (a) { return { x: a[0], bottom: a[1] }; });
      f.gusts = [[1500, 1720], [2420, 2660]];
      say("Fly to each flower and hover with your beak in it. Watch your energy!", 4800);
    } else if (id === "penguin") {
      f.L = 3450; f.b.x = 140; f.b.y = 222; f.on = "ice"; f.goal = 8;
      f.ice1 = 400; f.floe = 3180; f.surf = 278; f.iceTop = 248;
      for (let i = 0; i < 12; i++) f.items.push({ x: 650 + i * 210 + rand() * 80, y: 340 + rand() * 160, ph: rand() * 6, got: false, base: 0 });
      f.items.forEach(function (it) { it.base = it.y; });
      say("Waddle to the edge with ➡ and dive in! Try a flap on the ice first, if you like.", 5000);
    } else if (id === "owl") {
      f.L = 3700; f.b.y = 300; f.b.vx = 125; f.goal = 6; f.noise = 0;
      for (let i = 0; i < 8; i++) f.items.push({ x: 520 + i * 390 + rand() * 60, state: "sleep", t: 0 });
      f.drifts = [[780, 70], [1350, 90], [1990, 80], [2600, 100], [3150, 75]].map(function (a) { return { x: a[0], h: a[1] }; });
      say("Fly low over each napping lemming to count it. Keep the noise meter low!", 5000);
    } else if (id === "swift") {
      f.L = 5400; f.b.y = 200; f.b.vx = 320; f.goal = 15;
      f.blds = [];
      let x = 300;
      while (x < f.L - 500) { const w = 90 + rand() * 120; f.blds.push({ x, w, top: 330 + rand() * 120, kind: rand() < 0.3 ? 1 : 0 }); x += w + 40 + rand() * 120; }
      for (let i = 0; i < 30; i++) f.items.push({ x: 500 + i * 160 + rand() * 80, y: 120 + rand() * 200, ph: rand() * 6, got: false });
      f.chim = { x: f.L, top: 300, w: 70 };
      say("Swifts are fast! Hold to climb, let go to drop, and snap up the insects.", 4600);
    }
    setMode("course");
    refocus();
    renderHud();
  }
  function groundY(x) {
    const f = flight;
    if (f.id === "owl") {
      let y = 470 + Math.sin(x * 0.004) * 14;
      f.drifts.forEach(function (d) { const k = (x - d.x) / 90; if (Math.abs(k) < 1) y -= d.h * (1 - k * k); });
      return y;
    }
    return 505;
  }
  function flap(f, power) {
    if (f.b.flapT > 0.16) {
      f.b.flapT = 0; f.flaps++;
      f.b.vy = Math.min(f.b.vy, 0) - power;
      f.b.flap = 1;
      sfx.flap();
      return true;
    }
    return false;
  }
  function crash(f, text) {
    if (f.b.inv > 0) return;
    f.crashes++;
    sfx.bump();
    state.shake = reduced ? 0 : 0.4;
    pop(f.b.x, f.b.y - 40, text, "#ffd54f");
    f.b.inv = 1.2;
  }
  function courseUpdate(dt) {
    const f = flight;
    if (!f || f.done) return;
    f.t += dt;
    const b = f.b;
    b.flapT += dt;
    b.flap = Math.max(0, b.flap - dt * 4);
    b.inv = Math.max(0, b.inv - dt);
    const held = input.up || input.space || (ptr.down && !ptr.kb && ptr.y < vh * 0.78);
    const tapped = input.upEdge || (ptr.edge && !ptr.kb && ptr.y < vh * 0.78);
    const dive = input.down || (ptr.down && !ptr.kb && ptr.y >= vh * 0.78);
    const holdLong = held && (input.up || input.space ? true : state.time - ptr.downAt > 0.18);
    const id = f.id;
    if (id === "eagle") {
      b.vx = 160 + (input.right ? 60 : 0) - (input.left ? 50 : 0) + (dive ? 60 : 0);
      b.glide = holdLong && !dive;
      if (tapped) {
        if (f.meter >= 9) { if (flap(f, 220)) f.meter -= 9; }
        else if (flap(f, 70)) { pop(b.x, b.y - 40, "Too tired!", "#ffab91"); sayOnce("tired", "You're worn out from flapping! Glide into a thermal to rest and rise.", 4200); }
      }
      let inT = false;
      f.thermals.forEach(function (th) { if (Math.abs(b.x - th.x) < th.w / 2 && b.y > 50) inT = true; });
      if (b.glide) { b.vy = b.vy > 78 ? approach(b.vy, 78, 520 * dt) : b.vy + 90 * dt; } else b.vy += 330 * dt;
      if (dive) b.vy += 420 * dt;
      if (inT) {
        b.vy -= (b.glide ? 560 : 210) * clamp((b.y - 60) / 160, 0.12, 1) * dt;
        if (b.vy < -190) b.vy = -190;
        f.meter = Math.min(100, f.meter + 16 * dt);
        if (b.glide) sayOnce("thermal", "Feel that? Warm air rising! Big, broad eagle wings ride thermals without flapping.", 4600);
        f.check = { x: b.x, y: Math.min(b.y, 230) };
      } else f.meter = Math.min(100, f.meter + 2 * dt);
      b.vy = clamp(b.vy, -260, 420);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 30) { b.y = 30; b.vy = Math.max(0, b.vy); }
      let hit = b.y > 492;
      f.spires.forEach(function (s) { if (b.x > s.x - s.w / 2 - 10 && b.x < s.x + s.w / 2 + 10 && b.y > s.top - 8) hit = true; });
      if (b.x > f.cliff.x - 10 && b.y > f.cliff.top - 6) hit = true;
      if (hit) {
        crash(f, "Bonk! Back to the last thermal.");
        b.x = f.check.x; b.y = f.check.y; b.vy = -40;
        f.meter = Math.max(f.meter, 40);
        doFlash();
      }
      if (b.x >= f.cliff.x + 40 && b.y < f.cliff.top) courseDone();
    } else if (id === "hummingbird") {
      let tx = (input.right ? 1 : 0) - (input.left ? 1 : 0), ty = (input.down ? 1 : 0) - (input.up ? 1 : 0);
      if (ptr.down && !ptr.kb) { const wx = f.cam + ptr.x, dx = wx - b.x, dy = ptr.y - b.y, d = Math.hypot(dx, dy); if (d > 12) { tx = dx / d * Math.min(1, d / 60); ty = dy / d * Math.min(1, d / 60); } }
      const SP = 230;
      b.vx = approach(b.vx, tx * SP, 1400 * dt);
      b.vy = approach(b.vy, ty * SP, 1400 * dt);
      if (tx < -0.3) { f.back = (f.back || 0) + dt; if (f.back > 0.5) sayOnce("backward", "You're flying backward! A real hummingbird can do that too.", 4000); } else if (tx > 0.3) { b.face = 1; f.back = 0; }
      if (f.meter <= 0) b.vy = Math.max(b.vy, 60);
      f.gusts.forEach(function (g) { if (b.x > g[0] && b.x < g[1]) { b.vx -= 520 * dt; if (Math.random() < dt * 20) parts.push({ x: f.cam + vw + 10, y: rr(80, 480), vx: -rr(300, 420), vy: rr(-20, 20), t: 0, life: 3, c: "#8bc34a", s: 4, g: 0, world: false, leaf: true }); sayOnce("gust", "Whoa, a gust! Push forward against it.", 3000); } });
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.x = clamp(b.x, 30, f.L); b.y = clamp(b.y, 30, 492);
      f.vines.forEach(function (v) { if (Math.abs(b.x - v.x) < 16 && b.y < v.bottom + 6) { b.x = v.x + (b.vx > 0 ? -18 : 18); b.vx = (b.vx > 0 ? -1 : 1) * 160; crash(f, "Oof! Vines!"); } });
      f.meter = Math.max(0, f.meter - 5.5 * dt);
      if (f.meter <= 0) sayOnce("empty", "Out of energy! Hummingbirds need lots of nectar. Get to a flower!", 4000);
      if (b.y >= 492 && f.meter <= 0) { f.meter = 30; pop(b.x, b.y - 40, "Rest stop: +energy", "#c5e1a5"); }
      const tipX = b.x + b.face * 22, tipY = b.y - 3;
      f.items.forEach(function (fl) {
        if (fl.done) return;
        if (Math.hypot(tipX - fl.x, tipY - fl.y) < 26) {
          fl.sip += dt / 1.3;
          f.meter = Math.min(100, f.meter + 30 * dt);
          if (Math.random() < dt * 10) { parts.push({ x: fl.x, y: fl.y, vx: rr(-20, 20), vy: -rr(30, 60), t: 0, life: 0.5, c: "#ffca28", s: 3, g: 0, world: true }); sfx.sip(); }
          if (fl.sip >= 1) { fl.done = true; f.count++; burst(fl.x - f.cam, fl.y, 14, ["#ffd54f", "#f06292", "#fff"], 160, 200, 4); sfx.good(); pop(fl.x - f.cam, fl.y - 40, "Sipped! " + f.count + " / 6", "#fff59d"); if (f.count >= f.goal) courseDone(); }
        } else fl.sip = Math.max(0, fl.sip - dt * 0.2);
      });
    } else if (id === "penguin") {
      const surf = f.surf;
      if (f.on === "ice" || f.on === "floe") {
        const top = f.iceTop;
        b.vx = approach(b.vx, (input.right ? 75 : 0) - (input.left ? 75 : 0) + (dive ? 110 : 0) * (input.left ? -1 : 1), 400 * dt);
        if (ptr.down && !ptr.kb) b.vx = approach(b.vx, clamp((f.cam + ptr.x - b.x) * 2, -80, 80), 400 * dt);
        if (b.vx > 5) b.face = 1; else if (b.vx < -5) b.face = -1;
        f.slide = dive;
        if (tapped && b.y >= top - 27) {
          b.vy = -150; f.hops = (f.hops || 0) + 1;
          pop(b.x - f.cam, b.y - 50, "Flap flap… no lift!", "#e3f2fd");
          sayOnce("hop", "Ha! Penguin wings are stiff flippers. They can't lift a penguin into the air. Wait till you see them underwater!", 5200);
          sfx.flap();
        }
        b.vy += 600 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        f.waddle = (f.waddle || 0) + Math.abs(b.vx) * dt * 0.15;
        const onIce = (b.x < f.ice1) || (b.x > f.floe);
        if (onIce && b.y >= top - 26) { b.y = top - 26; b.vy = 0; }
        if (!onIce && f.on !== "air") { f.on = "air"; }
        b.x = clamp(b.x, 20, f.L - 20);
        if (f.on === "floe" && f.count >= f.goal && b.x > f.floe + 60) courseDone();
      }
      if (f.on === "air") {
        f.meter = Math.min(100, f.meter + 70 * dt);
        b.vy += 600 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        b.x = clamp(b.x, 20, f.L - 20);
        if (b.x > f.floe && b.y >= f.iceTop - 26 && b.vy > 0) {
          b.y = f.iceTop - 26; b.vy = 0; f.on = "floe";
          burst(b.x - f.cam, b.y + 20, 10, ["#fff", "#b3e5fc"], 140, 400, 3);
          if (f.count >= f.goal) { pop(b.x - f.cam, b.y - 50, "Perfect landing!", "#fff59d"); courseDone(); }
          else pop(b.x - f.cam, b.y - 50, "Catch " + (f.goal - f.count) + " more fish first!", "#ffd54f");
        } else if (b.x < f.ice1 && b.y >= f.iceTop - 26 && b.vy > 0) { b.y = f.iceTop - 26; b.vy = 0; f.on = "ice"; }
        else if (b.y > surf + 4) { f.on = "water"; sfx.splash(); burst(b.x - f.cam, surf, 14, ["#e1f5fe", "#fff"], 200, 600, 3); sayOnce("dive", "Now watch those flippers work! Steer with the arrows, and Space for a power stroke.", 4600); }
      }
      if (f.on === "water") {
        let ax = (input.right ? 1 : 0) - (input.left ? 1 : 0), ay = (input.down ? 1 : 0) - (input.up ? 1 : 0);
        if (ptr.down && !ptr.kb) { const dx = f.cam + ptr.x - b.x, dy = ptr.y - b.y, d = Math.hypot(dx, dy); if (d > 14) { ax = dx / d; ay = dy / d; } }
        b.vx += ax * 560 * dt; b.vy += ay * 560 * dt;
        if (input.upEdge && !input.up) { /* edge handled below */ }
        if ((input.spaceEdge || (ptr.edge && !ptr.kb)) && b.flapT > 0.35) {
          b.flapT = 0; b.flap = 1;
          const sp = Math.hypot(b.vx, b.vy) || 1;
          const dx = sp > 20 ? b.vx / sp : b.face, dy = sp > 20 ? b.vy / sp : 0;
          b.vx += dx * 300; b.vy += dy * 300;
          for (let i = 0; i < 6; i++) parts.push({ x: b.x - dx * 20, y: b.y - dy * 20, vx: rr(-30, 30), vy: -rr(20, 60), t: 0, life: 1, c: "rgba(255,255,255,.7)", s: 3, g: -40, world: true, ring: true });
          tone(300, 0.1, "sine", 0.05, 500);
        }
        const drag = Math.pow(0.45, dt);
        b.vx *= drag; b.vy = b.vy * drag - 25 * dt;
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > 420) { b.vx *= 420 / sp; b.vy *= 420 / sp; }
        if (Math.abs(b.vx) > 10) b.face = b.vx > 0 ? 1 : -1;
        if (f.meter <= 0) { b.vy = Math.min(b.vy, -230); }
        b.x += b.vx * dt; b.y += b.vy * dt;
        b.x = clamp(b.x, f.ice1 + 10, f.L - 20);
        if (b.y > 512) { b.y = 512; b.vy = Math.min(0, b.vy); }
        if (b.y < surf + 4) {
          if (b.vy < -170 && f.meter > 0) { f.on = "air"; b.vy = Math.min(b.vy * 1.1, -260); sfx.splash(); burst(b.x - f.cam, surf, 10, ["#e1f5fe", "#fff"], 180, 600, 3); }
          else { b.y = surf + 4; b.vy = Math.max(0, b.vy); }
        }
        if (b.y < surf + 18) { f.meter = Math.min(100, f.meter + 70 * dt); if (f.meter > 99 && f.outAir) { f.outAir = false; } }
        else {
          f.meter = Math.max(0, f.meter - 8 * dt);
          if (f.meter <= 0 && !f.outAir) { f.outAir = true; pop(b.x - f.cam, b.y - 40, "Out of air! Surfacing…", "#ffab91"); sayOnce("air", "Penguins breathe air, so they have to come up. Real emperors can stay under for many minutes, though!", 4800); }
          if (f.meter < 25) sayOnce("lowair", "Air is getting low. Swim up to the surface for a breath!", 3200);
        }
        f.items.forEach(function (it) {
          if (it.got) return;
          if (Math.hypot(b.x + b.face * 20 - it.x, b.y - it.y) < 28) {
            it.got = true; f.count++; sfx.good();
            burst(it.x - f.cam, it.y, 10, ["#cfd8dc", "#fff", "#81d4fa"], 140, 0, 3);
            pop(it.x - f.cam, it.y - 30, "Silverfish! " + f.count + " / " + f.goal, "#fff59d");
            if (f.count === f.goal) say("That's 8 fish! Now swim fast toward the surface near the far ice and leap out onto it.", 5200);
          }
        });
        if (Math.random() < dt * 8 && sp > 120) parts.push({ x: b.x - b.face * 22, y: b.y, vx: rr(-10, 10), vy: -rr(30, 60), t: 0, life: 1.2, c: "rgba(255,255,255,.6)", s: 2.5, g: -30, world: true, ring: true });
      }
      f.items.forEach(function (it) { it.ph += dt; if (!it.got) { it.y = it.base + Math.sin(it.ph * 1.3) * 18; it.x += Math.sin(it.ph * 0.7) * 30 * dt; } });
    } else if (id === "owl") {
      b.vx = 125 + (input.right ? 45 : 0) - (input.left ? 40 : 0);
      b.glide = holdLong && !dive;
      if (tapped && flap(f, 175)) { f.noise += 7; }
      if (b.glide) b.vy = b.vy > 38 ? approach(b.vy, 38, 500 * dt) : b.vy + 60 * dt; else b.vy += 270 * dt;
      if (dive) { b.vy += 460 * dt; if (b.vy > 220) f.noise += 45 * dt; }
      b.vy = clamp(b.vy, -240, 420);
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 30) { b.y = 30; b.vy = 0; }
      const gy = groundY(b.x);
      if (b.y > gy - 14) {
        b.y = gy - 14; b.vy = -200;
        if (b.inv <= 0) { f.noise += 55; crash(f, "CRUNCH! Snow everywhere!"); burst(b.x - f.cam, gy, 14, ["#fff", "#e3f2fd"], 200, 500, 4); }
      }
      f.noise = clamp(f.noise - 22 * dt, 0, 100);
      f.meter = f.noise;
      if (f.flaps === 3) sayOnce("quiet", "Hear that? Almost nothing! Soft, fringed edges on owl feathers hush the whoosh of each wingbeat.", 5200);
      f.items.forEach(function (lm) {
        lm.t += dt;
        if (lm.state !== "sleep") return;
        const dx = Math.abs(b.x - lm.x), h = groundY(lm.x) - b.y;
        if (f.noise >= 50 && dx < 240) { lm.state = "awake"; lm.t = 0; pop(lm.x - f.cam, groundY(lm.x) - 40, "Squeak! Woke up!", "#ffab91"); tone(1500, 0.08, "square", 0.04); sayOnce("woke", "Too noisy! Glide more and flap gently. Stay off the snowdrifts!", 4000); }
        else if (dx < 40 && h < 150) { lm.state = "counted"; f.count++; sfx.good(); pop(lm.x - f.cam, groundY(lm.x) - 50, "Shh… counted! " + f.count, "#fff59d"); }
      });
      if (b.x >= f.L - 80) {
        if (f.count >= f.goal) courseDone();
        else { f.done = true; say("Only " + f.count + " counted. You need 6. Try again: lower, slower, and quieter!", 5200); setTimeout(function () { if (flight === f) startCourse("owl"); }, 2600); }
      }
    } else if (id === "swift") {
      const endZone = b.x > f.L - 700;
      b.vx = endZone ? 170 : 320 + (input.right ? 70 : 0) - (input.left ? 70 : 0);
      if (held) b.vy -= 1150 * dt; else b.vy += 720 * dt;
      b.vy = clamp(b.vy, -330, 360);
      b.flap = held ? (Math.sin(f.t * 30) + 1) / 2 : 0.2;
      b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.y < 30) { b.y = 30; b.vy = 0; }
      if (b.y > 500) { b.y = 500; b.vy = -280; crash(f, "Can't land! Swifts can't perch!"); }
      f.blds.forEach(function (bd) {
        if (b.x > bd.x - 8 && b.x < bd.x + bd.w + 8 && b.y > bd.top - 10) {
          b.y = bd.top - 12; b.vy = -300;
          if (b.inv <= 0) { crash(f, "Bonk! Swifts can't perch on roofs!"); sayOnce("perch", "Swifts can't perch at all! Their long claws only cling to walls inside chimneys.", 4600); }
        }
      });
      f.items.forEach(function (it) {
        it.ph += dt * 3;
        if (it.got) return;
        const iy = it.y + Math.sin(it.ph) * 14;
        if (Math.hypot(b.x + 14 - it.x, b.y - iy) < 26) { it.got = true; f.count++; tone(1300, 0.05, "triangle", 0.06); pop(it.x - f.cam, iy - 24, "+1 bug", "#fff59d"); if (f.count === f.goal) say("15 insects! Now drop into the big chimney at the end of town.", 4200); }
      });
      const ch = f.chim;
      if (b.x > ch.x - ch.w / 2 && b.x < ch.x + ch.w / 2 && b.y > ch.top - 4) {
        if (f.count >= f.goal) { b.y = ch.top + 20; courseDone(); }
        else { b.y = ch.top - 14; b.vy = -320; if (b.inv <= 0) crash(f, "Catch " + (f.goal - f.count) + " more bugs first!"); }
      } else if (b.x > ch.x - ch.w / 2 - 6 && b.x < ch.x + ch.w / 2 + 6 && b.y > ch.top) { b.vy = -300; }
      if (b.x > ch.x + 260) {
        b.x -= 1800;
        f.items.forEach(function (it) { if (it.x > b.x && it.x < ch.x - 100) it.got = false; });
        if (f.count < f.goal) say("Circle around and catch more insects!", 2600);
        else say("Missed the chimney! Circle back and drop in.", 2600);
      }
    }
    // camera
    const target = clamp(b.x - vw * (id === "hummingbird" ? 0.45 : 0.32), 0, f.L + 300 - vw);
    f.cam += (target - f.cam) * (1 - Math.pow(0.002, dt));
    renderHud();
  }
  function courseDone() {
    const f = flight;
    if (f.done) return;
    f.done = true;
    const c = f.c;
    const first = !state.courses.has(c.id);
    state.courses.add(c.id);
    doFlash();
    sfx.found();
    burst(vw / 2, 200, 50, ["#ffd54f", "#81d4fa", "#f48fb1", "#c5e1a5", "#fff"], 340, 300, 5);
    const newBird = !state.birds.has(c.bird);
    discover(c.bird, true);
    save();
    renderGoals(true);
    let extra = "";
    if (c.id === "eagle") extra = "You used " + f.flaps + " flaps. " + (f.flaps <= f.goal ? "Real soaring! Golden eagles flap only 3 to 15 percent of the time they fly." : "Try again with fewer flaps by riding more thermals!");
    else if (c.id === "hummingbird") extra = "All six flowers sipped. A ruby-throat beats its wings about 53 times a second to hover like that.";
    else if (c.id === "penguin") extra = "Eight silverfish! Antarctic silverfish are one of the fish emperor penguins eat most often.";
    else if (c.id === "owl") extra = f.count + " of 8 lemmings counted. Owl feathers have soft, fringed edges that quiet each wingbeat.";
    else extra = "Bugs caught in midair! Chimney swifts spend almost their whole lives flying.";
    setTimeout(function () {
      if (flight !== f) return;
      showResult({ bird: c.bird, kicker: first ? "Flight wings earned!" : "Course complete!", title: c.name + " complete", text: extra, isNew: newBird, again: function () { startCourse(c.id); }, againLabel: "↺ Fly it again" });
    }, 1400);
  }
  function courseDraw() {
    const f = flight, b = f.b, cam = f.cam, t = f.t, id = f.id;
    if (id === "eagle") {
      sky("#7ec8f0", "#ffe0b2");
      E(vw - 90, 70, 34, 34, "#fff59d");
      for (let i = 0; i < 7; i++) { const x = ((i * 300 - cam * 0.3) % 2100 + 2100) % 2100 - 200; poly([x, 505, x + 120, 260 + (i % 3) * 40, x + 260, 505], "#d7a77a", false); }
      for (let i = 0; i < 6; i++) { const x = ((i * 380 - cam * 0.55) % 2280 + 2280) % 2280 - 200; poly([x, 505, x + 90, 330 + (i % 2) * 50, x + 200, 505], "#c1784a", false); }
      ctx.save(); ctx.translate(-cam, 0);
      rect(cam - 10, 492, vw + 20, 60, "#8d5a3b");
      f.thermals.forEach(function (th) {
        if (th.x < cam - 100 || th.x > cam + vw + 100) return;
        const g = ctx.createLinearGradient(th.x - th.w / 2, 0, th.x + th.w / 2, 0);
        g.addColorStop(0, "rgba(255,183,77,0)"); g.addColorStop(0.5, "rgba(255,183,77,.28)"); g.addColorStop(1, "rgba(255,183,77,0)");
        ctx.fillStyle = g; ctx.fillRect(th.x - th.w / 2, 40, th.w, 460);
        for (let k = 0; k < 7; k++) { const yy = 500 - ((t * 110 + k * 70) % 460); const xx = th.x + Math.sin(yy * 0.05 + k) * th.w * 0.3; line(xx, yy, xx, yy - 14, "rgba(255,255,255,.65)", 2); poly([xx - 5, yy - 10, xx, yy - 18, xx + 5, yy - 10], "rgba(255,255,255,.65)", false); }
      });
      f.spires.forEach(function (s) { poly([s.x - s.w / 2 - 14, 500, s.x - s.w / 2, s.top + 10, s.x - 6, s.top, s.x + s.w / 2, s.top + 14, s.x + s.w / 2 + 14, 500], "#a0522d", "#5d2f16"); });
      const cl = f.cliff;
      poly([cl.x - 20, 505, cl.x, cl.top, cl.x + 420, cl.top - 10, cl.x + 420, 505], "#8d4f2a", "#5d2f16");
      E(cl.x + 70, cl.top - 6, 46, 12, "#6d4c41", "#3e2723");
      for (let k = 0; k < 8; k++) line(cl.x + 30 + k * 10, cl.top - 12 + (k % 2) * 6, cl.x + 50 + k * 10, cl.top - 2, "#4e342e", 3);
      if (!f.done) label("Nest ➜", cl.x + 70, cl.top - 40, 16, "#fff59d");
      ctx.restore();
      drawBird("eagle", b.x - cam, b.y, 0.9, b.glide ? 0.3 : 0.3 + Math.sin(b.flap * Math.PI) * 0.7, 1, { flying: true, glide: b.glide && b.flap < 0.3, rot: clamp(b.vy / 900, -0.4, 0.4) });
    } else if (id === "hummingbird") {
      sky("#c8ecff", "#f1f8e9");
      for (let i = 0; i < 8; i++) { const x = ((i * 260 - cam * 0.4) % 2080 + 2080) % 2080 - 100; E(x, 470, 120, 70, "#a5d6a7", false); }
      ctx.save(); ctx.translate(-cam, 0);
      rect(cam - 10, 495, vw + 20, 60, "#7cb342");
      f.gusts.forEach(function (g) { if (g[1] < cam || g[0] > cam + vw) return; ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(g[0], 40, g[1] - g[0], 450); for (let k = 0; k < 6; k++) { const yy = 80 + k * 70, xx = g[1] - ((t * 300 + k * 60) % (g[1] - g[0])); line(xx, yy, xx + 40, yy, "rgba(255,255,255,.7)", 2); } });
      f.vines.forEach(function (v) { ctx.beginPath(); ctx.moveTo(v.x, 0); for (let y = 0; y <= v.bottom; y += 20) ctx.lineTo(v.x + Math.sin(y * 0.05 + t) * 4, y); ctx.strokeStyle = "#33691e"; ctx.lineWidth = 6; ctx.stroke(); for (let y = 30; y < v.bottom; y += 40) E(v.x + 8, y, 9, 4, "#558b2f", false, 0.5); });
      f.items.forEach(function (fl) {
        ctx.beginPath(); ctx.moveTo(fl.x + 30, 500); ctx.quadraticCurveTo(fl.x + 40, fl.y + 80, fl.x + 30, fl.y + 10); ctx.strokeStyle = "#558b2f"; ctx.lineWidth = 5; ctx.stroke();
        poly([fl.x, fl.y - 12, fl.x + 34, fl.y - 6, fl.x + 34, fl.y + 6, fl.x, fl.y + 12], fl.done ? "#d7ccc8" : "#e53935", "#8e0000");
        if (!fl.done) { rect(fl.x + 6, fl.y + 16, 28, 5, "rgba(0,0,0,.35)", false, 3); rect(fl.x + 6, fl.y + 16, 28 * (1 - fl.sip), 5, "#ffca28", false, 3); }
        E(fl.x, fl.y, 6, 13, fl.done ? "#bcaaa4" : "#ff7043", false);
      });
      ctx.restore();
      drawBird("hummingbird", b.x - cam, b.y + Math.sin(f.t * 6) * 2, 1.1, (Math.sin(f.t * 70) + 1) / 2, b.face, { flying: true });
    } else if (id === "penguin") {
      sky("#dff3ff", "#b3e5fc");
      for (let i = 0; i < 5; i++) { const x = ((i * 500 - cam * 0.3) % 2500 + 2500) % 2500 - 200; poly([x, f.surf, x + 100, f.surf - 70 - (i % 2) * 30, x + 260, f.surf], "#e3f2fd", "#b3e5fc"); }
      ctx.save(); ctx.translate(-cam, 0);
      const g = ctx.createLinearGradient(0, f.surf, 0, vh);
      g.addColorStop(0, "#29b6f6"); g.addColorStop(1, "#0d2a5c");
      ctx.fillStyle = g; ctx.fillRect(cam - 10, f.surf, vw + 20, vh);
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < 6; i++) { const x = cam + ((i * 230 - cam * 0.2) % (vw + 200)); poly([x, f.surf, x + 40, f.surf, x + 120, vh, x + 60, vh], "rgba(255,255,255,.05)", false); }
      ctx.restore();
      rect(cam - 10, 516, vw + 20, 40, "#37474f");
      for (let x = Math.floor(cam / 40) * 40; x < cam + vw + 40; x += 40) line(x, f.surf + Math.sin(t * 2 + x * 0.05) * 2, x + 24, f.surf + Math.sin(t * 2 + x * 0.05) * 2, "rgba(255,255,255,.6)", 2);
      rect(-40, f.iceTop, f.ice1 + 40, 80, "#fafafa", "#90caf9", 8);
      rect(f.floe, f.iceTop, f.L - f.floe + 60, 80, "#fafafa", "#90caf9", 8);
      if (f.count >= f.goal) label("Leap up here! ⬇", f.floe + 120, f.iceTop - 40, 15, "#0d47a1");
      f.items.forEach(function (it) {
        if (it.got) return;
        ctx.save(); ctx.translate(it.x, it.y); ctx.scale(Math.cos(it.ph * 0.7) >= 0 ? 1 : -1, 1);
        E(0, 0, 12, 4, "#cfd8dc", "rgba(0,0,0,.3)"); poly([-10, 0, -17, -4, -17, 4], "#b0bec5", false);
        ctx.restore();
      });
      ctx.restore();
      if (f.on === "water" || (f.on === "air" && b.y > f.surf - 40 && Math.abs(b.vx) > 40)) {
        const ang = Math.atan2(b.vy, Math.abs(b.vx) + 1);
        drawBird("penguin", b.x - cam, b.y, 1, 0.5 + Math.sin(b.flap * Math.PI * 2) * 0.5, b.face, { flying: true, rot: clamp(ang, -1, 1) });
      } else {
        drawBird("penguin", b.x - cam, b.y, 1, 0, b.face, { upright: !f.slide, waddle: f.waddle, flapArm: f.hops && b.vy < 0 ? -0.8 : 0, flying: f.slide, rot: f.slide ? 0.1 : 0 });
      }
    } else if (id === "owl") {
      sky("#7f95bd", "#f3c6a5");
      E(vw * 0.75, 360, 44, 44, "rgba(255,224,178,.9)");
      for (let i = 0; i < 5; i++) { const x = ((i * 520 - cam * 0.25) % 2600 + 2600) % 2600 - 200; poly([x, 470, x + 160, 300 + (i % 2) * 50, x + 360, 470], "#cfd8dc", "#b0bec5"); }
      ctx.save(); ctx.translate(-cam, 0);
      ctx.beginPath(); ctx.moveTo(cam - 10, vh);
      for (let x = cam - 10; x <= cam + vw + 10; x += 10) ctx.lineTo(x, groundY(x));
      ctx.lineTo(cam + vw + 10, vh); ctx.closePath(); ctx.fillStyle = "#f5f9ff"; ctx.fill(); ctx.strokeStyle = "#90a4ae"; ctx.lineWidth = 3; ctx.stroke();
      f.items.forEach(function (lm) {
        const gy = groundY(lm.x);
        if (lm.state === "awake") { const k = Math.min(1, lm.t / 0.6); E(lm.x + k * 20, gy - 6 + k * 10, 10 * (1 - k * 0.7), 6 * (1 - k * 0.7), "#8d6e63"); E(lm.x + 20, gy, 7, 3, "#5d4037"); return; }
        E(lm.x, gy - 6, 12, 7, "#a1887f", "#6d4c41"); E(lm.x + 9, gy - 8, 5, 4, "#a1887f", false); line(lm.x + 11, gy - 9, lm.x + 13, gy - 9, "#3e2723", 1.5);
        if (lm.state === "sleep") label("z", lm.x + 12 + Math.sin(t * 2 + lm.x) * 3, gy - 22 - ((t * 10 + lm.x) % 14), 13, "#455a64", "center", "800");
        else label("✓", lm.x, gy - 28, 16, "#2e7d32");
      });
      if (!f.done) label("Finish ➜", f.L - 60, 200, 16, "#fff");
      ctx.restore();
      drawBird("snowy-owl", b.x - cam, b.y, 0.95, b.glide ? 0.3 : 0.3 + Math.sin(b.flap * Math.PI) * 0.7, 1, { flying: true, glide: b.glide && b.flap < 0.3, rot: clamp(b.vy / 900, -0.4, 0.4) });
    } else if (id === "swift") {
      sky("#ff9e80", "#ffe0b2");
      E(vw * 0.7, 380, 70, 70, "rgba(255,241,118,.85)");
      for (let i = 0; i < 12; i++) { const x = ((i * 170 - cam * 0.3) % 2040 + 2040) % 2040 - 100; rect(x, 360 - (i * 37 % 90), 120, 300, "rgba(121,85,72,.35)"); }
      ctx.save(); ctx.translate(-cam, 0);
      rect(cam - 10, 505, vw + 20, 50, "#5d4037");
      f.blds.forEach(function (bd) {
        if (bd.x + bd.w < cam - 20 || bd.x > cam + vw + 20) return;
        rect(bd.x, bd.top, bd.w, vh - bd.top, bd.kind ? "#8d6e63" : "#a1887f", "#4e342e");
        poly([bd.x - 8, bd.top, bd.x + bd.w / 2, bd.top - 26, bd.x + bd.w + 8, bd.top], "#6d4c41", "#3e2723");
        for (let wy = bd.top + 20; wy < 500; wy += 40) for (let wx = bd.x + 14; wx < bd.x + bd.w - 20; wx += 30) rect(wx, wy, 14, 18, "#ffe082", false, 2);
      });
      const ch = f.chim;
      rect(ch.x - 120, 380, 240, 130, "#a1887f", "#4e342e");
      rect(ch.x - ch.w / 2, ch.top, ch.w, 90, "#bf360c", "#3e2723");
      rect(ch.x - ch.w / 2 - 6, ch.top - 8, ch.w + 12, 12, "#8d3a1a", "#3e2723");
      rect(ch.x - ch.w / 2 + 8, ch.top - 4, ch.w - 16, 8, "#1b0f0a");
      label("Chimney ⬇", ch.x, ch.top - 34, 15, "#fff");
      f.items.forEach(function (it) { if (it.got) return; const iy = it.y + Math.sin(it.ph) * 14; E(it.x, iy, 8, 8, "rgba(255,255,255,.35)", false); E(it.x, iy, 4, 3, "#212121"); E(it.x - 2, iy - 3, 3, 1.6, "rgba(255,255,255,.75)", false, Math.sin(t * 40) * 0.6); });
      ctx.restore();
      drawBird("swift", b.x - cam, b.y, 1.35, b.flap, 1, { flying: true, rot: clamp(b.vy / 900, -0.4, 0.4) });
    }
    if (b.inv > 0 && Math.floor(b.inv * 10) % 2) { ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, 0, vw, vh); }
    // course progress bar
    const prog = clamp(b.x / (id === "swift" ? f.L : f.L), 0, 1);
    rect(vw / 2 - 120, vh - 22, 240, 8, "rgba(0,0,0,.35)", false, 4);
    rect(vw / 2 - 120, vh - 22, 240 * prog, 8, "#ffd54f", false, 4);
  }

  /* ======================================================================
     shared: log, goals, discovery, results, HUD, modes
     ====================================================================== */
  function photoFor(b) { return b.photo && PHOTOS[b.photo] ? PHOTOS[b.photo] : null; }
  function credit(ph) {
    const p = el("p", "dive-card-credit");
    p.append("Photo: ");
    const a = el("a", "", ph.author || "Source"); a.href = ph.source; a.target = "_blank"; a.rel = "noopener";
    p.append(a);
    if (ph.licenseUrl) { p.append(" · "); const l = el("a", "", ph.license); l.href = ph.licenseUrl; l.target = "_blank"; l.rel = "noopener"; p.append(l); }
    else p.append(" · " + (ph.license || ""));
    if (ph.changes) p.append(" · " + ph.changes);
    return p;
  }
  function clueFor(b) {
    if (b.from === "beak") { const st = D.stations.find((s) => s.bird === b.id); return "Feed the " + st.name + " (" + st.food.toLowerCase() + ") using the right beak tool."; }
    const c = D.courses.find((cc) => cc.bird === b.id);
    return "Finish the " + c.name + " course in Flight School.";
  }
  function renderLog() {
    logGrid.textContent = "";
    [["beak", "Beak Buffet birds", "#c0612b"], ["wing", "Flight School birds", "#1565c0"]].forEach(function (grp) {
      const head = el("p", "dive-log-zone", grp[1]);
      head.style.setProperty("--zone", grp[2]);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      D.birds.filter((b) => b.from === grp[0]).forEach(function (b) {
        const got = state.birds.has(b.id);
        const page = el("button", "dive-page" + (got ? " is-found" : ""));
        page.type = "button";
        page.style.setProperty("--zone", grp[2]);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(b);
        if (got && ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy"; pic.append(img); }
        else pic.textContent = "?";
        page.append(pic, el("span", "dive-page-name", got ? b.name : "???"));
        page.setAttribute("aria-label", got ? b.name + ": open aviary log page" : "Mystery bird: show clue");
        page.addEventListener("click", function () { openCard(b); });
        row.append(page);
      });
      logGrid.append(row);
    });
    logCount.textContent = state.birds.size + " / " + D.birds.length;
  }
  function openCard(b) {
    const got = state.birds.has(b.id);
    card.textContent = "";
    card.style.setProperty("--zone", b.from === "beak" ? "#c0612b" : "#1565c0");
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", "Aviary log · not found yet"), el("h3", "", "Mystery bird"), el("p", "dive-card-clue", "Clue: " + clueFor(b)));
    } else {
      const ph = photoFor(b);
      if (ph) { const fig = el("figure", "dive-card-photo"); const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || b.name; fig.append(img); card.append(fig, credit(ph)); }
      card.append(el("p", "dive-kicker", b.tag), el("h3", "", b.name));
      if (b.sci) card.append(el("p", "dive-card-sci", b.sci));
      const ul = el("ul", "dive-card-facts");
      b.facts.forEach(function (fa) { ul.append(el("li", "", fa)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (b.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · "); first = false;
        const a = el("a", "", s.title); a.href = s.url; a.target = "_blank"; a.rel = "noopener";
        src.append(a, " (" + s.publisher + ")");
      });
      card.append(src);
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  const GOALS = [
    { text: "Feed all 7 stations with the right beak tool", done: () => D.stations.every((s) => state.birds.has(s.bird)) },
    { text: "Ride the thermals to the eagle's nest", done: () => state.courses.has("eagle") },
    { text: "Hover and sip all six flowers as a hummingbird", done: () => state.courses.has("hummingbird") },
    { text: "Catch 8 fish underwater as an emperor penguin", done: () => state.courses.has("penguin") },
    { text: "Sneak past the lemmings as a snowy owl", done: () => state.courses.has("owl") },
    { text: "Zoom home to the chimney as a chimney swift", done: () => state.courses.has("swift") },
    { text: "Fill all 10 pages of the aviary log", done: () => D.birds.every((b) => state.birds.has(b.id)) }
  ];
  const goalDone = {};
  function renderGoals(announce) {
    goalList.textContent = "";
    GOALS.forEach(function (g, i) {
      const ok = g.done();
      const li = el("li", ok ? "is-done" : "");
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", g.text));
      goalList.append(li);
      if (ok && !goalDone[i] && announce) {
        const tt = el("div", "dive-toast-goal");
        tt.append(el("small", "", "🏅 Goal complete"), el("strong", "", g.text));
        setTimeout(function () { showToast(tt, 3200); }, 4600);
      }
      goalDone[i] = ok;
    });
    const fl = el("li", "bw-bonus");
    fl.append(el("span", "dive-goal-mark", "🪶"), el("span", "", "Bonus: golden feathers for beating the clock (" + state.feathers.size + " / " + D.stations.length + ")"));
    goalList.append(fl);
    if (GOALS[GOALS.length - 1].done() && announce && !state.celebrated) celebrate();
  }
  function discover(id, quiet) {
    const b = BIRD[id];
    if (!b || state.birds.has(id)) return false;
    state.birds.add(id);
    save();
    if (!quiet) sfx.found();
    const tt = el("div", "dive-toast-find");
    const ph = photoFor(b);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; tt.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "New page in your aviary log!"), el("strong", "", b.name), el("span", "", b.facts[0]));
    tt.append(txt);
    setTimeout(function () { showToast(tt, 4200); }, 600);
    setTimeout(function () { say(b.say, 4600); }, 300);
    renderLog();
    return true;
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { birds: true }) });
    const tt = el("div", "dive-toast-goal dive-toast-stamp");
    tt.append(el("span", "dive-stamp", "MASTER BIRDER"), el("strong", "", "Challenge complete!"),
      el("small", "", "All 10 aviary log pages are filled. The Master Birder stamp is now in your museum collection."));
    setTimeout(function () { showToast(tt, 7500); }, 8200);
    setTimeout(function () { say("You did it! Every beak matched and every wing flown. God gave each bird exactly the right tools for its life. Outstanding work, birder!", 7000); }, 5200);
    state.confetti = 4;
  }
  function showResult(o) {
    setMode("result");
    overlayCard.textContent = "";
    overlayCard.classList.remove("bw-menu-card");
    const b = BIRD[o.bird], ph = photoFor(b);
    overlayCard.append(el("p", "dive-kicker", o.kicker));
    if (ph) { const img = el("img", "bw-result-photo"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || b.name; overlayCard.append(img); }
    overlayCard.append(el("h3", "", o.title), el("p", "", o.text));
    if (o.isNew) overlayCard.append(el("p", "bw-new", "📖 New page added to your aviary log: " + b.name));
    if (o.feather) overlayCard.append(el("p", "bw-new", "🪶 Golden feather! You beat the clock."));
    const row = el("div", "bw-row");
    const home = btn("🏠 Back to the aviary", "dive-btn dive-btn-go");
    home.addEventListener("click", toHub);
    const page = btn("📖 Read the log page");
    page.addEventListener("click", function () { openCard(b); });
    row.append(home, page);
    if (o.again) { const ag = btn(o.againLabel); ag.addEventListener("click", o.again); row.append(ag); }
    if (o.flightBtn) { const fb = btn("🪶 Flight School"); fb.addEventListener("click", openFlightMenu); row.append(fb); }
    overlayCard.append(row);
    overlay.hidden = false;
    setTimeout(function () { home.focus({ preventScroll: true }); }, 30);
  }

  function renderHud() {
    const m = state.mode;
    meter.hidden = true;
    if (m === "station" && station && station.done) {
      chip.textContent = "Beak Buffet · " + station.def.name;
      counter.textContent = "✓ Fed!";
    } else if (m === "station" && station) {
      chip.textContent = "Beak Buffet · " + station.def.name;
      meter.hidden = false;
      meterLabel.textContent = "Time";
      const k = station.time / STATION_TIME;
      meterFill.style.transform = "scaleX(" + k.toFixed(3) + ")";
      meter.dataset.level = station.time < 8 ? "low" : station.time >= FEATHER_TIME ? "gold" : "ok";
      meterVal.textContent = Math.ceil(station.time) + " s";
      counter.textContent = Math.min(station.progress, station.goal) + " / " + station.goal + " " + station.def.unit;
    } else if (m === "course" && flight) {
      const f = flight;
      chip.textContent = "Flight School · " + f.c.name;
      meter.hidden = false;
      const names = { eagle: "Stamina", hummingbird: "Energy", penguin: "Air", owl: "Noise", swift: "Speed" };
      meterLabel.textContent = names[f.id];
      let k = f.meter / 100;
      if (f.id === "swift") k = clamp(Math.abs(f.b.vx) / 400, 0, 1);
      meterFill.style.transform = "scaleX(" + k.toFixed(3) + ")";
      meter.dataset.level = f.id === "owl" ? (f.meter >= 50 ? "low" : f.meter > 30 ? "ok" : "gold") : (k < 0.25 ? "low" : "ok");
      meterVal.textContent = f.id === "swift" ? Math.round(Math.abs(f.b.vx) / 10) + " (fast!)" : Math.round(f.meter) + "%";
      const c = { eagle: "Flaps: " + f.flaps, hummingbird: "🌺 " + f.count + " / 6 flowers", penguin: "🐟 " + f.count + " / 8 fish", owl: "💤 " + f.count + " / 8 counted", swift: "🪰 " + f.count + " / 15 insects" };
      counter.textContent = c[f.id];
    } else {
      chip.textContent = "The Aviary";
      counter.textContent = "📖 " + state.birds.size + " / " + D.birds.length + " birds";
    }
  }
  function setMode(m) {
    state.mode = m;
    tools.hidden = m !== "station" || (station && station.done);
    if (m !== "menu" && m !== "result" && m !== "intro") overlay.hidden = true;
    bRetry.hidden = !(m === "station" || m === "course");
    stage.dataset.mode = m;
    if (m === "hub" || m === "station" || m === "course") loop();
    renderHud();
  }
  function toHub() {
    station = null; flight = null; reveal = null;
    parts.length = 0; pops.length = 0;
    overlay.hidden = true;
    setMode("hub");
    refocus();
    draw();
  }

  /* ---------- intro screen ---------- */
  function showIntro() {
    overlayCard.textContent = "";
    overlayCard.append(el("p", "dive-kicker", "Beaks & Wings Challenge"), el("h3", "", "Welcome to my aviary!"),
      el("p", "", "Part 1, Beak Buffet: seven feeding stations, seven beak tools. Use the tools with your own hands. The right tool works great; the wrong one fumbles! Each station reveals a real bird."),
      el("p", "", "Part 2, Flight School: fly as an eagle, hummingbird, penguin, snowy owl, and chimney swift. Every wing shape moves differently."));
    const keys = el("ul", "dive-keys");
    [["Mouse / touch", "Drag, press, and hold the tools"], ["1 – 7", "Pick a tool"], ["⬅ ⬆ ⬇ ➡", "Move the tool or steer"], ["Space", "Use the tool / flap"]]
      .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
    const go = btn(state.birds.size ? "Continue (" + state.birds.size + " / " + D.birds.length + " birds found)" : "Enter the aviary", "dive-btn dive-btn-go");
    go.addEventListener("click", function () {
      state.started = true;
      toHub();
      if (!state.birds.size) say("Welcome to the aviary! Pick a feeding station and find the right beak tool for that food.", 5200);
    });
    overlayCard.append(keys, go);
    overlay.hidden = false;
  }

  /* ---------- input ---------- */
  function refocus() { canvas.focus({ preventScroll: true }); }
  function toVirtual(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * vw, y: (e.clientY - r.top) / r.height * vh };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    refocus();
    const p = toVirtual(e);
    ptr.kb = false; ptr.x = p.x; ptr.y = p.y; ptr.px = p.x; ptr.py = p.y; ptr.inside = true;
    ptr.down = true; ptr.edge = true; ptr.downAt = state.time;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (state.mode === "hub") {
      const cells = hubCells();
      cells.forEach(function (c, i) { if (Math.abs(p.x - c.x) < c.w * 0.45 && Math.abs(p.y - (c.y - c.h * 0.25)) < c.h * 0.5) { state.hubSel = i; hubPick(i); } });
    } else if (state.mode === "station") stationPress();
    if (!state.running) loop();
  });
  canvas.addEventListener("pointermove", function (e) {
    const p = toVirtual(e);
    ptr.kb = false; ptr.x = p.x; ptr.y = p.y; ptr.inside = true;
    if (state.mode === "hub" && !state.running) draw();
  });
  canvas.addEventListener("pointerleave", function () { ptr.inside = false; });
  ["pointerup", "pointercancel"].forEach(function (tp) { canvas.addEventListener(tp, function () { ptr.down = false; ptr.upEdge = true; }); });
  canvas.addEventListener("blur", function () { input.up = input.down = input.left = input.right = input.space = false; if (ptr.kb) ptr.down = false; });
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", a: "left", A: "left", d: "right", D: "right", w: "up", W: "up", s: "down", S: "down" };
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    const k = KEYS[e.key];
    const m = state.mode;
    if (m === "hub") {
      const n = hubCells().length, cols = vw >= 700 ? 4 : 2;
      if (k) {
        e.preventDefault(); ptr.kb = true;
        const step = { left: -1, right: 1, up: -cols, down: cols }[k];
        state.hubSel = (state.hubSel + step + n) % n;
        draw();
      } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hubPick(state.hubSel); }
      return;
    }
    if (m === "station") {
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= D.tools.length) { pickTool(D.tools[num - 1].id); e.preventDefault(); return; }
      if (k) { input[k] = true; ptr.kb = true; e.preventDefault(); return; }
      if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) { ptr.kb = true; ptr.down = true; ptr.edge = true; ptr.downAt = state.time; stationPress(); } }
      else if (e.key === "Escape") toHub();
      return;
    }
    if (m === "course") {
      if (k) { if (!input[k] && k === "up") input.upEdge = true; input[k] = true; e.preventDefault(); return; }
      if (e.key === " ") { e.preventDefault(); if (!input.space) { input.upEdge = true; input.spaceEdge = true; } input.space = true; }
      else if (e.key === "Escape") openFlightMenu();
    }
  });
  stage.addEventListener("keyup", function (e) {
    const k = KEYS[e.key];
    if (k) input[k] = false;
    if (e.key === " ") { input.space = false; if (state.mode === "station" && ptr.kb) { ptr.down = false; ptr.upEdge = true; } }
    if (e.key === "Enter" && state.mode === "station" && ptr.kb) ptr.down = false;
  });

  bHome.addEventListener("click", function () { if (state.started) toHub(); });
  bFlight.addEventListener("click", function () { if (!state.started) { state.started = true; } openFlightMenu(); });
  bRetry.addEventListener("click", function () {
    if (state.mode === "station" && station) { const tl = station.tool; openStation(station.id); if (tl) pickTool(tl); }
    else if (state.mode === "course" && flight) startCourse(flight.id);
    refocus();
  });
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.good(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your aviary log and start the Beaks & Wings Challenge over?")) return;
    state.birds.clear(); state.feathers.clear(); state.courses.clear(); state.celebrated = false; state.said = {};
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    save(); renderLog(); renderGoals(false);
    if (state.started) toHub();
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

  /* ---------- update + draw ---------- */
  function update(dt) {
    state.time += dt;
    state.shake = Math.max(0, state.shake - dt);
    // keyboard moves the tool at feeding stations
    if (state.mode === "station" && ptr.kb) {
      const sp = 330;
      ptr.x = clamp(ptr.x + ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * sp * dt, 10, vw - 10);
      ptr.y = clamp(ptr.y + ((input.down ? 1 : 0) - (input.up ? 1 : 0)) * sp * dt, 40, vh - 10);
    }
    ptr.speed = Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py) / Math.max(dt, 0.001);
    if (state.mode === "station" && station) {
      stationUpdate(dt);
      if (reveal && station) {
        reveal.t += dt;
        if (reveal.t > 3.6 && !reveal.shown) {
          reveal.shown = true;
          const s = station, b = BIRD[reveal.bird];
          showResult({ bird: reveal.bird, kicker: "Beak Buffet · " + s.def.name, title: "It's a " + b.name + "!",
            text: TOOL[s.def.tool].name + " ➜ " + b.tag.replace("Beak: ", "") + ". " + b.facts[0],
            isNew: reveal.isNew, feather: reveal.feather, again: function () { openStation(s.id); }, againLabel: "↺ Play again" + (reveal.fast ? "" : " (beat the clock for a golden feather)"),
            flightBtn: (s.def.bird === "eagle" || s.def.bird === "hummingbird") });
        }
      }
      renderHud();
    } else if (state.mode === "course" && flight) courseUpdate(dt);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.t > p.life) parts.splice(i, 1);
    }
    for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; if (pops[i].t > 1.4) pops.splice(i, 1); }
    if (state.confetti > 0) {
      state.confetti -= dt;
      if (Math.random() < dt * 30) parts.push({ x: rr(0, vw), y: -10, vx: rr(-30, 30), vy: rr(60, 140), t: 0, life: 4, c: ["#ffd54f", "#f48fb1", "#81d4fa", "#c5e1a5"][Math.floor(Math.random() * 4)], s: 5, g: 20, feather: true });
    }
    ptr.px = ptr.x; ptr.py = ptr.y;
    ptr.edge = false; ptr.upEdge = false; input.upEdge = false; input.spaceEdge = false;
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    let sx = 0, sy = 0;
    if (state.shake > 0) { sx = (Math.random() - 0.5) * 8 * state.shake; sy = (Math.random() - 0.5) * 8 * state.shake; }
    ctx.setTransform(scale, 0, 0, scale, sx * scale, sy * scale);
    const m = state.mode;
    if ((m === "station" || m === "result") && station) stationDraw();
    else if ((m === "course" || m === "result" || m === "menu") && flight) courseDraw();
    else hubDraw();
    parts.forEach(function (p) {
      const a = 1 - p.t / p.life;
      ctx.globalAlpha = Math.max(0, a);
      const px = p.world && flight ? p.x - flight.cam : p.x;
      if (p.ring) { ctx.beginPath(); ctx.arc(px, p.y, p.s, 0, Math.PI * 2); ctx.strokeStyle = p.c; ctx.lineWidth = 1.2; ctx.stroke(); }
      else if (p.chunk) E(px, p.y, p.s, p.s * 0.7, p.c, "#c2185b");
      else if (p.feather || p.leaf) E(px, p.y, p.s * 1.4, p.s * 0.5, p.c, false, p.t * 3);
      else { ctx.fillStyle = p.c; ctx.fillRect(px - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    });
    ctx.globalAlpha = 1;
    pops.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / 1.4);
      label(p.text, clamp(p.x, 90, vw - 90), p.y - p.t * 40, vw < 600 ? 14 : 17, p.color);
    });
    ctx.globalAlpha = 1;
  }

  /* ---------- loop ---------- */
  let last = 0, visible = true;
  function frame(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    update(dt);
    draw();
    const active = state.mode === "hub" || state.mode === "station" || state.mode === "course" || parts.length || pops.length;
    if (visible && !document.hidden && active) requestAnimationFrame(frame);
    else state.running = false;
  }
  function loop() {
    if (state.running) return;
    state.running = true; last = 0;
    requestAnimationFrame(frame);
  }
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible && state.started) loop(); }).observe(stage);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && state.started) loop(); });

  /* ---------- go ---------- */
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  bRetry.hidden = true;
  renderLog();
  renderGoals(false);
  resize();
  showIntro();
  window.__birds = {
    state, ptr, input, update, draw, openStation, pickTool, stationPress, startCourse, openFlightMenu, toHub, discover,
    get station() { return station; }, get flight() { return flight; }, get reveal() { return reveal; },
    begin: function () { state.started = true; toHub(); },
    solveStation: function (id) { if (!station || station.id !== id) openStation(id); pickTool(STATION[id].tool); station.progress = station.goal - 1; score(1); },
    finishCourse: function (id) { if (!flight || flight.id !== id) startCourse(id); if (id === "owl") flight.count = 8; courseDone(); },
    size: function () { return { vw, vh }; }
  };
})();
