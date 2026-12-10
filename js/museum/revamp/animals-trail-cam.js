/* Trail Cam Expedition — the Animal Kingdom wing activity.
   Students walk through five habitats, read animal signs, drag trail cameras
   into place and aim them, then let night fall and review the footage.
   Every new animal caught on camera unlocks a field-guide page with a real photo.
   Data (habitats, animals, facts, photos): js/museum/revamp/animals-data.js
   Drawings here are illustrations for the game only; the field guide and the
   gallery use real photographs.
   Test hook: window.__animals */
(function () {
  "use strict";
  const D = window.TRAIL_CAM;
  const host = document.getElementById("trail-cam");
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
  const TAU = Math.PI * 2;

  /* ---------- world ---------- */
  const WORLD_W = 6000, VH = 540, G = 440;
  const POND = D.habitats.find((h) => h.pond).pond;
  const MAX_CAMS = 6, HALF = 0.28, RANGE = 330, WATER_RANGE = 260;
  const ANIMALS = D.animals;
  const BY_ID = {};
  ANIMALS.forEach((a) => { BY_ID[a.id] = a; });
  const GROUPS = {};
  D.groups.forEach((g) => { GROUPS[g.id] = g; });
  const HABS = D.habitats;
  function habAt(x) { for (let i = HABS.length - 1; i >= 0; i--) if (x >= HABS[i].x0) return HABS[i]; return HABS[0]; }
  function pondBottom(x) {
    if (x <= POND[0] || x >= POND[1]) return G;
    const f = (x - POND[0]) / (POND[1] - POND[0]);
    return G + 74 * Math.pow(Math.sin(Math.PI * f), 0.6);
  }
  function inWater(x) { return x > POND[0] + 22 && x < POND[1] - 22; }
  function animalY(a) { return a.water ? G + a.h : G - a.h; }

  let seed = 11;
  function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function nearSign(x, pad) { return ANIMALS.some((a) => Math.abs(a.x - x) < pad); }

  /* scenery (seeded so it is the same every visit) */
  const decor = [];
  for (let x = 30; x < 1200; x += 70 + rand() * 60) if (!nearSign(x, 70)) decor.push({ k: "tree", x, h: 150 + rand() * 90, r: 34 + rand() * 18, s: rand() });
  for (let x = 1210; x < 2400; x += 40 + rand() * 50) if ((x < POND[0] - 30 || x > POND[1] + 30) && !nearSign(x, 45)) decor.push({ k: rand() < 0.5 ? "reed" : "bush", x, s: rand() });
  for (let i = 0; i < 9; i++) decor.push({ k: "lily", x: POND[0] + 60 + rand() * (POND[1] - POND[0] - 120), s: rand() });
  for (let x = 2410; x < 3600; x += 22 + rand() * 26) if (!nearSign(x, 40)) decor.push({ k: "grass", x, s: rand() });
  for (let x = 3640; x < 4800; x += 80 + rand() * 90) if (!nearSign(x, 75)) decor.push({ k: rand() < 0.55 ? "cactus" : "rock", x, s: rand() });
  for (let x = 4840; x < 5650; x += 70 + rand() * 80) if (!nearSign(x, 70)) decor.push({ k: rand() < 0.5 ? "drift" : "boulder", x, s: rand() });
  for (let x = 1220; x < 1500; x += 110 + rand() * 60) decor.push({ k: "tree", x, h: 130 + rand() * 60, r: 30 + rand() * 12, s: rand(), back: true });
  for (let x = 2080; x < 2390; x += 90 + rand() * 60) if (!nearSign(x, 70)) decor.push({ k: "tree", x, h: 130 + rand() * 60, r: 30 + rand() * 12, s: rand(), back: true });
  decor.sort((a, b) => a.x - b.x);
  const stars = [];
  for (let i = 0; i < 90; i++) stars.push({ x: rand(), y: rand() * 0.62, s: 0.5 + rand() * 1.4, p: rand() * TAU });
  const clouds = [];
  for (let i = 0; i < 9; i++) clouds.push({ x: rand() * 3000, y: 40 + rand() * 110, s: 0.6 + rand() * 0.8 });

  /* ---------- build the activity ---------- */
  host.textContent = "";
  const wrap = el("div", "dive tc");
  const left = el("div", "dive-main");
  const stage = el("div", "dive-stage tc-stage");
  const canvas = el("canvas", "dive-canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "application");
  canvas.setAttribute("aria-label", "Trail camera expedition. Left and right arrows walk. C drops a camera. Up and down arrows aim it, F flips it, X picks it up. N makes night fall.");
  const ctx = canvas.getContext("2d");

  const hud = el("div", "tc-hud");
  const habTag = el("div", "tc-hab", "Forest");
  const clockTag = el("div", "tc-clock", "Afternoon");
  hud.append(habTag, clockTag);
  const counter = el("div", "dive-hud-count");
  const bag = el("button", "tc-bag");
  bag.type = "button";
  bag.title = "Drag a camera into the scene (or tap to drop one where you stand)";
  const bagIcon = el("span", "tc-bag-icon", "🎥");
  const bagText = el("span", "tc-bag-text", "");
  bag.append(bagIcon, bagText);
  const ghost = el("div", "tc-ghost", "🎥");
  ghost.hidden = true;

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

  const reviewBar = el("div", "tc-review");
  reviewBar.hidden = true;
  const rPrev = el("button", "dive-btn", "◀ Prev");
  const rLabel = el("span", "tc-review-label", "");
  const rNext = el("button", "dive-btn dive-btn-go", "Next ▶");
  [rPrev, rNext].forEach((b) => { b.type = "button"; });
  reviewBar.append(rPrev, rLabel, rNext);

  const start = el("div", "dive-start");
  const startCard = el("div", "dive-start-card");
  startCard.append(
    el("p", "dive-kicker", "Trail Cam Expedition"),
    el("h3", "", "Set trail cameras and find out who comes out at night"),
    el("p", "", "You're the wildlife biologist. Walk through five habitats and read the animal signs. Then drag cameras into place, aim them, and let night fall. Every new animal on your footage unlocks a field-guide page with a real photo.")
  );
  const keys = el("ul", "dive-keys");
  [["⬅ ➡", "Walk (or hold on the ground)"], ["Drag 🎥", "Place a camera"], ["⬆ ⬇", "Aim the camera"], ["F / X", "Flip / pick it up"], ["C", "Drop a camera here"], ["N", "Night falls"]]
    .forEach(function (k) { const li = el("li"); li.append(el("kbd", "", k[0]), el("span", "", k[1])); keys.append(li); });
  const startBtn = el("button", "dive-btn dive-btn-go", "Start the expedition");
  startBtn.type = "button";
  startCard.append(keys, startBtn);
  start.append(startCard);

  stage.append(canvas, hud, counter, bag, reviewBar, toast, copilot, flash, start);

  /* habitat strip (travel) */
  const strip = el("div", "tc-strip");
  strip.setAttribute("aria-label", "Travel to a habitat");
  const stripPin = el("i", "tc-strip-pin");
  const stripBtns = HABS.map(function (h) {
    const b = el("button", "tc-strip-btn");
    b.type = "button";
    b.style.setProperty("--hab", h.color);
    b.append(el("span", "tc-strip-name", h.name), el("span", "tc-strip-cams", ""));
    b.addEventListener("click", function () { travel(h); refocus(); });
    strip.append(b);
    return b;
  });
  strip.append(stripPin);

  const controls = el("div", "dive-controls");
  function ctrl(label, title, cls) {
    const b = el("button", "dive-btn" + (cls ? " " + cls : ""), label);
    b.type = "button";
    if (title) b.title = title;
    controls.append(b);
    return b;
  }
  const bNight = ctrl("🌙 Night falls", "N", "dive-btn-go");
  const bDrop = ctrl("🎥 Drop camera", "C");
  const bUp = ctrl("⤒ Aim up", "Up arrow");
  const bDown = ctrl("⤓ Aim down", "Down arrow");
  const bFlip = ctrl("⇄ Flip", "F");
  const bPick = ctrl("✋ Pick up", "X");
  const bSound = ctrl("🔇 Sound: off");
  const bFull = ctrl("⛶ Full screen");
  left.append(stage, strip, controls);

  const side = el("aside", "dive-side");
  side.setAttribute("aria-label", "Expedition goals and field guide");
  side.append(el("h3", "", "Expedition goals"));
  const goalList = el("ul", "dive-goals");
  const chips = el("div", "tc-chips");
  side.append(goalList, chips);
  const logHead = el("h3", "");
  const logCount = el("span", "dive-log-count", "");
  logHead.append("Field guide ", logCount);
  side.append(logHead, el("p", "dive-side-note", "Catch an animal on camera to unlock its page. Tap a page to read it."));
  const logGrid = el("div", "dive-log");
  side.append(logGrid);
  const resetBtn = el("button", "dive-link", "Start a new expedition");
  resetBtn.type = "button";
  side.append(resetBtn);
  wrap.append(left, side);
  host.append(wrap);
  document.body.append(ghost);
  const card = el("dialog", "dive-card");
  host.append(card);

  /* ---------- state ---------- */
  const saved = Progress.read().animalsActivity || {};
  const ids = new Set(ANIMALS.map((a) => a.id));
  const state = {
    started: false, running: false, mode: "set", time: 0,
    found: new Set((Array.isArray(saved.found) ? saved.found : []).filter((i) => ids.has(i))),
    signs: new Set((Array.isArray(saved.signs) ? saved.signs : []).filter((i) => ids.has(i))),
    visited: new Set(Array.isArray(saved.visited) ? saved.visited : []),
    nights: Number(saved.nights) || 0, sound: Boolean(saved.sound),
    keys: {}, walkTo: null, drag: null, selected: -1, night: null, review: null,
    hab: null, celebrated: false, firstCam: false, firstSign: false
  };
  const bio = { x: 150, face: 1, walk: 0, moving: false };
  const view = { x: 0 };
  const cams = [];
  (Array.isArray(saved.cams) ? saved.cams : []).slice(0, MAX_CAMS).forEach(function (c) {
    if (c && isFinite(c.x)) cams.push(makeCam(Number(c.x), Number(c.t) || 0, c.d < 0 ? -1 : 1));
  });
  let vw = 960, scale = 1;

  function makeCam(x, tilt, dir) {
    x = clamp(x, 40, WORLD_W - 40);
    return { x, tilt: clamp(tilt, -1, 1.2), dir, water: inWater(x), led: 0 };
  }
  function lens(c) { return c.water ? { x: c.x, y: pondBottom(c.x) - 16 } : { x: c.x, y: G - 30 }; }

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
  const sfx = {
    place: function () { tone(520, 0.08, "square", 0.05); setTimeout(function () { tone(780, 0.08, "square", 0.05); }, 70); },
    click: function () { tone(1400, 0.04, "square", 0.03); },
    found: function () { tone(660, 0.12, "triangle", 0.1); setTimeout(function () { tone(990, 0.22, "triangle", 0.1); }, 110); },
    sign: function () { tone(880, 0.1, "sine", 0.07); },
    night: function () { tone(440, 1.2, "sine", 0.06, 220); },
    cricket: function () { tone(4200, 0.03, "square", 0.012); },
    owl: function () { tone(330, 0.25, "sine", 0.06, 300); },
    dawn: function () { tone(523, 0.15, "triangle", 0.06); setTimeout(function () { tone(659, 0.15, "triangle", 0.06); }, 150); setTimeout(function () { tone(784, 0.3, "triangle", 0.06); }, 300); }
  };

  /* ---------- talking and toasts ---------- */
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
  function smallToast(text, ms) { showToast(el("div", "dive-toast-small", text), ms || 2200); }

  /* ---------- goals ---------- */
  const GOALS = [
    { id: "visit", text: "Explore all 5 habitats", done: () => HABS.every((h) => state.visited.has(h.id)) },
    { id: "groups", text: "Catch an animal from all 7 animal groups", done: () => D.groups.every((g) => ANIMALS.some((a) => a.group === g.id && state.found.has(a.id))) },
    { id: "night", text: "Catch a nocturnal (night-active) animal", done: () => ANIMALS.some((a) => a.nocturnal && state.found.has(a.id)) },
    { id: "camo", text: "Film an animal using camouflage", done: () => ANIMALS.some((a) => a.camo && state.found.has(a.id)) },
    { id: "water", text: "Get underwater footage of a fish", done: () => ANIMALS.some((a) => a.water && state.found.has(a.id)) },
    { id: "all", text: "Fill all " + ANIMALS.length + " field-guide pages", done: () => ANIMALS.every((a) => state.found.has(a.id)) }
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
        setTimeout(function () { showToast(t, 3200); }, 3600);
      }
      goalDone[g.id] = ok;
    });
    chips.textContent = "";
    D.groups.forEach(function (g) {
      const got = ANIMALS.some((a) => a.group === g.id && state.found.has(a.id));
      const c = el("span", "tc-chip" + (got ? " is-got" : ""), (got ? "✓ " : "") + g.one);
      c.style.setProperty("--grp", g.color);
      chips.append(c);
    });
    if (GOALS[GOALS.length - 1].done() && announce && !state.celebrated) celebrate();
  }

  /* ---------- field guide ---------- */
  function photoFor(a) { return a.photo && PHOTOS[a.photo] ? PHOTOS[a.photo] : null; }
  function renderGuide() {
    logGrid.textContent = "";
    D.groups.forEach(function (g) {
      const list = ANIMALS.filter((a) => a.group === g.id);
      const head = el("p", "dive-log-zone", g.name);
      head.style.setProperty("--zone", g.color);
      logGrid.append(head);
      const row = el("div", "dive-log-row");
      list.forEach(function (a) {
        const got = state.found.has(a.id);
        const b = el("button", "dive-page" + (got ? " is-found" : ""));
        b.type = "button";
        b.style.setProperty("--zone", g.color);
        const pic = el("span", "dive-page-pic");
        const ph = photoFor(a);
        if (got && ph) {
          const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; img.loading = "lazy";
          pic.append(img);
        } else pic.textContent = got ? "📷" : (state.signs.has(a.id) ? "👣" : "?");
        b.append(pic, el("span", "dive-page-name", got ? a.name : "???"));
        b.setAttribute("aria-label", got ? a.name + ": open field guide page" : "Unknown " + g.one.toLowerCase() + ": show what we know");
        b.addEventListener("click", function () { openCard(a); });
        row.append(b);
      });
      logGrid.append(row);
    });
    logCount.textContent = state.found.size + " / " + ANIMALS.length;
    counter.textContent = "📘 " + state.found.size + " / " + ANIMALS.length;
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
  function timeWords(a) {
    if (a.nocturnal) return "active at night";
    const h = a.time % 24;
    if (h >= 19 || h < 5) return "seen at night";
    if (h < 7) return "seen at dawn";
    return "seen in the daytime";
  }
  function openCard(a) {
    const got = state.found.has(a.id);
    const g = GROUPS[a.group], hab = HABS.find((h) => h.id === a.hab);
    card.textContent = "";
    card.style.setProperty("--zone", g.color);
    const close = el("button", "dive-card-close", "✕");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.addEventListener("click", function () { card.close(); });
    card.append(close);
    if (!got) {
      card.append(el("p", "dive-kicker", g.one + " · " + hab.name + " · not caught yet"), el("h3", "", "Unknown animal"));
      card.append(el("p", "dive-card-clue", state.signs.has(a.id)
        ? "Animal sign: " + a.sign.text
        : "Walk through the " + hab.name.toLowerCase() + " and read the animal signs to learn where this one goes."));
    } else {
      const ph = photoFor(a);
      if (ph) {
        const fig = el("figure", "dive-card-photo");
        const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ph.alt || a.name;
        fig.append(img);
        card.append(fig, credit(ph));
      }
      card.append(el("p", "dive-kicker", g.one + (a.detail ? " (" + a.detail + ")" : "") + " · " + hab.name + " · " + timeWords(a)), el("h3", "", a.name));
      if (a.sci) card.append(el("p", "dive-card-sci", a.sci));
      const ul = el("ul", "dive-card-facts");
      a.facts.forEach(function (f) { ul.append(el("li", "", f)); });
      card.append(ul);
      card.append(el("p", "tc-card-sign", "👣 Sign we found: " + a.sign.text));
      const src = el("p", "dive-card-source");
      let first = true;
      (a.sources || []).forEach(function (sid) {
        const s = SOURCES[sid]; if (!s) return;
        src.append(first ? "Source: " : " · ");
        first = false;
        const l = el("a", "", s.title); l.href = s.url; l.target = "_blank"; l.rel = "noopener";
        src.append(l, " (" + s.publisher + ")");
      });
      card.append(src);
    }
    if (card.showModal) card.showModal(); else card.setAttribute("open", "");
  }
  card.addEventListener("click", function (e) { if (e.target === card) card.close(); });

  function save() {
    Progress.save({ animalsActivity: {
      found: Array.from(state.found), signs: Array.from(state.signs), visited: Array.from(state.visited),
      cams: cams.map((c) => ({ x: Math.round(c.x), t: Math.round(c.tilt * 100) / 100, d: c.dir })),
      nights: state.nights, sound: state.sound } });
  }

  /* ---------- discovery ---------- */
  function discover(a) {
    if (!a || state.found.has(a.id)) return false;
    state.found.add(a.id);
    state.signs.add(a.id);
    save();
    sfx.found();
    flash.classList.remove("is-on"); void flash.offsetWidth; flash.classList.add("is-on");
    const t = el("div", "dive-toast-find");
    const ph = photoFor(a);
    if (ph) { const img = el("img"); img.src = PHOTO_DIR + ph.file; img.alt = ""; t.append(img); }
    const txt = el("div");
    txt.append(el("small", "", "New field-guide page! · " + GROUPS[a.group].one), el("strong", "", a.name), el("span", "", a.facts[0]));
    t.append(txt);
    showToast(t, 4300);
    if (a.say) say(a.say, 4600);
    renderGuide();
    renderGoals(true);
    return true;
  }
  function celebrate() {
    state.celebrated = true;
    const progress = Progress.read();
    Progress.save({ wingChecks: Object.assign({}, progress.wingChecks, { animals: true }) });
    const t = el("div", "dive-toast-goal dive-toast-stamp");
    t.append(el("span", "dive-stamp", "WILDLIFE BIOLOGIST"), el("strong", "", "Expedition complete!"),
      el("small", "", "All " + ANIMALS.length + " field-guide pages are filled. The Wildlife Biologist award is now in your museum collection."));
    setTimeout(function () { showToast(t, 7500); }, 7000);
    setTimeout(function () { say("You did it! Every page of the field guide is filled. That's real wildlife-biologist work!", 6500); }, 4800);
  }

  /* ---------- cameras ---------- */
  function updateBag() {
    const left = MAX_CAMS - cams.length;
    bagText.textContent = left + " left";
    bag.disabled = left <= 0 || state.mode !== "set";
    stripBtns.forEach(function (b, i) {
      const n = cams.filter((c) => habAt(c.x) === HABS[i]).length;
      b.lastChild.textContent = n ? "🎥".repeat(n) : "";
    });
  }
  function nearestSignDir(x) {
    let best = null, bd = 1e9;
    ANIMALS.forEach(function (a) { const d = Math.abs(a.x - x); if (d > 8 && d < bd && d < RANGE) { bd = d; best = a; } });
    return best ? (best.x > x ? 1 : -1) : bio.face;
  }
  function placeCam(x, tilt, dir) {
    if (cams.length >= MAX_CAMS || state.mode !== "set") return null;
    const c = makeCam(x, tilt || 0, dir || nearestSignDir(x));
    cams.push(c);
    state.selected = cams.length - 1;
    sfx.place();
    updateBag(); save();
    if (!state.firstCam) {
      state.firstCam = true;
      say("Camera set! Drag the yellow dot to aim it, or use the Aim buttons. Point it where the animal will be: low for small animals, high for animals that perch.", 6500);
    } else if (c.water) say("Splash! That camera is under the water now. It can only film animals that swim.", 4200);
    else if (cams.length === MAX_CAMS) say("That's all six cameras. When you're happy with them, press Night falls.", 4200);
    return c;
  }
  function removeCam(i) {
    if (i < 0 || i >= cams.length || state.mode !== "set") return;
    cams.splice(i, 1);
    state.selected = cams.length ? Math.min(i, cams.length - 1) : -1;
    sfx.click(); updateBag(); save();
  }
  function selCam() { return cams[state.selected] || null; }
  function tiltSel(d) { const c = selCam(); if (!c || state.mode !== "set") return; c.tilt = clamp(c.tilt + d, -1, 1.2); save(); }
  function flipSel() { const c = selCam(); if (!c || state.mode !== "set") return; c.dir = -c.dir; sfx.click(); save(); }

  /* does camera c see animal a?  catch, near miss (with a hint), or nothing */
  function detect(c, a) {
    if (Boolean(a.water) !== c.water) return null;
    const L = lens(c);
    const ay = animalY(a);
    const dx = (a.x - L.x) * c.dir;
    if (dx < 10) return null;
    const dist = Math.hypot(dx, L.y - ay);
    const maxR = a.near || (c.water ? WATER_RANGE : RANGE);
    const ang = Math.atan2(L.y - ay, dx);
    const diff = ang - c.tilt;
    if (dist <= maxR && Math.abs(diff) <= HALF) return { kind: "catch" };
    if (Math.abs(diff) <= HALF && dist <= maxR * 1.8) return { kind: "miss", hint: "far" };
    if (dist <= maxR * 1.15 && Math.abs(diff) <= HALF * 3) return { kind: "miss", hint: diff > 0 ? "higher" : "lower" };
    return null;
  }

  /* ---------- habitats, signs, travel ---------- */
  function travel(h) {
    if (state.mode !== "set") return;
    bio.x = (h.x0 + h.x1) / 2 - 300;
    if (h.id === "forest") bio.x = 150;
    view.x = clamp(bio.x - vw * 0.4, 0, WORLD_W - vw);
    state.walkTo = null;
  }
  function checkArea() {
    const h = habAt(bio.x);
    if (state.hab !== h.id) {
      state.hab = h.id;
      habTag.textContent = h.name;
      habTag.style.background = h.color;
      if (!state.visited.has(h.id)) {
        state.visited.add(h.id);
        save();
        if (state.started) say(h.say, 5200);
        renderGoals(true);
      }
    }
    ANIMALS.forEach(function (a) {
      if (state.signs.has(a.id) || Math.abs(bio.x - a.x) > 60) return;
      state.signs.add(a.id);
      save();
      sfx.sign();
      const t = el("div", "dive-toast-goal tc-toast-sign");
      t.append(el("small", "", "👣 Animal sign · " + habAt(a.x).name), el("strong", "", a.sign.text));
      showToast(t, 4600);
      if (!state.firstSign) {
        state.firstSign = true;
        setTimeout(function () { say("Good eye! Animal signs show where animals go. Set a camera near this spot, aimed at it.", 5200); }, 400);
      }
      renderGuide();
    });
  }

  /* ---------- night ---------- */
  const NIGHT_LEN = reduced ? 3.5 : 11;
  const H0 = 19, H1 = 36;
  function hourToP(h) { return (h - H0) / (H1 - H0); }
  function fmtHour(h) {
    let hh = Math.floor(h) % 24, mm = Math.floor((h % 1) * 60);
    const ap = hh >= 12 ? "PM" : "AM";
    hh = hh % 12; if (hh === 0) hh = 12;
    return hh + ":" + String(mm).padStart(2, "0") + " " + ap;
  }
  function nightFalls() {
    if (state.mode !== "set" || !state.started) return;
    if (!cams.length) { say("Set out at least one camera first. Drag one from the camera bag in the corner.", 4200); return; }
    state.mode = "night";
    state.walkTo = null; state.drag = null; state.keys = {};
    const results = cams.map(function (c, i) {
      const list = [];
      ANIMALS.forEach(function (a) { const r = detect(c, a); if (r) list.push({ a, kind: r.kind, hint: r.hint, cam: i }); });
      return list;
    });
    const flashes = [];
    results.forEach((list) => list.forEach((r) => { if (r.kind === "catch") flashes.push({ cam: r.cam, p: hourToP(r.a.time), done: false }); }));
    state.night = { p: 0, results, flashes, chirp: 0 };
    sfx.night();
    say("Night falls... Let's see who comes out. Watch for the camera lights!", 3800);
    setControls();
  }
  function updateNight(dt) {
    const n = state.night;
    n.p += dt / NIGHT_LEN;
    const h = H0 + (H1 - H0) * Math.min(1, n.p);
    clockTag.textContent = "Night " + (state.nights + 1) + " · " + fmtHour(h);
    n.flashes.forEach(function (f) { if (!f.done && n.p >= f.p) { f.done = true; cams[f.cam].led = 1; sfx.click(); } });
    n.chirp -= dt;
    if (n.chirp <= 0 && h > 20.5 && h < 29) { n.chirp = 0.4 + Math.random() * 0.6; sfx.cricket(); }
    if (!n.dawn && h >= 30) { n.dawn = true; sfx.dawn(); }
    if (n.p >= 1) startReview();
  }

  /* ---------- review the footage ---------- */
  const EV = 3.6;
  const GAGS = {
    raccoon: "Ha! A raccoon ran off with the bait. Not what we were aiming for...",
    moth: "Four hours of footage... of one moth. Move this camera closer to an animal sign.",
    nothing: "Nothing but waving plants all night. Read the signs nearby to pick a better spot.",
    leaf: "A falling leaf set off the motion sensor. Try aiming at an animal sign.",
    tumbleweed: "Just a tumbleweed rolling by. Look for tracks before you set a camera.",
    snow: "The only thing that moved was blowing snow. Try a spot near some tracks.",
    bubbles: "Just bubbles down there. Fish like to stay near their nests."
  };
  const HINTS = {
    higher: "Almost! Something moved across the top of the picture. Tilt this camera up.",
    lower: "So close! Something crept by along the very bottom of the frame. Aim this camera lower.",
    far: "There's a tiny blur way off in the distance. Move this camera closer."
  };
  function gagFor(c) {
    const h = habAt(c.x).id;
    const r = Math.random();
    if (c.water) return r < 0.5 ? "bubbles" : "nothing";
    if (h === "forest" || h === "pond") return r < 0.45 ? "raccoon" : r < 0.75 ? "moth" : (h === "forest" ? "leaf" : "nothing");
    if (h === "grassland") return r < 0.5 ? "moth" : "nothing";
    if (h === "desert") return r < 0.5 ? "tumbleweed" : r < 0.75 ? "moth" : "nothing";
    return r < 0.6 ? "snow" : "nothing";
  }
  function startReview() {
    const n = state.night;
    const order = cams.map((c, i) => i).sort((a, b) => cams[a].x - cams[b].x);
    const clips = order.map(function (i) {
      const c = cams[i];
      const list = n.results[i];
      let events = list.filter((r) => r.kind === "catch").sort((a, b) => a.a.time - b.a.time)
        .map((r) => ({ type: "catch", a: r.a, hour: r.a.time }));
      if (!events.length) {
        const miss = list.find((r) => r.kind === "miss" && !state.found.has(r.a.id)) || list.find((r) => r.kind === "miss");
        if (miss) events = [{ type: "miss", a: miss.a, hint: miss.hint, hour: miss.a.time }];
      }
      if (!events.length) events = [{ type: "gag", gag: gagFor(c), hour: 21 + Math.random() * 7 }];
      return { cam: i, num: i + 1, c: { x: c.x, tilt: c.tilt, dir: c.dir, water: c.water }, hab: habAt(c.x), events, t: 0, hold: 0 };
    });
    state.mode = "review";
    state.review = { clips, i: 0, newCount: 0, sx: Math.random() };
    reviewBar.hidden = false;
    clockTag.textContent = "Reviewing footage";
    showClip(0);
    setControls();
  }
  function showClip(i) {
    const R = state.review;
    R.i = clamp(i, 0, R.clips.length - 1);
    const clip = R.clips[R.i];
    clip.t = 0; clip.hold = 0;
    clip.events.forEach((e) => { e.said = false; });
    rLabel.textContent = "Camera " + clip.num + " · " + clip.hab.name + " · clip " + (R.i + 1) + " of " + R.clips.length;
    rPrev.disabled = R.i === 0;
    rNext.textContent = R.i === R.clips.length - 1 ? "Back to camp ✓" : "Next ▶";
  }
  function endReview() {
    const R = state.review;
    state.nights++;
    state.mode = "set";
    state.review = null;
    state.night = null;
    reviewBar.hidden = true;
    cams.forEach((c) => { c.led = 0; });
    clockTag.textContent = "Day " + (state.nights + 1) + " · Afternoon";
    save();
    setControls();
    const left = ANIMALS.length - state.found.size;
    if (left > 0) {
      say(R.newCount ? "Great night: " + R.newCount + " new animal" + (R.newCount > 1 ? "s" : "") + "! " + left + " still to find. Move the cameras that missed, then try another night."
        : "No new animals last night. Read more signs and try new spots and angles. You've got this!", 6200);
    }
  }
  function updateReview(dt) {
    const R = state.review;
    const clip = R.clips[R.i];
    const total = clip.events.length * EV;
    clip.t = Math.min(total, clip.t + dt);
    const k = Math.min(clip.events.length - 1, Math.floor(clip.t / EV));
    const ev = clip.events[k], local = clip.t - k * EV;
    if (!ev.said && local > 0.9) {
      ev.said = true;
      if (ev.type === "catch") {
        if (discover(ev.a)) { R.newCount++; ev.isNew = true; }
      } else if (ev.type === "miss") {
        say(HINTS[ev.hint], 5200);
      } else if (ev.gag === "raccoon") {
        if (discover(BY_ID.raccoon)) { R.newCount++; setTimeout(function () { say(GAGS.raccoon + " But it still counts for the field guide!", 5200); }, 4700); }
        else say(GAGS.raccoon + " Try aiming at a spot with animal signs.", 5200);
      } else say(GAGS[ev.gag], 5200);
    }
    if (clip.t >= total) {
      clip.hold += dt;
      if (clip.hold > 1.6 && R.i < R.clips.length - 1 && !reduced) showClip(R.i + 1);
    }
  }

  /* ---------- controls state ---------- */
  function setControls() {
    const setMode = state.mode === "set";
    [bDrop, bUp, bDown, bFlip, bPick].forEach((b) => { b.disabled = !setMode; });
    bNight.disabled = !setMode;
    stripBtns.forEach((b) => { b.disabled = !setMode; });
    updateBag();
  }
  function setSound(on) {
    state.sound = on;
    bSound.textContent = on ? "🔊 Sound: on" : "🔇 Sound: off";
    bSound.setAttribute("aria-pressed", String(on));
    save();
  }

  /* ---------- input ---------- */
  function refocus() { canvas.focus({ preventScroll: true }); }
  stage.addEventListener("keydown", function (e) {
    if (!state.started || (e.target.closest && e.target.closest("button"))) return;
    const k = e.key;
    if (state.mode === "review") {
      if (k === "ArrowRight" || k === " " || k === "Enter") { e.preventDefault(); rNext.click(); }
      else if (k === "ArrowLeft") { e.preventDefault(); rPrev.click(); }
      return;
    }
    if (state.mode !== "set") return;
    if (k === "ArrowLeft" || k === "a" || k === "A") { state.keys.l = true; state.tap = { dir: -1, until: state.time + 0.12 }; e.preventDefault(); }
    else if (k === "ArrowRight" || k === "d" || k === "D") { state.keys.r = true; state.tap = { dir: 1, until: state.time + 0.12 }; e.preventDefault(); }
    else if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); tiltSel(0.08); }
    else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); tiltSel(-0.08); }
    else if (k === "c" || k === "C") { placeCam(bio.x + bio.face * 20, 0, bio.face); }
    else if (k === "f" || k === "F") flipSel();
    else if (k === "x" || k === "X" || k === "Delete" || k === "Backspace") { e.preventDefault(); removeCam(state.selected); }
    else if (k === "n" || k === "N") nightFalls();
    else if (k === "Tab" && cams.length && e.target === canvas && !e.shiftKey && state.selected < cams.length - 1) { e.preventDefault(); state.selected++; }
  });
  stage.addEventListener("keyup", function (e) {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") state.keys.l = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") state.keys.r = false;
  });
  canvas.addEventListener("blur", function () { state.keys = {}; });
  function toWorld(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return { x: view.x + (clientX - r.left) / r.width * vw, y: (clientY - r.top) / r.height * VH, r };
  }
  function handlePos(c) {
    const L = lens(c);
    return { x: L.x + Math.cos(c.tilt) * 96 * c.dir, y: L.y - Math.sin(c.tilt) * 96 };
  }
  canvas.addEventListener("pointerdown", function (e) {
    if (!state.started || state.mode !== "set") return;
    refocus();
    const p = toWorld(e.clientX, e.clientY);
    const tol = e.pointerType === "touch" ? 30 : 20;
    const sc = selCam();
    let hit = null;
    if (sc) { const hp = handlePos(sc); if (Math.hypot(p.x - hp.x, p.y - hp.y) < tol) hit = { type: "aim", i: state.selected }; }
    if (!hit) {
      cams.forEach(function (c, i) {
        const L = lens(c);
        if (Math.abs(p.x - c.x) < tol && p.y > L.y - 22 && p.y < L.y + 40) hit = { type: "move", i };
      });
    }
    if (hit) {
      state.selected = hit.i;
      state.drag = hit;
      sfx.click();
    } else state.walkTo = p.x;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  canvas.addEventListener("pointermove", function (e) {
    if (state.mode !== "set") return;
    const p = toWorld(e.clientX, e.clientY);
    const d = state.drag;
    if (d && cams[d.i]) {
      const c = cams[d.i];
      if (d.type === "move") { c.x = clamp(p.x, 40, WORLD_W - 40); c.water = inWater(c.x); }
      else {
        const L = lens(c);
        const dx = p.x - L.x;
        if (Math.abs(dx) > 6) c.dir = dx > 0 ? 1 : -1;
        c.tilt = clamp(Math.atan2(L.y - p.y, Math.max(6, Math.abs(dx))), -1, 1.2);
      }
    } else if (state.walkTo != null) state.walkTo = p.x;
  });
  ["pointerup", "pointercancel"].forEach(function (t) {
    canvas.addEventListener(t, function () {
      if (state.drag) {
        const c = cams[state.drag.i];
        if (c && state.drag.type === "move" && c.water && !state.saidWater) { state.saidWater = true; say("Splash! That camera is under the water now. It can only film animals that swim.", 4200); }
        save();
      }
      state.drag = null; state.walkTo = null;
    });
  });

  /* drag a camera out of the bag */
  let bagDrag = null;
  bag.addEventListener("pointerdown", function (e) {
    if (!state.started || bag.disabled) return;
    e.preventDefault();
    bagDrag = { x0: e.clientX, y0: e.clientY, moved: false };
    try { bag.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  bag.addEventListener("pointermove", function (e) {
    if (!bagDrag) return;
    if (Math.hypot(e.clientX - bagDrag.x0, e.clientY - bagDrag.y0) > 8) bagDrag.moved = true;
    if (bagDrag.moved) {
      ghost.hidden = false;
      ghost.style.left = e.clientX + "px";
      ghost.style.top = e.clientY + "px";
    }
  });
  function endBag(e, cancel) {
    if (!bagDrag) return;
    const moved = bagDrag.moved;
    bagDrag = null;
    ghost.hidden = true;
    if (cancel) return;
    if (!moved) { placeCam(bio.x + bio.face * 20, 0, bio.face); refocus(); return; }
    const r = canvas.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      placeCam(toWorld(e.clientX, e.clientY).x);
      refocus();
    }
  }
  bag.addEventListener("pointerup", function (e) { endBag(e, false); });
  bag.addEventListener("pointercancel", function (e) { endBag(e, true); });
  bag.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); placeCam(bio.x + bio.face * 20, 0, bio.face); } });

  startBtn.addEventListener("click", function () {
    state.started = true;
    start.hidden = true;
    refocus();
    say(state.found.size ? "Welcome back to the expedition! Your cameras are right where you left them."
      : "Welcome to the expedition! Walk with the arrow keys and read the animal signs. Then drag a camera from the bag up top.", 6000);
    loop();
  });
  bNight.addEventListener("click", function () { nightFalls(); refocus(); });
  bDrop.addEventListener("click", function () { placeCam(bio.x + bio.face * 20, 0, bio.face); refocus(); });
  bUp.addEventListener("click", function () { tiltSel(0.12); refocus(); });
  bDown.addEventListener("click", function () { tiltSel(-0.12); refocus(); });
  bFlip.addEventListener("click", function () { flipSel(); refocus(); });
  bPick.addEventListener("click", function () { removeCam(state.selected); refocus(); });
  rPrev.addEventListener("click", function () { if (state.review) showClip(state.review.i - 1); refocus(); });
  rNext.addEventListener("click", function () {
    const R = state.review; if (!R) return;
    if (R.i < R.clips.length - 1) showClip(R.i + 1); else endReview();
    refocus();
  });
  bSound.addEventListener("click", function () { setSound(!state.sound); if (state.sound) sfx.found(); refocus(); });
  bFull.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (stage.requestFullscreen) stage.requestFullscreen().then(refocus).catch(function () {});
  });
  document.addEventListener("fullscreenchange", function () { setTimeout(resize, 60); });
  resetBtn.addEventListener("click", function () {
    if (!window.confirm("Clear your field guide and start a new expedition?")) return;
    state.found.clear(); state.signs.clear(); state.visited.clear();
    state.nights = 0; state.celebrated = false; state.hab = null;
    cams.length = 0; state.selected = -1;
    Object.keys(goalDone).forEach(function (k) { delete goalDone[k]; });
    if (state.mode !== "set") { state.mode = "set"; state.review = null; state.night = null; reviewBar.hidden = true; }
    bio.x = 150; view.x = 0;
    clockTag.textContent = "Day 1 · Afternoon";
    save(); renderGuide(); renderGoals(false); setControls(); checkArea();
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
    view.x = clamp(view.x, 0, WORLD_W - vw);
    if (!state.running) draw();
  }
  window.addEventListener("resize", resize);

  /* ---------- update ---------- */
  let pinX = -1;
  function update(dt) {
    state.time += dt;
    cams.forEach((c) => { c.led = Math.max(0, c.led - dt * 0.7); });
    if (state.mode === "night") { updateNight(dt); }
    else if (state.mode === "review") { updateReview(dt); }
    else {
      let ax = (state.keys.r ? 1 : 0) - (state.keys.l ? 1 : 0);
      if (!ax && state.tap && state.tap.until > state.time) ax = state.tap.dir;
      if (state.walkTo != null && Math.abs(state.walkTo - bio.x) > 8) ax = state.walkTo > bio.x ? 1 : -1;
      bio.moving = ax !== 0;
      if (ax) {
        bio.face = ax;
        bio.x = clamp(bio.x + ax * 230 * dt, 30, WORLD_W - 30);
        bio.walk += dt * 9;
      }
      checkArea();
    }
    const target = clamp(bio.x - vw * (bio.face > 0 ? 0.38 : 0.62), 0, WORLD_W - vw);
    if (state.mode === "set") view.x += (target - view.x) * Math.min(1, dt * 4);
    const px = Math.round(bio.x / WORLD_W * 1000) / 10;
    if (px !== pinX) { pinX = px; stripPin.style.left = px + "%"; }
  }

  /* ======================================================================
     DRAWING
     ====================================================================== */
  function mix(a, b, f) { return a.map((v, i) => Math.round(v + (b[i] - v) * f)); }
  function rgb(c) { return "rgb(" + c.join(",") + ")"; }
  const SKY = [[12, [104, 176, 228], [206, 233, 247]], [18, [96, 160, 220], [236, 222, 190]], [19.2, [70, 104, 170], [255, 176, 110]],
    [20.5, [28, 36, 82], [96, 74, 120]], [22, [6, 10, 32], [16, 26, 58]], [28.6, [6, 10, 32], [16, 26, 58]],
    [29.8, [40, 56, 110], [232, 150, 120]], [31.2, [100, 170, 226], [255, 226, 176]], [33, [104, 176, 228], [206, 233, 247]], [37, [104, 176, 228], [206, 233, 247]]];
  function skyAt(h) {
    for (let i = 1; i < SKY.length; i++) {
      if (h <= SKY[i][0]) {
        const a = SKY[i - 1], b = SKY[i], f = (h - a[0]) / (b[0] - a[0]);
        return [mix(a[1], b[1], f), mix(a[2], b[2], f)];
      }
    }
    return [SKY[0][1], SKY[0][2]];
  }
  function darkAt(h) {
    if (h < 19.4) return 0;
    if (h < 21) return (h - 19.4) / 1.6;
    if (h < 28.8) return 1;
    if (h < 30.8) return 1 - (h - 28.8) / 2;
    return 0;
  }
  function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); c.fill(); }
  function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fill(); }
  function line(c, x1, y1, x2, y2, w) { c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }

  /* ---- sky ---- */
  function drawSky(h) {
    const s = skyAt(h);
    const g = ctx.createLinearGradient(0, 0, 0, G);
    g.addColorStop(0, rgb(s[0])); g.addColorStop(1, rgb(s[1]));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, vw, VH);
    const dk = darkAt(h);
    if (dk > 0.05) {
      stars.forEach(function (st) {
        ctx.globalAlpha = dk * (0.55 + 0.45 * Math.sin(state.time * 2 + st.p));
        ctx.fillStyle = "#fff";
        ctx.fillRect(st.x * vw, st.y * VH, st.s, st.s);
      });
      ctx.globalAlpha = 1;
    }
    // sun and moon
    if (h < 20) {
      const f = clamp((h - 16) / 4, 0, 1);
      sun(vw * 0.8, VH * 0.18 + f * (G - VH * 0.12));
    } else if (h > 29.4) {
      const f = clamp((h - 29.4) / 4.5, 0, 1);
      sun(vw * 0.18 + f * vw * 0.12, G + 30 - f * (G - VH * 0.1));
    }
    if (h > 20.3 && h < 29.6) {
      const f = (h - 20.3) / 9.3;
      const mx = vw * (0.1 + 0.8 * f), my = VH * (0.42 - Math.sin(Math.PI * f) * 0.3);
      ctx.fillStyle = "rgba(255,250,220,.18)"; circ(ctx, mx, my, 30);
      ctx.fillStyle = "#fbf6dc"; circ(ctx, mx, my, 17);
      ctx.fillStyle = rgb(skyAt(h)[0]); circ(ctx, mx + 7, my - 4, 14);
    }
    ctx.fillStyle = dk > 0.5 ? "rgba(200,210,255,.06)" : "rgba(255,255,255,.75)";
    clouds.forEach(function (cl) {
      const x = ((cl.x - view.x * 0.25) % 3000 + 3000) % 3000 - 300;
      if (x < -200 || x > vw + 200) return;
      ell(ctx, x, cl.y, 50 * cl.s, 16 * cl.s); ell(ctx, x + 30 * cl.s, cl.y - 9 * cl.s, 32 * cl.s, 16 * cl.s); ell(ctx, x - 34 * cl.s, cl.y + 3, 30 * cl.s, 12 * cl.s);
    });
  }
  function sun(x, y) {
    const g = ctx.createRadialGradient(x, y, 4, x, y, 70);
    g.addColorStop(0, "rgba(255,240,180,.95)"); g.addColorStop(0.3, "rgba(255,210,120,.55)"); g.addColorStop(1, "rgba(255,200,120,0)");
    ctx.fillStyle = g; circ(ctx, x, y, 70);
    ctx.fillStyle = "#fff3c4"; circ(ctx, x, y, 20);
  }

  /* ---- far scenery and ground ---- */
  const FAR = { forest: "#3f6f43", pond: "#4f7d4b", grassland: "#93a65a", desert: "#c98b54", arctic: "#c9dcec" };
  const TOP = { forest: [76, 122, 53], pond: [95, 143, 58], grassland: [167, 179, 71], desert: [227, 196, 138], arctic: [244, 248, 252] };
  const SOIL = { forest: [91, 70, 48], pond: [107, 90, 62], grassland: [138, 111, 60], desert: [210, 168, 104], arctic: [214, 228, 240] };
  function drawFar(x0, x1) {
    HABS.forEach(function (h) {
      if (h.x1 < x0 || h.x0 > x1) return;
      ctx.fillStyle = FAR[h.id];
      ctx.beginPath();
      ctx.moveTo(h.x0, G);
      for (let x = h.x0; x <= h.x1; x += 20) {
        let y;
        if (h.id === "forest") y = G - 120 - Math.abs(Math.sin(x * 0.05)) * 26 - Math.sin(x * 0.013) * 12;
        else if (h.id === "pond") y = G - 80 - Math.abs(Math.sin(x * 0.04)) * 20;
        else if (h.id === "grassland") y = G - 40 - Math.sin(x * 0.006) * 18;
        else if (h.id === "desert") y = G - 60 - (Math.sin(x * 0.004) > 0.3 ? 70 : 0) - Math.sin(x * 0.02) * 4;
        else y = G - 110 - Math.abs(((x * 0.012) % 2) - 1) * 90;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(h.x1, G);
      ctx.closePath();
      ctx.fill();
      if (h.id === "arctic") {
        ctx.fillStyle = "#fff";
        for (let x = h.x0 + 83; x < h.x1; x += 167) { ctx.beginPath(); ctx.moveTo(x - 20, G - 182); ctx.lineTo(x, G - 200); ctx.lineTo(x + 20, G - 182); ctx.fill(); }
      }
    });
  }
  function drawGround(x0, x1) {
    HABS.forEach(function (h, i) {
      if (h.x1 < x0 || h.x0 > x1) return;
      ctx.fillStyle = rgb(SOIL[h.id]); ctx.fillRect(h.x0, G, h.x1 - h.x0, VH - G + 10);
      ctx.fillStyle = rgb(TOP[h.id]); ctx.fillRect(h.x0, G - 3, h.x1 - h.x0, 12);
      const nx = HABS[i + 1];
      if (nx) {
        const gr = ctx.createLinearGradient(h.x1 - 90, 0, h.x1 + 90, 0);
        gr.addColorStop(0, rgb(SOIL[h.id])); gr.addColorStop(1, rgb(SOIL[nx.id]));
        ctx.fillStyle = gr; ctx.fillRect(h.x1 - 90, G + 9, 180, VH - G);
        const gt = ctx.createLinearGradient(h.x1 - 90, 0, h.x1 + 90, 0);
        gt.addColorStop(0, rgb(TOP[h.id])); gt.addColorStop(1, rgb(TOP[nx.id]));
        ctx.fillStyle = gt; ctx.fillRect(h.x1 - 90, G - 3, 180, 12);
      }
    });
    if (x1 > 5650) { // sea ice
      ctx.fillStyle = "#cfe3f1"; ctx.fillRect(5650, G - 3, 350, VH - G + 6);
      ctx.strokeStyle = "#9cc0db"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(5700, G + 20); ctx.lineTo(5760, G + 40); ctx.lineTo(5830, G + 30); ctx.lineTo(5920, G + 70); ctx.stroke();
    }
  }
  function drawPond() {
    ctx.fillStyle = "#6b5a3e";
    ctx.beginPath(); ctx.moveTo(POND[0] - 10, G);
    for (let x = POND[0] - 10; x <= POND[1] + 10; x += 10) ctx.lineTo(x, pondBottom(x) + 6);
    ctx.lineTo(POND[1] + 10, G); ctx.fill();
    const g = ctx.createLinearGradient(0, G, 0, G + 80);
    g.addColorStop(0, "rgba(64,150,190,.92)"); g.addColorStop(1, "rgba(20,70,110,.95)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(POND[0], G);
    for (let x = POND[0]; x <= POND[1]; x += 10) ctx.lineTo(x, pondBottom(x));
    ctx.lineTo(POND[1], G); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = POND[0] + 4; x <= POND[1] - 4; x += 8) ctx.lineTo(x, G + Math.sin(x * 0.08 + state.time * 2) * 1.5);
    ctx.stroke();
  }
  function drawDecor(x0, x1, back) {
    decor.forEach(function (d) {
      if (d.x < x0 - 80 || d.x > x1 + 80) return;
      if (Boolean(d.back) !== back && d.k === "tree") return;
      if (back && d.k !== "tree") return;
      const x = d.x;
      if (d.k === "tree") {
        ctx.fillStyle = d.back ? "#4d3a28" : "#5a4330";
        ctx.fillRect(x - 7, G - d.h, 14, d.h);
        ctx.fillStyle = d.back ? "#356a3a" : (d.s < 0.5 ? "#2f6b34" : "#3a7d3c");
        circ(ctx, x, G - d.h, d.r); circ(ctx, x - d.r * 0.7, G - d.h + d.r * 0.4, d.r * 0.75); circ(ctx, x + d.r * 0.7, G - d.h + d.r * 0.35, d.r * 0.8);
      } else if (d.k === "reed") {
        ctx.strokeStyle = "#5d7d34";
        for (let i = -2; i <= 2; i++) line(ctx, x + i * 3, G, x + i * 5 + Math.sin(state.time + d.s * 6) * 2, G - 34 - d.s * 20, 2);
        ctx.fillStyle = "#6b4b2a"; ell(ctx, x + 3, G - 44 - d.s * 18, 2.5, 7);
      } else if (d.k === "bush") {
        ctx.fillStyle = "#4f8a3c"; circ(ctx, x, G - 10, 16); circ(ctx, x + 12, G - 6, 11); circ(ctx, x - 12, G - 6, 11);
      } else if (d.k === "lily") {
        ctx.fillStyle = "#4f9a3a"; ell(ctx, x, G + 1, 12, 3.5);
        if (d.s > 0.6) { ctx.fillStyle = "#f6c6dc"; circ(ctx, x + 3, G - 1, 3); }
      } else if (d.k === "grass") {
        ctx.strokeStyle = d.s < 0.5 ? "#8a9a3a" : "#9fb14a";
        const sw = Math.sin(state.time * 1.6 + x * 0.05) * 3;
        for (let i = -2; i <= 2; i++) line(ctx, x + i * 2, G, x + i * 4 + sw, G - 18 - d.s * 16 - Math.abs(i) * -2, 1.6);
      } else if (d.k === "cactus") {
        ctx.fillStyle = "#4f8a4a";
        const hh = 40 + d.s * 50;
        ctx.fillRect(x - 6, G - hh, 12, hh); circ(ctx, x, G - hh, 6);
        ctx.fillRect(x - 18, G - hh * 0.6, 6, hh * 0.3); ctx.fillRect(x - 18, G - hh * 0.6, 14, 6); circ(ctx, x - 15, G - hh * 0.6, 3);
        ctx.fillRect(x + 12, G - hh * 0.75, 6, hh * 0.35); ctx.fillRect(x + 4, G - hh * 0.45, 14, 6); circ(ctx, x + 15, G - hh * 0.75, 3);
      } else if (d.k === "rock") {
        ctx.fillStyle = "#a9774a"; ell(ctx, x, G - 6, 16 + d.s * 10, 10);
      } else if (d.k === "drift") {
        ctx.fillStyle = "#ffffff"; ell(ctx, x, G - 4, 40 + d.s * 30, 12);
      } else if (d.k === "boulder") {
        ctx.fillStyle = "#7b8794"; ell(ctx, x, G - 12, 20 + d.s * 10, 15);
        ctx.fillStyle = "#fff"; ell(ctx, x - 2, G - 24 - d.s * 2, 16 + d.s * 6, 6);
      }
    });
  }

  /* ---- animal-sign props ---- */
  function prints(x, y, n, step, kind, col) {
    ctx.fillStyle = col || "rgba(60,40,20,.55)";
    for (let i = 0; i < n; i++) {
      const px = x + i * step, py = y + (i % 2 ? 4 : -2);
      if (kind === "x") {
        ctx.strokeStyle = col || "rgba(90,60,30,.6)";
        line(ctx, px - 4, py - 3, px + 4, py + 3, 1.6); line(ctx, px - 4, py + 3, px + 4, py - 3, 1.6);
      } else if (kind === "hand") {
        ell(ctx, px, py, 3, 2.4);
        for (let k = 0; k < 5; k++) circ(ctx, px - 3 + k * 1.5, py - 3.5, 0.9);
      } else if (kind === "big") {
        ell(ctx, px, py, 8, 5);
        for (let k = 0; k < 4; k++) circ(ctx, px - 6 + k * 4, py - 6, 2);
      } else if (kind === "bird") {
        ctx.strokeStyle = col || "rgba(60,40,20,.6)";
        line(ctx, px, py, px + 7, py - 4, 1.4); line(ctx, px, py, px + 7, py + 4, 1.4); line(ctx, px, py, px + 8, py, 1.4); line(ctx, px, py, px - 4, py, 1.4);
      } else { ell(ctx, px, py, 2.4, 1.6); }
    }
  }
  function drawSign(a) {
    const x = a.x;
    switch (a.sign.kind) {
      case "trail":
        ctx.fillStyle = "rgba(170,140,90,.6)"; ell(ctx, x, G + 4, 70, 5);
        ctx.fillStyle = "#6d5136"; ctx.fillRect(x + 40, G - 60, 6, 60);
        ctx.fillStyle = "#d9c49a"; ctx.fillRect(x + 40, G - 38, 6, 16);
        ctx.fillStyle = "#4a8a3c"; circ(ctx, x + 43, G - 64, 13);
        break;
      case "trash":
        ctx.fillStyle = "#7d8790"; ctx.save(); ctx.translate(x - 20, G - 8); ctx.rotate(-1.35); ctx.fillRect(-12, -9, 24, 18); ctx.restore();
        ctx.fillStyle = "#9aa3ab"; ell(ctx, x + 4, G - 2, 10, 4);
        ctx.fillStyle = "#c9b28a"; ctx.fillRect(x + 12, G - 4, 8, 4); ctx.fillStyle = "#e05a3c"; ctx.fillRect(x - 2, G - 3, 6, 3);
        prints(x + 26, G + 4, 4, 11, "hand");
        // tent
        ctx.fillStyle = "#d9773a"; ctx.beginPath(); ctx.moveTo(x - 95, G); ctx.lineTo(x - 65, G - 42); ctx.lineTo(x - 35, G); ctx.fill();
        ctx.fillStyle = "#8a4320"; ctx.beginPath(); ctx.moveTo(x - 70, G); ctx.lineTo(x - 65, G - 30); ctx.lineTo(x - 60, G); ctx.fill();
        break;
      case "feather": {
        ctx.fillStyle = "#5a4330"; ctx.fillRect(x - 70, G - 240, 22, 240);
        ctx.fillStyle = "#5a4330"; ctx.save(); ctx.translate(x - 50, G - 168); ctx.rotate(-0.08); ctx.fillRect(0, -5, 78, 9); ctx.restore();
        ctx.fillStyle = "#2f6b34"; circ(ctx, x - 60, G - 250, 52); circ(ctx, x - 108, G - 220, 38); circ(ctx, x - 12, G - 226, 40);
        ctx.save(); ctx.translate(x - 30, G - 3); ctx.rotate(-0.3);
        ctx.fillStyle = "#b08a5c"; ell(ctx, 0, 0, 11, 3); ctx.strokeStyle = "#5a4024"; line(ctx, -12, 0, 12, 0, 1);
        ctx.restore();
        break;
      }
      case "hollow":
        ctx.fillStyle = "#6a5440"; ctx.fillRect(x - 32, G - 205, 26, 205);
        ctx.fillStyle = "#2a1c12"; ell(ctx, x - 19, G - 168, 6, 10);
        ctx.strokeStyle = "#6a5440"; line(ctx, x - 10, G - 196, x + 16, G - 214, 5);
        break;
      case "slime":
        ctx.fillStyle = "#6d5136"; ctx.save(); ctx.translate(x, G - 8); ctx.fillRect(-55, -9, 110, 18); ctx.restore();
        ctx.fillStyle = "#8a6a48"; ell(ctx, x + 55, G - 8, 5, 9);
        ctx.strokeStyle = "rgba(230,240,255,.85)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x - 50, G - 17); ctx.bezierCurveTo(x - 20, G - 20, x, G - 15, x + 40, G - 18); ctx.stroke();
        break;
      case "calls": {
        ctx.fillStyle = "#6f7b6a"; ell(ctx, x + 10, G - 4, 18, 7);
        const t = (state.time % 1.6) / 1.6;
        ctx.strokeStyle = "rgba(255,255,255," + (0.8 - t * 0.8) + ")"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + 10, G - 12, 8 + t * 26, -2.4, -0.7); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = "700 11px Nunito Sans, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("jug-o-rum!", x + 10, G - 46 + Math.sin(state.time * 3) * 2);
        break;
      }
      case "bigprints": prints(x - 20, G + 6, 4, 14, "bird"); break;
      case "nest":
        ctx.fillStyle = "rgba(230,210,160,.75)"; ell(ctx, x, pondBottom(x) - 2, 26, 5);
        ctx.fillStyle = "rgba(120,100,60,.8)"; ell(ctx, x, pondBottom(x) - 2, 14, 2.5);
        break;
      case "stumps":
        [[-26, 18], [6, 26], [34, 14]].forEach(function (s) {
          const sx = x + s[0];
          ctx.fillStyle = "#8a6a44"; ctx.beginPath(); ctx.moveTo(sx - 7, G); ctx.lineTo(sx - 7, G - s[1] + 6); ctx.lineTo(sx, G - s[1] - 4); ctx.lineTo(sx + 7, G - s[1] + 6); ctx.lineTo(sx + 7, G); ctx.fill();
          ctx.fillStyle = "#e4c48e"; ctx.beginPath(); ctx.moveTo(sx - 5, G - s[1] + 5); ctx.lineTo(sx, G - s[1] - 2); ctx.lineTo(sx + 5, G - s[1] + 5); ctx.fill();
        });
        ctx.fillStyle = "#e4c48e"; for (let i = 0; i < 6; i++) ell(ctx, x - 30 + i * 13, G + 3, 3, 1.4);
        break;
      case "mounds":
        [-40, 30].forEach(function (o) {
          ctx.fillStyle = "#9a7444"; ctx.beginPath(); ctx.moveTo(x + o - 22, G + 2); ctx.quadraticCurveTo(x + o, G - 22, x + o + 22, G + 2); ctx.fill();
          ctx.fillStyle = "#2c1d10"; ell(ctx, x + o, G - 9, 6, 3);
        });
        break;
      case "flowers":
        for (let i = 0; i < 9; i++) {
          const fx = x - 32 + i * 8, fh = 18 + (i * 37 % 13);
          ctx.strokeStyle = "#5f8a34"; line(ctx, fx, G, fx, G - fh, 1.5);
          ctx.fillStyle = ["#f2c230", "#e26aa0", "#8e6ad8", "#ffffff"][i % 4]; circ(ctx, fx, G - fh, 4);
          ctx.fillStyle = "#6b3a12"; circ(ctx, fx, G - fh, 1.4);
        }
        break;
      case "web": {
        ctx.strokeStyle = "#7e9a3c"; line(ctx, x - 30, G, x - 26, G - 86, 2.4); line(ctx, x + 30, G, x + 27, G - 82, 2.4);
        const cy = G - 46;
        ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 0.8;
        for (let k = 0; k < 10; k++) { const an = k / 10 * TAU; ctx.beginPath(); ctx.moveTo(x, cy); ctx.lineTo(x + Math.cos(an) * 26, cy + Math.sin(an) * 26); ctx.stroke(); }
        for (let r = 6; r <= 26; r += 5) { ctx.beginPath(); ctx.arc(x, cy, r, 0, TAU); ctx.stroke(); }
        ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(x + (i % 2 ? 3 : -3), cy - 15 + i * 6); ctx.stroke();
        break;
      }
      case "soil":
        ctx.fillStyle = "#5a3f22"; ell(ctx, x, G + 2, 30, 6);
        ctx.fillStyle = "#2b1a0c"; [[-14, 0], [2, 2], [16, -1]].forEach((p) => ell(ctx, x + p[0], G + 2 + p[1], 2.5, 1.5));
        ctx.fillStyle = "#7a5a34"; for (let i = 0; i < 7; i++) circ(ctx, x - 20 + i * 7, G - 2 + (i % 2), 2.2);
        break;
      case "crevice":
        ctx.fillStyle = "#a26c40"; ell(ctx, x + 8, G - 14, 30, 18); ell(ctx, x + 36, G - 8, 16, 10);
        ctx.strokeStyle = "#3b2414"; line(ctx, x + 8, G - 30, x + 12, G - 4, 2.5);
        prints(x - 50, G + 5, 5, 9, "dot");
        break;
      case "burrow":
        ctx.fillStyle = "#7c8a4a"; circ(ctx, x + 14, G - 22, 18); circ(ctx, x - 4, G - 16, 14); circ(ctx, x + 30, G - 14, 12);
        ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.ellipse(x + 6, G + 1, 17, 11, 0, Math.PI, TAU); ctx.fill();
        break;
      case "streambed":
        ctx.fillStyle = "#e9d6ae"; ell(ctx, x, G + 10, 90, 7);
        ctx.fillStyle = "#b9946a"; for (let i = 0; i < 5; i++) circ(ctx, x - 70 + i * 34, G + 9, 3);
        prints(x - 24, G + 3, 6, 6, "dot", "rgba(80,50,20,.5)");
        break;
      case "xprints": prints(x - 60, G + 5, 8, 16, "x"); break;
      case "den":
        ctx.fillStyle = "#c8b48c"; ctx.beginPath(); ctx.moveTo(x - 60, G + 2); ctx.quadraticCurveTo(x - 10, G - 52, x + 50, G + 2); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x - 50, G - 6); ctx.quadraticCurveTo(x - 10, G - 56, x + 40, G - 6); ctx.quadraticCurveTo(x - 10, G - 38, x - 50, G - 6); ctx.fill();
        ctx.fillStyle = "#3a2a1a"; ell(ctx, x - 6, G - 12, 9, 7);
        prints(x + 20, G + 5, 5, 11, "dot", "rgba(80,100,130,.55)");
        break;
      case "lookout":
        ctx.fillStyle = "#6f7c8a"; ctx.beginPath(); ctx.moveTo(x - 30, G); ctx.lineTo(x - 22, G - 70); ctx.lineTo(x - 6, G - 92); ctx.lineTo(x + 14, G - 88); ctx.lineTo(x + 26, G - 60); ctx.lineTo(x + 32, G); ctx.fill();
        ctx.fillStyle = "#fff"; ell(ctx, x + 2, G - 90, 14, 4);
        ctx.fillStyle = "#fdfdfd"; ell(ctx, x + 44, G - 2, 9, 2.5);
        break;
      case "breathhole":
        ctx.fillStyle = "#1d3a55"; ell(ctx, x + 40, G + 6, 14, 5);
        prints(x - 80, G + 8, 5, 22, "big", "rgba(110,140,170,.6)");
        break;
    }
  }

  /* ---- the biologist ---- */
  function drawBio() {
    const x = bio.x, f = bio.face, sw = bio.moving ? Math.sin(bio.walk) * 0.5 : 0;
    ctx.save(); ctx.translate(x, G); ctx.scale(f, 1);
    ctx.strokeStyle = "#4a3b2a";
    line(ctx, -3, -26, -3 + Math.sin(sw) * 12, 0, 5); line(ctx, 3, -26, 3 - Math.sin(sw) * 12, 0, 5);
    ctx.fillStyle = "#7d5a34"; ctx.fillRect(-14, -50, 10, 22);
    ctx.fillStyle = "#4f7a3a"; ctx.fillRect(-7, -54, 15, 30);
    ctx.strokeStyle = "#4f7a3a"; line(ctx, 4, -50, 10 + Math.sin(-sw) * 5, -32, 4);
    ctx.fillStyle = "#e3b38a"; circ(ctx, 1, -62, 7);
    ctx.fillStyle = "#c9a35a"; ell(ctx, 1, -67, 12, 3); ell(ctx, 1, -71, 7, 5);
    ctx.fillStyle = "#2b2b2b"; circ(ctx, 5, -63, 1.2);
    ctx.restore();
  }
  function drawTent(x) {
    ctx.fillStyle = "#3d6b8a"; ctx.beginPath(); ctx.moveTo(x - 26, G); ctx.lineTo(x, G - 34); ctx.lineTo(x + 26, G); ctx.fill();
    ctx.fillStyle = "#24435a"; ctx.beginPath(); ctx.moveTo(x - 5, G); ctx.lineTo(x, G - 24); ctx.lineTo(x + 5, G); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = "700 12px Nunito Sans, sans-serif"; ctx.textAlign = "center";
    const t = state.time;
    ctx.fillText("z", x + 18 + Math.sin(t) * 3, G - 40 - (t * 10 % 20));
    ctx.fillText("Z", x + 28 + Math.sin(t + 1) * 3, G - 52 - ((t * 10 + 10) % 20));
  }

  /* ---- cameras ---- */
  function drawCam(c, i, showCone) {
    const L = lens(c);
    const sel = i === state.selected && state.mode === "set";
    if (showCone) {
      const R = c.water ? WATER_RANGE : RANGE;
      const a0 = -c.tilt - HALF, a1 = -c.tilt + HALF;
      const g = ctx.createRadialGradient(L.x, L.y, 10, L.x, L.y, R);
      g.addColorStop(0, sel ? "rgba(255,226,90,.42)" : "rgba(255,226,90,.26)");
      g.addColorStop(0.42, sel ? "rgba(255,226,90,.24)" : "rgba(255,226,90,.13)");
      g.addColorStop(1, "rgba(255,226,90,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(L.x, L.y);
      if (c.dir > 0) ctx.arc(L.x, L.y, R, a0, a1);
      else ctx.arc(L.x, L.y, R, Math.PI - a1, Math.PI - a0);
      ctx.closePath(); ctx.fill();
      if (sel) {
        const hp = handlePos(c);
        ctx.strokeStyle = "rgba(255,226,90,.9)"; ctx.setLineDash([5, 5]); line(ctx, L.x, L.y, hp.x, hp.y, 2); ctx.setLineDash([]);
        ctx.fillStyle = "#ffd23f"; circ(ctx, hp.x, hp.y, 9);
        ctx.strokeStyle = "#5a4300"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(hp.x, hp.y, 9, 0, TAU); ctx.stroke();
      }
    }
    if (c.water) { ctx.fillStyle = "#4a4f55"; ctx.fillRect(c.x - 12, L.y + 10, 24, 6); }
    else { ctx.strokeStyle = "#5b4a36"; line(ctx, c.x, L.y + 6, c.x, G + 2, 3); line(ctx, c.x - 8, G + 2, c.x, L.y + 14, 2); line(ctx, c.x + 8, G + 2, c.x, L.y + 14, 2); }
    ctx.save(); ctx.translate(L.x, L.y); ctx.scale(c.dir, 1); ctx.rotate(-c.tilt);
    ctx.fillStyle = sel ? "#3f5d2a" : "#4b5a3a"; ctx.fillRect(-10, -9, 18, 18);
    ctx.fillStyle = "#1b1b1b"; ctx.fillRect(7, -5, 5, 10);
    ctx.fillStyle = "#89c6ff"; circ(ctx, 11, 0, 2.6);
    ctx.fillStyle = c.led > 0 ? "rgba(255,40,40," + (0.4 + 0.6 * Math.abs(Math.sin(state.time * 18))) + ")" : "#552222";
    circ(ctx, -5, -5, 2);
    ctx.restore();
    ctx.fillStyle = sel ? "#ffd23f" : "rgba(255,255,255,.9)";
    ctx.font = "800 11px Nunito Sans, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(String(i + 1), c.x, L.y - 16);
  }

  /* ======================================================================
     ANIMAL SPRITES  (origin at the feet, facing right; o.mono = one color)
     ====================================================================== */
  function C(o, col) { return o && o.mono ? o.mono : col; }
  function legs4(c, o, t, bx, by, len, col, w, spd) {
    const sw = Math.sin(t * (spd || 8)) * 0.45;
    c.strokeStyle = C(o, col);
    line(c, bx, by, bx + Math.sin(sw) * len, by + len, w);
    line(c, -bx, by, -bx + Math.sin(-sw) * len, by + len, w);
    line(c, bx - 4, by, bx - 4 + Math.sin(-sw) * len, by + len, w);
    line(c, -bx + 4, by, -bx + 4 + Math.sin(sw) * len, by + len, w);
  }
  const SPR = {
    "white-tailed-deer": function (c, t, o) {
      legs4(c, o, t, 18, -34, 34, "#7a5232", 4, o.still ? 0 : 7);
      c.fillStyle = C(o, "#9a6a3f"); ell(c, 0, -42, 27, 13);
      c.fillStyle = C(o, "#e9ddc8"); ell(c, 2, -32, 14, 3.5);
      c.strokeStyle = C(o, "#9a6a3f"); line(c, 20, -46, 30, -68, 8);
      c.fillStyle = C(o, "#9a6a3f"); ell(c, 35, -70, 10, 6, 0.3);
      ell(c, 26, -79, 3.5, 7, -0.5); ell(c, 33, -80, 3.5, 7, 0.2);
      c.fillStyle = C(o, "#2a1a10"); circ(c, 44, -68, 2); circ(c, 35, -72, 1.6);
      c.fillStyle = C(o, "#ffffff"); ell(c, -28, -52, 4, 9, -0.3);
    },
    "raccoon": function (c, t, o) {
      legs4(c, o, t, 11, -12, 12, "#4a4a4a", 4, o.still ? 0 : 9);
      for (let i = 0; i < 5; i++) { c.fillStyle = C(o, i % 2 ? "#3b3b3b" : "#a9a9a9"); circ(c, -18 - i * 4, -18 + i * 1.2, 5); }
      c.fillStyle = C(o, "#8c8c8c"); ell(c, 0, -19, 17, 10);
      c.fillStyle = C(o, "#9a9a9a"); circ(c, 18, -22, 8);
      c.fillStyle = C(o, "#8c8c8c"); ell(c, 14, -30, 3, 4); ell(c, 21, -30, 3, 4);
      c.fillStyle = C(o, "#1f1f1f"); ell(c, 20, -23, 7, 3);
      c.fillStyle = C(o, "#f0f0f0"); ell(c, 24, -19, 4, 2.5); circ(c, 21, -24, 1.3);
      c.fillStyle = C(o, "#111"); circ(c, 28, -19, 1.6);
      if (o.bait) { c.fillStyle = C(o, "#d9b26a"); ell(c, 30, -12, 6, 5); }
    },
    "great-horned-owl": function (c, t, o) {
      c.fillStyle = C(o, "#7a5a3c"); ell(c, 0, -22, 14, 21);
      c.strokeStyle = C(o, "#4e3826"); for (let i = 0; i < 5; i++) line(c, -8, -30 + i * 6, 8, -30 + i * 6, 1);
      c.fillStyle = C(o, "#e6dccb"); ell(c, 2, -38, 6, 3);
      const turn = o.still ? 0 : Math.sin(t * 0.9) * 4;
      c.fillStyle = C(o, "#8a6a48"); circ(c, turn, -46, 12);
      c.beginPath(); c.moveTo(turn - 10, -52); c.lineTo(turn - 12, -66); c.lineTo(turn - 4, -56); c.fill();
      c.beginPath(); c.moveTo(turn + 10, -52); c.lineTo(turn + 12, -66); c.lineTo(turn + 4, -56); c.fill();
      c.fillStyle = C(o, "#c4a37a"); ell(c, turn, -45, 9, 7);
      c.fillStyle = C(o, "#ffd23f"); circ(c, turn - 4.5, -47, 3.4); circ(c, turn + 4.5, -47, 3.4);
      c.fillStyle = C(o, "#111"); circ(c, turn - 4.5, -47, 1.6); circ(c, turn + 4.5, -47, 1.6);
      c.fillStyle = C(o, "#4a3a22"); c.beginPath(); c.moveTo(turn - 2, -43); c.lineTo(turn + 2, -43); c.lineTo(turn, -39); c.fill();
      c.fillStyle = C(o, "#d9a43a"); ell(c, -4, 0, 4, 2); ell(c, 5, 0, 4, 2);
    },
    "snowy-owl": function (c, t, o) {
      c.fillStyle = C(o, "#f6f6f2"); ell(c, 0, -22, 15, 21);
      c.fillStyle = C(o, "#3a3a3a"); [[-6, -26], [4, -18], [-2, -12], [7, -30], [-8, -16]].forEach((p) => circ(c, p[0], p[1], 1.6));
      const turn = o.still ? 0 : Math.sin(t * 0.8) * 4;
      c.fillStyle = C(o, "#fbfbf8"); circ(c, turn, -45, 12);
      c.fillStyle = C(o, "#ffd23f"); circ(c, turn - 4.5, -46, 3); circ(c, turn + 4.5, -46, 3);
      c.fillStyle = C(o, "#111"); circ(c, turn - 4.5, -46, 1.5); circ(c, turn + 4.5, -46, 1.5);
      c.fillStyle = C(o, "#555"); c.beginPath(); c.moveTo(turn - 2, -42); c.lineTo(turn + 2, -42); c.lineTo(turn, -38); c.fill();
      c.fillStyle = C(o, "#ececec"); ell(c, -4, 0, 5, 2.5); ell(c, 5, 0, 5, 2.5);
    },
    "bat": function (c, t, o) {
      const f = Math.sin(t * 16) * 10;
      c.fillStyle = C(o, "#3b2f2a");
      c.beginPath(); c.moveTo(-2, -2); c.quadraticCurveTo(-14, -12 - f, -26, -4 - f); c.lineTo(-20, 2 - f * 0.4); c.lineTo(-12, 0); c.lineTo(-6, 4); c.fill();
      c.beginPath(); c.moveTo(2, -2); c.quadraticCurveTo(14, -12 - f, 26, -4 - f); c.lineTo(20, 2 - f * 0.4); c.lineTo(12, 0); c.lineTo(6, 4); c.fill();
      c.fillStyle = C(o, "#5a463c"); ell(c, 0, 0, 5, 7);
      c.beginPath(); c.moveTo(-3, -6); c.lineTo(-4, -12); c.lineTo(-1, -7); c.fill(); c.beginPath(); c.moveTo(3, -6); c.lineTo(4, -12); c.lineTo(1, -7); c.fill();
      c.fillStyle = C(o, "#fff"); circ(c, -1.6, -5, 0.8); circ(c, 1.6, -5, 0.8);
    },
    "banana-slug": function (c, t, o) {
      const s = Math.sin(t * 3) * 1.5;
      c.fillStyle = C(o, "#e2c22c"); ell(c, 0, -4, 22 + s, 5);
      ell(c, 18 + s, -6, 7, 5);
      c.fillStyle = C(o, "#6b5a14"); [[-12, -5], [-4, -6], [5, -4], [-16, -3], [10, -6]].forEach((p) => circ(c, p[0], p[1], 1.4));
      c.strokeStyle = C(o, "#c9a922"); line(c, 22 + s, -9, 27 + s, -16, 1.6); line(c, 20 + s, -9, 22 + s, -15, 1.4);
      c.fillStyle = C(o, "#2a2a10"); circ(c, 27 + s, -16, 1.2);
    },
    "frog": function (c, t, o) {
      c.fillStyle = C(o, "#3f7a28"); ell(c, -10, -6, 9, 6); ell(c, 0, -10, 15, 9);
      c.fillStyle = C(o, "#c9d48a"); ell(c, 4, -5, 10, 4);
      c.fillStyle = C(o, "#4e8b2e"); ell(c, 12, -12, 9, 7);
      circ(c, 9, -19, 4.5); circ(c, 16, -19, 4.5);
      c.fillStyle = C(o, "#e8d23a"); circ(c, 9, -20, 2.8); circ(c, 16, -20, 2.8);
      c.fillStyle = C(o, "#111"); circ(c, 9.5, -20, 1.4); circ(c, 16.5, -20, 1.4);
      c.strokeStyle = C(o, "#3f7a28"); line(c, 8, -4, 12, 0, 3);
    },
    "great-blue-heron": function (c, t, o) {
      c.strokeStyle = C(o, "#5f5a4a"); line(c, -3, -44, -5, 0, 2.5); line(c, 3, -44, 6 + Math.sin(t * 2) * 2, 0, 2.5);
      c.fillStyle = C(o, "#7d8fa6"); ell(c, 0, -54, 20, 10, -0.15);
      c.fillStyle = C(o, "#5f6f85"); ell(c, -8, -50, 14, 7, -0.1);
      c.strokeStyle = C(o, "#8c9cb2"); c.lineWidth = 5; c.beginPath(); c.moveTo(14, -58); c.quadraticCurveTo(26, -64, 18, -78); c.quadraticCurveTo(14, -88, 24, -92); c.stroke();
      c.fillStyle = C(o, "#e7ecf2"); circ(c, 25, -92, 5);
      c.fillStyle = C(o, "#1d1d1d"); ell(c, 23, -95, 6, 1.6);
      c.fillStyle = C(o, "#e3b23a"); c.beginPath(); c.moveTo(28, -94); c.lineTo(46, -91); c.lineTo(28, -89); c.fill();
      c.fillStyle = C(o, "#111"); circ(c, 26, -93, 1.1);
    },
    "largemouth-bass": function (c, t, o) {
      const w = Math.sin(t * 6) * 0.15;
      c.fillStyle = C(o, "#6f8a3a");
      c.save(); c.translate(-24, 0); c.rotate(w); c.beginPath(); c.moveTo(0, 0); c.lineTo(-14, -10); c.lineTo(-14, 10); c.fill(); c.restore();
      ell(c, 0, 0, 26, 10);
      c.fillStyle = C(o, "#d9dcae"); ell(c, 2, 4, 20, 5);
      c.fillStyle = C(o, "#3a4a1a"); for (let i = -14; i < 16; i += 6) ell(c, i, -1, 3, 2);
      c.fillStyle = C(o, "#5b7330"); c.beginPath(); c.moveTo(-8, -9); c.lineTo(2, -16); c.lineTo(10, -9); c.fill();
      c.strokeStyle = C(o, "#2a3014"); line(c, 16, 3, 26, 2, 1.6);
      c.fillStyle = C(o, "#fff"); circ(c, 17, -3, 2.4); c.fillStyle = C(o, "#111"); circ(c, 17.6, -3, 1.2);
    },
    "beaver": function (c, t, o) {
      const s = o.still ? 0 : Math.sin(t * 7) * 2;
      c.fillStyle = C(o, "#3b2a1a"); ell(c, -28, -4, 12, 4, 0.1);
      c.strokeStyle = C(o, "#2a1d10"); for (let i = -36; i < -20; i += 4) line(c, i, -7, i, -1, 0.6);
      c.fillStyle = C(o, "#5a3a1f"); ell(c, -8 + s * 0.3, -1, 5, 3); ell(c, 10 - s * 0.3, -1, 5, 3);
      c.fillStyle = C(o, "#6b4423"); ell(c, 0, -12, 22, 12);
      c.fillStyle = C(o, "#76502c"); ell(c, 20, -14, 9, 8);
      c.fillStyle = C(o, "#5a3a1f"); circ(c, 16, -21, 2.5);
      c.fillStyle = C(o, "#e07a1f"); c.fillRect(26, -11, 3, 4);
      c.fillStyle = C(o, "#111"); circ(c, 23, -16, 1.4); circ(c, 28, -14, 1.3);
    },
    "prairie-dog": function (c, t, o) {
      c.fillStyle = C(o, "#c19a6b"); ell(c, 0, -14, 8, 14);
      c.fillStyle = C(o, "#e3c9a0"); ell(c, 2, -12, 5, 9);
      c.fillStyle = C(o, "#c19a6b"); ell(c, 1, -31, 6.5, 6);
      c.fillStyle = C(o, "#a8845a"); circ(c, -3, -36, 2);
      c.fillStyle = C(o, "#111"); circ(c, 4, -32, 1.3); circ(c, 7, -29, 1);
      c.strokeStyle = C(o, "#a8845a"); line(c, 4, -20, 8, -16, 2.5);
      c.fillStyle = C(o, "#222"); ell(c, -9, -2, 3, 2);
    },
    "honey-bee": function (c, t, o) {
      const f = Math.sin(t * 40) * 0.6;
      c.fillStyle = C(o, "rgba(230,240,255,.8)"); ell(c, -1, -5, 4, 2.4, -0.6 + f); ell(c, 2, -5, 4, 2.4, 0.6 - f);
      c.fillStyle = C(o, "#e3a81a"); ell(c, -2, 0, 5, 3.4);
      c.fillStyle = C(o, "#2a1d08"); c.fillRect(-4, -3, 1.4, 6); c.fillRect(-1, -3.3, 1.4, 6.6);
      c.fillStyle = C(o, "#3a2a10"); circ(c, 4, -0.5, 2.2);
      c.strokeStyle = C(o, "#2a1d08"); line(c, 5, -2, 7, -5, 0.6);
      for (let i = 0; i < 3; i++) line(c, -2 + i * 2, 2.5, -3 + i * 2, 5, 0.5);
    },
    "garden-spider": function (c, t, o) {
      c.strokeStyle = C(o, "#2a2a2a");
      for (let i = 0; i < 4; i++) {
        const a = -0.9 + i * 0.6, w = Math.sin(t * 2 + i) * 0.05;
        line(c, 0, -2, Math.cos(a + w) * 11, -2 + Math.sin(a + w) * 11, 0.9);
        line(c, 0, -2, -Math.cos(a - w) * 11, -2 + Math.sin(a - w) * 11, 0.9);
      }
      c.fillStyle = C(o, "#d8d0b0"); ell(c, 0, -5, 3, 3);
      c.fillStyle = C(o, "#1a1a1a"); ell(c, 0, 3, 5, 7);
      c.fillStyle = C(o, "#f2c22a"); ell(c, -2.2, 1, 1.4, 2); ell(c, 2.2, 1, 1.4, 2); ell(c, -2.2, 5, 1.4, 2); ell(c, 2.2, 5, 1.4, 2);
    },
    "earthworm": function (c, t, o) {
      c.strokeStyle = C(o, "#c97a7a"); c.lineWidth = 3.5; c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i <= 12; i++) { const x = -18 + i * 3, y = -3 + Math.sin(i * 0.8 + t * 4) * 3 - (i > 9 ? (i - 9) * 1.5 : 0); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
      c.stroke(); c.lineCap = "butt";
      c.fillStyle = C(o, "#e09aa0"); ell(c, -4, -3 + Math.sin(4 * 0.8 + t * 4) * 3, 3, 2.4);
    },
    "leopard-gecko": function (c, t, o) {
      const s = o.still ? 0 : Math.sin(t * 6) * 0.5;
      c.strokeStyle = C(o, "#c49a42");
      line(c, 8, -3, 12 + s * 6, 1, 2); line(c, -6, -3, -10 - s * 6, 1, 2); line(c, 6, -3, 4 - s * 6, 1, 2); line(c, -8, -3, -4 + s * 6, 1, 2);
      c.fillStyle = C(o, "#e8c35a"); ell(c, -18, -3, 10, 4); ell(c, 0, -4, 13, 4.5); ell(c, 15, -5, 6.5, 4);
      c.fillStyle = C(o, "#5a3a1a"); [[-20, -4], [-14, -2], [-4, -6], [3, -3], [9, -6], [-9, -5]].forEach((p) => circ(c, p[0], p[1], 1.2));
      c.fillStyle = C(o, "#111"); circ(c, 18, -6, 1.2);
    },
    "desert-tortoise": function (c, t, o) {
      const s = o.still ? 0 : Math.sin(t * 3) * 0.35;
      c.strokeStyle = C(o, "#7d7466"); line(c, 10, -6, 12 + s * 5, 0, 5); line(c, -10, -6, -12 - s * 5, 0, 5);
      c.fillStyle = C(o, "#8f877a"); ell(c, 23 + s * 2, -8, 6, 4.5);
      c.fillStyle = C(o, "#111"); circ(c, 26 + s * 2, -9, 1);
      c.fillStyle = C(o, "#8a6a3e"); c.beginPath(); c.ellipse(0, -6, 20, 15, 0, Math.PI, TAU); c.fill();
      c.strokeStyle = C(o, "#5a4426"); c.lineWidth = 1.2;
      c.beginPath(); c.arc(0, -10, 6, 0, TAU); c.stroke(); c.beginPath(); c.arc(-12, -9, 5, 0, TAU); c.stroke(); c.beginPath(); c.arc(12, -9, 5, 0, TAU); c.stroke();
      c.fillStyle = C(o, "#6e5430"); c.fillRect(-20, -7, 40, 3);
    },
    "bark-scorpion": function (c, t, o) {
      const s = o.still ? 0 : Math.sin(t * 9) * 0.4;
      c.strokeStyle = C(o, "#b58f45");
      for (let i = 0; i < 4; i++) { line(c, -4 + i * 3, -2, -7 + i * 3 + s * 3, 1, 0.9); }
      c.fillStyle = C(o, "#c8a85a"); ell(c, 0, -3, 9, 3);
      c.strokeStyle = C(o, "#c8a85a"); c.lineWidth = 2.2; c.beginPath(); c.moveTo(-8, -3); c.quadraticCurveTo(-18, -6, -16, -15); c.quadraticCurveTo(-13, -21, -6, -18); c.stroke();
      c.fillStyle = C(o, "#a07a30"); circ(c, -6, -18, 1.6);
      c.strokeStyle = C(o, "#c8a85a"); line(c, 8, -3, 14, -6, 1.4); line(c, 8, -3, 14, 0, 1.4);
      c.fillStyle = C(o, "#c8a85a"); ell(c, 16, -7, 3, 1.6); ell(c, 16, 1, 3, 1.6);
    },
    "roadrunner": function (c, t, o) {
      const s = o.still ? 0 : Math.sin(t * 16) * 0.7;
      c.strokeStyle = C(o, "#5a6a7a"); line(c, -1, -14, -1 + Math.sin(s) * 8, 0, 2); line(c, 2, -14, 2 - Math.sin(s) * 8, 0, 2);
      c.strokeStyle = C(o, "#4a3a28"); c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -22); c.lineTo(-32, -34); c.stroke();
      c.fillStyle = C(o, "#8a7454"); ell(c, 0, -22, 14, 8, -0.15);
      c.fillStyle = C(o, "#e9ddc6"); ell(c, 3, -18, 9, 4);
      c.fillStyle = C(o, "#4a3a28"); for (let i = -8; i < 10; i += 4) circ(c, i, -24, 1.2);
      c.fillStyle = C(o, "#8a7454"); circ(c, 14, -30, 6);
      c.beginPath(); c.moveTo(10, -34); c.lineTo(8, -42); c.lineTo(15, -35); c.fill();
      c.fillStyle = C(o, "#3a2a1a"); c.beginPath(); c.moveTo(18, -31); c.lineTo(31, -29); c.lineTo(18, -27); c.fill();
      c.fillStyle = C(o, "#2a6cc0"); circ(c, 14, -30, 1.8); c.fillStyle = C(o, "#111"); circ(c, 15, -30.5, 0.9);
    },
    "arctic-fox": function (c, t, o) {
      legs4(c, o, t, 10, -12, 12, "#e2e6ec", 3.5, o.still ? 0 : 9);
      c.fillStyle = C(o, "#f4f6f9"); ell(c, -22, -18, 13, 6, -0.4);
      ell(c, 0, -18, 16, 8);
      ell(c, 17, -22, 7.5, 6.5);
      c.beginPath(); c.moveTo(20, -24); c.lineTo(30, -21); c.lineTo(20, -18); c.fill();
      ell(c, 13, -29, 2.5, 4); ell(c, 18, -29, 2.5, 4);
      c.fillStyle = C(o, "#222"); circ(c, 30, -21, 1.4); circ(c, 20, -24, 1.3);
    },
    "polar-bear": function (c, t, o) {
      legs4(c, o, t, 26, -24, 24, "#e6dcc0", 9, o.still ? 0 : 5);
      c.fillStyle = C(o, "#f3ead2"); ell(c, 0, -34, 38, 18);
      ell(c, 40, -32, 13, 10);
      ell(c, 50, -29, 8, 6);
      ell(c, 34, -42, 3.5, 3.5);
      c.fillStyle = C(o, "#1b1b1b"); circ(c, 57, -30, 2.4); circ(c, 44, -35, 1.6);
    },
    "moth": function (c, t, o) {
      const f = Math.abs(Math.sin(t * 22));
      c.fillStyle = C(o, "#d9cfb0");
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-16, -14 * f - 2); c.lineTo(-14, 6); c.fill();
      c.beginPath(); c.moveTo(0, 0); c.lineTo(16, -14 * f - 2); c.lineTo(14, 6); c.fill();
      c.fillStyle = C(o, "#8a7a5a"); ell(c, 0, 0, 2.5, 7);
      c.strokeStyle = C(o, "#8a7a5a"); line(c, 0, -6, -4, -12, 0.8); line(c, 0, -6, 4, -12, 0.8);
    }
  };
  function sprite(c, id, x, y, s, dir, t, o) {
    const f = SPR[id]; if (!f) return;
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    f(c, t, o || {});
    c.restore();
  }

  /* ---- animals walking past at night (on the map) ---- */
  const WIN = 0.05;
  function drawNightAnimals(p) {
    ANIMALS.forEach(function (a) {
      const ap = hourToP(a.time), d = (p - ap) / WIN;
      if (Math.abs(d) > 1) return;
      const fade = Math.min(1, (1 - Math.abs(d)) * 3);
      let x = a.x, y = G, dir = 1;
      const m = a.motion;
      if (m === "perch") y = G - a.h;
      else if (m === "fly") { x = a.x + d * 120; y = G - a.h + Math.sin(d * 9) * 14; }
      else if (m === "web") y = G - a.h;
      else if (m === "buzz") { x = a.x + Math.sin(d * 7) * 16; y = G - a.h + Math.cos(d * 9) * 6; }
      else if (m === "swim") { x = a.x + d * 90; y = G + a.h; }
      else if (m === "pop" || m === "worm") y = G + 2;
      else if (m === "wade") { x = a.x + d * 20; y = G + 4; }
      else { x = a.x + d * (m === "creep" || m === "slow" ? 30 : 90); }
      if (m === "fly" || m === "swim" || m === "walk" || m === "run") dir = 1;
      ctx.globalAlpha = fade;
      sprite(ctx, a.id, x, y, a.ms || 1, dir, state.time, {});
      ctx.globalAlpha = 1;
    });
  }

  /* ---- the map scene ---- */
  function drawMap() {
    const night = state.mode === "night";
    const hour = night ? H0 + (H1 - H0) * Math.min(1, state.night.p) : 15.5;
    const dk = darkAt(hour);
    drawSky(hour);
    const x0 = view.x, x1 = view.x + vw;
    ctx.save(); ctx.translate(-view.x, 0);
    drawFar(x0, x1);
    drawDecor(x0, x1, true);
    drawGround(x0, x1);
    drawPond();
    ANIMALS.forEach(function (a) { if (a.x > x0 - 140 && a.x < x1 + 140) drawSign(a); });
    drawDecor(x0, x1, false);
    if (night) drawNightAnimals(state.night.p);
    cams.forEach(function (c, i) { if (c.x > x0 - RANGE && c.x < x1 + RANGE) drawCam(c, i, !night); });
    if (night) drawTent(bio.x); else drawBio();
    if (!night) {
      ANIMALS.forEach(function (a) {
        if (state.signs.has(a.id) || a.x < x0 - 30 || a.x > x1 + 30) return;
        const by = G - 74 + Math.sin(state.time * 4 + a.x) * 4;
        ctx.fillStyle = "rgba(255,255,255,.95)"; circ(ctx, a.x, by, 10);
        ctx.strokeStyle = "#e3a813"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x, by, 10, 0, TAU); ctx.stroke();
        ctx.fillStyle = "#8a6400"; ctx.font = "900 13px Nunito Sans, sans-serif"; ctx.textAlign = "center"; ctx.fillText("!", a.x, by + 5);
      });
    }
    ctx.restore();
    if (dk > 0) {
      ctx.fillStyle = "rgba(4,8,30," + (dk * 0.55) + ")";
      ctx.fillRect(0, 0, vw, VH);
      ctx.save(); ctx.translate(-view.x, 0);
      cams.forEach(function (c) {
        if (c.led <= 0) return;
        const L = lens(c);
        ctx.fillStyle = "rgba(255,60,60," + (c.led * 0.9) + ")"; circ(ctx, L.x, L.y, 4 + c.led * 4);
        const g = ctx.createRadialGradient(L.x, L.y, 2, L.x, L.y, 60);
        g.addColorStop(0, "rgba(255,255,255," + (c.led * 0.6) + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g; circ(ctx, L.x, L.y, 60);
      });
      ctx.restore();
    }
    if (state.mode === "set" && !state.started) return;
  }

  /* ---- footage ---- */
  const noise = document.createElement("canvas");
  noise.width = noise.height = 96;
  (function () {
    const n = noise.getContext("2d"), img = n.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 60; }
    n.putImageData(img, 0, 0);
  }());
  function isNightHour(h) { const hh = h % 24; return hh >= 20.5 || hh < 5.5; }
  function footageBG(W, H, hab, cam, horizon) {
    if (cam.water) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, "#3f8f8a"); g.addColorStop(1, "#173a3a");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#8a7a52"; ctx.beginPath(); ctx.moveTo(0, H * 0.84); ctx.quadraticCurveTo(W * 0.5, H * 0.76, W, H * 0.86); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
      ctx.strokeStyle = "#4f7a2a"; for (let i = 0; i < 9; i++) { const x = (i * 137) % W; line(ctx, x, H, x + Math.sin(state.time + i) * 10, H * 0.55 + (i % 3) * 30, 3); }
      ctx.fillStyle = "rgba(255,255,255,.35)";
      for (let i = 0; i < 14; i++) circ(ctx, (i * 97 + 40) % W, H - ((state.time * 40 + i * 70) % H), 2 + (i % 3));
      return;
    }
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, hab.id === "desert" ? "#8cc4ea" : "#7bb6e2"); sky.addColorStop(1, hab.id === "arctic" ? "#e8f2fa" : "#dcefd8");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, horizon);
    ctx.fillStyle = FAR[hab.id]; ctx.beginPath(); ctx.moveTo(0, horizon);
    for (let x = 0; x <= W; x += 30) ctx.lineTo(x, horizon - 30 - Math.abs(Math.sin(x * 0.01 + hab.x0)) * 40);
    ctx.lineTo(W, horizon); ctx.fill();
    ctx.fillStyle = rgb(TOP[hab.id]); ctx.fillRect(0, horizon, W, H - horizon);
    ctx.fillStyle = rgb(SOIL[hab.id]); ctx.globalAlpha = 0.35; ctx.fillRect(0, horizon + (H - horizon) * 0.5, W, H); ctx.globalAlpha = 1;
    if (hab.id === "forest" || hab.id === "pond") {
      [0.08, 0.86].forEach(function (f, i) {
        ctx.fillStyle = "#4e3a28"; ctx.fillRect(W * f - 22, -10, 44, horizon + 40 + i * 20);
        ctx.fillStyle = "#2f6b34"; circ(ctx, W * f, horizon - H * 0.75, 90);
      });
      if (hab.id === "pond") { ctx.fillStyle = "#3f86a8"; ctx.fillRect(0, horizon + 6, W, 26); }
    } else if (hab.id === "grassland") {
      ctx.strokeStyle = "#8a9a3a";
      for (let x = 0; x < W; x += 14) line(ctx, x, H, x + Math.sin(state.time * 2 + x) * 6, H - 40 - (x * 7 % 30), 2);
    } else if (hab.id === "desert") {
      ctx.fillStyle = "#4f8a4a"; ctx.fillRect(W * 0.12, horizon - 90, 18, 110); ctx.fillRect(W * 0.12 - 22, horizon - 60, 22, 10); ctx.fillRect(W * 0.12 - 22, horizon - 80, 10, 30);
    } else if (hab.id === "arctic") {
      ctx.fillStyle = "#7b8794"; ell(ctx, W * 0.88, horizon + 20, 60, 34); ctx.fillStyle = "#fff"; ell(ctx, W * 0.88, horizon - 6, 50, 12);
    }
  }
  function drawFootage() {
    const W = vw, H = VH;
    const R = state.review, clip = R.clips[R.i], cam = clip.c;
    const k = Math.min(clip.events.length - 1, Math.floor(clip.t / EV));
    const ev = clip.events[k], local = clip.t - k * EV, f = local / EV;
    const horizon = cam.water ? H * 0.5 : clamp(H * (0.5 + cam.tilt * 0.32), H * 0.2, H * 0.9);
    const night = isNightHour(ev.hour);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
    footageBG(W, H, clip.hab, cam, horizon);
    const T = state.time;
    let glowAfter = null;
    if (ev.type === "catch" || ev.type === "miss") {
      const a = ev.a;
      let x = W * 0.5, y = H * 0.78, s = a.fs, dir = 1;
      const m = a.motion;
      if (m === "walk" || m === "run") { x = -W * 0.12 + f * W * 1.26; }
      else if (m === "slow") { x = W * (0.1 + f * 0.6); }
      else if (m === "creep") { x = W * (0.14 + f * 0.5); y = H * 0.72; }
      else if (m === "hop") { const hp = (f * 3) % 1; x = W * (0.1 + f * 0.75); y = H * 0.74 - Math.sin(hp * Math.PI) * H * 0.12; }
      else if (m === "wade") { x = W * (0.12 + Math.min(f, 0.6) * 0.8); y = H * 0.92; }
      else if (m === "perch") {
        y = H * 0.6;
        ctx.fillStyle = a.id === "snowy-owl" ? "#6f7c8a" : "#5a4330";
        if (a.id === "snowy-owl") { ell(ctx, x, y + H * 0.22, W * 0.2, H * 0.22); ctx.fillStyle = "#fff"; ell(ctx, x, y + 6, W * 0.16, 10); }
        else ctx.fillRect(0, y, W * 0.8, 16);
      }
      else if (m === "fly") { x = -W * 0.1 + f * W * 1.2; y = H * 0.4 + Math.sin(f * 14) * H * 0.07; }
      else if (m === "buzz") { x = W * 0.5 + Math.sin(T * 3) * W * 0.12; y = H * 0.48 + Math.cos(T * 4.2) * H * 0.06; flowersBig(W, H); }
      else if (m === "web") { y = H * 0.5; webBig(W * 0.5, y, H * 0.36); x = W * 0.5 + Math.sin(T * 0.7) * 4; }
      else if (m === "swim") { x = -W * 0.12 + f * W * 1.26; y = H * 0.55 + Math.sin(f * 8) * 10; }
      else if (m === "pop") {
        ctx.fillStyle = "#9a7444"; ctx.beginPath(); ctx.moveTo(W * 0.5 - 140, H * 0.92); ctx.quadraticCurveTo(W * 0.5, H * 0.66, W * 0.5 + 140, H * 0.92); ctx.fill();
        ctx.fillStyle = "#2c1d10"; ell(ctx, W * 0.5, H * 0.8, 46, 14);
        y = H * 0.8 + (1 - clamp(f * 3, 0, 1)) * 140; dir = Math.sin(T * 1.5) > 0 ? 1 : -1;
      }
      else if (m === "worm") {
        ctx.fillStyle = "#5a3f22"; ell(ctx, W * 0.5, H * 0.76, W * 0.3, 28); ctx.fillStyle = "#2b1a0c"; ell(ctx, W * 0.42, H * 0.76, 14, 7);
        x = W * 0.42 + clamp(f * 2, 0, 1) * W * 0.12; y = H * 0.76;
      }
      if (ev.type === "miss") {
        if (ev.hint === "higher") { y = (m === "perch" ? H * 0.06 : H * 0.12); if (m === "perch") x = W * 0.5; }
        else if (ev.hint === "lower") { y = H * 1.14; }
        else { s = a.fs * 0.22; y = horizon + 8; }
      }
      const bright = night && !cam.water;
      sprite(ctx, a.id, x, y, s, dir, T, { still: m === "perch" && f > 0.8 });
      if (a.uv && night) glowAfter = { a, x, y, s, dir };
      if (bright) eyeshine(a, x, y, s, dir);
    } else {
      gagScene(ev.gag, f, W, H, horizon, night);
    }
    if (night) {
      ctx.globalCompositeOperation = "color";
      ctx.fillStyle = "#58ff7a"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = "rgb(150,190,150)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = "rgba(10,40,12,.35)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    const hh = ev.hour % 24;
    if (!night && !cam.water && (hh >= 19 || hh < 7)) {
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = hh >= 19 ? "rgb(255,185,145)" : "rgb(255,205,175)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "source-over";
    }
    if (glowAfter) {
      ctx.save(); ctx.shadowColor = "#6ff"; ctx.shadowBlur = 24;
      sprite(ctx, glowAfter.a.id, glowAfter.x, glowAfter.y, glowAfter.s, glowAfter.dir, T, { mono: "#8ff4ff" });
      ctx.restore();
    }
    // camera noise, scanlines, vignette
    ctx.globalAlpha = night ? 0.5 : 0.22;
    const ox = Math.floor(Math.random() * 96), oy = Math.floor(Math.random() * 96);
    ctx.save(); ctx.translate(-ox, -oy);
    ctx.fillStyle = ctx.createPattern(noise, "repeat"); ctx.fillRect(0, 0, W + 96, H + 96);
    ctx.restore();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(0,0,0,.12)";
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1.5);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.6)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // overlay text
    const mm = (ev.hour + f * 0.08);
    ctx.font = "700 15px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillStyle = "rgba(255,255,255,.92)";
    ctx.textAlign = "left";
    ctx.fillText("CAM " + clip.num + " · " + clip.hab.name.toUpperCase() + (cam.water ? " · UNDERWATER" : ""), 18, 30);
    ctx.fillText("NIGHT " + (state.nights + 1), 18, H - 18);
    ctx.textAlign = "right";
    const mode = night ? (cam.water ? "LOW LIGHT" : "IR NIGHT VISION") : (hh >= 19 ? "DUSK" : hh < 7 ? "DAWN" : "DAY");
    ctx.fillText(mode, W - 18, 30);
    ctx.fillText(fmtHour(mm), W - 18, H - 18);
    if (Math.floor(T * 2) % 2 === 0) { ctx.fillStyle = "#ff3b30"; circ(ctx, W - 18 - ctx.measureText(mode).width - 16, 25, 6); }
    // caption
    if (ev.type === "catch" && local > 1) {
      const txt = ev.isNew ? "NEW!  " + ev.a.name : ev.a.name + " · already in your field guide";
      ctx.font = "800 18px Nunito Sans, sans-serif";
      const tw = ctx.measureText(txt).width + 30;
      ctx.fillStyle = ev.isNew ? "rgba(245,196,49,.95)" : "rgba(0,0,0,.6)";
      roundRect(W / 2 - tw / 2, 70, tw, 32, 10); ctx.fill();
      ctx.fillStyle = ev.isNew ? "#2b2205" : "#fff"; ctx.textAlign = "center";
      ctx.fillText(txt, W / 2, 92);
    }
    if (clip.t >= clip.events.length * EV) {
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(0, H / 2 - 22, W, 44);
      ctx.fillStyle = "#fff"; ctx.font = "800 18px Nunito Sans, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(R.i < R.clips.length - 1 ? "End of clip · next camera…" : "End of footage · press Back to camp", W / 2, H / 2 + 6);
    }
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  const EYES = { "white-tailed-deer": [35, -72], raccoon: [21, -24], "great-horned-owl": [0, -47], "snowy-owl": [0, -46], bat: [0, -5], beaver: [23, -16], "arctic-fox": [20, -24], "polar-bear": [44, -35], frog: [12, -20], "prairie-dog": [4, -32] };
  function eyeshine(a, x, y, s, dir) {
    const e = EYES[a.id]; if (!e) return;
    ctx.fillStyle = "rgba(255,255,255,.95)";
    circ(ctx, x + e[0] * s * dir, y + e[1] * s, 2.2 * Math.max(1, s * 0.5));
  }
  function flowersBig(W, H) {
    for (let i = 0; i < 7; i++) {
      const fx = W * (0.2 + i * 0.1), fy = H * (0.62 + (i % 3) * 0.06);
      ctx.strokeStyle = "#5f8a34"; line(ctx, fx, H, fx, fy, 5);
      ctx.fillStyle = ["#f2c230", "#e26aa0", "#8e6ad8", "#ffffff"][i % 4];
      for (let p = 0; p < 6; p++) circ(ctx, fx + Math.cos(p) * 16, fy + Math.sin(p) * 16, 11);
      ctx.fillStyle = "#6b3a12"; circ(ctx, fx, fy, 9);
    }
  }
  function webBig(x, y, r) {
    ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.4;
    for (let k = 0; k < 14; k++) { const an = k / 14 * TAU; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke(); }
    for (let rr = 18; rr <= r; rr += 16) { ctx.beginPath(); ctx.arc(x, y, rr, 0, TAU); ctx.stroke(); }
    ctx.lineWidth = 5; ctx.beginPath(); for (let i = 0; i < 9; i++) ctx.lineTo(x + (i % 2 ? 9 : -9), y - r * 0.8 + i * r * 0.2); ctx.stroke();
  }
  function gagScene(g, f, W, H, horizon, night) {
    const T = state.time;
    if (g === "raccoon") {
      ctx.fillStyle = "#d9b26a"; if (f < 0.45) ell(ctx, W * 0.55, H * 0.86, 16, 12);
      const x = f < 0.45 ? -W * 0.2 + f / 0.45 * W * 0.68 : W * 0.48 - (f - 0.45) / 0.55 * W * 0.8;
      sprite(ctx, "raccoon", x, H * 0.88, 4.2, f < 0.45 ? 1 : -1, T * 1.4, { bait: f >= 0.45 });
      if (night) eyeshine({ id: "raccoon" }, x, H * 0.88, 4.2, f < 0.45 ? 1 : -1);
    } else if (g === "moth") {
      sprite(ctx, "moth", W * 0.5 + Math.sin(T * 2.3) * W * 0.18, H * 0.45 + Math.cos(T * 3.1) * H * 0.15, 9, 1, T, {});
    } else if (g === "leaf") {
      ctx.fillStyle = "#c8782a"; ctx.save(); ctx.translate(W * (0.3 + f * 0.4) + Math.sin(T * 3) * 40, H * (0.05 + f * 0.85)); ctx.rotate(T * 2); ell(ctx, 0, 0, 22, 10); ctx.restore();
    } else if (g === "tumbleweed") {
      const x = -W * 0.2 + f * W * 1.4, y = H * 0.8 - Math.abs(Math.sin(f * 12)) * 40;
      ctx.strokeStyle = "#a8834a"; ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x, y, 40, i + T * 6, i + T * 6 + 2); ctx.stroke(); ctx.beginPath(); ctx.arc(x + 6, y - 4, 28, -i - T * 6, -i - T * 6 + 2); ctx.stroke(); }
    } else if (g === "snow") {
      ctx.fillStyle = "rgba(255,255,255,.85)";
      for (let i = 0; i < 60; i++) circ(ctx, ((i * 53 + T * 260) % (W + 40)) - 20, (i * 37 + Math.sin(T + i) * 20) % H, 2 + (i % 3));
    } else if (g === "bubbles") {
      ctx.fillStyle = "rgba(255,255,255,.5)";
      for (let i = 0; i < 20; i++) circ(ctx, W * 0.5 + Math.sin(i * 2 + T) * 60, H - ((T * 120 + i * 50) % H), 3 + (i % 4));
    } else {
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.font = "800 22px Nunito Sans, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("z z z", W * 0.5, H * 0.3 + Math.sin(T * 2) * 6);
    }
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (state.mode === "review" && state.review) drawFootage();
    else drawMap();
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
  clockTag.textContent = "Day " + (state.nights + 1) + " · Afternoon";
  if (cams.length) state.selected = 0;
  state.celebrated = ANIMALS.every((a) => state.found.has(a.id));
  renderGuide();
  renderGoals(false);
  setControls();
  checkArea();
  resize();
  if (state.found.size) startBtn.textContent = "Continue the expedition (" + state.found.size + " / " + ANIMALS.length + " found)";
  else if (cams.length || state.signs.size) startBtn.textContent = "Continue the expedition";

  window.__animals = {
    state, cams, bio, view, animals: ANIMALS, update, draw, detect, lens, placeCam, removeCam, nightFalls, startReview, endReview, showClip, discover: (id) => discover(BY_ID[id]),
    start: function () { startBtn.click(); },
    goTo: function (x) { bio.x = clamp(x, 30, WORLD_W - 30); view.x = clamp(bio.x - vw * 0.4, 0, WORLD_W - vw); checkArea(); },
    /* a camera spot and aim that catches the animal (used by tests) */
    bestSpot: function (id) {
      const a = BY_ID[id]; if (!a) return null;
      const off = a.water ? -120 : -Math.min(90, (a.near || 200) * 0.6);
      const x = a.x + off;
      const c = makeCam(x, 0, 1); const L = lens(c);
      c.tilt = clamp(Math.atan2(L.y - animalY(a), a.x - L.x), -1, 1.2);
      return { x, tilt: c.tilt, dir: 1 };
    }
  };
})();
