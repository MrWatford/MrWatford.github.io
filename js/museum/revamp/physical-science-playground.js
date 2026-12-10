/* Physics Playground — the Physical Science Laboratory wing activity.
   Eight puzzle rooms, one physics idea each (gravity, friction, energy on a
   ramp, momentum, levers, pulleys, the pendulum, magnets), then a free-build
   sandbox. Students drag, rotate, and release parts and watch a small 2D
   physics model play out. Solving a room unlocks a lab-log page with a real
   photo and facts.
   Data (rooms, facts, photos): js/museum/revamp/physical-science-data.js
   The parts and scenery here are drawings for the game only; the lab log and
   the gallery use real photographs. Numbers in the game are simplified.
   Test hook: window.__physics */
(function () {
  "use strict";
  const D = window.PHYSICS_PLAYGROUND;
  const host = document.getElementById("physics-playground");
  if (!D || !host) return;
  const PHOTOS = window.MUSEUM_PHOTOS || {};
  const SOURCES = window.MUSEUM_SOURCES || {};
  const Progress = window.MuseumProgress || { read: () => ({}), save: () => false };
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FACE = host.dataset.face || "../../images/mr-watford/face.png";
  const PHOTO_DIR = host.dataset.photos || "../../images/science/museum/photos/";
  const W = 960, H = 540, G = 900;
  const SAVE_KEY = "physicalScienceActivity";

  /* ---------- helpers ---------- */
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const DEG = Math.PI / 180;
  function segDist(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / L2, 0, 1);
    return dist(px, py, x1 + dx * t, y1 + dy * t);
  }
  function fmt1(n) { return (Math.round(n * 10) / 10).toFixed(1); }

  const ROOMS = D.rooms.slice();
  const SANDBOX = {
    id: "sandbox", num: 9, name: "Free Build", idea: "Sandbox", color: "#d99a0b",
    goal: "Build a chain reaction that rings all three bells in one run, using just ONE ball.",
    intro: "Add parts with the buttons under the screen, drag them into place, and press Run. Drag a part onto the trash can to remove it.",
    hints: ["Bells are solid. A ball that hits one bounces off, so one ball can ring more than one bell.",
      "Start the ball above the top bell, a little to its left side, so it bounces toward the middle.",
      "It can take three planks: one under each bell, each tilted down to the left, so the ball rolls from bell to bell."],
    solved: "Three bells in one run! That is a real chain-reaction machine."
  };
  const ALL = ROOMS.concat([SANDBOX]);
  const SURPRISES = {
    vacuum: "With no air, a feather falls as fast as a steel ball",
    cradle: "Equal masses: the striker stopped dead and passed on all its motion",
    bounce: "A very light ball bounced backward off a heavier one",
    "bob-mass": "A heavy bob and a light bob keep the same beat",
    repel: "Like magnet poles push each other apart",
    attract: "Opposite magnet poles snap together",
    "fan-feather": "A fan blows a feather away but barely moves a steel ball",
    splash: "Too little friction sent the crate off the edge"
  };

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive pp");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage pp-stage");
  const canvas = el("canvas", "dive-canvas pp-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Physics Playground workshop. Drag parts with the mouse or finger. Keyboard: N picks the next part, arrow keys move it, Q and E rotate it, F flips it, Space runs the machine, R resets.");
  const ctx = canvas.getContext("2d");

  const hud = el("div", "pp-hud");
  const hudRoom = el("div", "pp-hud-room");
  const hudGoal = el("p", "pp-hud-goal");
  hud.append(hudRoom, hudGoal);
  const counter = el("div", "pp-count");
  hud.append(counter);
  const banner = el("div", "dive-banner pp-banner");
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

  const start = el("div", "dive-start pp-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Physics Playground"),
    el("h3", "", "Build machines that make physics happen"),
    el("p", "", "Eight puzzle rooms, one big idea in each. Drag the parts, rotate them, and press Run to test your machine. Solve a room to unlock a page in your lab log. Solve them all to open the Free Build sandbox.")
  );
  const keys = el("ul", "dive-keys");
  [["Drag", "Move a part (mouse or finger)"], ["Q / E", "Rotate a plank (or drag its round handle)"], ["Space", "Run the machine"], ["R", "Reset and try again"], ["N + arrows", "Pick and move parts with keys"], ["F", "Flip a magnet"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Open the workshop");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);
  stage.append(canvas, banner, toast, copilot, flash, start);

  const controls = el("div", "dive-controls pp-controls");
  function ctrl(label, title, box) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    (box || controls).append(b);
    return b;
  }
  const bPrev = ctrl("◀ Room", "Previous room");
  const bRun = ctrl("▶ Run", "Space");
  bRun.classList.add("dive-btn-go", "pp-run");
  const bReset = ctrl("↺ Reset", "R");
  const bNext = ctrl("Room ▶", "Next room");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  const addBar = el("div", "dive-controls pp-addbar");
  addBar.hidden = true;
  const ADDS = [["plank", "+ Wood plank"], ["ice", "+ Ice plank"], ["spring", "+ Spring pad"], ["steel", "+ Steel ball"], ["rubber", "+ Rubber ball"], ["feather", "+ Feather"], ["magnet", "+ Magnet"], ["fan", "+ Fan"]];
  const addBtns = ADDS.map(function (a) {
    const b = ctrl(a[1], "", addBar);
    b.classList.add("pp-add");
    b.addEventListener("click", function () { sandboxAdd(a[0]); refocus(); });
    return b;
  });
  const bAir = ctrl("💨 Air: on", "A", addBar);
  bAir.classList.add("pp-add");
  const bClear = ctrl("🗑 Clear all", "", addBar);
  bClear.classList.add("pp-add");
  left.append(hud, stage, controls, addBar);

  const side = el("aside", "dive-side pp-side");
  side.setAttribute("aria-label", "Workshop goals and lab log");
  side.append(el("h3", "", "Workshop goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Lab log ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Solve a room to unlock its page with a real photo. Tap a page to read it or to jump to that room."));
  const logGrid = el("div", "dive-log-row pp-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start the workshop over");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card pp-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read()[SAVE_KEY] || {};
  const state = {
    started: false, running: false,
    room: clamp(Number(saved.room) || 0, 0, ALL.length - 1),
    solved: new Set(Array.isArray(saved.solved) ? saved.solved : []),
    surprises: new Set(Array.isArray(saved.surprises) ? saved.surprises : []),
    sandboxDone: Boolean(saved.sandboxDone), finished: Boolean(saved.finished),
    sound: Boolean(saved.sound), fails: 0, t: 0, runT: 0, shake: 0, flash: 0
  };
  let phase = "build"; // build | run | done | fail
  let items = [];
  let sel = null;
  let room = null;
  let failTimer = 0;
  let vw = 960, vh = 540, sc = 1, offX = 0, offY = 0, cssScale = 1;
  const particles = [];
  const rings = [];

  function save() {
    const o = {};
    o[SAVE_KEY] = { room: state.room, solved: Array.from(state.solved), surprises: Array.from(state.surprises),
      sandboxDone: state.sandboxDone, finished: state.finished, sound: state.sound };
    Progress.save(o);
  }

  /* ---------- sound (off by default; synth beeps only) ---------- */
  let audio = null;
  function ac() { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); return audio; }
  function tone(freq, dur, type, vol, slide, delay) {
    if (!state.sound) return;
    try {
      const a = ac(), t0 = a.currentTime + (delay || 0);
      const o = a.createOscillator(), g = a.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(vol || 0.1, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* audio not available */ }
  }
  function noise(dur, vol, freq) {
    if (!state.sound) return;
    try {
      const a = ac(), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
      src.buffer = buf; f.type = "lowpass"; f.frequency.value = freq || 1200; g.gain.value = vol || 0.2;
      src.connect(f); f.connect(g); g.connect(a.destination); src.start();
    } catch (e) { /* audio not available */ }
  }
  let lastThud = 0;
  const sfx = {
    click: function () { tone(900, 0.05, "square", 0.04); },
    pick: function () { tone(520, 0.06, "triangle", 0.06, 700); },
    drop: function () { tone(300, 0.08, "triangle", 0.07, 180); },
    thud: function (v) { if (state.t - lastThud < 0.08) return; lastThud = state.t; noise(0.08, Math.min(0.25, v / 2500), 500); },
    bell: function () { tone(1320, 1.2, "sine", 0.12); tone(1980, 0.9, "sine", 0.05); tone(2640, 0.5, "sine", 0.03); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.25, "triangle", 0.1, null, i * 0.11); }); },
    fail: function () { tone(220, 0.35, "sawtooth", 0.05, 140); },
    whoosh: function () { noise(0.4, 0.15, 2500); },
    boing: function () { tone(180, 0.3, "sine", 0.12, 520); },
    clack: function () { tone(1600, 0.04, "square", 0.06); noise(0.05, 0.15, 3000); },
    smash: function () { noise(0.6, 0.3, 5000); tone(2400, 0.2, "square", 0.03, 900); },
    tick: function (good) { tone(good ? 1400 : 700, 0.06, "square", 0.05); },
    creak: function () { tone(90, 0.5, "sawtooth", 0.04, 60); }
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
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3200);
  }
  function smallToast(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2600); }
  let bannerTimer = 0;
  function showBanner(kicker, title, text, color, ms) {
    banner.textContent = "";
    banner.style.setProperty("--zone", color);
    banner.append(el("small", "", kicker), el("strong", "", title), el("p", "", text));
    banner.hidden = false;
    banner.classList.remove("is-in"); void banner.offsetWidth; banner.classList.add("is-in");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { banner.hidden = true; }, ms || 4200);
  }
  function doFlash() { flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on"); }

  /* ---------- particles ---------- */
  function burst(x, y, n, colors, speed, grav) {
    if (reduced) n = Math.ceil(n / 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (speed || 200) * (0.3 + Math.random());
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (speed || 200) * 0.3, life: 0.6 + Math.random() * 0.8,
        max: 1.4, col: colors[i % colors.length], size: 3 + Math.random() * 4, g: grav == null ? 600 : grav, spin: Math.random() * 6 });
    }
    if (particles.length > 400) particles.splice(0, particles.length - 400);
  }
  function confetti() { burst(W / 2, H * 0.35, 90, ["#f5c431", "#ff6f61", "#5ad1ff", "#7ee08a", "#c792ff", "#fff"], 420, 500); }
  function ringAt(x, y, col) { rings.push({ x, y, t: 0, col: col || "#ffd75e" }); }

  /* ---------- drawing helpers ---------- */
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function text(s, x, y, size, col, align, weight) {
    ctx.font = (weight || "800") + " " + (size || 14) + "px 'Nunito Sans', sans-serif";
    ctx.fillStyle = col || "#fff"; ctx.textAlign = align || "left"; ctx.textBaseline = "middle";
    ctx.fillText(s, x, y);
  }
  function label(s, x, y, col, bg, size) {
    ctx.font = "800 " + (size || 13) + "px 'Nunito Sans', sans-serif";
    const w = ctx.measureText(s).width + 14;
    ctx.fillStyle = bg || "rgba(5,10,25,.72)";
    rr(x - w / 2, y - 11, w, 22, 8); ctx.fill();
    text(s, x, y + 1, size || 13, col || "#fff", "center");
  }
  function backdrop(color) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1e2747"); g.addColorStop(1, "#10162b");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const r = ctx.createRadialGradient(140, 60, 10, 140, 60, 520);
    r.addColorStop(0, color + "55"); r.addColorStop(1, color + "00");
    ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.045)"; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 40) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    for (let y = 0; y <= H; y += 40) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    ctx.stroke();
  }
  function floor(y, x1, x2, col) {
    ctx.fillStyle = col || "#2c3552"; ctx.fillRect(x1 == null ? 0 : x1, y, (x2 == null ? W : x2) - (x1 == null ? 0 : x1), H - y);
    ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x1 == null ? 0 : x1, y, (x2 == null ? W : x2) - (x1 == null ? 0 : x1), 3);
  }
  function shelf(x, y, w, h, title) {
    ctx.fillStyle = "rgba(255,255,255,.06)"; rr(x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.22)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; rr(x, y, w, h, 12); ctx.stroke(); ctx.setLineDash([]);
    text(title || "PARTS SHELF", x + 10, y + 12, 11, "rgba(255,255,255,.6)");
  }
  const SURF = {
    wood: { mu: 0.04, e: 0.3, col: "#b9773a", edge: "#7a4a1e", name: "Wood" },
    ice: { mu: 0, e: 0.25, col: "#bfe9ff", edge: "#6fb7e0", name: "Ice" },
    rubber: { mu: 0.6, e: 0.7, col: "#3d4249", edge: "#1d2024", name: "Rubber" },
    spring: { mu: 0.05, e: 1, col: "#e85d4a", edge: "#8e2a1f", name: "Spring", spring: true },
    sand: { mu: 7, e: 0.02, col: "#c9a76a", edge: "#8d7240" },
    metal: { mu: 0.03, e: 0.35, col: "#8a97a8", edge: "#4d5866" },
    stone: { mu: 0.2, e: 0.3, col: "#6b7385", edge: "#3e4454" }
  };
  function plank(x1, y1, x2, y2, surf, th, glow) {
    const s = SURF[surf] || SURF.wood;
    th = th || 7;
    ctx.lineCap = "round";
    if (glow) { ctx.strokeStyle = "rgba(245,196,49,.55)"; ctx.lineWidth = th * 2 + 10; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
    ctx.strokeStyle = s.edge; ctx.lineWidth = th * 2 + 3;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = s.col; ctx.lineWidth = th * 2 - 1;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    if (surf === "wood") {
      ctx.strokeStyle = "rgba(90,50,15,.45)"; ctx.lineWidth = 1.2;
      const nx = -(y2 - y1), ny = x2 - x1, L = Math.hypot(nx, ny) || 1;
      [-0.35, 0.3].forEach(function (k) { const ox = nx / L * th * k, oy = ny / L * th * k; ctx.beginPath(); ctx.moveTo(x1 + ox + (x2 - x1) * 0.08, y1 + oy + (y2 - y1) * 0.08); ctx.lineTo(x2 + ox - (x2 - x1) * 0.1, y2 + oy - (y2 - y1) * 0.1); ctx.stroke(); });
    } else if (surf === "ice") {
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x1 + (x2 - x1) * 0.15, y1 + (y2 - y1) * 0.15 - 2); ctx.lineTo(x1 + (x2 - x1) * 0.5, y1 + (y2 - y1) * 0.5 - 2); ctx.stroke();
    } else if (surf === "spring") {
      ctx.strokeStyle = "#f5c431"; ctx.lineWidth = 2;
      const n = 8; ctx.beginPath();
      for (let i = 0; i <= n; i++) { const k = i / n; const px = x1 + (x2 - x1) * k, py = y1 + (y2 - y1) * k + (i % 2 ? 5 : -5) + th + 6; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.lineCap = "butt";
  }
  const BALLS = {
    steel: { r: 13, m: 1, e: 0.3, drag: 0.04, magnetic: true, c1: "#ffffff", c2: "#8c99a8", c3: "#3d4652", name: "Steel ball" },
    rubber: { r: 14, m: 0.4, e: 0.8, drag: 0.08, c1: "#ffb199", c2: "#e8452f", c3: "#7d1d10", name: "Rubber ball" },
    wood: { r: 13, m: 0.35, e: 0.35, drag: 0.08, c1: "#f3d29a", c2: "#c18a45", c3: "#6e4518", name: "Wooden ball" },
    feather: { r: 12, m: 0.02, e: 0.05, drag: 6, name: "Feather" },
    red: { r: 18, m: 1, e: 0.3, c1: "#ffb3b3", c2: "#d0302f", c3: "#6b1010", name: "Red ball" },
    ping: { r: 12, m: 0.1, c1: "#ffffff", c2: "#f4efe2", c3: "#b9b19a", name: "Ping-pong ball" },
    rubber2: { r: 16, m: 0.5, c1: "#ffb199", c2: "#e8452f", c3: "#7d1d10", name: "Rubber ball" },
    steel2: { r: 18, m: 1, c1: "#ffffff", c2: "#8c99a8", c3: "#3d4652", name: "Steel ball" },
    bowling: { r: 25, m: 3, c1: "#9aa8ff", c2: "#3646b8", c3: "#111a55", name: "Bowling ball" },
    brass: { r: 22, m: 2, c1: "#fff1b0", c2: "#d6a420", c3: "#6e4f05", name: "Heavy brass bob" },
    lightwood: { r: 14, m: 0.2, c1: "#f3d29a", c2: "#c18a45", c3: "#6e4518", name: "Light wooden bob" }
  };
  function ballArt(kind, x, y, r, spin, glow) {
    const k = BALLS[kind] || BALLS.steel;
    r = r || k.r;
    if (glow) { ctx.fillStyle = "rgba(245,196,49,.45)"; ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2); ctx.fill(); }
    if (kind === "feather") {
      ctx.save(); ctx.translate(x, y); ctx.rotate(-0.6 + Math.sin(state.t * 3 + x * 0.02) * 0.25 + (spin || 0) * 0.1);
      ctx.fillStyle = "#f4f1ea"; ctx.strokeStyle = "#a49b88"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-r * 1.5, 0); ctx.quadraticCurveTo(-r * 0.2, -r * 0.95, r * 1.5, -1); ctx.quadraticCurveTo(-r * 0.2, r * 0.9, -r * 1.5, 0); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 1.9, 0.5); ctx.lineTo(r * 1.5, -1); ctx.stroke();
      ctx.strokeStyle = "rgba(160,150,130,.6)";
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * r * 0.3, 0); ctx.lineTo(i * r * 0.3 + r * 0.35, -r * 0.55); ctx.moveTo(i * r * 0.3, 0); ctx.lineTo(i * r * 0.3 + r * 0.35, r * 0.5); ctx.stroke(); }
      ctx.restore();
      return;
    }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, k.c1); g.addColorStop(0.45, k.c2); g.addColorStop(1, k.c3);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    if (spin != null && kind !== "steel" && kind !== "steel2" && kind !== "brass") {
      ctx.strokeStyle = "rgba(0,0,0,.28)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r * 0.62, spin, spin + 1.2); ctx.stroke();
    }
    if (kind === "bowling") {
      ctx.fillStyle = "#0b1033";
      [[-0.25, -0.35], [0.05, -0.42], [-0.08, -0.12]].forEach(function (h) { ctx.beginPath(); ctx.arc(x + h[0] * r + Math.cos(spin || 0) * 2, y + h[1] * r, r * 0.11, 0, Math.PI * 2); ctx.fill(); });
    }
  }
  function bellArt(x, y, ring, size) {
    const s = size || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.rotate(Math.sin(ring * 26) * ring * 0.5);
    const g = ctx.createLinearGradient(-20, 0, 20, 0);
    g.addColorStop(0, "#9c6a06"); g.addColorStop(0.4, "#ffe07a"); g.addColorStop(1, "#a87407");
    ctx.fillStyle = g; ctx.strokeStyle = "#5c3d02"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-20, 14); ctx.quadraticCurveTo(-18, -18, 0, -20); ctx.quadraticCurveTo(18, -18, 20, 14); ctx.lineTo(24, 18); ctx.lineTo(-24, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5c3d02"; ctx.beginPath(); ctx.arc(0, 21, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe07a"; ctx.beginPath(); ctx.arc(0, -22, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (ring > 0) {
      ctx.strokeStyle = "rgba(255,224,122," + ring + ")"; ctx.lineWidth = 3;
      for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y, 30 * s + (1 - ring) * 40 + i * 12, -2.4, -0.7); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 30 * s + (1 - ring) * 40 + i * 12, 0.7 - Math.PI, -Math.PI + 2.4 - Math.PI); ctx.stroke(); }
    }
  }
  function magnetArt(m, glow) {
    ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a || 0);
    if (!reduced) {
      ctx.strokeStyle = "rgba(255,120,160,.16)"; ctx.lineWidth = 1.5;
      for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 30 + i * 22, 10 + i * 17, 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (glow) { ctx.fillStyle = "rgba(245,196,49,.5)"; rr(-36, -19, 72, 38, 10); ctx.fill(); }
    ctx.fillStyle = "#2f5fd0"; rr(-30, -14, 30, 28, 5); ctx.fill();
    ctx.fillStyle = "#d8323f"; rr(0, -14, 30, 28, 5); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 2; rr(-30, -14, 60, 28, 5); ctx.stroke();
    ctx.rotate(-(m.a || 0));
    const c = Math.cos(m.a || 0);
    text("S", -15 * c, -15 * Math.sin(m.a || 0) + 1, 15, "#fff", "center", "900");
    text("N", 15 * c, 15 * Math.sin(m.a || 0) + 1, 15, "#fff", "center", "900");
    ctx.restore();
  }
  function fanArt(f, glow) {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a);
    if (glow) { ctx.fillStyle = "rgba(245,196,49,.5)"; rr(-30, -32, 44, 64, 10); ctx.fill(); }
    ctx.fillStyle = "#4a5470"; rr(-24, -26, 30, 52, 8); ctx.fill();
    ctx.strokeStyle = "#c3cbe0"; ctx.lineWidth = 3;
    const spin = state.t * (phase === "run" ? 30 : 4);
    for (let i = 0; i < 3; i++) { const a = spin + i * 2.09; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-6 + Math.cos(a) * 3, Math.sin(a) * 20); ctx.stroke(); }
    ctx.strokeStyle = "rgba(190,230,255,.35)"; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const u = ((state.t * 160 + i * 55) % 220) + 12, w = (i - 1.5) * 16;
      ctx.beginPath(); ctx.moveTo(u, w); ctx.lineTo(u + 20, w); ctx.stroke();
    }
    ctx.restore();
  }
  function crateArt(x, y, w, h, labelText, col) {
    ctx.fillStyle = col || "#a8702f"; rr(x - w / 2, y - h / 2, w, h, 5); ctx.fill();
    ctx.strokeStyle = "rgba(60,35,10,.8)"; ctx.lineWidth = 3; rr(x - w / 2, y - h / 2, w, h, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - w / 2 + 4, y - h / 2 + 4); ctx.lineTo(x + w / 2 - 4, y + h / 2 - 4); ctx.moveTo(x + w / 2 - 4, y - h / 2 + 4); ctx.lineTo(x - w / 2 + 4, y + h / 2 - 4); ctx.lineWidth = 2; ctx.stroke();
    if (labelText) label(labelText, x, y, "#fff", "rgba(40,20,5,.75)", 12);
  }

  /* ---------- 2D ball physics (gravity, magnets, sandbox) ---------- */
  function World2D() { return { balls: [], segs: [], circles: [], magnets: [], fans: [], air: true, t: 0, magK: 1.8e5 }; }
  function seg(x1, y1, x2, y2, surf, th, extra) { return Object.assign({ x1, y1, x2, y2, surf: surf || "metal", th: th || 6 }, extra || {}); }
  function ballFrom(kind, x, y) {
    const k = BALLS[kind];
    return { kind, x, y, vx: 0, vy: 0, r: k.r, m: k.m, e: k.e, drag: k.drag || 0.05, magnetic: !!k.magnetic, spin: 0, stuck: null, still: 0, gone: false, phase: Math.random() * 6 };
  }
  function collideSeg(b, s) {
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L2 = dx * dx + dy * dy || 1;
    const t = clamp(((b.x - s.x1) * dx + (b.y - s.y1) * dy) / L2, 0, 1);
    const cx = s.x1 + dx * t, cy = s.y1 + dy * t;
    let nx = b.x - cx, ny = b.y - cy;
    const d = Math.hypot(nx, ny), minD = b.r + s.th;
    if (d >= minD || d < 1e-6) return;
    nx /= d; ny /= d;
    b.x = cx + nx * minD; b.y = cy + ny * minD;
    const vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    const sf = SURF[s.surf] || SURF.metal;
    const tx = -ny, ty = nx;
    let vt = b.vx * tx + b.vy * ty;
    let vnNew;
    if (sf.spring) { vnNew = Math.max(-vn * 1.02, 640); if (-vn > 60) { sfx.boing(); burst(b.x, b.y, 6, ["#f5c431", "#fff"], 120); } }
    else { const e = -vn < 50 ? 0 : Math.min(b.e, sf.e) + (b.kind === "rubber" && s.surf === "rubber" ? 0.1 : 0); vnNew = -vn * e; }
    const drop = sf.mu * G * (1 / 240) * Math.max(1, -vn / 120);
    vt = Math.abs(vt) <= drop ? 0 : vt - Math.sign(vt) * drop;
    b.vx = tx * vt + nx * vnNew; b.vy = ty * vt + ny * vnNew;
    if (-vn > 180 && b.kind !== "feather") sfx.thud(-vn);
    if (s.onHit) s.onHit(b, -vn);
  }
  function collideCircle(b, c) {
    const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), minD = b.r + c.r;
    if (d >= minD || d < 1e-6) return;
    const nx = dx / d, ny = dy / d;
    b.x = c.x + nx * minD; b.y = c.y + ny * minD;
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= 1.55 * vn * nx; b.vy -= 1.55 * vn * ny; }
    if (c.onHit) c.onHit(b, -vn);
  }
  function step2D(Wd, dt) {
    Wd.t += dt;
    const balls = Wd.balls;
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.stuck || b.gone || b.waiting) continue;
      b.vy += G * dt;
      if (Wd.air) {
        b.vx -= b.vx * b.drag * dt; b.vy -= b.vy * b.drag * dt;
        if (b.kind === "feather") b.vx += Math.sin(Wd.t * 2.6 + b.phase) * 140 * dt;
      }
      if (b.magnetic) {
        for (let j = 0; j < Wd.magnets.length; j++) {
          const m = Wd.magnets[j], dx = m.x - b.x, dy = m.y - b.y, d = Math.hypot(dx, dy) || 1;
          if (d < 30 + b.r) {
            b.stuck = m; b.vx = b.vy = 0; b.x = m.x - dx / d * (30 + b.r); b.y = m.y - dy / d * (30 + b.r);
            sfx.clack(); burst(b.x, b.y, 8, ["#ff9fb8", "#fff"], 120);
            break;
          }
          if (d > 340) continue;
          const a = Math.min(Wd.magK / d, 2600) * (d > 260 ? (340 - d) / 80 : 1);
          b.vx += dx / d * a * dt; b.vy += dy / d * a * dt;
        }
        if (b.stuck) continue;
      }
      for (let j = 0; j < Wd.fans.length; j++) {
        const f = Wd.fans[j], ux = Math.cos(f.a), uy = Math.sin(f.a), rx = b.x - f.x, ry = b.y - f.y;
        const u = rx * ux + ry * uy, w = -rx * uy + ry * ux;
        if (u > 6 && u < 250 && Math.abs(w) < 42) {
          const acc = Math.min(260 * (1 - u / 300) / b.m, 6000);
          b.vx += ux * acc * dt; b.vy += uy * acc * dt;
          b.fanned = (b.fanned || 0) + dt;
        }
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      for (let j = 0; j < Wd.segs.length; j++) collideSeg(b, Wd.segs[j]);
      for (let j = 0; j < Wd.circles.length; j++) collideCircle(b, Wd.circles[j]);
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * 0.5; }
      if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * 0.5; }
      if (b.y > H + 80) b.gone = true;
      b.spin += b.vx / b.r * dt;
    }
    for (let i = 0; i < balls.length; i++) {
      const a = balls[i];
      if (a.gone || a.waiting) continue;
      for (let j = i + 1; j < balls.length; j++) {
        const b = balls[j];
        if (b.gone || b.waiting) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), minD = a.r + b.r;
        if (d >= minD || d < 1e-6) continue;
        const nx = dx / d, ny = dy / d, over = minD - d;
        const ia = a.stuck ? 0 : 1 / a.m, ib = b.stuck ? 0 : 1 / b.m, it = ia + ib;
        if (!it) continue;
        a.x -= nx * over * ia / it; a.y -= ny * over * ia / it;
        b.x += nx * over * ib / it; b.y += ny * over * ib / it;
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (rv < 0) {
          const e = Math.min(a.e, b.e), jj = -(1 + e) * rv / it;
          a.vx -= jj * ia * nx; a.vy -= jj * ia * ny; b.vx += jj * ib * nx; b.vy += jj * ib * ny;
          if (-rv > 150) sfx.thud(-rv);
        }
      }
    }
    for (let i = 0; i < balls.length; i++) {
      const b = balls[i];
      if (b.stuck || b.gone || b.waiting) { b.still = 9; continue; }
      if (Math.hypot(b.vx, b.vy) < 14) b.still += dt; else b.still = 0;
    }
  }
  function sim2D(Wd, dt) {
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    for (let i = 0; i < n; i++) step2D(Wd, dt / n);
  }
  function plankSeg(it) { const e = ends(it); return seg(e[0], e[1], e[2], e[3], it.surf || "wood", 7); }
  function drawBalls(Wd) {
    Wd.balls.forEach(function (b) { if (!b.gone && !b.waiting) ballArt(b.kind, b.x, b.y, b.r, b.spin); });
  }

  /* ---------- draggable parts ---------- */
  function ends(it) {
    const c = Math.cos(it.a) * it.len / 2, s = Math.sin(it.a) * it.len / 2;
    return [it.x - c, it.y - s, it.x + c, it.y + s];
  }
  function handlePos(it) { const e = ends(it); return { x: e[2] + Math.cos(it.a) * 20, y: e[3] + Math.sin(it.a) * 20 }; }
  function pad() { return Math.max(6, 12 / cssScale); }
  function hitItem(it, p) {
    if (it.hit) return it.hit(p);
    if (it.len) { const e = ends(it); return segDist(p.x, p.y, e[0], e[1], e[2], e[3]) < 10 + pad(); }
    if (it.r) return dist(p.x, p.y, it.x, it.y) < it.r + pad();
    return Math.abs(p.x - it.x) < it.w / 2 + pad() * 0.6 && Math.abs(p.y - it.y) < it.h / 2 + pad() * 0.6;
  }
  function mk(o) { const it = Object.assign({ x: 0, y: 0, a: 0, kind: "" }, o); it.home = { x: it.x, y: it.y, a: it.a }; return it; }
  function goHome(it) { it.ret = { x: it.home.x, y: it.home.y }; it.a = it.home.a; }
  function drawPlankItem(it) {
    const e = ends(it);
    plank(e[0], e[1], e[2], e[3], it.surf || "wood", 7, it === sel);
    if (it === sel && phase !== "run") {
      const h = handlePos(it);
      ctx.strokeStyle = "rgba(245,196,49,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e[2], e[3]); ctx.lineTo(h.x, h.y); ctx.stroke();
      ctx.fillStyle = "#f5c431"; ctx.beginPath(); ctx.arc(h.x, h.y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5c3d02"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(h.x, h.y, 5, -2.5, 1.2); ctx.stroke();
    }
  }

  /* =====================================================================
     ROOM 1: Drop Shaft (gravity and falling)
     ===================================================================== */
  function makeGravity() {
    let Wd = null, air = true, gate = 0, gateShut = false, inCup = {}, trail = [], trailT = 0, motes = [];
    const CUP = { x1: 752, x2: 888, top: 420 };
    for (let i = 0; i < 26; i++) motes.push({ x: Math.random() * W, y: Math.random() * 480, p: Math.random() * 6 });
    function statics() {
      return [
        seg(0, 507, 744, 507, "sand", 6), seg(752, 420, 752, 507, "metal", 6), seg(888, 290, 888, 507, "metal", 6),
        seg(752, 507, 888, 507, "metal", 6), seg(896, 507, 960, 507, "metal", 6),
        seg(70, 20, 70, 96, "metal", 4), seg(172, 20, 172, 96, "metal", 4)
      ];
    }
    const api = {
      runLabel: "▶ Drop!",
      setup: function () {
        air = true;
        items = [
          mk({ kind: "plank", surf: "wood", x: 760, y: 82, len: 240, rot: true }),
          mk({ kind: "plank", surf: "wood", x: 760, y: 126, len: 240, rot: true }),
          mk({ kind: "switch", x: 40, y: 430, w: 50, h: 78, fixed: true, tap: function () { api.key("a"); } })
        ];
        api.reset();
      },
      reset: function () { Wd = null; gate = 0; gateShut = false; inCup = {}; trail = []; trailT = 0; },
      key: function (k) {
        if (k !== "a") return;
        if (phase === "run") { smallToast("Wait for this drop to finish first."); return; }
        air = !air; sfx.whoosh(); doFlash();
        say(air ? "Air is back in the shaft. Watch how the feather floats." : "Whoosh! The pump sucked out the air. The shaft is a vacuum now, like the Moon.", 4200);
      },
      constrain: function (it) { if (it.kind === "plank") { it.x = clamp(it.x, 30, 930); it.y = clamp(it.y, 70, 490); } },
      run: function () {
        Wd = World2D(); Wd.air = air;
        Wd.segs = statics().concat(items.filter((i) => i.kind === "plank").map(plankSeg));
        Wd.balls = [ballFrom("steel", 100, 80), ballFrom("feather", 142, 80)];
        trail = []; trailT = 0; inCup = {};
        sfx.whoosh();
      },
      update: function (dt) {
        motes.forEach(function (m) { m.y += Math.sin(state.t + m.p) * 6 * dt - 4 * dt; m.x += Math.cos(state.t * 0.7 + m.p) * 8 * dt; if (m.y < 0) m.y = 480; });
        if (phase !== "run" || !Wd) return;
        sim2D(Wd, dt);
        const steel = Wd.balls[0];
        trailT += dt;
        if (trailT > 0.06 && trail.length < 40 && !steel.gone) { trailT = 0; trail.push({ x: steel.x, y: steel.y }); }
        if (state.runT > 3.2) { gate = Math.min(1, (state.runT - 3.2) / 0.35); }
        if (gate >= 1 && !gateShut) { gateShut = true; Wd.segs.push(seg(CUP.x1, CUP.top, CUP.x2, CUP.top, "metal", 5)); sfx.clack(); }
        Wd.balls.forEach(function (b) { inCup[b.kind] = b.x > CUP.x1 && b.x < CUP.x2 && b.y > CUP.top + 4 && !b.gone; });
        if (inCup.steel && inCup.feather) {
          if (!air) surprise("vacuum");
          ringAt(820, 400);
          return finish(true);
        }
        if (gateShut || state.runT > 9 || Wd.balls.every((b) => b.gone || b.still > 0.8)) {
          if (!inCup.feather && air && (inCup.steel || state.runT > 3)) return finish(false, "The gate closed while the feather was still drifting down. Air pushes hard on a light, wide feather.");
          if (!inCup.steel && !inCup.feather) return finish(false, "Both of them missed the cup.");
          if (!inCup.steel) return finish(false, "The steel ball missed the cup.");
          return finish(false, "The feather missed the cup.");
        }
      },
      draw: function () {
        backdrop("#3b6fd1");
        // shaft sign + air
        if (air) { ctx.fillStyle = "rgba(220,235,255,.35)"; motes.forEach(function (m) { ctx.beginPath(); ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2); ctx.fill(); }); }
        label(air ? "AIR: ON" : "VACUUM: NO AIR", 121, 12, air ? "#cfe8ff" : "#7ee08a");
        shelf(625, 52, 280, 110);
        // sand floor
        ctx.fillStyle = "#b8955a"; ctx.fillRect(0, 507, 746, 40);
        ctx.fillStyle = "rgba(255,240,200,.25)"; for (let x = 6; x < 740; x += 17) ctx.fillRect(x, 512 + (x * 7) % 14, 3, 2);
        text("SAND (balls stop here)", 300, 526, 11, "rgba(60,40,10,.8)", "center");
        // cup
        ctx.fillStyle = "rgba(140,160,190,.18)"; ctx.fillRect(CUP.x1, CUP.top, CUP.x2 - CUP.x1, 87);
        [[752, 420, 752, 507], [888, 290, 888, 507], [752, 507, 888, 507], [896, 507, 960, 507]].forEach(function (s) { plank(s[0], s[1], s[2], s[3], "metal", 6); });
        label("CUP", 820, 470, "#fff", "rgba(46,125,74,.85)");
        // gate
        const g = gate;
        if (g > 0) {
          ctx.fillStyle = "#c6362c";
          ctx.fillRect(CUP.x1, CUP.top - 6, (CUP.x2 - CUP.x1) / 2 * g, 10);
          ctx.fillRect(CUP.x2 - (CUP.x2 - CUP.x1) / 2 * g, CUP.top - 6, (CUP.x2 - CUP.x1) / 2 * g, 10);
        }
        if (phase === "run" && !gateShut) label("Gate closes in " + fmt1(Math.max(0, 3.2 - state.runT)) + " s", 820, 392, "#ffd75e");
        else if (phase !== "run") label("Gate closes 3.2 s after the drop", 820, 392, "#ffd75e");
        // chute
        plank(70, 20, 70, 96, "metal", 4); plank(172, 20, 172, 96, "metal", 4);
        if (phase !== "run") { plank(74, 98, 168, 98, "metal", 3); }
        else { plank(74, 98, 74 + 18, 98 + 40, "metal", 3); plank(168, 98, 150, 138, "metal", 3); }
        // pump switch
        ctx.fillStyle = "#39415e"; rr(16, 392, 48, 78, 10); ctx.fill();
        ctx.strokeStyle = sel === items[2] ? "#f5c431" : "rgba(255,255,255,.35)"; ctx.lineWidth = 2; rr(16, 392, 48, 78, 10); ctx.stroke();
        ctx.strokeStyle = "#d9dde8"; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(40, 440); ctx.lineTo(40 + (air ? -12 : 12), 410); ctx.stroke(); ctx.lineCap = "butt";
        ctx.fillStyle = air ? "#ff6f61" : "#7ee08a"; ctx.beginPath(); ctx.arc(40 + (air ? -12 : 12), 408, 7, 0, Math.PI * 2); ctx.fill();
        text("AIR", 40, 457, 11, "#fff", "center"); text("PUMP", 40, 480, 10, "rgba(255,255,255,.7)", "center");
        items.forEach(function (it) { if (it.kind === "plank") drawPlankItem(it); });
        // strobe trail
        trail.forEach(function (p, i) { ctx.fillStyle = "rgba(160,210,255," + (0.12 + i / trail.length * 0.25) + ")"; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, Math.PI * 2); ctx.fill(); });
        if (Wd) drawBalls(Wd); else { ballArt("steel", 100, 80); ballArt("feather", 142, 80); }
        if (trail.length > 4 && phase !== "build") text("Strobe dots: the gaps grow as the ball speeds up", 380, 40, 12, "rgba(160,210,255,.85)", "center");
        if (Wd && Wd.balls[0] && !Wd.balls[0].gone) label("Steel ball speed: " + fmt1(Math.hypot(Wd.balls[0].vx, Wd.balls[0].vy) / 100) + " m/s", 380, 64, "#fff");
      },
      world: function () { return Wd; }
    };
    return api;
  }

  /* =====================================================================
     ROOM 2: Slide Test (friction)
     ===================================================================== */
  function makeFriction() {
    const A = { x: 60, y: 189 }, B = { x: 240, y: 400 };
    const RAMP = Math.hypot(B.x - A.x, B.y - A.y), SIN = (B.y - A.y) / RAMP;
    const SLOTS = [330, 510, 690], SLOT_W = 180, PAD = [790, 880], EDGE = 900;
    const MU = { ice: 0.03, wood: 0.3, rubber: 0.7, stone: 0.45 };
    let crate = null, slots = [null, null, null], skid = [];
    function muAt(x) { for (let i = 0; i < 3; i++) if (Math.abs(x - SLOTS[i]) <= SLOT_W / 2) return slots[i] ? MU[slots[i].surf] : 0.45; return MU.stone; }
    function surfAt(x) { for (let i = 0; i < 3; i++) if (Math.abs(x - SLOTS[i]) <= SLOT_W / 2) return slots[i] ? slots[i].surf : "stone"; return "stone"; }
    const api = {
      setup: function () {
        items = []; slots = [null, null, null];
        ["ice", "wood", "rubber"].forEach(function (s, row) {
          for (let c = 0; c < 3; c++) items.push(mk({ kind: "tile", surf: s, x: 545 + c * 160, y: 76 + row * 34, w: 150, h: 20 }));
        });
        api.reset();
      },
      reset: function () { crate = { stage: "wait", u: 0, x: A.x, y: A.y, v: 0, rot: 0, vy: 0 }; skid = []; },
      constrain: function (it) { it.x = clamp(it.x, 40, 920); it.y = clamp(it.y, 40, 440); },
      grab: function (it) { const i = slots.indexOf(it); if (i >= 0) slots[i] = null; it.slot = -1; },
      drop: function (it) {
        let best = -1, bd = 1e9;
        SLOTS.forEach(function (sx, i) { const d = Math.abs(it.x - sx) + Math.abs(it.y - 400) * 1.5; if (d < bd) { bd = d; best = i; } });
        if (bd < 150) {
          if (slots[best] && slots[best] !== it) { slots[best].slot = -1; goHome(slots[best]); }
          slots[best] = it; it.slot = best; it.x = SLOTS[best]; it.y = 409; sfx.drop();
          burst(it.x, 400, 6, [SURF[it.surf].col], 90);
        } else { goHome(it); }
      },
      canRun: function () { return slots.every(Boolean) ? null : "Fill all three floor spots with tiles first."; },
      run: function () { api.reset(); crate.stage = "ramp"; sfx.whoosh(); },
      update: function (dt) {
        skid.forEach(function (s) { s.life -= dt; }); skid = skid.filter((s) => s.life > 0);
        if (phase !== "run") return;
        const c = crate;
        const n = 4, h = dt / n;
        for (let k = 0; k < n; k++) {
          if (c.stage === "ramp") {
            c.v += G * SIN * h; c.u += c.v * h;
            if (c.u >= RAMP) { c.stage = "flat"; c.x = B.x; }
            else { c.x = A.x + (B.x - A.x) * c.u / RAMP; c.y = A.y + (B.y - A.y) * c.u / RAMP; }
          } else if (c.stage === "flat") {
            c.y = 400;
            c.v -= muAt(c.x) * G * h; c.x += Math.max(0, c.v) * h;
            if (c.x > EDGE) { c.stage = "fall"; c.vy = 0; sfx.whoosh(); }
            else if (c.v <= 0) {
              c.v = 0; c.stage = "stop";
              if (c.x >= PAD[0] && c.x <= PAD[1]) { ringAt(c.x, 360); return finish(true); }
              return finish(false, c.x < PAD[0] ? "The crate stopped " + fmt1((PAD[0] - c.x) / 100) + " m short of the pad. Too much grip." : "The crate slid past the pad. Not enough grip.");
            }
          } else if (c.stage === "fall") {
            c.vy += G * h; c.x += c.v * h * 0.6; c.y += c.vy * h; c.rot += 4 * h;
            if (c.y > 520) { burst(c.x, 520, 24, ["#5ad1ff", "#bfe9ff", "#fff"], 260); surprise("splash"); state.shake = reduced ? 0 : 0.4; return finish(false, "Splash! The crate slid right off the edge. It needed more friction to stop."); }
          }
        }
        if (c.stage === "flat" && c.v > 10 && Math.random() < 0.7) {
          const s = surfAt(c.x);
          skid.push({ x: c.x - 22, y: 398, life: 0.5, col: s === "rubber" ? "rgba(200,200,200,.7)" : s === "ice" ? "rgba(255,255,255,.9)" : s === "wood" ? "rgba(230,170,90,.8)" : "rgba(170,170,190,.7)", vy: -20 - Math.random() * 40 });
        }
      },
      draw: function () {
        backdrop("#c0612b");
        shelf(462, 44, 488, 130, "FLOOR TILES");
        // ramp
        ctx.fillStyle = "#39415e"; ctx.beginPath(); ctx.moveTo(A.x - 30, A.y + 4); ctx.lineTo(B.x, B.y + 6); ctx.lineTo(A.x - 30, B.y + 6); ctx.closePath(); ctx.fill();
        plank(A.x - 30, A.y - 2, B.x, B.y, "metal", 6);
        text("ROLLER RAMP", 118, 360, 11, "rgba(255,255,255,.55)", "center");
        // floor
        floor(406, 0, EDGE + 2, "#30395a");
        SLOTS.forEach(function (sx, i) {
          const t = slots[i];
          if (!t) {
            ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(sx - SLOT_W / 2, 400, SLOT_W, 16);
            ctx.strokeStyle = "rgba(245,196,49,.7)"; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeRect(sx - SLOT_W / 2 + 2, 398, SLOT_W - 4, 18); ctx.setLineDash([]);
            text("drop a tile here", sx, 436, 12, "rgba(245,196,49,.85)", "center");
          }
        });
        plank(780, 406, EDGE, 406, "stone", 3);
        // pad
        ctx.fillStyle = "rgba(245,196,49,.9)"; ctx.fillRect(PAD[0], 403, PAD[1] - PAD[0], 7);
        ctx.fillStyle = "#2b2205"; for (let x = PAD[0]; x < PAD[1]; x += 14) ctx.fillRect(x, 403, 7, 7);
        label("PARK HERE", (PAD[0] + PAD[1]) / 2, 436, "#2b2205", "rgba(245,196,49,.95)");
        // water pit
        const wg = ctx.createLinearGradient(0, 430, 0, H); wg.addColorStop(0, "#2a7fc4"); wg.addColorStop(1, "#103a66");
        ctx.fillStyle = wg; ctx.fillRect(EDGE + 2, 440 + Math.sin(state.t * 2) * 3, W - EDGE, H);
        text("WATER", 930, 480, 11, "rgba(255,255,255,.7)", "center");
        // tiles
        items.forEach(function (it) {
          const s = SURF[it.surf], w = it.slot >= 0 && it.slot != null ? SLOT_W : it.w;
          ctx.fillStyle = s.col; rr(it.x - w / 2, it.y - 9, w, 18, 4); ctx.fill();
          ctx.strokeStyle = it === sel ? "#f5c431" : s.edge; ctx.lineWidth = it === sel ? 3 : 2; rr(it.x - w / 2, it.y - 9, w, 18, 4); ctx.stroke();
          if (it.surf === "rubber") { ctx.fillStyle = "rgba(255,255,255,.12)"; for (let x = it.x - w / 2 + 6; x < it.x + w / 2 - 6; x += 10) ctx.fillRect(x, it.y - 6, 4, 12); }
          if (it.surf === "ice") { ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(it.x - w / 2 + 10, it.y - 5, w * 0.4, 2); }
          const grip = it.surf === "ice" ? 1 : it.surf === "wood" ? 3 : 5;
          text(s.name, it.x - w / 2 + 8, it.y + 1, 11, it.surf === "ice" ? "#174a6b" : "#fff");
          for (let g = 0; g < 5; g++) { ctx.fillStyle = g < grip ? (it.surf === "ice" ? "#174a6b" : "#fff") : "rgba(255,255,255,.25)"; ctx.fillRect(it.x + w / 2 - 50 + g * 8, it.y - 4, 5, 8); }
        });
        text("grip →", 900, 50, 10, "rgba(255,255,255,.5)", "right");
        skid.forEach(function (s) { ctx.fillStyle = s.col; ctx.globalAlpha = s.life * 2; ctx.beginPath(); ctx.arc(s.x, s.y + s.vy * (0.5 - s.life), 3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; });
        // crate
        const c = crate;
        ctx.save();
        if (c.stage === "ramp" || c.stage === "wait") { ctx.translate(c.x, c.y); ctx.rotate(Math.atan2(B.y - A.y, B.x - A.x)); ctx.translate(0, -24); }
        else { ctx.translate(c.x, c.y - 22); ctx.rotate(c.rot); }
        crateArt(0, 0, 44, 44);
        ctx.restore();
        if (c.stage === "flat") {
          const mu = muAt(c.x), len = 20 + mu * 80;
          ctx.strokeStyle = "#ff6f61"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(c.x - 24, 395); ctx.lineTo(c.x - 24 - len, 395); ctx.stroke();
          ctx.fillStyle = "#ff6f61"; ctx.beginPath(); ctx.moveTo(c.x - 24 - len - 8, 395); ctx.lineTo(c.x - 24 - len, 389); ctx.lineTo(c.x - 24 - len, 401); ctx.fill();
          label("friction", c.x - 40 - len / 2, 374, "#ffb3aa");
        }
        if (phase === "run" || c.stage === "stop") label("Crate speed: " + fmt1(c.v / 100) + " m/s", 300, 200, "#fff");
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 3: Coaster Hill (potential to kinetic energy)
     ===================================================================== */
  function makeEnergy() {
    const PTS = [[40, 100], [200, 420], [260, 420], [370, 250], [470, 300], [540, 280]];
    const SEGS = [];
    let total = 0;
    for (let i = 0; i < PTS.length - 1; i++) {
      const dx = PTS[i + 1][0] - PTS[i][0], dy = PTS[i + 1][1] - PTS[i][1], L = Math.hypot(dx, dy);
      SEGS.push({ x: PTS[i][0], y: PTS[i][1], dx: dx / L, dy: dy / L, L, s0: total }); total += L;
    }
    const BASKET = [774, 836], RIM = 440, MUR = 0.02;
    let ball = null, clampS = SEGS[0].L * 0.55, flips = 0, lastSign = 1, E0 = 1, maxH = 0;
    function at(s) {
      s = clamp(s, 0, total);
      for (let i = SEGS.length - 1; i >= 0; i--) { const g = SEGS[i]; if (s >= g.s0) { const k = Math.min(s - g.s0, g.L); return { x: g.x + g.dx * k, y: g.y + g.dy * k, g }; } }
      return { x: PTS[0][0], y: PTS[0][1], g: SEGS[0] };
    }
    function startPos() { const p = at(clampS); return p; }
    const clampItem = mk({ kind: "clamp", x: 0, y: 0, r: 20,
      hit: function (p) { const q = startPos(); return dist(p.x, p.y, q.x, q.y - 16) < 26 + pad(); },
      drag: function (p) { const g = SEGS[0]; const k = (p.x - g.x) * g.dx + (p.y - g.y) * g.dy; clampS = clamp(k, g.L * 0.12, g.L * 0.94); api.reset(); },
      nudge: function (dx, dy) { clampS = clamp(clampS + (dy > 0 || dx > 0 ? 3 : -3), SEGS[0].L * 0.12, SEGS[0].L * 0.94); api.reset(); }
    });
    function energies() {
      const y = ball.fly ? ball.y : at(ball.s).y;
      const PE = G * (500 - y), KE = 0.5 * (ball.fly ? (ball.vx * ball.vx + ball.vy * ball.vy) : ball.v * ball.v);
      return { PE: PE / E0, KE: KE / E0, heat: Math.max(0, 1 - PE / E0 - KE / E0) };
    }
    const api = {
      runLabel: "▶ Release",
      setup: function () { items = [clampItem]; clampS = SEGS[0].L * 0.55; api.reset(); },
      reset: function () { const p = startPos(); ball = { s: clampS, v: 0, fly: false, x: p.x, y: p.y, vx: 0, vy: 0, spin: 0, inBasket: false }; flips = 0; lastSign = 1; E0 = G * (500 - p.y); maxH = 0; },
      run: function () { api.reset(); sfx.whoosh(); },
      update: function (dt) {
        if (phase !== "run") return;
        const n = 6, h = dt / n;
        for (let k = 0; k < n; k++) {
          if (!ball.fly) {
            const g = at(ball.s).g;
            ball.v += G * g.dy * h - Math.sign(ball.v || 1) * MUR * G * h;
            ball.s += ball.v * h;
            ball.spin += ball.v / 14 * h;
            const sg = ball.v >= 0 ? 1 : -1;
            if (sg !== lastSign) { flips++; lastSign = sg; }
            if (ball.s <= 0) { ball.s = 0; ball.v = Math.abs(ball.v) * 0.3; }
            if (flips >= 2) return finish(false, "It rolled back! The ball can't climb higher than where it started, and a little energy turns into heat. Start it higher.");
            if (ball.s >= total) {
              const last = SEGS[SEGS.length - 1];
              ball.fly = true; ball.x = PTS[PTS.length - 1][0]; ball.y = PTS[PTS.length - 1][1];
              ball.vx = ball.v * last.dx; ball.vy = ball.v * last.dy; sfx.whoosh();
            }
          } else {
            const py = ball.y;
            ball.vy += G * h; ball.x += ball.vx * h; ball.y += ball.vy * h; ball.spin += ball.vx / 14 * h;
            if (ball.x > 944) { ball.x = 944; ball.vx = -Math.abs(ball.vx) * 0.4; sfx.thud(300); }
            if ((py < RIM && ball.y >= RIM && ball.x > BASKET[0] - 6 && ball.x < BASKET[1] + 6) || (ball.y >= 486 && ball.x > BASKET[0] && ball.x < BASKET[1])) {
              ball.inBasket = true; ringAt(805, 420); burst(805, 440, 20, ["#7ee08a", "#fff", "#f5c431"], 200);
              return finish(true);
            }
            if (ball.y >= 486) {
              ball.y = 486;
              return finish(false, ball.x < BASKET[0] ? "Short! It needs a little more stored energy. Start it a bit higher." : "Too far! It had extra energy. Start it a bit lower.");
            }
          }
        }
        if (!ball.fly) { const p = at(ball.s); ball.x = p.x; ball.y = p.y; }
        maxH = Math.max(maxH, 500 - ball.y);
      },
      draw: function () {
        backdrop("#1f9a8a");
        floor(500);
        // supports
        ctx.strokeStyle = "rgba(160,190,220,.25)"; ctx.lineWidth = 3;
        for (let s = 20; s < total; s += 34) { const p = at(s); ctx.beginPath(); ctx.moveTo(p.x, p.y + 8); ctx.lineTo(p.x, 500); ctx.stroke(); }
        // track
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#0d4f47"; ctx.lineWidth = 12; ctx.beginPath(); PTS.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1] + 8); else ctx.moveTo(p[0], p[1] + 8); }); ctx.stroke();
        ctx.strokeStyle = "#3fd1bd"; ctx.lineWidth = 6; ctx.stroke();
        // start height line + hill marker
        const sp = startPos();
        ctx.setLineDash([8, 6]); ctx.strokeStyle = "rgba(245,196,49,.7)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, sp.y); ctx.lineTo(W, sp.y); ctx.stroke(); ctx.setLineDash([]);
        text("start height", 600, sp.y - 10, 12, "rgba(245,196,49,.9)");
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(300, 250); ctx.lineTo(440, 250); ctx.stroke(); ctx.setLineDash([]);
        text("hill top", 370, 232, 11, "rgba(255,255,255,.7)", "center");
        // basket
        ctx.strokeStyle = "#e3a813"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(BASKET[0] - 6, RIM); ctx.lineTo(BASKET[0] + 4, 496); ctx.lineTo(BASKET[1] - 4, 496); ctx.lineTo(BASKET[1] + 6, RIM); ctx.stroke();
        ctx.strokeStyle = "rgba(227,168,19,.45)"; ctx.lineWidth = 1.5;
        for (let x = BASKET[0]; x <= BASKET[1]; x += 10) { ctx.beginPath(); ctx.moveTo(x, RIM + 2); ctx.lineTo(x + 6, 494); ctx.stroke(); }
        label("BASKET", 805, 418, "#2b2205", "rgba(245,196,49,.95)");
        // clamp
        const g = SEGS[0], nx = g.dy, ny = -g.dx;
        ctx.fillStyle = clampItem === sel ? "#f5c431" : "#e8452f";
        ctx.beginPath(); ctx.moveTo(sp.x + g.dx * 16, sp.y + g.dy * 16); ctx.lineTo(sp.x + g.dx * 16 + nx * 30, sp.y + g.dy * 16 + ny * 30); ctx.lineTo(sp.x + g.dx * 22 + nx * 30, sp.y + g.dy * 22 + ny * 30); ctx.lineTo(sp.x + g.dx * 22, sp.y + g.dy * 22); ctx.fill();
        if (phase !== "run") { ctx.fillStyle = "rgba(245,196,49,.9)"; text("⇅ drag", sp.x - 70, sp.y - 20, 12, "#f5c431"); }
        // ball
        const bx = ball.fly ? ball.x : at(ball.s).x, by = ball.fly ? ball.y : at(ball.s).y;
        ballArt("rubber", bx + (ball.fly ? 0 : -at(ball.s).g.dy * 14), by - (ball.fly ? 0 : at(ball.s).g.dx * 14), 14, ball.spin);
        // energy bars
        const e = energies();
        ctx.fillStyle = "rgba(5,10,25,.72)"; rr(600, 40, 330, 112, 14); ctx.fill();
        text("ENERGY (total stays the same)", 614, 56, 11, "rgba(255,255,255,.75)");
        [["Stored (height)", e.PE, "#5ad1ff"], ["Motion (speed)", e.KE, "#ff9f43"], ["Heat & sound", e.heat, "#ff6f61"]].forEach(function (r, i) {
          const y = 78 + i * 24;
          text(r[0], 614, y, 12, "#fff");
          ctx.fillStyle = "rgba(255,255,255,.15)"; rr(735, y - 7, 180, 14, 6); ctx.fill();
          ctx.fillStyle = r[2]; rr(735, y - 7, Math.max(4, 180 * clamp(r[1], 0, 1)), 14, 6); ctx.fill();
        });
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 4: Crash Lab (momentum)
     ===================================================================== */
  function makeMomentum() {
    const PV = { x: 290, y: 80 }, L = 240, TRACK_Y = 320, RAMP_X = 600, RDX = 300 / 384, RDY = 240 / 384;
    const BELL_H = 140, JAR_H = 205, TOP_H = 240;
    const STRIKERS = { ping: 0.1, rubber2: 0.5, steel2: 1, bowling: 3 };
    let striker = null, theta = -50 * DEG, pull = -50 * DEG, omega = 0, hit = false, tgt = null, smashed = false, rang = false, mom = null, jarBits = [];
    const armItem = mk({ kind: "arm", hit: function (p) { if (!striker) return false; const t = tip(); return dist(p.x, p.y, t.x, t.y) < BALLS[striker.ball].r + 10 + pad(); },
      drag: function (p) { const a = Math.atan2(p.x - PV.x, p.y - PV.y); theta = pull = clamp(a, -90 * DEG, 0); },
      nudge: function (dx) { theta = pull = clamp(theta + (dx < 0 ? -2 : 2) * DEG, -90 * DEG, 0); } });
    function tip() { return { x: PV.x + Math.sin(theta) * L, y: PV.y + Math.cos(theta) * L }; }
    function tgtPos() {
      if (tgt.d <= 0) return { x: tgt.x0 + tgt.d, y: TRACK_Y, h: 0 };
      const flat = RAMP_X - tgt.x0;
      if (tgt.d <= flat) return { x: tgt.x0 + tgt.d, y: TRACK_Y, h: 0 };
      const r = Math.min(tgt.d - flat, TOP_H / RDY);
      return { x: RAMP_X + r * RDX, y: TRACK_Y - r * RDY, h: r * RDY };
    }
    const api = {
      runLabel: "▶ Let go",
      setup: function () {
        items = [armItem];
        Object.keys(STRIKERS).forEach(function (k, i) { items.push(mk({ kind: "ball", ball: k, x: 382 + i * 74, y: 84, r: BALLS[k].r })); });
        striker = null; pull = -50 * DEG; api.reset();
      },
      reset: function () {
        omega = 0; hit = false; smashed = false; rang = false; mom = null; jarBits = [];
        const rs = striker ? BALLS[striker.ball].r : 18;
        tgt = { x0: PV.x + rs + 18, d: 0, v: 0 };
        theta = pull;
      },
      constrain: function (it) { if (it.kind === "ball") { it.x = clamp(it.x, 30, 930); it.y = clamp(it.y, 30, 500); } },
      grab: function (it) { if (it === striker) { striker = null; } },
      drop: function (it) {
        if (it.kind !== "ball") return;
        const t = tip();
        if (dist(it.x, it.y, t.x, t.y) < 70 || dist(it.x, it.y, PV.x, PV.y + L / 2) < 90) {
          if (striker && striker !== it) goHome(striker);
          striker = it; it.hidden = true; sfx.drop(); api.reset();
          say("Loaded the " + BALLS[it.ball].name.toLowerCase() + " (" + STRIKERS[it.ball] + " kg). Now pull the arm back and let go.", 3600);
        } else goHome(it);
      },
      canRun: function () { if (!striker) return "Drag a ball from the shelf onto the swing arm first."; if (theta > -5 * DEG) return "Pull the swing arm back first (drag the ball to the left)."; return null; },
      run: function () { api.reset(); sfx.whoosh(); },
      update: function (dt) {
        items.forEach(function (it) { if (it.kind === "ball") it.hidden = it === striker; });
        if (phase !== "run") return;
        const m1 = STRIKERS[striker.ball], m2 = 1;
        const n = 8, h = dt / n;
        for (let k = 0; k < n; k++) {
          const prev = theta;
          omega += -(G / L) * Math.sin(theta) * h; omega *= (1 - 0.15 * h);
          theta += omega * h;
          if (!hit && prev < 0 && theta >= 0) {
            hit = true; theta = 0;
            const v1 = omega * L, e = 0.95;
            const v1p = (m1 - e * m2) * v1 / (m1 + m2), v2p = (1 + e) * m1 * v1 / (m1 + m2);
            omega = v1p / L; tgt.v = v2p;
            mom = { m1, v1, v1p, v2p };
            sfx.clack(); burst(PV.x + 18, TRACK_Y, 14, ["#fff", "#f5c431"], 180); state.shake = reduced ? 0 : 0.15;
            if (m1 === 1) { surprise("cradle"); say("Whoa! The steel striker stopped dead and the red ball took ALL the motion. Same mass, like a Newton's cradle!", 5200); }
            else if (v1p < -5) { surprise("bounce"); say("The ping-pong ball bounced backward! It was too light to push the heavy red ball very hard.", 5000); }
          }
          if (hit && !smashed) {
            const p = tgtPos();
            const flat = RAMP_X - tgt.x0;
            const onRamp = tgt.d > flat;
            if (onRamp) tgt.v -= G * RDY * h;
            tgt.d += tgt.v * h;
            if (tgt.d < 0) { tgt.d = 0; tgt.v = 0; }
            const q = tgtPos();
            if (!rang && q.h >= BELL_H) { rang = true; sfx.bell(); ringAt(RAMP_X + BELL_H / RDY * RDX + 10, TRACK_Y - BELL_H - 34); }
            if (q.h >= JAR_H) {
              smashed = true; tgt.v = -Math.abs(tgt.v) * 0.2; sfx.smash(); state.shake = reduced ? 0 : 0.5;
              for (let i = 0; i < 26; i++) jarBits.push({ x: q.x + 10, y: q.y - 30, vx: (Math.random() - 0.3) * 300, vy: -Math.random() * 300, r: Math.random() * 6 });
              burst(q.x + 10, q.y - 30, 20, ["#cfefff", "#fff", "#8fd3ff"], 260);
              return finish(false, "Crash! Too much momentum smashed the glass jar. Pull back a little less.");
            }
            if (onRamp && tgt.v <= 0 && p.h > 0) {
              if (rang) return finish(true);
              return finish(false, "Not enough momentum to reach the bell. A heavier or faster striker carries more.");
            }
            if (!onRamp && Math.abs(tgt.v) < 4 && state.runT > 1.5) return finish(false, "The red ball barely moved. That striker didn't carry enough momentum.");
          }
        }
        if (state.runT > 9) finish(false, "Not enough momentum to reach the bell.");
      },
      draw: function () {
        backdrop("#b8323b");
        floor(TRACK_Y + 18);
        shelf(340, 34, 300, 92, "STRIKER BALLS");
        items.forEach(function (it) {
          if (it.kind !== "ball" || it.hidden) return;
          ballArt(it.ball, it.x, it.y, null, 0, it === sel);
          text(STRIKERS[it.ball] + " kg", it.home.x, 118, 11, "rgba(255,255,255,.75)", "center");
        });
        // ramp
        ctx.fillStyle = "#3a2236"; ctx.beginPath(); ctx.moveTo(RAMP_X, TRACK_Y + 18); ctx.lineTo(RAMP_X + 300, TRACK_Y + 18 - 240); ctx.lineTo(RAMP_X + 300, TRACK_Y + 18); ctx.fill();
        plank(RAMP_X - 10, TRACK_Y + 18, RAMP_X + 300, TRACK_Y + 18 - 240, "metal", 4);
        // bell + jar
        const bx = RAMP_X + BELL_H / RDY * RDX + 10, by = TRACK_Y - BELL_H - 34;
        ctx.strokeStyle = "#8a97a8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx, by - 20); ctx.stroke();
        const ring = rings.length ? Math.max(0, 1 - rings[rings.length - 1].t) : 0;
        bellArt(bx, by, rang ? ring : 0);
        const jx = RAMP_X + JAR_H / RDY * RDX + 22, jy = TRACK_Y - JAR_H - 4;
        if (!smashed) {
          ctx.fillStyle = "rgba(180,230,255,.35)"; ctx.strokeStyle = "rgba(220,245,255,.9)"; ctx.lineWidth = 2;
          rr(jx - 14, jy - 46, 28, 44, 8); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#ffd75e"; ctx.beginPath(); ctx.arc(jx, jy - 16, 6, 0, Math.PI * 2); ctx.fill();
          text("GLASS JAR", jx, jy - 58, 10, "rgba(255,255,255,.7)", "center");
        }
        jarBits.forEach(function (b) { ctx.fillStyle = "rgba(210,240,255,.8)"; ctx.fillRect(b.x, b.y, b.r, b.r * 0.6); });
        // swing arm
        ctx.fillStyle = "#4a5470"; rr(PV.x - 40, PV.y - 22, 80, 14, 4); ctx.fill();
        const t = tip();
        ctx.strokeStyle = "#c3cbe0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(PV.x, PV.y); ctx.lineTo(t.x, t.y); ctx.stroke();
        ctx.fillStyle = "#c3cbe0"; ctx.beginPath(); ctx.arc(PV.x, PV.y, 6, 0, Math.PI * 2); ctx.fill();
        if (!hit && phase !== "run" && striker) {
          ctx.strokeStyle = "rgba(245,196,49,.6)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PV.x, PV.y, 60, Math.PI / 2, Math.PI / 2 - theta, false); ctx.stroke();
          label("pull-back " + Math.round(-theta / DEG) + "°", PV.x - 70, PV.y + 30, "#ffd75e");
        }
        if (striker) ballArt(striker.ball, t.x, t.y, null, 0, armItem === sel);
        else { ctx.setLineDash([5, 4]); ctx.strokeStyle = "rgba(245,196,49,.8)"; ctx.beginPath(); ctx.arc(t.x, t.y, 20, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); label("drop a striker here", t.x, t.y + 36, "#ffd75e"); }
        // target ball
        const q = tgtPos();
        ballArt("red", q.x, q.y - (q.h > 0 ? 6 : 0), 18, tgt.d / 18);
        label("RED BALL 1 kg", tgt.x0 + 40, TRACK_Y + 40, "#ffb3b3");
        // momentum readout
        if (mom) {
          const m = function (n) { return fmt1(n / 100); };
          ctx.fillStyle = "rgba(5,10,25,.75)"; rr(250, 380, 470, 82, 12); ctx.fill();
          text("MOMENTUM = mass × speed", 264, 396, 11, "rgba(255,255,255,.7)");
          text("Before: striker " + mom.m1 + " kg × " + m(mom.v1) + " m/s = " + fmt1(mom.m1 * mom.v1 / 100), 264, 418, 13, "#fff");
          text("After: striker " + fmt1(mom.m1 * mom.v1p / 100) + " + red ball " + fmt1(mom.v2p / 100) + " = " + fmt1((mom.m1 * mom.v1p + mom.v2p) / 100), 264, 442, 13, "#7ee08a");
        }
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 5: Seesaw Lift (levers)
     ===================================================================== */
  function makeLever() {
    const XL = 180, XR = 780, HF = 80, APEX_Y = 390, FLOOR_Y = 470, CRATE_X = 220, CRATE_M = 10, BAG_M = 2, PLANK_M = 2, BELL_Y = 282;
    let f = 480, a = 0, w = 0, rang = false, settle = 0;
    const fulcrum = mk({ kind: "fulcrum", x: 480, y: 430, w: 70, h: 80,
      hit: function (p) { return Math.abs(p.x - f) < 36 + pad() && p.y > APEX_Y - 10 && p.y < FLOOR_Y + 10; },
      drag: function (p) { f = clamp(p.x, 250, 720); api.reset(); },
      nudge: function (dx) { f = clamp(f + (dx > 0 ? 4 : -4), 250, 720); api.reset(); } });
    function aMin() { return -Math.asin(HF / (f - XL)); }
    function aMax() { return Math.asin(HF / (XR - f)); }
    function onPlank(px, lift) { const d = px - f; return { x: f + d * Math.cos(a) + Math.sin(a) * (lift || 0), y: APEX_Y + d * Math.sin(a) - Math.cos(a) * (lift || 0) }; }
    function bags() { return items.filter((i) => i.kind === "bag" && i.on); }
    function torque() {
      let t = CRATE_M * (CRATE_X - f) + PLANK_M * ((XL + XR) / 2 - f);
      bags().forEach(function (b) { t += BAG_M * (b.px - f); });
      return t;
    }
    function inertia() {
      let I = CRATE_M * (CRATE_X - f) * (CRATE_X - f) + PLANK_M * (600 * 600 / 12 + Math.pow((XL + XR) / 2 - f, 2));
      bags().forEach(function (b) { I += BAG_M * (b.px - f) * (b.px - f); });
      return I;
    }
    function crateTop() { return onPlank(CRATE_X, 8).y - 70; }
    function placeBags() { bags().forEach(function (b) { if (b === dragIt()) return; const p = onPlank(b.px, 8 + 17); b.x = p.x; b.y = p.y; }); }
    const api = {
      runLabel: "▶ Pull the pin",
      setup: function () {
        f = 480;
        items = [fulcrum];
        for (let i = 0; i < 3; i++) items.push(mk({ kind: "bag", x: 730 + i * 64, y: 84, w: 54, h: 34, on: false }));
        api.reset();
      },
      reset: function () { a = aMin(); w = 0; rang = false; settle = 0; placeBags(); },
      constrain: function (it) { if (it.kind === "bag") { it.x = clamp(it.x, 30, 930); it.y = clamp(it.y, 30, 460); } },
      grab: function (it) { if (it.kind === "bag") it.on = false; },
      drop: function (it) {
        if (it.kind !== "bag") return;
        const p = onPlank(it.x);
        if (it.x > XL + 50 && it.x < XR - 10 && it.y < p.y + 40 && it.y > p.y - 150) {
          it.on = true; it.px = clamp(it.x, XL + 50, XR - 28);
          bags().forEach(function (o) { if (o !== it && Math.abs(o.px - it.px) < 54) it.px = clamp(o.px + (it.px >= o.px ? 56 : -56), XL + 50, XR - 28); });
          sfx.drop(); placeBags();
        } else goHome(it);
      },
      run: function () { api.reset(); sfx.click(); },
      update: function (dt) {
        if (phase !== "run") { placeBags(); return; }
        const n = 6, h = dt / n;
        for (let k = 0; k < n; k++) {
          const alpha = G * Math.cos(a) * torque() / inertia();
          w += alpha * h; a += w * h;
          if (a <= aMin()) { a = aMin(); w = Math.abs(w) * 0.2; if (torque() <= 0) w = 0; }
          if (a >= aMax()) { if (w > 0.6) { sfx.thud(400); burst(XR - 10, FLOOR_Y, 8, ["#c9a76a"], 100); } a = aMax(); w = -Math.abs(w) * 0.25; }
        }
        placeBags();
        if (!rang && crateTop() <= BELL_Y + 14) { rang = true; sfx.bell(); ringAt(CRATE_X, BELL_Y - 20); return finish(true); }
        if (torque() <= 0 && state.runT > 1.2) { sfx.creak(); return finish(false, "The crate is too heavy for this setup. It didn't budge."); }
        if (a >= aMax() - 0.001 && Math.abs(w) < 0.2) settle += dt;
        if (settle > 0.6 || state.runT > 6) return finish(false, "It lifted, but not high enough to reach the bell.");
      },
      draw: function () {
        backdrop("#7a4fb5");
        floor(FLOOR_Y);
        shelf(694, 46, 240, 82, "SANDBAGS (2 kg each)");
        // bell
        ctx.strokeStyle = "#8a97a8"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(CRATE_X, 0); ctx.lineTo(CRATE_X, BELL_Y - 40); ctx.stroke();
        const ring = rings.length ? Math.max(0, 1 - rings[rings.length - 1].t) : 0;
        bellArt(CRATE_X, BELL_Y - 20, rang ? ring : 0);
        // fulcrum
        ctx.fillStyle = fulcrum === sel ? "#f5c431" : "#e3a813";
        ctx.beginPath(); ctx.moveTo(f, APEX_Y + 6); ctx.lineTo(f - 34, FLOOR_Y); ctx.lineTo(f + 34, FLOOR_Y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#7a5a05"; ctx.lineWidth = 2; ctx.stroke();
        if (phase !== "run") text("⇆ drag", f, FLOOR_Y + 18, 12, "#f5c431", "center");
        // plank
        const l = onPlank(XL), r = onPlank(XR);
        plank(l.x, l.y, r.x, r.y, "wood", 7);
        if (phase === "build") { ctx.fillStyle = "#ff6f61"; ctx.beginPath(); ctx.arc(f, APEX_Y + 20, 5, 0, Math.PI * 2); ctx.fill(); text("pin", f + 10, APEX_Y + 22, 10, "#ffb3aa"); }
        // crate (on plank)
        const c = onPlank(CRATE_X, 8 + 35);
        ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(a); crateArt(0, 0, 70, 70, "10 kg"); ctx.restore();
        // bags
        items.forEach(function (it) {
          if (it.kind !== "bag") return;
          ctx.save(); ctx.translate(it.x, it.y); if (it.on) ctx.rotate(a);
          ctx.fillStyle = it === sel ? "#f5d98a" : "#d8c08a"; rr(-27, -17, 54, 34, 12); ctx.fill();
          ctx.strokeStyle = "#7b6534"; ctx.lineWidth = 2; rr(-27, -17, 54, 34, 12); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-6, -17); ctx.lineTo(0, -10); ctx.lineTo(6, -17); ctx.stroke();
          text("2 kg", 0, 3, 12, "#5a4520", "center");
          ctx.restore();
        });
        // arm lengths
        if (phase !== "run") {
          const bl = bags();
          const y = FLOOR_Y + 40;
          ctx.strokeStyle = "#ff9f43"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(CRATE_X, y); ctx.lineTo(f, y); ctx.stroke();
          label("load arm " + fmt1((f - CRATE_X) / 100) + " m", (CRATE_X + f) / 2, y, "#ffcf9a");
          if (bl.length) {
            const avg = bl.reduce((s, b) => s + b.px, 0) / bl.length;
            ctx.strokeStyle = "#5ad1ff"; ctx.beginPath(); ctx.moveTo(f, y + 4); ctx.lineTo(avg, y + 4); ctx.stroke();
            label("push arm " + fmt1((avg - f) / 100) + " m", (f + avg) / 2, y + 22, "#bfe6ff");
          }
        }
      }
    };
    let dragRef = null;
    function dragIt() { return dragRef ? dragRef() : null; }
    api.setDragRef = function (fn) { dragRef = fn; };
    return api;
  }

  /* =====================================================================
     ROOM 6: Crane Rig (pulleys)
     ===================================================================== */
  function makePulley() {
    const CEIL_Y = 70, CRATE_X = 600, FLOOR_Y = 490, CRATE_W = 104, CRATE_H = 70, RISE = 90, BUCKET_X = 260, BUCKET_Y0 = 200, FALL_ROOM = 290;
    const ML = 8, BUCKET_M = 0.5, WEIGHT_M = 2;
    const SLOTS = [{ x: 572, y: CEIL_Y }, { x: 628, y: CEIL_Y }, { x: 572, y: 0, low: true }, { x: 628, y: 0, low: true }];
    let rise = 0, v = 0, bucketHit = false, slotItems = [null, null, null, null], onBalcony = 0;
    function slotPos(i) { const s = SLOTS[i]; return { x: s.x, y: s.low ? FLOOR_Y - CRATE_H - 22 - rise : s.y }; }
    function n() { return slotItems.filter(Boolean).length; }
    function weights() { return items.filter((i) => i.kind === "weight" && i.inB); }
    function mb() { return BUCKET_M + weights().length * WEIGHT_M; }
    const api = {
      runLabel: "▶ Release",
      setup: function () {
        items = []; slotItems = [null, null, null, null];
        for (let i = 0; i < 4; i++) items.push(mk({ kind: "wheel", x: 742 + (i % 2) * 52, y: 84 + Math.floor(i / 2) * 46, r: 17 }));
        for (let i = 0; i < 2; i++) items.push(mk({ kind: "weight", x: 878, y: 80 + i * 44, w: 30, h: 30 }));
        api.reset();
      },
      reset: function () { rise = 0; v = 0; bucketHit = false; onBalcony = 0; api.place(); },
      place: function () {
        slotItems.forEach(function (it, i) { if (it && !it.dragging) { const p = slotPos(i); it.x = p.x; it.y = p.y; } });
        weights().forEach(function (it, i) { if (!it.dragging) { it.x = BUCKET_X - 16 + (i % 2) * 32; it.y = BUCKET_Y0 + n() * rise + 8; } });
      },
      constrain: function (it) { it.x = clamp(it.x, 30, 930); it.y = clamp(it.y, 30, 480); },
      grab: function (it) { it.dragging = true; const i = slotItems.indexOf(it); if (i >= 0) slotItems[i] = null; if (it.kind === "weight") it.inB = false; },
      drop: function (it) {
        it.dragging = false;
        if (it.kind === "wheel") {
          let best = -1, bd = 60;
          SLOTS.forEach(function (s, i) { const p = slotPos(i); const d = dist(it.x, it.y, p.x, p.y); if (d < bd && !slotItems[i]) { bd = d; best = i; } });
          if (best >= 0) { slotItems[best] = it; sfx.clack(); api.place(); say(n() === 1 ? "One pulley wheel: 1 strand of rope holds the crate." : n() + " strands of rope now share the crate's weight.", 3200); }
          else goHome(it);
        } else if (it.kind === "weight") {
          if (Math.abs(it.x - BUCKET_X) < 60 && Math.abs(it.y - (BUCKET_Y0 + 25)) < 70) { it.inB = true; sfx.drop(); api.place(); }
          else goHome(it);
        }
      },
      canRun: function () { return n() ? null : "Put at least one pulley wheel in the rig first."; },
      run: function () { api.reset(); sfx.click(); },
      update: function (dt) {
        if (phase !== "run") { api.place(); return; }
        const N = n(), m = mb();
        const acc = G * 0.35 * (N * m - ML) / (ML + N * N * m);
        if (acc <= 0 && !bucketHit) {
          api.place();
          if (state.runT > 1.2) { sfx.creak(); return finish(false, "The crate didn't budge. With " + N + (N === 1 ? " strand" : " strands") + ", the bucket needs more than " + fmt1(ML / N) + " kg of pull."); }
          return;
        }
        if (onBalcony > 0) { onBalcony += dt; if (onBalcony > 0.6) return finish(true); api.place(); return; }
        if (!bucketHit) {
          v += acc * dt; rise += v * dt;
          if (N * rise >= FALL_ROOM) { rise = FALL_ROOM / N; bucketHit = true; v = 0; sfx.thud(600); burst(BUCKET_X, FLOOR_Y, 12, ["#c9a76a", "#fff"], 140); state.shake = reduced ? 0 : 0.2; }
        } else { v += G * 0.4 * dt; rise = Math.max(0, rise - v * dt); }
        if (rise >= RISE && !bucketHit) { rise = RISE; onBalcony = 0.01; sfx.bell(); ringAt(780, FLOOR_Y - RISE - CRATE_H - 20); return api.place(); }
        api.place();
        if (bucketHit && (rise <= 0 || state.runT > 7)) return finish(false, "The bucket hit the floor first! With " + N + " strands you must pull " + N + " times as much rope as the crate rises.");
        if (state.runT > 12) return finish(false, "Too slow. The crate didn't make it.");
      },
      draw: function () {
        backdrop("#2e7d4a");
        floor(FLOOR_Y);
        // ceiling beam
        ctx.fillStyle = "#4a5470"; ctx.fillRect(200, CEIL_Y - 30, 480, 18);
        ctx.fillStyle = "#39415e"; ctx.fillRect(540, CEIL_Y - 14, 120, 14);
        shelf(712, 52, 222, 118, "PULLEYS & WEIGHTS");
        // balcony
        const balY = FLOOR_Y - RISE;
        ctx.fillStyle = "#3a4466"; ctx.fillRect(668, balY, 292, 14);
        ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(668, balY, 292, 3);
        for (let x = 680; x < 960; x += 30) { ctx.fillStyle = "#39415e"; ctx.fillRect(x, balY + 14, 6, FLOOR_Y - balY - 14); }
        label("BALCONY", 840, balY - 16, "#bfffd0", "rgba(46,125,74,.85)");
        // crate
        const N = n();
        const cx = CRATE_X + (onBalcony > 0 ? Math.min(1, onBalcony / 0.6) * 150 : 0);
        const cy = FLOOR_Y - CRATE_H / 2 - rise;
        const blockY = cy - CRATE_H / 2 - 22;
        // rope strands
        ctx.strokeStyle = "#e9d8a6"; ctx.lineWidth = 3;
        const strandsX = N <= 1 ? [CRATE_X] : Array.from({ length: N }, (_, i) => 566 + i * (68 / (N - 1)));
        if (N >= 1) strandsX.forEach(function (x) { ctx.beginPath(); ctx.moveTo(x, CEIL_Y); ctx.lineTo(x + (cx - CRATE_X), blockY); ctx.stroke(); });
        // rope to bucket
        const by = BUCKET_Y0 + N * rise;
        ctx.beginPath(); ctx.moveTo(N ? strandsX[0] : CRATE_X, CEIL_Y - 8); ctx.lineTo(BUCKET_X, CEIL_Y - 8); ctx.lineTo(BUCKET_X, by - 30); ctx.stroke();
        ctx.fillStyle = "#c3cbe0"; ctx.beginPath(); ctx.arc(BUCKET_X, CEIL_Y - 8, 12, 0, Math.PI * 2); ctx.fill();
        // load block
        ctx.fillStyle = "#59627e"; rr(cx - 46, blockY - 6, 92, 18, 6); ctx.fill();
        crateArt(cx, cy, CRATE_W, CRATE_H, "PIANO 8 kg", "#6e4b8a");
        // slots
        SLOTS.forEach(function (s, i) {
          if (slotItems[i]) return;
          const p = slotPos(i);
          ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(245,196,49,.85)"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x + (s.low ? cx - CRATE_X : 0), p.y, 17, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        });
        if (!N) label("drop pulley wheels in the dashed circles", CRATE_X, 150, "#ffd75e");
        // bucket
        ctx.fillStyle = "#8a97a8"; ctx.beginPath(); ctx.moveTo(BUCKET_X - 36, by - 30); ctx.lineTo(BUCKET_X + 36, by - 30); ctx.lineTo(BUCKET_X + 28, by + 30); ctx.lineTo(BUCKET_X - 28, by + 30); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#4d5866"; ctx.lineWidth = 3; ctx.stroke();
        text("BUCKET", BUCKET_X, by + 44, 11, "rgba(255,255,255,.7)", "center");
        // items
        items.forEach(function (it) {
          if (it.kind === "wheel") {
            const sx = slotItems.indexOf(it) >= 2 ? cx - CRATE_X : 0;
            ctx.fillStyle = it === sel ? "#f5d98a" : "#c3cbe0"; ctx.beginPath(); ctx.arc(it.x + sx, it.y, 17, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = "#4d5866"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(it.x + sx, it.y, 11, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = "#4d5866"; ctx.beginPath(); ctx.arc(it.x + sx, it.y, 3, 0, Math.PI * 2); ctx.fill();
          } else if (it.kind === "weight") {
            ctx.fillStyle = it === sel ? "#ffe08a" : "#2b2f3a"; rr(it.x - 15, it.y - 15, 30, 30, 6); ctx.fill();
            ctx.strokeStyle = "#8a97a8"; ctx.lineWidth = 2; rr(it.x - 15, it.y - 15, 30, 30, 6); ctx.stroke();
            text("2 kg", it.x, it.y + 1, 11, it === sel ? "#2b2205" : "#fff", "center");
          }
        });
        // readouts
        ctx.fillStyle = "rgba(5,10,25,.72)"; rr(20, 260, 196, 150, 12); ctx.fill();
        text("CRANE GAUGES", 32, 276, 11, "rgba(255,255,255,.7)");
        text("Strands on crate: " + N, 32, 298, 13, "#fff");
        text("Pull needed: " + (N ? fmt1(ML / N) + " kg" : "—"), 32, 320, 13, "#fff");
        text("Bucket pulls: " + fmt1(mb()) + " kg", 32, 342, 13, N && mb() > ML / N ? "#7ee08a" : "#ffb3aa");
        text("Rope to pull: " + (N ? fmt1(N * 0.9) + " m" : "—"), 32, 364, 13, "#fff");
        text("Room to fall: 2.9 m", 32, 386, 13, N * 0.9 > 2.9 ? "#ffb3aa" : "#7ee08a");
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 7: Clock Tower (the pendulum)
     ===================================================================== */
  function makePendulum() {
    const PV = { x: 420, y: 46 }, PX_PER_M = 200, TARGET = 2.0, TOL = 0.06;
    let Lpx = 300, th = 0, om = 0, swinging = false, lastCross = null, lastT = null, sync = 0, bobKind = "brass", timeT = 0, measured = {}, offBeats = 0;
    const bob = mk({ kind: "bob",
      hit: function (p) { const b = bobPos(); return dist(p.x, p.y, b.x, b.y) < BALLS[bobKind].r + 12 + pad(); },
      grab: function () { swinging = false; om = 0; lastCross = null; sync = 0; if (phase === "run") phase = "build"; },
      drag: function (p) { const dx = p.x - PV.x, dy = Math.max(20, p.y - PV.y); Lpx = clamp(Math.hypot(dx, dy), 70, 440); th = clamp(Math.atan2(dx, dy), -30 * DEG, 30 * DEG); },
      drop: function () { if (Math.abs(th) > 3 * DEG) api.release(); },
      nudge: function (dx, dy) { if (swinging) return; if (dy) Lpx = clamp(Lpx + dy * 0.5, 70, 440); if (dx) th = clamp(th + (dx > 0 ? 2 : -2) * DEG, -30 * DEG, 30 * DEG); } });
    function bobPos() { return { x: PV.x + Math.sin(th) * Lpx, y: PV.y + Math.cos(th) * Lpx }; }
    const api = {
      runLabel: "▶ Let go",
      allowRunDrag: true,
      setup: function () {
        Lpx = 300; th = 0; bobKind = "brass"; measured = {};
        items = [bob, mk({ kind: "spare", x: 820, y: 120, r: 16 })];
        api.reset();
      },
      reset: function () { swinging = false; om = 0; lastCross = null; lastT = null; sync = 0; timeT = 0; offBeats = 0; },
      release: function () {
        if (Math.abs(th) < 3 * DEG) th = 18 * DEG;
        swinging = true; om = 0; lastCross = null; sync = 0; timeT = 0;
        if (phase !== "run") { phase = "run"; state.runT = 0; }
        sfx.whoosh();
      },
      run: function () { api.release(); },
      canRun: function () { return null; },
      constrain: function (it) { if (it.kind === "spare") { it.x = clamp(it.x, 30, 930); it.y = clamp(it.y, 30, 500); } },
      drop: function (it) {
        if (it.kind !== "spare") return;
        const b = bobPos();
        if (dist(it.x, it.y, b.x, b.y) < 60) {
          bobKind = bobKind === "brass" ? "lightwood" : "brass"; sfx.clack(); goHome(it); api.reset(); phase = "build";
          say("Swapped in the " + BALLS[bobKind].name.toLowerCase() + ". Same string length. Let it swing and check the timer.", 4200);
        } else goHome(it);
      },
      update: function (dt) {
        if (!swinging) return;
        timeT += dt;
        const g = 9.81, Lm = Lpx / PX_PER_M, n = 8, h = dt / n;
        for (let k = 0; k < n; k++) {
          const prev = th;
          om += (-(g / Lm) * Math.sin(th) - 0.04 * om) * h;
          th += om * h;
          const tNow = timeT - dt + (k + 1) * h;
          if (prev < 0 && th >= 0) {
            const tc = tNow - h * (th / (th - prev || 1));
            if (lastCross != null) {
              const T = tc - lastCross; lastT = T;
              const key = bobKind;
              measured[key] = { L: Lpx, T };
              if (measured.brass && measured.lightwood && Math.abs(measured.brass.L - measured.lightwood.L) < 6 && Math.abs(measured.brass.T - measured.lightwood.T) < 0.05) {
                if (!state.surprises.has("bob-mass")) say("Look! The heavy brass bob and the light wooden bob keep the SAME beat. Mass doesn't change the swing time.", 5600);
                surprise("bob-mass");
              }
              if (Math.abs(T - TARGET) < TOL) { sync++; sfx.tick(true); burst(PV.x, PV.y + Lpx, 8, ["#7ee08a", "#fff"], 120); offBeats = 0; }
              else {
                sync = 0; sfx.tick(false); offBeats++;
                if (offBeats === 2 && phase === "run") say(T < TARGET ? "Each swing takes " + T.toFixed(2) + " s. That's too fast for the tower. A longer string swings slower." : "Each swing takes " + T.toFixed(2) + " s. That's too slow. A shorter string swings faster.", 4800);
              }
              if (sync >= 3 && phase === "run") { ringAt(820, 462); sfx.bell(); return finish(true); }
            }
            lastCross = tc;
          }
        }
      },
      draw: function () {
        backdrop("#a77a12");
        // tower frame
        ctx.fillStyle = "#3a3346"; ctx.fillRect(PV.x - 160, 20, 320, 22);
        ctx.fillStyle = "#2c2838"; ctx.fillRect(PV.x - 160, 42, 14, 470); ctx.fillRect(PV.x + 146, 42, 14, 470);
        floor(512);
        // beat lamp
        const beat = state.t % 1;
        const on = beat < 0.15;
        ctx.fillStyle = "rgba(5,10,25,.72)"; rr(700, 200, 240, 210, 14); ctx.fill();
        text("TOWER BEAT", 820, 222, 12, "rgba(255,255,255,.75)", "center");
        ctx.fillStyle = on ? "#ffd75e" : "#5b4a12"; ctx.beginPath(); ctx.arc(820, 262, 22, 0, Math.PI * 2); ctx.fill();
        if (on) { ctx.fillStyle = "rgba(255,215,94,.25)"; ctx.beginPath(); ctx.arc(820, 262, 36, 0, Math.PI * 2); ctx.fill(); }
        text("tick every 1 s = one full swing in 2.0 s", 820, 300, 11, "rgba(255,255,255,.7)", "center");
        text("Your swing: " + (lastT ? lastT.toFixed(2) + " s" : "—"), 820, 330, 16, lastT && Math.abs(lastT - TARGET) < TOL ? "#7ee08a" : "#fff", "center");
        for (let i = 0; i < 3; i++) { ctx.fillStyle = i < sync ? "#7ee08a" : "rgba(255,255,255,.2)"; ctx.beginPath(); ctx.arc(790 + i * 30, 362, 9, 0, Math.PI * 2); ctx.fill(); }
        text("in sync", 820, 388, 11, "rgba(255,255,255,.7)", "center");
        bellArt(820, 462, rings.length ? Math.max(0, 1 - rings[rings.length - 1].t) : 0, 1.3);
        // arc guide
        ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(PV.x, PV.y, Lpx, Math.PI / 2 - 30 * DEG, Math.PI / 2 + 30 * DEG); ctx.stroke();
        // string + bob
        const b = bobPos();
        ctx.strokeStyle = "#e9d8a6"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PV.x, PV.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        ctx.fillStyle = "#c3cbe0"; ctx.beginPath(); ctx.arc(PV.x, PV.y, 6, 0, Math.PI * 2); ctx.fill();
        ballArt(bobKind, b.x, b.y, null, null, bob === sel);
        label("String " + fmt1(Lpx / PX_PER_M) + " m · " + BALLS[bobKind].name + " (" + BALLS[bobKind].m + " kg)", PV.x, 520, "#fff");
        if (!swinging) text("drag the bob: up/down = length, sideways = pull, let go = swing", PV.x, 488, 12, "rgba(245,196,49,.9)", "center");
        // spare bob shelf
        shelf(760, 70, 120, 90, "SPARE BOB");
        const spare = items[1];
        const sk = bobKind === "brass" ? "lightwood" : "brass";
        ballArt(sk, spare.x, spare.y, null, null, spare === sel);
        text(BALLS[sk].m + " kg", 820, 150, 11, "rgba(255,255,255,.75)", "center");
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 8: Magnet Sorter (magnets)
     ===================================================================== */
  function makeMagnet() {
    let Wd = null, spawned = 0, counts = null, stuckFail = false;
    const ORDER = ["steel", "wood", "wood", "steel", "steel", "wood"];
    const WOOD_BIN = [440, 640], STEEL_BIN = [652, 880], BIN_TOP = 430;
    function statics() {
      return [
        seg(30, 100, 300, 165, "metal", 5), seg(26, 30, 26, 100, "metal", 4),
        seg(0, 507, 960, 507, "stone", 6),
        seg(440, BIN_TOP, 440, 507, "metal", 5), seg(646, BIN_TOP, 646, 507, "metal", 5),
        seg(880, BIN_TOP, 880, 507, "metal", 5)
      ];
    }
    function mags() { return items.filter((i) => i.kind === "magnet"); }
    function rightPole(m) { return Math.abs(Math.cos(m.a)) > 0.5 ? (Math.cos(m.a) > 0 ? "N" : "S") : null; }
    function leftPole(m) { const r = rightPole(m); return r ? (r === "N" ? "S" : "N") : null; }
    const api = {
      setup: function () {
        items = [mk({ kind: "magnet", x: 770, y: 80, w: 60, h: 28 }), mk({ kind: "magnet", x: 870, y: 80, w: 60, h: 28 })];
        api.reset();
      },
      world: function () { return Wd; },
      reset: function () { Wd = null; spawned = 0; counts = null; stuckFail = false; },
      constrain: function (it) { it.x = clamp(it.x, 40, 920); it.y = clamp(it.y, 40, 410); },
      tap: function (it) { if (it.kind === "magnet") { it.a = it.a ? 0 : Math.PI; sfx.click(); smallToast("Flipped! Now " + rightPole(it) + " faces right."); } },
      drop: function (it) {
        if (it.kind !== "magnet") return;
        const other = mags().find((o) => o !== it && Math.abs(o.y - it.y) < 40 && Math.abs(o.x - it.x) < 110);
        if (!other) { sfx.drop(); return; }
        const itLeft = it.x < other.x;
        const facingIt = itLeft ? rightPole(it) : leftPole(it);
        const facingOther = itLeft ? leftPole(other) : rightPole(other);
        if (facingIt === facingOther) {
          it.ret = { x: clamp(other.x + (itLeft ? -150 : 150), 40, 920), y: it.y };
          sfx.whoosh(); burst((it.x + other.x) / 2, it.y, 10, ["#ff9fb8", "#9fd0ff"], 160);
          surprise("repel"); say("Bzzt! " + facingIt + " faced " + facingOther + ". Like poles push each other apart.", 4200);
        } else {
          it.x = other.x + (itLeft ? -60 : 60); it.y = other.y; sfx.clack();
          surprise("attract"); say("Clack! " + facingIt + " and " + facingOther + " are opposite poles, so they pull together.", 4200);
        }
      },
      run: function () {
        Wd = World2D(); Wd.air = true; Wd.magK = 1.8e5;
        Wd.segs = statics();
        Wd.magnets = mags().filter((m) => !(m.y < 130 && m.x > 715)).map((m) => ({ x: m.x, y: m.y }));
        Wd.balls = ORDER.map(function (k) { const b = ballFrom(k, 54, 76); b.waiting = true; return b; });
        spawned = 0; sfx.whoosh();
      },
      update: function (dt) {
        if (phase !== "run" || !Wd) return;
        while (spawned < ORDER.length && state.runT >= spawned * 0.85) { Wd.balls[spawned].waiting = false; Wd.balls[spawned].vx = 60; spawned++; }
        sim2D(Wd, dt);
        if (Wd.balls.some((b) => b.stuck)) stuckFail = true;
        const allDone = spawned === ORDER.length && Wd.balls.every((b) => b.gone || b.stuck || b.still > 0.5);
        if (allDone || state.runT > 14) {
          let steelOk = 0, woodOk = 0, steelInWood = 0;
          Wd.balls.forEach(function (b) {
            if (b.kind === "steel" && b.stuck) { steelOk++; return; }
            if (b.stuck || b.gone) return;
            const inW = b.x > WOOD_BIN[0] && b.x < WOOD_BIN[1] && b.y > BIN_TOP, inS = b.x > STEEL_BIN[0] && b.x < STEEL_BIN[1] && b.y > BIN_TOP;
            if (b.kind === "steel" && inS) steelOk++;
            if (b.kind === "steel" && inW) steelInWood++;
            if (b.kind === "wood" && inW) woodOk++;
          });
          counts = { steelOk, woodOk };
          if (steelOk === 3 && woodOk === 3) { ringAt(795, 400); ringAt(540, 400); return finish(true); }
          if (steelInWood) return finish(false, steelInWood + (steelInWood === 1 ? " steel ball" : " steel balls") + " fell in the wood bin. Move a magnet closer to where the balls fall so it can grab the steel ones.");
          if (woodOk < 3) return finish(false, "A wooden ball missed the wood bin. Magnets don't pull on wood, but a wooden ball can still bounce off a magnet or a stuck steel ball. Keep the magnet out of the wood's path.");
          return finish(false, "Only " + steelOk + " of 3 steel balls were caught.");
        }
      },
      draw: function () {
        backdrop("#c2335f");
        floor(507);
        shelf(722, 46, 216, 74, "MAGNETS (tap to flip)");
        plank(30, 100, 300, 165, "metal", 5); plank(26, 30, 26, 100, "metal", 4);
        text("BALL CHUTE", 150, 92, 11, "rgba(255,255,255,.6)", "center");
        [[440, 646, "WOOD BIN", "#c18a45"], [646, 880, "STEEL BIN", "#8c99a8"]].forEach(function (b) {
          ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fillRect(b[0], BIN_TOP, b[1] - b[0], 77);
          plank(b[0], BIN_TOP, b[0], 507, "metal", 5); plank(b[1], BIN_TOP, b[1], 507, "metal", 5);
          label(b[2], (b[0] + b[1]) / 2, BIN_TOP - 16, "#fff", b[3]);
        });
        if (!Wd) {
          ORDER.forEach(function (k, i) { ballArt(k, 60 + i * 30 * 0.0 + (i % 3) * 26, 50 + Math.floor(i / 3) * 26, 11); });
          text("3 steel + 3 wooden balls", 140, 20, 11, "rgba(255,255,255,.7)", "center");
        }
        items.forEach(function (it) { magnetArt(it, it === sel); });
        if (Wd) drawBalls(Wd);
        if (counts) label("Steel caught: " + counts.steelOk + "/3 · Wood in wood bin: " + counts.woodOk + "/3", 560, 40, "#fff");
      }
    };
    return api;
  }

  /* =====================================================================
     ROOM 9: Free Build sandbox
     ===================================================================== */
  function makeSandbox() {
    let Wd = null, air = true, rung = new Set(), pre = null;
    const BELLS = [{ x: 860, y: 120 }, { x: 480, y: 250 }, { x: 140, y: 420 }];
    const TRASH = { x: 44, y: 478 };
    const api = {
      world: function () { return Wd; },
      rungCount: function () { return rung.size; },
      setup: function () {
        if (!api.kept) {
          api.kept = [
            mk({ kind: "ball", ball: "steel", x: 90, y: 60, r: 13 }),
            mk({ kind: "plank", surf: "wood", x: 180, y: 150, len: 220, a: 12 * DEG, rot: true })
          ];
        }
        items = api.kept;
        api.reset();
      },
      reset: function () {
        Wd = null; rung = new Set();
        if (pre) { pre.forEach(function (p) { p.it.x = p.x; p.it.y = p.y; }); pre = null; }
      },
      add: function (kind) {
        if (phase === "run") api.reset();
        if (phase !== "build") { phase = "build"; }
        if (items.length >= 26) { smallToast("That's a lot of parts! Remove some first."); return; }
        const n = items.length % 5, x = 420 + n * 30, y = 120 + n * 22;
        let it;
        if (kind === "plank" || kind === "ice") it = mk({ kind: "plank", surf: kind === "ice" ? "ice" : "wood", x, y, len: 200, rot: true });
        else if (kind === "spring") it = mk({ kind: "plank", surf: "spring", x, y, len: 110, rot: true });
        else if (kind === "magnet") it = mk({ kind: "magnet", x, y, w: 60, h: 28 });
        else if (kind === "fan") it = mk({ kind: "fan", x, y, w: 40, h: 56, r: 30, rot: true, len: 0 });
        else it = mk({ kind: "ball", ball: kind, x, y, r: BALLS[kind].r });
        items.push(it); sel = it; sfx.pick();
      },
      clear: function () { api.reset(); phase = "build"; items.length = 0; sel = null; },
      setAir: function () { air = !air; sfx.whoosh(); bAir.textContent = air ? "💨 Air: on" : "🌑 Air: off"; bAir.setAttribute("aria-pressed", String(!air)); },
      key: function (k) { if (k === "a") api.setAir(); },
      constrain: function (it) { it.x = clamp(it.x, 20, 940); it.y = clamp(it.y, 20, 500); },
      tap: function (it) { if (it.kind === "magnet") { it.a = it.a ? 0 : Math.PI; sfx.click(); } },
      drop: function (it) {
        if (dist(it.x, it.y, TRASH.x, TRASH.y) < 46) { items.splice(items.indexOf(it), 1); if (sel === it) sel = null; sfx.thud(500); burst(TRASH.x, TRASH.y, 8, ["#fff"], 100); return; }
        sfx.drop();
      },
      canRun: function () { return items.some((i) => i.kind === "ball") ? null : "Add at least one ball (or feather) first."; },
      run: function () {
        pre = items.map((it) => ({ it, x: it.x, y: it.y }));
        api.won = false;
        Wd = World2D(); Wd.air = air; Wd.magK = 1.8e5;
        Wd.segs = [seg(0, 507, 960, 507, "stone", 6)].concat(items.filter((i) => i.kind === "plank").map(plankSeg));
        Wd.magnets = items.filter((i) => i.kind === "magnet").map((m) => ({ x: m.x, y: m.y }));
        Wd.fans = items.filter((i) => i.kind === "fan").map((f) => ({ x: f.x, y: f.y, a: f.a }));
        Wd.balls = items.filter((i) => i.kind === "ball").map(function (i) { const b = ballFrom(i.ball, i.x, i.y); b.src = i; return b; });
        rung = new Set();
        Wd.circles = BELLS.map(function (b, idx) {
          return { x: b.x, y: b.y, r: 22, onHit: function (ball, sp) { if (sp > 20 && !rung.has(idx)) { rung.add(idx); sfx.bell(); ringAt(b.x, b.y); burst(b.x, b.y, 10, ["#ffd75e", "#fff"], 160); } } };
        });
        sfx.whoosh();
      },
      update: function (dt) {
        if (phase !== "run" || !Wd) return;
        sim2D(Wd, dt);
        Wd.balls.forEach(function (b) { if (b.kind === "feather" && b.fanned > 0.3) surprise("fan-feather"); });
        if (rung.size === 3 && !api.won && Wd.balls.length > 1) {
          api.won = true; confetti(); sfx.win();
          say("All three bells rang with " + Wd.balls.length + " balls! Now the real challenge: ring all three with just ONE ball.", 6000);
        }
        if (rung.size === 3 && !api.won) {
          api.won = true;
          if (!state.sandboxDone) { state.sandboxDone = true; save(); renderGoals(true); }
          confetti(); sfx.win();
          say(SANDBOX.solved, 5200);
        }
        if (Wd.balls.every((b) => b.gone || b.stuck || b.still > 1.2) || state.runT > 25) {
          phase = "done";
          if (rung.size < 3) say("That run rang " + rung.size + " of 3 bells. " + SANDBOX.hints[(state.fails++) % SANDBOX.hints.length], 5600);
        }
      },
      draw: function () {
        backdrop("#d99a0b");
        floor(507);
        // trash
        ctx.fillStyle = "#4a5470"; rr(TRASH.x - 20, TRASH.y - 24, 40, 46, 6); ctx.fill();
        ctx.fillStyle = "#39415e"; ctx.fillRect(TRASH.x - 24, TRASH.y - 30, 48, 8);
        text("🗑", TRASH.x, TRASH.y, 18, "#fff", "center");
        const rt = rings.length ? Math.max(0, 1 - rings[rings.length - 1].t) : 0;
        BELLS.forEach(function (b, i) { bellArt(b.x, b.y, Wd && rung.has(i) ? Math.max(0.15, rt) : 0); if (Wd && rung.has(i)) label("✓", b.x, b.y - 40, "#7ee08a"); });
        items.forEach(function (it) {
          if (Wd && it.kind === "ball") return;
          if (it.kind === "plank") drawPlankItem(it);
          else if (it.kind === "magnet") magnetArt(it, it === sel);
          else if (it.kind === "fan") { fanArt(it, it === sel); if (it === sel && phase !== "run") { const h = { x: it.x + Math.cos(it.a) * 46, y: it.y + Math.sin(it.a) * 46 }; ctx.fillStyle = "#f5c431"; ctx.beginPath(); ctx.arc(h.x, h.y, 9, 0, Math.PI * 2); ctx.fill(); } }
          else if (it.kind === "ball") ballArt(it.ball, it.x, it.y, null, 0, it === sel);
        });
        if (Wd) drawBalls(Wd);
        label((air ? "Air: on" : "Air: off (vacuum)") + " · Bells rung: " + (Wd ? rung.size : 0) + " / 3", 480, 24, "#fff");
      }
    };
    return api;
  }

  const IMPL = {
    gravity: makeGravity(), friction: makeFriction(), energy: makeEnergy(), momentum: makeMomentum(),
    lever: makeLever(), pulley: makePulley(), pendulum: makePendulum(), magnet: makeMagnet(), sandbox: makeSandbox()
  };
  IMPL.lever.setDragRef(function () { return drag ? drag.it : null; });

  /* ---------- goals, surprises, log ---------- */
  const GOALS = [
    { id: "first", text: "Solve your first puzzle room", done: () => state.solved.size >= 1 },
    { id: "four", text: "Solve 4 puzzle rooms", done: () => state.solved.size >= 4 },
    { id: "surprise", text: "Spot 3 physics surprises", done: () => state.surprises.size >= 3 },
    { id: "all", text: "Solve all 8 rooms and fill the lab log", done: () => ROOMS.every((r) => state.solved.has(r.id)) },
    { id: "sandbox", text: "Free Build: ring all 3 bells with one ball", done: () => state.sandboxDone }
  ];
  const goalDone = {};
  function renderGoals(announce) {
    goalList.textContent = "";
    GOALS.forEach(function (g) {
      const ok = g.done();
      const li = el("li", ok ? "is-done" : "");
      let t = g.text;
      if (g.id === "surprise") t += " (" + Math.min(3, state.surprises.size) + "/3)";
      li.append(el("span", "dive-goal-mark", ok ? "✓" : ""), el("span", "", t));
      goalList.append(li);
      if (ok && !goalDone[g.id] && announce) {
        const tt = el("div", "dive-toast-goal");
        tt.append(el("small", "", "🏅 Goal complete"), el("strong", "", g.text));
        setTimeout(function () { showToast(tt, 3200); }, 3600);
      }
      goalDone[g.id] = ok;
    });
    if (GOALS.every((g) => g.done()) && announce && !state.finished) celebrate();
  }
  function surprise(id) {
    if (state.surprises.has(id)) return;
    state.surprises.add(id);
    save();
    const t = el("div", "dive-toast-goal");
    t.append(el("small", "", "✨ Physics surprise!"), el("strong", "", SURPRISES[id] || id));
    setTimeout(function () { showToast(t, 3600); }, 900);
    renderGoals(true);
  }
  function photoFor(r) { return r.photo && PHOTOS[r.photo] ? PHOTOS[r.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    ALL.forEach(function (r, i) {
      const isSand = r.id === "sandbox";
      const got = isSand ? state.sandboxDone : state.solved.has(r.id);
      const b = el("button", "dive-page" + (got ? " is-found" : "") + (i === state.room ? " is-here" : ""));
      b.type = "button";
      b.style.setProperty("--zone", r.color);
      const pic = el("span", "dive-page-pic");
      const ph = photoFor(r);
      if (got && ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy"; pic.append(img); }
      else pic.textContent = isSand ? (got ? "🏆" : "🔧") : String(r.num);
      b.append(pic, el("span", "dive-page-name", got ? (r.logTitle || r.name) : r.name));
      b.setAttribute("aria-label", isSand ? "Free Build sandbox" : got ? r.logTitle + ": open lab log page" : "Room " + r.num + ", " + r.name + ": locked page");
      b.addEventListener("click", function () { if (isSand) { goRoom(i); stage.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); } else openCard(r, i); });
      logGrid.append(b);
    });
    logCount.textContent = state.solved.size + " / " + ROOMS.length;
    counter.textContent = "🔔 " + state.solved.size + " / " + ROOMS.length + " rooms";
  }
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
  function openCard(r, idx) {
    const got = state.solved.has(r.id);
    card.textContent = "";
    card.style.setProperty("--zone", r.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    const go = el("button", "dive-btn pp-card-go", got ? "Play this room again" : "Go to this room");
    go.type = "button";
    go.addEventListener("click", function () { card.close(); goRoom(idx); stage.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); });
    if (!got) {
      card.append(el("p", "dive-kicker", "Room " + r.num + " · " + r.idea + " · locked"), el("h3", "", r.name),
        el("p", "dive-card-clue", "Solve this room to unlock its lab log page and real photo. Goal: " + r.goal), go);
    } else {
      const ph = photoFor(r);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || r.logTitle;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", "Room " + r.num + " · " + r.name), el("h3", "", r.logTitle));
      if (ph) card.append(el("p", "dive-card-sci", "In the photo: " + ph.name));
      const ul = el("ul", "dive-card-facts");
      r.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const src = el("p", "dive-card-source");
      let first = true;
      (r.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · "); first = false;
        const a = el("a", "", s.title); a.href = s.url; a.target = "_blank"; a.rel = "noopener";
        src.append(a, " (" + s.publisher + ")");
      });
      card.append(src, go);
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  function celebrate() {
    state.finished = true;
    save();
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { "physical-science": true }) });
    confetti();
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "MASTER BUILDER"), el("strong", "", "Workshop complete!"),
      el("small", "", "All 8 rooms solved and the Free Build bells rung. The Master Builder stamp is now in your museum collection."));
    setTimeout(function () { showToast(t, 8000); }, 5200);
    setTimeout(function () { say("You did it! Every lab log page is filled. You think like a real engineer now. Outstanding work!", 6500); }, 3000);
  }

  /* ---------- room flow ---------- */
  function cur() { return ALL[state.room]; }
  function goRoom(i, quiet) {
    if (i === ALL.length - 1 && !ROOMS.every((r) => state.solved.has(r.id))) {
      smallToast("Solve all 8 rooms to open the Free Build sandbox. (" + state.solved.size + " / 8 solved)", 3400);
      return;
    }
    i = clamp(i, 0, ALL.length - 1);
    state.room = i;
    const r = cur();
    room = IMPL[r.id];
    sel = null; drag = null; particles.length = 0; rings.length = 0;
    phase = "build"; state.fails = 0; state.runT = 0; failTimer = 0;
    room.setup();
    hudRoom.textContent = r.id === "sandbox" ? "Free Build sandbox" : "Room " + r.num + " of 8 · " + r.idea;
    hudRoom.style.setProperty("--room", r.color);
    hudGoal.textContent = r.goal;
    bRun.textContent = room.runLabel || "▶ Run";
    addBar.hidden = r.id !== "sandbox";
    bNext.classList.remove("pp-pulse");
    stage.style.setProperty("--wing-room", r.color);
    save();
    renderLog();
    if (!quiet) {
      showBanner(r.id === "sandbox" ? "Free Build" : "Room " + r.num + " · " + r.idea, r.name, r.goal, r.color, 4000);
      setTimeout(function () { if (cur() === r) say(r.intro, 6500); }, 900);
    }
    draw();
  }
  function runRoom() {
    if (!state.started) return;
    if (phase === "run") return;
    if (phase === "done" || phase === "fail") resetRoom(true);
    const msg = room.canRun ? room.canRun() : null;
    if (msg) { smallToast(msg, 3000); sfx.fail(); return; }
    sel = null;
    phase = "run"; state.runT = 0;
    room.run();
    loop();
  }
  function resetRoom(silent) {
    phase = "build"; state.runT = 0; failTimer = 0;
    room.reset();
    if (!silent) sfx.click();
    draw();
  }
  function finish(ok, why) {
    if (phase !== "run") return;
    const r = cur();
    if (ok) {
      phase = "done";
      confetti(); sfx.bell(); setTimeout(sfx.win, 250); doFlash();
      state.shake = reduced ? 0 : 0.2;
      const first = !state.solved.has(r.id);
      state.solved.add(r.id);
      save();
      renderLog();
      say(r.solved, 6000);
      showBanner("Room " + r.num + " solved!", r.name + " ✓", first ? "Lab log page unlocked: " + r.logTitle : "Solved again. Nice work!", r.color, 3600);
      if (first) {
        const ph = photoFor(r);
        const t = el("div", "dive-toast-find");
        if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
        const tx = el("div");
        tx.append(el("small", "", "New lab log page!"), el("strong", "", r.logTitle), el("span", "", r.facts[0]));
        t.append(tx);
        setTimeout(function () { showToast(t, 5200); }, 1200);
      }
      bNext.classList.add("pp-pulse");
      renderGoals(true);
    } else {
      phase = "fail";
      state.fails++;
      sfx.fail();
      const hint = r.hints[Math.min(state.fails - 1, r.hints.length - 1)];
      say(why + " " + (state.fails > 1 ? "Tip: " + hint : ""), 7000);
      failTimer = 2.8;
    }
  }

  /* ---------- sandbox buttons ---------- */
  function sandboxAdd(kind) { if (cur().id === "sandbox") { IMPL.sandbox.add(kind); draw(); } }
  bAir.addEventListener("click", function () { IMPL.sandbox.setAir(); refocus(); });
  bClear.addEventListener("click", function () { IMPL.sandbox.clear(); draw(); refocus(); });

  /* ---------- input ---------- */
  let drag = null;
  function toWorld(e) {
    const r = canvas.getBoundingClientRect();
    const px = (e.clientX - r.left) * (canvas.width / r.width), py = (e.clientY - r.top) * (canvas.height / r.height);
    return { x: (px - offX) / sc, y: (py - offY) / sc };
  }
  function canEdit() { return phase === "build" || phase === "fail" || phase === "done" || (room && room.allowRunDrag) || cur().id === "sandbox"; }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    const p = toWorld(e);
    canvas.focus({ preventScroll: true });
    if (!canEdit()) { smallToast("Press Reset (R) to change parts.", 1800); return; }
    if (phase === "fail" || phase === "done" || (phase === "run" && cur().id === "sandbox")) resetRoom(true);
    let it = null, mode = "move";
    if (sel && sel.rot && phase !== "run") {
      const h = sel.kind === "fan" ? { x: sel.x + Math.cos(sel.a) * 46, y: sel.y + Math.sin(sel.a) * 46 } : handlePos(sel);
      if (dist(p.x, p.y, h.x, h.y) < 14 + pad()) { it = sel; mode = "rotate"; }
    }
    if (!it) for (let i = items.length - 1; i >= 0; i--) { if (!items[i].hidden && hitItem(items[i], p)) { it = items[i]; break; } }
    if (!it) { sel = null; draw(); return; }
    sel = it;
    drag = { it, mode, ox: p.x - it.x, oy: p.y - it.y, sx: p.x, sy: p.y, moved: false };
    it.ret = null;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    if (!it.fixed) { if (it.grab) it.grab(p); else if (room.grab) room.grab(it); sfx.pick(); }
    e.preventDefault();
    draw();
  });
  canvas.addEventListener("pointermove", function (e) {
    const p = toWorld(e);
    if (!drag) {
      if (!state.started) return;
      let over = false;
      for (let i = items.length - 1; i >= 0; i--) if (!items[i].hidden && hitItem(items[i], p)) { over = true; break; }
      canvas.style.cursor = over ? "grab" : "default";
      return;
    }
    if (dist(p.x, p.y, drag.sx, drag.sy) > 4) drag.moved = true;
    if (!drag.moved || drag.it.fixed) return;
    const it = drag.it;
    canvas.style.cursor = "grabbing";
    if (drag.mode === "rotate") { it.a = Math.round(Math.atan2(p.y - it.y, p.x - it.x) / (5 * DEG)) * 5 * DEG; }
    else if (it.drag) it.drag(p);
    else { it.x = p.x - drag.ox; it.y = p.y - drag.oy; }
    if (room.constrain) room.constrain(it);
    if (!state.running) draw();
  });
  function endDrag() {
    if (!drag) return;
    const it = drag.it;
    if (!drag.moved) { if (it.tap) it.tap(); else if (room.tap) room.tap(it); else if (it.drop && !it.fixed) it.drop(); else if (room.drop && !it.fixed && it.kind !== "plank") room.drop(it); }
    else if (drag.mode !== "rotate") { if (it.drop) it.drop(); else if (room.drop) room.drop(it); }
    it.dragging = false;
    drag = null;
    canvas.style.cursor = "default";
    draw();
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("wheel", function (e) {
    if (!state.started || !sel || !sel.rot || phase === "run") return;
    const p = toWorld(e);
    if (!hitItem(sel, p)) return;
    e.preventDefault();
    sel.a += (e.deltaY > 0 ? 5 : -5) * DEG;
    draw();
  }, { passive: false });

  function selectNext() {
    const list = items.filter((i) => !i.hidden);
    if (!list.length) return;
    const i = list.indexOf(sel);
    sel = list[(i + 1) % list.length];
    smallToast("Selected: " + partName(sel), 1500);
  }
  function partName(it) {
    if (!it) return "";
    if (it.kind === "plank") return (SURF[it.surf] || {}).name + " plank";
    if (it.kind === "ball") return BALLS[it.ball].name;
    if (it.kind === "tile") return SURF[it.surf].name + " floor tile";
    return ({ switch: "Air pump switch", clamp: "Release clamp", arm: "Swing arm", fulcrum: "Fulcrum", bag: "Sandbag", wheel: "Pulley wheel", weight: "2 kg weight", bob: "Pendulum bob", spare: "Spare bob", magnet: "Magnet", fan: "Fan" })[it.kind] || it.kind;
  }
  stage.addEventListener("keydown", function (e) {
    if (!state.started) return;
    if (e.target !== canvas && e.target !== stage) return;
    const k = e.key;
    if (k === " " || k === "Enter") { e.preventDefault(); if (sel && sel.fixed && sel.tap) sel.tap(); else if (phase === "run" && cur().id === "pendulum") { /* already swinging */ } else runRoom(); return; }
    if (k === "r" || k === "R") { resetRoom(); return; }
    if (k === "n" || k === "N") { selectNext(); draw(); return; }
    if (k === "a" || k === "A") { if (room.key) room.key("a"); return; }
    if ((k === "f" || k === "F") && sel) { if (sel.tap) sel.tap(); else if (room.tap) room.tap(sel); draw(); return; }
    if ((k === "Delete" || k === "Backspace") && sel && cur().id === "sandbox") { items.splice(items.indexOf(sel), 1); sel = null; draw(); return; }
    if (!sel || !canEdit() || sel.fixed) return;
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[k]) {
      e.preventDefault();
      if (phase !== "build" && cur().id !== "pendulum") resetRoom(true);
      const d = arrows[k], step = e.shiftKey ? 20 : 6;
      if (sel.nudge) sel.nudge(d[0] * step, d[1] * step);
      else { if (sel.grab && !sel._kgrab) { sel.grab(); sel._kgrab = true; } else if (room.grab && !sel._kgrab) { room.grab(sel); sel._kgrab = true; } sel.x += d[0] * step; sel.y += d[1] * step; if (room.constrain) room.constrain(sel); }
      clearTimeout(sel._kt);
      const s = sel;
      s._kt = setTimeout(function () { s._kgrab = false; if (!s.nudge) { if (s.drop) s.drop(); else if (room.drop && s.kind !== "plank") room.drop(s); } draw(); }, 600);
      draw();
      return;
    }
    if ((k === "q" || k === "Q" || k === "e" || k === "E") && sel.rot) { sel.a += (k.toLowerCase() === "q" ? -5 : 5) * DEG; draw(); }
  });
  canvas.addEventListener("blur", function () { /* nothing held */ });

  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    state.started = true; start.hidden = true;
    refocus();
    if (state.sound) { try { ac().resume(); } catch (e) { /* ignore */ } }
    goRoom(state.room);
    loop();
  });
  bRun.addEventListener("click", function () { runRoom(); refocus(); });
  bReset.addEventListener("click", function () { if (state.started) resetRoom(); refocus(); });
  bPrev.addEventListener("click", function () { if (state.started) goRoom(state.room === 0 ? ALL.length - 2 : state.room - 1); refocus(); });
  bNext.addEventListener("click", function () { if (state.started) goRoom(state.room >= ALL.length - 2 && !ROOMS.every((r) => state.solved.has(r.id)) ? 0 : (state.room + 1) % ALL.length); refocus(); });
  bSound.addEventListener("click", function () {
    state.sound = !state.sound; save();
    bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(state.sound));
    if (state.sound) { try { ac().resume(); } catch (e) { /* ignore */ } sfx.bell(); }
    refocus();
  });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Start the whole workshop over? Your solved rooms and lab log pages will be cleared.")) return;
    state.solved.clear(); state.surprises.clear(); state.sandboxDone = false; state.finished = false; state.room = 0;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    IMPL.sandbox.kept = null;
    save(); renderLog(); renderGoals(false);
    if (state.started) goRoom(0);
  });

  /* ---------- sizing ---------- */
  function resize() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    sc = Math.min(canvas.width / W, canvas.height / H);
    offX = (canvas.width - W * sc) / 2; offY = (canvas.height - H * sc) / 2;
    cssScale = Math.min(r.width / W, r.height / H);
    draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update + draw ---------- */
  function update(dt) {
    state.t += dt;
    if (phase === "run") state.runT += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt);
    if (failTimer > 0) { failTimer -= dt; if (failTimer <= 0 && phase === "fail") resetRoom(true); }
    items.forEach(function (it) {
      if (it.ret) { it.x += (it.ret.x - it.x) * Math.min(1, dt * 12); it.y += (it.ret.y - it.y) * Math.min(1, dt * 12); if (dist(it.x, it.y, it.ret.x, it.ret.y) < 1) { it.x = it.ret.x; it.y = it.ret.y; it.ret = null; } }
    });
    if (room) room.update(dt);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.spin += dt * 5;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt * 0.8; if (rings[i].t > 1.4) rings.splice(i, 1); }
  }
  function draw() {
    const cw = canvas.width, ch = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#0b1020"; ctx.fillRect(0, 0, cw, ch);
    const sx = state.shake > 0 ? (Math.random() - 0.5) * 14 * state.shake * sc : 0, sy = state.shake > 0 ? (Math.random() - 0.5) * 14 * state.shake * sc : 0;
    ctx.setTransform(sc, 0, 0, sc, offX + sx, offY + sy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    if (room) room.draw(); else backdrop("#695c96");
    rings.forEach(function (r) {
      const a = Math.max(0, 1 - r.t);
      ctx.strokeStyle = "rgba(255,215,94," + a + ")"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(r.x, r.y, 20 + r.t * 90, 0, Math.PI * 2); ctx.stroke();
    });
    particles.forEach(function (p) {
      ctx.globalAlpha = Math.min(1, p.life * 1.5);
      ctx.fillStyle = p.col;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin); ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
    });
    ctx.globalAlpha = 1;
    if (phase === "done" && cur().id !== "sandbox") {
      ctx.save(); ctx.translate(W / 2, H / 2 + 10); ctx.rotate(-0.08);
      ctx.strokeStyle = "rgba(126,224,138,.9)"; ctx.lineWidth = 5; rr(-130, -34, 260, 68, 12); ctx.stroke();
      text("SOLVED!", 0, 2, 44, "rgba(126,224,138,.95)", "center", "900");
      ctx.restore();
      text("Press Room ▶ for the next puzzle", W / 2, H / 2 + 64, 14, "rgba(255,255,255,.85)", "center");
    }
    ctx.restore();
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
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  bAir.setAttribute("aria-pressed", "false");
  room = IMPL[cur().id];
  room.setup();
  renderLog();
  renderGoals(false);
  resize();
  if (state.solved.size) startBtn.textContent = "Back to the workshop (" + state.solved.size + " / 8 rooms solved)";

  window.__physics = {
    state, IMPL, ROOMS: ALL, update, draw, finish, runRoom, resetRoom, goRoom,
    get phase() { return phase; }, set phase(v) { phase = v; },
    get items() { return items; },
    get room() { return cur().id; },
    start: function () { if (!state.started) startBtn.click(); },
    sim: function (sec, step) { const s = step || 1 / 60; for (let t = 0; t < sec; t += s) { update(s); if (phase !== "run") break; } draw(); return phase; },
    drop: function (it) { if (it.grab) it.grab(); else if (room.grab) room.grab(it); if (it.drop) it.drop(); else if (room.drop) room.drop(it); }
  };
})();
