/* =========================================================
   Cheeto the leopard gecko — the drawing
   One side-view drawing of Cheeto (facing right) that every
   Cheeto feature uses: the homepage card, his terrarium page,
   and the little visits on other pages.

   CheetoArt.svg({ hat })  -> the drawing as SVG text
   CheetoArt.hat(id)       -> a holiday hat for today's holiday id
                              (christmas, newyear, …) or "" for none
   CheetoArt.play(el, name)-> play one move on a drawing:
       "blink", "lick", "wag", "look", "yawn", "bob", "chirp"
   The moves themselves are CSS animations in css/cheeto.css.
   ========================================================= */
(function () {
  "use strict";

  // Holiday hats that sit on top of Cheeto's head (drawn at 0,0 = top of head)
  const HATS = {
    christmas: '<g class="ch-hat"><path d="M-14 2C-10-14 2-24 16-18l-3 7C5-15-3-8-6 3Z" fill="#c62828"/><path d="M-17 1c10-4 20-4 30 1v6c-10-4-20-4-30-1Z" fill="#fff"/><circle cx="16" cy="-17" r="4.5" fill="#fff"/></g>',
    newyear: '<g class="ch-hat"><path d="M-9 3L0-22 9 3Z" fill="#7b4bd1"/><path d="M-6-5h12M-3-13h6" stroke="#f5c431" stroke-width="3"/><circle cx="0" cy="-23" r="3.5" fill="#f5c431"/></g>',
    valentine: '<g class="ch-hat"><path d="M0 0C-12-8-10-18-3-16-1-15 0-13 0-12 0-13 1-15 3-16 10-18 12-8 0 0Z" fill="#e0457b"/></g>',
    stpatrick: '<g class="ch-hat"><rect x="-12" y="-16" width="24" height="16" rx="2" fill="#2e8b3e"/><rect x="-17" y="-2" width="34" height="5" rx="2" fill="#2e8b3e"/><rect x="-12" y="-6" width="24" height="4" fill="#163d24"/><rect x="-3" y="-7" width="6" height="6" fill="none" stroke="#f5c431" stroke-width="1.5"/></g>',
    easter: '<g class="ch-hat"><ellipse cx="-6" cy="-12" rx="4" ry="11" fill="#fff" stroke="#f3b6c9" stroke-width="2"/><ellipse cx="6" cy="-12" rx="4" ry="11" fill="#fff" stroke="#f3b6c9" stroke-width="2"/><path d="M-11 2c6-4 16-4 22 0" stroke="#fff" stroke-width="4" fill="none"/></g>',
    independence: '<g class="ch-hat"><rect x="-11" y="-16" width="22" height="16" rx="2" fill="#fff"/><path d="M-11-12h22M-11-6h22" stroke="#c62828" stroke-width="3"/><rect x="-17" y="-2" width="34" height="5" rx="2" fill="#1f3c88"/><circle cx="0" cy="-10" r="2" fill="#1f3c88"/></g>',
    halloween: '<g class="ch-hat"><path d="M-17 2h34l-6-4H-11Z" fill="#2b2238"/><path d="M-9-1L2-24 9-1Z" fill="#2b2238"/><path d="M-8-4h16" stroke="#f28c28" stroke-width="3"/></g>',
    thanksgiving: '<g class="ch-hat"><rect x="-10" y="-18" width="20" height="18" fill="#2b2b2b"/><rect x="-16" y="-2" width="32" height="5" rx="2" fill="#2b2b2b"/><rect x="-10" y="-6" width="20" height="4" fill="#8a5a2b"/><rect x="-3" y="-7" width="6" height="6" fill="none" stroke="#f5c431" stroke-width="1.5"/></g>'
  };
  HATS.winter = '<g class="ch-hat"><path d="M-13 2C-13-12 13-12 13 2Z" fill="#2f6fc4"/><path d="M-14 0h28v4h-28Z" fill="#fff"/><path d="M-8-6h16" stroke="#9cc3f0" stroke-width="2"/><circle cx="0" cy="-12" r="4" fill="#fff"/></g>';
  HATS.flag = HATS.presidents = HATS.independence;   // solemn days (Memorial, Patriot, Good Friday) get no hat

  function hat(id) { return HATS[id] || ""; }
  // Today's holiday (set on <html data-holiday> by js/holidays.js), or ""
  function holiday() { return document.documentElement.getAttribute("data-holiday") || ""; }
  // Run cb(holidayId) now and again whenever the holiday decorations change
  function onHoliday(cb) {
    cb(holiday());
    if (!window.MutationObserver) return;
    let last = holiday();
    new MutationObserver(function () { const h = holiday(); if (h !== last) { last = h; cb(h); } })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-holiday"] });
  }

  /* Cheeto is drawn in a 240 × 100 box, facing right, standing on y = 86. */
  function svg(opts) {
    opts = opts || {};
    const spots = [[104, 44, 3.6], [118, 40, 3], [132, 43, 3.8], [146, 41, 3], [112, 53, 2.6], [128, 54, 3], [142, 52, 2.4], [158, 47, 2.6],
                   [172, 39, 2.2], [181, 35, 1.8], [178, 45, 1.8]];
    const spotSVG = spots.map(function (s) { return '<circle cx="' + s[0] + '" cy="' + s[1] + '" r="' + s[2] + '"/>'; }).join("");
    return '' +
      '<svg class="ch-svg" viewBox="0 0 240 100" aria-hidden="true" focusable="false">' +
        '<ellipse class="ch-shadow" cx="122" cy="90" rx="78" ry="5"/>' +
        // far legs (behind the body, a little darker)
        '<g class="ch-far" transform="translate(152 60)"><g class="ch-leg ch-leg-b"><path d="M0 0c4 8 6 16 10 22"/><path class="ch-toes" d="M6 22h12M8 22l6-5M8 22l7 3"/></g></g>' +
        '<g class="ch-far" transform="translate(98 60)"><g class="ch-leg ch-leg-a"><path d="M0 0c-2 9-4 16-2 22"/><path class="ch-toes" d="M-6 22h11M-4 22l6-5M-4 22l7 3"/></g></g>' +
        // thick, banded tail (wags from where it meets the body)
        '<g class="ch-tail">' +
          '<path class="ch-tail-shape" d="M96 36C76 30 54 34 38 44 26 52 14 60 6 63c8 5 22 5 36 0 20-6 36-6 56 3Z"/>' +
          '<path class="ch-band" d="M78 34c-4 9-3 20 1 28M58 37c-4 8-3 17 1 25M40 45c-3 6-2 12 1 17M24 54c-2 4-1 7 1 10"/>' +
        '</g>' +
        // body and belly
        '<path class="ch-body" d="M88 44C98 32 140 30 168 36c10 2 14 8 12 16-2 8-12 12-28 12H102c-12 0-18-8-14-20Z"/>' +
        '<path class="ch-belly" d="M98 60c18 4 46 4 66 0-6 5-18 7-34 7s-26-2-32-7Z"/>' +
        '<g class="ch-spots">' + spotSVG + '</g>' +
        // near legs
        '<g class="ch-near" transform="translate(160 58)"><g class="ch-leg ch-leg-a"><path d="M0 0c3 9 4 17 9 24"/><path class="ch-toes" d="M5 24h13M7 24l6-6M7 24l8 3"/></g></g>' +
        '<g class="ch-near" transform="translate(106 58)"><g class="ch-leg ch-leg-b"><path d="M0 0c-3 9-5 17-3 24"/><path class="ch-toes" d="M-8 24h13M-6 24l6-6M-6 24l8 3"/></g></g>' +
        // head (turns and bobs from the neck)
        '<g class="ch-head">' +
          '<path class="ch-headshape" d="M166 34c10-10 32-12 48-6 11 4 15 11 13 18-2 7-11 10-24 10-14 0-28-4-37-10Z"/>' +
          '<path class="ch-jaw" d="M178 47c10 4 24 5 38 2"/>' +
          '<path class="ch-mouth" d="M206 47c6 1 12 0 17-3"/>' +
          '<circle class="ch-nostril" cx="222" cy="36" r="1.3"/>' +
          '<g class="ch-eye-g"><circle class="ch-eye" cx="198" cy="35" r="6.2"/><ellipse class="ch-pupil" cx="199" cy="35" rx="1.5" ry="4.6"/><circle class="ch-glint" cx="200.5" cy="33" r="1.4"/>' +
          '<ellipse class="ch-lid" cx="198" cy="35" rx="7" ry="7"/></g>' +
          '<path class="ch-tongue" d="M222 45c4 0 9 1 11 4-3 2-7 0-9-1"/>' +
          '<g class="ch-yawn"><path d="M204 45c6 6 14 6 20 0Z"/></g>' +
          '<g transform="translate(196 24)">' + (opts.hat || "") + '</g>' +
        '</g>' +
        '<g class="ch-chirp" transform="translate(222 12)"><path d="M0 8c4-4 4-10 0-14M6 10c6-6 6-16 0-22" fill="none"/></g>' +
      '</svg>';
  }

  // Play one short move. Moves can overlap (a blink during a wag is fine).
  function play(el, name, ms) {
    if (!el) return;
    const cls = "ch-do-" + name;
    el.classList.remove(cls);
    void el.offsetWidth;            // restart the animation if it is already running
    el.classList.add(cls);
    clearTimeout(el["_t_" + name]);
    el["_t_" + name] = setTimeout(function () { el.classList.remove(cls); }, ms || ({ blink: 300, lick: 800, wag: 1300, look: 1800, yawn: 1500, bob: 900, chirp: 900 }[name] || 1000));
  }

  window.CheetoArt = { svg: svg, hat: hat, holiday: holiday, onHoliday: onHoliday, play: play, HATS: HATS };
    })();
