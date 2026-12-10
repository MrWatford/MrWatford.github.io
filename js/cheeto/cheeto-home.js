/* =========================================================
   Cheeto on the homepage (index.html, "Meet Cheeto" card)
   A small drawing of his tank. Tap it and Cheeto does a trick
   and says something. His full page is cheeto/index.html.
   Needs: js/cheeto/cheeto-art.js and css/cheeto.css.
   ========================================================= */
(function () {
  "use strict";
  /* Cheeto inside the little tank in the drawn classroom (top of the homepage) */
  const roomGecko = document.querySelector(".hotspot.terrarium .tr-gecko");
  if (roomGecko && window.CheetoArt) {
    window.CheetoArt.onHoliday(function (h) {
      roomGecko.innerHTML = window.CheetoArt.svg({ hat: window.CheetoArt.hat(h) }).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    });
    const moves = ["blink", "wag", "look", "blink", "lick"];
    let m = 0;
    setInterval(function () { if (!document.hidden) window.CheetoArt.play(roomGecko, moves[m++ % moves.length]); }, 3500);
  }

  const tank = document.getElementById("cheeto-home-tank");
  const sayEl = document.getElementById("cheeto-home-say");
  const daysEl = document.getElementById("cheeto-home-days");
  if (!tank || !window.CheetoArt) return;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // How many days Cheeto has been in our class (he arrived September 11, 2026)
  const start = new Date(2026, 8, 11), now = new Date();
  const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - start) / 86400000);
  if (daysEl && days > 0) daysEl.textContent = "🗓️ Part of our class for " + days.toLocaleString() + " days";

  // A simple version of his tank: dark back, sand, skull hide, half-log, water dish, lamp glow
  const scene = document.createElement("span");
  scene.setAttribute("aria-hidden", "true");
  scene.innerHTML =
    '<svg class="ck-scene" viewBox="0 0 500 300" preserveAspectRatio="xMidYMax slice">' +
      '<defs><radialGradient id="ck-glow" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#ffe7a3" stop-opacity="0.6"/><stop offset="1" stop-color="#ffe7a3" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="500" height="300" fill="#2f352d"/>' +
      '<path d="M90 0L20 240H220L150 0ZM390 0L300 240H480L430 0Z" fill="url(#ck-glow)"/>' +
      '<path d="M380 250L386 196H478L482 250ZM392 198L398 160H470L474 198Z" fill="#666c6f"/><path d="M386 198H478M398 160H470" stroke="#3f4345" stroke-width="2"/>' +
      '<path d="M360 168C400 150 450 142 500 138V148C450 154 404 162 366 178Z" fill="#6e4524"/>' +
      '<path d="M0 222C120 214 300 220 500 216V300H0Z" fill="#e2c38c"/>' +
      '<path d="M22 268C18 238 30 212 64 202 100 192 138 206 146 236 150 252 148 262 144 268Z" fill="#ebe3cd" stroke="#a39572" stroke-width="1.5"/>' +
      '<path d="M36 214C60 196 104 192 136 210 110 202 70 202 36 214Z" fill="#6aa84f"/>' +
      '<ellipse cx="66" cy="238" rx="14" ry="12" fill="#2a241a"/><ellipse cx="110" cy="238" rx="13" ry="11" fill="#2a241a"/>' +
      '<path d="M190 272C188 240 204 218 244 216S298 240 296 272Z" fill="#7a4d27"/><path d="M282 272C282 250 288 236 296 234 302 244 304 258 302 272Z" fill="#231709"/>' +
      '<ellipse cx="340" cy="276" rx="34" ry="10" fill="#8d9296"/><ellipse cx="340" cy="274" rx="25" ry="7" fill="#9fd3e8"/>' +
      '<rect x="0" y="0" width="500" height="300" fill="none" stroke="#141414" stroke-width="14"/>' +
    '</svg>';
  tank.insertBefore(scene.firstChild, tank.firstChild);

  const gecko = document.createElement("span");
  gecko.className = "ck-gecko";
  tank.appendChild(gecko);
  window.CheetoArt.onHoliday(function (h) { gecko.innerHTML = window.CheetoArt.svg({ hat: window.CheetoArt.hat(h) }); });
  const drawing = () => gecko.querySelector(".ch-svg");

  const tricks = [
    ["blink", "Blink! Leopard geckos can close their eyes. Many other geckos can’t."],
    ["wag", "Wiggle, wiggle! His tail may shake like that when he hunts."],
    ["lick", "Lick! Cheeto uses his tongue to pick up smells around him."],
    ["chirp", "Chirp! Leopard geckos can make little squeaks and chirps."],
    ["look", "Cheeto is looking around his tank."],
    ["yawn", "A big gecko yawn."],
    ["walk", "Off he goes! Cheeto likes to explore when it’s calm."]
  ];
  let n = 0, side = 0, busy = false;
  const spots = ["26%", "4%", "44%"];
  tank.addEventListener("click", function () {
    if (busy) return;
    const t = tricks[n++ % tricks.length];
    if (sayEl) sayEl.textContent = t[1];
    if (t[0] === "walk") {
      busy = true;
      const next = (side + 1) % spots.length;
      gecko.classList.toggle("ck-flip", parseFloat(spots[next]) < parseFloat(spots[side]));
      side = next;
      const d = drawing(); if (d && !reduce) d.classList.add("ch-walking");
      gecko.style.left = spots[side];
      setTimeout(function () { if (d) d.classList.remove("ch-walking"); gecko.classList.remove("ck-flip"); busy = false; }, reduce ? 50 : 1650);
    } else {
      window.CheetoArt.play(drawing(), t[0]);
      if (t[0] === "chirp") window.CheetoArt.play(drawing(), "bob");
    }
  });

  // Every so often he blinks or looks around by himself
  if (!reduce) setInterval(function () {
    if (!busy && !document.hidden) window.CheetoArt.play(drawing(), Math.random() < 0.6 ? "blink" : "look");
  }, 5000);
})();
