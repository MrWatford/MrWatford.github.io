/* After-Hours Dinosaur Tour — the Dinosaur Hall wing activity.
   The hall is dark after closing. Students walk through it with a flashlight
   they aim, light up the key bones on each skeleton to "wake" it, follow a
   fossil trackway, hide from the night guard, and fill a field guide with
   real photos and facts.
   Data (exhibits, facts, photos): js/museum/revamp/dinosaurs-data.js
   The skeletons here are drawings for the game only; the field guide and the
   gallery use real photographs.
   Test hook: window.__dinos */
(function () {
  "use strict";
  const D = window.DINO_TOUR;
  const host = document.getElementById("night-tour");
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

  /* ---------- world ---------- */
  const WORLD_W = 7150;
  const VH = 540;
  const FLOOR = 470;            // where the wall meets the floor (pedestals stand here)
  const LANE = FLOOR + 46;      // the player's feet
  const M = 40;                 // pixels per meter for the skeleton drawings
  const BEAM_L = 560, BEAM_HA = 0.3;
  const WAKE_DUR = 3.2;
  const GROUPS = {};
  D.groups.forEach(function (g) { GROUPS[g.id] = g; });
  const EX = D.exhibits.map(function (e) { return Object.assign({ prog: {}, wakeT: -1, turn: 0, ring: {} }, e); });
  const BY_ID = {};
  EX.forEach(function (e) { BY_ID[e.id] = e; });

  /* ---------- skeleton rigs (meters; drawings only) ---------- */
  const RIGS = {
    tyrannosaurus: { face: -1, ped: 24, biped: true, hipH: 3.9, len: 2.8, rise: 0.15, rib: 1.5, spine: 0.4,
      neck: [3, 0.55, 0.9, 0.3], headA: 0.12, skull: "theropod", skullL: 1.75, legW: 1.25, tail: [14, 0.42, 0.1, 0.025], arm: 0.75, fingers: 2, tooth: 1.4 },
    allosaurus: { face: -1, ped: 24, biped: true, hipH: 3.0, len: 2.4, rise: 0.1, rib: 1.1, spine: 0.35,
      neck: [3, 0.5, 0.9, 0.3], headA: 0.12, skull: "theropod", skullL: 1.3, legW: 1.2, horns: true, tail: [14, 0.36, 0.08, 0.02], arm: 1.3, fingers: 3, tooth: 1 },
    velociraptor: { face: 1, ped: 112, scale: 2.3, biped: true, hipH: 0.6, len: 0.55, rise: 0.05, rib: 0.24, spine: 0.06,
      neck: [3, 0.15, 1.1, 0.35], headA: 0.1, skull: "raptor", skullL: 0.25, tail: [12, 0.1, -0.05, 0], stiff: true, arm: 0.38, fingers: 3, tooth: 0.5, toeClaw: true },
    spinosaurus: { face: 1, ped: 24, biped: true, hipH: 2.9, len: 3.0, rise: 0.2, rib: 1.2, spine: 1.6, sail: true,
      neck: [4, 0.45, 0.9, 0.2], headA: 0.15, skull: "spino", skullL: 1.7, legW: 1.2, tail: [15, 0.4, 0.05, 0.015], arm: 1.0, fingers: 3, tooth: 0.8 },
    pachycephalosaurus: { face: 1, ped: 40, scale: 1.25, biped: true, hipH: 1.3, len: 1.0, rise: 0.05, rib: 0.55, spine: 0.15,
      neck: [3, 0.2, 0.9, 0.3], headA: 0.25, skull: "pachy", skullL: 0.75, legW: 1.3, tail: [12, 0.17, 0.05, 0.01], arm: 0.45, fingers: 3, tooth: 0 },
    stegosaurus: { face: -1, ped: 24, biped: false, hipH: 2.9, shH: 1.7, len: 2.6, rib: 1.3, spine: 0.3,
      neck: [4, 0.33, -0.2, -0.04], headA: 0.55, skull: "stego", skullL: 0.7, legW: 1.4, tail: [12, 0.4, 0.15, 0.02], plates: true, spikes: true },
    triceratops: { face: 1, ped: 24, biped: false, hipH: 2.3, shH: 1.8, len: 2.8, rib: 1.4, spine: 0.25,
      neck: [2, 0.4, -0.05, -0.05], headA: 0.45, skull: "cerat", skullL: 2.1, legW: 1.5, tail: [10, 0.32, 0.18, 0] },
    brachiosaurus: { face: 1, ped: 24, scale: 0.75, biped: false, hipH: 3.9, shH: 5.6, len: 3.4, rib: 2.2, spine: 0.35,
      neck: [10, 0.68, 1.12, -0.012], headA: -0.2, skull: "sauropod", skullL: 1.15, legW: 1.2, tail: [14, 0.55, 0.3, 0.02] },
    parasaurolophus: { face: -1, ped: 24, biped: false, hipH: 2.6, shH: 1.9, len: 2.6, rib: 1.3, spine: 0.4,
      neck: [5, 0.35, 0.9, 0.15], headA: 0.3, skull: "hadro", skullL: 1.25, legW: 1.25, tail: [13, 0.38, 0.05, 0.01] },
    ankylosaurus: { face: -1, ped: 24, biped: false, hipH: 1.7, shH: 1.55, len: 2.8, rib: 1.25, legW: 2.0, spine: 0.15,
      neck: [2, 0.3, 0.05, -0.05], headA: 0.35, skull: "ankylo", skullL: 0.65, tail: [11, 0.38, 0.12, 0], stiff: true, armor: true, club: true }
  };
  // key-bone spots on each skull, as fractions of skull length (u forward, v up)
  const SKULL_KEYS = {
    theropod: { teeth: [0.72, -0.02], horns: [0.3, 0.36], head: [0.5, 0.12] },
    raptor: { teeth: [0.7, -0.02], head: [0.5, 0.1] },
    spino: { snout: [0.85, 0.0], head: [0.4, 0.12] },
    pachy: { dome: [0.38, 0.55], head: [0.45, 0.2] },
    stego: { head: [0.5, 0.1] },
    cerat: { horns: [0.75, 0.62], frill: [-0.12, 0.62], head: [0.5, 0.15] },
    sauropod: { head: [0.5, 0.15] },
    hadro: { crest: [-0.55, 0.62], beak: [1.0, -0.02], head: [0.5, 0.1] },
    ankylo: { head: [0.5, 0.1] }
  };

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive nm");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage nm-stage");
  const canvas = el("canvas", "dive-canvas nm-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Dark dinosaur hall. Left and right arrows walk, up and down arrows tilt the flashlight, F turns the flashlight on or off. Point with the mouse or a finger to aim.");
  const ctx = canvas.getContext("2d");
  const mask = document.createElement("canvas");
  const mctx = mask.getContext("2d");

  const counter = el("div", "dive-hud-count nm-count");
  const alertBox = el("div", "nm-alert");
  alertBox.hidden = true;
  const toast = el("div", "dive-toast");
  toast.setAttribute("aria-live", "polite");
  const copilot = el("div", "dive-copilot");
  const copilotImg = el("img");
  copilotImg.src = FACE; copilotImg.alt = "";
  const copilotSay = el("p", "", "");
  copilotSay.setAttribute("aria-live", "polite");
  copilot.append(copilotImg, copilotSay);
  copilot.hidden = true;
  const flashEl = el("div", "dive-flash");

  const start = el("div", "dive-start nm-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "After-Hours Dinosaur Tour"),
    el("h3", "", "The Dinosaur Hall after closing time"),
    el("p", "", "The lights are out. Hold your flashlight on each skeleton's key bones (horns, plates, claws, teeth) to wake it up and add its page to your field guide.")
  );
  const keys = el("ul", "dive-keys");
  [["⬅ ➡", "Walk (or hold your finger far to one side)"], ["Mouse / finger", "Aim the flashlight"], ["⬆ ⬇", "Tilt the flashlight"], ["F", "Flashlight on / off"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Start the night tour");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);
  stage.append(canvas, counter, alertBox, toast, copilot, flashEl, start);

  const controls = el("div", "dive-controls");
  function ctrl(label, title) {
    const b = el("button", "dive-btn", label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bLight = ctrl("🔦 Flashlight: on", "F");
  const bEntrance = ctrl("⬅ Back to the entrance");
  const bHall = ctrl("💡 Hall lights: off");
  bHall.hidden = true;
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Night tour goals and field guide");
  side.append(el("h3", "", "Night tour goals"));
  const goalList = el("ul", "dive-goals");
  side.append(goalList);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Field guide ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Wake a skeleton to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start a new night tour");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().dinosaursActivity || {};
  const state = {
    started: false, running: false, time: 0,
    found: new Set(Array.isArray(saved.found) ? saved.found.filter((id) => BY_ID[id]) : []),
    hides: Number(saved.hides) || 0, prints: 0,
    light: true, sound: Boolean(saved.sound), keys: {}, pointer: null, hold: false, pointerT: 0,
    pitch: -0.25, flash: 0, shake: 0, dark: 0.95, hallLights: false, celebrated: false,
    guardNext: 38, saidTurn: false, saidKey: false, saidFull: false
  };
  const player = { x: 140, vx: 0, face: 1, step: 0 };
  const cam = { x: 0 };
  const guard = { phase: "idle", t: 0, x: 0, dir: 1, caught: false, beam: 0.3 };
  let vw = 960, scale = 1;
  // a finished tour keeps its footprints and its awake skeletons
  if (state.found.has("dinosaur-tracks")) state.prints = 8;
  EX.forEach(function (e) {
    if (state.found.has(e.id)) { (e.keys || []).forEach(function (k) { e.prog[k[0]] = 1; }); e.prog.plaque = 1; }
  });

  const PRINTS = [];
  (function () {
    const tr = BY_ID["dinosaur-tracks"];
    for (let i = 0; i < 8; i++) {
      PRINTS.push({ x: tr.x + i * ((tr.x2 - tr.x) / 7), y: FLOOR + (i % 2 ? 26 : 12), big: i >= 4, p: 0 });
    }
  }());
  const particles = [];
  const motes = [];
  for (let i = 0; i < 26; i++) motes.push({ d: Math.random(), o: Math.random() * 2 - 1, s: 0.4 + Math.random() * 0.8, ph: Math.random() * 6 });
  const moth = { x: 0, y: 0, ph: 0 };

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
    click: function () { tone(2200, 0.03, "square", 0.04); },
    key: function () { tone(880, 0.1, "triangle", 0.1); setTimeout(function () { tone(1320, 0.16, "triangle", 0.08); }, 90); },
    found: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.22, "triangle", 0.1); }, 110); },
    step: function () { noise(0.09, 0.3, 260); },
    roar: function () { tone(150, 1.1, "sawtooth", 0.07, 60); noise(0.9, 0.12, 500); },
    honk: function () { tone(220, 0.7, "triangle", 0.1, 180); tone(330, 0.7, "sine", 0.05, 270); },
    rumble: function () { tone(70, 1.2, "sawtooth", 0.05, 45); },
    whoosh: function () { noise(0.4, 0.18, 1800); }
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
  let toastTimer = 0;
  function showToast(node, ms) {
    toast.textContent = "";
    toast.append(node);
    toast.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-on"); }, ms || 3000);
  }
  function small(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2200); }

  /* ---------- goals ---------- */
  const SKELETONS = EX.filter((e) => e.kind === "skeleton");
  const GOALS = [
    { id: "first", text: "Wake your first skeleton", done: () => SKELETONS.some((e) => state.found.has(e.id)) },
    { id: "tracks", text: "Follow the footprint trail to its end", done: () => state.found.has("dinosaur-tracks") },
    { id: "plants", text: "Wake 4 plant eaters", done: () => SKELETONS.filter((e) => e.group === "plant" && state.found.has(e.id)).length >= 4 },
    { id: "notdino", text: "Find the two reptiles that are not dinosaurs", done: () => state.found.has("not-dinosaurs") },
    { id: "guard", text: "Hide from the night guard 2 times", done: () => state.hides >= 2 },
    { id: "all", text: "Wake every skeleton and fill the field guide", done: () => EX.every((e) => state.found.has(e.id)) }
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
    if (announce && !state.celebrated) {
      if (GOALS.every((g) => g.done())) celebrate();
      else if (GOALS[5].done() && !state.saidFull) {
        state.saidFull = true;
        const left = 2 - state.hides;
        setTimeout(function () { say("Field guide full! One more job: stay hidden from the night guard " + left + " more time" + (left > 1 ? "s" : "") + ".", 6000); }, 4600);
        state.guardNext = Math.min(state.guardNext, state.time + 10);
      }
    }
  }

  /* ---------- field guide ---------- */
  function photoFor(e) { return e.photo && PHOTOS[e.photo] ? PHOTOS[e.photo] : null; }
  function renderLog() {
    logGrid.textContent = "";
    D.groups.forEach(function (g) {
      const list = EX.filter((e) => e.group === g.id);
      const head = el("p", "dive-log-zone", g.name);
      head.style.setProperty("--zone", g.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (e) {
        const got = state.found.has(e.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", g.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(e);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? (e.kind === "plaque" ? "📜" : "🦴") : "?";
        b.append(pic, el("span", "dive-page-name", got ? e.name : "???"));
        b.setAttribute("aria-label", got ? e.name + ": open field guide page" : "Undiscovered exhibit: show clue");
        b.addEventListener("click", function () { openCard(e); });
        row.append(b);
      });
      logGrid.append(row);
    });
    logCount.textContent = state.found.size + " / " + EX.length;
    counter.textContent = "🦴 " + state.found.size + " / " + EX.length;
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
  function openCard(e) {
    const got = state.found.has(e.id);
    const g = GROUPS[e.group];
    card.textContent = "";
    card.style.setProperty("--zone", g.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", g.name + " · not found yet"), el("h3", "", "Mystery exhibit"),
        el("p", "dive-card-clue", "Clue: " + e.clue));
    } else {
      const ph = photoFor(e);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || e.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", g.name + " · " + e.tag), el("h3", "", e.name));
      if (e.sci) card.append(el("p", "dive-card-sci", e.sci));
      const ul = el("ul", "dive-card-facts");
      e.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      const ex = e.extra && PHOTOS[e.extra];
      if (ex) {
        const fig = el("figure", "dive-card-photo nm-card-extra");
        const img = el("img"); img.src = PHOTO_DIR + ex.file; img.alt = ex.alt || ex.name;
        fig.append(img, el("figcaption", "", ex.name));
        card.append(fig, credit(ex));
      }
      const src = el("p", "dive-card-source");
      let first = true;
      (e.sources || []).forEach(function (sid) {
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
  card.addEventListener("click", function (ev) { if (ev.target === card) card.close(); });

  function save() {
    Progress.save({ dinosaursActivity: { found: Array.from(state.found), hides: state.hides, sound: state.sound } });
  }

  /* ---------- discovery ---------- */
  function discover(e) {
    if (!e || state.found.has(e.id)) return;
    state.found.add(e.id);
    save();
    sfx.found();
    const t = el("div", "dive-toast-find");
    const ph = photoFor(e);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "New field guide page!"), el("strong", "", e.name), el("span", "", e.facts[0]));
    t.append(txt);
    showToast(t, 4200);
    if (e.say) say(e.say, 4400);
    renderLog();
    renderGoals(true);
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { dinosaurs: true }) });
    state.finale = 0;
    bHall.hidden = false;
    setHall(true);
    sfx.roar();
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "NIGHT EXPLORER"), el("strong", "", "Night tour complete!"),
      el("small", "", "Every skeleton is awake and the field guide is full. The Night Explorer stamp is now in your museum collection."));
    setTimeout(function () { showToast(t, 7500); }, 5200);
    setTimeout(function () { say("Morning already? The hall lights are coming on. Outstanding work, explorer!", 6000); }, 600);
  }

  /* ---------- the flashlight ---------- */
  function hand() { return { x: player.x + player.face * 13, y: LANE - 42 }; }
  function aimAngle() { return player.face > 0 ? state.pitch : Math.PI - state.pitch; }
  function inBeam(x, y) {
    if (!state.light) return false;
    const h = hand(), dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy);
    if (d > BEAM_L) return false;
    if (d < 26) return true;
    let diff = Math.abs(Math.atan2(dy, dx) - aimAngle());
    if (diff > Math.PI) diff = 2 * Math.PI - diff;
    return diff < BEAM_HA;
  }
  function setLight(on) {
    state.light = on;
    bLight.textContent = on ? "🔦 Flashlight: on" : "🔦 Flashlight: off";
    bLight.setAttribute("aria-pressed", String(on));
    sfx.click();
  }
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }
  function setHall(on) {
    state.hallLights = on;
    bHall.textContent = on ? "💡 Hall lights: on" : "💡 Hall lights: off";
    bHall.setAttribute("aria-pressed", String(on));
  }
  function toEntrance() {
    player.x = 140; player.vx = 0; player.face = 1; state.pitch = -0.25;
    cam.x = 0;
    say("Back at the entrance. The hall goes that way. ➡", 2600);
  }

  /* ---------- input ---------- */
  const KEYMAP = { ArrowLeft: "l", ArrowRight: "r", ArrowUp: "u", ArrowDown: "d", a: "l", A: "l", d: "r", D: "r", w: "u", W: "u", s: "d", S: "d" };
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    const k = KEYMAP[e.key];
    if (k) { state.keys[k] = true; state.pointer = null; e.preventDefault(); return; }
    if (e.key === "f" || e.key === "F" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); if (!e.repeat) setLight(!state.light); }
  });
  stage.addEventListener("keyup", function (e) { const k = KEYMAP[e.key]; if (k) state.keys[k] = false; });
  canvas.addEventListener("blur", function () { state.keys = {}; });
  function pointerWorld(e) {
    const r = canvas.getBoundingClientRect();
    return { x: cam.x + (e.clientX - r.left) / r.width * vw, y: (e.clientY - r.top) / r.height * VH };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started) return;
    canvas.focus({ preventScroll: true });
    state.pointer = pointerWorld(e);
    state.hold = true;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) { if (state.started) state.pointer = pointerWorld(e); });
  ["pointerup", "pointercancel"].forEach(function (t) { canvas.addEventListener(t, function () { state.hold = false; }); });
  canvas.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") state.hold = false; });

  function refocus() { canvas.focus({ preventScroll: true }); }
  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    if (state.found.size) say("Welcome back! Your field guide has " + state.found.size + " pages. Let's find the rest.", 4600);
    else say("I'm on the walkie-talkie! Walk with ⬅ ➡ and aim your flashlight at the plaque by the door.", 5600);
    loop();
  });
  bLight.addEventListener("click", function () { setLight(!state.light); refocus(); });
  bEntrance.addEventListener("click", function () { toEntrance(); refocus(); });
  bHall.addEventListener("click", function () { setHall(!state.hallLights); refocus(); });
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.found(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your field guide and start a new night tour?")) return;
    state.found.clear(); state.hides = 0; state.prints = 0; state.celebrated = false; state.saidFull = false; state.finale = undefined;
    PRINTS.forEach(function (p) { p.p = 0; });
    EX.forEach(function (e) { e.prog = {}; e.wakeT = -1; e.ring = {}; });
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    setHall(false); bHall.hidden = true;
    save(); renderLog(); renderGoals(false); toEntrance();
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
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- skeleton geometry ---------- */
  function chain(x, y, a, n, seg, curve, wave, ph) {
    const pts = [{ x, y, a }];
    for (let i = 0; i < n; i++) {
      a += curve + (wave ? wave * Math.sin(ph - i * 0.5) * (i / n) : 0);
      x += Math.cos(a) * seg; y += Math.sin(a) * seg;
      pts.push({ x, y, a });
    }
    return pts;
  }
  function knee(a, b, bend) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = b.x - a.x, dy = b.y - a.y;
    return { x: mx - dy * bend, y: my + dx * bend };
  }
  // pose for the wake-up animation (t from 0 to WAKE_DUR), plus idle breathing
  function pose(e, t) {
    const p = { neck: 0, head: 0, jaw: 0, tail: 0, lift: 0, step: 0, claw: 0, flap: 0, turn: e.turn || 0 };
    const time = state.time + e.x * 0.01;
    p.lift = Math.sin(time * 1.3) * (state.found.has(e.id) ? 1.2 : 0.4);
    if (t < 0) {
      if (state.found.has(e.id)) p.jaw = Math.max(0, Math.sin(time * 0.7)) * 0.06;
      if (state.finale != null && state.finale < 4) t = state.finale * 0.8; else return p;
    }
    const k = Math.sin(Math.min(1, t / WAKE_DUR) * Math.PI);
    const f = reduced ? 0.5 : 1;
    switch (e.id) {
      case "tyrannosaurus": p.neck = 0.3 * k; p.jaw = 0.55 * k; p.head = Math.sin(t * 9) * 0.06 * k * f; p.tail = 0.2 * k; break;
      case "allosaurus": p.neck = -0.25 * k; p.jaw = 0.45 * Math.abs(Math.sin(t * 4)) * k; p.step = 0.6 * k; break;
      case "velociraptor": p.lift = -14 * Math.abs(Math.sin(t * 5)) * k * f; p.claw = k; p.jaw = 0.4 * k; p.tail = 0.15 * Math.sin(t * 5) * k; break;
      case "spinosaurus": p.neck = -0.35 * k; p.jaw = 0.5 * Math.abs(Math.sin(t * 3)) * k; p.head = -0.1 * k; break;
      case "pachycephalosaurus": p.neck = -0.5 * k; p.head = -0.4 * k; p.step = 1 * k; break;
      case "stegosaurus": p.tail = 0.5 * Math.sin(t * 5) * k * f; p.neck = -0.1 * k; break;
      case "triceratops": p.neck = -0.25 * k; p.head = Math.sin(t * 6) * 0.15 * k * f; p.step = 0.4 * k; break;
      case "brachiosaurus": p.neck = 0.22 * k; p.head = Math.sin(t * 2) * 0.2 * k; p.tail = 0.15 * Math.sin(t * 2) * k; break;
      case "parasaurolophus": p.neck = 0.35 * k; p.jaw = 0.2 * k; p.lift = -10 * k; break;
      case "ankylosaurus": p.tail = 0.55 * Math.sin(t * 4) * k * f; break;
      case "not-dinosaurs": p.flap = k; break;
      default: break;
    }
    return p;
  }
  // build the skeleton in local coordinates (origin = top of the pedestal, facing +x)
  function rig(e, p) {
    const R = RIGS[e.id];
    const out = { R };
    const hipH = R.hipH * M, len = R.len * M;
    const hip = { x: -len / 2, y: -hipH + p.lift };
    const shY = R.biped ? -hipH - (R.rise || 0) * M + p.lift : -R.shH * M + p.lift;
    const sh = { x: len / 2, y: shY };
    out.hip = hip; out.sh = sh;
    // backbone
    out.back = [];
    for (let i = 0; i <= 6; i++) {
      const f = i / 6;
      out.back.push({ x: hip.x + (sh.x - hip.x) * f, y: hip.y + (sh.y - hip.y) * f - Math.sin(f * Math.PI) * 0.12 * hipH });
    }
    const nk = R.neck;
    out.neck = chain(sh.x, sh.y, -(nk[2] + p.neck), nk[0], nk[1] * M, nk[3], 0, 0);
    const end = out.neck[out.neck.length - 1];
    out.headA = R.headA - p.neck * 0.6 + p.head;
    out.headP = { x: end.x, y: end.y };
    const tl = R.tail;
    out.tail = chain(hip.x, hip.y, Math.PI - tl[2], tl[0], tl[1] * M, tl[3] + (R.stiff ? 0 : 0.005), p.tail * 0.5, state.time * 4);
    // legs
    const footLen = R.biped ? hipH * 0.3 : hipH * 0.12;
    const legs = [];
    [-1, 1].forEach(function (side) {
      const st = side * p.step * 0.2 * hipH + (side < 0 ? -0.07 * hipH : 0);
      const ankle = R.biped ? { x: hip.x - hipH * 0.12 + st, y: -hipH * 0.2 } : { x: hip.x + st, y: -hipH * 0.12 };
      const toe = { x: ankle.x + footLen, y: 0 };
      legs.push({ side, hip, knee: knee(hip, ankle, R.biped ? -0.15 : -0.1), ankle, toe });
      if (!R.biped) {
        const s2 = { x: sh.x - 4, y: sh.y + R.rib * M * 0.25 };
        const wrist = { x: sh.x + 0.1 * M - st, y: -R.shH * M * 0.12 };
        legs.push({ side, front: true, hip: s2, knee: knee(s2, wrist, 0.14), ankle: wrist, toe: { x: wrist.x + 0.25 * M, y: 0 } });
      }
    });
    out.legs = legs;
    if (R.biped) {
      const a0 = { x: sh.x - 0.1 * M, y: sh.y + R.rib * M * 0.45 };
      const al = R.arm * M;
      const elbow = { x: a0.x + al * 0.2, y: a0.y + al * 0.45 };
      const handP = { x: elbow.x + al * 0.45, y: elbow.y + al * 0.12 - p.claw * al * 0.4 };
      out.arm = [a0, elbow, handP];
    }
    // key spots in local coordinates
    const L = R.skullL * M, A = out.headA, H = out.headP;
    const fx = Math.cos(A), fy = Math.sin(A), nx = Math.sin(A), ny = -Math.cos(A);
    const turnS = Math.cos((p.turn || 0) * Math.PI);
    function sk(u, v) { u *= turnS; return { x: H.x + fx * u * L + nx * v * L, y: H.y + fy * u * L + ny * v * L }; }
    out.sk = sk;
    const keysL = {};
    const SKK = SKULL_KEYS[R.skull] || {};
    Object.keys(SKK).forEach(function (k) { keysL[k] = sk(SKK[k][0], SKK[k][1]); });
    const near = legs.find((l) => l.side === 1 && !l.front);
    const nearFront = legs.find((l) => l.side === 1 && l.front);
    if (R.toeClaw) keysL.claw = { x: near.ankle.x + footLen * 0.45, y: near.ankle.y + 6 - p.claw * 6 };
    if (out.arm) { keysL.hand = out.arm[2]; keysL.arms = out.arm[2]; }
    if (nearFront) keysL.legs = { x: (nearFront.knee.x + nearFront.ankle.x) / 2, y: (nearFront.knee.y + nearFront.ankle.y) / 2 };
    const mid = out.back[3];
    keysL.plates = { x: mid.x, y: mid.y - 1.0 * M };
    keysL.armor = { x: mid.x, y: mid.y - 0.15 * M };
    keysL.sail = { x: mid.x, y: mid.y - R.spine * M * 0.75 };
    const tEnd = out.tail[out.tail.length - 1], tPre = out.tail[out.tail.length - 3];
    keysL.spikes = { x: (tEnd.x + tPre.x) / 2, y: (tEnd.y + tPre.y) / 2 - 12 };
    keysL.club = { x: tEnd.x, y: tEnd.y };
    out.keysL = keysL;
    return out;
  }
  function baseOf(e) {
    const R = RIGS[e.id];
    return { x: e.x, y: FLOOR - (R ? R.ped : 24) + 2, s: (R && R.scale) || 1, f: (R && R.face) || 1 };
  }
  function toWorld(e, pt) { const b = baseOf(e); return { x: b.x + b.f * b.s * pt.x, y: b.y + b.s * pt.y }; }
  // world positions of every key bone (for the beam test)
  function keyPoints(e) {
    const out = {};
    if (e.kind === "skeleton") {
      const r = rig(e, pose(e, e.wakeT));
      e.keys.forEach(function (k) { out[k[0]] = toWorld(e, r.keysL[k[0]]); });
    } else if (e.kind === "plaque") out.plaque = { x: e.x, y: 262 };
    else if (e.kind === "pair") { out.ptero = { x: e.x - 170, y: 118 }; out.plesio = { x: e.x + 150, y: 300 }; }
    return out;
  }

  /* ---------- update ---------- */
  function update(dt) {
    state.time += dt;
    const k = state.keys;
    let dir = (k.r ? 1 : 0) - (k.l ? 1 : 0);
    if (k.u) state.pitch = Math.max(-1.45, state.pitch - 1.6 * dt);
    if (k.d) state.pitch = Math.min(1.15, state.pitch + 1.6 * dt);
    if (state.pointer) {
      const h = { x: player.x, y: LANE - 42 };
      const dx = state.pointer.x - h.x, dy = state.pointer.y - h.y;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        player.face = dx >= 0 ? 1 : -1;
        state.pitch = Math.max(-1.45, Math.min(1.15, Math.atan2(dy, Math.abs(dx))));
      }
      if (state.hold && Math.abs(dx) > 150) dir = dx > 0 ? 1 : -1;
    }
    if (dir && !state.pointer) player.face = dir;
    const target = dir * 230;
    player.vx += (target - player.vx) * Math.min(1, dt * 9);
    if (!dir && Math.abs(player.vx) < 4) player.vx = 0;
    player.x = Math.max(50, Math.min(WORLD_W - 50, player.x + player.vx * dt));
    if (state.pointer) state.pointer.x += player.vx * dt; // the pointer stays put on screen while the camera follows
    const before = player.step;
    player.step += Math.abs(player.vx) * dt * 0.045;
    if (Math.floor(before) !== Math.floor(player.step) && Math.abs(player.vx) > 60 && state.sound && Math.floor(player.step) % 2 === 0) noise(0.04, 0.05, 400);

    const tx = Math.max(0, Math.min(WORLD_W - vw, player.x - vw * (0.5 - player.face * 0.12)));
    cam.x += (tx - cam.x) * (1 - Math.pow(0.02, dt));

    // flashlight on key bones
    EX.forEach(function (e) {
      if (e.wakeT >= 0) {
        const before2 = e.wakeT;
        e.wakeT += dt;
        if (before2 < 1.3 && e.wakeT >= 1.3) discover(e);
        if (e.wakeT >= WAKE_DUR) e.wakeT = -1;
        return;
      }
      if (state.found.has(e.id) || e.kind === "tracks") return;
      if (Math.abs(e.x - player.x) > vw + 300) return;
      const pts = keyPoints(e);
      let all = true;
      Object.keys(pts).forEach(function (kk) {
        const lit = inBeam(pts[kk].x, pts[kk].y);
        e.ring[kk] = lit;
        let v = e.prog[kk] || 0;
        if (v < 1) {
          v = lit ? Math.min(1, v + dt / 1.0) : Math.max(0, v - dt * 0.3);
          e.prog[kk] = v;
          if (v >= 1) keyDone(e, kk, pts[kk]);
        }
        if (e.prog[kk] < 1) all = false;
      });
      if (all) wake(e);
    });
    // footprint trail: light the prints in order
    if (state.prints < 8 && state.light) {
      const pr = PRINTS[state.prints];
      if (inBeam(pr.x, pr.y)) {
        pr.p += dt / 0.45;
        if (pr.p >= 1) {
          pr.p = 1; state.prints++;
          sfx.key(); burst(pr.x, pr.y, "#ffd36b", 10);
          if (state.prints === 1) say("A footprint! Light the next one, and follow the trail.", 3800);
          if (state.prints === 5) say("Whoa, the prints just got huge and round. A long-necked giant made these!", 4200);
          if (state.prints === 8) discover(BY_ID["dinosaur-tracks"]);
        }
      } else pr.p = Math.max(0, pr.p - dt);
    }
    // the Allosaurus skull turns to watch you...
    const allo = BY_ID.allosaurus;
    const behind = (player.x - allo.x) * RIGS.allosaurus.face < 0;
    const near = Math.abs(player.x - allo.x) < 360;
    const want = near && behind && !state.found.has("allosaurus") ? 1 : 0;
    allo.turn += (want - allo.turn) * Math.min(1, dt * (want ? 1.2 : 2));
    if (want && allo.turn > 0.6 && !state.saidTurn && inBeam(allo.x, FLOOR - 160)) {
      state.saidTurn = true;
      say("Did that skull just turn to look at you? Must be the museum's old wiring... probably.", 5200);
    }
    updateGuard(dt);
    // particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const q = particles[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g || 0) * dt;
      if (q.t > q.life) particles.splice(i, 1);
    }
    moth.ph += dt;
    if (state.finale != null) state.finale += dt;
    const targetDark = state.hallLights ? 0 : 0.95;
    state.dark += (targetDark - state.dark) * Math.min(1, dt * (state.hallLights ? 0.7 : 2));
    state.flash = Math.max(0, state.flash - dt * 2.5);
    state.shake = Math.max(0, state.shake - dt);
  }
  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 90;
      particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0, life: 0.7 + Math.random() * 0.4, color, r: 2 + Math.random() * 2.5 });
    }
  }
  function keyDone(e, kk, pt) {
    sfx.key();
    burst(pt.x, pt.y, "#ffe27a", 14);
    const label = (e.keys || []).find((q) => q[0] === kk);
    const left = (e.keys || []).filter((q) => (e.prog[q[0]] || 0) < 1).length;
    if (label && left > 0) small("🦴 " + label[1].charAt(0).toUpperCase() + label[1].slice(1) + " lit! " + left + " more key bone" + (left > 1 ? "s" : "") + " to wake it.", 2600);
    if (!state.saidKey && e.kind === "skeleton") {
      state.saidKey = true;
      say("That's a key bone! Light up the other key bone on this skeleton and see what happens.", 4600);
    }
  }
  function wake(e) {
    if (e.wakeT >= 0 || state.found.has(e.id)) return;
    e.wakeT = 0;
    state.flash = reduced ? 0.2 : 0.5;
    if (!reduced) state.shake = e.id === "tyrannosaurus" || e.id === "brachiosaurus" ? 0.9 : 0.4;
    if (e.kind === "plaque") { e.wakeT = 1.29; return; }
    if (e.id === "parasaurolophus") sfx.honk();
    else if (e.id === "brachiosaurus") sfx.rumble();
    else if (e.id === "stegosaurus" || e.id === "ankylosaurus") sfx.whoosh();
    else if (e.group === "meat") sfx.roar();
    else sfx.whoosh();
    // dust drifts down from the ceiling
    for (let i = 0; i < (reduced ? 6 : 22); i++) particles.push({ x: e.x + (Math.random() - 0.5) * 400, y: 20 + Math.random() * 40, vx: (Math.random() - 0.5) * 12, vy: 20 + Math.random() * 30, g: 20, t: 0, life: 2.5 + Math.random(), color: "#d8cdb5", r: 1.4 + Math.random() * 1.5 });
  }

  /* ---------- the night guard ---------- */
  function updateGuard(dt) {
    if (state.hallLights) { if (guard.phase !== "idle") { guard.phase = "idle"; alertBox.hidden = true; } return; }
    if (card.open) return;
    guard.t += dt;
    if (guard.phase === "idle") {
      if (state.time > state.guardNext && !EX.some((e) => e.wakeT >= 0)) {
        guard.phase = "warn"; guard.t = 0;
        guard.dir = Math.random() < 0.5 ? 1 : -1;
        alertBox.hidden = false;
        alertBox.textContent = "👣 Footsteps! Flashlight off (F) and freeze!";
        say("Uh-oh, footsteps! That's the night guard. Turn your flashlight off and stand still until he passes.", 5000);
      }
    } else if (guard.phase === "warn") {
      if (Math.floor((guard.t - dt) / 0.7) !== Math.floor(guard.t / 0.7)) sfx.step();
      if (guard.t > 4.5) {
        guard.phase = "pass"; guard.t = 0; guard.caught = false;
        guard.x = player.x - guard.dir * (vw * 0.6 + 60);
        alertBox.textContent = "🤫 Stay dark… stay still…";
      }
    } else if (guard.phase === "pass") {
      if (Math.floor((guard.t - dt) / 0.6) !== Math.floor(guard.t / 0.6)) sfx.step();
      const speed = guard.caught ? (guard.t > 2.6 ? 260 : 0) : 150;
      guard.x += guard.dir * speed * dt;
      guard.beam = guard.caught ? Math.atan2(LANE - 40 - (LANE - 52), player.x - guard.x) : (guard.dir > 0 ? 0.35 : Math.PI - 0.35) + Math.sin(guard.t * 1.6) * 0.18;
      const onScreen = Math.abs(guard.x - player.x) < vw * 0.55;
      if (!guard.caught && onScreen && guard.t > 0.4 && (state.light || Math.abs(player.vx) > 15)) {
        guard.caught = true; guard.t = 0;
        state.flash = 0.35;
        const t = el("div", "dive-toast-goal");
        t.append(el("small", "", "🔦 Night guard"), el("strong", "", "\"Museum's closed! Oh, you're on Mr. Watford's night tour. Carry on, quietly.\""));
        showToast(t, 4200);
        setTimeout(function () { say("Busted! Next time: flashlight off and freeze the moment you hear footsteps.", 4600); }, 1800);
      }
      const gone = (guard.x - player.x) * guard.dir > vw * 0.6 + 80;
      if (gone) {
        guard.phase = "idle"; alertBox.hidden = true;
        state.guardNext = state.time + (state.hides >= 2 ? 70 : 42) + Math.random() * 18;
        if (!guard.caught) {
          state.hides++;
          save();
          showToast(el("div", "dive-toast-small", "🤫 Sneaky! The guard walked right past you. (" + Math.min(state.hides, 2) + " / 2 hides)"), 3200);
          renderGoals(true);
        }
      }
    }
  }

  /* ---------- drawing helpers ---------- */
  const BONE = "#efe4c8", BONE_D = "#c9b98f", INK = "#3a2f22";
  function E(x, y, rx, ry, fill, stroke, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.6; ctx.stroke(); }
  }
  function poly(pts, fill, stroke, lw) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.6; ctx.lineJoin = "round"; ctx.stroke(); }
  }
  function bone(a, b, w, col) {
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = INK; ctx.lineWidth = w + 3; ctx.stroke();
    ctx.strokeStyle = col || BONE; ctx.lineWidth = w; ctx.stroke();
    E(a.x, a.y, w * 0.7, w * 0.7, col || BONE, INK); E(b.x, b.y, w * 0.7, w * 0.7, col || BONE, INK);
  }
  function vertebrae(pts, w, spine, col, every) {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ww = w * (1 - i / pts.length * 0.55);
      if (spine && (!every || i % every === 0)) {
        const sh = spine * (1 - i / pts.length * 0.7);
        ctx.beginPath(); ctx.moveTo(mx, my);
        ctx.lineTo(mx + Math.sin(ang) * sh - Math.cos(ang) * sh * 0.15, my - Math.cos(ang) * sh - Math.sin(ang) * sh * 0.15);
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, ww * 0.45) + 2.5; ctx.stroke();
        ctx.strokeStyle = col || BONE; ctx.lineWidth = Math.max(2, ww * 0.45); ctx.stroke();
      }
      E(mx, my, len * 0.48, ww * 0.55, col || BONE, INK, ang);
    }
  }
  function legDraw(l, w, col) {
    bone(l.hip, l.knee, w, col); bone(l.knee, l.ankle, w * 0.8, col); bone(l.ankle, l.toe, w * 0.55, col);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(l.toe.x, l.toe.y); ctx.lineTo(l.toe.x + 6, l.toe.y + i * 2 - 1); ctx.stroke(); }
  }

  /* ---------- skulls (local: x forward, y down, origin at the neck joint) ---------- */
  function teeth(x0, x1, y, size, down, n) {
    ctx.fillStyle = "#fffbea"; ctx.strokeStyle = INK; ctx.lineWidth = 1;
    const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + step * 0.5, y + (down ? size : -size)); ctx.lineTo(x + step * 0.9, y); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  const SKULLS = {
    theropod: function (L, p, R) {
      ctx.save(); ctx.translate(L * 0.05, L * 0.06); ctx.rotate(p.jaw);
      poly([0, -0.02 * L, 0.92 * L, -0.01 * L, 0.86 * L, 0.1 * L, 0.1 * L, 0.14 * L], BONE, INK);
      teeth(0.3 * L, 0.88 * L, -0.01 * L, 0.07 * L * (R.tooth || 1), false, 9);
      ctx.restore();
      poly([0, -0.22 * L, 0.32 * L, -0.38 * L, 0.78 * L, -0.27 * L, L, -0.1 * L, L, 0.04 * L, 0.12 * L, 0.08 * L, -0.02 * L, 0.04 * L], BONE, INK);
      teeth(0.3 * L, 0.98 * L, 0.04 * L, 0.09 * L * (R.tooth || 1), true, 10);
      E(0.26 * L, -0.2 * L, 0.07 * L, 0.08 * L, "#2a2118");
      E(0.52 * L, -0.17 * L, 0.12 * L, 0.06 * L, "#2a2118", null, -0.2);
      E(0.08 * L, -0.08 * L, 0.06 * L, 0.09 * L, "#2a2118");
      if (R.horns) poly([0.22 * L, -0.33 * L, 0.3 * L, -0.48 * L, 0.36 * L, -0.34 * L], BONE, INK);
    },
    raptor: function (L, p) {
      ctx.save(); ctx.translate(L * 0.05, L * 0.04); ctx.rotate(p.jaw);
      poly([0, 0, 0.95 * L, 0.01 * L, 0.9 * L, 0.08 * L, 0.1 * L, 0.11 * L], BONE, INK);
      ctx.restore();
      poly([0, -0.18 * L, 0.35 * L, -0.26 * L, L, -0.06 * L, L, 0.03 * L, 0, 0.05 * L], BONE, INK);
      teeth(0.35 * L, 0.98 * L, 0.03 * L, 0.06 * L, true, 7);
      E(0.28 * L, -0.12 * L, 0.08 * L, 0.08 * L, "#2a2118");
    },
    spino: function (L, p) {
      ctx.save(); ctx.translate(L * 0.05, L * 0.04); ctx.rotate(p.jaw);
      poly([0, 0, 0.95 * L, 0.0, 0.92 * L, 0.05 * L, 0.1 * L, 0.09 * L], BONE, INK);
      teeth(0.4 * L, 0.9 * L, 0, 0.04 * L, false, 8);
      ctx.restore();
      poly([0, -0.18 * L, 0.3 * L, -0.22 * L, 0.55 * L, -0.12 * L, 0.88 * L, -0.06 * L, L, -0.08 * L, L, 0.02 * L, 0, 0.04 * L], BONE, INK);
      teeth(0.35 * L, 0.98 * L, 0.02 * L, 0.05 * L, true, 11);
      E(0.22 * L, -0.12 * L, 0.05 * L, 0.05 * L, "#2a2118");
    },
    pachy: function (L, p) {
      ctx.beginPath(); ctx.moveTo(0, 0.05 * L); ctx.bezierCurveTo(-0.05 * L, -0.75 * L, 0.75 * L, -0.85 * L, 0.72 * L, -0.15 * L);
      ctx.lineTo(L, -0.02 * L); ctx.lineTo(0.95 * L, 0.12 * L); ctx.lineTo(0.1 * L, 0.18 * L); ctx.closePath();
      ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      for (let i = 0; i < 6; i++) E(0.02 * L + i * 0.06 * L, -0.12 * L - Math.sin(i / 5 * 1.4) * 0.3 * L, 0.04 * L, 0.04 * L, BONE_D, INK);
      E(0.6 * L, -0.05 * L, 0.07 * L, 0.06 * L, "#2a2118");
      ctx.strokeStyle = BONE_D; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0.36 * L, -0.15 * L, 0.32 * L, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
    },
    stego: function (L) {
      poly([0, -0.2 * L, 0.5 * L, -0.24 * L, L, -0.06 * L, L, 0.06 * L, 0.05 * L, 0.12 * L], BONE, INK);
      E(0.3 * L, -0.08 * L, 0.08 * L, 0.07 * L, "#2a2118");
    },
    cerat: function (L, p) {
      // frill: a big rounded shield with little bumps around the edge
      ctx.beginPath();
      ctx.moveTo(0.3 * L, -0.2 * L);
      for (let i = 0; i <= 24; i++) {
        const a = Math.PI * 0.42 + i / 24 * Math.PI * 0.82, r = 0.6 * L * (1 + (i % 2 ? 0.05 : 0));
        ctx.lineTo(0.08 * L + Math.cos(a) * r * 0.85, -0.12 * L - Math.sin(a) * r);
      }
      ctx.lineTo(0.05 * L, 0.05 * L); ctx.closePath();
      ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      E(-0.12 * L, -0.42 * L, 0.12 * L, 0.08 * L, "#5b4a35", null, 0.6);
      // skull and beak
      poly([0, -0.2 * L, 0.5 * L, -0.25 * L, 0.85 * L, -0.12 * L, L, 0.02 * L, 0.9 * L, 0.12 * L, 0.55 * L, 0.18 * L, 0.05 * L, 0.12 * L], BONE, INK);
      ctx.save(); ctx.translate(0.5 * L, 0.14 * L); ctx.rotate(p.jaw);
      poly([0, 0, 0.42 * L, 0.0, 0.32 * L, 0.1 * L, 0, 0.08 * L], BONE_D, INK); ctx.restore();
      // horns: nose horn and two long brow horns
      poly([0.72 * L, -0.16 * L, 0.8 * L, -0.38 * L, 0.84 * L, -0.12 * L], BONE, INK);
      poly([0.38 * L, -0.24 * L, 0.78 * L, -0.66 * L, 0.48 * L, -0.2 * L], BONE, INK);
      E(0.36 * L, -0.12 * L, 0.06 * L, 0.06 * L, "#2a2118");
    },
    sauropod: function (L, p) {
      ctx.beginPath(); ctx.moveTo(0, 0.05 * L); ctx.lineTo(0.05 * L, -0.25 * L);
      ctx.quadraticCurveTo(0.3 * L, -0.65 * L, 0.55 * L, -0.3 * L); ctx.lineTo(L, -0.15 * L); ctx.lineTo(L, 0.08 * L); ctx.lineTo(0.1 * L, 0.15 * L); ctx.closePath();
      ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      E(0.25 * L, -0.12 * L, 0.08 * L, 0.08 * L, "#2a2118");
      E(0.38 * L, -0.38 * L, 0.08 * L, 0.1 * L, "#2a2118");
      teeth(0.6 * L, 0.98 * L, 0.08 * L, 0.06 * L, true, 5);
      ctx.save(); ctx.translate(0.12 * L, 0.12 * L); ctx.rotate(p.jaw);
      poly([0, 0, 0.85 * L, -0.02 * L, 0.8 * L, 0.08 * L, 0.05 * L, 0.1 * L], BONE_D, INK); ctx.restore();
    },
    hadro: function (L, p) {
      // the long, hollow crest
      ctx.beginPath(); ctx.moveTo(0.35 * L, -0.25 * L);
      ctx.bezierCurveTo(0.1 * L, -0.55 * L, -0.5 * L, -0.65 * L, -0.95 * L, -0.55 * L);
      ctx.lineTo(-0.95 * L, -0.42 * L);
      ctx.bezierCurveTo(-0.5 * L, -0.5 * L, 0.05 * L, -0.38 * L, 0.2 * L, -0.15 * L); ctx.closePath();
      ctx.fillStyle = BONE; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.strokeStyle = BONE_D; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0.25 * L, -0.25 * L); ctx.bezierCurveTo(0, -0.5 * L, -0.5 * L, -0.55 * L, -0.9 * L, -0.49 * L); ctx.stroke();
      poly([0, -0.22 * L, 0.4 * L, -0.25 * L, 0.85 * L, -0.08 * L, L, -0.06 * L, L, 0.04 * L, 0.85 * L, 0.06 * L, 0.1 * L, 0.12 * L], BONE, INK);
      ctx.save(); ctx.translate(0.15 * L, 0.1 * L); ctx.rotate(p.jaw);
      poly([0, 0, 0.8 * L, -0.03 * L, 0.72 * L, 0.08 * L, 0.05 * L, 0.1 * L], BONE_D, INK); ctx.restore();
      E(0.3 * L, -0.1 * L, 0.07 * L, 0.07 * L, "#2a2118");
    },
    ankylo: function (L, p) {
      poly([0, -0.3 * L, 0.15 * L, -0.42 * L, 0.6 * L, -0.32 * L, L, -0.08 * L, L, 0.06 * L, 0.6 * L, 0.18 * L, 0.05 * L, 0.18 * L, -0.12 * L, 0.05 * L], BONE, INK);
      for (let i = 0; i < 5; i++) E(0.15 * L + i * 0.15 * L, -0.3 * L + i * 0.05 * L, 0.06 * L, 0.04 * L, BONE_D, INK);
      E(0.35 * L, -0.08 * L, 0.07 * L, 0.07 * L, "#2a2118");
    }
  };

  function drawSkeleton(e, t) {
    const R = RIGS[e.id];
    const p = pose(e, e.wakeT);
    const r = rig(e, p);
    const b = baseOf(e);
    // pedestal
    drawPedestal(e, b, R);
    ctx.save();
    ctx.translate(b.x, b.y); ctx.scale(b.f * b.s, b.s);
    const w = Math.max(3, R.hipH * M * 0.085);
    // far legs and plates first (a little darker)
    const lw = w * (R.legW || 1);
    r.legs.filter((l) => l.side < 0).forEach(function (l) { legDraw(l, lw * (l.front ? 0.85 : 1), BONE_D); });
    if (R.plates) plates(r, -1);
    if (R.sail) sail(r, R);
    // tail and back
    vertebrae(r.tail, w * 1.05, R.spine * M * 0.4, null);
    vertebrae(r.back, w * 1.2, R.sail ? 0 : R.spine * M, null);
    // ribs
    for (let i = 1; i < r.back.length - 1; i++) {
      const v = r.back[i], f = Math.sin(i / (r.back.length - 1) * Math.PI);
      const d = R.rib * M * (0.5 + f * 0.5);
      ctx.beginPath(); ctx.moveTo(v.x, v.y + 2);
      ctx.quadraticCurveTo(v.x + d * 0.25, v.y + d * 0.6, v.x - d * 0.12, v.y + d);
      ctx.strokeStyle = INK; ctx.lineWidth = w * 0.4 + 2.5; ctx.stroke();
      ctx.strokeStyle = BONE; ctx.lineWidth = w * 0.4; ctx.stroke();
    }
    // hip bone
    E(r.hip.x, r.hip.y + w * 0.6, w * 2.4, w * 1.4, BONE, INK, -0.2);
    vertebrae(r.neck, w * 0.9, R.spine * M * 0.25, null);
    // skull (it can turn to look behind)
    ctx.save();
    ctx.translate(r.headP.x, r.headP.y); ctx.rotate(r.headA);
    ctx.scale(Math.cos((p.turn || 0) * Math.PI) || 0.01, 1);
    SKULLS[R.skull](R.skullL * M, p, R);
    ctx.restore();
    // near legs, arms, armor, club, spikes
    r.legs.filter((l) => l.side > 0).forEach(function (l) { legDraw(l, lw * (l.front ? 0.85 : 1), null); });
    if (R.toeClaw) {
      const l = r.legs.find((q) => q.side > 0 && !q.front);
      ctx.save(); ctx.translate(l.ankle.x + (l.toe.x - l.ankle.x) * 0.45, l.ankle.y + 6); ctx.rotate(-0.6 - p.claw * 0.8);
      ctx.beginPath(); ctx.arc(0, 0, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
      ctx.strokeStyle = "#fffbea"; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore();
    }
    if (r.arm) {
      bone(r.arm[0], r.arm[1], w * 0.55); bone(r.arm[1], r.arm[2], w * 0.45);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      for (let i = 0; i < R.fingers; i++) { ctx.beginPath(); ctx.moveTo(r.arm[2].x, r.arm[2].y); ctx.quadraticCurveTo(r.arm[2].x + 6, r.arm[2].y + 2 + i * 2, r.arm[2].x + 6, r.arm[2].y + 7 + i * 2); ctx.stroke(); }
    }
    if (R.plates) plates(r, 1);
    if (R.armor) {
      r.back.forEach(function (v, i) { E(v.x, v.y - 5, w * 2.1, w * 1.3, BONE_D, INK); E(v.x + w, v.y - 7, w * 0.6, w * 0.5, BONE, null); });
      r.tail.slice(0, 6).forEach(function (v, i) { if (i) E(v.x, v.y - 4, w * 1.3, w * 0.9, BONE_D, INK); });
    }
    if (R.club) {
      const c = r.tail[r.tail.length - 1];
      E(c.x - 6, c.y, w * 3.6, w * 2.2, BONE, INK);
      E(c.x - 14, c.y - 3, w * 1.6, w * 1.1, BONE_D, INK); E(c.x + 4, c.y + 2, w * 1.2, w * 0.9, BONE_D, INK);
    }
    if (R.spikes) {
      const n = r.tail.length;
      [n - 1, n - 2].forEach(function (i, j) {
        const v = r.tail[i];
        poly([v.x - 3, v.y - 3, v.x - 18 - j * 4, v.y - 26, v.x + 4, v.y - 4], BONE, INK);
        poly([v.x - 3, v.y - 1, v.x - 22 - j * 3, v.y - 12, v.x + 2, v.y + 1], BONE_D, INK);
      });
    }
    ctx.restore();
  }
  function plates(r, side) {
    const pts = r.back.concat(r.tail.slice(1, 6)).concat(r.neck.slice(1, 3));
    pts.forEach(function (v, i) {
      if ((i + (side > 0 ? 0 : 1)) % 2) return;
      const h = 18 + Math.sin(Math.min(1, i / 9) * Math.PI) * 40;
      poly([v.x - 13, v.y - 4, v.x - 6, v.y - h * 0.75, v.x + 1, v.y - h, v.x + 10, v.y - h * 0.7, v.x + 12, v.y - 4], side > 0 ? BONE : BONE_D, INK);
    });
  }
  function sail(r, R) {
    r.back.forEach(function (v, i) {
      const f = Math.sin((i + 0.5) / r.back.length * Math.PI);
      const h = R.spine * M * (0.5 + f * 0.6);
      ctx.beginPath(); ctx.moveTo(v.x, v.y); ctx.lineTo(v.x - 3, v.y - h);
      ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = BONE; ctx.lineWidth = 3.5; ctx.stroke();
    });
  }
  function drawPedestal(e, b, R) {
    const wHalf = R ? Math.max(70, (R.len + R.hipH * 0.6) * M * b.s * 0.9) : 80;
    const top = b.y - 2;
    ctx.fillStyle = "#4b4038"; ctx.fillRect(e.x - wHalf, top, wHalf * 2, FLOOR + 14 - top);
    ctx.fillStyle = "#6a5c50"; ctx.fillRect(e.x - wHalf, top, wHalf * 2, 6);
    ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 2; ctx.strokeRect(e.x - wHalf, top, wHalf * 2, FLOOR + 14 - top);
    // name card
    const got = state.found.has(e.id);
    ctx.fillStyle = got ? "#d9c58f" : "#2f2823";
    ctx.fillRect(e.x - 58, FLOOR - 10, 116, 20);
    ctx.fillStyle = got ? "#2b2010" : "#8c7f70";
    ctx.font = "bold 11px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(got ? e.name : "? ? ?", e.x, FLOOR);
    ctx.textAlign = "start"; ctx.textBaseline = "alphabetic";
  }

  /* ---------- other exhibits ---------- */
  function drawPlaque(e) {
    const x = e.x, y = 262;
    ctx.fillStyle = "#6b4f26"; ctx.fillRect(x - 96, y - 62, 192, 124);
    ctx.fillStyle = "#c9a250"; ctx.fillRect(x - 88, y - 54, 176, 108);
    ctx.strokeStyle = "#7a5a22"; ctx.lineWidth = 2; ctx.strokeRect(x - 82, y - 48, 164, 96);
    ctx.fillStyle = "#3a2a10"; ctx.textAlign = "center";
    ctx.font = "bold 15px 'Fredoka', sans-serif"; ctx.fillText("DINOSAUR HALL", x, y - 22);
    ctx.font = "italic 11px 'Nunito Sans', sans-serif";
    ctx.fillText("“And God made the beast", x, y + 2);
    ctx.fillText("of the earth after his kind”", x, y + 16);
    ctx.font = "bold 10px 'Nunito Sans', sans-serif"; ctx.fillText("Genesis 1:25", x, y + 34);
    ctx.textAlign = "start";
  }
  function drawPrints(t) {
    PRINTS.forEach(function (pr, i) {
      const lit = i < state.prints, next = i === state.prints;
      ctx.save(); ctx.translate(pr.x, pr.y);
      const col = lit ? "rgba(255,214,107,.9)" : "rgba(40,30,22,.75)";
      if (pr.big) { E(0, 0, 26, 10, col, lit ? "#8a6a1a" : "rgba(0,0,0,.4)"); }
      else {
        ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(14, -4); ctx.moveTo(-8, 0); ctx.lineTo(12, 6); ctx.moveTo(-8, 0); ctx.lineTo(8, -10); ctx.stroke();
        E(-8, 0, 7, 4, col);
      }
      if (next && pr.p > 0) {
        ctx.beginPath(); ctx.arc(0, 0, 22, -Math.PI / 2, -Math.PI / 2 + pr.p * Math.PI * 2);
        ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 3; ctx.stroke();
      }
      ctx.restore();
    });
  }
  function drawPair(e, t) {
    const p = pose(e, e.wakeT);
    const got = state.found.has(e.id);
    // Pteranodon hanging from the ceiling on wires
    const px = e.x - 170, py = 118 + Math.sin(t * 0.8) * 2;
    ctx.strokeStyle = "rgba(200,200,200,.5)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px - 60, 0); ctx.lineTo(px - 40, py - 6); ctx.moveTo(px + 60, 0); ctx.lineTo(px + 40, py - 6); ctx.stroke();
    const fl = Math.sin(t * 7) * 0.5 * p.flap;
    [-1, 1].forEach(function (s) {
      ctx.save(); ctx.translate(px, py); ctx.scale(s, 1); ctx.rotate(-fl);
      bone({ x: 0, y: 0 }, { x: 34, y: -8 }, 4); bone({ x: 34, y: -8 }, { x: 62, y: 2 }, 3.5); bone({ x: 62, y: 2 }, { x: 140, y: 14 }, 2.5);
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(34, -6); ctx.lineTo(140, 14); ctx.lineTo(30, 24); ctx.closePath();
      ctx.fillStyle = "rgba(220,200,160,.25)"; ctx.fill();
      ctx.restore();
    });
    E(px, py + 4, 14, 8, BONE, INK);
    poly([px + 10, py - 4, px + 70, py - 2, px + 14, py + 6], BONE, INK);
    poly([px + 8, py - 6, px - 30, py - 20, px + 4, py + 2], BONE, INK);
    // plesiosaur in a lit wall case
    const cx = e.x + 150, cy = 300;
    ctx.fillStyle = "#2c3e4a"; ctx.fillRect(cx - 150, cy - 70, 300, 140);
    ctx.strokeStyle = "#7d6a52"; ctx.lineWidth = 6; ctx.strokeRect(cx - 150, cy - 70, 300, 140);
    const sw = Math.sin(t * 2.4) * p.flap;
    const neck = chain(cx + 30, cy, -0.25 + sw * 0.15, 9, 11, 0.04, 0.2 * p.flap, t * 3);
    vertebrae(neck, 6, 0, null);
    const hd = neck[neck.length - 1];
    poly([hd.x - 2, hd.y - 5, hd.x + 18, hd.y - 2, hd.x + 18, hd.y + 3, hd.x - 2, hd.y + 4], BONE, INK);
    E(cx - 10, cy + 4, 46, 18, null, INK);
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(cx - 40 + i * 12, cy - 12); ctx.quadraticCurveTo(cx - 36 + i * 12, cy + 6, cx - 42 + i * 12, cy + 20); ctx.strokeStyle = BONE; ctx.lineWidth = 3; ctx.stroke(); }
    vertebrae(chain(cx - 50, cy - 4, Math.PI + 0.1, 6, 10, 0.02, 0, 0), 6, 0, null);
    [[cx + 18, 0.5, BONE_D], [cx - 34, 0.8, BONE_D], [cx + 10, 0.7, BONE], [cx - 42, 1.0, BONE]].forEach(function (f, i) {
      const a = f[1] + Math.sin(t * 4 + i * 1.6) * 0.45 * p.flap;
      ctx.save(); ctx.translate(f[0], cy + 12); ctx.rotate(a);
      E(-20, 0, 24, 6, f[2], INK); ctx.restore();
    });
    ctx.fillStyle = got ? "#d9c58f" : "#2f2823"; ctx.fillRect(cx - 70, cy + 76, 140, 18);
    ctx.fillStyle = got ? "#2b2010" : "#8c7f70"; ctx.font = "bold 11px 'Nunito Sans', sans-serif"; ctx.textAlign = "center";
    ctx.fillText(got ? "Not a dinosaur!" : "? ? ?", cx, cy + 89); ctx.textAlign = "start";
  }

  /* ---------- hall, player, guard ---------- */
  function drawHall(t) {
    const x0 = cam.x - 20, x1 = cam.x + vw + 20;
    const wall = ctx.createLinearGradient(0, 0, 0, FLOOR);
    wall.addColorStop(0, "#3a3029"); wall.addColorStop(1, "#5a4a3c");
    ctx.fillStyle = wall; ctx.fillRect(x0, 0, x1 - x0, FLOOR);
    // arches and tall windows
    for (let wx = Math.floor(x0 / 520) * 520 + 260; wx < x1 + 260; wx += 520) {
      ctx.fillStyle = "#4a3d33"; ctx.fillRect(wx - 250, 0, 26, FLOOR);
      ctx.fillStyle = "#2d2520"; ctx.fillRect(wx - 254, 0, 4, FLOOR);
      if (wx < 200 || wx > WORLD_W - 100) continue;
      ctx.fillStyle = "#1d2c45";
      ctx.beginPath(); ctx.moveTo(wx - 34, 190); ctx.lineTo(wx - 34, 70); ctx.arc(wx, 70, 34, Math.PI, 0); ctx.lineTo(wx + 34, 190); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#2a221c"; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(wx, 40); ctx.lineTo(wx, 190); ctx.moveTo(wx - 34, 120); ctx.lineTo(wx + 34, 120); ctx.stroke();
    }
    // banner and exit sign
    ctx.fillStyle = "#6e2f22"; ctx.fillRect(560 - 40, 40, 80, 120);
    ctx.fillStyle = "#e9d59a"; ctx.font = "bold 13px 'Fredoka', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("DINO", 560, 90); ctx.fillText("HALL", 560, 108);
    [[70, "ENTRANCE"], [WORLD_W - 90, "EXIT"]].forEach(function (s) {
      ctx.fillStyle = "#0d3a1c"; ctx.fillRect(s[0] - 50, 110, 100, 26);
      ctx.fillStyle = "#6dff9a"; ctx.font = "bold 13px 'Nunito Sans', sans-serif"; ctx.fillText(s[1], s[0], 128);
    });
    ctx.textAlign = "start";
    ctx.fillStyle = "#3b2a1e"; ctx.fillRect(WORLD_W - 150, 250, 110, FLOOR - 250);
    // floor
    const fl = ctx.createLinearGradient(0, FLOOR, 0, VH);
    fl.addColorStop(0, "#6b5b4b"); fl.addColorStop(1, "#8a7660");
    ctx.fillStyle = fl; ctx.fillRect(x0, FLOOR, x1 - x0, VH - FLOOR + 10);
    ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 1;
    for (let x = Math.floor(x0 / 80) * 80; x < x1; x += 80) { ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x - 40, VH); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(x0, FLOOR + 30); ctx.lineTo(x1, FLOOR + 30); ctx.stroke();
    ctx.fillStyle = "#2a221c"; ctx.fillRect(x0, FLOOR - 4, x1 - x0, 6);
  }
  function drawPlayer(t) {
    const x = player.x, y = LANE, f = player.face;
    const sw = Math.sin(player.step * Math.PI) * (Math.abs(player.vx) > 20 ? 7 : 0);
    E(x, y + 2, 16, 4, "rgba(0,0,0,.35)");
    ctx.strokeStyle = "#1f2a3a"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 3, y - 26); ctx.lineTo(x - 3 + sw, y - 2); ctx.moveTo(x + 3, y - 26); ctx.lineTo(x + 3 - sw, y - 2); ctx.stroke();
    ctx.fillStyle = "#c6362c";
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 11, y - 52, 22, 30, 7) : ctx.rect(x - 11, y - 52, 22, 30); ctx.fill();
    ctx.fillStyle = "#26303f"; ctx.fillRect(x - 11 * f - (f < 0 ? 0 : 0), y - 50, 4 * f, 22);
    E(x, y - 62, 10, 10, "#e3b088", "#5b3a22");
    ctx.fillStyle = "#3a2716"; ctx.beginPath(); ctx.arc(x, y - 64, 10, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#2b6fc4"; ctx.fillRect(x - 11, y - 72, 22, 4); ctx.fillRect(x + (f > 0 ? 6 : -14), y - 70, 8, 3);
    E(x + f * 4, y - 61, 1.6, 1.6, "#1a1a1a");
    // arm and flashlight along the aim
    const a = aimAngle(), sx = x + f * 6, sy = y - 44;
    const hx = sx + Math.cos(a) * 14, hy = sy + Math.sin(a) * 14;
    ctx.strokeStyle = "#c6362c"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(a);
    ctx.fillStyle = "#575d66"; ctx.fillRect(-2, -3, 13, 6); ctx.fillStyle = state.light ? "#fff6c8" : "#8d939b"; ctx.fillRect(10, -4, 4, 8);
    ctx.restore();
  }
  function guardHand() { return { x: guard.x + guard.dir * 12, y: LANE - 60 }; }
  function drawGuard(t) {
    if (guard.phase !== "pass") return;
    const x = guard.x, y = LANE - 14, d = guard.dir;
    const sw = guard.caught && guard.t < 2.6 ? 0 : Math.sin(guard.t * 7) * 8;
    ctx.strokeStyle = "#141a24"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 4, y - 34); ctx.lineTo(x - 4 + sw, y); ctx.moveTo(x + 4, y - 34); ctx.lineTo(x + 4 - sw, y); ctx.stroke();
    ctx.fillStyle = "#24324a"; ctx.fillRect(x - 15, y - 76, 30, 44);
    E(x, y - 88, 12, 12, "#c99a74", "#3a2a1a");
    ctx.fillStyle = "#141a24"; ctx.fillRect(x - 14, y - 102, 28, 8); ctx.fillRect(x + (d > 0 ? 4 : -18), y - 96, 14, 3);
    ctx.fillStyle = "#e3c25a"; E(x - d * 6, y - 66, 3, 3, "#e3c25a");
    const h = guardHand();
    ctx.strokeStyle = "#24324a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + d * 8, y - 70); ctx.lineTo(h.x, h.y); ctx.stroke();
    if (guard.caught && guard.t < 2.6) {
      ctx.fillStyle = "#fff"; ctx.strokeStyle = "#141a24"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - 50, y - 142, 100, 28, 10) : ctx.rect(x - 50, y - 142, 100, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#141a24"; ctx.font = "bold 14px 'Nunito Sans', sans-serif"; ctx.textAlign = "center"; ctx.fillText("Who's there?", x, y - 123); ctx.textAlign = "start";
    }
  }

  /* ---------- darkness ---------- */
  function hole(x, y, r, a) {
    const gr = mctx.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
    mctx.fillStyle = gr; mctx.beginPath(); mctx.arc(x, y, r, 0, Math.PI * 2); mctx.fill();
  }
  function cone(x, y, ang, ha, len, a) {
    const gr = mctx.createRadialGradient(x, y, 0, x, y, len);
    gr.addColorStop(0, "rgba(0,0,0," + a + ")"); gr.addColorStop(0.75, "rgba(0,0,0," + (a * 0.9) + ")"); gr.addColorStop(1, "rgba(0,0,0,0)");
    mctx.fillStyle = gr;
    mctx.beginPath(); mctx.moveTo(x, y); mctx.arc(x, y, len, ang - ha, ang + ha); mctx.closePath(); mctx.fill();
  }
  function onScreen(x, pad) { return x > cam.x - pad && x < cam.x + vw + pad; }

  /* ---------- render ---------- */
  function draw() {
    const t = state.time;
    const W = canvas.width, H = canvas.height;
    let sx = 0, sy = 0;
    if (state.shake > 0) { sx = (Math.random() - 0.5) * 8 * state.shake; sy = (Math.random() - 0.5) * 8 * state.shake; }
    ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sx, sy);
    drawHall(t);
    drawPrints(t);
    EX.forEach(function (e) {
      if (!onScreen(e.x, e.kind === "skeleton" ? 520 : 360)) return;
      if (e.kind === "skeleton") drawSkeleton(e, t);
      else if (e.kind === "plaque") drawPlaque(e);
      else if (e.kind === "pair") drawPair(e, t);
    });
    drawGuard(t);
    drawPlayer(t);

    // darkness with light cut out
    const dark = state.dark;
    if (dark > 0.02) {
      const ms = mask.width / vw;
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.globalCompositeOperation = "source-over";
      mctx.clearRect(0, 0, mask.width, mask.height);
      mctx.fillStyle = "rgba(4,6,14," + dark + ")";
      mctx.fillRect(0, 0, mask.width, mask.height);
      mctx.globalCompositeOperation = "destination-out";
      mctx.setTransform(ms, 0, 0, ms, -cam.x * ms, 0);
      hole(player.x, LANE - 36, 62, 0.55);
      for (let wx = Math.floor(cam.x / 520) * 520 + 260; wx < cam.x + vw + 300; wx += 520) {
        if (wx < 200 || wx > WORLD_W - 100) continue;
        hole(wx, 120, 80, 0.3);
        mctx.fillStyle = "rgba(0,0,0,.1)";
        mctx.beginPath(); mctx.moveTo(wx - 34, 190); mctx.lineTo(wx + 34, 190); mctx.lineTo(wx + 140, FLOOR + 60); mctx.lineTo(wx + 20, FLOOR + 60); mctx.closePath(); mctx.fill();
      }
      hole(70, 123, 50, 0.4); hole(WORLD_W - 90, 123, 50, 0.4);
      if (state.light) {
        const h = hand(), a = aimAngle();
        cone(h.x, h.y, a, BEAM_HA * 1.3, BEAM_L * 1.05, 0.45);
        cone(h.x, h.y, a, BEAM_HA, BEAM_L, 1);
      }
      if (guard.phase === "pass") {
        const gh = guardHand();
        cone(gh.x, gh.y, guard.beam, 0.32, 430, 0.9);
        hole(guard.x, LANE - 60, 50, 0.35);
      }
      EX.forEach(function (e) { if (e.wakeT >= 0) hole(e.x, FLOOR - 160, 340, 0.55 * Math.sin(Math.min(1, e.wakeT / WAKE_DUR) * Math.PI)); });
      if (state.flash > 0) { mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.fillStyle = "rgba(0,0,0," + state.flash + ")"; mctx.fillRect(0, 0, mask.width, mask.height); }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(mask, 0, 0, W, H);
      ctx.setTransform(scale, 0, 0, scale, -cam.x * scale + sx, sy);
    }

    // glowing extras on top of the dark
    ctx.save(); ctx.globalCompositeOperation = "lighter";
    if (state.light && dark > 0.3) {
      const h = hand(), a = aimAngle();
      ctx.fillStyle = "rgba(255,236,190,.05)";
      ctx.beginPath(); ctx.moveTo(h.x, h.y); ctx.arc(h.x, h.y, BEAM_L, a - BEAM_HA, a + BEAM_HA); ctx.closePath(); ctx.fill();
      motes.forEach(function (m) {
        const d = ((m.d + t * 0.04 * m.s) % 1) * BEAM_L * 0.95, off = Math.sin(t * m.s + m.ph) * BEAM_HA * 0.8;
        ctx.fillStyle = "rgba(255,245,210," + (0.35 * (1 - d / BEAM_L)) + ")";
        ctx.fillRect(h.x + Math.cos(a + off) * d, h.y + Math.sin(a + off) * d, 1.6, 1.6);
      });
      // a moth that loves your flashlight
      const md = BEAM_L * 0.55 + Math.sin(moth.ph * 1.3) * 40, mo = Math.sin(moth.ph * 2.7) * 0.15;
      const mx = h.x + Math.cos(a + mo) * md, my = h.y + Math.sin(a + mo) * md;
      const wg = Math.abs(Math.sin(moth.ph * 30)) * 4 + 1;
      ctx.fillStyle = "rgba(255,240,200,.55)"; ctx.beginPath(); ctx.ellipse(mx - 3, my, wg, 3, 0, 0, Math.PI * 2); ctx.ellipse(mx + 3, my, wg, 3, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (dark > 0.3) {
      [[70, 123], [WORLD_W - 90, 123]].forEach(function (s) { if (onScreen(s[0], 80)) { ctx.fillStyle = "rgba(80,255,140,.12)"; ctx.fillRect(s[0] - 58, 104, 116, 38); } });
    }
    // key-bone rings
    EX.forEach(function (e) {
      if (state.found.has(e.id) || e.wakeT >= 0 || e.kind === "tracks" || !onScreen(e.x, 400)) return;
      const pts = keyPoints(e);
      Object.keys(pts).forEach(function (kk) {
        const v = e.prog[kk] || 0, lit = e.ring[kk];
        if (!lit && v <= 0) return;
        const q = pts[kk];
        ctx.lineWidth = 3;
        ctx.strokeStyle = v >= 1 ? "rgba(120,255,160,.9)" : "rgba(255,226,122,.35)";
        ctx.beginPath(); ctx.arc(q.x, q.y, 17 + (v >= 1 ? 0 : Math.sin(t * 8) * 1.5), 0, Math.PI * 2); ctx.stroke();
        if (v < 1) {
          ctx.strokeStyle = "rgba(255,226,122,.95)";
          ctx.beginPath(); ctx.arc(q.x, q.y, 17, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2); ctx.stroke();
        }
      });
    });
    // the next footprint twinkles faintly when your beam is near
    if (state.prints < 8) {
      const pr = PRINTS[state.prints];
      if (onScreen(pr.x, 40) && state.light && Math.abs(pr.x - player.x) < BEAM_L) {
        ctx.fillStyle = "rgba(255,226,122," + (0.12 + 0.1 * Math.sin(t * 5)) + ")";
        ctx.beginPath(); ctx.arc(pr.x, pr.y, 16, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Parasaurolophus sound rings
    const para = BY_ID.parasaurolophus;
    if (para.wakeT >= 0 && para.wakeT < 2.4) {
      const c = toWorld(para, rig(para, pose(para, para.wakeT)).keysL.crest);
      for (let i = 0; i < 3; i++) {
        const r = ((para.wakeT * 120 + i * 50) % 150) + 10;
        ctx.strokeStyle = "rgba(160,220,255," + (0.6 * (1 - r / 160)) + ")"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    particles.forEach(function (q) {
      ctx.globalAlpha = Math.max(0, 1 - q.t / q.life);
      ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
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
  setLight(true);
  bSound.textContent = state.sound ? "🔊 Sound: on" : "🔇 Sound: off";
  bSound.setAttribute("aria-pressed", String(state.sound));
  if (GOALS.every((g) => g.done())) { state.celebrated = true; bHall.hidden = false; }
  renderLog();
  renderGoals(false);
  resize();
  if (state.found.size) startBtn.textContent = "Continue the night tour (" + state.found.size + " / " + EX.length + " pages)";
  window.__dinos = {
    state, player, guard, exhibits: EX, prints: PRINTS, cam, update, draw, rig, pose, keyPoints, inBeam, hand,
    goTo: function (id) {
      const e = BY_ID[id]; if (!e) return null;
      player.x = Math.max(60, e.x - 230); player.face = 1; player.vx = 0;
      cam.x = Math.max(0, Math.min(WORLD_W - vw, player.x - vw * 0.38));
      return e;
    },
    aimAt: function (x, y) {
      const h = { x: player.x, y: LANE - 42 };
      player.face = x >= h.x ? 1 : -1;
      state.pitch = Math.max(-1.45, Math.min(1.15, Math.atan2(y - h.y, Math.abs(x - h.x))));
      state.pointer = null;
    },
    // aim at each key bone in turn and hold the light there (for tests)
    wakeBy: function (id, step) {
      const e = BY_ID[id]; const self = this; step = step || 0.05;
      self.goTo(id); state.light = true;
      for (let guardN = 0; guardN < 400 && !state.found.has(id); guardN++) {
        if (e.kind === "tracks") { const pr = PRINTS[state.prints]; player.x = pr.x - 120; self.aimAt(pr.x, pr.y); }
        else {
          const pts = keyPoints(e), k = Object.keys(pts).find((q) => (e.prog[q] || 0) < 1);
          if (k) { const q = pts[k]; if (Math.abs(q.x - player.x) > 300 || Math.abs(q.x - player.x) < 90) player.x = q.x - 200; self.aimAt(q.x, q.y); }
        }
        update(step);
      }
      return state.found.has(id);
    },
    startGuard: function () { state.guardNext = state.time; },
    discover: function (id) { discover(BY_ID[id]); }
  };
})();
