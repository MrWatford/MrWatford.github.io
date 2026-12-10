/* Virtual Dig Kit: shared feedback helpers (Mr. Watford co-pilot bubble, toasts,
   flashes, little synth sounds) plus the optional field recording.
   Loaded before dig-tray.js and dig-workshop.js so both can use window.DigFX. */
(function () {
  "use strict";
  const FACE = "../../images/mr-watford/face.png";
  const reduced = () => document.documentElement.hasAttribute("data-museum-static") ||
    (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- sound (off by default, synth beeps only) ---------- */
  let audio = null, noise = null, lastTick = 0;
  function soundOn() { return Boolean(window.MuseumProgress?.read().sound); }
  function setSound(on) { window.MuseumProgress?.save({ sound: Boolean(on) }); document.dispatchEvent(new CustomEvent("dig-sound", { detail: Boolean(on) })); }
  function ctx() {
    if (!window.AudioContext) return null;
    try {
      audio ||= new AudioContext();
      if (audio.state === "suspended") audio.resume().catch(() => {});
      return audio;
    } catch (e) { return null; }
  }
  function tone(freq, start, length, type, volume) {
    const a = ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(volume || .06, t);
    g.gain.exponentialRampToValueAtTime(.0008, t + length);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + length + .02);
  }
  const tunes = {
    reveal: [[523, 0, .18], [784, .09, .28]],
    ready: [[659, 0, .14], [880, .08, .14], [1047, .16, .3]],
    collect: [[523, 0, .12], [659, .08, .12], [784, .16, .12], [1047, .24, .4]],
    measure: [[1200, 0, .05, "square", .025], [1200, .09, .05, "square", .025]],
    match: [[587, 0, .16], [880, .1, .3]],
    place: [[330, 0, .12, "triangle", .08], [494, .08, .2, "triangle", .07]],
    finish: [[523, 0, .15], [659, .12, .15], [784, .24, .15], [1047, .36, .5]],
    nope: [[220, 0, .16, "triangle", .05]]
  };
  function beep(name) {
    if (!soundOn()) return;
    (tunes[name] || tunes.reveal).forEach(([f, s, l, type, v]) => tone(f, s, l, type, v));
  }
  /* soft scrape for the brush and tools; base is a site pitch */
  function scrape(base, toolName) {
    if (!soundOn()) return;
    const now = performance.now();
    if (now - lastTick < 125) return;
    lastTick = now;
    const a = ctx(); if (!a) return;
    try {
      if (!noise) {
        noise = a.createBuffer(1, Math.floor(a.sampleRate * .16), a.sampleRate);
        const ch = noise.getChannelData(0);
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
      }
      const src = a.createBufferSource(), filter = a.createBiquadFilter(), level = a.createGain();
      src.buffer = noise;
      filter.type = "bandpass";
      filter.frequency.value = (base || 700) + ({ brush: 1000, air: 2100, pick: -100, chisel: 400, trowel: 0 }[toolName] || 300);
      level.gain.setValueAtTime(.045, a.currentTime);
      level.gain.exponentialRampToValueAtTime(.001, a.currentTime + .14);
      src.connect(filter); filter.connect(level); level.connect(a.destination);
      src.start();
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- co-pilot bubble + toast inside any positioned host ---------- */
  const timers = new WeakMap();
  function parts(host) {
    let pilot = host.querySelector(":scope > .dig-copilot");
    if (!pilot) {
      pilot = el("div", "dive-copilot dig-copilot");
      const img = el("img"); img.src = FACE; img.alt = "";
      const p = el("p"); p.setAttribute("aria-live", "polite");
      pilot.append(img, p);
      pilot.hidden = true;
      const toast = el("div", "dive-toast dig-toast");
      toast.setAttribute("aria-live", "polite");
      const flash = el("div", "dive-flash dig-flash");
      host.append(toast, pilot, flash);
    }
    return { pilot, toast: host.querySelector(":scope > .dig-toast"), flash: host.querySelector(":scope > .dig-flash") };
  }
  function say(host, text, ms) {
    if (!host) return;
    const { pilot } = parts(host);
    pilot.querySelector("p").textContent = text;
    pilot.hidden = false;
    pilot.classList.remove("is-in"); void pilot.offsetWidth; pilot.classList.add("is-in");
    const t = timers.get(pilot); if (t) clearTimeout(t);
    timers.set(pilot, setTimeout(() => { pilot.hidden = true; }, ms || 4600));
  }
  function toast(host, opts, ms) {
    if (!host) return;
    const { toast: box } = parts(host);
    const card = el("div", opts.image ? "dive-toast-find" : "dive-toast-goal");
    if (opts.stamp) card.classList.add("dive-toast-stamp");
    if (opts.image) { const im = el("img"); im.src = opts.image; im.alt = ""; card.append(im); }
    const text = el("div");
    if (opts.kicker) text.append(el("small", "", opts.kicker));
    text.append(el("strong", "", opts.title));
    if (opts.text) text.append(el("span", "", opts.text));
    card.append(text);
    box.replaceChildren(card);
    box.classList.add("is-on");
    const t = timers.get(box); if (t) clearTimeout(t);
    timers.set(box, setTimeout(() => box.classList.remove("is-on"), ms || 3400));
  }
  function flash(host) {
    if (!host || reduced()) return;
    const { flash: f } = parts(host);
    f.classList.remove("is-on"); void f.offsetWidth; f.classList.add("is-on");
  }
  /* puff of dust specks at a point inside a positioned host (lab bench) */
  function puff(host, x, y, color, count) {
    if (!host || reduced()) return;
    for (let i = 0; i < (count || 6); i++) {
      const s = el("i", "dig-speck");
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.setProperty("--dx", (Math.random() * 70 - 35).toFixed(0) + "px");
      s.style.setProperty("--dy", (-20 - Math.random() * 40).toFixed(0) + "px");
      s.style.setProperty("--sz", (3 + Math.random() * 4).toFixed(1) + "px");
      if (color) s.style.background = color;
      host.append(s);
      setTimeout(() => s.remove(), 700);
    }
  }
  /* Simple pointer drag for a tool card (ruler, reference card). onDrop(rect) gets
     the dragged element's final screen rectangle; return true to keep it there. */
  function draggable(node, onDrop) {
    let start = null;
    node.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || node.disabled) return;
      e.preventDefault();
      node.setPointerCapture(e.pointerId);
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
      node.classList.add("is-dragging");
    });
    node.addEventListener("pointermove", (e) => {
      if (!start || e.pointerId !== start.id) return;
      node.style.translate = (e.clientX - start.x) + "px " + (e.clientY - start.y) + "px";
    });
    function end(e) {
      if (!start || e.pointerId !== start.id) return;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      start = null;
      node.classList.remove("is-dragging");
      const rect = node.getBoundingClientRect();
      node.style.translate = "";
      if (moved > 8) onDrop(rect);
    }
    node.addEventListener("pointerup", end);
    node.addEventListener("pointercancel", end);
  }
  window.DigFX = { say, toast, flash, puff, beep, scrape, soundOn, setSound, draggable, reduced, el };

  /* ---------- optional field recording ---------- */
  const controls = document.getElementById("dig-ambience");
  if (!controls || !window.DigCatalog) return;
  const { sites } = window.DigCatalog;
  const key = new URLSearchParams(location.search).get("site");
  const site = Object.hasOwn(sites, key) ? key : "badlands";
  const recordings = {
    stream: ["Stream near a hemlock", "Dirtslayer · public domain", "Hemlock_stream.ogg", "https://creativecommons.org/publicdomain/mark/1.0/"],
    wind: ["Wind in a Swedish pine forest", "W.carter · CC BY-SA 4.0", "Wind_in_Swedish_pine_forest_at_25_mps.ogg", "https://creativecommons.org/licenses/by-sa/4.0/"],
    ocean: ["Sound near the sea surface", "L. Ginzkey · CC BY 2.5", "Meeresrauschen.ogg", "https://creativecommons.org/licenses/by/2.5/"]
  };
  const track = ["riverbank", "forest"].includes(site) ? "stream" : site === "seabed" ? "ocean" : "wind";
  const [title, author, source, license] = recordings[track];
  const player = document.createElement("audio");
  player.preload = "none"; player.loop = true; player.volume = .24;
  const toggle = el("button", "dig-chip", "🎧 Play field recording");
  toggle.type = "button";
  toggle.setAttribute("aria-pressed", "false");
  const credits = el("details", "dig-credit");
  credits.append(el("summary", "", "Recording credit"));
  const origin = el("a", "", title + " — " + author);
  origin.href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(source);
  const permission = el("a", "", "License"); permission.href = license;
  const state = el("p"); state.setAttribute("role", "status");
  credits.append(origin, " · ", permission);
  function update() {
    const playing = !player.paused;
    toggle.setAttribute("aria-pressed", String(playing));
    toggle.textContent = playing ? "🎧 Pause field recording" : "🎧 Play field recording";
  }
  player.addEventListener("playing", update);
  player.addEventListener("pause", update);
  toggle.addEventListener("click", () => {
    if (!player.paused) { player.pause(); return; }
    if (!player.getAttribute("src")) player.src = "../../images/science/museum/audio/field-" + track + ".mp3";
    state.textContent = "";
    player.play().catch(() => { state.textContent = "The recording could not play in this browser."; update(); });
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) player.pause(); });
  window.addEventListener("pagehide", () => player.pause());
  controls.append(toggle, credits, state, player);
})();
