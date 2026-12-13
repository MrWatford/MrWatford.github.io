/* =========================================================
   Cheeto's terrarium (cheeto/index.html)
   A drawing of Cheeto's real tank: black glass tank, two dome
   lamps, skull hide with moss, mossy rock stack, half-log hide,
   water dish, slate rock stack with a branch, sand, plants,
   and a thermometer. Click anything to see Cheeto react.

   Needs: js/cheeto/cheeto-art.js and css/cheeto.css.
   Test hook: window.__cheeto  (go, feed, lamps, state)
   ========================================================= */
(function () {
  "use strict";
  const stage = document.getElementById("tank");
  const sayBox = document.getElementById("tank-say");
  if (!stage || !window.CheetoArt) return;

  const NS = "http://www.w3.org/2000/svg";
  const W = 1000, H = 640;
  const S = 1.04;                     // Cheeto's size in the tank
  const FRONT_Y = 604;                // the open sand lane in front of everything
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- The drawing ---------- */
  const sandDots = [];
  for (let i = 0; i < 140; i++) {
    const x = 50 + ((i * 397) % 900), y = 486 + ((i * 131) % 112);
    sandDots.push('<circle cx="' + x + '" cy="' + y + '" r="' + (1 + (i % 3) * 0.6) + '" fill="' + (i % 4 ? "#c9a46b" : "#f6e6c2") + '"/>');
  }
  function tuft(x, y, s, label) {
    s = s || 1;
    const hotspot = label ? ' class="tk-plant tk-hit tk-grass" data-spot="grass" aria-label="' + label + '"' : ' class="tk-plant"';
    return '<g' + hotspot + ' transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M0 0C-4-14-14-22-20-26M0 0C-1-16 0-26 2-34M0 0C4-12 12-20 20-24M0 0C-8-8-16-10-24-10M0 0C8-8 16-10 24-8" stroke="#5e9a3a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M0 0C-2-10-8-16-12-20M0 0C2-10 6-16 10-22" stroke="#8cc152" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
  }
  function succulent(x, y, s) {
    return '<g class="tk-plant" transform="translate(' + x + ' ' + y + ') scale(' + (s || 1) + ')">' +
      '<path d="M0 0C-18-4-22-16-14-18-6-20-2-8 0 0Z" fill="#6aa84f"/><path d="M0 0C18-4 22-16 14-18 6-20 2-8 0 0Z" fill="#6aa84f"/>' +
      '<path d="M0 0C-8-14-6-28 0-30 6-28 8-14 0 0Z" fill="#8cc152"/><path d="M0 0C-12-2-16-8-12-10" stroke="#3f7a2b" stroke-width="1.5" fill="none"/></g>';
  }

  stage.innerHTML =
    '<svg class="tk-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-labelledby="tank-title">' +
    '<title id="tank-title">A drawing of Cheeto’s tank</title>' +
    '<defs>' +
      '<linearGradient id="tk-back" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4038"/><stop offset="1" stop-color="#23281f"/></linearGradient>' +
      '<linearGradient id="tk-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8b981"/><stop offset="1" stop-color="#ecd3a2"/></linearGradient>' +
      '<radialGradient id="tk-glow" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#ffe7a3" stop-opacity="0.75"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="tk-slate-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7d8386"/><stop offset="1" stop-color="#55595b"/></linearGradient>' +
      '<linearGradient id="tk-bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3ecd9"/><stop offset="1" stop-color="#cfc2a2"/></linearGradient>' +
      '<linearGradient id="tk-bark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#5b3a1d"/></linearGradient>' +
    '</defs>' +
    // back of the tank
    '<rect x="44" y="104" width="912" height="500" fill="url(#tk-back)"/>' +
    '<path d="M44 380C140 360 220 392 320 372S520 350 620 376 820 360 956 380V470H44Z" fill="#2d3229" opacity="0.8"/>' +
    // lamp light (changes with the lamps)
    '<g class="tk-light tk-light-1"><path d="M200 112L80 520H420L300 112Z" fill="url(#tk-glow)"/></g>' +
    '<g class="tk-light tk-light-2"><path d="M770 112L630 520H940L830 112Z" fill="url(#tk-glow)"/></g>' +

    '<g id="tk-back-layer">' +
      // mossy rock stack, back left
      '<g class="tk-hit" id="tk-mossrock" data-spot="mossrock" aria-label="Mossy rock stack">' +
        '<path d="M64 520L70 446C90 430 150 426 210 436L226 520Z" fill="#8b6f4e"/>' +
        '<path d="M80 446L86 392C110 378 170 378 204 390L210 440C160 430 110 432 80 446Z" fill="#a0805c"/>' +
        '<path d="M92 392L100 344C124 332 168 334 190 344L200 390C168 380 120 380 92 392Z" fill="#8b6f4e"/>' +
        '<path d="M70 446C110 432 160 430 212 438M84 392C120 380 170 380 206 390M96 344C130 334 170 334 194 344" stroke="#5c4632" stroke-width="3" fill="none"/>' +
        '<path d="M98 346C112 326 150 322 186 340 168 334 140 334 98 346Z" fill="#5e9a3a"/>' +
        '<path d="M82 394C96 386 110 388 120 392 106 396 94 398 82 394ZM150 386C170 380 190 384 204 392 184 394 166 392 150 386Z" fill="#6aa84f"/>' +
        tuft(150, 342, 0.9) + tuft(110, 346, 0.7) +
      '</g>' +
      // slate rock stack with branch, back right
      '<g class="tk-hit" id="tk-slate" data-spot="slate" aria-label="Slate rock stack and branch">' +
        '<path d="M716 560L724 488H948L952 560Z" fill="url(#tk-slate-fill)"/>' +
        '<path d="M738 492L744 438H930L936 492Z" fill="#6c7275"/>' +
        '<path d="M752 440L764 386C800 376 880 376 916 386L922 440Z" fill="url(#tk-slate-fill)"/>' +
        '<path d="M724 490H950M742 438H934M762 388H918" stroke="#3f4345" stroke-width="3"/>' +
        '<path d="M730 520h60M820 470h70M790 414h80" stroke="#8e9497" stroke-width="2"/>' +
        '<path d="M772 388L782 336C814 326 868 326 898 336L906 388Z" fill="#6c7275"/><path d="M778 338C812 330 866 330 900 338" stroke="#3f4345" stroke-width="3" fill="none"/>' +
        '<g transform="translate(0 -50)">' +
        '<path d="M700 404C760 374 840 366 960 352L962 368C850 380 770 390 708 418Z" fill="url(#tk-bark)"/>' +
        '<path d="M740 388l14-4M800 376l18-3M870 368l16-2" stroke="#3e2711" stroke-width="2"/>' +
        '<path d="M700 404c-8 2-10 10-2 14" fill="#5b3a1d"/>' +
        succulent(930, 352, 0.9) +
      '</g></g>' +
    '</g>' +

    // sand
    '<path d="M44 476C200 468 400 474 520 470S820 466 956 476V604H44Z" fill="url(#tk-sand)"/>' +
    '<g opacity="0.55">' + sandDots.join("") + '</g>' +

    // Cheeto sits in one of these two layers (behind the hides or in front)
    '<g id="tk-mid"></g>' +

    '<g id="tk-front-layer">' +
      // skull hide with moss (front left)
      '<g class="tk-hit" id="tk-skull" data-spot="skull" aria-label="Skull hide">' +
        '<path d="M96 568C88 520 104 468 160 448 220 428 290 452 304 504 312 532 306 556 300 568Z" fill="url(#tk-bone)" stroke="#a39572" stroke-width="2"/>' +
        '<path d="M120 470C150 446 210 440 250 452 214 446 170 452 120 470Z" fill="#5e9a3a"/>' +
        '<path d="M110 486C134 456 196 438 250 448 280 456 296 470 300 482 270 462 200 452 150 466 130 472 118 480 110 486Z" fill="#6aa84f"/>' +
        '<ellipse cx="166" cy="514" rx="26" ry="22" fill="#2a241a"/>' +
        '<ellipse cx="244" cy="514" rx="24" ry="21" fill="#2a241a"/>' +
        '<path d="M204 528l-10 20h20Z" fill="#2a241a"/>' +
        '<path d="M140 568v-12h14v12M160 568v-14h14v14M180 568v-14h14v14M200 568v-14h14v14M220 568v-14h14v14M240 568v-12h14v12" fill="#efe6cf" stroke="#a39572" stroke-width="1.5"/>' +
        '<path d="M100 540C112 548 124 552 136 552" stroke="#a39572" stroke-width="2" fill="none"/>' +
        tuft(126, 470, 0.6) +
      '</g>' +
      // half-log hide (center)
      '<g class="tk-hit" id="tk-log" data-spot="log" aria-label="Half-log hide">' +
        '<path d="M396 572C392 520 420 478 490 474S590 512 588 572Z" fill="url(#tk-bark)"/>' +
        '<path d="M410 560C412 520 432 494 460 488M440 566C444 530 456 506 480 496M520 492C548 500 566 520 572 560" stroke="#3e2711" stroke-width="3" fill="none"/>' +
        '<path d="M560 572C560 534 570 510 584 506 596 520 600 548 596 572Z" fill="#231709"/>' +
        '<path d="M556 572C556 530 568 504 586 502" stroke="#b58552" stroke-width="5" fill="none"/>' +
      '</g>' +
      '<ellipse class="tk-hit" id="tk-stone" data-spot="stone" aria-label="Small stone" cx="478" cy="590" rx="24" ry="12" fill="#3c3a36"/>' +
      // water dish
      '<g class="tk-hit" id="tk-dish" data-spot="dish" aria-label="Water dish">' +
        '<ellipse cx="664" cy="584" rx="62" ry="20" fill="#8d9296"/>' +
        '<path d="M602 584c2 12 28 20 62 20s60-8 62-20v8c-2 12-28 20-62 20s-60-8-62-20Z" fill="#6c7175"/>' +
        '<ellipse class="tk-water" cx="664" cy="582" rx="48" ry="13" fill="#9fd3e8"/>' +
        '<path class="tk-ripple" d="M640 582c10-4 22-4 32 0" stroke="#e8f7fd" stroke-width="2" fill="none"/>' +
      '</g>' +
      tuft(338, 578, 0.8, "Left grass tuft") + succulent(616, 520, 0.8) + tuft(932, 572, 0.75, "Right grass tuft") +
    '</g>' +

    // mealworm (only shows when you feed)
    '<g id="tk-worm" style="display:none"><path d="M-14 0C-8-6 0 6 6 0S14-4 16 0" stroke="#d9a441" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<path d="M-10-2v4M-4 0v4M2 0v4M8-2v4" stroke="#9c6b1f" stroke-width="1.5"/></g>' +

    // glass, thermometer, frame, lid, lamps
    '<path d="M60 120L180 120 90 500Z" fill="#fff" opacity="0.05"/><path d="M880 120h40L860 560h-30Z" fill="#fff" opacity="0.04"/>' +
    '<g class="tk-hit" id="tk-thermo" data-spot="thermo" aria-label="Thermometer">' +
      '<circle cx="890" cy="186" r="30" fill="#f4f4f0" stroke="#222" stroke-width="5"/>' +
      '<path d="M868 198A24 24 0 0 1 912 198" stroke="#d8d8d0" stroke-width="6" fill="none"/>' +
      '<path d="M868 198A24 24 0 0 1 878 172" stroke="#4a8fd8" stroke-width="6" fill="none"/>' +
      '<path d="M902 172A24 24 0 0 1 912 198" stroke="#e0533d" stroke-width="6" fill="none"/>' +
      '<g class="tk-needle"><path d="M890 190L890 164" stroke="#222" stroke-width="3" stroke-linecap="round"/></g><circle cx="890" cy="190" r="4" fill="#222"/>' +
    '</g>' +
    '<rect class="tk-glass" x="44" y="104" width="912" height="500" fill="#bfe3ff" opacity="0.04"/>' +
    '<rect class="tk-night" x="44" y="104" width="912" height="500" fill="#0b1a3a"/>' +
    '<rect x="36" y="96" width="928" height="516" fill="none" stroke="#141414" stroke-width="16" rx="4"/>' +
    '<rect x="28" y="600" width="944" height="22" fill="#141414" rx="4"/>' +
    '<g id="tk-glasshit" class="tk-hit" data-spot="glass" aria-label="Tank glass"><rect x="44" y="104" width="30" height="360" fill="transparent"/></g>' +
    '<rect x="40" y="84" width="920" height="16" fill="#3a3a3a"/><path d="M40 92H960" stroke="#5a5a5a" stroke-width="2" stroke-dasharray="3 5"/>' +
    lamp(240, 1) + lamp(800, 2) +
    '</svg>';

  function lamp(x, n) {
    return '<g class="tk-hit tk-lamp" id="tk-lamp-' + n + '" data-spot="lamp" data-lamp="' + n + '" aria-label="Heat lamp ' + n + '">' +
      '<path d="M' + x + ' 4v28" stroke="#222" stroke-width="5"/>' +
      '<rect x="' + (x - 14) + '" y="26" width="28" height="14" rx="4" fill="#2a2a2a"/>' +
      '<path d="M' + (x - 72) + ' 86C' + (x - 70) + ' 50 ' + (x - 40) + ' 36 ' + x + ' 36S' + (x + 70) + ' 50 ' + (x + 72) + ' 86Z" fill="#1d1d1d"/>' +
      '<path d="M' + (x - 60) + ' 70C' + (x - 52) + ' 52 ' + (x - 30) + ' 44 ' + (x - 6) + ' 42" stroke="#4a4a4a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<ellipse class="tk-bulb" cx="' + x + '" cy="86" rx="56" ry="6" fill="#ffd36b"/>' +
      '</g>';
  }

  const svg = stage.querySelector("svg");
  const mid = svg.querySelector("#tk-mid");
  const front = svg.querySelector("#tk-front-layer");
  const worm = svg.querySelector("#tk-worm");

  /* ---------- Cheeto ---------- */
  const gecko = document.createElementNS(NS, "g");
  gecko.setAttribute("class", "tk-gecko tk-hit");
  gecko.setAttribute("data-spot", "cheeto");
  gecko.setAttribute("aria-label", "Cheeto");
  const inner = document.createElementNS(NS, "g");     // the drawing (moves live here)
  gecko.appendChild(inner);
  function drawGecko(hol) {
    inner.innerHTML = window.CheetoArt.svg({ hat: window.CheetoArt.hat(hol) }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  }
  window.CheetoArt.onHoliday(drawGecko);

  const pos = { x: 560, y: FRONT_Y, face: 1, layer: "front" };
  function place() {
    const s = S * pos.face;
    gecko.setAttribute("transform", "translate(" + (pos.x - 122 * s).toFixed(1) + " " + (pos.y - 86 * S).toFixed(1) + ") scale(" + s + " " + S + ")");
  }
  function setLayer(layer) {
    pos.layer = layer;
    if (layer === "back") mid.appendChild(gecko);        // behind the hides
    else svg.insertBefore(gecko, worm);                   // in front of everything on the sand
  }
  setLayer("front"); place();

  /* Spots Cheeto can go to. "path" points are walked in order from the front lane. */
  const SPOTS = {
    open:     { x: 560, y: FRONT_Y, face: 1, layer: "front" },
    skull:    { x: 190, y: 548, face: 1, layer: "back", enter: { x: 340, y: FRONT_Y } },
    skullPeek:{ x: 246, y: 548, face: 1, layer: "back", enter: { x: 340, y: FRONT_Y } },
    log:      { x: 462, y: 552, face: 1, layer: "back", enter: { x: 600, y: FRONT_Y } },
    logPeek:  { x: 508, y: 552, face: 1, layer: "back", enter: { x: 600, y: FRONT_Y } },
    dish:     { x: 548, y: 600, face: 1, layer: "front" },
    bask:     { x: 812, y: 338, face: -1, layer: "front", path: [{ x: 700, y: FRONT_Y }, { x: 726, y: 560 }, { x: 748, y: 492 }, { x: 770, y: 438 }, { x: 786, y: 388 }, { x: 806, y: 338 }] },
    glass:    { x: 150, y: FRONT_Y, face: -1, layer: "front" }
  };

  /* ---------- Walking ---------- */
  let busy = false, walkToken = 0;
  function walkTo(points, speed) {
    const token = ++walkToken;
    return new Promise(function (done) {
      let i = 0;
      function next() {
        if (token !== walkToken) return done(false);
        if (i >= points.length) { inner.classList.remove("ch-walking", "ch-running"); return done(true); }
        const p = points[i++];
        if (p.layer) setLayer(p.layer);
        const dx = p.x - pos.x, dy = p.y - pos.y, dist = Math.hypot(dx, dy);
        if (Math.abs(dx) > 4) pos.face = dx > 0 ? 1 : -1;
        if (dist < 2 || reduce) { pos.x = p.x; pos.y = p.y; if (p.face) pos.face = p.face; place(); return next(); }
        inner.classList.add("ch-walking");
        inner.classList.toggle("ch-running", (speed || 150) > 200);
        const t0 = performance.now(), dur = dist / (speed || 150) * 1000, x0 = pos.x, y0 = pos.y;
        (function step(now) {
          if (token !== walkToken) return done(false);
          const k = Math.min(1, (now - t0) / dur);
          pos.x = x0 + dx * k; pos.y = y0 + dy * k; place();
          if (k < 1) requestAnimationFrame(step);
          else { if (p.face) { pos.face = p.face; place(); } next(); }
        })(t0);
      }
      next();
    });
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? Math.min(ms, 300) : ms));

  // Route from where Cheeto is now to a spot
  function routeTo(name) {
    const sp = SPOTS[name], pts = [];
    const here = currentSpot;
    // leave the current spot first
    if (here && SPOTS[here]) {
      const from = SPOTS[here];
      if (from.enter) pts.push({ x: from.enter.x, y: from.enter.y, layer: "back" }, { x: from.enter.x, y: from.enter.y, layer: "front" });
      if (from.path) from.path.slice().reverse().forEach((p) => pts.push(p));
    }
    if (sp.enter) pts.push({ x: sp.enter.x, y: FRONT_Y }, { x: sp.enter.x, y: sp.enter.y, layer: "back" });
    if (sp.path) sp.path.forEach((p) => pts.push(p));
    pts.push({ x: sp.x, y: sp.y, face: sp.face, layer: sp.layer });
    return pts;
  }
  let currentSpot = "open";
  async function go(name, speed) {
    const ok = await walkTo(routeTo(name), speed);
    if (ok) currentSpot = name;
    return ok;
  }

  /* ---------- Talking ---------- */
  let sayTimer = 0;
  function say(text) {
    if (!sayBox) return;
    sayBox.textContent = text;
    sayBox.classList.remove("tk-say-pop"); void sayBox.offsetWidth; sayBox.classList.add("tk-say-pop");
    clearTimeout(sayTimer);
  }
  const play = (m) => window.CheetoArt.play(inner, m);

  /* ---------- Lamps, day and night ---------- */
  const lamps = { 1: true, 2: true };
  function setLamps() {
    stage.classList.toggle("tk-lamp1-off", !lamps[1]);
    stage.classList.toggle("tk-lamp2-off", !lamps[2]);
    stage.classList.toggle("tk-is-night", !lamps[1] && !lamps[2]);
    const btn = document.getElementById("tk-lights");
    if (btn) btn.textContent = (lamps[1] || lamps[2]) ? "🌙 Turn the lamps off" : "☀️ Turn the lamps on";
  }

  /* ---------- What happens when you click things ---------- */
  const lines = {
    cheeto: [
      ["blink", "Blink! Leopard geckos have eyelids they can close. Many other kinds of geckos can’t do that."],
      ["lick", "Cheeto is licking his lips. Lizards use their tongues to pick up smells and tastes around them."],
      ["wag", "Tail wiggle! A leopard gecko’s tail may shake when it is hunting."],
      ["chirp", "Chirp! Leopard geckos can make little chirping sounds when they are startled or annoyed."],
      ["look", "Cheeto is looking around. He watches for movement, like a cricket hopping by."],
      ["yawn", "A big yawn. Cheeto is a reptile, so he gets his body heat from the warm and cool spots around him."]
    ]
  };
  let cheetoLine = 0;

  async function act(spot) {
    if (busy) return;
    busy = true;
    try {
      switch (spot) {
        case "cheeto": {
          const [move, text] = lines.cheeto[cheetoLine++ % lines.cheeto.length];
          play(move); if (move === "chirp") play("bob");
          say(text); await wait(1400); break;
        }
        case "skull":
          say("Cheeto heads for his skull hide. Hides give him a dark, safe place to rest, like a burrow in the wild.");
          await go("skull"); await wait(1600);
          say("Peek-a-boo! Leopard geckos spend the bright part of the day in burrows and shady places.");
          await go("skullPeek", 90); play("look"); await wait(1800); break;
        case "log":
          say("Into the half-log he goes. It feels like a hollow log or a crack in the rocks.");
          await go("log"); await wait(1500);
          await go("logPeek", 80); play("blink"); say("There he is! Only his head is poking out."); await wait(1500); break;
        case "dish":
          say("Cheeto walks over for a drink from his water dish.");
          await go("dish"); stage.classList.add("tk-drinking");
          play("lick"); await wait(850); play("lick"); await wait(850);
          stage.classList.remove("tk-drinking");
          say("Slurp! Fresh water every day keeps Cheeto healthy. Tell Mr. Watford if the dish ever looks empty."); await wait(800); break;
        case "slate": case "mossrock":
          if (spot === "mossrock") say("These mossy rocks make little ledges and shady gaps for Cheeto to explore.");
          else say("Cheeto climbs the rocks to bask under the warm lamp.");
          await go("bask"); play("yawn");
          if (spot === "slate") say("Basking! The lamp warms the rocks. When Cheeto gets warm enough, he can move to a cooler spot.");
          await wait(1600); break;
        case "stone": case "grass":
          say(spot === "stone" ? "Just a small, smooth stone. Cheeto walks right over it." : "Little plants make the tank look like a rocky, dry grassland.");
          stage.querySelectorAll(".tk-plant").forEach((p) => { p.classList.remove("tk-rustle"); void p.getBBox(); p.classList.add("tk-rustle"); });
          play("look"); await wait(1200); break;
        case "glass":
          say("Cheeto can’t climb the glass. Leopard geckos don’t have the sticky toe pads that some geckos use to climb smooth walls.");
          await go("glass"); play("look"); await wait(1500); break;
        case "thermo":
          stage.classList.remove("tk-thermo-go"); void stage.offsetWidth; stage.classList.add("tk-thermo-go");
          say((lamps[1] || lamps[2]) ? "The thermometer checks the tank’s temperature. The lamps make one side warm and the other side cooler, so Cheeto can pick the spot he needs."
                                     : "With the lamps off, the tank slowly cools down, like the desert does at night.");
          await wait(1400); break;
        case "lamp": break;
      }
    } finally { busy = false; }
  }

  async function toggleLamps(n) {
    if (n) lamps[n] = !lamps[n];
    else { const on = !(lamps[1] || lamps[2]); lamps[1] = lamps[2] = on; }
    setLamps();
    if (!lamps[1] && !lamps[2]) {
      say("Night time! Leopard geckos are most active around dawn and dusk, when the desert is cooler. Watch Cheeto wander.");
      if (!busy) { busy = true; try { await go("open", 180); play("look"); } finally { busy = false; } }
    } else if (lamps[1] && lamps[2]) {
      say("Lamps on. The warm light makes basking spots on the rocks, like sunshine in the desert.");
    } else {
      say("One lamp is off. Now only part of the tank is getting extra warmth.");
    }
  }

  async function feed() {
    if (busy) return;
    busy = true;
    try {
      const wx = 300 + Math.round(Math.random() * 420);
      if (currentSpot !== "open") await go("open");
      worm.style.display = "";
      worm.setAttribute("transform", "translate(" + wx + " " + (FRONT_Y + 6) + ")");
      worm.classList.add("tk-wiggle");
      say("A mealworm! Leopard geckos eat insects, like crickets and mealworms.");
      const stop = wx + (wx > pos.x ? -92 : 92);
      await walkTo([{ x: stop, y: FRONT_Y }], 110);
      pos.face = wx > pos.x ? 1 : -1; place();
      play("wag"); play("look");
      say("See his tail shaking? That can happen when a leopard gecko is hunting.");
      await wait(1400);
      await walkTo([{ x: wx + (wx > pos.x ? -78 : 78), y: FRONT_Y }], 420);  // pounce!
      worm.style.display = "none"; worm.classList.remove("tk-wiggle");
      play("lick");
      say("Gulp! Cheeto snapped it up. In class, Mr. Watford gives him his food. Never feed Cheeto yourself.");
      await wait(1200);
    } finally { busy = false; }
  }

  /* Hook up clicks and keyboard */
  svg.querySelectorAll(".tk-hit").forEach(function (el) {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
  });
  function handle(e) {
    const hit = e.target.closest && e.target.closest(".tk-hit");
    if (!hit) return;
    if (e.type === "keydown") { if (e.key !== "Enter" && e.key !== " ") return; e.preventDefault(); }
    const spot = hit.getAttribute("data-spot");
    if (spot === "lamp") return toggleLamps(+hit.getAttribute("data-lamp"));
    if (spot) act(spot);
  }
  svg.addEventListener("click", handle);
  svg.addEventListener("keydown", handle);

  const feedBtn = document.getElementById("tk-feed");
  const lightBtn = document.getElementById("tk-lights");
  const surpriseBtn = document.getElementById("tk-surprise");
  if (feedBtn) feedBtn.addEventListener("click", feed);
  if (lightBtn) lightBtn.addEventListener("click", () => toggleLamps(0));
  if (surpriseBtn) surpriseBtn.addEventListener("click", () => {
    const pick = ["cheeto", "skull", "log", "dish", "slate", "glass", "thermo"];
    act(pick[Math.floor(Math.random() * pick.length)]);
  });
  setLamps();

  /* ---------- On his own: blinks, looks, and little walks ---------- */
  let idleCount = 0;
  setInterval(function () {
    if (busy || document.hidden) return;
    idleCount++;
    const night = !lamps[1] && !lamps[2];
    if (!reduce && (night ? idleCount % 2 === 0 : idleCount % 4 === 0)) {
      const places = night ? ["open", "dish", "glass", "logPeek", "skullPeek"] : ["skull", "log", "bask", "open", "dish", "skullPeek"];
      busy = true;
      go(places[Math.floor(Math.random() * places.length)], night ? 170 : 120).then(() => { busy = false; });
    } else {
      play(["blink", "look", "lick", "blink"][idleCount % 4]);
    }
  }, 4500);

  say("Click Cheeto, his hides, the rocks, the water dish, the lamps, or the thermometer.");

  window.__cheeto = { go: go, act: act, feed: feed, lamps: toggleLamps,
    state: () => ({ x: pos.x, y: pos.y, face: pos.face, layer: pos.layer, spot: currentSpot, busy: busy, lamps: Object.assign({}, lamps) }) };
})();
