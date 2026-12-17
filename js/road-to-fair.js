/* =====================================================================
   ROAD TO THE SCIENCE FAIR 2027
   An illustrated, animated adventure map.

   - Full map:  <section data-road="full">   (science/project-center.html)
   - Teaser:    <section data-road="teaser"> (science/index.html)
   Styles live in css/road-to-fair.css (every class starts with "road").

   The ONLY date shown anywhere is the fair itself: March 9, 2027.
   The countdown uses the calendar in Mobile, Alabama (America/Chicago).

   Testing helpers:
     ?roadDate=2027-03-09T10:00   pretend it is this Chicago time
     window.__road.setNow(date)    same idea from the console (null = real clock)
   ===================================================================== */
(function () {
  "use strict";

  var FAIR_DAY = "2027-03-09";                 // Chicago calendar date of the fair
  var FAIR_START = Date.UTC(2027, 2, 9, 6, 0, 0); // 12:00 a.m. CST on March 9, 2027
  var TZ = "America/Chicago";
  var STORE_KEY = "road-to-fair-collapsed";

  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function reduced() { return !!(reduceMQ && reduceMQ.matches); }

  /* ---------------- Clock (real or pretend) ---------------- */
  var offset = 0; // pretend time = real time + offset

  var dtf;
  try {
    dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23"
    });
  } catch (e) { dtf = null; }

  function partsOf(ms) {
    var o = {};
    if (!dtf) {
      // Very old browser: fall back to a fixed CST offset (UTC-6)
      var d = new Date(ms - 6 * 3600000);
      return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate(),
        hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds() };
    }
    dtf.formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; });
    return { year: +o.year, month: +o.month, day: +o.day, hour: (+o.hour) % 24, minute: +o.minute, second: +o.second };
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function chicagoDate(ms) {
    var p = partsOf(ms);
    return p.year + "-" + pad(p.month) + "-" + pad(p.day);
  }
  // A wall-clock time in Chicago -> real moment (ms)
  function chicagoToMs(y, mo, d, h, mi) {
    var want = Date.UTC(y, mo - 1, d, h, mi);
    var guess = want;
    for (var i = 0; i < 3; i++) {
      var p = partsOf(guess);
      var shown = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
      guess = want - (shown - guess);
    }
    return guess;
  }
  // "2027-03-09" or "2027-03-09T10:00" (Chicago time). Returns ms or null.
  function parseChicago(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::\d{2})?)?$/.exec(String(str || "").trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3], h = m[4] ? +m[4] : 0, mi = m[5] ? +m[5] : 0;
    if (mo < 1 || mo > 12 || d < 1 || h > 23 || mi > 59) return null;
    var check = new Date(Date.UTC(y, mo - 1, d));
    if (check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return null;
    var ms = chicagoToMs(y, mo, d, h, mi);
    return isFinite(ms) ? ms : null;
  }
  function now() { return Date.now() + offset; }

  (function readUrl() {
    try {
      var v = new URLSearchParams(location.search).get("roadDate");
      if (v) {
        var ms = parseChicago(v);
        if (ms !== null) offset = ms - Date.now();
      }
    } catch (e) { /* ignore */ }
  })();

  function phase(ms) {
    var d = chicagoDate(ms);
    return d < FAIR_DAY ? "before" : d === FAIR_DAY ? "today" : "after";
  }
  function remaining(ms) {
    var left = Math.max(0, FAIR_START - ms);
    var mins = Math.floor(left / 60000);
    return { days: Math.floor(mins / 1440), hours: Math.floor((mins % 1440) / 60), minutes: mins % 60 };
  }
  // Calendar days between today (Chicago) and the fair day
  function calendarDaysLeft(ms) {
    var p = partsOf(ms);
    return Math.round((Date.UTC(2027, 2, 9) - Date.UTC(p.year, p.month - 1, p.day)) / 86400000);
  }

  /* ---------------- Words ---------------- */
  var STOPS = [
    { key: "discover", name: "Discover", line: "Every great scientific discovery begins with a question.",
      href: "project-center.html#ideas", link: "Explore project ideas" },
    { key: "research", name: "Research", line: "Explore what scientists already know." },
    { key: "experiment", name: "Experiment", line: "Put your ideas to the test.",
      href: "project-center.html#method", link: "Learn the scientific method" },
    { key: "analyze", name: "Analyze", line: "Discover what your observations reveal." },
    { key: "design", name: "Design", line: "Bring your discoveries to life.",
      href: "board-studio.html", link: "Open the Board Studio" },
    { key: "prepare", name: "Prepare", line: "Get ready to share what you learned.",
      href: "project-center.html#board", link: "See the trifold board guide" },
    { key: "fair", name: "Science Fair 2027", line: "It's time to showcase your discoveries!", fair: true }
  ];

  /* =====================================================================
     ARTWORK (hand-built SVG). Each landmark is drawn around (0,0) = the
     middle of the ground it stands on; negative y goes up.
     ===================================================================== */
  var INK = "#24392b";
  var O = ' stroke="' + INK + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
  var O1 = ' stroke="' + INK + '" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"';
  var FONT = "Fredoka, 'Nunito Sans', Arial, sans-serif";

  function defs(P) {
    return '<defs>' +
      '<linearGradient id="' + P + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3ec"/><stop offset=".55" stop-color="#d9efee"/><stop offset="1" stop-color="#fcefcc"/></linearGradient>' +
      '<radialGradient id="' + P + '-sun"><stop offset="0" stop-color="#fff7d0"/><stop offset=".35" stop-color="#ffeaa0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7a0" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + P + '-glow"><stop offset="0" stop-color="#fff9cf" stop-opacity=".95"/><stop offset=".45" stop-color="#ffe680" stop-opacity=".5"/><stop offset="1" stop-color="#f5c431" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + P + '-warm"><stop offset="0" stop-color="#fff2b8" stop-opacity=".95"/><stop offset=".5" stop-color="#ffe08a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + P + '-bulb" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fffef6"/><stop offset=".55" stop-color="#fff2a6"/><stop offset="1" stop-color="#ffd23f"/></radialGradient>' +
      '<linearGradient id="' + P + '-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7fcff" stop-opacity=".95"/><stop offset=".7" stop-color="#e2f2fa" stop-opacity=".9"/><stop offset="1" stop-color="#c3e0ee" stop-opacity=".95"/></linearGradient>' +
      '<linearGradient id="' + P + '-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffeaa0"/><stop offset=".45" stop-color="#f7c932"/><stop offset="1" stop-color="#cf9410"/></linearGradient>' +
      '<linearGradient id="' + P + '-inside" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6da"/><stop offset="1" stop-color="#f6d996"/></linearGradient>' +
      '<linearGradient id="' + P + '-h1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe9d4"/><stop offset="1" stop-color="#b3dabd"/></linearGradient>' +
      '<linearGradient id="' + P + '-h2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aedbb3"/><stop offset="1" stop-color="#8ac897"/></linearGradient>' +
      '<linearGradient id="' + P + '-h3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93d098"/><stop offset="1" stop-color="#70b77f"/></linearGradient>' +
      '<linearGradient id="' + P + '-h4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#82c68b"/><stop offset="1" stop-color="#5a9f69"/></linearGradient>' +
      '<linearGradient id="' + P + '-plaza" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7e8b9"/><stop offset="1" stop-color="#a3d39c"/></linearGradient>' +
      '<linearGradient id="' + P + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dca263"/><stop offset="1" stop-color="#c3843f"/></linearGradient>' +
      '</defs>';
  }

  // Raised grassy "island" each landmark stands on, ringed with path stones
  function plaza(rx, ry, P) {
    return '<ellipse cx="4" cy="12" rx="' + (rx + 10) + '" ry="' + (ry + 8) + '" fill="#12301e" opacity=".16"/>' +
      '<ellipse cx="0" cy="6" rx="' + rx + '" ry="' + ry + '" fill="#4f8f5d"' + O + '/>' +
      '<ellipse cx="0" cy="0" rx="' + rx + '" ry="' + ry + '" fill="url(#' + P + '-plaza)"' + O + '/>' +
      '<ellipse cx="0" cy="0" rx="' + (rx - 12) + '" ry="' + (ry - 6) + '" fill="none" stroke="#efe3c2" stroke-width="5" stroke-dasharray="11 7" stroke-linecap="round"/>' +
      '<ellipse cx="' + (-rx * 0.3) + '" cy="' + (-ry * 0.35) + '" rx="' + (rx * 0.45) + '" ry="' + (ry * 0.3) + '" fill="#ffffff" opacity=".22"/>';
  }

  function anim(cls, x, y, inner, delay, dur) {
    var st = "";
    if (delay !== undefined) st += "animation-delay:" + delay + "s;";
    if (dur) st += "animation-duration:" + dur + "s;";
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="' + cls + '"' + (st ? ' style="' + st + '"' : "") + '>' + inner + '</g></g>';
  }

  function sparkle(x, y, r, delay, color) {
    var a = r * 0.22;
    var d = "M0 " + (-r) + " Q" + a + " " + (-a) + " " + r + " 0 Q" + a + " " + a + " 0 " + r + " Q" + (-a) + " " + a + " " + (-r) + " 0 Q" + (-a) + " " + (-a) + " 0 " + (-r) + "Z";
    return anim("road-sparkle", x, y, '<path d="' + d + '" fill="' + (color || "#fff6c2") + '"/>', delay);
  }

  function mote(x, y, r, delay, dur, color) {
    return anim("road-mote", x, y, '<circle r="' + r + '" fill="' + (color || "#fffbe6") + '"/>', delay, dur);
  }

  function bubble(x, y, r, delay, dur) {
    return anim("road-bub", x, y, '<circle r="' + r + '" fill="#ffffff" fill-opacity=".85" stroke="#9cc7e0" stroke-width="1"/>', delay, dur);
  }

  function lightbulb(P, x, y, r, delay) {
    // glass centred at (x,y), screw base below
    var s = r / 30;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      anim("road-glow", 0, 0, '<circle r="66" fill="url(#' + P + '-glow)"/>', delay) +
      '<path d="M-14 28 C-14 20 -30 14 -30 -2 A30 30 0 1 1 30 -2 C30 14 14 20 14 28 Z" fill="url(#' + P + '-bulb)"' + O + '/>' +
      '<path d="M-8 26 V12 l4 -7 l4 7 l4 -7 l4 7 V26" fill="none" stroke="#d08a00" stroke-width="2.4" stroke-linejoin="round"/>' +
      '<ellipse cx="-12" cy="-12" rx="6" ry="11" fill="#ffffff" opacity=".8" transform="rotate(25 -12 -12)"/>' +
      '<rect x="-15" y="28" width="30" height="7" rx="2" fill="#b4bcc3"' + O1 + '/>' +
      '<rect x="-14" y="35" width="28" height="6" rx="2" fill="#8d979f"' + O1 + '/>' +
      '<rect x="-15" y="41" width="30" height="6" rx="2" fill="#b4bcc3"' + O1 + '/>' +
      '<path d="M-7 47 H7 L4 53 H-4 Z" fill="#5f6a72"' + O1 + '/>' +
      '</g>';
  }

  function tree(x, y, s, kind) {
    var t;
    if (kind === "pine") {
      t = '<ellipse cx="2" cy="2" rx="22" ry="6" fill="#12301e" opacity=".15"/>' +
        '<rect x="-4" y="-16" width="8" height="18" rx="2" fill="#8a5a2c"' + O1 + '/>' +
        '<path d="M0 -92 L26 -40 H-26 Z" fill="#2f7a49"' + O1 + '/>' +
        '<path d="M0 -70 L30 -14 H-30 Z" fill="#2e7d4a"' + O1 + '/>' +
        '<path d="M0 -92 L26 -40 H8 Z M0 -70 L30 -14 H10 Z" fill="#1f5131" opacity=".45"/>';
    } else {
      t = '<ellipse cx="2" cy="2" rx="26" ry="7" fill="#12301e" opacity=".15"/>' +
        '<path d="M-5 0 V-26 Q-5 -32 0 -34 Q5 -32 5 -26 V0 Z" fill="#9a6532"' + O1 + '/>' +
        '<circle cx="-14" cy="-44" r="18" fill="#3f9a5c"' + O1 + '/>' +
        '<circle cx="14" cy="-46" r="18" fill="#358a50"' + O1 + '/>' +
        '<circle cx="0" cy="-62" r="21" fill="#46a864"' + O1 + '/>' +
        '<circle cx="-7" cy="-68" r="8" fill="#ffffff" opacity=".2"/>' +
        '<path d="M8 -36 a16 16 0 0 0 22 -10" fill="none" stroke="#1f5131" stroke-width="3" opacity=".35"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + t + '</g>';
  }

  function bush(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="2" cy="2" rx="30" ry="6" fill="#12301e" opacity=".14"/>' +
      '<path d="M-28 0 a14 14 0 0 1 10 -20 a16 16 0 0 1 28 -6 a13 13 0 0 1 18 14 a9 9 0 0 1 0 12 Z" fill="#4aa266"' + O1 + '/>' +
      '<circle cx="-10" cy="-14" r="2.6" fill="#f5c431"/><circle cx="8" cy="-20" r="2.6" fill="#ffffff"/><circle cx="18" cy="-8" r="2.6" fill="#f5c431"/>' +
      '</g>';
  }

  function cloud(x, y, s, delay) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="road-cloud" style="animation-delay:' + delay + 's">' +
      '<path d="M-50 10 a18 18 0 0 1 14 -26 a26 26 0 0 1 46 -8 a20 20 0 0 1 34 14 a14 14 0 0 1 4 20 Z" fill="#ffffff" opacity=".92"/>' +
      '<path d="M-50 10 H48 a14 14 0 0 1 -6 6 H-44 Z" fill="#d7ebf2" opacity=".8"/>' +
      '</g></g>';
  }

  function car() {
    return '<g class="road-car-bob">' +
      '<ellipse cx="1" cy="4" rx="24" ry="4" fill="#12301e" opacity=".22"/>' +
      '<rect x="-4" y="-44" width="22" height="6" rx="3" fill="#2f6fc4"' + O1 + '/>' +
      '<rect x="0" y="-38" width="2" height="3" fill="' + INK + '"/><rect x="12" y="-38" width="2" height="3" fill="' + INK + '"/>' +
      '<path d="M-23 -3 V-15 Q-23 -21 -17 -22 L-10 -23 L-4 -33 Q-2 -36 2 -36 H13 Q17 -36 19 -32 L23 -23 Q26 -21 26 -16 V-3 Z" fill="#f5c431"' + O + '/>' +
      '<path d="M-6 -23 L-1 -32 H6 V-23 Z" fill="#d8f0fb"' + O1 + '/>' +
      '<path d="M9 -23 V-32 H13 Q15 -32 16 -30 L20 -23 Z" fill="#d8f0fb"' + O1 + '/>' +
      '<rect x="-23" y="-13" width="49" height="4" fill="#2e7d4a"/>' +
      '<circle cx="24" cy="-17" r="2.2" fill="#fffbe0"' + O1 + '/>' +
      '<circle cx="-12" cy="-3" r="6.5" fill="#2b2f31"/><circle cx="-12" cy="-3" r="2.6" fill="#d5dbd7"/>' +
      '<circle cx="15" cy="-3" r="6.5" fill="#2b2f31"/><circle cx="15" cy="-3" r="2.6" fill="#d5dbd7"/>' +
      '</g>';
  }

  function trifold(x, y, w, h, scheme, opts) {
    // standing trifold board; (x,y) = bottom centre
    opts = opts || {};
    var c = w / 2, wing = w * 0.32, top = y - h;
    var cx0 = x - c * 0.55, cx1 = x + c * 0.55;
    var a = scheme[0], b = scheme[1], d = scheme[2];
    var s = '';
    s += '<polygon points="' + cx0 + ',' + top + ' ' + (cx0 - wing) + ',' + (top + h * 0.07) + ' ' + (cx0 - wing) + ',' + (y - h * 0.04) + ' ' + cx0 + ',' + y + '" fill="#f1e8d2"' + O1 + '/>';
    s += '<polygon points="' + cx1 + ',' + top + ' ' + (cx1 + wing) + ',' + (top + h * 0.07) + ' ' + (cx1 + wing) + ',' + (y - h * 0.04) + ' ' + cx1 + ',' + y + '" fill="#f1e8d2"' + O1 + '/>';
    s += '<rect x="' + cx0 + '" y="' + top + '" width="' + (cx1 - cx0) + '" height="' + h + '" fill="#fffdf6"' + O1 + '/>';
    var cw = cx1 - cx0;
    // title strip
    s += '<rect x="' + (cx0 + cw * 0.1) + '" y="' + (top + h * 0.07) + '" width="' + (cw * 0.8) + '" height="' + (h * 0.14) + '" rx="2" fill="' + a + '"/>';
    s += '<rect x="' + (cx0 + cw * 0.2) + '" y="' + (top + h * 0.12) + '" width="' + (cw * 0.6) + '" height="' + (h * 0.04) + '" rx="1" fill="#ffffff" opacity=".85"/>';
    // picture
    s += '<rect x="' + (cx0 + cw * 0.1) + '" y="' + (top + h * 0.28) + '" width="' + (cw * 0.42) + '" height="' + (h * 0.3) + '" fill="#cfe9f5"' + O1 + '/>';
    s += '<path d="M' + (cx0 + cw * 0.1) + ' ' + (top + h * 0.58) + ' l' + (cw * 0.14) + ' ' + (-h * 0.14) + ' l' + (cw * 0.1) + ' ' + (h * 0.08) + ' l' + (cw * 0.18) + ' ' + (h * 0.06) + 'Z" fill="#43a267"/>';
    // mini chart
    var bx = cx0 + cw * 0.6;
    s += '<rect x="' + bx + '" y="' + (top + h * 0.44) + '" width="' + (cw * 0.08) + '" height="' + (h * 0.14) + '" fill="' + b + '"/>';
    s += '<rect x="' + (bx + cw * 0.11) + '" y="' + (top + h * 0.34) + '" width="' + (cw * 0.08) + '" height="' + (h * 0.24) + '" fill="' + d + '"/>';
    s += '<rect x="' + (bx + cw * 0.22) + '" y="' + (top + h * 0.38) + '" width="' + (cw * 0.08) + '" height="' + (h * 0.2) + '" fill="' + b + '"/>';
    // text lines
    s += '<path d="M' + (cx0 + cw * 0.1) + ' ' + (top + h * 0.7) + ' h' + (cw * 0.8) + ' M' + (cx0 + cw * 0.1) + ' ' + (top + h * 0.79) + ' h' + (cw * 0.65) + ' M' + (cx0 + cw * 0.1) + ' ' + (top + h * 0.88) + ' h' + (cw * 0.72) + '" stroke="#b9c5bc" stroke-width="' + Math.max(1.4, h * 0.03) + '" stroke-linecap="round"/>';
    // wings: colour blocks
    s += '<rect x="' + (cx0 - wing * 0.85) + '" y="' + (top + h * 0.16) + '" width="' + (wing * 0.7) + '" height="' + (h * 0.26) + '" fill="' + b + '" opacity=".85"/>';
    s += '<rect x="' + (cx0 - wing * 0.85) + '" y="' + (top + h * 0.5) + '" width="' + (wing * 0.7) + '" height="' + (h * 0.34) + '" fill="#e8f1ea"/>';
    s += '<rect x="' + (cx1 + wing * 0.15) + '" y="' + (top + h * 0.16) + '" width="' + (wing * 0.7) + '" height="' + (h * 0.34) + '" fill="#e8f1ea"/>';
    s += '<rect x="' + (cx1 + wing * 0.15) + '" y="' + (top + h * 0.58) + '" width="' + (wing * 0.7) + '" height="' + (h * 0.26) + '" fill="' + d + '" opacity=".85"/>';
    // border trim
    s += '<rect x="' + (cx0 + 2) + '" y="' + (top + 2) + '" width="' + (cw - 4) + '" height="' + (h - 4) + '" fill="none" stroke="' + a + '" stroke-width="' + Math.max(1.5, h * 0.025) + '" opacity=".7"/>';
    if (opts.ribbon) s += rosette(cx1 + wing * 0.5, top + h * 0.1, h * 0.12, opts.ribbon);
    return s;
  }

  function rosette(x, y, r, color) {
    var petals = "";
    for (var i = 0; i < 10; i++) {
      var ang = (i / 10) * Math.PI * 2;
      petals += '<circle cx="' + (Math.cos(ang) * r * 0.75).toFixed(2) + '" cy="' + (Math.sin(ang) * r * 0.75).toFixed(2) + '" r="' + (r * 0.38).toFixed(2) + '" fill="' + color + '"/>';
    }
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<path d="M' + (-r * 0.5) + ' 0 L' + (-r * 0.9) + ' ' + (r * 2.2) + ' L' + (-r * 0.3) + ' ' + (r * 1.8) + ' L0 ' + (r * 2.3) + ' L' + (r * 0.1) + ' 0 Z" fill="' + color + '"' + O1 + '/>' +
      '<path d="M' + (r * 0.5) + ' 0 L' + (r * 0.9) + ' ' + (r * 2.2) + ' L' + (r * 0.3) + ' ' + (r * 1.8) + ' L' + (r * 0.05) + ' ' + (r * 2.2) + ' Z" fill="' + color + '" opacity=".85"' + O1 + '/>' +
      petals +
      '<circle r="' + (r * 0.62) + '" fill="#fff8e1"' + O1 + '/>' +
      '<circle r="' + (r * 0.35) + '" fill="' + color + '"/>' +
      '</g>';
  }

  /* ---------- 1. DISCOVER ---------- */
  function lmDiscover(P) {
    var s = plaza(100, 24, P);
    // globe on the ground (left)
    s += '<g transform="translate(-84 -6)">' +
      '<ellipse cx="0" cy="0" rx="13" ry="4" fill="#3d4b43"' + O1 + '/>' +
      '<rect x="-2" y="-12" width="4" height="12" fill="#6d7a72"/>' +
      '<path d="M-17 -30 A19 19 0 0 0 14 -15" fill="none" stroke="#a86f38" stroke-width="3"/>' +
      '<circle cx="0" cy="-30" r="15" fill="#7cc4e8"' + O + '/>' +
      '<path d="M-10 -38 q6 -4 10 0 q4 6 -2 8 q-6 2 -8 -8 Z M3 -24 q6 -2 8 4 q-4 6 -10 2 Z" fill="#43a267"/>' +
      '<ellipse cx="-5" cy="-36" rx="4" ry="2.5" fill="#ffffff" opacity=".6"/></g>';
    // table
    s += '<rect x="-68" y="-46" width="9" height="44" rx="2" fill="#8a5a2c"' + O1 + '/>' +
      '<rect x="59" y="-46" width="9" height="44" rx="2" fill="#8a5a2c"' + O1 + '/>' +
      '<rect x="-78" y="-56" width="156" height="11" rx="4" fill="url(#' + P + '-wood)"' + O + '/>' +
      '<rect x="-74" y="-45" width="148" height="6" rx="2" fill="#a86f38"' + O1 + '/>';
    // idea-card box
    s += '<g transform="translate(-58 -56)">' +
      '<rect x="-4" y="-30" width="22" height="14" rx="2" fill="#ffffff"' + O1 + ' transform="rotate(-10 7 -23)"/>' +
      '<rect x="4" y="-33" width="22" height="14" rx="2" fill="#fff8e1"' + O1 + ' transform="rotate(8 15 -26)"/>' +
      '<rect x="-12" y="-22" width="40" height="22" rx="3" fill="#2f6fc4"' + O + '/>' +
      '<rect x="-4" y="-15" width="24" height="7" rx="2" fill="#ffffff" opacity=".85"/></g>';
    // big glowing idea bulb on its holder
    s += '<rect x="-34" y="-72" width="32" height="16" rx="4" fill="#2e7d4a"' + O + '/>';
    s += lightbulb(P, -18, -128, 30, 0);
    // magnifier on a stand
    s += '<g transform="translate(44 -56)">' +
      '<ellipse cx="0" cy="0" rx="16" ry="4.5" fill="#3d4b43"' + O1 + '/>' +
      '<path d="M0 0 V-34 L-4 -44" fill="none" stroke="#6d7a72" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="-6" cy="-60" r="17" fill="#d9f0fb" fill-opacity=".85" stroke="#3d4b43" stroke-width="5"/>' +
      '<path d="M-16 -64 a11 11 0 0 1 8 -9" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="-2" cy="-56" r="3" fill="#f5c431" opacity=".8"/></g>';
    // notebook + pencil on the table front
    s += '<g transform="translate(18 -60) rotate(-6)"><rect x="-14" y="-6" width="28" height="9" rx="2" fill="#c6362c"' + O1 + '/><rect x="-12" y="-4" width="24" height="3" fill="#fff8e1"/></g>';
    s += '<g transform="translate(70 -10) rotate(-18)"><rect x="-18" y="-3" width="30" height="6" fill="#f5c431"' + O1 + '/><path d="M12 -3 L20 0 L12 3 Z" fill="#f1d6a8"' + O1 + '/><rect x="-22" y="-3" width="5" height="6" fill="#f2a7a0"' + O1 + '/></g>';
    // floating idea cards
    s += anim("road-bob", 52, -150, '<g transform="rotate(9)"><rect x="-17" y="-13" width="34" height="26" rx="4" fill="#ffffff"' + O + '/><rect x="-17" y="-13" width="34" height="6" rx="3" fill="#f5c431"/><text x="0" y="10" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="15" fill="#2f6fc4">?</text></g>', 0.4, 5);
    s += anim("road-bob", -76, -128, '<g transform="rotate(-10)"><rect x="-15" y="-11" width="30" height="22" rx="4" fill="#ffffff"' + O + '/><rect x="-15" y="-11" width="30" height="5" rx="2.5" fill="#43a267"/><text x="0" y="9" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="13" fill="#c6362c">!</text></g>', 1.6, 6);
    // little bulbs
    s += lightbulb(P, 84, -112, 10, 1.2);
    s += lightbulb(P, -52, -172, 9, 2.1);
    s += sparkle(20, -176, 7, 0.8);
    return s;
  }

  /* ---------- 2. RESEARCH ---------- */
  function bookRow(x0, yb, list) {
    var s = "", x = x0;
    list.forEach(function (b) {
      var w = b[0], h = b[1], col = b[2];
      if (b[3]) {
        s += '<rect x="' + x + '" y="' + (yb - h) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + col + '"' + O1 + ' transform="rotate(' + b[3] + ' ' + (x + w) + ' ' + yb + ')"/>';
      } else {
        s += '<rect x="' + x + '" y="' + (yb - h) + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + col + '"' + O1 + '/>' +
          '<rect x="' + (x + 1.5) + '" y="' + (yb - h + 5) + '" width="' + (w - 3) + '" height="2.5" fill="#ffffff" opacity=".55"/>';
      }
      x += w + 1;
    });
    return s;
  }
  function lmResearch(P) {
    var s = plaza(100, 24, P);
    // bookshelf
    s += '<rect x="-90" y="-168" width="92" height="166" rx="4" fill="#a86f38"' + O + '/>' +
      '<rect x="-82" y="-158" width="76" height="150" fill="#6b4325"/>' +
      '<rect x="-96" y="-178" width="104" height="12" rx="3" fill="#c98a4b"' + O + '/>';
    s += bookRow(-80, -112, [[9, 40, "#c6362c"], [11, 44, "#2f6fc4"], [8, 36, "#f5c431"], [10, 42, "#2e7d4a"], [9, 38, "#e9eef0"], [12, 44, "#6d5ba8"], [8, 34, "#2a9d8f", -14]]);
    s += bookRow(-80, -62, [[12, 42, "#2e7d4a"], [8, 36, "#f5c431"], [10, 44, "#c6362c"], [9, 40, "#2f6fc4"], [13, 44, "#a86f38"], [9, 38, "#e9eef0"], [10, 42, "#2a9d8f"]]);
    s += bookRow(-80, -10, [[14, 44, "#2f6fc4"], [9, 38, "#6d5ba8"], [11, 42, "#f5c431"], [8, 36, "#c6362c"], [12, 44, "#2e7d4a"], [10, 40, "#e9eef0"]]);
    s += '<rect x="-84" y="-114" width="80" height="6" fill="#c98a4b"' + O1 + '/>' +
      '<rect x="-84" y="-64" width="80" height="6" fill="#c98a4b"' + O1 + '/>';
    // plant on top
    s += '<g transform="translate(-22 -178)"><path d="M-9 0 L-7 -12 H7 L9 0 Z" fill="#c6362c"' + O1 + '/>' +
      '<path d="M0 -12 C-14 -18 -16 -30 -10 -34 C-6 -26 -2 -20 0 -12 Z M0 -12 C10 -22 18 -24 20 -18 C14 -14 6 -12 0 -12 Z M0 -12 C0 -24 4 -32 8 -34 C8 -26 4 -18 0 -12Z" fill="#43a267"' + O1 + '/></g>';
    // lectern with open book
    s += '<rect x="22" y="-10" width="56" height="9" rx="3" fill="#6b4325"' + O1 + '/>' +
      '<rect x="44" y="-80" width="12" height="72" fill="#8a5a2c"' + O + '/>' +
      '<polygon points="12,-80 88,-80 82,-96 18,-96" fill="url(#' + P + '-wood)"' + O + '/>';
    s += '<path d="M50 -96 C40 -104 26 -106 14 -102 L18 -88 C30 -92 40 -90 50 -86 Z" fill="#fffdf3"' + O + '/>' +
      '<path d="M50 -96 C60 -104 74 -106 86 -102 L82 -88 C70 -92 60 -90 50 -86 Z" fill="#fffdf3"' + O + '/>' +
      '<path d="M22 -98 q12 -3 22 1 M23 -94 q12 -3 22 1 M58 -97 q10 -4 22 -1 M58 -93 q10 -4 22 -1" fill="none" stroke="#b9c5bc" stroke-width="1.5"/>';
    // turning page (flips around the spine)
    s += '<g transform="translate(50 -96)"><g class="road-page"><path d="M0 0 C8 -14 22 -20 34 -16 L30 -4 C20 -8 10 -6 0 10 Z" fill="#ffffff"' + O1 + '/></g></g>';
    // stacked reference books on the ground
    s += '<g transform="translate(-2 -4)">' +
      '<rect x="-30" y="-12" width="58" height="12" rx="2" fill="#c6362c"' + O1 + '/><rect x="18" y="-10" width="8" height="8" fill="#fff8e1"/>' +
      '<rect x="-24" y="-24" width="50" height="12" rx="2" fill="#2f6fc4"' + O1 + '/><rect x="16" y="-22" width="8" height="8" fill="#fff8e1"/>' +
      '<rect x="-20" y="-34" width="42" height="10" rx="2" fill="#2e7d4a"' + O1 + '/><rect x="13" y="-32" width="7" height="6" fill="#fff8e1"/>' +
      '<path d="M-14 -42 L4 -38" stroke="#a86f38" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="-18" cy="-44" r="8" fill="#d9f0fb" stroke="#3d4b43" stroke-width="3.2"/></g>';
    // loose papers
    s += '<g transform="translate(78 -2) rotate(10)"><rect x="-13" y="-9" width="26" height="18" rx="1.5" fill="#ffffff"' + O1 + '/><path d="M-9 -4 h18 M-9 0 h14 M-9 4 h16" stroke="#b9c5bc" stroke-width="1.4"/></g>';
    s += '<g transform="translate(96 -12) rotate(-14)"><rect x="-10" y="-8" width="20" height="15" rx="1.5" fill="#fff8e1"' + O1 + '/><path d="M-7 -3 h13 M-7 1 h10" stroke="#b9c5bc" stroke-width="1.4"/></g>';
    s += sparkle(64, -128, 6, 1.4);
    return s;
  }

  /* ---------- 3. EXPERIMENT ---------- */
  function lmExperiment(P) {
    var s = plaza(104, 24, P);
    // atom floating above
    var orbit = '<ellipse rx="26" ry="9" fill="none" stroke="#2f6fc4" stroke-width="2.2"/><circle cx="26" cy="0" r="3.6" fill="#f5c431"' + O1 + '/>';
    s += '<g transform="translate(6 -178)">' +
      anim("road-glow", 0, 0, '<circle r="34" fill="url(#' + P + '-glow)" opacity=".6"/>', 0.5) +
      '<g transform="rotate(0)"><g class="road-spin">' + orbit + '</g></g>' +
      '<g transform="rotate(60)"><g class="road-spin" style="animation-duration:11s">' + orbit + '</g></g>' +
      '<g transform="rotate(-60)"><g class="road-spin" style="animation-duration:14s">' + orbit + '</g></g>' +
      '<circle r="6.5" fill="#c6362c"' + O1 + '/><circle cx="-2" cy="-2" r="2" fill="#ffffff" opacity=".7"/></g>';
    // bench
    s += '<rect x="-88" y="-52" width="176" height="50" rx="3" fill="url(#' + P + '-wood)"' + O + '/>';
    [-82, -25, 32].forEach(function (x) {
      s += '<rect x="' + x + '" y="-46" width="50" height="38" rx="3" fill="#d79a58" stroke="#a86f38" stroke-width="1.6"/>' +
        '<circle cx="' + (x + 25) + '" cy="-27" r="2.6" fill="#3d4b43"/>';
    });
    s += '<rect x="-96" y="-62" width="192" height="11" rx="3" fill="#26292b"' + O + '/>' +
      '<rect x="-92" y="-60" width="184" height="2.5" rx="1" fill="#ffffff" opacity=".2"/>';
    // flask
    s += '<path d="M-68 -124 H-56 V-104 L-40 -70 Q-38 -62 -46 -62 H-78 Q-86 -62 -84 -70 L-68 -104 Z" fill="url(#' + P + '-glass)"' + O + '/>' +
      '<path d="M-75 -86 H-49 L-42 -71 Q-41 -65 -46 -65 H-78 Q-83 -65 -82 -71 Z" fill="#43a267" opacity=".9"/>' +
      '<rect x="-71" y="-128" width="18" height="5" rx="2" fill="#e2f2fa"' + O1 + '/>' +
      '<path d="M-64 -116 v16" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>';
    s += bubble(-62, -132, 4, 0, 2.6) + bubble(-58, -134, 3, 0.9, 2.6) + bubble(-65, -133, 2.5, 1.7, 2.6);
    s += bubble(-66, -72, 2, 0.3, 2) + bubble(-56, -74, 1.6, 1.1, 2);
    // beaker
    s += '<path d="M-38 -112 H-6 V-66 Q-6 -62 -10 -62 H-34 Q-38 -62 -38 -66 Z" fill="url(#' + P + '-glass)"' + O + '/>' +
      '<path d="M-36 -92 H-8 V-67 Q-8 -64 -11 -64 H-33 Q-36 -64 -36 -67 Z" fill="#7cc4e8"/>' +
      '<path d="M-42 -113 H-4" stroke="' + INK + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M-36 -104 h6 M-36 -96 h4 M-36 -88 h6 M-36 -80 h4" stroke="#56788a" stroke-width="1.4"/>';
    s += bubble(-26, -70, 2.4, 0.2, 1.8) + bubble(-17, -72, 2, 1, 1.8) + bubble(-21, -100, 3, 0.6, 2.4);
    // test tube rack
    s += '<rect x="2" y="-98" width="46" height="6" rx="2" fill="#c98a4b"' + O1 + '/>';
    [[10, "#f5c431"], [22, "#e86a5c"], [34, "#7c5cc4"]].forEach(function (t, i) {
      var x = t[0];
      s += '<path d="M' + x + ' -114 V-72 a4 4 0 0 0 8 0 V-114 Z" fill="url(#' + P + '-glass)"' + O1 + '/>' +
        '<path d="M' + x + ' ' + (-92 + i * 6) + ' V-72 a4 4 0 0 0 8 0 V' + (-92 + i * 6) + ' Z" fill="' + t[1] + '"/>';
    });
    s += '<rect x="2" y="-76" width="46" height="12" rx="2" fill="#a86f38"' + O1 + '/>';
    s += bubble(26, -118, 2.4, 0.4, 2.2) + bubble(27, -120, 1.8, 1.4, 2.2);
    // microscope
    s += '<g transform="translate(74 -62)">' +
      '<path d="M-18 0 H18 V-5 Q18 -9 14 -9 H-14 Q-18 -9 -18 -5 Z" fill="#2e7d4a"' + O + '/>' +
      '<path d="M8 -9 C20 -24 20 -46 8 -60" fill="none" stroke="' + INK + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M8 -9 C20 -24 20 -46 8 -60" fill="none" stroke="#2e7d4a" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="-16" y="-30" width="26" height="5" rx="1.5" fill="#3d4b43"/>' +
      '<g transform="rotate(-22 0 -60)"><rect x="-6" y="-80" width="12" height="38" rx="3" fill="#e9eef0"' + O + '/>' +
      '<rect x="-7" y="-88" width="14" height="10" rx="2" fill="#3d4b43"' + O1 + '/>' +
      '<rect x="-3" y="-44" width="6" height="9" fill="#8d979f"' + O1 + '/></g>' +
      '<circle cx="15" cy="-34" r="4.5" fill="#f5c431"' + O1 + '/></g>';
    // potted plants
    s += '<g transform="translate(-96 -2)"><path d="M-10 0 L-12 -16 H12 L10 0 Z" fill="#c98a4b"' + O1 + '/><rect x="-14" y="-20" width="28" height="6" rx="2" fill="#a86f38"' + O1 + '/>' +
      '<path d="M0 -20 C-2 -34 -14 -40 -20 -38 C-16 -30 -8 -24 0 -20Z M0 -20 C2 -36 12 -44 20 -42 C16 -32 8 -24 0 -20Z M0 -20 V-46" fill="#43a267"' + O1 + '/></g>';
    s += '<g transform="translate(98 -6)"><path d="M-8 0 L-9 -12 H9 L8 0 Z" fill="#2f6fc4"' + O1 + '/>' +
      '<path d="M0 -12 C-10 -16 -14 -26 -10 -30 C-6 -24 -2 -18 0 -12Z M0 -12 C8 -18 14 -20 16 -16 C10 -12 4 -12 0 -12Z" fill="#36905a"' + O1 + '/></g>';
    return s;
  }

  /* ---------- 4. ANALYZE ---------- */
  function lmAnalyze(P) {
    var s = plaza(100, 24, P);
    // easel legs (back leg first)
    s += '<path d="M-22 -4 L-22 -150" stroke="#8a5a2c" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-70 -2 L-36 -176 M26 -2 L-8 -176" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M-70 -2 L-36 -176 M26 -2 L-8 -176" stroke="#c98a4b" stroke-width="5.5" stroke-linecap="round"/>';
    // chart board
    s += '<rect x="-84" y="-170" width="124" height="92" rx="5" fill="#ffffff"' + O + '/>' +
      '<rect x="-84" y="-170" width="124" height="92" rx="5" fill="none" stroke="#2e7d4a" stroke-width="4" opacity=".9"/>';
    var grid = "";
    for (var gy = -152; gy <= -96; gy += 14) grid += "M-72 " + gy + " H32 ";
    for (var gx = -60; gx <= 32; gx += 14) grid += "M" + gx + " -160 V-92 ";
    s += '<path d="' + grid + '" stroke="#e1efe4" stroke-width="1.2"/>' +
      '<path d="M-72 -160 V-92 H34" fill="none" stroke="' + INK + '" stroke-width="2.2" stroke-linecap="round"/>';
    s += '<rect x="-66" y="-112" width="9" height="20" fill="#2e7d4a"' + O1 + '/>' +
      '<rect x="-54" y="-126" width="9" height="34" fill="#f5c431"' + O1 + '/>' +
      '<rect x="-42" y="-118" width="9" height="26" fill="#2f6fc4"' + O1 + '/>';
    s += '<polyline points="-24,-104 -10,-118 2,-112 14,-134 28,-146" fill="none" stroke="#c6362c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    [[-24, -104], [-10, -118], [2, -112], [14, -134], [28, -146]].forEach(function (p) {
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="#c6362c"/>';
    });
    s += '<g transform="translate(-24 -104)"><g class="road-dot"><circle r="8" fill="#f5c431" opacity=".45"/><circle r="4.6" fill="#f5c431"' + O1 + '/></g></g>';
    s += '<rect x="-90" y="-80" width="136" height="7" rx="2" fill="#8a5a2c"' + O1 + '/>';
    // pie chart on a little stand
    s += '<g transform="translate(70 -116)">' +
      '<rect x="-2" y="18" width="4" height="96" fill="#6d7a72"/>' +
      '<ellipse cx="0" cy="114" rx="12" ry="3.5" fill="#3d4b43"/>' +
      '<circle r="22" fill="#2f6fc4"' + O + '/>' +
      '<path d="M0 0 V-22 A22 22 0 0 1 20.9 6.8 Z" fill="#f5c431"' + O1 + '/>' +
      '<path d="M0 0 L20.9 6.8 A22 22 0 0 1 -6.8 20.9 Z" fill="#43a267"' + O1 + '/>' +
      '<circle cx="-8" cy="-10" r="4" fill="#ffffff" opacity=".3"/></g>';
    // clipboard with data table
    s += '<g transform="translate(48 -8) rotate(-8)">' +
      '<rect x="-20" y="-50" width="40" height="52" rx="4" fill="#a86f38"' + O + '/>' +
      '<rect x="-16" y="-44" width="32" height="42" fill="#ffffff"' + O1 + '/>' +
      '<rect x="-7" y="-54" width="14" height="8" rx="2" fill="#8d979f"' + O1 + '/>' +
      '<path d="M-16 -36 H16 M-16 -28 H16 M-16 -20 H16 M-16 -12 H16 M-5 -44 V-2 M6 -44 V-2" stroke="#9fb3a5" stroke-width="1.2"/>' +
      '<rect x="-16" y="-44" width="32" height="8" fill="#cfe6d6"/></g>';
    // ruler + protractor on the ground
    s += '<g transform="translate(-34 -8) rotate(-5)"><rect x="-36" y="-5" width="72" height="10" rx="2" fill="#f5c431"' + O1 + '/>' +
      '<path d="M-30 -5 v4 M-24 -5 v3 M-18 -5 v4 M-12 -5 v3 M-6 -5 v4 M0 -5 v3 M6 -5 v4 M12 -5 v3 M18 -5 v4 M24 -5 v3 M30 -5 v4" stroke="' + INK + '" stroke-width="1"/></g>';
    s += '<g transform="translate(-88 -8)"><path d="M-14 0 A14 14 0 0 1 14 0 Z" fill="#cfe9f5" fill-opacity=".9"' + O1 + '/><path d="M0 0 L-8 -10 M0 0 L9 -9" stroke="#2f6fc4" stroke-width="1.2"/></g>';
    s += sparkle(-92, -150, 6, 0.6);
    return s;
  }

  /* ---------- 5. DESIGN ---------- */
  function lmDesign(P) {
    var s = plaza(104, 24, P);
    // table
    s += '<rect x="-84" y="-48" width="9" height="46" rx="2" fill="#8a5a2c"' + O1 + '/>' +
      '<rect x="75" y="-48" width="9" height="46" rx="2" fill="#8a5a2c"' + O1 + '/>' +
      '<rect x="-96" y="-58" width="192" height="11" rx="4" fill="url(#' + P + '-wood)"' + O + '/>' +
      '<rect x="-92" y="-47" width="184" height="6" rx="2" fill="#a86f38"' + O1 + '/>';
    // partially decorated trifold
    s += '<polygon points="-36,-156 -78,-146 -78,-62 -36,-58" fill="#f1e8d2"' + O + '/>' +
      '<polygon points="36,-156 78,-146 78,-62 36,-58" fill="#f1e8d2"' + O + '/>' +
      '<rect x="-36" y="-156" width="72" height="98" fill="#fffdf6"' + O + '/>';
    // centre: title strip with lettering started
    s += '<rect x="-30" y="-150" width="60" height="16" rx="3" fill="#f5c431"' + O1 + '/>' +
      '<text x="-25" y="-138" font-family="' + FONT + '" font-weight="600" font-size="11.5" fill="#163d24">SCI</text>' +
      '<rect x="0" y="-146" width="26" height="8" rx="2" fill="none" stroke="#a86f38" stroke-width="1.2" stroke-dasharray="3 2"/>';
    s += '<rect x="-28" y="-126" width="26" height="24" fill="#ffffff"' + O1 + '/>' +
      '<rect x="-25" y="-123" width="20" height="15" fill="#cfe9f5"/><path d="M-25 -108 l7 -8 l5 4 l8 -6 V-108 Z" fill="#43a267"/>' +
      '<circle cx="-9" cy="-119" r="2.4" fill="#f5c431"/>' +
      '<rect x="4" y="-126" width="24" height="24" fill="none" stroke="#9fb3a5" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<rect x="-28" y="-96" width="56" height="30" fill="#cfe6d6"/><path d="M-24 -88 h40 M-24 -81 h32 M-24 -74 h44" stroke="#7fa98b" stroke-width="1.6" stroke-linecap="round"/>';
    // left wing: pinned papers
    s += '<rect x="-72" y="-138" width="28" height="22" fill="#cfe9f5"' + O1 + '/><circle cx="-58" cy="-136" r="2" fill="#c6362c"/>' +
      '<rect x="-72" y="-108" width="28" height="36" fill="#fde7a1"' + O1 + '/><circle cx="-58" cy="-106" r="2" fill="#2f6fc4"/>' +
      '<path d="M-68 -98 h20 M-68 -92 h16 M-68 -86 h20" stroke="#c9a56e" stroke-width="1.4"/>';
    // right wing: still empty placeholders
    s += '<rect x="44" y="-138" width="28" height="30" fill="none" stroke="#9fb3a5" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<rect x="44" y="-100" width="28" height="30" fill="none" stroke="#9fb3a5" stroke-width="1.4" stroke-dasharray="4 3"/>';
    // paper floating into place
    s += anim("road-bob", 92, -130, '<g transform="rotate(10)"><rect x="-13" y="-16" width="26" height="30" fill="#f6c9c3"' + O1 + '/><path d="M-8 -8 h16 M-8 -2 h12 M-8 4 h16" stroke="#c9837a" stroke-width="1.4"/></g>', 0.3, 5.5);
    // construction-paper stack
    s += '<g transform="translate(58 -58)">' +
      '<rect x="-22" y="-4" width="44" height="4" fill="#c6362c"' + O1 + '/>' +
      '<rect x="-19" y="-8" width="42" height="4" fill="#2f6fc4"' + O1 + '/>' +
      '<rect x="-23" y="-12" width="44" height="4" fill="#f5c431"' + O1 + '/>' +
      '<rect x="-20" y="-16" width="42" height="4" fill="#43a267"' + O1 + '/></g>';
    // scissors on the table
    s += '<g transform="translate(-66 -64) rotate(-18)">' +
      '<path d="M0 0 L34 -6 L34 -3 Z M0 0 L34 4 L34 1 Z" fill="#b4bcc3"' + O1 + '/>' +
      '<ellipse cx="-6" cy="-4" rx="6" ry="4" fill="none" stroke="#c6362c" stroke-width="3"/>' +
      '<ellipse cx="-6" cy="5" rx="6" ry="4" fill="none" stroke="#c6362c" stroke-width="3"/></g>';
    // cut-out letters on the ground
    s += '<text x="-50" y="-4" font-family="' + FONT + '" font-weight="600" font-size="22" fill="#2f6fc4" stroke="' + INK + '" stroke-width="1.2" transform="rotate(-12 -50 -4)">A</text>' +
      '<text x="-26" y="2" font-family="' + FONT + '" font-weight="600" font-size="20" fill="#c6362c" stroke="' + INK + '" stroke-width="1.2" transform="rotate(8 -26 2)">B</text>' +
      '<text x="-4" y="-2" font-family="' + FONT + '" font-weight="600" font-size="21" fill="#f5c431" stroke="' + INK + '" stroke-width="1.2" transform="rotate(-6 -4 -2)">C</text>';
    // photos
    s += '<g transform="translate(40 -6) rotate(12)"><rect x="-12" y="-13" width="24" height="26" fill="#ffffff"' + O1 + '/><rect x="-9" y="-10" width="18" height="15" fill="#cfe9f5"/><circle cx="3" cy="-5" r="3" fill="#f5c431"/><path d="M-9 5 l6 -7 l5 4 l7 -5 V5Z" fill="#36905a"/></g>';
    s += '<g transform="translate(70 -2) rotate(-8)"><rect x="-11" y="-12" width="22" height="24" fill="#ffffff"' + O1 + '/><rect x="-8" y="-9" width="16" height="14" fill="#fde7a1"/><circle cx="0" cy="-2" r="4" fill="#e86a5c"/></g>';
    // glue stick
    s += '<g transform="translate(-86 -14)"><rect x="-5" y="-16" width="10" height="16" rx="2" fill="#ffffff"' + O1 + '/><rect x="-5" y="-22" width="10" height="7" rx="2" fill="#7c5cc4"' + O1 + '/></g>';
    s += sparkle(-90, -128, 6, 1.1);
    return s;
  }

  /* ---------- 6. PREPARE ---------- */
  function lmPrepare(P) {
    var s = plaza(104, 24, P);
    // crate of organised supplies (behind, right)
    s += '<g transform="translate(70 -6)">' +
      '<rect x="-10" y="-74" width="6" height="34" rx="3" fill="#2f6fc4"' + O1 + '/><ellipse cx="-7" cy="-74" rx="3" ry="2" fill="#cfe9f5"/>' +
      '<rect x="-2" y="-82" width="6" height="42" rx="3" fill="#f5c431"' + O1 + '/><ellipse cx="1" cy="-82" rx="3" ry="2" fill="#fff8e1"/>' +
      '<rect x="6" y="-70" width="6" height="30" rx="3" fill="#c6362c"' + O1 + '/><ellipse cx="9" cy="-70" rx="3" ry="2" fill="#f6c9c3"/>' +
      '<rect x="-26" y="-44" width="52" height="44" rx="3" fill="url(#' + P + '-wood)"' + O + '/>' +
      '<path d="M-26 -30 H26 M-26 -15 H26" stroke="#a86f38" stroke-width="2"/>' +
      '<rect x="-12" y="-38" width="24" height="10" rx="2" fill="#fff8e1"' + O1 + '/>' +
      '<path d="M-8 -33 h16" stroke="#7fa98b" stroke-width="1.6"/></g>';
    // second (back) finished trifold
    s += trifold(36, -50, 62, 54, ["#2f6fc4", "#f5c431", "#43a267"]);
    // main finished trifold
    s += trifold(-30, -4, 104, 126, ["#2e7d4a", "#2f6fc4", "#f5c431"]);
    // planet model (in front, left)
    s += '<g transform="translate(-82 -4)">' +
      '<rect x="-16" y="-10" width="32" height="10" rx="2" fill="#2e7d4a"' + O1 + '/>' +
      '<path d="M0 -10 V-40 M0 -40 C-14 -42 -20 -52 -18 -60 M0 -40 C14 -42 22 -50 22 -58" fill="none" stroke="#6d7a72" stroke-width="2"/>' +
      '<circle cx="0" cy="-48" r="9" fill="#f5c431"' + O1 + '/>' +
      '<circle cx="-18" cy="-62" r="5" fill="#2f6fc4"' + O1 + '/>' +
      '<circle cx="22" cy="-61" r="6" fill="#e86a5c"' + O1 + '/>' +
      '<ellipse cx="22" cy="-61" rx="10" ry="3" fill="none" stroke="' + INK + '" stroke-width="1.4"/></g>';
    // tape roll + labelled box
    s += '<g transform="translate(26 0)"><circle r="7" fill="#d5dbd7"' + O1 + '/><circle r="3" fill="#fbf8f1"' + O1 + '/></g>';
    s += '<g transform="translate(-4 14)"><rect x="-14" y="-14" width="28" height="14" rx="2" fill="#f5c431"' + O1 + '/><rect x="-7" y="-10" width="14" height="6" fill="#fff8e1"/></g>';
    s += sparkle(10, -150, 7, 0.2) + sparkle(-92, -110, 5, 1.6);
    return s;
  }

  /* ---------- 7. SCIENCE FAIR 2027 (destination) ---------- */
  function lmFair(P, opts) {
    opts = opts || {};
    var s = "";
    s += anim("road-fair-glow", 0, -150, '<circle r="230" fill="url(#' + P + '-warm)"/>', 0);
    s += plaza(188, 38, P);
    // bunting from the flagpole down to both sides
    s += bunting(-4, -286, -186, -164, 9) + bunting(4, -286, 186, -164, 9);
    // tent inside wall
    s += '<rect x="-150" y="-176" width="300" height="176" fill="url(#' + P + '-inside)"' + O + '/>';
    s += anim("road-glow", 0, -110, '<ellipse rx="130" ry="70" fill="url(#' + P + '-warm)"/>', 1);
    // tables + boards
    [[-96, ["#c6362c", "#2f6fc4", "#f5c431"], "#2f6fc4"], [96, ["#2f6fc4", "#43a267", "#f5c431"], "#c6362c"]].forEach(function (t) {
      s += trifold(t[0], -66, 84, 72, t[1], { ribbon: t[2] });
    });
    s += trifold(0, -66, 104, 92, ["#2e7d4a", "#f5c431", "#2f6fc4"], { ribbon: "#f5c431" });
    s += '<rect x="-146" y="-68" width="292" height="9" rx="2" fill="#2e7d4a"' + O + '/>' +
      '<path d="M-144 -59 H144 V-8 H-144 Z" fill="#36905a"' + O + '/>' +
      '<path d="M-110 -59 V-8 M-60 -59 V-8 M-10 -59 V-8 M40 -59 V-8 M90 -59 V-8" stroke="#2a7347" stroke-width="2"/>' +
      '<path d="M-144 -59 H144" stroke="#f5c431" stroke-width="3"/>';
    // tent poles
    s += '<rect x="-158" y="-178" width="9" height="178" rx="2" fill="#f3ecda"' + O + '/>' +
      '<rect x="149" y="-178" width="9" height="178" rx="2" fill="#f3ecda"' + O + '/>';
    // striped roof
    var roof = "", n = 8, L = -180, R = 180, ay = -284, ey = -176;
    for (var i = 0; i < n; i++) {
      var x0 = L + (R - L) * i / n, x1 = L + (R - L) * (i + 1) / n;
      roof += '<polygon points="0,' + ay + ' ' + x0 + ',' + ey + ' ' + x1 + ',' + ey + '" fill="' + (i % 2 ? "#fff8e1" : "#2e7d4a") + '"/>';
    }
    s += roof + '<polygon points="0,' + ay + ' 0,' + ey + ' ' + R + ',' + ey + '" fill="#12301e" opacity=".1"/>' +
      '<polygon points="0,' + ay + ' ' + L + ',' + ey + ' ' + R + ',' + ey + '" fill="none"' + O + ' stroke-width="2.4"/>';
    // roof banner
    s += '<path d="M-84 -222 Q0 -238 84 -222 L80 -202 Q0 -218 -80 -202 Z" fill="#c6362c"' + O + '/>' +
      '<path d="M-84 -222 L-98 -216 L-90 -210 L-100 -202 L-80 -202 Z M84 -222 L98 -216 L90 -210 L100 -202 L80 -202 Z" fill="#a82d24"' + O1 + '/>' +
      '<text x="0" y="-212" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="14" letter-spacing="2" fill="#ffffff">SCIENCE FAIR</text>';
    // scalloped valance
    var val = "";
    for (var k = 0; k < 15; k++) {
      var vx = L + k * 24;
      val += '<path d="M' + vx + ' ' + ey + ' h24 a12 12 0 0 1 -24 0 Z" fill="' + (k % 2 ? "#f5c431" : "#ffd75e") + '"' + O1 + '/>';
    }
    s += val;
    // string lights under the valance
    for (var b = 0; b < 11; b++) {
      var lx = -140 + b * 28, ly = -158 + (b % 2 ? 3 : 0);
      s += '<path d="M' + lx + ' ' + (ly - 6) + ' v3" stroke="' + INK + '" stroke-width="1.2"/>';
      s += anim("road-twinkle", lx, ly, '<circle r="7" fill="#fff3b0" opacity=".55"/><circle r="3.4" fill="' + ["#fff3b0", "#ffd75e", "#ffffff"][b % 3] + '"' + O1 + '/>', (b % 4) * 0.45);
    }
    s += '<path d="M-150 -164 Q-75 -150 0 -164 Q75 -150 150 -164" fill="none" stroke="' + INK + '" stroke-width="1.2" opacity=".6"/>';
    // flagpole + waving flag
    s += '<path d="M0 -284 V-322" stroke="' + INK + '" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="0" cy="-324" r="4" fill="#f5c431"' + O1 + '/>' +
      '<g transform="translate(1 -320)"><g class="road-flag"><path d="M0 0 C10 -4 20 4 32 0 L32 16 C20 20 10 12 0 16 Z" fill="#f5c431"' + O + '/></g></g>';
    // planet model on a stand (front left)
    s += '<g transform="translate(-162 18)">' +
      '<rect x="-18" y="-10" width="36" height="12" rx="3" fill="#2e7d4a"' + O + '/>' +
      '<rect x="-2" y="-36" width="4" height="26" fill="#6d7a72"/>' +
      '<circle cx="0" cy="-50" r="16" fill="#7cc4e8"' + O + '/>' +
      '<path d="M-10 -58 q8 -4 12 2 q-2 8 -10 4 Z M2 -44 q8 -2 10 4 q-6 4 -10 0Z" fill="#43a267"/>' +
      '<ellipse cx="0" cy="-50" rx="26" ry="7" fill="none" stroke="#f5c431" stroke-width="3" transform="rotate(-15 0 -50)"/>' +
      '<circle cx="-6" cy="-56" r="4" fill="#ffffff" opacity=".5"/></g>';
    // trophy on a pedestal (front right)
    s += '<g transform="translate(150 20)">' +
      anim("road-glow", 0, -78, '<circle r="44" fill="url(#' + P + '-glow)"/>', 0.7) +
      '<rect x="-24" y="-32" width="48" height="32" rx="3" fill="#2e7d4a"' + O + '/>' +
      '<rect x="-28" y="-38" width="56" height="8" rx="2" fill="#1f5131"' + O1 + '/>' +
      '<rect x="-20" y="-24" width="40" height="5" fill="#f5c431"/>' +
      '<rect x="-14" y="-50" width="28" height="12" rx="2" fill="#a86f38"' + O1 + '/>' +
      '<path d="M-4 -50 V-62 H4 V-50 Z" fill="url(#' + P + '-gold)"' + O1 + '/>' +
      '<path d="M-24 -104 C-40 -104 -40 -80 -16 -78 M24 -104 C40 -104 40 -80 16 -78" fill="none" stroke="' + INK + '" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M-24 -104 C-40 -104 -40 -80 -16 -78 M24 -104 C40 -104 40 -80 16 -78" fill="none" stroke="#f5c431" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M-24 -108 H24 C24 -82 12 -66 0 -62 C-12 -66 -24 -82 -24 -108 Z" fill="url(#' + P + '-gold)"' + O + '/>' +
      '<path d="M0 -98 l3 6 6 1 -4.5 4.4 1 6.4 -5.5 -3 -5.5 3 1 -6.4 -4.5 -4.4 6 -1 Z" fill="#fff6c9"' + O1 + '/>' +
      '<path d="M-16 -102 C-16 -88 -12 -80 -6 -74" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
      '</g>';
    // ELEGANT DATE SIGN
    if (!opts.noSign) {
      s += '<g class="road-fair-sign"><rect x="-96" y="0" width="8" height="34" fill="#8a5a2c"' + O1 + '/><rect x="88" y="0" width="8" height="34" fill="#8a5a2c"' + O1 + '/>' +
        '<rect class="road-fair-plaque" x="-132" y="-74" width="264" height="86" rx="10" fill="#12301e"' + O + '/>' +
        '<rect class="road-fair-trim" x="-125" y="-67" width="250" height="72" rx="7" fill="none" stroke="#f5c431" stroke-width="2"/>' +
        '<text x="0" y="-45" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="14" letter-spacing="3" fill="#f5c431">THE SCIENCE FAIR</text>' +
        '<text x="0" y="-22" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="20" letter-spacing="1" fill="#ffffff">MARCH 9, 2027</text>' +
        '<text class="road-fair-school" x="0" y="-5" text-anchor="middle" font-family="' + FONT + '" font-weight="500" font-size="8.6" letter-spacing=".6" fill="#cfe6d6">LIGHTHOUSE BAPTIST ACADEMY — GRADES 6–8</text>' +
        '<path d="M-104 -24 l3 -6 3 6 -3 6 Z M104 -24 l3 -6 3 6 -3 6 Z" fill="#f5c431" transform="translate(-3 -8)"/></g>';
    }
    // celebratory sparkles
    s += sparkle(-118, -250, 9, 0) + sparkle(120, -262, 11, 0.8) + sparkle(-196, -200, 7, 1.5) +
      sparkle(204, -214, 8, 0.4) + sparkle(46, -306, 7, 1.9) + sparkle(-60, -300, 6, 1.2);
    return s;
  }

  function bunting(x0, y0, x1, y1, count) {
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 26;
    var s = '<path d="M' + x0 + ' ' + y0 + ' Q' + mx + ' ' + my + ' ' + x1 + ' ' + y1 + '" fill="none" stroke="' + INK + '" stroke-width="1.4"/>';
    var cols = ["#c6362c", "#f5c431", "#2f6fc4", "#43a267", "#ffffff"];
    for (var i = 1; i < count; i++) {
      var t = i / count;
      var x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1;
      var y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
      s += '<path d="M' + (x - 6).toFixed(1) + ' ' + y.toFixed(1) + ' L' + (x + 6).toFixed(1) + ' ' + y.toFixed(1) + ' L' + x.toFixed(1) + ' ' + (y + 13).toFixed(1) + ' Z" fill="' + cols[i % cols.length] + '"' + O1 + '/>';
    }
    return s;
  }

  function planet(P, x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<circle r="34" fill="url(#' + P + '-glow)" opacity=".35"/>' +
      '<ellipse rx="40" ry="10" fill="none" stroke="#e7b9a0" stroke-width="5" transform="rotate(-18)" opacity=".9"/>' +
      '<circle r="20" fill="#f2a679"' + O + '/>' +
      '<path d="M-19 -5 Q0 -1 19 -6 M-18 7 Q0 10 18 6" fill="none" stroke="#d9805a" stroke-width="3" opacity=".6"/>' +
      '<circle cx="-7" cy="-8" r="5" fill="#ffffff" opacity=".35"/>' +
      '<g class="road-spin" style="animation-duration:22s"><circle r="44" fill="none"/><circle cx="44" cy="0" r="5.5" fill="#e9eef0"' + O1 + '/></g>' +
      '</g>';
  }

  function signpost(x, y, label) {
    return '<g transform="translate(' + x + ' ' + y + ')">' +
      '<ellipse cx="2" cy="2" rx="16" ry="4" fill="#12301e" opacity=".18"/>' +
      '<rect x="-3" y="-52" width="6" height="54" rx="2" fill="#8a5a2c"' + O1 + '/>' +
      '<path d="M-30 -56 H26 L36 -46 L26 -36 H-30 Z" fill="#fff8e1"' + O + '/>' +
      '<text x="-2" y="-41" text-anchor="middle" font-family="' + FONT + '" font-weight="600" font-size="13" letter-spacing="1.5" fill="#163d24">' + label + '</text>' +
      '</g>';
  }

  function birds(x, y) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="road-cloud" style="animation-duration:18s">' +
      '<path d="M0 0 q5 -5 10 0 q5 -5 10 0 M26 -10 q4 -4 8 0 q4 -4 8 0" fill="none" stroke="#3d5a48" stroke-width="2" stroke-linecap="round"/></g></g>';
  }

  /* ---------- Landscape layouts ---------- */
  var WIDE = {
    W: 1600, H: 700, s: 1.14,
    spots: [[160, 560], [360, 345], [565, 560], [770, 345], [975, 560], [1170, 345], [1412, 566]],
    fairScale: 0.96,
    road: "M-30 668 C40 662 84 598 160 598 C262 598 258 383 360 383 C462 383 463 598 565 598 C667 598 668 383 770 383 C872 383 873 598 975 598 C1077 598 1068 383 1170 383 C1272 383 1252 606 1412 604",
    carStatic: [60, 632]
  };
  var TALL = {
    W: 400, H: 1580, s: 0.78,
    spots: [[124, 262], [276, 452], [124, 642], [276, 832], [124, 1022], [276, 1212], [200, 1488]],
    fairScale: 0.9,
    road: "M330 84 C330 190 340 292 262 292 L80 292 C20 292 20 482 80 482 L320 482 C382 482 382 672 320 672 L80 672 C20 672 20 862 80 862 L320 862 C382 862 382 1052 320 1052 L80 1052 C20 1052 20 1242 80 1242 L300 1242 C380 1242 384 1330 360 1400 C344 1450 280 1500 200 1500",
    carStatic: [180, 292]
  };

  var LM = [lmDiscover, lmResearch, lmExperiment, lmAnalyze, lmDesign, lmPrepare];

  function landmarkGroup(P, i, x, y, s) {
    var art = i === 6 ? lmFair(P) : LM[i](P);
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><g class="road-lm" data-i="' + i + '" style="--i:' + i + '"><g class="road-lift">' + art + '</g></g></g>';
  }

  function roadLayer(path, w) {
    return '<path d="' + path + '" fill="none" stroke="#12301e" stroke-opacity=".16" stroke-width="' + (w + 16) + '" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 7)"/>' +
      '<path class="road-edge" d="' + path + '" fill="none" stroke="#c59a5e" stroke-width="' + (w + 10) + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + path + '" fill="none" stroke="#efd9a8" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="' + path + '" fill="none" stroke="#f8e8c2" stroke-width="' + (w * 0.45) + '" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>' +
      '<path class="road-center" d="' + path + '" fill="none" stroke="#ffffff" stroke-width="3" stroke-dasharray="12 14" stroke-linecap="round" opacity=".9"/>' +
      '<g class="road-stones"></g>';
  }

  function carLayer(L, path, dur) {
    if (reduced()) {
      return '<g transform="translate(' + L.carStatic[0] + ' ' + L.carStatic[1] + ')">' + car() + '</g>';
    }
    return '<g class="road-traveler">' + car() +
      '<animateMotion dur="' + dur + 's" repeatCount="indefinite" path="' + path + '" rotate="0" calcMode="linear"/>' +
      '<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.94;1" dur="' + dur + 's" repeatCount="indefinite"/></g>';
  }

  function wideScene(P) {
    var L = WIDE, s = defs(P);
    s += '<rect width="1600" height="700" fill="url(#' + P + '-sky)"/>';
    s += anim("road-fair-glow", 1440, 170, '<circle r="210" fill="url(#' + P + '-sun)"/>', 0) +
      '<circle cx="1440" cy="170" r="46" fill="#ffe486" opacity=".9"/><circle cx="1440" cy="170" r="34" fill="#fff2b3"/>';
    s += cloud(130, 70, 1, 0) + cloud(620, 54, 0.8, -6) + cloud(960, 104, 1.1, -12) + cloud(1220, 50, 0.7, -3);
    s += birds(820, 120) + birds(300, 160);
    s += planet(P, 260, 110);
    s += sparkle(470, 70, 6, 0.3, "#ffffff") + sparkle(1080, 40, 7, 1.2, "#ffffff") + sparkle(720, 150, 5, 2, "#ffffff");
    // distant mountains, then hills (far -> near)
    s += '<path d="M0 214 L70 170 L120 190 L190 140 L260 186 L330 160 L420 200 L500 164 L560 186 L640 150 L720 196 L800 166 L880 190 L950 150 L1030 188 L1100 160 L1190 196 L1260 170 L1340 200 L1600 200 V700 H0 Z" fill="#c4e0d6"/>';
    s += '<path d="M0 238 C120 192 220 206 330 220 S540 176 660 204 S880 168 1000 198 S1220 170 1330 196 S1520 176 1600 190 V700 H0 Z" fill="url(#' + P + '-h1)"/>';
    s += tree(588, 214, 0.4, "pine") + tree(150, 226, 0.38, "pine") + tree(176, 230, 0.32, "pine") + tree(1010, 214, 0.42, "pine") + tree(1036, 220, 0.36, "pine");
    s += '<path d="M0 306 C150 258 262 268 384 290 S628 244 768 274 S1010 236 1150 266 S1410 240 1600 262 V700 H0 Z" fill="url(#' + P + '-h2)"/>';
    s += tree(40, 318, 0.66, "pine") + tree(84, 300, 0.52, "pine") + tree(200, 292, 0.6) + tree(520, 300, 0.6) + tree(640, 296, 0.5, "pine") + tree(905, 300, 0.62) + tree(950, 290, 0.5, "pine") + tree(1300, 282, 0.55, "pine") + tree(1335, 290, 0.45, "pine") + tree(1565, 276, 0.6);
    s += '<path d="M0 392 C180 340 300 358 460 378 S760 338 900 366 S1180 336 1320 358 S1520 344 1600 350 V700 H0 Z" fill="url(#' + P + '-h3)"/>';
    s += tree(22, 440, 0.8) + tree(1588, 420, 0.7, "pine");
    s += '<path d="M0 470 C200 440 420 452 640 462 S1060 438 1260 456 S1500 448 1600 452 V700 H0 Z" fill="url(#' + P + '-h4)"/>';
    // flowers in the meadow
    var fl = "", seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var f = 0; f < 70; f++) {
      var fx = rnd() * 1600, fy = 470 + rnd() * 225;
      fl += '<circle cx="' + fx.toFixed(0) + '" cy="' + fy.toFixed(0) + '" r="' + (1.6 + rnd() * 1.6).toFixed(1) + '" fill="' + ["#ffffff", "#f5c431", "#f6c9c3", "#ffffff"][f % 4] + '" opacity=".85"/>';
    }
    s += fl;
    s += roadLayer(L.road, 40);
    s += signpost(112, 692, "START");
    s += bush(300, 678, 0.9) + bush(470, 690, 0.8) + bush(676, 672, 0.9) + bush(868, 690, 0.8) + bush(1080, 684, 0.9) + bush(1262, 520, 0.7) + bush(1590, 690, 0.9);
    // landmarks: back row first
    [1, 3, 5, 0, 2, 4, 6].forEach(function (i) {
      var p = L.spots[i];
      s += landmarkGroup(P, i, p[0], p[1], i === 6 ? L.fairScale : L.s);
    });
    s += carLayer(L, L.road, 46);
    for (var m = 0; m < 14; m++) {
      s += mote(60 + m * 112, 330 + (m % 3) * 90, 2 + (m % 3), m * 0.7, 7 + (m % 4), m % 2 ? "#fff6c2" : "#ffffff");
    }
    return s;
  }

  function tallScene(P) {
    var L = TALL, s = defs(P);
    s += '<rect width="400" height="1580" fill="#6fb57e"/>';
    s += '<rect width="400" height="240" fill="url(#' + P + '-sky)"/>';
    s += anim("road-fair-glow", 330, 70, '<circle r="110" fill="url(#' + P + '-sun)"/>', 0) +
      '<circle cx="330" cy="70" r="30" fill="#ffe486" opacity=".9"/><circle cx="330" cy="70" r="22" fill="#fff2b3"/>';
    s += cloud(90, 56, 0.7, 0) + cloud(230, 100, 0.55, -5);
    s += planet(P, 70, 150);
    s += sparkle(180, 40, 5, 0.4, "#ffffff") + sparkle(250, 160, 4, 1.4, "#ffffff");
    s += '<path d="M0 190 C80 160 140 168 220 182 S340 162 400 170 V1580 H0 Z" fill="url(#' + P + '-h2)"/>';
    s += tree(190, 188, 0.4, "pine") + tree(214, 194, 0.34, "pine") + tree(380, 180, 0.4);
    s += '<path d="M0 236 C100 210 200 220 300 230 S380 220 400 222 V1580 H0 Z" fill="url(#' + P + '-h3)"/>';
    // soft meadow bands
    for (var b = 0; b < 7; b++) {
      s += '<ellipse cx="' + (b % 2 ? 300 : 100) + '" cy="' + (360 + b * 190) + '" rx="260" ry="80" fill="' + (b % 2 ? "#7cc08a" : "#86c993") + '" opacity=".55"/>';
    }
    var fl = "", seed = 11;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var f = 0; f < 90; f++) {
      fl += '<circle cx="' + (rnd() * 400).toFixed(0) + '" cy="' + (260 + rnd() * 1310).toFixed(0) + '" r="' + (1.6 + rnd() * 1.4).toFixed(1) + '" fill="' + ["#ffffff", "#f5c431", "#f6c9c3"][f % 3] + '" opacity=".85"/>';
    }
    s += fl;
    s += roadLayer(L.road, 32);
    // trees on the empty side of each switchback
    s += tree(320, 240, 0.6) + tree(360, 226, 0.45, "pine") + tree(64, 420, 0.6, "pine") + tree(110, 438, 0.5) +
      tree(330, 616, 0.6) + tree(70, 806, 0.6) + tree(120, 818, 0.45, "pine") + tree(340, 1000, 0.6, "pine") +
      tree(300, 992, 0.5) + tree(72, 1190, 0.62) + tree(40, 1400, 0.6, "pine") + tree(372, 1530, 0.5);
    s += bush(40, 560, 0.6) + bush(370, 760, 0.6) + bush(40, 950, 0.6) + bush(372, 1140, 0.6);
    [0, 1, 2, 3, 4, 5, 6].forEach(function (i) {
      var p = L.spots[i];
      s += landmarkGroup(P, i, p[0], p[1], i === 6 ? L.fairScale : L.s);
    });
    s += carLayer(L, L.road, 52);
    for (var m = 0; m < 10; m++) {
      s += mote(30 + (m * 83) % 360, 300 + m * 120, 2 + (m % 2), m * 0.8, 7 + (m % 3), "#fff6c2");
    }
    return s;
  }

  function teaserScene(P) {
    var s = defs(P);
    s += '<rect width="420" height="200" fill="url(#' + P + '-sky)"/>';
    s += anim("road-fair-glow", 300, 70, '<circle r="120" fill="url(#' + P + '-sun)"/>', 0);
    s += cloud(70, 40, 0.5, 0) + cloud(170, 26, 0.4, -6);
    s += '<path d="M0 120 C80 96 160 104 240 112 S360 96 420 104 V200 H0 Z" fill="url(#' + P + '-h2)"/>';
    s += tree(40, 122, 0.4, "pine") + tree(66, 118, 0.34, "pine") + tree(150, 116, 0.42) + tree(402, 112, 0.4);
    s += '<path d="M0 150 C100 134 200 142 300 146 S400 140 420 142 V200 H0 Z" fill="url(#' + P + '-h4)"/>';
    var road = "M-20 196 C60 192 90 160 150 160 C210 160 220 184 290 186";
    s += roadLayer(road, 18);
    s += bush(110, 196, 0.5) + bush(222, 150, 0.4);
    s += '<g transform="translate(300 166) scale(.44)"><g class="road-lift">' + lmFair(P, { noSign: true }) + '</g></g>';
    if (reduced()) s += '<g transform="translate(150 160) scale(.6)">' + car() + '</g>';
    else s += '<g class="road-traveler"><g transform="scale(.6)">' + car() + '</g><animateMotion dur="14s" repeatCount="indefinite" path="' + road + '" rotate="0"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.06;0.88;1" dur="14s" repeatCount="indefinite"/></g>';
    s += sparkle(50, 70, 5, 0.3, "#ffffff") + sparkle(230, 60, 5, 1.1, "#ffffff");
    return s;
  }

  // Little stones along both road edges (needs the road in the page to measure it)
  function addStones(svg, half) {
    var road = svg.querySelector(".road-edge");
    var layer = svg.querySelector(".road-stones");
    if (!road || !layer || !road.getTotalLength) return;
    var len = road.getTotalLength(), out = "", k = 0;
    for (var d = 8; d < len - 4; d += 22) {
      var a = road.getPointAtLength(d), b = road.getPointAtLength(Math.min(len, d + 1));
      var dx = b.x - a.x, dy = b.y - a.y, m = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / m, ny = dx / m;
      var side = k % 2 ? 1 : -1, r = 2.4 + (k % 3) * 0.8;
      out += '<ellipse cx="' + (a.x + nx * (half + 5) * side).toFixed(1) + '" cy="' + (a.y + ny * (half + 5) * side).toFixed(1) + '" rx="' + (r * 1.4).toFixed(1) + '" ry="' + r.toFixed(1) + '" fill="#e9dcbd" stroke="#b79766" stroke-width="1"/>';
      k++;
    }
    layer.innerHTML = out;
  }

  /* =====================================================================
     PAGE BUILDING
     ===================================================================== */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function mapHTML(L, kind, P, scene) {
    var btns = "";
    L.spots.forEach(function (p, i) {
      var st = STOPS[i], sc = i === 6 ? L.fairScale : L.s;
      var hw = (i === 6 ? 175 : 104) * sc, top = (i === 6 ? 300 : 178) * sc, below = (i === 6 ? 72 : 26) * sc;
      var left = (p[0] - hw) / L.W * 100, tp = (p[1] - top) / L.H * 100;
      var w = hw * 2 / L.W * 100, h = (top + below) / L.H * 100;
      btns += '<button type="button" class="road-stop road-stop--' + st.key + '" data-i="' + i + '" aria-expanded="false" aria-controls="road-card-' + kind + '"' +
        ' style="left:' + left.toFixed(3) + '%;top:' + tp.toFixed(3) + '%;width:' + w.toFixed(3) + '%;--road-stop-height:' + h.toFixed(3) + '%;height:calc(var(--road-stop-height) + var(--road-stop-extra, 0px))">' +
        '<span class="road-pill"><span class="road-num" aria-hidden="true">' + (i + 1) + '</span><span class="road-pill-name">' + esc(st.name) + '</span></span></button>';
    });
    return '<div class="road-map road-map--' + kind + '" data-kind="' + kind + '">' +
      '<svg class="road-svg" viewBox="0 0 ' + L.W + ' ' + L.H + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">' + scene(P) + '</svg>' +
      '<div class="road-stops" role="list" aria-label="Stops on the Road to the Science Fair">' + btns.replace(/<button /g, '<span role="listitem" class="road-li"><button ').replace(/<\/button>/g, "</button></span>") + '</div>' +
      '<div class="road-card" id="road-card-' + kind + '" hidden aria-live="polite"></div>' +
      '</div>';
  }

  function cardHTML(i) {
    var st = STOPS[i];
    var h = '<button type="button" class="road-card-x" aria-label="Close">×</button>' +
      '<p class="road-card-step">Stop ' + (i + 1) + ' of 7</p>' +
      '<h3 class="road-card-title">' + esc(st.name) + '</h3>' +
      '<p class="road-card-line">' + esc(st.line) + '</p>';
    if (st.fair) h += '<p class="road-card-date">March 9, 2027</p>';
    if (st.href) h += '<a class="road-card-link" href="' + st.href + '">' + esc(st.link) + ' <span aria-hidden="true">→</span></a>';
    return h;
  }

  function countHTML(ms, compact) {
    var ph = phase(ms);
    if (ph === "today") return '<p class="road-today">TODAY IS THE SCIENCE FAIR!</p>';
    if (ph === "after") return '<p class="road-thanks">Thank you for a wonderful Science Fair 2027!</p>';
    if (compact) {
      var dl = calendarDaysLeft(ms);
      return '<p class="road-tcount"><b>' + dl + '</b><span>' + (dl === 1 ? "day" : "days") + ' to go</span></p>';
    }
    var r = remaining(ms);
    function tile(n, word) {
      return '<span class="road-tile"><b>' + n + '</b><small>' + word + (n === 1 ? "" : "s") + '</small></span>';
    }
    return '<p class="road-count-label">Countdown to the fair</p>' +
      '<p class="road-tiles">' + tile(r.days, "day") + tile(r.hours, "hour") + tile(r.minutes, "minute") + '</p>';
  }

  /* ---------- FULL MAP ---------- */
  function buildFull(sec) {
    var ms = now();
    sec.innerHTML =
      '<div class="road-shell">' +
      '<div class="road-head">' +
      '<div class="road-titles">' +
      '<p class="road-kicker">A picture journey</p>' +
      '<h2 id="road-title">ROAD TO THE SCIENCE FAIR 2027</h2>' +
      '<p class="road-sub">Every great discovery starts with an idea.</p>' +
      '</div>' +
      '<div class="road-count" aria-live="off">' + countHTML(ms, false) + '</div>' +
      '<button type="button" class="road-toggle" aria-expanded="true" aria-controls="road-body"><span class="road-toggle-ic" aria-hidden="true"></span><span class="road-toggle-txt">Hide the map</span></button>' +
      '</div>' +
      '<div class="road-body" id="road-body">' +
      mapHTML(WIDE, "wide", "rdw", wideScene) +
      mapHTML(TALL, "tall", "rdt", tallScene) +
      '<div class="road-foot">' +
      '<p class="road-date"><strong>THE SCIENCE FAIR</strong><span class="road-dot-sep" aria-hidden="true"></span><span>MARCH 9, 2027</span><span class="road-dot-sep" aria-hidden="true"></span><span>LIGHTHOUSE BAPTIST ACADEMY — GRADES 6–8</span></p>' +
      '<p class="road-fine">A picture journey for fun — your teacher’s handouts list the real steps and dates. Tap a stop on the road to learn more.</p>' +
      (document.querySelector(".pc-tabs") ? '<p class="road-skip"><a href="#ideas" data-road-skip>Skip to the Project Center sections <span aria-hidden="true">↓</span></a></p>' : '') +
      '</div>' +
      '</div>' +
      '</div>';

    var shell = sec.querySelector(".road-shell");
    var body = sec.querySelector(".road-body");
    var toggle = sec.querySelector(".road-toggle");
    var countEl = sec.querySelector(".road-count");

    sec.querySelectorAll(".road-map").forEach(function (map) {
      var svg = map.querySelector("svg");
      addStones(svg, map.dataset.kind === "wide" ? 25 : 21);
      setupMap(map);
    });

    // ---- collapse / expand ----
    function setCollapsed(c, remember) {
      shell.classList.toggle("is-collapsed", c);
      body.hidden = c;
      toggle.setAttribute("aria-expanded", c ? "false" : "true");
      toggle.querySelector(".road-toggle-txt").textContent = c ? "Show the map" : "Hide the map";
      if (remember) { try { localStorage.setItem(STORE_KEY, c ? "1" : "0"); } catch (e) { /* ignore */ } }
      if (!c) armReveal(sec);
    }
    toggle.addEventListener("click", function () {
      setCollapsed(toggle.getAttribute("aria-expanded") === "true", true);
    });
    var stored = null;
    try { stored = localStorage.getItem(STORE_KEY); } catch (e) { /* ignore */ }
    var startPhase = phase(ms);
    setCollapsed(startPhase === "after" ? true : stored === "1", false);

    // ---- arriving at #road-to-fair ----
    function fromHash() {
      if (location.hash === "#road-to-fair") {
        setCollapsed(false, false);
        requestAnimationFrame(function () { sec.scrollIntoView({ block: "start" }); });
      }
    }
    fromHash();
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("load", function () { if (location.hash === "#road-to-fair") sec.scrollIntoView({ block: "start" }); });

    // ---- skip link ----
    var skip = sec.querySelector("[data-road-skip]");
    if (skip) skip.addEventListener("click", function (e) {
      e.preventDefault();
      var tabs = document.querySelector(".pc-tabs");
      if (tabs) {
        tabs.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
        var sel = tabs.querySelector('[aria-selected="true"]') || tabs.querySelector("button");
        if (sel) { try { sel.focus({ preventScroll: true }); } catch (err) { sel.focus(); } }
      }
    });

    var lastPhase = startPhase;
    return {
      update: function () {
        var t = now(), ph = phase(t);
        countEl.innerHTML = countHTML(t, false);
        shell.classList.toggle("is-today", ph === "today");
        shell.classList.toggle("is-after", ph === "after");
        if (ph !== lastPhase && ph === "after") setCollapsed(true, false);
        lastPhase = ph;
      }
    };
  }

  // Selecting stops, card, hover lift
  function setupMap(map) {
    var card = map.querySelector(".road-card");
    var buttons = Array.prototype.slice.call(map.querySelectorAll(".road-stop"));
    var groups = map.querySelectorAll(".road-lm");
    var current = -1;

    function groupFor(i) {
      for (var g = 0; g < groups.length; g++) if (+groups[g].getAttribute("data-i") === i) return groups[g];
      return null;
    }
    function hot(i, on) {
      var g = groupFor(i);
      if (g) g.querySelector(".road-lift").classList.toggle("is-hot", on);
    }
    function close(returnFocus) {
      if (current < 0) return;
      var b = buttons[current];
      b.setAttribute("aria-expanded", "false");
      b.classList.remove("is-open");
      hot(current, false);
      card.hidden = true;
      card.innerHTML = "";
      if (returnFocus) b.focus();
      current = -1;
    }
    function open(i) {
      if (current === i) { close(false); return; }
      close(false);
      current = i;
      var b = buttons[i];
      b.setAttribute("aria-expanded", "true");
      b.classList.add("is-open");
      hot(i, true);
      card.innerHTML = cardHTML(i);
      card.hidden = false;
      card.className = "road-card road-card--" + STOPS[i].key;
      place(i);
      card.querySelector(".road-card-x").addEventListener("click", function () { close(true); });
      var link = card.querySelector(".road-card-link");
      if (link) link.addEventListener("click", samePageLink);
    }
    function place(i) {
      var b = buttons[i];
      var mw = map.clientWidth, mh = map.clientHeight;
      var bl = b.offsetLeft, bt = b.offsetTop, bw = b.offsetWidth, bh = b.offsetHeight;
      var cw = card.offsetWidth, ch = card.offsetHeight;
      var x = bl + bw / 2 - cw / 2;
      x = Math.max(8, Math.min(mw - cw - 8, x));
      var y;
      if (map.dataset.kind === "tall") {
        y = bt + bh + 6;
        if (y + ch > mh - 6) y = bt - ch - 6;
      } else {
        // card above the stop if there is room, otherwise below
        y = bt - ch + bh * 0.18;
        if (y < 8) y = bt + bh + 4;
        if (y + ch > mh - 8) y = Math.max(8, mh - ch - 8);
        // the fair is wide: put the card to its left so the tent stays visible
        if (i === 6) { x = Math.max(8, bl - cw + bw * 0.12); y = Math.max(8, bt + bh * 0.2); }
      }
      card.style.left = x + "px";
      card.style.top = y + "px";
    }

    buttons.forEach(function (b, i) {
      b.addEventListener("click", function () { open(i); });
      b.addEventListener("mouseenter", function () { hot(i, true); });
      b.addEventListener("mouseleave", function () { if (current !== i) hot(i, false); });
      b.addEventListener("focus", function () { hot(i, true); });
      b.addEventListener("blur", function () { if (current !== i) hot(i, false); });
    });
    map.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current >= 0) { e.preventDefault(); close(true); }
    });
    document.addEventListener("click", function (e) {
      if (current >= 0 && !map.contains(e.target)) close(false);
    });
    window.addEventListener("resize", function () { if (current >= 0) place(current); });
  }

  // Links to #ideas / #method / #board on this same page switch the tab and scroll to it
  function samePageLink(e) {
    var a = e.currentTarget;
    var url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (err) { return; }
    if (url.pathname !== location.pathname || !url.hash) return;
    var id = url.hash.slice(1);
    var tab = document.getElementById("tab-" + id);
    if (!tab) return;
    e.preventDefault();
    tab.click();
    var tabs = document.querySelector(".pc-tabs") || tab;
    tabs.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
    try { tab.focus({ preventScroll: true }); } catch (err2) { tab.focus(); }
  }

  // Landmarks rise in when the map scrolls into view
  function armReveal(root) {
    root.querySelectorAll(".road-map").forEach(function (map) {
      if (map.dataset.revealed) return;
      if (reduced() || !("IntersectionObserver" in window)) { map.dataset.revealed = "1"; map.classList.add("is-in"); return; }
      map.dataset.revealed = "1";
      map.classList.add("is-armed");
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { map.classList.add("is-in"); io.disconnect(); }
        });
      }, { threshold: 0.12 });
      io.observe(map);
    });
  }

  /* ---------- TEASER ---------- */
  function buildTeaser(sec) {
    sec.innerHTML =
      '<div class="road-shell road-tshell">' +
      '<div class="road-tart"><svg viewBox="0 0 420 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' + teaserScene("rdz") + '</svg></div>' +
      '<div class="road-ttext">' +
      '<p class="road-kicker">Science Fair 2027</p>' +
      '<h2 id="road-teaser-title">ROAD TO THE SCIENCE FAIR 2027</h2>' +
      '<p class="road-sub">Every great discovery starts with an idea. <span class="road-tdate">The Science Fair is March 9, 2027.</span></p>' +
      '</div>' +
      '<div class="road-tside">' +
      '<div class="road-count road-count--teaser" aria-live="off"></div>' +
      '<a class="btn road-tbtn" href="project-center.html#road-to-fair">See the Road to the Science Fair</a>' +
      '</div>' +
      '</div>';
    addStones(sec.querySelector("svg"), 14);
    var countEl = sec.querySelector(".road-count");
    return {
      update: function () {
        var t = now(), ph = phase(t);
        sec.hidden = ph === "after";
        countEl.innerHTML = countHTML(t, true);
      }
    };
  }

  /* ---------- Clock ticking (once a minute, paused when hidden) ---------- */
  var views = [];
  var timer = null;
  function updateAll() { views.forEach(function (v) { v.update(); }); }
  function schedule() {
    clearTimeout(timer);
    if (document.hidden) return;
    var t = now();
    var wait = 60000 - (t % 60000) + 50;
    timer = setTimeout(function () { updateAll(); schedule(); }, wait);
  }
  document.addEventListener("visibilitychange", function () {
    var svgs = document.querySelectorAll(".road svg");
    if (document.hidden) {
      clearTimeout(timer);
      svgs.forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); });
    } else {
      updateAll();
      schedule();
      if (!reduced()) svgs.forEach(function (s) { if (s.unpauseAnimations) s.unpauseAnimations(); });
    }
  });
  if (reduceMQ) {
    var onMQ = function () {
      document.querySelectorAll(".road svg").forEach(function (s) {
        if (reduced()) { if (s.pauseAnimations) s.pauseAnimations(); }
        else if (s.unpauseAnimations) s.unpauseAnimations();
      });
    };
    if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onMQ);
    else if (reduceMQ.addListener) reduceMQ.addListener(onMQ);
  }

  function init() {
    document.querySelectorAll('[data-road="full"]').forEach(function (sec) {
      var v = buildFull(sec);
      views.push(v);
      armReveal(sec);
    });
    document.querySelectorAll('[data-road="teaser"]').forEach(function (sec) { views.push(buildTeaser(sec)); });
    // links inside the page that point at a Project Center tab
    updateAll();
    schedule();
  }

  window.__road = {
    setNow: function (d) {
      if (d === null || d === undefined || d === "") { offset = 0; }
      else {
        var ms = null;
        if (d instanceof Date) ms = d.getTime();
        else if (typeof d === "number") ms = d;
        else if (typeof d === "string") { ms = parseChicago(d); if (ms === null && !/^\s*\d{4}-\d{1,2}-\d{1,2}/.test(d)) { var p = Date.parse(d); ms = isFinite(p) ? p : null; } }
        if (ms === null || !isFinite(ms)) return false;
        offset = ms - Date.now();
      }
      updateAll();
      schedule();
      return true;
    },
    now: function () { return new Date(now()); },
    chicagoDate: function () { return chicagoDate(now()); },
    phase: function () { return phase(now()); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
