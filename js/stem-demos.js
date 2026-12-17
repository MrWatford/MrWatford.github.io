/* =========================================================
   STEM Project Center — interactive demos
   Small "try it" simulations shown inside three projects
   (a project's  demo: "gears" | "traffic" | "robot"  in
   js/stem-projects-data.js picks one).
   - They are simplified models, and each one says so.
   - Nothing moves until the student presses Play, so they are
     safe for people who prefer reduced motion.
   - Each demo stops when the project window closes.
   Nothing here saves or sends any student information.
   ========================================================= */

const STEM_DEMOS = (function () {
  const SVGNS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (html != null) e.innerHTML = html;
    return e;
  }
  function svgEl(tag, attrs) {
    const e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  function frameLoop(step) {
    // Calls step(seconds since last frame) until stop() is called
    let id = 0, last = 0, running = false;
    function tick(now) {
      if (!running) return;
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
      last = now;
      step(dt);
      id = requestAnimationFrame(tick);
    }
    return {
      start: function () { if (running) return; running = true; last = 0; id = requestAnimationFrame(tick); },
      stop: function () { running = false; cancelAnimationFrame(id); },
      get running() { return running; }
    };
  }
  function shell(title, intro) {
    const box = el("div", { class: "st-demo" });
    box.appendChild(el("p", { class: "st-demo-title" }, '<span aria-hidden="true">🧪</span> ' + title));
    box.appendChild(el("p", { class: "st-demo-intro" }, intro));
    return box;
  }
  function slider(id, label, min, max, step, value, unit) {
    return '<label class="st-demo-control" for="' + id + '"><span>' + label + ': <output id="' + id + '-out">' + value + "</output>" + (unit || "") + "</span>" +
      '<input type="range" id="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + value + '"></label>';
  }
  function playButton(id) {
    return '<button type="button" class="btn small st-demo-play" id="' + id + '" aria-pressed="false">▶ Play</button>';
  }
  function setPlaying(btn, on) {
    btn.setAttribute("aria-pressed", on);
    btn.textContent = on ? "⏸ Pause" : "▶ Play";
  }

  /* ---------------- 1. Gears ---------------- */
  function gears(host) {
    const sizes = [8, 10, 12, 15, 16, 20, 24, 30, 36, 40];
    function options(sel) {
      return sizes.map(function (n) { return '<option value="' + n + '"' + (n === sel ? " selected" : "") + ">" + n + " teeth</option>"; }).join("");
    }
    const box = shell("Try it: interactive gear demo",
      "Choose the number of teeth on the input gear (the one you crank) and the output gear, then press Play. Watch how fast and which way each gear turns.");
    box.insertAdjacentHTML("beforeend",
      '<div class="st-demo-controls">' +
        '<label class="st-demo-control" for="gd-in"><span>Input gear (crank)</span><select id="gd-in">' + options(10) + "</select></label>" +
        '<label class="st-demo-control" for="gd-out"><span>Output gear</span><select id="gd-out">' + options(20) + "</select></label>" +
        playButton("gd-play") + '<button type="button" class="btn ghost small" id="gd-reset">Reset counts</button>' +
      "</div>");
    const svg = svgEl("svg", { viewBox: "0 0 400 212", class: "st-demo-svg", role: "img", "aria-label": "Two meshing gears. The input gear is yellow and the output gear is green." });
    box.appendChild(svg);
    box.insertAdjacentHTML("beforeend",
      '<dl class="st-demo-readout" aria-live="polite">' +
        '<div><dt>Gear ratio (output ÷ input)</dt><dd id="gd-ratio"></dd></div>' +
        '<div><dt>Output turns per crank turn</dt><dd id="gd-per"></dd></div>' +
        '<div><dt>Ideal torque (turning force)</dt><dd id="gd-torque"></dd></div>' +
        '<div><dt>Crank turns / output turns</dt><dd id="gd-count">0 / 0</dd></div>' +
      "</dl>" +
      '<p class="st-demo-note"><strong>Simplified model:</strong> perfect gears with no friction. A real gearbox loses some force to friction, so measure your own results.</p>');
    host.appendChild(box);

    const inSel = box.querySelector("#gd-in"), outSel = box.querySelector("#gd-out");
    const play = box.querySelector("#gd-play");
    let n1, n2, r1, r2, g1, g2, angle = 0, turns = 0;

    function gearPath(n, r) {
      const root = r - 6, tip = r + 6;
      let d = "";
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2, w = Math.PI / n;
        const pts = [[a - w * 0.55, root], [a - w * 0.28, tip], [a + w * 0.28, tip], [a + w * 0.55, root], [a + w * 1.45, root]];
        pts.forEach(function (p, j) {
          d += (i === 0 && j === 0 ? "M" : "L") + (Math.cos(p[0]) * p[1]).toFixed(2) + " " + (Math.sin(p[0]) * p[1]).toFixed(2);
        });
      }
      return d + "Z";
    }
    function makeGear(n, r, fill, label) {
      const g = svgEl("g");
      g.appendChild(svgEl("path", { d: gearPath(n, r), fill: fill, stroke: "#26292b", "stroke-width": 1.5 }));
      g.appendChild(svgEl("circle", { r: 5, fill: "#fff", stroke: "#26292b", "stroke-width": 1.5 }));
      g.appendChild(svgEl("line", { x1: 0, y1: 0, x2: r - 9, y2: 0, stroke: "#d6372e", "stroke-width": 3, "stroke-linecap": "round" }));
      const t = svgEl("text", { "text-anchor": "middle", y: r + 22, class: "st-demo-label" });
      t.textContent = label;
      return { g: g, label: t };
    }
    function build() {
      n1 = +inSel.value; n2 = +outSel.value;
      // Both gears use the same tooth size, so they mesh; shrink them to fit if needed
      const scale = Math.min(3.4, 176 / (n1 + n2), 82 / Math.max(n1, n2));
      r1 = n1 * scale; r2 = n2 * scale;
      const cx1 = 200 - (r1 + r2) / 2, cx2 = cx1 + r1 + r2, cy = 116;
      svg.innerHTML = "";
      const a = makeGear(n1, r1, "#f5c431", "◀ input (yellow): " + n1 + " teeth");
      const b = makeGear(n2, r2, "#43a267", "output (green): " + n2 + " teeth ▶");
      a.label.setAttribute("x", 12); a.label.setAttribute("y", 20); a.label.setAttribute("text-anchor", "start");
      b.label.setAttribute("x", 388); b.label.setAttribute("y", 20); b.label.setAttribute("text-anchor", "end");
      g1 = { el: a.g, cx: cx1, cy: cy }; g2 = { el: b.g, cx: cx2, cy: cy };
      svg.appendChild(a.g); svg.appendChild(b.g); svg.appendChild(a.label); svg.appendChild(b.label);
      const ratio = n2 / n1;
      box.querySelector("#gd-ratio").textContent = n2 + " ÷ " + n1 + " = " + round(ratio);
      box.querySelector("#gd-per").textContent = round(1 / ratio) + " (opposite direction)";
      box.querySelector("#gd-torque").textContent = ratio > 1 ? round(ratio) + "× stronger, " + round(ratio) + "× slower"
        : ratio < 1 ? round(1 / ratio) + "× faster, " + round(1 / ratio) + "× weaker" : "same speed and force";
      draw();
    }
    function round(x) { return Math.round(x * 100) / 100; }
    function draw() {
      // Teeth mesh where the gears touch: gear 2's gap faces gear 1's tooth
      const a2 = 180 - 180 / n2 - angle * n1 / n2;
      g1.el.setAttribute("transform", "translate(" + g1.cx + " " + g1.cy + ") rotate(" + angle.toFixed(2) + ")");
      g2.el.setAttribute("transform", "translate(" + g2.cx + " " + g2.cy + ") rotate(" + a2.toFixed(2) + ")");
      box.querySelector("#gd-count").textContent = Math.floor(turns) + " / " + Math.floor(turns * n1 / n2 + 1e-9);
    }
    const loop = frameLoop(function (dt) {
      angle = (angle + dt * 90) % 360;   // one crank turn every 4 seconds
      turns += dt / 4;
      draw();
    });
    play.addEventListener("click", function () {
      if (loop.running) loop.stop(); else loop.start();
      setPlaying(play, loop.running);
    });
    box.querySelector("#gd-reset").addEventListener("click", function () { turns = 0; angle = 0; draw(); });
    inSel.addEventListener("change", function () { turns = 0; angle = 0; build(); });
    outSel.addEventListener("change", function () { turns = 0; angle = 0; build(); });
    build();
    return { stop: loop.stop };
  }

  /* ---------------- 2. Traffic intersection ---------------- */
  function traffic(host) {
    const YELLOW = 3, ALL_RED = 1, HEADWAY = 2; // seconds; one car crosses every 2 seconds of green
    const box = shell("Try it: intersection timing simulator",
      "Set how many cars arrive each minute and how long each green light lasts. Press Play to watch, or run a quick 10-minute test to compare timing plans.");
    box.insertAdjacentHTML("beforeend",
      '<div class="st-demo-controls">' +
        slider("tr-ns-rate", "N–S cars per minute", 2, 20, 1, 12) +
        slider("tr-ew-rate", "E–W cars per minute", 2, 20, 1, 6) +
        slider("tr-ns-green", "N–S green", 5, 40, 1, 15, " s") +
        slider("tr-ew-green", "E–W green", 5, 40, 1, 15, " s") +
      "</div>" +
      '<div class="st-demo-controls">' + playButton("tr-play") +
        '<button type="button" class="btn ghost small" id="tr-run">Run a 10-minute test</button>' +
        '<button type="button" class="btn ghost small" id="tr-reset">Reset</button></div>');
    const svg = svgEl("svg", { viewBox: "0 0 400 260", class: "st-demo-svg", role: "img", "aria-label": "A top view of an intersection with traffic lights and lines of waiting cars." });
    box.appendChild(svg);
    box.insertAdjacentHTML("beforeend",
      '<dl class="st-demo-readout" aria-live="polite">' +
        '<div><dt>Simulated time</dt><dd id="tr-time">0:00</dd></div>' +
        '<div><dt>Cars crossed</dt><dd id="tr-crossed">0</dd></div>' +
        '<div><dt>Cars per minute</dt><dd id="tr-cpm">—</dd></div>' +
        '<div><dt>Average wait</dt><dd id="tr-wait">—</dd></div>' +
        '<div><dt>Full cycle</dt><dd id="tr-cycle"></dd></div>' +
      "</dl>" +
      '<p class="st-demo-result" id="tr-result" aria-live="polite" hidden></p>' +
      '<p class="st-demo-note"><strong>Simulation, not real data:</strong> cars arrive at random times based on your settings, and one car crosses every 2 seconds of green. Your model intersection results come from your own measurements.</p>');
    host.appendChild(box);

    const inputs = ["tr-ns-rate", "tr-ew-rate", "tr-ns-green", "tr-ew-green"].map(function (id) { return box.querySelector("#" + id); });
    const play = box.querySelector("#tr-play");

    function settings() {
      return { rate: [+inputs[0].value, +inputs[1].value], green: [+inputs[2].value, +inputs[3].value] };
    }
    function phases(s) {
      // [which road may move (0 = N–S, 1 = E–W, -1 = none), color shown to N–S, color shown to E–W, seconds]
      return [[0, "g", "r", s.green[0]], [-1, "y", "r", YELLOW], [-1, "r", "r", ALL_RED], [1, "r", "g", s.green[1]], [-1, "r", "y", YELLOW], [-1, "r", "r", ALL_RED]];
    }
    function rng(seed) { // repeatable random numbers so tests can be compared fairly
      return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }
    function newState(seed) {
      const s = settings(), r = rng(seed || 7);
      const st = { s: s, P: phases(s), r: r, t: 0, p: 0, pt: 0, q: [[], []], next: [0, 0], last: [-99, -99], crossed: 0, wait: 0, movers: [] };
      st.next = [gap(st, 0), gap(st, 1)];
      return st;
    }
    function gap(st, d) { return -Math.log(1 - st.r()) * 60 / st.s.rate[d]; } // random time until the next car
    function step(st, dt, animate) {
      st.t += dt; st.pt += dt;
      while (st.pt >= st.P[st.p][3]) { st.pt -= st.P[st.p][3]; st.p = (st.p + 1) % st.P.length; }
      for (let d = 0; d < 2; d++) {
        while (st.next[d] <= st.t) { st.q[d].push(st.next[d]); st.next[d] += gap(st, d); }
        if (st.P[st.p][0] === d && st.q[d].length && st.t - st.last[d] >= HEADWAY) {
          st.wait += st.t - st.q[d].shift();
          st.crossed += 1;
          st.last[d] = st.t;
          if (animate) st.movers.push({ d: d, k: 0 });
        }
      }
      if (animate) st.movers = st.movers.filter(function (m) { m.k += dt / 2.5; return m.k < 1; });
    }

    // Drawing
    function rect(x, y, w, h, fill, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '"' + (extra || "") + "/>"; }
    function lamp(x, y, c, vertical) {
      const cols = { r: ["#ff4d40", "#5a4a10", "#1d4a28"], y: ["#5a2420", "#ffd23a", "#1d4a28"], g: ["#5a2420", "#5a4a10", "#4ce06a"] }[c];
      let s = rect(x, y, vertical ? 14 : 38, vertical ? 38 : 14, "#26292b", ' rx="3"');
      cols.forEach(function (col, i) {
        s += '<circle cx="' + (vertical ? x + 7 : x + 7 + i * 12) + '" cy="' + (vertical ? y + 7 + i * 12 : y + 7) + '" r="4.5" fill="' + col + '"/>';
      });
      return s;
    }
    function render(st) {
      const P = st.P[st.p];
      let s = rect(0, 0, 400, 260, "#8bc47a") + rect(170, 0, 60, 260, "#5c6a60") + rect(0, 100, 400, 60, "#5c6a60") +
        '<path d="M200 0v96M200 164v96M0 130h166M234 130h166" stroke="#f5c431" stroke-width="2" stroke-dasharray="8 6"/>' +
        '<path d="M170 96h30M166 130v30" stroke="#fff" stroke-width="3"/>';
      // Waiting cars: N–S queue comes down from the top (left lane); E–W queue comes from the left (bottom lane)
      const show = 9;
      for (let i = 0; i < Math.min(st.q[0].length, show); i++) s += rect(176, 74 - i * 22, 18, 18, "#2f6fc4", ' rx="3" stroke="#1d3f6e"');
      for (let i = 0; i < Math.min(st.q[1].length, show); i++) s += rect(144 - i * 22, 136, 18, 18, "#d6372e", ' rx="3" stroke="#7a1f19"');
      if (st.q[0].length > show) s += '<text x="146" y="14" class="st-demo-label" fill="#fff">+' + (st.q[0].length - show) + "</text>";
      if (st.q[1].length > show) s += '<text x="8" y="176" class="st-demo-label" fill="#fff" text-anchor="start">+' + (st.q[1].length - show) + "</text>";
      st.movers.forEach(function (m) {
        s += m.d === 0 ? rect(176, 74 + m.k * 200, 18, 18, "#2f6fc4", ' rx="3" stroke="#1d3f6e"') : rect(144 + m.k * 260, 136, 18, 18, "#d6372e", ' rx="3" stroke="#7a1f19"');
      });
      s += lamp(236, 60, P[1], true) + lamp(116, 168, P[2], false) +
        '<text x="300" y="66" class="st-demo-label" text-anchor="start" fill="#fff">N–S light</text>' +
        '<text x="135" y="198" class="st-demo-label" fill="#fff">E–W light</text>' +
        '<text x="392" y="20" class="st-demo-label" text-anchor="end" fill="#fff">blue = N–S cars</text><text x="392" y="36" class="st-demo-label" text-anchor="end" fill="#fff">red = E–W cars</text>';
      svg.innerHTML = s;
      box.querySelector("#tr-time").textContent = Math.floor(st.t / 60) + ":" + String(Math.floor(st.t % 60)).padStart(2, "0");
      box.querySelector("#tr-crossed").textContent = st.crossed;
      box.querySelector("#tr-cpm").textContent = st.t > 30 ? (st.crossed / (st.t / 60)).toFixed(1) : "—";
      box.querySelector("#tr-wait").textContent = st.crossed ? (st.wait / st.crossed).toFixed(1) + " s" : "—";
    }
    function cycleText() {
      const s = settings();
      box.querySelector("#tr-cycle").textContent = (s.green[0] + s.green[1] + 2 * YELLOW + 2 * ALL_RED) + " s";
    }

    let st = newState();
    const loop = frameLoop(function (dt) {
      const simDt = dt * 6; // 6 simulated seconds per real second
      const n = Math.ceil(simDt / 0.1);
      for (let i = 0; i < n; i++) step(st, simDt / n, true);
      render(st);
    });
    inputs.forEach(function (input) {
      input.addEventListener("input", function () {
        box.querySelector("#" + input.id + "-out").textContent = input.value;
        cycleText();
        st = newState();
        if (!loop.running) render(st);
      });
    });
    play.addEventListener("click", function () {
      if (loop.running) loop.stop(); else loop.start();
      setPlaying(play, loop.running);
    });
    box.querySelector("#tr-reset").addEventListener("click", function () { st = newState(); render(st); box.querySelector("#tr-result").hidden = true; });
    box.querySelector("#tr-run").addEventListener("click", function () {
      // Average 5 different random 10-minute runs so one lucky run does not decide
      let crossed = 0, wait = 0;
      for (let k = 1; k <= 5; k++) {
        const test = newState(k * 101);
        while (test.t < 600) step(test, 0.1, false);
        crossed += test.crossed; wait += test.wait;
      }
      const s = settings(), out = box.querySelector("#tr-result");
      out.hidden = false;
      out.textContent = "10-minute test (average of 5 random runs), N–S green " + s.green[0] + " s and E–W green " + s.green[1] + " s: about " +
        (crossed / 5 / 10).toFixed(1) + " cars per minute, average wait " + (crossed ? (wait / crossed).toFixed(1) : "0") + " seconds. Change one setting and run it again to compare.";
    });
    cycleText();
    render(st);
    return { stop: loop.stop };
  }

  /* ---------------- 3. Line-following robot ---------------- */
  function robot(host) {
    const box = shell("Try it: line-following robot simulator",
      "This robot uses the same rules as the beginner code. Change its speed, how sharply it steers, and how sensitive its sensors are, then press Play.");
    box.insertAdjacentHTML("beforeend",
      '<div class="st-demo-controls">' +
        slider("rb-speed", "Speed (baseSpeed)", 60, 255, 5, 140) +
        slider("rb-turn", "Inside wheel while steering (turnSpeed)", 0, 200, 5, 50) +
        slider("rb-sens", "Sensor sensitivity", 1, 5, 1, 3) +
      "</div>" +
      '<div class="st-demo-controls">' + playButton("rb-play") + '<button type="button" class="btn ghost small" id="rb-reset">Reset</button></div>');
    const canvas = el("canvas", { class: "st-demo-canvas", width: 1120, height: 600, role: "img", "aria-label": "A top view of a robot driving around an oval of black tape." });
    box.appendChild(canvas);
    box.insertAdjacentHTML("beforeend",
      '<dl class="st-demo-readout" aria-live="polite">' +
        '<div><dt>Sensors (L / R)</dt><dd id="rb-sensors">white / white</dd></div>' +
        '<div><dt>Action</dt><dd id="rb-action">waiting</dd></div>' +
        '<div><dt>Laps completed</dt><dd id="rb-laps">0</dd></div>' +
        '<div><dt>Last lap time</dt><dd id="rb-lap">—</dd></div>' +
        '<div><dt>Times the line was lost</dt><dd id="rb-lost">0</dd></div>' +
      "</dl>" +
      '<p class="st-demo-note"><strong>Simplified model:</strong> a pretend robot with smooth motors and perfect sensors. Real robots are affected by batteries, wheel grip, floor color, and lighting, so test your own robot.</p>');
    host.appendChild(box);

    const ctx = canvas.getContext("2d");
    ctx.scale(2, 2); // sharp on high-resolution screens
    const inputs = { speed: box.querySelector("#rb-speed"), turn: box.querySelector("#rb-turn"), sens: box.querySelector("#rb-sens") };
    const play = box.querySelector("#rb-play");
    // Track: an oval (two straight sections joined by half circles)
    const T = { x1: 170, x2: 390, y: 150, R: 100, half: 7 };
    const SENSOR_AHEAD = 16, SENSOR_SIDE = 9, WHEEL_BASE = 26, PX_PER_SPEED = 0.42;
    let bot, laps, lost, lapStart, lastLap, simTime, lastX, action;

    function distToLine(x, y) {
      const cx = Math.max(T.x1, Math.min(T.x2, x));
      return Math.abs(Math.hypot(x - cx, y - T.y) - T.R);
    }
    function sensorPos(side) {
      const c = Math.cos(bot.h), s = Math.sin(bot.h);
      return [bot.x + c * SENSOR_AHEAD - s * SENSOR_SIDE * side, bot.y + s * SENSOR_AHEAD + c * SENSOR_SIDE * side];
    }
    function sees(side) {
      const p = sensorPos(side);
      const reach = T.half * (0.5 + 0.2 * +inputs.sens.value); // more sensitive = notices the tape from farther away
      return distToLine(p[0], p[1]) < reach;
    }
    function reset() {
      bot = { x: 280, y: T.y - T.R, h: 0, vl: 0, vr: 0, stopped: false };
      laps = 0; lost = 0; lapStart = 0; lastLap = null; simTime = 0; lastX = bot.x; action = "waiting";
      draw(false, false);
      updateText(false, false);
    }
    function updateText(L, R) {
      box.querySelector("#rb-sensors").textContent = (L ? "TAPE" : "white") + " / " + (R ? "TAPE" : "white");
      box.querySelector("#rb-action").textContent = action;
      box.querySelector("#rb-laps").textContent = laps;
      box.querySelector("#rb-lap").textContent = lastLap ? lastLap.toFixed(1) + " s" : "—";
      box.querySelector("#rb-lost").textContent = lost;
    }
    function draw(L, R) {
      ctx.clearRect(0, 0, 560, 300);
      ctx.fillStyle = "#d8c9b0"; ctx.fillRect(0, 0, 560, 300);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(40, 20, 480, 260);
      ctx.strokeStyle = "#26292b"; ctx.lineWidth = T.half * 2;
      ctx.beginPath(); ctx.moveTo(T.x1, T.y - T.R); ctx.lineTo(T.x2, T.y - T.R);
      ctx.arc(T.x2, T.y, T.R, -Math.PI / 2, Math.PI / 2); ctx.lineTo(T.x1, T.y + T.R);
      ctx.arc(T.x1, T.y, T.R, Math.PI / 2, Math.PI * 1.5); ctx.stroke();
      ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(280, T.y - T.R - 14); ctx.lineTo(280, T.y - T.R - 22); ctx.stroke();
      ctx.fillStyle = "#163d24"; ctx.font = "800 12px Nunito Sans, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("start", 280, T.y - T.R - 26);
      ctx.save(); ctx.translate(bot.x, bot.y); ctx.rotate(bot.h);
      ctx.fillStyle = "#26292b"; ctx.fillRect(-12, -17, 10, 5); ctx.fillRect(-12, 12, 10, 5);
      ctx.fillStyle = "#2f6fc4"; ctx.strokeStyle = "#1d4f91"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-14, -12, 28, 24, 5) : ctx.rect(-14, -12, 28, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f5c431"; ctx.fillRect(12, -11, 5, 22);
      ctx.restore();
      [[-1, L], [1, R]].forEach(function (pair) {
        const p = sensorPos(pair[0]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, Math.PI * 2);
        ctx.fillStyle = pair[1] ? "#4ce06a" : "#d6372e"; ctx.fill();
        ctx.strokeStyle = "#26292b"; ctx.lineWidth = 1; ctx.stroke();
      });
      ctx.fillStyle = "#5c6a60"; ctx.font = "700 11px Nunito Sans, sans-serif"; ctx.textAlign = "left";
      ctx.fillText("sensor dots: green = sees tape, red = sees white", 48, 272);
    }
    function physics(dt) {
      simTime += dt;
      const L = sees(-1), R = sees(1);
      const base = +inputs.speed.value, turn = +inputs.turn.value;
      let tl = base, tr = base;
      if (L && R) { tl = 0; tr = 0; action = "both on tape: stop"; }
      else if (L) { tl = turn; action = "steer left"; }
      else if (R) { tr = turn; action = "steer right"; }
      else action = "go straight";
      // Motors take a moment to speed up or slow down
      const k = Math.min(1, dt / 0.15);
      bot.vl += (tl - bot.vl) * k; bot.vr += (tr - bot.vr) * k;
      const vl = bot.vl * PX_PER_SPEED, vr = bot.vr * PX_PER_SPEED;
      bot.h += (vl - vr) / WHEEL_BASE * dt; // a slower left wheel turns the robot left
      const v = (vl + vr) / 2;
      bot.x += Math.cos(bot.h) * v * dt; bot.y += Math.sin(bot.h) * v * dt;
      // Lap counting: crossing the start line on the top straight, moving right
      if (lastX < 280 && bot.x >= 280 && bot.y < T.y) {
        if (simTime - lapStart > 2) { laps += 1; lastLap = simTime - lapStart; }
        lapStart = simTime;
      }
      lastX = bot.x;
      // Lost the line completely: count it and put the robot back at the start
      if (distToLine(bot.x, bot.y) > 40 || bot.x < 30 || bot.x > 530 || bot.y < 10 || bot.y > 290) {
        lost += 1;
        bot = { x: 280, y: T.y - T.R, h: 0, vl: 0, vr: 0 };
        lapStart = simTime; lastX = bot.x;
      }
      return [L, R];
    }
    const loop = frameLoop(function (dt) {
      let lr = [false, false];
      const n = Math.max(1, Math.ceil(dt / 0.01)); // the code checks its sensors about every 10 ms
      for (let i = 0; i < n; i++) lr = physics(dt / n);
      draw(lr[0], lr[1]);
      updateText(lr[0], lr[1]);
    });
    Object.keys(inputs).forEach(function (key) {
      inputs[key].addEventListener("input", function () { box.querySelector("#" + inputs[key].id + "-out").textContent = inputs[key].value; });
    });
    play.addEventListener("click", function () {
      if (loop.running) loop.stop(); else loop.start();
      setPlaying(play, loop.running);
    });
    box.querySelector("#rb-reset").addEventListener("click", reset);
    reset();
    return { stop: loop.stop };
  }

  return { gears: gears, traffic: traffic, robot: robot };
})();
