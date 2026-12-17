/* =========================================================
   STEM Project Center — project drawings
   One small animated drawing per project, keyed by the project's id
   in js/stem-projects-data.js. Same drawing system as the Science
   Project Center (js/project-center-art.js): each drawing is 320 × 180
   with the table top at y = 140, and moving parts use the a-… classes
   in style.css (they move on hover and inside the project window).
   Hard projects also have a labeled wiring diagram (STEM_WIRING).
   ========================================================= */

const STEM_ART = (function () {
  /* ---------- Reusable parts ---------- */
  const WALL = '<rect width="320" height="180" fill="#eef5ef"/>';
  const TABLE = '<rect y="140" width="320" height="40" fill="#c98a4b"/><rect y="140" width="320" height="6" fill="#26292b"/>';
  const FLOOR = '<rect y="140" width="320" height="40" fill="#d8c9b0"/><rect y="140" width="320" height="2" fill="#b9a88c"/>';
  const OUTSIDE = '<rect width="320" height="180" fill="#dff1fb"/>';

  function t(x, y, s, size, color) {
    return '<text x="' + x + '" y="' + y + '" class="pa-t" text-anchor="middle"' +
      (size ? ' font-size="' + size + '"' : "") + (color ? ' fill="' + color + '"' : "") + ">" + s + "</text>";
  }
  function anim(cls, inner, style) {
    return '<g class="' + cls + '"' + (style ? ' style="' + style + '"' : "") + ">" + inner + "</g>";
  }
  // Clear cup: x = center, y = bottom
  function cup(x, y, w, h, level, liquid) {
    const b = w * 0.4;
    let s = "";
    if (level) {
      const top = y - h * level;
      const wt = b + (w / 2 - b) * level;
      s += '<path d="M' + (x - wt) + " " + top + "L" + (x + wt) + " " + top + "L" + (x + b) + " " + y + "L" + (x - b) + " " + y + 'Z" fill="' + (liquid || "#8fcbec") + '"/>';
    }
    return s + '<path d="M' + (x - w / 2) + " " + (y - h) + "L" + (x + w / 2) + " " + (y - h) + "L" + (x + b) + " " + y + "L" + (x - b) + " " + y + 'Z" fill="#fff" fill-opacity=".35" stroke="#8fb6cf" stroke-width="2"/>';
  }
  function thermo(x, y, h, level) {
    return '<rect x="' + (x - 3) + '" y="' + (y - h) + '" width="6" height="' + h + '" rx="3" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
      '<rect x="' + (x - 1.5) + '" y="' + (y - h * (level || 0.5)) + '" width="3" height="' + h * (level || 0.5) + '" fill="#d6372e"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#d6372e"/>';
  }
  function pot(x, y, soil) {
    return '<path d="M' + (x - 16) + " " + (y - 22) + "h32l-5 22h-22z" + '" fill="#c8693b"/>' +
      '<rect x="' + (x - 18) + '" y="' + (y - 26) + '" width="36" height="6" rx="2" fill="#a8552c"/>' +
      '<rect x="' + (x - 15) + '" y="' + (y - 27) + '" width="30" height="3" fill="' + (soil || "#5b3a23") + '"/>';
  }
  function plant(x, y, h, delay, leaf) {
    const top = y - h;
    return anim("a-grow",
      '<path d="M' + x + " " + y + "V" + top + '" stroke="#2f7a35" stroke-width="2.5"/>' +
      '<ellipse cx="' + (x - 7) + '" cy="' + (top + 3) + '" rx="7" ry="3.5" fill="' + (leaf || "#43a267") + '" transform="rotate(-25 ' + (x - 7) + " " + (top + 3) + ')"/>' +
      '<ellipse cx="' + (x + 7) + '" cy="' + (top + 3) + '" rx="7" ry="3.5" fill="' + (leaf || "#43a267") + '" transform="rotate(25 ' + (x + 7) + " " + (top + 3) + ')"/>',
      delay ? "animation-delay:" + delay + "s" : "");
  }
  function drop(x, y, delay, dy, color) {
    return anim("a-drip", '<path d="M' + x + " " + (y - 4) + "q3 4 3 6a3 3 0 0 1-6 0q0-2 3-6z" + '" fill="' + (color || "#4a9fd8") + '"/>',
      "animation-delay:" + (delay || 0) + "s;--dy:" + (dy || 30) + "px");
  }
  function timer(x, y) {
    return '<circle cx="' + x + '" cy="' + y + '" r="13" fill="#fff" stroke="#2b2f33" stroke-width="3"/>' +
      '<rect x="' + (x - 3) + '" y="' + (y - 19) + '" width="6" height="5" fill="#2b2f33"/>' +
      anim("a-tick", '<path d="M' + x + " " + y + "V" + (y - 9) + '" stroke="#d6372e" stroke-width="2" stroke-linecap="round"/>');
  }
  function scale(x, y, txt) {
    return '<rect x="' + (x - 28) + '" y="' + (y - 14) + '" width="56" height="14" rx="3" fill="#e9edf0" stroke="#9aa3ad" stroke-width="1.5"/>' +
      '<rect x="' + (x - 12) + '" y="' + (y - 11) + '" width="24" height="8" rx="1" fill="#26292b"/>' + t(x, y - 4.5, txt || "g", 6.5, "#7cf08c");
  }
  function meter(x, y, txt) {
    return '<rect x="' + (x - 18) + '" y="' + (y - 40) + '" width="36" height="40" rx="5" fill="#f5c431" stroke="#2b2f33" stroke-width="2"/>' +
      '<rect x="' + (x - 13) + '" y="' + (y - 35) + '" width="26" height="11" fill="#cfe6d6" stroke="#2b2f33"/>' +
      anim("a-pulse", t(x, y - 26.5, txt, 7.5, "#163d24")) +
      '<circle cx="' + x + '" cy="' + (y - 11) + '" r="7" fill="#2b2f33"/><path d="M' + x + " " + (y - 11) + "l4-4" + '" stroke="#fff" stroke-width="1.5"/>';
  }
  function battery(x, y) {
    return '<rect x="' + (x - 9) + '" y="' + (y - 34) + '" width="18" height="34" rx="3" fill="#2b2f33"/>' +
      '<rect x="' + (x - 9) + '" y="' + (y - 34) + '" width="18" height="10" rx="3" fill="#c98a1b"/>' +
      '<rect x="' + (x - 3) + '" y="' + (y - 38) + '" width="6" height="4" fill="#9aa3ad"/>' + t(x, y - 12, "1.5V", 6, "#fff");
  }
  function ruler(x, y, len, vertical) {
    let ticks = "";
    for (let i = 0; i <= len; i += 10) {
      ticks += vertical
        ? '<path d="M' + x + " " + (y - i) + "h" + (i % 50 ? 4 : 7) + '" stroke="#5c4a12"/>'
        : '<path d="M' + (x + i) + " " + y + "v" + (i % 50 ? -4 : -7) + '" stroke="#5c4a12"/>';
    }
    return (vertical
      ? '<rect x="' + x + '" y="' + (y - len) + '" width="10" height="' + len + '" fill="#f5d76e"/>'
      : '<rect x="' + x + '" y="' + (y - 10) + '" width="' + len + '" height="10" fill="#f5d76e"/>') + ticks;
  }
  function sun(x, y) {
    return anim("a-pulse", '<g stroke="#f5c431" stroke-width="4" stroke-linecap="round"><path d="M' + x + " " + (y - 30) + "v-8M" + x + " " + (y + 30) + "v8M" + (x - 30) + " " + y + "h-8M" + (x + 30) + " " + y + "h8M" + (x - 21) + " " + (y - 21) + "l-6-6M" + (x + 21) + " " + (y - 21) + "l6-6M" + (x - 21) + " " + (y + 21) + "l-6 6M" + (x + 21) + " " + (y + 21) + 'l6 6"/></g>') +
      '<circle cx="' + x + '" cy="' + y + '" r="22" fill="#f5c431"/>';
  }
  function heat(x, y, delay) {
    return anim("a-rise", '<path d="M' + x + " " + y + "c-4-5 4-8 0-13s4-8 0-13" + '" fill="none" stroke="#e8462e" stroke-width="2" stroke-linecap="round" opacity=".7"/>',
      "animation-delay:" + (delay || 0) + "s");
  }
  function vapor(x, y, delay) {
    return anim("a-rise", '<path d="M' + x + " " + y + "c-3-4 3-6 0-10s3-6 0-10" + '" fill="none" stroke="#7fb8dc" stroke-width="2" stroke-linecap="round"/>',
      "animation-delay:" + (delay || 0) + "s");
  }
  function bag(x, y, label, roots, delay) {
    let seeds = "";
    for (let i = 0; i < 5; i++) {
      const sx = x - 16 + i * 8;
      seeds += '<ellipse cx="' + sx + '" cy="' + (y - 18) + '" rx="2.5" ry="1.8" fill="#7a4b2a"/>';
      if (i < roots) seeds += anim("a-grow", '<path d="M' + sx + " " + (y - 16) + "v8" + '" stroke="#f3efe6" stroke-width="1.6" stroke-linecap="round"/>', "animation-delay:" + ((delay || 0) + i * 0.3) + "s");
    }
    return '<rect x="' + (x - 24) + '" y="' + (y - 34) + '" width="48" height="32" rx="2" fill="#fff" fill-opacity=".55" stroke="#9cc7e0" stroke-width="1.5"/>' +
      '<rect x="' + (x - 24) + '" y="' + (y - 34) + '" width="48" height="4" fill="#2f6fc4" opacity=".6"/>' +
      '<rect x="' + (x - 20) + '" y="' + (y - 27) + '" width="40" height="22" fill="#f6f1e2"/>' + seeds + t(x, y + 9, label, 7.5);
  }
  function books(x, y, n) {
    const colors = ["#2f6fc4", "#c6362c", "#2e7d4a", "#f5c431", "#7a4b9a"];
    let s = "";
    for (let i = 0; i < n; i++) s += '<rect x="' + (x - 18 + (i % 2) * 2) + '" y="' + (y - (i + 1) * 9) + '" width="36" height="9" rx="1" fill="' + colors[i % 5] + '"/>';
    return s;
  }
  function bottleFunnel(x, y, layers) {
    let s = '<path d="M' + (x - 18) + " " + (y - 40) + "h36v40h-36z" + '" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/>';
    let top = y - 98;
    s += '<path d="M' + (x - 20) + " " + top + "h40v40l-14 14h-12l-14-14z" + '" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/>';
    layers.forEach(function (l) {
      s += '<rect x="' + (x - 19) + '" y="' + top + '" width="38" height="' + l[1] + '" fill="' + l[0] + '"/>';
      top += l[1];
    });
    return s;
  }
  function chair(x, y) {
    return '<path d="M' + (x - 12) + " " + y + "v-30h24v30M" + (x - 12) + " " + (y - 30) + "v-26" + '" stroke="#8a5a2b" stroke-width="4" fill="none"/>';
  }
  function fan(x, y) {
    return '<rect x="' + (x - 4) + '" y="' + (y - 36) + '" width="8" height="36" fill="#9aa3ad"/><rect x="' + (x - 18) + '" y="' + (y - 4) + '" width="36" height="5" rx="2" fill="#5c6a60"/>' +
      '<circle cx="' + x + '" cy="' + (y - 56) + '" r="26" fill="#fff" stroke="#5c6a60" stroke-width="3"/>' +
      anim("a-spin", '<g fill="#8fb6cf"><ellipse cx="' + x + '" cy="' + (y - 70) + '" rx="6" ry="13"/><ellipse cx="' + x + '" cy="' + (y - 42) + '" rx="6" ry="13"/><ellipse cx="' + (x - 14) + '" cy="' + (y - 56) + '" rx="13" ry="6"/><ellipse cx="' + (x + 14) + '" cy="' + (y - 56) + '" rx="13" ry="6"/></g><circle cx="' + x + '" cy="' + (y - 56) + '" r="4" fill="#5c6a60"/>');
  }
  function bulb(x, y, glow) {
    return (glow ? anim("a-pulse", '<circle cx="' + x + '" cy="' + (y - 14) + '" r="' + (8 + glow * 6) + '" fill="#ffe27a" opacity=".6"/>') : "") +
      '<circle cx="' + x + '" cy="' + (y - 14) + '" r="8" fill="' + (glow ? "#ffe27a" : "#f4f4f4") + '" stroke="#9aa3ad" stroke-width="1.5"/>' +
      '<rect x="' + (x - 5) + '" y="' + (y - 6) + '" width="10" height="6" fill="#9aa3ad"/>';
  }
  function iceCube(x, y, s) {
    return '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" rx="2" fill="#e6f6ff" stroke="#9cc7e0"/>';
  }
  function frame(x, y, braces) {
    let s = '<g stroke="#c99a2e" stroke-width="2.5" stroke-linecap="round" fill="none"><path d="M' + (x - 14) + " " + y + "V" + (y - 66) + "M" + (x + 14) + " " + y + "V" + (y - 66) + "M" + (x - 14) + " " + (y - 22) + "h28M" + (x - 14) + " " + (y - 44) + "h28M" + (x - 14) + " " + (y - 66) + 'h28"/>';
    if (braces) s += '<path d="M' + (x - 14) + " " + y + "l28-22M" + (x + 14) + " " + y + "l-28-22M" + (x - 14) + " " + (y - 22) + "l28-22M" + (x + 14) + " " + (y - 22) + "l-28-22M" + (x - 14) + " " + (y - 44) + "l28-22M" + (x + 14) + " " + (y - 44) + 'l-28-22" stroke="#2e7d4a" stroke-width="' + (braces > 1 ? 2 : 1.2) + '"/>';
    return s + '</g><rect x="' + (x - 8) + '" y="' + (y - 72) + '" width="16" height="7" rx="2" fill="#7a4b2a"/>';
  }


  /* ---------- One drawing per project ---------- */
  return {
    "index-card-tower": {
      alt: "A tower of folded triangular index-card tubes stands on a table, with flat cards as platforms between levels that get narrower toward the top. A meter stick stands beside it to measure the height, a timer counts 30 seconds, and short pieces of tape wait on the table edge.",
      draw: function () {
        function tube(x, bottom, h) {
          return '<rect x="' + x + '" y="' + (bottom - h) + '" width="10" height="' + h + '" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/><path d="M' + (x + 5) + " " + (bottom - h) + "V" + bottom + '" stroke="#c9d3cc"/>';
        }
        function card(x1, x2, y) {
          return '<rect x="' + x1 + '" y="' + y + '" width="' + (x2 - x1) + '" height="4" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/>';
        }
        let tape = "";
        for (let i = 0; i < 5; i++) tape += '<rect x="' + (24 + i * 9) + '" y="137" width="6" height="11" fill="#f3e3b0" stroke="#c9b37a" stroke-width=".8"/>';
        return WALL + TABLE +
          tube(110, 140, 30) + tube(132, 140, 30) + tube(154, 140, 30) + tube(176, 140, 30) + card(106, 190, 106) +
          tube(118, 106, 28) + tube(143, 106, 28) + tube(168, 106, 28) + card(114, 182, 74) +
          tube(128, 74, 26) + tube(158, 74, 26) + card(124, 172, 44) +
          tube(135, 44, 22) + tube(151, 44, 22) + card(132, 164, 18) +
          ruler(206, 140, 120, true) +
          anim("a-pulse", '<path d="M166 18h38" stroke="#d6372e" stroke-width="1.5" stroke-dasharray="3 2"/>') + t(238, 22, "height", 7) +
          '<path d="M98 98h11" stroke="#5c6a60"/>' + t(56, 101, "folded card tubes", 7) + t(66, 30, "20 index cards", 8) +
          timer(272, 92) + t(272, 120, "stand 30 s", 7) + tape +
          '<path d="M106 152h84M106 149v6M190 149v6" stroke="#fff" stroke-width="1.2"/>' + t(148, 164, "base width", 8, "#fff") + t(46, 164, "tape pieces", 7, "#fff");
      }
    },
    "paper-chair-for-a-toy": {
      alt: "A small chair made of paper stands on a table: rolled-paper legs, low paper braces, a thick folded seat, and a folded backrest. A small toy sits on the seat, which sags a tiny bit. An upright ruler beside the chair marks the seat height, and a timer and kitchen scale sit nearby.",
      draw: function () {
        function leg(x, top, bottom) {
          return '<rect x="' + x + '" y="' + top + '" width="7" height="' + (bottom - top) + '" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/><path d="M' + x + " " + (top + 8) + "l7 -3M" + x + " " + (top + 18) + "l7 -3M" + x + " " + (top + 28) + 'l7 -3" stroke="#c9d3cc"/>';
        }
        return WALL + TABLE +
          leg(130, 98, 136) + leg(183, 98, 136) + leg(122, 104, 140) + leg(175, 104, 140) +
          '<rect x="129" y="126" width="46" height="3" fill="#fff" stroke="#9aa3ad" stroke-width=".8"/>' +
          ruler(84, 140, 70, true) + '<path d="M94 98h24" stroke="#d6372e" stroke-width="1.5" stroke-dasharray="3 2"/>' + t(58, 100, "seat height", 7) +
          anim("a-sink",
            '<rect x="184" y="52" width="10" height="46" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/>' +
            '<path d="M118 98h68l8-6h-68z" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/><rect x="118" y="98" width="68" height="8" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/>' +
            '<rect x="142" y="74" width="20" height="20" rx="3" fill="#2f6fc4"/><rect x="144" y="59" width="16" height="14" rx="3" fill="#5aa6dd"/><circle cx="149" cy="65" r="1.6" fill="#26292b"/><circle cx="155" cy="65" r="1.6" fill="#26292b"/>' +
            '<rect x="148" y="90" width="22" height="5" rx="2" fill="#1f4c8a"/><path d="M152 53v6" stroke="#5c6a60" stroke-width="1.5"/><circle cx="152" cy="52" r="2" fill="#d6372e"/>',
            "--dy:2px;animation-duration:2s!important") +
          t(152, 44, "same toy every time", 7) +
          timer(262, 70) + t(262, 96, "hold 30 s", 7) + scale(262, 140, "100 g") +
          t(152, 162, "rolled-paper legs + braces", 8, "#fff");
      }
    },
    "marble-delivery-ramp": {
      alt: "A marble rolls down a track made of paper-towel tubes cut in half. The first channel starts on a stack of books, drops onto a lower channel at a joint with a curved cardboard turn wall, and the lower channel ends over a paper target cup. Boxes support the track, and a stopwatch is ready.",
      draw: function () {
        function channel(x1, y1, x2, y2) {
          return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#b8925e" stroke-width="9"/><path d="M' + x1 + " " + (y1 - 1) + "L" + x2 + " " + (y2 - 1) + '" stroke="#d9b98a" stroke-width="6"/>';
        }
        return WALL + TABLE + books(40, 140, 6) + books(172, 140, 3) +
          '<rect x="92" y="98" width="18" height="42" fill="#c8a06a" stroke="#8a5a2b"/><rect x="222" y="118" width="16" height="22" fill="#c8a06a" stroke="#8a5a2b"/>' +
          channel(164, 110, 274, 116) + channel(24, 82, 176, 104) +
          '<path d="M180 92q8 9 0 20" stroke="#8a5a2b" stroke-width="3" fill="none"/>' +
          '<rect x="29" y="76" width="3" height="9" fill="#d6372e"/>' +
          anim("a-fly", '<circle cx="36" cy="75" r="5" fill="#2f6fc4" stroke="#1f4c8a"/><circle cx="34.5" cy="73.5" r="1.5" fill="#fff" opacity=".8"/>', "--dx:128px;--dy:19px") +
          cup(286, 140, 32, 18, 0) +
          t(42, 62, "release mark", 7) + t(204, 90, "turn wall", 7) + t(288, 104, "target cup", 7) + timer(130, 40) +
          '<path d="M34 152H286M34 149v6M286 149v6" stroke="#fff" stroke-width="1.2"/>' + t(160, 166, "at least 60 cm from start", 8, "#fff");
      }
    },
    "foil-cargo-boat": {
      alt: "A boat folded from a square of aluminum foil floats in a basin of water with pennies spread across its floor. Another penny drops in from above, and the boat rides a little lower. A bracket shows the freeboard, the height of the side above the waterline. A 20 by 20 centimeter foil square with dashed fold lines sits beside the basin.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M24 70h200l-8 70H32z" fill="#eef6fb" stroke="#8fb6cf" stroke-width="2"/><path d="M27 92h194l-5 46H35z" fill="#8fcbec" opacity=".85"/><path d="M27 92h194" stroke="#5aa6dd" stroke-width="1.5"/>' +
          anim("a-sink",
            '<path d="M84 76h80l-6 22h-68z" fill="#c9d1d8" stroke="#7d8a94" stroke-width="1.5"/><path d="M88 78h72" stroke="#eef2f4"/><path d="M86 76l4 6M162 76l-4 6" stroke="#7d8a94"/>' +
            '<g fill="#c87533" stroke="#8a4f1f" stroke-width=".6"><ellipse cx="112" cy="94" rx="5" ry="1.8"/><ellipse cx="124" cy="94" rx="5" ry="1.8"/><ellipse cx="136" cy="94" rx="5" ry="1.8"/><ellipse cx="118" cy="91.5" rx="5" ry="1.8"/><ellipse cx="130" cy="91.5" rx="5" ry="1.8"/></g>',
            "--dy:4px") +
          anim("a-fall", '<ellipse cx="124" cy="40" rx="5" ry="1.8" fill="#c87533" stroke="#8a4f1f" stroke-width=".6"/>', "--dy:46px") +
          t(124, 30, "1 penny every 2 s", 7) +
          '<path d="M172 76v16M168 76h8M168 92h8" stroke="#26292b" stroke-width="1.2"/>' + t(198, 86, "freeboard", 7) +
          '<rect x="240" y="64" width="56" height="56" fill="#c9d1d8" stroke="#9aa3ad"/><rect x="248" y="72" width="40" height="40" fill="none" stroke="#5c6a60" stroke-dasharray="3 2"/>' +
          t(268, 58, "20 cm × 20 cm", 7) + t(268, 132, "fold up 3 cm sides", 7) + t(124, 160, "basin of water", 8, "#fff");
      }
    },
    "paper-chain-efficiency": {
      alt: "A paper chain made from one sheet of paper hangs from a hook on the wall and sways gently. An upright meter stick beside it measures from the top of the first link to the bottom of the last. Nearby are a sheet marked into 2 centimeter strips, small pieces of tape, and a timer.",
      draw: function () {
        let links = "";
        for (let i = 0; i < 8; i++) {
          const y = 34 + i * 11;
          links += i % 2 === 0
            ? '<ellipse cx="106" cy="' + y + '" rx="6" ry="8" fill="none" stroke="#9aa3ad" stroke-width="4"/><ellipse cx="106" cy="' + y + '" rx="6" ry="8" fill="none" stroke="#fff" stroke-width="2"/>'
            : '<rect x="104.5" y="' + (y - 8) + '" width="3" height="16" rx="1.5" fill="#fff" stroke="#9aa3ad"/>';
        }
        let strips = "", tape = "";
        for (let y = 56; y <= 104; y += 6) strips += '<path d="M190 ' + y + 'h80" stroke="#9aa3ad" stroke-width=".8"/>';
        for (let i = 0; i < 7; i++) tape += '<rect x="' + (204 + i * 8) + '" y="116" width="5" height="5" fill="#e8f4fb" stroke="#9cc7e0"/>';
        return WALL + FLOOR +
          '<rect x="96" y="6" width="12" height="8" rx="2" fill="#5c6a60"/><path d="M102 14v8q0 4 4 4" stroke="#5c6a60" stroke-width="3" fill="none"/>' +
          anim("a-stir", links, "animation-duration:3s!important") +
          ruler(124, 120, 90, true) + '<path d="M112 26h12M112 119h12" stroke="#d6372e" stroke-width="1.2" stroke-dasharray="2 2"/>' +
          t(52, 76, "measure top to bottom", 7) +
          '<rect x="190" y="50" width="80" height="60" fill="#fff" stroke="#c9d3cc"/>' + strips + t(230, 44, "one sheet: 2 cm strips", 7) +
          tape + t(230, 132, "30 cm tape in 1 cm pieces", 7) +
          timer(294, 72) + t(294, 98, "30 s", 7) + t(106, 160, "hang from a hook", 8);
      }
    },
    "recycled-desk-organizer": {
      alt: "A desk organizer made from tubes and boxes on a cardboard base holds pencils, a glue stick, an eraser, a ruler, and scissors. It sits on a test board that is raised on books at one end, with its tallest side facing downhill against a ruler stopper. The organizer leans a little as the board is raised.",
      draw: function () {
        return WALL + TABLE + books(50, 140, 4) + ruler(14, 140, 50, true) + t(20, 82, "rise", 7) + t(58, 92, "raise slowly", 7) +
          '<path d="M36 99L300 135v5L36 104z" fill="#d9b98a" stroke="#8a5a2b"/>' +
          '<g transform="rotate(7.77 286 133)"><rect x="286" y="119" width="6" height="14" fill="#f5d76e" stroke="#c99a2e"/>' +
          anim("a-bend",
            '<rect x="212" y="128" width="74" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<path d="M220 90V72M224 90V67M228 90V74" stroke="#f5c431" stroke-width="3"/><path d="M220 72v-3M224 67v-3M228 74v-3" stroke="#26292b" stroke-width="3"/>' +
            '<rect x="216" y="90" width="16" height="38" fill="#d9b98a" stroke="#8a5a2b"/>' +
            '<rect x="238" y="94" width="8" height="10" fill="#fff" stroke="#9aa3ad"/><rect x="238" y="90" width="8" height="5" fill="#7a4b9a"/><rect x="236" y="104" width="12" height="24" fill="#d9b98a" stroke="#8a5a2b"/>' +
            '<rect x="253" y="111" width="10" height="5" rx="1" fill="#f29bb0"/><rect x="250" y="116" width="16" height="12" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="271" y="48" width="5" height="22" fill="#f5d76e" stroke="#c99a2e" stroke-width=".6"/><circle cx="280" cy="62" r="3" fill="none" stroke="#2f6fc4" stroke-width="1.5"/><circle cx="282" cy="56" r="3" fill="none" stroke="#2f6fc4" stroke-width="1.5"/>' +
            '<rect x="268" y="66" width="16" height="62" fill="#c8a06a" stroke="#8a5a2b"/>',
            "transform-origin:100% 100%") + "</g>" +
          t(262, 38, "tallest side downhill", 7) + t(292, 162, "stopper", 7, "#fff") + t(150, 162, "tilt test board", 8, "#fff");
      }
    },
    "cup-to-cup-water-transport": {
      alt: "A measuring cup pours water into the top of a U-shaped foil channel on a tray. The channel is made of two sections that overlap like roof shingles and slope gently downhill on books and a box. Water flows along it and drips into a collection cup at the low end.",
      draw: function () {
        function channel(x1, y1, x2, y2) {
          return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#9aa3ad" stroke-width="8"/><path d="M' + x1 + " " + (y1 - .5) + "L" + x2 + " " + (y2 - .5) + '" stroke="#e3e8ec" stroke-width="5"/><path d="M' + x1 + " " + (y1 + 1) + "L" + x2 + " " + (y2 + 1) + '" stroke="#8fcbec" stroke-width="2"/>';
        }
        return WALL + TABLE +
          '<rect x="10" y="132" width="300" height="8" rx="2" fill="#9aa3ad"/><path d="M10 132h300" stroke="#5c6a60"/>' +
          books(52, 132, 6) + '<rect x="40" y="73" width="24" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
          '<rect x="168" y="97" width="24" height="35" fill="#c8a06a" stroke="#8a5a2b"/>' +
          channel(136, 86, 250, 104) + channel(24, 64, 144, 88) +
          '<g transform="rotate(70 24 30)"><path d="M12 14h22v30H12z" fill="#fff" fill-opacity=".5" stroke="#8fb6cf" stroke-width="2"/><rect x="13" y="20" width="20" height="23" fill="#8fcbec"/></g>' +
          '<path d="M43 34v30" stroke="#4a9fd8" stroke-width="2.5"/>' +
          anim("a-fly", '<ellipse cx="50" cy="68" rx="4" ry="1.8" fill="#4a9fd8"/>', "--dx:88px;--dy:17px;animation-timing-function:linear!important") +
          anim("a-fly", '<ellipse cx="146" cy="86" rx="4" ry="1.8" fill="#4a9fd8"/>', "--dx:98px;--dy:15px;animation-delay:1.6s;animation-timing-function:linear!important") +
          cup(268, 132, 44, 24, 0.3) + drop(252, 110, 0, 12) +
          t(64, 22, "250 mL", 8) + t(96, 64, "foil channel", 7) + t(140, 110, "shingle joint", 7) + t(280, 96, "collect", 7) +
          t(160, 160, "tray catches spills", 8, "#fff");
      }
    },
    "windproof-model-shelter": {
      alt: "A fan blows air across a table toward a small paper shelter with a cardboard floor, three walls, an overhanging roof, and a door. A folded paper figure stands inside. Tape marks on the table show 30, 60, and 90 centimeters from the fan, and the shelter sits at the 90 centimeter mark.",
      draw: function () {
        function streak(x, y, delay) {
          return anim("a-blow", '<path d="M' + x + " " + y + 'h18" stroke="#8fb6cf" stroke-width="2" stroke-linecap="round"/>', "animation-delay:" + delay + "s");
        }
        return WALL + TABLE + fan(40, 140) +
          streak(74, 70, 0) + streak(80, 86, 0.6) + streak(74, 102, 1.2) + streak(140, 78, 0.3) + streak(146, 96, 0.9) +
          '<rect x="108" y="138" width="4" height="8" fill="#f5c431"/><rect x="178" y="138" width="4" height="8" fill="#f5c431"/><rect x="248" y="138" width="4" height="8" fill="#f5c431"/>' +
          '<rect x="224" y="134" width="52" height="5" fill="#c8a06a" stroke="#8a5a2b"/><rect x="227" y="138" width="6" height="2" fill="#5aa6dd"/><rect x="267" y="138" width="6" height="2" fill="#5aa6dd"/>' +
          '<rect x="228" y="100" width="44" height="34" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><rect x="243" y="112" width="15" height="22" fill="#d8e3ea"/>' +
          '<rect x="249" y="119" width="4" height="15" fill="#f5c431"/><circle cx="251" cy="117" r="2.5" fill="#f5c431"/>' +
          '<path d="M220 101L250 82L280 101Z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
          t(250, 74, "paper shelter", 7) + t(160, 40, "fan on for 15 s", 8) +
          t(110, 160, "30 cm", 8, "#fff") + t(180, 160, "60 cm", 8, "#fff") + t(250, 160, "90 cm", 8, "#fff");
      }
    },
    "protective-package-drop": {
      alt: "A small sealed box drops from the 1 meter mark on an upright meter stick toward a crumb tray on the floor. A cutaway view of the package shows a cracker on a stiff cardboard tray, with loosely crumpled paper above and below it.",
      draw: function () {
        return WALL + FLOOR + ruler(30, 140, 100, true) +
          '<path d="M24 40h22" stroke="#d6372e" stroke-width="3"/>' + t(36, 32, "1 m", 8) +
          '<path d="M46 132h60l-4 8H50z" fill="#9aa3ad"/>' +
          anim("a-fall", '<rect x="54" y="18" width="42" height="22" fill="#c8a06a" stroke="#8a5a2b" stroke-width="1.5"/><rect x="72" y="18" width="6" height="22" fill="#f3e3b0"/>', "--dy:92px") +
          '<rect x="196" y="64" width="104" height="72" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="202" y="70" width="92" height="60" fill="#f3e6cf"/><rect x="240" y="60" width="12" height="6" fill="#f3e3b0" stroke="#c9b37a" stroke-width=".6"/>' +
          '<g fill="#fff" stroke="#c9d3cc"><circle cx="210" cy="122" r="7"/><circle cx="224" cy="124" r="7"/><circle cx="238" cy="121" r="8"/><circle cx="252" cy="124" r="7"/><circle cx="266" cy="122" r="8"/><circle cx="283" cy="123" r="8"/>' +
          '<circle cx="210" cy="86" r="8"/><circle cx="226" cy="82" r="8"/><circle cx="242" cy="88" r="8"/><circle cx="258" cy="82" r="8"/><circle cx="274" cy="86" r="8"/><circle cx="286" cy="83" r="7"/></g>' +
          '<rect x="214" y="108" width="68" height="5" fill="#b8925e"/><rect x="222" y="102" width="52" height="6" fill="#e8c372" stroke="#c99a2e"/>' +
          '<g fill="#c99a2e"><circle cx="232" cy="105" r=".8"/><circle cx="248" cy="105" r=".8"/><circle cx="264" cy="105" r=".8"/></g>' +
          '<path d="M189 87h16M184 105h37" stroke="#5c6a60"/>' +
          t(160, 89, "crumpled paper", 7) + t(160, 107, "cracker + tray", 7) + t(248, 52, "inside the package", 7) + t(76, 160, "crumb tray", 8);
      }
    },
    "shadow-clock": {
      alt: "Outdoors, a stick stands upright near one long edge of a cardboard board on the grass, held by a lump of clay. Lines fan out from the stick to dots labeled 9, 10, 11, 1, and 2. The stick's shadow points to a dot that blinks as it is marked. Rocks hold down the corners, a dashed chalk outline marks the board's spot, and a warning says never look at the Sun.",
      draw: function () {
        const hours = ["9", "10", "11", "12", "1", "2"];
        let marks = "";
        for (let i = 0; i < 6; i++) {
          const a = (160 - i * 28) * Math.PI / 180;
          const x = 160 + 90 * Math.cos(a), y = 168 - 20 * Math.sin(a);
          marks += '<path d="M160 168L' + x.toFixed(1) + " " + y.toFixed(1) + '" stroke="#8a5a2b" stroke-width=".8"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.8" fill="#26292b"/>' + t(x.toFixed(1), (y - 4).toFixed(1), hours[i], 6.5);
        }
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(262, 46) +
          t(110, 24, "Never look at the Sun!", 8, "#d6372e") +
          '<path d="M34 179L76 141H306L264 179z" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>' +
          '<path d="M40 176L80 144H300L260 176z" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/>' + marks +
          '<path d="M160 166L100 152L101 155L160 170z" fill="#26292b" opacity=".5"/>' +
          anim("a-pulse", '<circle cx="99.8" cy="153.1" r="4" fill="none" stroke="#d6372e" stroke-width="2"/>') +
          '<ellipse cx="160" cy="168" rx="7" ry="3" fill="#7ac27a"/><path d="M160 168V130" stroke="#f5c431" stroke-width="4"/>' +
          '<path d="M232 170h18M245 166l5 4-5 4" stroke="#d6372e" stroke-width="2" fill="none"/>' +
          '<g fill="#9aa3ad" stroke="#6f7a82"><ellipse cx="48" cy="172" rx="7" ry="4"/><ellipse cx="86" cy="146" rx="7" ry="4"/><ellipse cx="292" cy="146" rx="7" ry="4"/><ellipse cx="254" cy="172" rx="7" ry="4"/></g>' +
          t(160, 124, "stick", 7) + t(84, 132, "mark the shadow tip", 7) + t(288, 134, "chalk outline", 6.5);
      }
    },
    "string-telephone-design-lab": {
      alt: "Two paper cups are joined by a long, tight string, with a paper clip tied inside the speaker's cup so the string cannot pull through. Red sound pulses travel along the string. The speaker holds a word list, the listener has a score sheet out of 10, and tape marks on the floor are 5 meters apart.",
      draw: function () {
        return WALL + FLOOR +
          '<path d="M30 66L54 72V88L30 94Z" fill="#fff" stroke="#9aa3ad" stroke-width="2"/><path d="M290 66L266 72V88L290 94Z" fill="#fff" stroke="#9aa3ad" stroke-width="2"/>' +
          '<path d="M49 76v8a2 2 0 0 0 4 0v-9a1.5 1.5 0 0 0-3 0v7" fill="none" stroke="#5c6a60" stroke-width="1.2"/>' +
          '<path d="M54 80H266" stroke="#8a5a2b" stroke-width="1.5"/>' +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px") +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px;animation-delay:1s") +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px;animation-delay:2s") +
          t(48, 58, "paper clip inside", 7) + t(160, 70, "tight, straight string", 8) + t(160, 30, "try cotton • fishing line • yarn • floss", 7, "#2f6fc4") +
          '<rect x="24" y="102" width="50" height="34" rx="2" fill="#fff" stroke="#c9d3cc"/>' + t(49, 111, "word list", 6.5) +
          '<path d="M30 118h38M30 124h32M30 130h36" stroke="#9aa3ad"/>' +
          '<rect x="246" y="102" width="50" height="34" rx="2" fill="#fff" stroke="#c9d3cc"/>' + t(271, 124, "__ / 10", 8) +
          '<rect x="40" y="141" width="6" height="4" fill="#f5c431"/><rect x="274" y="141" width="6" height="4" fill="#f5c431"/>' +
          '<path d="M43 152H277M43 149v6M277 149v6" stroke="#5c6a60"/>' + t(160, 166, "5 m apart", 8);
      }
    },
    "cardboard-grabber": {
      alt: "A grabber made of two long, doubled cardboard strips crossed in an X and joined by a paper fastener near the jaw end. Squeezing the handle ends closes the foam-padded jaws on a crumpled paper ball held 20 centimeters above the table. A paper cup, a pencil, and a cotton ball wait on the table as other test objects.",
      draw: function () {
        function arm(x1, y1, x2, y2) {
          return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="#c8a06a" stroke-width="5" stroke-linecap="round"/>';
        }
        return WALL + TABLE +
          '<path d="M120 120h20l-3 20h-14z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><path d="M152 137h36" stroke="#f5c431" stroke-width="3"/><path d="M188 137l5 0" stroke="#26292b" stroke-width="3"/><circle cx="210" cy="134" r="5" fill="#fff" stroke="#c9d3cc"/>' +
          arm(24, 50, 264.5, 108.8) + '<path d="M250 100.3L264 103.7" stroke="#43a267" stroke-width="3"/>' +
          anim("a-bend", '<path d="M212 96L400 50" stroke="#000" opacity="0"/>' + arm(24, 142, 264.5, 83.2) + '<path d="M250 91.7L264 88.3" stroke="#43a267" stroke-width="3"/>',
            "transform-origin:50% 50%") +
          '<circle cx="259" cy="96" r="5" fill="#fff" stroke="#9aa3ad"/><path d="M256 94l3 2 3-3M257 99l4-1" stroke="#c9d3cc" fill="none"/>' +
          '<circle cx="212" cy="96" r="3.5" fill="#c99a2e" stroke="#8a6a12"/>' +
          t(40, 100, "squeeze", 7) + t(212, 80, "brad pivot", 7) + t(262, 74, "foam pads", 7) +
          '<path d="M290 102v38M286 102h8" stroke="#26292b" stroke-width="1.2"/>' + t(304, 120, "20 cm", 6.5) +
          t(160, 162, "test objects: cup • pencil • cotton ball", 7, "#fff");
      }
    },
    "hand-crank-rescue-winch": {
      alt: "A shoebox stands on its side at the edge of a table with books on top to hold it down. A dowel axle runs through both sides, with tape wrapped around the middle as a spool. Turning the crank on the end of the axle winds the string and lifts a paper-cup rescue basket of pennies up past the table edge.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="96" y="56" width="128" height="84" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="104" y="64" width="112" height="72" fill="#ead6b2"/>' +
          books(160, 56, 2) +
          '<rect x="86" y="71" width="152" height="6" rx="2" fill="#e5c07b" stroke="#b9934f"/>' +
          '<rect x="148" y="65" width="24" height="18" rx="2" fill="#f3e3b0" stroke="#c9b37a"/><path d="M150 70h20M150 75h20M150 80h20" stroke="#8a5a2b" stroke-width=".8"/>' +
          '<path d="M160 83V118" stroke="#5c6a60" stroke-width="1.5"/>' +
          anim("a-lift",
            '<path d="M160 118V140M148 150L160 140L172 150" stroke="#5c6a60" stroke-width="1.5" fill="none"/>' +
            '<path d="M146 150h28l-4 22h-20z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
            '<g fill="#c87533" stroke="#8a4f1f" stroke-width=".5"><ellipse cx="154" cy="151" rx="4" ry="1.4"/><ellipse cx="163" cy="151" rx="4" ry="1.4"/><ellipse cx="159" cy="149.5" rx="4" ry="1.4"/></g>',
            "") +
          anim("a-spin-slow", '<path d="M238 74V102" stroke="#000" opacity="0"/><rect x="235" y="50" width="6" height="26" rx="2" fill="#c8a06a" stroke="#8a5a2b"/><circle cx="238" cy="50" r="4" fill="#f5c431" stroke="#c99a2e"/>') +
          '<circle cx="238" cy="74" r="2" fill="#8a5a2b"/>' +
          t(270, 34, "crank", 7) + t(188, 92, "tape spool", 7) + t(70, 76, "axle", 7) +
          '<path d="M128 172V148M124 153l4-5 4 5" stroke="#fff" stroke-width="1.5" fill="none"/>' + t(98, 162, "lift 50 cm", 8, "#fff") + t(206, 166, "rescue basket", 7, "#fff");
      }
    },
    "drawbridge-design-challenge": {
      alt: "Two stacks of books stand 25 centimeters apart as river banks. A cardboard deck with side rails is hinged on the left bank and slowly tilts up, opening the gap. A dashed outline shows the open position, with the string running from the deck tip over a cardboard tower to a handle. A toy car waits on the far bank, and a 15 centimeter model boat waits to pass.",
      draw: function () {
        return WALL + TABLE + books(45, 140, 3) + books(183, 140, 3) +
          '<rect x="30" y="16" width="10" height="93" fill="#c8a06a" stroke="#8a5a2b"/><rect x="31" y="11" width="8" height="5" fill="#fff" stroke="#9aa3ad"/>' +
          '<path d="M35 13L22 28V78" stroke="#5c6a60" stroke-width="1.2" fill="none"/><rect x="14" y="78" width="16" height="4" rx="1" fill="#f5c431" stroke="#c99a2e"/>' +
          '<rect x="30" y="109" width="20" height="4" fill="#b8925e"/>' +
          '<g transform="rotate(-50 49 113)"><rect x="49" y="105" width="128" height="8" fill="none" stroke="#8a5a2b" stroke-dasharray="3 3"/></g>' +
          '<path d="M35 13L125 10" stroke="#5c6a60" stroke-width="1.2" stroke-dasharray="3 2"/>' +
          '<path d="M69 113A20 20 0 0 0 61.9 97.7" fill="none" stroke="#d6372e" stroke-width="1.5"/>' +
          anim("a-tilt", '<rect x="49" y="108" width="128" height="5" fill="#c8a06a" stroke="#8a5a2b"/><rect x="49" y="105" width="128" height="3" fill="#d9b98a" stroke="#8a5a2b" stroke-width=".6"/><circle cx="174" cy="106" r="1.8" fill="#5c6a60"/>') +
          '<rect x="178" y="104" width="18" height="6" rx="2" fill="#d6372e"/><rect x="182" y="100" width="9" height="4" rx="1" fill="#f29b8f"/><circle cx="182" cy="111" r="2.4" fill="#26292b"/><circle cx="193" cy="111" r="2.4" fill="#26292b"/>' +
          '<path d="M236 124h20l-3 16h-14z" fill="#2f6fc4"/><rect x="240" y="80" width="12" height="44" fill="#5aa6dd" stroke="#2f6fc4"/>' +
          '<path d="M230 102h-14M220 98l-4 4 4 4" stroke="#26292b" stroke-width="1.5" fill="none"/>' +
          t(48, 8, "tower", 7) + t(164, 24, "open position", 7) + t(187, 94, "toy car", 7) + t(246, 72, "boat 15 cm tall", 7) +
          '<path d="M65 150H165M65 147v6M165 147v6" stroke="#fff" stroke-width="1.2"/>' + t(115, 164, "25 cm gap", 8, "#fff");
      }
    },
    "rubber-band-powered-rover": {
      alt: "A small cardboard rover with old CDs for wheels rolls forward from a tape start line on the floor. Straws under the chassis hold the skewer axles, and a stretched rubber band runs from a notch at the front to a paper clip hook on the rear axle. A tape measure on the floor shows the distance.",
      draw: function () {
        function wheel(x) {
          return anim("a-spin-slow", '<circle cx="' + x + '" cy="125" r="15" fill="#e8eef2" stroke="#9aa3ad" stroke-width="1.5"/><circle cx="' + x + '" cy="125" r="7" fill="none" stroke="#c9d1d8" stroke-width="2"/><path d="M' + x + ' 111v8" stroke="#8fb6cf" stroke-width="2"/><circle cx="' + x + '" cy="125" r="2.5" fill="#e5c07b"/>');
        }
        return WALL + FLOOR + '<rect x="26" y="140" width="5" height="40" fill="#f5c431"/>' + ruler(31, 162, 260) +
          anim("a-roll",
            '<path d="M30 104h82v4l-4 2 4 2v0H30z" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="37" y="112" width="14" height="5" fill="#fff" stroke="#9aa3ad" stroke-width=".8"/><rect x="91" y="112" width="14" height="5" fill="#fff" stroke="#9aa3ad" stroke-width=".8"/>' +
            '<path d="M106 112L50 122" stroke="#d6372e" stroke-width="2"/><path d="M50 122q-4 0-4 3" stroke="#5c6a60" stroke-width="1.5" fill="none"/>' +
            wheel(44) + wheel(98),
            "--dx:150px;animation-duration:4s!important") +
          t(160, 40, "rubber band hooks the rear axle", 8) + t(160, 54, "wind 10 turns, then let go", 8) +
          t(56, 176, "start line", 7) + t(200, 176, "forward distance", 7);
      }
    },
    "mechanical-coin-sorter": {
      alt: "A cardboard ramp with side walls slopes down from a stack of books. Three openings in the ramp floor get bigger along the way, smallest first, with a cup under each one and another cup at the end. A coin slides down the lane while another drops through an opening into its cup.",
      draw: function () {
        function yAt(x) { return 52 + (x - 20) * 0.177; }
        function seg(a, b) {
          return '<path d="M' + a + " " + yAt(a).toFixed(1) + "L" + b + " " + yAt(b).toFixed(1) + "L" + b + " " + (yAt(b) + 4).toFixed(1) + "L" + a + " " + (yAt(a) + 4).toFixed(1) + 'Z" fill="#c8a06a" stroke="#8a5a2b" stroke-width=".8"/>';
        }
        return WALL + TABLE + books(36, 140, 9) +
          '<path d="M20 52L280 98L280 88L20 42Z" fill="#e3cfa8" stroke="#b8925e" stroke-width=".8"/>' +
          '<rect x="270" y="100" width="6" height="40" fill="#c8a06a" stroke="#8a5a2b"/>' +
          seg(20, 96) + seg(104, 154.5) + seg(165.5, 213) + seg(227, 280) +
          cup(100, 140, 30, 34, 0) + cup(160, 140, 30, 34, 0) + cup(220, 140, 30, 34, 0) + cup(296, 140, 28, 30, 0) +
          '<g fill="#c99a2e" stroke="#8a6a12" stroke-width=".6"><ellipse cx="100" cy="135" rx="3" ry="1.2"/><ellipse cx="160" cy="135" rx="4" ry="1.4"/><ellipse cx="220" cy="135" rx="5" ry="1.6"/><ellipse cx="296" cy="135" rx="6" ry="1.8"/></g>' +
          anim("a-fly", '<circle cx="32" cy="50.6" r="3.5" fill="#c99a2e" stroke="#8a6a12" stroke-width=".8"/>', "--dx:62px;--dy:11px") +
          anim("a-fall", '<circle cx="100" cy="70" r="3" fill="#c99a2e" stroke="#8a6a12" stroke-width=".8"/>', "--dy:58px;animation-duration:2.4s!important") +
          t(170, 40, "openings: smallest first", 7) +
          t(100, 160, "small", 8, "#fff") + t(160, 160, "medium", 8, "#fff") + t(220, 160, "large", 8, "#fff") + t(294, 160, "largest", 8, "#fff");
      }
    },
    "accessible-ramp-model": {
      alt: "A cardboard ramp with side rails runs from the table up to a platform of books 6 centimeters high. A toy cart loaded with pennies is pulled up the ramp by a string attached to a spring scale, held parallel to the ramp. Brackets mark the 40 centimeter run and the 6 centimeter rise.",
      draw: function () {
        return WALL + TABLE + books(232, 140, 3) +
          '<g transform="rotate(-9.46 50 140)">' +
          '<rect x="50" y="136" width="166" height="4" fill="#c8a06a" stroke="#8a5a2b"/>' +
          anim("a-roll",
            '<rect x="64" y="120" width="26" height="12" rx="2" fill="#2f6fc4"/><g fill="#c87533" stroke="#8a4f1f" stroke-width=".5"><ellipse cx="71" cy="119" rx="4" ry="1.4"/><ellipse cx="80" cy="119" rx="4" ry="1.4"/><ellipse cx="76" cy="117.5" rx="4" ry="1.4"/></g>' +
            '<circle cx="70" cy="133" r="3" fill="#26292b"/><circle cx="84" cy="133" r="3" fill="#26292b"/>' +
            '<path d="M90 126H120" stroke="#5c6a60" stroke-width="1.2"/><rect x="120" y="122" width="30" height="8" rx="2" fill="#fff" stroke="#9aa3ad"/><rect x="130" y="124" width="2" height="4" fill="#d6372e"/><path d="M150 126h6" stroke="#5c6a60" stroke-width="2"/>',
            "--dx:70px;animation-duration:4s!important") +
          '<rect x="50" y="133" width="166" height="3" fill="#d9b98a" stroke="#8a5a2b" stroke-width=".6"/></g>' +
          t(70, 98, "cart + 20 pennies", 7) + t(140, 64, "pull slowly, parallel to the ramp", 7) + t(232, 104, "platform", 7) +
          '<path d="M258 113v27M254 113h8M254 140h8" stroke="#26292b" stroke-width="1.2"/>' + t(284, 130, "rise 6 cm", 7) +
          '<path d="M50 150H214M50 147v6M214 147v6" stroke="#fff" stroke-width="1.2"/>' + t(132, 164, "run 40 cm", 8, "#fff");
      }
    },
    "adjustable-phone-stand": {
      alt: "A cardboard phone stand sits on a test board that is raised on books at one end. The stand has a base with notches, a back support joined by a tape hinge, a prop strip resting in one notch, and a lip at the front. A cardboard phone dummy rests on it facing downhill, and the stand leans a little as the board is raised.",
      draw: function () {
        return WALL + TABLE + books(52, 140, 4) + t(56, 92, "raise slowly", 7) +
          '<path d="M38 102L300 135v5L38 107z" fill="#d9b98a" stroke="#8a5a2b"/>' +
          '<g transform="translate(262 130.2) rotate(7.18) scale(1.4)">' +
          anim("a-bend",
            '<rect x="-56" y="-4" width="56" height="4" fill="#c8a06a" stroke="#8a5a2b"/><path d="M-52 -4l2 2 2-2M-46 -4l2 2 2-2M-40 -4l2 2 2-2" stroke="#5c6a60" fill="none"/>' +
            '<path d="M-31 -38L-45 -4" stroke="#8a5a2b" stroke-width="3"/><circle cx="-31" cy="-38" r="2" fill="#c99a2e"/>' +
            '<g transform="translate(-10 -4) rotate(-118)"><rect x="0" y="-2.5" width="64" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="4" y="2.5" width="60" height="8" rx="1.5" fill="#d9b98a" stroke="#8a5a2b"/><rect x="8" y="9.5" width="52" height="1.5" fill="#26292b"/>' +
            '<rect x="0" y="2.5" width="4" height="11" fill="#c8a06a" stroke="#8a5a2b"/></g>' +
            '<path d="M-26 -4A16 16 0 0 1 -17.5 -18.1" fill="none" stroke="#d6372e" stroke-width="1.5"/>',
            "transform-origin:100% 100%") + "</g>" +
          t(176, 44, "phone dummy", 7) + t(150, 98, "prop + notches", 7) + t(292, 112, "lip", 7) +
          t(160, 162, "tilt test board", 8, "#fff");
      }
    },
    "slow-drip-plant-waterer": {
      alt: "An upside-down plastic bottle of water rests in a hole in a cardboard shelf held up by two stacks of books. Water drips slowly from a pinhole in the cap into a collection cup that fills up. A red line marks the fill line, a small air hole is near the top, and a tray sits under everything.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="40" y="134" width="210" height="6" rx="2" fill="#9aa3ad"/>' +
          books(80, 134, 7) + books(200, 134, 7) +
          '<rect x="60" y="66" width="162" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
          '<path d="M124 8h32a6 6 0 0 1 6 6v38q0 6-8 10h-28q-8-4-8-10V14a6 6 0 0 1 6-6z" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/>' +
          '<path d="M120 30h40v22q0 6-8 10h-24q-8-4-8-10z" fill="#8fcbec" opacity=".85"/><rect x="133" y="60" width="14" height="6" fill="#8fcbec" opacity=".85"/><path d="M132 62v4M148 62v4" stroke="#8fb6cf" stroke-width="2"/>' +
          '<rect x="130" y="66" width="20" height="10" rx="2" fill="#2f6fc4"/><circle cx="140" cy="76" r="1" fill="#26292b"/>' +
          '<path d="M114 30h52" stroke="#d6372e" stroke-width="1.5"/><circle cx="140" cy="14" r="1.5" fill="#26292b"/><path d="M106 14h31" stroke="#5c6a60" stroke-width=".8"/>' +
          drop(140, 84, 0, 24) + drop(140, 84, 0.7, 24) +
          anim("a-fill", '<path d="M122.4 122L157.6 122L156 134L124 134Z" fill="#8fcbec"/>', "animation-duration:6s!important") +
          cup(140, 134, 40, 30, 0) +
          t(190, 33, "fill line", 7) + t(90, 16, "air hole", 7) + t(164, 92, "pinhole", 7) +
          '<circle cx="274" cy="90" r="13" fill="#fff" stroke="#2b2f33" stroke-width="3"/><path d="M274 90V81M274 90h6" stroke="#26292b" stroke-width="2" stroke-linecap="round"/>' + t(274, 118, "record every 5 min", 7) + t(140, 160, "collection cup", 8, "#fff");
      }
    },
    "earthquake-isolation-platform": {
      alt: "A shake table made of a shoebox lid resting on marbles in a baking pan, held to center by rubber bands. A two-layer cardboard platform with foam pads sits on the lid, and a paper-tube tower with clay on top stands on it. The table shakes side to side while a straw pointer on the tower moves in front of a ruler on its own separate stand.",
      draw: function () {
        let ticks = "";
        for (let x = 170; x <= 254; x += 8) ticks += '<path d="M' + x + ' 34v' + ((x - 170) % 40 ? 3 : 5) + '" stroke="#5c4a12"/>';
        return WALL + TABLE + books(262, 140, 6) +
          '<rect x="258" y="30" width="6" height="56" fill="#5c6a60"/><rect x="166" y="34" width="92" height="10" fill="#f5d76e"/>' + ticks +
          '<rect x="30" y="136" width="200" height="4" fill="#9aa3ad"/><path d="M30 112V140H230V112" fill="none" stroke="#5c6a60" stroke-width="3"/>' +
          '<g fill="#8fcbec" stroke="#2f6fc4" stroke-width=".8"><circle cx="72" cy="131" r="5"/><circle cx="112" cy="131" r="5"/><circle cx="150" cy="131" r="5"/><circle cx="190" cy="131" r="5"/></g>' +
          '<path d="M31 122h4l3-3 3 6 3-6 3 6 4-3M229 122h-4l-3-3-3 6-3-6-3 6-4-3" fill="none" stroke="#d6372e" stroke-width="1.5"/>' +
          anim("a-shake",
            '<rect x="50" y="118" width="160" height="8" fill="#fff" stroke="#9aa3ad"/>' +
            '<rect x="80" y="113" width="100" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="86" y="104" width="14" height="9" fill="#f5c431"/><rect x="123" y="104" width="14" height="9" fill="#f5c431"/><rect x="160" y="104" width="14" height="9" fill="#f5c431"/>' +
            '<rect x="80" y="99" width="100" height="5" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="122" y="30" width="16" height="69" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><path d="M122 46l16-6M122 62l16-6M122 78l16-6M122 94l16-6" stroke="#c9d3cc"/>' +
            '<ellipse cx="130" cy="27" rx="10" ry="6" fill="#d98c5f"/><path d="M138 40H190" stroke="#2f6fc4" stroke-width="3" stroke-linecap="round"/>') +
          t(130, 14, "clay (50 g)", 7) + t(212, 62, "ruler on its own stand", 7) +
          t(58, 74, "pull 3 cm, let go", 7) + '<path d="M50 82H32M36 78l-4 4 4 4" stroke="#26292b" stroke-width="1.5" fill="none"/>' +
          t(56, 101, "foam pads", 7) + '<path d="M74 102l10 4" stroke="#5c6a60"/>' +
          t(130, 160, "shake table: lid on 4 marbles", 8, "#fff");
      }
    },
    "cardboard-robotic-hand": {
      alt: "A cardboard hand stands on a cardboard-tube wrist. Each finger has creased joints with short straw pieces glued between them, and strings run from the fingertips through the straws down into the tube. When the marked string ends are pulled, the fingers curl. A paper cup and a crumpled paper ball wait as test objects.",
      draw: function () {
        let bases = "", tops = "", strings = "";
        [108, 124, 140, 156].forEach(function (x) {
          bases += '<rect x="' + x + '" y="54" width="14" height="18" rx="2" fill="#c8a06a" stroke="#8a5a2b"/><rect x="' + (x + 5) + '" y="58" width="4" height="9" fill="#fff" stroke="#9aa3ad" stroke-width=".6"/>';
          tops += '<rect x="' + x + '" y="24" width="14" height="15" rx="3" fill="#c8a06a" stroke="#8a5a2b"/><rect x="' + x + '" y="39" width="14" height="15" rx="1" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="' + (x + 5) + '" y="28" width="4" height="8" fill="#fff" stroke="#9aa3ad" stroke-width=".6"/><rect x="' + (x + 5) + '" y="42" width="4" height="9" fill="#fff" stroke="#9aa3ad" stroke-width=".6"/>' +
            '<path d="M' + (x + 7) + ' 26V54" stroke="#2f6fc4" stroke-width="1"/><path d="M' + x + " 39h14M" + x + ' 54h14" stroke="#5c3a1a" stroke-dasharray="2 1.5"/>';
          strings += '<path d="M' + (x + 7) + " 54V100L140 106" + '" stroke="#2f6fc4" stroke-width="1" fill="none"/>';
        });
        return WALL + TABLE +
          '<rect x="122" y="104" width="36" height="36" fill="#b8925e" stroke="#8a5a2b"/>' +
          '<rect x="106" y="70" width="68" height="38" rx="7" fill="#c8a06a" stroke="#8a5a2b"/>' +
          '<g transform="rotate(-40 108 100)"><rect x="96" y="70" width="13" height="30" rx="4" fill="#c8a06a" stroke="#8a5a2b"/><path d="M96 84h13" stroke="#5c3a1a" stroke-dasharray="2 1.5"/></g>' +
          bases + anim("a-melt", tops, "animation-duration:2.4s!important") + strings +

          anim("a-shift", '<path d="M146 122h42M146 128h46M146 134h42" stroke="#2f6fc4" stroke-width="1"/><path d="M176 119v6M182 125v6M176 131v6" stroke="#d6372e" stroke-width="2"/>', "--dx:10px;animation-duration:2.4s!important") +
          t(58, 42, "creased joints", 7) + '<path d="M84 40h22" stroke="#5c6a60"/>' +
          t(58, 60, "straw guides", 7) + '<path d="M80 58h32" stroke="#5c6a60"/>' +
          t(214, 162, "pull marked strings", 7, "#fff") +
          cup(252, 140, 30, 30, 0) + '<circle cx="292" cy="132" r="8" fill="#fff" stroke="#9aa3ad"/><path d="M288 129l4 3 3-4M289 136l5-1" stroke="#c9d3cc" fill="none"/>' +
          t(270, 98, "test objects", 7) + t(112, 162, "wrist tube", 8, "#fff");
      }
    },
    "precision-gravity-timer": {
      alt: "A clear cup with a pinhole in its bottom sits on a cardboard shelf held out from a stack of books. Water drips steadily into a tall clear collection vessel below. A paper scale on the vessel is marked every 10 seconds up to a red 60-second line, and a float with a small straw flag rises with the water.",
      draw: function () {
        let marks = "";
        for (let i = 0; i <= 6; i++) {
          const y = 118 - i * 34 / 6;
          marks += '<path d="M172 ' + y.toFixed(1) + 'h' + (i === 6 ? 12 : 6) + '" stroke="' + (i === 6 ? "#d6372e" : "#5c6a60") + '" stroke-width="' + (i === 6 ? 2 : 1) + '"/>';
        }
        return WALL +
          '<rect x="128" y="82" width="44" height="58" fill="#fff" fill-opacity=".35"/>' +
          anim("a-lift", '<rect x="130" y="118" width="40" height="56" fill="#8fcbec"/><rect x="142" y="113" width="16" height="5" rx="2" fill="#f5c431"/><path d="M150 113V100" stroke="#f29bb0" stroke-width="2"/><path d="M150 100l8 3-8 3z" fill="#d6372e"/>',
            "animation-duration:6s!important") +
          TABLE +
          '<path d="M128 82V140H172V82" fill="none" stroke="#8fb6cf" stroke-width="2"/>' +
          '<rect x="172" y="84" width="12" height="56" fill="#fff" stroke="#c9d3cc"/>' + marks +
          books(70, 140, 9) + '<rect x="52" y="55" width="128" height="4" fill="#c8a06a" stroke="#8a5a2b"/>' + books(70, 55, 2) +
          cup(150, 55, 36, 34, 0.75) + '<path d="M128 26h44" stroke="#d6372e" stroke-width="1.5"/><circle cx="150" cy="57" r="1.2" fill="#26292b"/>' +
          drop(150, 66, 0, 18) + drop(150, 66, 0.7, 18) +
          t(200, 28, "fill line", 7) + t(122, 72, "pinhole", 7) + t(206, 87, "60 s line", 7) +
          t(160, 162, "paper scale marked every 10 s", 8, "#fff");
      }
    },
    "tabletop-flood-protection": {
      alt: "A shallow tray is raised slightly at its left end. A paper rain cup with holes rains water onto a storm spot, and the water flows downhill toward a small model building on a sponge in a taped protected zone. A curved clay barrier on the uphill side steers water into a short plastic channel and a storage basin ringed with gravel. A catch pan waits under the tray's outlet.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="14" y="136" width="22" height="4" fill="#c8a06a" stroke="#8a5a2b" stroke-width=".6"/>' +
          '<path d="M14 136L44 86H286L256 136z" fill="#e8eef2" stroke="#9aa3ad" stroke-width="2"/><path d="M14 136h242v-3H14z" fill="#9aa3ad"/>' +
          '<path d="M268 126h40l-4 14h-32z" fill="#9aa3ad" stroke="#5c6a60"/><path d="M266 116l8 4" stroke="#9aa3ad" stroke-width="3"/>' +
          '<path d="M72 108l12 8M84 108l-12 8" stroke="#f5c431" stroke-width="2"/>' +
          '<path d="M62 30h32l-5 22h-22z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><g fill="#5c6a60"><circle cx="71" cy="50" r=".8"/><circle cx="76" cy="50" r=".8"/><circle cx="81" cy="50" r=".8"/><circle cx="86" cy="50" r=".8"/></g>' +
          drop(72, 60, 0, 46) + drop(80, 60, 0.5, 46) + drop(86, 60, 0.9, 46) +
          anim("a-roll", '<ellipse cx="100" cy="116" rx="10" ry="2.5" fill="#8fcbec"/>', "--dx:86px") +
          anim("a-roll", '<ellipse cx="100" cy="124" rx="10" ry="2.5" fill="#8fcbec"/>', "--dx:86px;animation-delay:1.2s") +
          '<ellipse cx="186" cy="94" rx="11" ry="5" fill="#8fcbec" stroke="#8fb6cf" stroke-width="1.5"/><g fill="#9aa3ad"><circle cx="173" cy="94" r="1.5"/><circle cx="199" cy="94" r="1.5"/><circle cx="186" cy="88" r="1.5"/><circle cx="186" cy="100" r="1.5"/><circle cx="177" cy="89.5" r="1.3"/><circle cx="195" cy="98.5" r="1.3"/></g>' +
          '<path d="M207 100L196 95" stroke="#8fb6cf" stroke-width="5" stroke-linecap="round"/><path d="M207 100L196 95" stroke="#cfe9f8" stroke-width="3" stroke-linecap="round"/>' +
          '<path d="M206 124L216 102H246L236 124z" fill="none" stroke="#f5c431" stroke-width="1.5" stroke-dasharray="3 2"/>' +
          '<path d="M212 120L218 108H238L232 120z" fill="#f5d76e" stroke="#d9a90f"/>' +
          '<rect x="220" y="100" width="12" height="14" fill="#2f6fc4"/><path d="M218 100l8-7 8 7z" fill="#d6372e"/>' +
          '<path d="M210 98Q194 110 202 130" stroke="#43a267" stroke-width="6" fill="none" stroke-linecap="round"/>' +
          t(78, 22, "rain cup (500 mL)", 7) + t(164, 80, "storage basin", 7) + t(264, 78, "building on sponge", 7) +
          t(196, 160, "clay barrier", 8, "#fff") + t(290, 160, "catch pan", 7, "#fff");
      }
    },
    "two-axis-drawing-machine": {
      alt: "A top view of a cardboard drawing machine. A cardboard gantry slides left and right on straw sleeves along two skewer rails, pulled by a string loop from the X knob, which turns. A marker in a holder rides on a rail along the gantry, moved by the Y knob. The marker traces a planned 6 centimeter square on paper, starting at the corner marked (0, 0).",
      draw: function () {
        return '<rect width="320" height="180" fill="#c98a4b"/>' +
          '<rect x="20" y="10" width="280" height="160" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/>' +
          '<rect x="90" y="40" width="140" height="100" fill="#fff" stroke="#c9d3cc"/>' +
          '<path d="M130 60H190V120H130Z" fill="none" stroke="#2f6fc4" stroke-width="2"/>' + t(211, 92, "6 cm", 7) + t(104, 124, "(0, 0)", 6.5) + '<circle cx="130" cy="120" r="2" fill="#d6372e"/>' +
          '<path d="M34 30H286M34 146H286" stroke="#e5c07b" stroke-width="3"/>' +
          '<rect x="28" y="25" width="10" height="10" fill="#b8925e"/><rect x="282" y="25" width="10" height="10" fill="#b8925e"/><rect x="28" y="141" width="10" height="10" fill="#b8925e"/><rect x="282" y="141" width="10" height="10" fill="#b8925e"/>' +
          '<path d="M34 154H284M34 162H284" stroke="#26292b" stroke-width=".8"/><circle cx="284" cy="158" r="4" fill="#e5c07b" stroke="#8a5a2b"/>' +
          anim("a-shift",
            '<rect x="118" y="14" width="24" height="142" fill="#c8a06a" stroke="#8a5a2b"/>' +
            '<rect x="114" y="26" width="32" height="8" rx="2" fill="#fff" stroke="#9aa3ad"/><rect x="114" y="142" width="32" height="8" rx="2" fill="#fff" stroke="#9aa3ad"/>' +
            '<path d="M130 36V140" stroke="#e5c07b" stroke-width="3"/><path d="M126 24V138M134 24V138" stroke="#26292b" stroke-width=".6"/>' +
            '<rect x="124" y="54" width="12" height="12" fill="#fff" stroke="#9aa3ad"/><circle cx="130" cy="60" r="4" fill="#2f6fc4"/><circle cx="130" cy="60" r="5.5" fill="none" stroke="#d6372e" stroke-width="1"/>' +
            '<circle cx="130" cy="18" r="5" fill="#f5c431" stroke="#8a5a2b"/><path d="M146 156v6" stroke="#26292b" stroke-width="2"/>',
            "--dx:60px") +
          anim("a-spin-slow", '<circle cx="34" cy="158" r="9" fill="#f5c431" stroke="#8a5a2b" stroke-width="1.5"/><path d="M34 158V150" stroke="#8a5a2b" stroke-width="2"/><circle cx="34" cy="151" r="2" fill="#d6372e"/>') +
          t(34, 140, "X knob", 7) + t(250, 22, "Y knob rides along", 7) + t(266, 76, "gantry", 7) + t(266, 86, "slides on", 7) + t(266, 96, "straws", 7);
      }
    },
    "chain-reaction-problem-solver": {
      alt: "A five-stage chain-reaction machine on a table. A marble rolls down a ramp from a stack of books into a row of dominoes, the last domino can push a toy car down a cardboard slope, the car reaches a ruler lever on an eraser with a cup on its far end, and a string from the cup runs up to a bell hanging from a stand, which swings to ring.",
      draw: function () {
        let dominoes = "";
        for (let i = 0; i < 5; i++) dominoes += '<rect x="' + (94 + i * 10) + '" y="120" width="5" height="20" rx="1" fill="#26292b"/><circle cx="' + (96.5 + i * 10) + '" cy="126" r="1" fill="#fff"/><circle cx="' + (96.5 + i * 10) + '" cy="134" r="1" fill="#fff"/>';
        return WALL + TABLE + books(34, 140, 5) +
          '<path d="M18 92L90 136" stroke="#b8925e" stroke-width="8"/><path d="M18 91L90 135" stroke="#d9b98a" stroke-width="5"/>' +
          anim("a-fly", '<circle cx="26" cy="88" r="4.5" fill="#2f6fc4" stroke="#1f4c8a"/>', "--dx:56px;--dy:35px") +
          dominoes +
          '<path d="M142 122H154L200 140H142z" fill="#c8a06a" stroke="#8a5a2b"/>' +
          '<rect x="143" y="112" width="16" height="7" rx="2" fill="#d6372e"/><rect x="147" y="108" width="8" height="4" rx="1" fill="#f29b8f"/><circle cx="147" cy="120" r="2.5" fill="#26292b"/><circle cx="155" cy="120" r="2.5" fill="#26292b"/>' +
          '<path d="M226 140L238 140L232 129Z" fill="#f29bb0" stroke="#c8607a"/>' +
          '<path d="M204 136L264 122" stroke="#f5d76e" stroke-width="4"/>' +
          '<path d="M255 108h16l-2 14h-12z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><g fill="#9aa3ad"><ellipse cx="263" cy="112" rx="5" ry="1.5"/></g>' +
          '<path d="M263 108L280 72" stroke="#5c6a60" stroke-width="1"/>' +
          '<rect x="286" y="136" width="24" height="4" fill="#5c6a60"/><rect x="296" y="40" width="4" height="96" fill="#5c6a60"/><rect x="276" y="40" width="24" height="4" fill="#5c6a60"/>' +
          anim("a-swing", '<path d="M280 44V52" stroke="#26292b" stroke-width="1.5"/><path d="M272 66q0-14 8-14q8 0 8 14z" fill="#f5c431" stroke="#c99a2e"/><circle cx="280" cy="68" r="2" fill="#8a6a12"/>',
            "animation-duration:1.6s!important") +
          t(34, 160, "1 marble", 7, "#fff") + t(114, 160, "2 dominoes", 7, "#fff") + t(170, 160, "3 car", 7, "#fff") + t(234, 160, "4 lever", 7, "#fff") + t(292, 160, "5 bell", 7, "#fff");
      }
    },

    "precision-balance-scale": {
      alt: "A homemade balance scale on a table: a ruler beam hangs from a pencil across a cardboard stand, with a paper cup hanging from each end at equal distances. An eraser sits in the left cup and nickels in the right. A pointer on the beam swings past a zero mark as the beam tilts and settles.",
      draw: function () {
        function hang(x, inner) {
          return '<path d="M' + x + " 58L" + (x - 14) + " 96M" + x + " 58L" + (x + 14) + " 96M" + x + ' 58V96" stroke="#5c6a60" stroke-width="1"/>' +
            '<path d="M' + (x - 16) + " 96h32l-4 24h-24z" + '" fill="#fff" stroke="#8fb6cf" stroke-width="2"/>' + inner;
        }
        return WALL + TABLE +
          '<rect x="146" y="40" width="28" height="100" fill="#c8a06a" stroke="#8a5a2b" stroke-width="1.5"/><rect x="128" y="132" width="64" height="8" fill="#b8925e" stroke="#8a5a2b"/>' +
          '<rect x="136" y="44" width="48" height="5" rx="2" fill="#f5c431" stroke="#8a5a2b"/>' +
          '<path d="M150 112h20" stroke="#26292b" stroke-width="1.5"/><path d="M160 106v12" stroke="#d6372e" stroke-width="2"/><path d="M152 109v6M156 110v4M164 110v4M168 109v6" stroke="#26292b"/>' + t(160, 128, "0", 7) +
          anim("a-bend",
            '<rect x="70" y="52" width="180" height="8" rx="1" fill="#f1e2b8" stroke="#8a5a2b"/><path d="M80 52v4M90 52v3M100 52v4M110 52v3M120 52v4M130 52v3M140 52v4M180 52v4M190 52v3M200 52v4M210 52v3M220 52v4M230 52v3M240 52v4" stroke="#8a5a2b" stroke-width=".8"/>' +
            '<circle cx="160" cy="56" r="3" fill="#26292b"/><path d="M160 60V106" stroke="#d6372e" stroke-width="2"/>' +
            hang(84, '<rect x="76" y="106" width="16" height="9" rx="2" fill="#f59ab0" stroke="#b5476a"/>') +
            hang(236, '<g fill="#c3cbd2" stroke="#7d8790" stroke-width=".8"><ellipse cx="236" cy="114" rx="7" ry="2.2"/><ellipse cx="236" cy="110.5" rx="7" ry="2.2"/><ellipse cx="236" cy="107" rx="7" ry="2.2"/></g>'),
            "transform-origin:50% 0;animation-duration:3s!important") +
          t(84, 30, "object", 8) + t(236, 30, "nickels (5.0 g each)", 8) + t(160, 26, "pivot", 8) +
          '<path d="M84 66h72" stroke="#2f6fc4" stroke-width="1" stroke-dasharray="3 2"/>' + t(120, 76, "12 cm", 7, "#2f6fc4") +
          t(160, 160, "pointer at 0 = balanced", 8, "#fff");
      }
    },

    "spinning-top-challenge": {
      alt: "Three cardboard spinning tops on a table. Above each one, a top view spins to show where its washers are: near the edge, near the center, or none at all. The top with no washers wobbles on its pencil tip. A stopwatch sits nearby.",
      draw: function () {
        function topView(x, washers) {
          let w = "";
          washers.forEach(function (r) {
            for (let i = 0; i < 4; i++) {
              const a = i * Math.PI / 2;
              w += '<circle cx="' + (x + r * Math.cos(a)).toFixed(1) + '" cy="' + (36 + r * Math.sin(a)).toFixed(1) + '" r="4" fill="#c3cbd2" stroke="#5c6a60" stroke-width="1"/>';
            }
          });
          return '<circle cx="' + x + '" cy="36" r="24" fill="none" stroke="#9aa3ad" stroke-dasharray="2 2"/>' +
            anim("a-spin-slow", '<circle cx="' + x + '" cy="36" r="20" fill="#d9b98a" stroke="#8a5a2b" stroke-width="1.5"/><path d="M' + x + " 16v8" + '" stroke="#d6372e" stroke-width="2"/>' + w + '<circle cx="' + x + '" cy="36" r="3" fill="#f5c431" stroke="#26292b"/>');
        }
        function top(x, washers, cls) {
          let w = "";
          if (washers === "edge") w = '<rect x="' + (x - 26) + '" y="108" width="8" height="3" fill="#9aa3ad"/><rect x="' + (x + 18) + '" y="108" width="8" height="3" fill="#9aa3ad"/>';
          if (washers === "center") w = '<rect x="' + (x - 12) + '" y="108" width="8" height="3" fill="#9aa3ad"/><rect x="' + (x + 4) + '" y="108" width="8" height="3" fill="#9aa3ad"/>';
          const body = '<path d="M' + (x - 2) + " 86h4v50l-2 4-2-4z" + '" fill="#f5c431" stroke="#8a5a2b"/><path d="M' + (x - 2) + " 136l2 4 2-4z" + '" fill="#26292b"/>' +
            '<ellipse cx="' + x + '" cy="114" rx="28" ry="6" fill="#d9b98a" stroke="#8a5a2b" stroke-width="1.5"/>' + w;
          return cls ? anim(cls, body, "transform-origin:50% 100%;animation-duration:1.2s!important") : body;
        }
        return WALL + TABLE +
          topView(60, [15]) + topView(160, [7]) + topView(260, []) +
          top(60, "edge") + top(160, "center") + top(260, "", "a-stir") +
          t(60, 74, "washers at edge", 7.5) + t(160, 74, "washers at center", 7.5) + t(260, 74, "no washers", 7.5) +
          t(60, 160, "design A", 8, "#fff") + t(160, 160, "design B", 8, "#fff") + t(260, 160, "design C", 8, "#fff") + t(26, 10, "top views", 7);
      }
    },

    "better-megaphone": {
      alt: "A cardstock cone megaphone with its narrow throat at the left and wide mouth at the right. Sound waves travel through the cone and spread out of the mouth toward a listener's clipboard with a word list far away. Labels show the cone length, throat, and mouth.",
      draw: function () {
        let waves = "";
        for (let i = 0; i < 3; i++) {
          waves += anim("a-wave", '<path d="M150 52q22 36 0 72" fill="none" stroke="#2f6fc4" stroke-width="3" stroke-linecap="round"/>', "animation-delay:" + (i * 0.53) + "s;transform-origin:0% 50%");
        }
        return WALL + TABLE +
          '<path d="M46 80l100-34v84L46 96z" fill="#f5c431" stroke="#8a5a2b" stroke-width="2"/><path d="M46 80v16" stroke="#8a5a2b" stroke-width="4"/>' +
          '<path d="M60 76l0 24M80 69v38M100 62v52M120 55v66" stroke="#d9a90f" stroke-width="1"/>' +
          '<ellipse cx="146" cy="88" rx="8" ry="42" fill="#f8dd7a" stroke="#8a5a2b" stroke-width="2"/>' +
          anim("a-pulse", '<path d="M54 88q6-5 0-10M60 88q8-7 0-14" fill="none" stroke="#2f6fc4" stroke-width="2"/>') +
          waves +
          '<rect x="262" y="70" width="40" height="54" rx="3" fill="#c8a06a" stroke="#8a5a2b"/><rect x="267" y="78" width="30" height="42" fill="#fff"/><rect x="274" y="66" width="16" height="7" rx="2" fill="#9aa3ad"/>' +
          '<path d="M271 86h20M271 93h16M271 100h22M271 107h14M271 114h18" stroke="#5c6a60" stroke-width="1.5"/>' +
          '<path d="M46 136h100" stroke="#2f6fc4" stroke-width="1"/><path d="M46 132v8M146 132v8" stroke="#2f6fc4"/>' +
          t(96, 132, "cone length", 7, "#2f6fc4") + t(40, 74, "throat", 7.5) + t(146, 40, "mouth", 7.5) + t(262, 60, "listener's word list", 7.5) +
          t(210, 160, "15 m away (same voice every trial)", 8, "#fff");
      }
    },

    "all-terrain-shoe-sole": {
      alt: "A slip-test ramp: a board propped up at an angle with a protractor at its base. A small block with a foam shoe sole and a stack of washers on top slides down the ramp once it gets steep enough. At the right, three test soles are shown from below with grooves, dots, and zigzag tread on swatches of plastic, carpet, and sandpaper.",
      draw: function () {
        return WALL + TABLE +
          '<g transform="rotate(-24 30 136)">' +
            '<rect x="30" y="128" width="190" height="8" fill="#c98a4b" stroke="#8a5a2b"/><rect x="30" y="125" width="190" height="3" fill="#dfe6ea"/>' +
            anim("a-roll",
              '<rect x="170" y="109" width="32" height="13" rx="2" fill="#b8925e" stroke="#8a5a2b"/><rect x="170" y="121" width="32" height="4" fill="#2f6fc4"/>' +
              '<g fill="#c3cbd2" stroke="#7d8790" stroke-width=".8"><rect x="178" y="101" width="16" height="3" rx="1"/><rect x="178" y="104" width="16" height="3" rx="1"/><rect x="178" y="107" width="16" height="2" rx="1"/></g>',
              "--dx:-120px;animation-duration:3.6s!important") +
          "</g>" +
          '<path d="M30 136h18a18 18 0 0 0-2-8" fill="none" stroke="#d6372e" stroke-width="2"/>' +
          '<path d="M22 136a40 40 0 0 1 80 0" fill="#fff" fill-opacity=".6" stroke="#5c6a60"/><path d="M62 136l-36-16" stroke="#9aa3ad" stroke-width=".8"/>' + t(70, 128, "slip angle", 7, "#d6372e") +
          '<rect x="232" y="18" width="80" height="116" rx="6" fill="#fff" stroke="#9aa3ad"/>' +
          '<rect x="240" y="26" width="64" height="30" fill="#dfe6ea"/><rect x="240" y="60" width="64" height="30" fill="#b46a5a"/><rect x="240" y="94" width="64" height="30" fill="#d8c08a"/>' +
          '<path d="M240 94h64M240 98h64M240 102h64M240 106h64M240 110h64M240 114h64M240 118h64M240 122h64" stroke="#c4a86c" stroke-width=".8" stroke-dasharray="1 2"/>' +
          '<rect x="244" y="31" width="20" height="20" rx="4" fill="#2f6fc4"/><path d="M249 35h16M249 40h16M249 45h16" stroke="#1d4f91" stroke-width="2"/>' +
          '<rect x="244" y="65" width="20" height="20" rx="4" fill="#2e7d4a"/><g fill="#1f5a35"><circle cx="252" cy="70" r="2"/><circle cx="262" cy="70" r="2"/><circle cx="257" cy="75" r="2"/><circle cx="252" cy="80" r="2"/><circle cx="262" cy="80" r="2"/></g>' +
          '<rect x="244" y="99" width="20" height="20" rx="4" fill="#d6372e"/><path d="M249 104l4 4 4-4 4 4 4-4M249 112l4 4 4-4 4 4 4-4" fill="none" stroke="#8f241d" stroke-width="1.6"/>' +
          t(291, 44, "plastic", 6.5) + t(291, 78, "carpet", 6.5, "#fff") + t(291, 112, "sandpaper", 6.5) + t(272, 14, "tread close-ups", 7) +
          t(120, 160, "same 100 g load on every block", 8, "#fff");
      }
    },

    "waterproof-container": {
      alt: "A cutaway view of a foil-and-plastic container sitting in a basin with 2 centimeters of water while a cup with holes sprinkles drops onto it. A folded paper towel is inside. On the left side, drops sneak through a taped seam; on the right, a double-folded seam keeps water out.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M40 100h240l-8 40H48z" fill="#e8f4fb" stroke="#8fb6cf" stroke-width="2"/><rect x="45" y="118" width="230" height="20" fill="#8fcbec" opacity=".85"/>' +
          '<path d="M110 76h100v52H110z" fill="#c9ced3" stroke="#7d8790" stroke-width="2"/><path d="M106 74h108l-6-10h-96z" fill="#aeb6bd" stroke="#7d8790" stroke-width="1.5"/>' +
          '<rect x="128" y="96" width="64" height="26" rx="2" fill="#fff" stroke="#c9d3cc"/><path d="M132 104h56M132 112h56" stroke="#e3e8e4"/>' +
          '<rect x="106" y="98" width="8" height="24" fill="#f1e2b8" stroke="#c4a86c"/>' + '<path d="M206 96h8v30h-8z" fill="#aeb6bd" stroke="#7d8790"/><path d="M210 98v26" stroke="#7d8790" stroke-dasharray="2 2"/>' +
          drop(117, 112, 0.2, 14) + drop(121, 106, 0.9, 16) +
          '<path d="M140 16h40l-4 18h-32z" fill="#fff" stroke="#8fb6cf" stroke-width="2"/><g fill="#2f6fc4"><circle cx="150" cy="34" r="1"/><circle cx="160" cy="34" r="1"/><circle cx="170" cy="34" r="1"/></g>' +
          drop(150, 42, 0, 26) + drop(160, 42, 0.45, 26) + drop(170, 42, 0.9, 26) + drop(155, 42, 1.2, 26) +
          t(72, 92, "taped seam", 7.5, "#d6372e") + '<path d="M84 95l22 10" stroke="#d6372e"/>' +
          t(250, 88, "folded seam", 7.5, "#2e7d4a") + '<path d="M236 91l-22 10" stroke="#2e7d4a"/>' +
          t(160, 90, "paper towel", 7) + t(220, 22, "sprinkler cup", 7.5) + t(300, 132, "2 cm", 7) +
          t(160, 160, "weigh the paper towel before and after", 8, "#fff");
      }
    },

    "miniature-weaving-loom": {
      alt: "A cardboard loom with notches along the top and bottom holds blue lengthwise warp threads. Yellow weft rows are woven over and under them at the bottom. A blunt needle carrying the yellow weft slides across the warp, and a craft-stick shed stick lifts every other thread.",
      draw: function () {
        let warp = "", notches = "", weft = "";
        for (let i = 0; i < 12; i++) {
          const x = 104 + i * 10;
          warp += '<path d="M' + x + " 26V128" + '" stroke="#2f6fc4" stroke-width="2"/>';
          notches += '<path d="M' + x + " 20v5M" + x + ' 129v5" stroke="#8a5a2b" stroke-width="2"/>';
        }
        for (let r = 0; r < 6; r++) {
          const y = 122 - r * 5;
          let d = "";
          for (let i = 0; i < 12; i++) {
            const over = (i + r) % 2 === 0;
            if (over) d += '<rect x="' + (100 + i * 10) + '" y="' + (y - 2) + '" width="8" height="4" rx="1.5" fill="#f5c431" stroke="#b58b00" stroke-width=".6"/>';
          }
          weft += '<path d="M98 ' + y + 'H216" stroke="#e0b62d" stroke-width="3" opacity=".6"/>' + d;
        }
        return WALL + TABLE +
          '<rect x="86" y="14" width="148" height="126" rx="3" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/>' + notches + warp + weft +
          '<rect x="98" y="62" width="122" height="5" rx="2" fill="#f1e2b8" stroke="#8a5a2b"/>' +
                    anim("a-shift", '<path d="M96 78h24" stroke="#e0b62d" stroke-width="2.5"/><path d="M78 76h22l6 2-6 2H78z" fill="#43a267" stroke="#2e7d4a"/><ellipse cx="82" cy="78" rx="2.5" ry="1" fill="#fff"/>', "--dx:110px") +
          '<rect x="96" y="88" width="124" height="5" rx="2" fill="#c98a4b" stroke="#8a5a2b"/>' +
          t(44, 40, "warp (blue)", 8, "#2f6fc4") + '<path d="M60 44l40 10" stroke="#2f6fc4"/>' +
          t(272, 120, "weft rows", 8, "#b58b00") + '<path d="M256 118l-38 0" stroke="#b58b00"/>' +
          t(272, 66, "shed stick", 8) + '<path d="M254 64h-32" stroke="#5c6a60"/>' + t(272, 92, "beater", 8) + '<path d="M258 91h-36" stroke="#5c6a60"/>' +
          t(44, 82, "blunt needle", 8) + t(160, 160, "over, under, over, under…", 8, "#fff");
      }
    },

    "maximum-airflow-fan": {
      alt: "A folded paper hand fan on a craft-stick handle waves back and forth. Curved airflow lines stream from it toward a tissue-paper streamer hanging in front of an angle scale 30 centimeters away, and the streamer swings outward. Small outlines at the top compare flat, folded, and curved fan shapes.",
      draw: function () {
        let lines = "";
        for (let i = 0; i < 4; i++) {
          lines += anim("a-blow", '<path d="M108 ' + (66 + i * 12) + "q30 -6 60 " + (i - 1.5) * 3 + '" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-linecap="round" opacity=".8"/>', "animation-delay:" + (i * 0.4) + "s;--dx:60px;animation-duration:1.6s!important");
        }
        return WALL + TABLE +
          anim("a-stir",
            '<path d="M62 136V104" stroke="#c98a4b" stroke-width="5" stroke-linecap="round"/>' +
            '<path d="M62 104L30 48h64z" fill="#fff" stroke="#5c6a60" stroke-width="1.5"/><path d="M62 104L40 48M62 104L51 48M62 104L62 48M62 104L73 48M62 104L84 48" stroke="#9aa3ad"/>',
            "transform-origin:50% 100%;animation-duration:1s!important") +
          lines +
          '<rect x="232" y="34" width="70" height="4" fill="#5c6a60"/><path d="M236 38v98M296 38v98" stroke="#5c6a60" stroke-width="3"/>' +
          '<path d="M266 40a46 46 0 0 1-40 40" fill="none" stroke="#9aa3ad"/><path d="M266 40v48M266 40l-22 42M266 40l-38 26" stroke="#c9d3cc" stroke-dasharray="2 2"/>' +
          t(266, 98, "0°", 7) + t(240, 90, "30°", 7) + t(222, 72, "60°", 7) +
          anim("a-swing", '<rect x="263" y="40" width="6" height="44" fill="#f59ab0" stroke="#b5476a" stroke-width=".8"/>', "transform-origin:50% 0;animation-duration:1s!important") +
          '<path d="M110 120h120" stroke="#2f6fc4"/><path d="M110 116v8M230 116v8" stroke="#2f6fc4"/>' + t(170, 116, "30 cm", 7.5, "#2f6fc4") +
          '<g fill="none" stroke="#5c6a60" stroke-width="1.2"><rect x="116" y="14" width="18" height="14"/><path d="M152 14l4 14 4-14 4 14 4-14"/><path d="M196 28q9-16 18 0"/></g>' +
          t(125, 38, "flat", 6.5) + t(160, 38, "folded", 6.5) + t(205, 38, "curved", 6.5) +
          t(266, 30, "streamer", 7.5) + t(160, 160, "10 strokes in 10 seconds", 8, "#fff");
      }
    },

    "mechanical-vending-machine": {
      alt: "A cutaway of a cardboard vending machine. A tall column holds a stack of round tokens. At the bottom, a craft-stick slider pulled back by a rubber band pushes out only the lowest token, which rolls down an exit ramp into a catch cup.",
      draw: function () {
        let stack = "";
        for (let i = 0; i < 7; i++) stack += '<rect x="112" y="' + (110 - i * 9) + '" width="36" height="8" rx="3" fill="#d6372e" stroke="#8f241d"/>';
        return WALL + TABLE +
          '<rect x="60" y="14" width="160" height="126" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/><rect x="66" y="20" width="148" height="114" fill="#efe0c2"/>' +
          '<rect x="106" y="24" width="6" height="96" fill="#c8a06a" stroke="#8a5a2b"/><rect x="148" y="24" width="6" height="96" fill="#c8a06a" stroke="#8a5a2b"/>' +
          stack +
          '<rect x="86" y="128" width="96" height="4" fill="#8a5a2b"/>' +
          anim("a-shift", '<rect x="70" y="120" width="48" height="7" rx="1" fill="#f1e2b8" stroke="#8a5a2b"/><rect x="66" y="117" width="8" height="13" rx="2" fill="#2f6fc4"/>', "--dx:22px;animation-duration:2.4s!important") +
          '<path d="M74 123q-8 0-8-6" fill="none" stroke="#e0b62d" stroke-width="2"/>' +
          anim("a-roll", '<rect x="150" y="119" width="36" height="8" rx="3" fill="#d6372e" stroke="#8f241d"/>', "--dx:40px;animation-delay:1.2s;animation-duration:2.4s!important") +
          '<path d="M182 128l48 10" stroke="#8a5a2b" stroke-width="3"/>' +
          '<path d="M236 112h40l-6 28h-28z" fill="#fff" stroke="#8fb6cf" stroke-width="2"/>' +
          t(130, 14, "storage column", 7.5) + t(36, 112, "slider", 8) + t(36, 132, "return band", 7) +
          t(256, 104, "catch cup", 7.5) + t(250, 60, "one token", 7.5) + t(250, 70, "per push", 7.5) +
          t(140, 160, "cutaway view", 8, "#fff");
      }
    },

    "gearbox-engineering": {
      alt: "A gearbox on a cardboard frame. A small 10-tooth gear with a hand crank turns a large 20-tooth gear the opposite way at half the speed. A string winds onto a spool on the large gear's axle and lifts a small cup of washers.",
      draw: function () {
        function gear(cx, cy, r, n, fill, offset) {
          let teeth = "";
          for (let i = 0; i < n; i++) {
            const a = offset + i * 360 / n;
            teeth += '<rect x="' + (cx - 3) + '" y="' + (cy - r - 5) + '" width="6" height="7" rx="1" fill="' + fill + '" stroke="#26292b" stroke-width="1" transform="rotate(' + a.toFixed(1) + " " + cx + " " + cy + ')"/>';
          }
          return teeth + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" stroke="#26292b" stroke-width="1.5"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="4" fill="#fff" stroke="#26292b"/><path d="M' + cx + " " + (cy - r + 4) + "V" + (cy - 6) + '" stroke="#26292b" stroke-width="1.5"/>';
        }
        return WALL + TABLE +
          '<rect x="40" y="24" width="210" height="116" rx="4" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/>' +
          anim("a-spin-slow", gear(92, 80, 18, 10, "#f5c431", 90) + '<path d="M92 80l14-14" stroke="#5c6a60" stroke-width="3"/><circle cx="106" cy="66" r="4" fill="#d6372e" stroke="#26292b"/>', "animation-duration:3s!important") +
          anim("a-spin-slow", gear(146, 80, 36, 20, "#43a267", 279) + '<circle cx="146" cy="80" r="9" fill="#2f6fc4" stroke="#26292b"/>', "animation-duration:6s!important;animation-direction:reverse") +
          '<path d="M155 80H262V58" stroke="#5c6a60" stroke-width="1.5" fill="none"/><circle cx="262" cy="56" r="4" fill="#9aa3ad"/>' +
          anim("a-lift", '<path d="M266 56V100" stroke="#5c6a60" stroke-width="1.5"/><path d="M252 100h28l-4 20h-20z" fill="#fff" stroke="#8fb6cf" stroke-width="2"/><g fill="#c3cbd2" stroke="#7d8790" stroke-width=".8"><ellipse cx="266" cy="116" rx="7" ry="2"/><ellipse cx="266" cy="112" rx="7" ry="2"/></g>', "transform-origin:50% 0") +
          t(92, 116, "input: 10 teeth", 7.5) + t(146, 132, "output: 20 teeth", 7.5) + t(70, 60, "crank", 7.5) +
          t(160, 15, "ratio = 20 ÷ 10 = 2 (slower but stronger)", 7.5) +
          t(146, 160, "2 crank turns = 1 output turn", 8, "#fff");
      }
    },

    "evaporative-cooler": {
      alt: "A cutaway of a pot-in-pot cooler: a small clay pot sits inside a larger one with wet sand between them, a damp cloth on top, and a thermometer inside. Water vapor rises from the outside of the pot as water evaporates, carrying heat away. A matching control pot with dry sand stands beside it with its own thermometer.",
      draw: function () {
        function pots(x, wet) {
          let dots = "";
          for (let i = 0; i < 10; i++) dots += '<circle cx="' + (x - 46 + (i % 2) * 4 + (i < 5 ? 0 : 86)) + '" cy="' + (66 + (i % 5) * 14) + '" r="1.6" fill="' + (wet ? "#2f6fc4" : "#c4a86c") + '"/>';
          return '<path d="M' + (x - 56) + " 50h112l-14 90h-84z" + '" fill="#c46a3e" stroke="#8a4a2c" stroke-width="2"/>' +
            '<path d="M' + (x - 50) + " 54h100l-12 82h-76z" + '" fill="' + (wet ? "#b89a6a" : "#e6cf9a") + '"/>' + dots +
            '<path d="M' + (x - 34) + " 54h68l-10 64h-48z" + '" fill="#d77a4c" stroke="#8a4a2c" stroke-width="2"/><path d="M' + (x - 28) + " 58h56l-8 56h-40z" + '" fill="#f6efe6"/>' +
            '<path d="M' + (x - 38) + " 50q38 " + (wet ? 10 : 6) + " 76 0" + '" fill="' + (wet ? "#8fbfd6" : "#e9e2d2") + '" stroke="#5c6a60" stroke-width="1.5"/>' +
            thermo(x, 110, 40, wet ? 0.4 : 0.7);
        }
        return WALL + TABLE +
          pots(100, true) + pots(240, false) +
          vapor(38, 96, 0) + vapor(40, 70, 0.8) + vapor(160, 96, 0.4) + vapor(162, 68, 1.2) + vapor(100, 40, 0.6) +
                    t(100, 20, "wet sand cooler", 8) + t(240, 20, "control (dry sand)", 8) + t(100, 30, "water evaporates → heat leaves", 7, "#2f6fc4") +
          t(100, 160, "wet sand", 8, "#fff") + t(240, 160, "dry sand", 8, "#fff");
      }
    },

    "pinhole-camera": {
      alt: "A cutaway of a long cardboard box with a tiny pinhole in foil at its front end and a tracing-paper screen inside. Light rays from the top and bottom of a tree outside cross at the pinhole, so an upside-down image of the tree appears on the screen.",
      draw: function () {
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' +
          '<rect x="28" y="96" width="8" height="44" fill="#7a4b2a"/><circle cx="32" cy="74" r="26" fill="#2e7d4a"/><circle cx="20" cy="86" r="12" fill="#43a267"/>' +
          '<rect x="140" y="62" width="160" height="56" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="144" y="66" width="152" height="48" fill="#2b2f33"/>' +
          '<rect x="136" y="84" width="6" height="12" fill="#c9ced3" stroke="#7d8790"/><circle cx="140" cy="90" r="1.5" fill="#fff"/>' +
          '<rect x="188" y="66" width="4" height="48" fill="#f6f1e2" opacity=".95"/>' +
          anim("a-pulse", '<path d="M32 48L140 90L190 109.4M32 136L140 90L190 68.7" stroke="#f5c431" stroke-width="1.6" fill="none"/>', "animation-duration:1.6s!important") +
          '<rect x="226" y="68" width="66" height="44" rx="2" fill="#f6f1e2"/><path d="M192 90l34-8M192 90l34 8" stroke="#9aa3ad" stroke-dasharray="2 2"/>' +
          '<g transform="translate(259 98) scale(-.3 -.3)"><rect x="-4" y="22" width="8" height="44" fill="#7a4b2a"/><circle cx="0" cy="0" r="26" fill="#2e7d4a"/><circle cx="-12" cy="12" r="12" fill="#43a267"/></g>' +
          t(112, 128, "pinhole in foil", 7.5) + t(206, 128, "tracing-paper screen", 7.5) + t(252, 56, "image is upside down", 7.5) +
          t(84, 40, "light travels in", 7.5) + t(84, 50, "straight lines", 7.5) + t(220, 160, "never point it at the Sun", 8, "#26292b");
      }
    },

    "rescue-stretcher": {
      alt: "A model rescue stretcher made of craft-stick rails with a fabric bed rests between two stacks of books. A toy figure and a small cup of washers lie on the bed, which sags a little in the middle as load is added. A ruler beside the middle measures the sag.",
      draw: function () {
        return WALL + TABLE +
          books(48, 140, 3) + books(272, 140, 3) +
          '<rect x="34" y="92" width="252" height="6" rx="2" fill="#f1e2b8" stroke="#8a5a2b"/>' +
          '<path d="M44 92v8M100 92v6M160 92v6M220 92v6M276 92v8" stroke="#8a5a2b" stroke-width="1.5"/>' +
          anim("a-grow", '<path d="M60 98Q160 132 260 98z" fill="#2f6fc4" opacity=".85"/>', "transform-origin:50% 0;animation-duration:3s!important") +
          anim("a-sink",
            '<rect x="126" y="92" width="44" height="9" rx="4" fill="#f5c431" stroke="#b58b00"/><circle cx="174" cy="96" r="6" fill="#f5c431" stroke="#b58b00"/>' +
            '<path d="M140 88h18l-2 8h-14z" fill="#fff" stroke="#8fb6cf" stroke-width="1.5"/><g fill="#c3cbd2"><ellipse cx="149" cy="88" rx="6" ry="1.6"/></g>' +
            '<path d="M120 100v-14M180 100v-14" stroke="#5c6a60" stroke-width="1"/>',
            "--dy:9px;animation-duration:3s!important") +
          ruler(196, 136, 44, true) + '<path d="M160 98h36" stroke="#d6372e" stroke-dasharray="3 2"/>' +
          t(160, 30, "load cup + toy figure", 8) + t(160, 40, "held by string straps", 7) + t(225, 118, "sag", 8, "#d6372e") +
          t(44, 84, "handles", 7.5) + t(160, 160, "model only: never test with people or animals", 8, "#fff");
      }
    },

    "smart-traffic-control": {
      alt: "A top view of a model intersection. North–South has a green light and a toy car drives through, while East–West has a red light and two cars wait at the stop line. An Arduino board with wires to the light poles sits on the corner.",
      draw: function () {
        function light(x, y, on) {
          return '<rect x="' + x + '" y="' + y + '" width="12" height="30" rx="3" fill="#26292b"/>' +
            '<circle cx="' + (x + 6) + '" cy="' + (y + 6) + '" r="3.6" fill="' + (on === "r" ? "#ff4d40" : "#5a2420") + '"/>' +
            '<circle cx="' + (x + 6) + '" cy="' + (y + 15) + '" r="3.6" fill="#5a4a10"/>' +
            (on === "g" ? anim("a-pulse", '<circle cx="' + (x + 6) + '" cy="' + (y + 24) + '" r="3.6" fill="#4ce06a"/>') : '<circle cx="' + (x + 6) + '" cy="' + (y + 24) + '" r="3.6" fill="#1d4a28"/>');
        }
        function car(x, y, w, h, color) {
          return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + color + '" stroke="#26292b"/>';
        }
        return '<rect width="320" height="180" fill="#8bc47a"/>' +
          '<rect x="130" y="0" width="60" height="180" fill="#5c6a60"/><rect x="0" y="62" width="320" height="56" fill="#5c6a60"/>' +
          '<path d="M160 0v56M160 124v56M0 90h124M196 90h124" stroke="#f5c431" stroke-width="2" stroke-dasharray="8 6"/>' +
          '<path d="M128 62v56M192 62v56" stroke="#fff" stroke-width="3"/>' +
          anim("a-fall", car(138, 6, 16, 26, "#2f6fc4") + '<rect x="141" y="12" width="10" height="6" fill="#bfe0f5"/>', "--dy:160px;animation-duration:4s!important") +
          car(92, 96, 28, 16, "#d6372e") + car(58, 96, 28, 16, "#f5c431") +
          light(108, 28, "g") + light(200, 124, "r") + t(82, 40, "N–S green", 7, "#fff") + t(206, 162, "E–W red", 7, "#fff") +
          '<rect x="222" y="14" width="60" height="40" rx="3" fill="#1d6fa0" stroke="#0f3f5c"/><rect x="228" y="20" width="22" height="10" fill="#c9ced3"/><g fill="#f5c431"><rect x="254" y="20" width="22" height="4"/></g>' +
          t(252, 46, "Arduino", 7, "#fff") + '<path d="M222 34Q170 30 122 30M240 54Q236 120 206 124" stroke="#d6372e" stroke-width="1.2" fill="none"/>' +
          t(70, 132, "cars wait at the stop line", 7.5, "#fff") + t(268, 170, "top view", 7, "#fff");
      }
    },

    "combination-lock": {
      alt: "A cutaway of a cardboard safe with three numbered discs on one axle, each with a notch. A latch bar rests on the discs and drops into the notches when all three line up, which releases the door hook. Beside it, a front view of one disc turns one number at a time, 36 degrees per step, under a pointer.",
      draw: function () {
        function disc(x) {
          return '<rect x="' + (x - 7) + '" y="48" width="14" height="72" rx="3" fill="#d9b98a" stroke="#8a5a2b" stroke-width="1.5"/><rect x="' + (x - 7) + '" y="48" width="14" height="7" fill="#2b2f33"/>';
        }
        let ticks = "";
        for (let i = 0; i < 10; i++) {
          const a = (i * 36 - 90) * Math.PI / 180;
          ticks += '<text x="' + (250 + 32 * Math.cos(a)).toFixed(1) + '" y="' + (86 + 32 * Math.sin(a) + 3).toFixed(1) + '" class="pa-t" text-anchor="middle" font-size="8">' + i + "</text>";
        }
        return WALL + TABLE +
          '<rect x="24" y="20" width="164" height="120" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="30" y="26" width="152" height="108" fill="#efe0c2"/>' +
          '<path d="M44 84h128" stroke="#5c6a60" stroke-width="4"/>' + disc(84) + disc(108) + disc(132) +
          '<path d="M80 84h-6M104 84h-6M128 84h-6" stroke="#9aa3ad" stroke-width="3"/>' +
          anim("a-sink", '<rect x="66" y="40" width="84" height="7" rx="2" fill="#f5c431" stroke="#b58b00"/><path d="M150 44h20v18" fill="none" stroke="#5c6a60" stroke-width="3"/>', "--dy:7px;animation-duration:3s!important") +
          '<path d="M66 38l-10-12" stroke="#e0b62d" stroke-width="2"/>' +
          '<rect x="176" y="58" width="12" height="60" fill="#b8925e" stroke="#8a5a2b"/>' +
          '<circle cx="250" cy="86" r="42" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
          anim("a-spin-slow", '<circle cx="250" cy="86" r="40" fill="#d9b98a" stroke="#8a5a2b" stroke-width="1.5"/>' + ticks + '<rect x="246" y="46" width="8" height="8" fill="#2b2f33"/><circle cx="250" cy="86" r="5" fill="#5c6a60"/>', "animation-timing-function:steps(10)!important;animation-duration:6s!important") +
          '<path d="M250 36l-5-8h10z" fill="#d6372e"/>' +
          t(108, 34, "latch bar", 7.5) + t(108, 130, "3 discs on one axle", 7.5) + t(56, 30, "band", 7) + t(196, 50, "door", 7) +
          t(250, 22, "pointer", 7.5) + t(250, 137, "notch at the top", 7.5) +
          t(104, 160, "opens only when all 3 notches line up", 8, "#fff") + t(262, 160, "36° per number", 8, "#fff");
      }
    },

    "autonomous-navigation-robot": {
      alt: "A top view of a small two-wheeled robot driving around a circle of black tape on white board. Two sensors at its front straddle the line. A panel explains the rules: if the left sensor sees tape, steer left; if the right sensor sees tape, steer right; if neither does, go straight.",
      draw: function () {
        const R = 52, cx = 96, cy = 90;
        return '<rect width="320" height="180" fill="#d8c9b0"/><rect x="18" y="12" width="156" height="156" rx="6" fill="#fff" stroke="#c9d3cc"/>' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="#26292b" stroke-width="7"/>' +
          '<path d="M' + (cx + R - 8) + " " + cy + "h16" + '" stroke="#26292b" stroke-width="5"/>' +
          anim("a-spin-slow",
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 20) + '" fill="none"/>' +
            '<g transform="translate(' + cx + " " + (cy - R) + ')">' +
              '<rect x="-14" y="-12" width="28" height="24" rx="5" fill="#2f6fc4" stroke="#1d4f91"/><rect x="-8" y="-7" width="12" height="9" fill="#1d6fa0" stroke="#0f3f5c"/>' +
              '<rect x="-12" y="-17" width="8" height="5" rx="1.5" fill="#26292b"/><rect x="-12" y="12" width="8" height="5" rx="1.5" fill="#26292b"/>' +
              '<rect x="12" y="-11" width="4" height="7" fill="#f5c431" stroke="#b58b00"/><rect x="12" y="4" width="4" height="7" fill="#f5c431" stroke="#b58b00"/>' +
              '<circle cx="18" cy="-7.5" r="2" fill="#d6372e"/><circle cx="18" cy="7.5" r="2" fill="#d6372e"/>' +
            "</g>",
            "animation-duration:9s!important") +
          '<rect x="182" y="16" width="134" height="124" rx="6" fill="#fff" stroke="#9aa3ad"/>' +
          t(249, 32, "How it steers", 8.5) +
          t(249, 56, "neither on tape → straight", 7, "#2e7d4a") +
          t(249, 78, "left on tape → turn left", 7, "#2f6fc4") +
          t(249, 100, "right on tape → turn right", 7, "#d6372e") +
          t(249, 122, "both on tape → stop", 7) +
          t(96, 176, "black tape course", 7.5) + t(250, 160, "2 infrared line sensors", 8);
      }
    },
  };
})();

/* Builds the full SVG for one project (or "" if no drawing exists yet) */
function stemArt(id) {
  const art = STEM_ART[id];
  if (!art) return "";
  return '<svg class="pa" viewBox="0 0 320 180" role="img" aria-label="' + art.alt.replace(/"/g, "&quot;") + '">' + art.draw() + "</svg>";
}

/* ---------- Wiring diagrams for the coding projects ----------
   Drawn from the same pin numbers as the wiring tables and sample code
   in js/stem-projects-data.js. If you change a pin there, change it here. */
const STEM_WIRING = (function () {
  function tx(x, y, s, size, color, anchor, weight) {
    return '<text x="' + x + '" y="' + y + '" font-family="Nunito Sans, sans-serif" font-weight="' + (weight || 800) + '" font-size="' + (size || 10) +
      '" fill="' + (color || "#163d24") + '" text-anchor="' + (anchor || "middle") + '">' + s + "</text>";
  }
  function wire(points, color, dashed) {
    return '<polyline points="' + points.map(function (p) { return p.join(","); }).join(" ") +
      '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"' + (dashed ? ' stroke-dasharray="6 4"' : "") + "/>";
  }
  function pin(x, y, label, side) {
    return '<rect x="' + (x - 4) + '" y="' + (y - 4) + '" width="8" height="8" fill="#26292b"/>' +
      tx(side === "left" ? x - 9 : x + 9, y + 3.5, label, 9, "#fff", side === "left" ? "end" : "start");
  }
  function board(x, y, w, h, title, sub) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="8" fill="#1d6fa0" stroke="#0f3f5c" stroke-width="2"/>' +
      tx(x + w / 2 - 14, y + 22, title, 12, "#fff") + (sub ? tx(x + w / 2 - 14, y + 36, sub, 8.5, "#cfe8f7", "middle", 700) : "");
  }
  function resistor(x, y) {
    return '<rect x="' + x + '" y="' + (y - 5) + '" width="30" height="10" rx="4" fill="#e8d2a8" stroke="#8a5a2b"/>' +
      '<path d="M' + (x + 7) + " " + (y - 5) + "v10M" + (x + 12) + " " + (y - 5) + "v10M" + (x + 17) + " " + (y - 5) + 'v10" stroke-width="2.5" stroke="#d6372e"/>' +
      '<path d="M' + (x + 22) + " " + (y - 5) + 'v10" stroke-width="2.5" stroke="#8a5a2b"/>';
  }

  function traffic() {
    const rows = [
      [2, "N–S red", "#ff4d40"], [3, "N–S yellow", "#f5c431"], [4, "N–S green", "#4ce06a"],
      [5, "E–W red", "#ff4d40"], [6, "E–W yellow", "#f5c431"], [7, "E–W green", "#4ce06a"]
    ];
    let s = '<rect width="560" height="330" rx="12" fill="#f7faf8"/>' +
      board(20, 30, 150, 280, "Arduino Uno", "(powered by USB)") +
      '<rect x="40" y="238" width="40" height="30" rx="3" fill="#c9ced3" stroke="#5c6a60"/>' + tx(60, 282, "USB", 8.5, "#fff") +
      '<rect x="200" y="44" width="300" height="270" rx="8" fill="#fff" stroke="#c9d3cc" stroke-width="2"/>' + tx(350, 36, "Breadboard", 10) +
      '<rect x="470" y="52" width="16" height="254" rx="3" fill="#dbe7f6" stroke="#2f6fc4"/>' + tx(478, 324, "GND rail (−)", 9, "#2f6fc4") +
      tx(300, 66, "LED (long leg + on the left)", 8.5, "#5c6a60", "middle", 700) + tx(408, 66, "220 Ω resistor", 8.5, "#5c6a60", "middle", 700);
    rows.forEach(function (r, i) {
      const y = 88 + i * 30;
      s += pin(170, y, "Pin " + r[0], "left") + wire([[174, y], [290, y]], "#d6372e") +
        tx(208, y - 5, r[1], 8.5, "#163d24", "start") +
        '<circle cx="300" cy="' + y + '" r="9" fill="' + r[2] + '" stroke="#26292b" stroke-width="1.5"/>' + tx(286, y - 8, "+", 9, "#d6372e") +
        wire([[309, y], [393, y]], "#5c6a60") + resistor(393, y) + wire([[423, y], [478, y]], "#26292b");
    });
    s += pin(170, 266, "Pin 8", "left") + wire([[174, 266], [290, 266]], "#7a3fbf", true) +
      '<rect x="290" y="256" width="22" height="20" rx="3" fill="#2b2f33"/><circle cx="301" cy="266" r="6" fill="#d6372e"/>' +
      wire([[312, 266], [478, 266]], "#7a3fbf", true) + tx(208, 260, "optional button", 8.5, "#7a3fbf", "start") +
      pin(170, 294, "GND", "left") + wire([[174, 294], [478, 294]], "#26292b") + tx(330, 289, "black wire: board GND → GND rail", 8.5, "#26292b");
    return { title: "Wiring diagram: traffic lights", w: 560, h: 330, alt: "Wiring diagram. Arduino pins 2 through 7 each connect by a red wire to the long leg of one LED on the breadboard: pin 2 North-South red, pin 3 North-South yellow, pin 4 North-South green, pin 5 East-West red, pin 6 East-West yellow, pin 7 East-West green. Each LED's short leg goes through a 220 ohm resistor to the ground rail. A black wire connects the board's GND pin to the ground rail. An optional push button connects pin 8 to the ground rail.", svg: s };
  }

  function robot() {
    const P = { 2: 52, 3: 68, 5: 90, 6: 106, 7: 122, 8: 138, 9: 154, 10: 170, "5V": 204, GND: 222 };
    const L = { ENA: 70, IN1: 88, IN2: 106, IN3: 124, IN4: 142, ENB: 160 };
    let s = '<rect width="600" height="380" rx="12" fill="#f7faf8"/>' +
      board(20, 30, 140, 210, "Arduino Uno", "(USB power bank)");
    Object.keys(P).forEach(function (k) { s += pin(160, P[k], k.length < 3 ? "Pin " + k : k, "left"); });
    s += '<rect x="250" y="44" width="150" height="160" rx="8" fill="#b8342b" stroke="#7a1f19" stroke-width="2"/>' + tx(325, 66, "L298N", 12, "#fff") + tx(325, 80, "motor driver", 8.5, "#ffd9d4", "middle", 700) +
      '<rect x="300" y="96" width="40" height="34" fill="#26292b"/><path d="M300 103h40M300 110h40M300 117h40M300 124h40" stroke="#5c6a60"/>';
    Object.keys(L).forEach(function (k) { s += pin(250, L[k], k, "right"); });
    // Board pins → L298N inputs (each wire gets its own lane)
    [[5, "ENA", 176], [7, "IN1", 184], [8, "IN2", 192], [9, "IN3", 200], [10, "IN4", 208], [6, "ENB", 216]].forEach(function (c) {
      s += wire([[164, P[c[0]]], [c[2], P[c[0]]], [c[2], L[c[1]]], [246, L[c[1]]]], c[1].indexOf("EN") === 0 ? "#2f6fc4" : "#e0a400");
    });
    // Motor outputs
    s += pin(400, 92, "OUT1", "left") + pin(400, 108, "OUT2", "left") + pin(400, 144, "OUT3", "left") + pin(400, 160, "OUT4", "left") +
      wire([[404, 92], [470, 92], [470, 86]], "#d6372e") + wire([[404, 108], [470, 108], [470, 104]], "#26292b") +
      wire([[404, 144], [470, 144], [470, 150]], "#d6372e") + wire([[404, 160], [470, 160], [470, 168]], "#26292b") +
      '<rect x="470" y="78" width="60" height="34" rx="6" fill="#f5c431" stroke="#8a6d00"/>' + tx(500, 99, "LEFT motor", 9) +
      '<rect x="470" y="142" width="60" height="34" rx="6" fill="#f5c431" stroke="#8a6d00"/>' + tx(500, 163, "RIGHT motor", 9);
    // Power terminals
    s += pin(280, 204, "", "right") + pin(320, 204, "", "right") + pin(360, 204, "", "right") +
      tx(280, 222, "+12V", 8.5) + tx(320, 222, "GND", 8.5) + tx(360, 222, "5V (not used)", 8, "#5c6a60", "middle", 700) +
      '<rect x="250" y="290" width="120" height="44" rx="6" fill="#26292b"/>' + tx(310, 310, "4 × AA (6 V)", 10, "#fff") + tx(310, 325, "with on/off switch", 8.5, "#c9ced3", "middle", 700) +
      wire([[280, 208], [280, 290]], "#d6372e") + tx(266, 260, "+", 12, "#d6372e") +
      wire([[320, 208], [320, 290]], "#26292b") + tx(334, 260, "−", 12, "#26292b") +
      wire([[164, P.GND], [230, P.GND], [230, 244], [320, 244], [320, 250]], "#26292b") + tx(272, 240, "shared ground", 8.5, "#26292b");
    // Sensors: DO (signal) wires go to pins 2 and 3; VCC and GND are short labeled stubs
    function sensor(x, label) {
      return '<rect x="' + x + '" y="290" width="70" height="44" rx="5" fill="#1d4f91" stroke="#0f2f5a"/>' + tx(x + 35, 304, label, 8.5, "#fff") +
        '<circle cx="' + (x + 22) + '" cy="320" r="6" fill="#26292b" stroke="#9aa3ad"/><circle cx="' + (x + 48) + '" cy="320" r="6" fill="#f6f1e2" stroke="#9aa3ad"/>' +
        tx(x + 12, 350, "DO", 8) + tx(x + 35, 350, "GND", 8) + tx(x + 58, 350, "VCC", 8) +
        wire([[x + 35, 290], [x + 35, 280]], "#26292b") + tx(x + 35, 276, "GND", 7.5, "#26292b") +
        wire([[x + 58, 290], [x + 58, 268]], "#d6372e") + tx(x + 58, 264, "5V", 7.5, "#d6372e");
    }
    s += sensor(20, "LEFT sensor") + sensor(110, "RIGHT sensor") +
      wire([[32, 290], [32, 256], [12, 256], [12, 20], [168, 20], [168, P[2]], [164, P[2]]], "#2e7d4a") +
      wire([[122, 290], [122, 250], [6, 250], [6, 12], [172, 12], [172, P[3]], [164, P[3]]], "#43a267") +
      tx(172, 207, "→ sensor VCCs", 7.5, "#d6372e", "start") + tx(172, 236, "sensor GNDs", 7.5, "#26292b", "start");
    s += tx(420, 236, "Remove the ENA and ENB", 8.5, "#7a1f19") + tx(420, 248, "jumper caps before wiring.", 8.5, "#7a1f19") +
      tx(470, 300, "If a wheel spins backward,", 8.5) + tx(470, 312, "swap that motor's two wires.", 8.5) +
      tx(470, 336, "blue = speed  •  orange = direction", 8, "#5c6a60", "middle", 700) + tx(470, 348, "green = sensor signals", 8, "#5c6a60", "middle", 700);
    return { title: "Wiring diagram: line-following robot", w: 600, h: 380, alt: "Wiring diagram. Arduino pin 5 to L298N ENA, pin 7 to IN1, pin 8 to IN2, pin 9 to IN3, pin 10 to IN4, pin 6 to ENB. L298N OUT1 and OUT2 go to the left motor, OUT3 and OUT4 to the right motor. A 4 AA battery pack's plus wire goes to the L298N +12V terminal and its minus wire to the L298N GND terminal, which also connects to the Arduino GND. The left sensor's DO goes to pin 2 and the right sensor's DO to pin 3; both sensors' VCC go to 5V and GND to GND.", svg: s };
  }

  return { "smart-traffic-control": traffic(), "autonomous-navigation-robot": robot() };
})();

function stemWiring(id) {
  const w = STEM_WIRING[id];
  if (!w) return "";
  return '<figure class="st-wiring"><svg viewBox="0 0 ' + w.w + " " + w.h + '" role="img" aria-label="' + w.alt.replace(/"/g, "&quot;") + '">' + w.svg + "</svg>" +
    "<figcaption>" + w.title + ". Pin numbers match the wiring table and the sample code.</figcaption></figure>";
}
