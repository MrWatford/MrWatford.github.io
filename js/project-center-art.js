/* =========================================================
   Science Project Center — setup drawings
   One small animated drawing per project, keyed by the project's id
   in js/project-center-data.js. Each drawing is 320 × 180 with the
   table top at y = 140. Moving parts use the a-… classes in style.css
   (they move on hover and inside the project window).
   To add a drawing for a new project: add an entry to PROJECT_ART
   with alt (a short description) and draw (returns SVG shapes).
   ========================================================= */

const PROJECT_ART = (function () {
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
    "paper-towel-absorbency": {
      alt: "A paper towel square hangs from a clip and drips into a bowl of water. Rolls labeled A, B, and C and a kitchen scale sit nearby.",
      draw: function () {
        return WALL + TABLE +
          '<g><rect x="190" y="70" width="22" height="40" rx="3" fill="#fff" stroke="#c9d3cc"/><rect x="220" y="70" width="22" height="40" rx="3" fill="#fbf3e2" stroke="#c9d3cc"/><rect x="250" y="70" width="22" height="40" rx="3" fill="#eef6ff" stroke="#c9d3cc"/></g>' +
          t(201, 94, "A", 10) + t(231, 94, "B", 10) + t(261, 94, "C", 10) +
          '<path d="M40 30h110" stroke="#8a5a2b" stroke-width="4"/><path d="M60 30V140" stroke="#8a5a2b" stroke-width="4"/>' +
          '<rect x="104" y="27" width="8" height="12" fill="#f5c431"/>' +
          '<rect x="88" y="38" width="40" height="40" fill="#fff" stroke="#c9d3cc"/><g fill="#dfe6e2"><circle cx="96" cy="46" r="1.5"/><circle cx="108" cy="54" r="1.5"/><circle cx="120" cy="46" r="1.5"/><circle cx="100" cy="66" r="1.5"/><circle cx="116" cy="70" r="1.5"/></g>' +
          drop(102, 84, 0, 34) + drop(114, 84, 0.7, 34) +
          '<path d="M78 126h60a30 14 0 0 1-60 0z" fill="#8fcbec" stroke="#8fb6cf" stroke-width="2"/>' +
          scale(240, 140, "g") + timer(290, 120);
      }
    },
    "paper-airplane-wing-width": {
      alt: "A paper airplane glides over a hallway floor from a tape launch line toward a sticky note, with a tape measure along the floor.",
      draw: function () {
        return WALL + FLOOR +
          '<rect x="20" y="140" width="6" height="40" fill="#5aa6dd"/>' + t(23, 136, "launch", 7) +
          '<rect x="30" y="160" width="270" height="8" fill="#f5d76e"/>' +
          (function () { let s = ""; for (let i = 0; i <= 270; i += 27) s += '<path d="M' + (30 + i) + ' 160v4" stroke="#5c4a12"/>'; return s; })() +
          '<rect x="262" y="146" width="14" height="10" fill="#ffe27a" stroke="#d9a90f"/>' +
          '<path d="M40 70Q160 40 268 140" fill="none" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          anim("a-fly", '<path d="M30 74l34 6-34 6 6-6z" fill="#fff" stroke="#5c6a60" stroke-width="1.5"/><path d="M36 80l28 0" stroke="#5c6a60"/>', "--dx:230px;--dy:62px");
      }
    },
    "light-seedling-growth": {
      alt: "Three pots of seedlings sit under an LED lamp, labeled 4 hours, 8 hours, and 12 hours of light. A cardboard box waits to cover them.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M40 140V30h70" stroke="#5c6a60" stroke-width="5" fill="none"/><path d="M95 30h70l-10 14h-50z" fill="#2b2f33"/>' +
          anim("a-pulse", '<path d="M105 44h50l40 90H65z" fill="#fff3c4" opacity=".55"/>') +
          pot(90, 140) + plant(90, 113, 26) + pot(130, 140) + plant(130, 113, 26, 0.4) + pot(170, 140) + plant(170, 113, 26, 0.8) +
          t(90, 158, "4 hr", 8, "#fff") + t(130, 158, "8 hr", 8, "#fff") + t(170, 158, "12 hr", 8, "#fff") +
          '<path d="M230 140v-46h60v46z" fill="#c8a06a"/><path d="M230 94l10-12h60l-10 12z" fill="#dcb47e"/>' + t(260, 120, "dark box", 8);
      }
    },
    "water-seed-germination": {
      alt: "Five zip-top bags with seeds on damp paper towels, labeled 0, 5, 10, 20, and 30 milliliters of water. The seeds are checked each day for tiny roots.",
      draw: function () {
        return WALL + TABLE +
          bag(40, 130, "0 mL", 3) + bag(100, 130, "5 mL", 3, 0.3) + bag(160, 130, "10 mL", 3, 0.6) + bag(220, 130, "20 mL", 3, 0.9) + bag(280, 130, "30 mL", 3, 1.2) +
          '<rect x="140" y="40" width="40" height="8" rx="2" fill="#9aa3ad"/><ellipse cx="135" cy="44" rx="10" ry="6" fill="#d9e6ef" stroke="#9aa3ad"/>' + t(160, 36, "5 mL spoon", 8);
      }
    },
    "ramp-height-toy-car": {
      alt: "A toy car rolls down a board propped on a stack of books and across the floor next to a tape measure.",
      draw: function () {
        return WALL + FLOOR + books(40, 140, 6) +
          '<path d="M24 86L150 140" stroke="#a86f38" stroke-width="6" stroke-linecap="round"/>' +
          ruler(10, 140, 54, true) +
          '<rect x="150" y="164" width="160" height="8" fill="#f5d76e"/>' +
          anim("a-roll", '<rect x="146" y="128" width="24" height="9" rx="3" fill="#c6362c"/><rect x="151" y="123" width="12" height="6" rx="2" fill="#e8746b"/><circle cx="151" cy="138" r="3.5" fill="#26292b"/><circle cx="165" cy="138" r="3.5" fill="#26292b"/>', "--dx:120px");
      }
    },
    "ice-cube-insulation": {
      alt: "Five cups of ice side by side: one wrapped in foil, one in a sock, one in bubble wrap, one in newspaper, and one unwrapped. Each cup is checked for meltwater after the same time.",
      draw: function () {
        const cups = [[40, "#c7ccd1", "foil"], [95, "#c6362c", "sock"], [150, "#e6f2fb", "bubble"], [205, "#d9d4c6", "paper"]];
        let s = WALL + TABLE;
        cups.forEach(function (c) {
          s += '<path d="M' + (c[0] - 20) + ' 82h40l-5 58h-30z" fill="' + c[1] + '" stroke="#8a9199"/>';
          if (c[2] === "bubble") s += '<g fill="#fff" stroke="#9cc7e0"><circle cx="' + (c[0] - 8) + '" cy="96" r="4"/><circle cx="' + (c[0] + 6) + '" cy="104" r="4"/><circle cx="' + (c[0] - 4) + '" cy="118" r="4"/><circle cx="' + (c[0] + 8) + '" cy="126" r="4"/></g>';
          if (c[2] === "paper") s += '<path d="M' + (c[0] - 14) + " 96h28M" + (c[0] - 13) + " 106h26M" + (c[0] - 12) + " 116h24M" + (c[0] - 11) + ' 126h22" stroke="#8a8270"/>';
          s += t(c[0], 160, c[2], 8, "#fff");
        });
        s += cup(265, 140, 40, 58, 0.2) + anim("a-melt", iceCube(252, 104, 14) + iceCube(266, 110, 14) + iceCube(258, 118, 14)) + t(265, 160, "unwrapped", 8, "#fff");
        return s;
      }
    },
    "water-temperature-dissolving": {
      alt: "Three clear cups of water labeled cool, room, and warm, each with a thermometer. A spoon stirs sugar in one cup and a timer runs.",
      draw: function () {
        let s = WALL + TABLE;
        [[70, "cool", "#bfe3f7"], [150, "room", "#cfe8f3"], [230, "warm", "#f6dccf"]].forEach(function (c, i) {
          s += cup(c[0], 140, 48, 60, 0.75, c[2]) + thermo(c[0] + 16, 128, 56, 0.5) + t(c[0], 160, c[1], 9, "#fff");
          s += anim("a-fade", '<g fill="#fff"><circle cx="' + (c[0] - 8) + '" cy="134" r="1.6"/><circle cx="' + (c[0] - 2) + '" cy="135" r="1.6"/><circle cx="' + (c[0] + 4) + '" cy="134" r="1.6"/><circle cx="' + c[0] + '" cy="132" r="1.6"/></g>', "animation-delay:" + i * 0.3 + "s");
        });
        s += anim("a-stir", '<path d="M150 50L146 128" stroke="#9aa3ad" stroke-width="3" stroke-linecap="round"/><ellipse cx="145" cy="130" rx="5" ry="3" fill="#9aa3ad"/>') + timer(290, 60);
        return s;
      }
    },
    "surface-color-warming": {
      alt: "Cups of water wrapped in white, black, red, and blue paper sit in sunlight, each with a thermometer. The temperature of each cup is recorded every 10 minutes.",
      draw: function () {
        let s = OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(40, 38);
        [[110, "#fff"], [160, "#26292b"], [210, "#c6362c"], [260, "#2f6fc4"]].forEach(function (c, i) {
          s += '<path d="M' + (c[0] - 18) + ' 92h36l-4 48h-28z" fill="' + c[1] + '" stroke="#8a9199"/>' + thermo(c[0], 98, 30, 0.5);
        });
        return s;
      }
    },
    "pendulum-length": {
      alt: "A string with metal washers hangs from a pencil taped to a table edge and swings back and forth. A protractor and stopwatch are nearby.",
      draw: function () {
        return WALL + '<rect x="0" y="22" width="120" height="12" fill="#c98a4b"/><rect x="0" y="22" width="120" height="3" fill="#26292b"/>' +
          '<rect x="108" y="20" width="40" height="5" rx="2" fill="#f5c431"/>' +
          '<path d="M128 26a26 26 0 0 0 0 0" /><path d="M110 38a20 20 0 0 0 36 0" fill="#fff" fill-opacity=".6" stroke="#9aa3ad"/>' +
          anim("a-swing", '<path d="M128 26V132" stroke="#5c6a60" stroke-width="1.5"/><circle cx="128" cy="138" r="8" fill="#9aa3ad" stroke="#5c6a60" stroke-width="2"/><circle cx="128" cy="138" r="3" fill="#eef5ef"/>') +
          timer(250, 90) + t(250, 120, "10 swings", 9);
      }
    },
    "soil-drainage": {
      alt: "Three cut plastic bottles act as funnels holding sand, potting soil, and clay soil. Water drips through into the bottoms.",
      draw: function () {
        let s = WALL + TABLE;
        [[70, "#e3c98f", "sand"], [160, "#5b3a23", "potting"], [250, "#a0522d", "clay"]].forEach(function (c, i) {
          s += bottleFunnel(c[0], 140, [[c[1], 30]]) + drop(c[0], 96, i * 0.5, 30) +
            anim("a-fill", '<rect x="' + (c[0] - 17) + '" y="128" width="34" height="11" fill="#8fcbec" opacity=".85"/>', "animation-delay:" + i * 0.5 + "s") +
            t(c[0], 160, c[2], 9, "#fff");
        });
        return s;
      }
    },
    "rubber-band-pitch": {
      alt: "A rubber band stretched around an open box with a pencil bridge under it. The band vibrates and music notes float up toward a tuner.",
      draw: function () {
        return WALL + TABLE + '<path d="M40 140v-40h220v40z" fill="#c8a06a"/><path d="M40 100l16-14h220l-16 14z" fill="#dcb47e"/>' +
          '<rect x="160" y="88" width="8" height="12" fill="#f5c431"/>' +
          '<path d="M40 100H160" stroke="#d6372e" stroke-width="2"/>' +
          anim("a-vib", '<path d="M168 98Q214 92 260 98" stroke="#d6372e" stroke-width="2.5" fill="none"/>') +
          anim("a-rise", t(210, 78, "♪", 16, "#2f6fc4")) + anim("a-rise", t(232, 74, "♫", 16, "#2f6fc4"), "animation-delay:1.1s") +
          '<rect x="276" y="44" width="30" height="50" rx="5" fill="#2b2f33"/><rect x="280" y="50" width="22" height="20" fill="#7cf08c"/>' + t(291, 64, "Hz", 8, "#163d24") + ruler(170, 128, 90);
      }
    },
    "drops-on-a-penny": {
      alt: "A dropper releases drops onto a penny on a plate, where water forms a dome. Cups labeled 0, 1, 2, and 4 drops of soap wait nearby.",
      draw: function () {
        let s = WALL + TABLE + '<ellipse cx="110" cy="138" rx="48" ry="7" fill="#fff" stroke="#c9d3cc"/>' +
          '<ellipse cx="110" cy="134" rx="16" ry="4" fill="#c87533"/><path d="M95 134q15-14 30 0z" fill="#8fcbec" opacity=".8"/>' +
          '<path d="M106 30h8v40l-4 8-4-8z" fill="#e6f2fb" stroke="#8fb6cf"/><rect x="103" y="18" width="14" height="14" rx="5" fill="#d6372e"/>' +
          drop(110, 84, 0, 40);
        [["0", 200], ["1", 230], ["2", 260], ["4", 290]].forEach(function (c) { s += cup(c[1], 140, 24, 30, 0.6, "#cfe8f3") + t(c[1], 158, c[0], 9, "#fff"); });
        return s + t(250, 96, "drops of soap", 8);
      }
    },
    "salt-seed-germination": {
      alt: "Seed bags labeled 0, one quarter, one half, and 1 teaspoon of salt, next to cups of salt water and a salt shaker.",
      draw: function () {
        return WALL + TABLE + bag(45, 130, "0 tsp", 3) + bag(110, 130, "¼ tsp", 3, 0.3) + bag(175, 130, "½ tsp", 3, 0.6) + bag(240, 130, "1 tsp", 3, 0.9) +
          '<rect x="278" y="62" width="22" height="34" rx="6" fill="#fff" stroke="#9aa3ad"/><rect x="278" y="56" width="22" height="10" rx="3" fill="#9aa3ad"/>' + t(289, 84, "SALT", 6.5) +
          anim("a-drip", '<g fill="#fff" stroke="#9aa3ad" stroke-width=".5"><rect x="286" y="100" width="2" height="2"/><rect x="290" y="104" width="2" height="2"/></g>', "--dy:24px");
      }
    },
    "soil-type-plant-growth": {
      alt: "Three groups of bean plants grow in pots of different soils: dark potting mix, tan sandy soil, and reddish clay soil, next to a sunny window.",
      draw: function () {
        let s = WALL + TABLE + '<rect x="250" y="20" width="60" height="70" fill="#dff1fb" stroke="#fff" stroke-width="5"/><path d="M280 20v70M250 55h60" stroke="#fff" stroke-width="4"/>';
        [[40, "#3b2414", 26], [72, "#3b2414", 26], [120, "#d9bf82", 26], [152, "#d9bf82", 26], [200, "#a0522d", 26], [232, "#a0522d", 26]].forEach(function (p, i) {
          s += pot(p[0], 140, p[1]) + plant(p[0], 113, p[2], i * 0.3);
        });
        return s + t(56, 158, "potting mix", 8, "#fff") + t(136, 158, "sandy", 8, "#fff") + t(216, 158, "clay", 8, "#fff");
      }
    },
    "water-filter-materials": {
      alt: "Cloudy brown water is poured into a bottle funnel filled with layers of gravel, sand, and charcoal. Clearer water drips into a cup in front of a card with an X. A sign says do not drink.",
      draw: function () {
        return WALL + TABLE + '<path d="M50 40h34v40H50z" fill="#b08a5a" opacity=".85"/><path d="M50 40h34v40H50zM84 48h8v20h-8" fill="none" stroke="#8fb6cf" stroke-width="2"/>' +
          '<path d="M92 56q14 0 18 14" stroke="#b08a5a" stroke-width="4" fill="none"/>' +
          bottleFunnel(125, 140, [["#9a9a9a", 10], ["#e3c98f", 12], ["#2b2f33", 10], ["#fff", 6]]) +
          drop(125, 92, 0, 30, "#bfe3f7") +
          '<rect x="190" y="70" width="44" height="56" fill="#fff" stroke="#c9d3cc"/><path d="M200 82l24 32M224 82l-24 32" stroke="#26292b" stroke-width="5"/>' + cup(212, 140, 34, 40, 0.5, "#e2f1fa") +
          '<rect x="252" y="60" width="56" height="34" rx="4" fill="#c6362c"/>' + t(280, 76, "DO NOT", 8, "#fff") + t(280, 87, "DRINK", 8, "#fff");
      }
    },
    "electromagnet-coils": {
      alt: "A large nail wrapped in copper wire connects to a battery. Paper clips cling to the tip of the nail above a pile of clips.",
      draw: function () {
        let coil = "";
        for (let i = 0; i < 9; i++) coil += '<ellipse cx="' + (110 + i * 9) + '" cy="80" rx="3.5" ry="11" fill="none" stroke="#c87533" stroke-width="3"/>';
        return WALL + TABLE + battery(50, 140) + '<path d="M50 102V80h60M190 80h20v30H60v-6" fill="none" stroke="#c87533" stroke-width="2.5"/>' +
          '<path d="M100 76h110l14 4-14 4H100z" fill="#9aa3ad" stroke="#5c6a60"/><rect x="96" y="72" width="6" height="16" fill="#5c6a60"/>' + coil +
          '<g fill="none" stroke="#9aa3ad" stroke-width="2"><rect x="222" y="84" width="6" height="14" rx="3"/><rect x="224" y="96" width="6" height="14" rx="3"/><rect x="219" y="108" width="6" height="14" rx="3"/></g>' +
          anim("a-pulse", '<g stroke="#f5c431" stroke-width="2" stroke-linecap="round"><path d="M232 70l6-6M236 80h8M232 90l6 6"/></g>') +
          '<g fill="none" stroke="#9aa3ad" stroke-width="2"><rect x="200" y="132" width="14" height="6" rx="3"/><rect x="214" y="130" width="14" height="6" rx="3"/><rect x="228" y="133" width="14" height="6" rx="3"/><rect x="210" y="126" width="14" height="6" rx="3"/></g>';
      }
    },
    "fruit-battery": {
      alt: "A lemon with a zinc nail and a copper strip pushed into it, connected by red and black wires to a multimeter. An orange and an apple wait their turn.",
      draw: function () {
        return WALL + TABLE + '<ellipse cx="110" cy="116" rx="46" ry="28" fill="#f5d431" stroke="#d9b40f" stroke-width="2"/><ellipse cx="62" cy="116" rx="5" ry="4" fill="#d9b40f"/>' +
          '<rect x="94" y="70" width="4" height="34" fill="#9aa3ad"/><rect x="122" y="70" width="6" height="34" fill="#c87533"/>' +
          t(82, 68, "zinc", 8) + t(144, 68, "copper", 8) +
          '<path d="M125 72C160 40 200 50 220 96" fill="none" stroke="#d6372e" stroke-width="2.5"/><path d="M96 72C130 20 210 30 232 96" fill="none" stroke="#26292b" stroke-width="2.5"/>' +
          meter(226, 140, "_ . _ V") + '<circle cx="280" cy="128" r="12" fill="#f79a2f"/><circle cx="302" cy="128" r="11" fill="#d6372e"/>';
      }
    },
    "paper-bridge-strength": {
      alt: "A folded zigzag paper bridge spans the gap between two stacks of books. A small cup on the bridge fills with pennies.",
      draw: function () {
        let zig = "M70 86";
        for (let i = 0; i < 18; i++) zig += "l10 " + (i % 2 ? -8 : 8);
        return WALL + TABLE + books(70, 140, 6) + books(250, 140, 6) +
          '<path d="' + zig + '" fill="none" stroke="#9aa3ad" stroke-width="2"/><path d="M52 86h216" stroke="#c9d3cc" stroke-width="1.5"/>' +
          '<path d="M148 62h24l-3 22h-18z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
          anim("a-drip", '<ellipse cx="160" cy="44" rx="6" ry="2.5" fill="#c87533" stroke="#9a5525"/>', "--dy:30px") +
          anim("a-drip", '<ellipse cx="157" cy="44" rx="6" ry="2.5" fill="#c87533" stroke="#9a5525"/>', "--dy:30px;animation-delay:.7s") +
          '<path d="M88 108h144" stroke="#26292b" stroke-dasharray="3 3"/>' + t(160, 122, "20 cm gap", 9);
      }
    },
    "parachute-size": {
      alt: "A small plastic parachute carrying metal washers floats down beside a wall with a tape mark at 2 meters. A stopwatch times the fall.",
      draw: function () {
        return WALL + FLOOR + '<rect x="40" y="20" width="16" height="3" fill="#5aa6dd"/>' + t(48, 16, "2 m", 9) + ruler(30, 140, 118, true) +
          anim("a-fall", '<path d="M110 30q30-24 60 0z" fill="#e8462e"/><path d="M110 30l26 34M170 30l-26 34M124 26l12 38M156 26l-12 38" stroke="#5c6a60" stroke-width="1"/><circle cx="140" cy="68" r="5" fill="#9aa3ad" stroke="#5c6a60" stroke-width="1.5"/>', "--dy:64px") +
          timer(250, 80);
      }
    },
    "salt-ice-melting": {
      alt: "Bowls of ice cubes get different amounts of salt from a shaker. Meltwater collects in the bowls next to a kitchen scale.",
      draw: function () {
        let s = WALL + TABLE;
        [[50, "0 g"], [115, "2 g"], [180, "4 g"], [245, "8 g"]].forEach(function (b, i) {
          s += '<path d="M' + (b[0] - 26) + ' 118h52a26 22 0 0 1-52 0z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/>' +
            anim("a-melt", iceCube(b[0] - 14, 104, 12) + iceCube(b[0], 106, 12) + iceCube(b[0] - 6, 96, 12), "animation-delay:" + i * 0.4 + "s") +
            t(b[0], 156, b[1], 9, "#fff");
        });
        return s + '<rect x="160" y="40" width="20" height="30" rx="6" fill="#fff" stroke="#9aa3ad"/><rect x="160" y="34" width="20" height="9" rx="3" fill="#9aa3ad"/>' + t(170, 60, "SALT", 6) +
          anim("a-drip", '<g fill="#fff" stroke="#9aa3ad" stroke-width=".5"><rect x="166" y="76" width="2" height="2"/><rect x="172" y="80" width="2" height="2"/></g>', "--dy:20px") + scale(295, 140, "g");
      }
    },
    "evaporation-surface-area": {
      alt: "A narrow cup, a medium bowl, and a wide pan each hold the same amount of water. Wavy lines show water evaporating, and each container is weighed daily.",
      draw: function () {
        return WALL + TABLE + cup(60, 140, 30, 60, 0.75) + vapor(60, 92, 0) +
          '<path d="M110 110h70l-8 30h-54z" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/><path d="M114 120h62l-5 20h-52z" fill="#8fcbec"/>' + vapor(135, 112, 0.4) + vapor(155, 112, 1.2) +
          '<path d="M200 126h110l-4 14H204z" fill="#8fcbec" stroke="#8fb6cf" stroke-width="2"/>' + vapor(240, 122, 0.2) + vapor(275, 122, 1.0) +
          t(60, 160, "narrow", 8, "#fff") + t(145, 160, "medium", 8, "#fff") + t(255, 160, "wide", 8, "#fff");
      }
    },
    "crystal-growth-cooling": {
      alt: "Three cups of Epsom salt solution cooling in a refrigerator, on a counter, and wrapped in a towel. Needle-shaped crystals grow inside.",
      draw: function () {
        function crystals(x, d, y) {
          y = y || 136;
          return anim("a-grow", '<g stroke="#4f84c9" stroke-width="2.5" stroke-linecap="round"><path d="M' + (x - 8) + " " + y + "l-4-16M" + x + " " + y + "v-20M" + (x + 8) + " " + y + "l5-14M" + (x - 3) + " " + y + 'l-8-10"/></g>', "animation-delay:" + d + "s");
        }
        return WALL + TABLE + '<rect x="20" y="40" width="70" height="100" rx="6" fill="#e9edf0" stroke="#9aa3ad" stroke-width="2"/>' + t(55, 56, "❄ fridge", 9) +
          cup(55, 140, 34, 40, 0.75, "#d6ecf7") + crystals(55, 0) +
          cup(160, 140, 34, 40, 0.75, "#d6ecf7") + crystals(160, 0.6) + t(160, 160, "counter", 8, "#fff") +
          cup(260, 138, 30, 40, 0.75, "#d6ecf7") + crystals(260, 1.2, 134) + '<path d="M236 112h48v28h-48z" fill="#e8746b" opacity=".92"/><path d="M236 120h48M236 130h48" stroke="#c6362c"/>' + t(260, 160, "wrapped", 8, "#fff");
      }
    },
    "balloon-rocket-payload": {
      alt: "A balloon taped to a straw zooms along a string stretched between two chairs, carrying paper clips hanging underneath.",
      draw: function () {
        return WALL + FLOOR + chair(30, 140) + chair(290, 140) + '<path d="M30 60H290" stroke="#5c6a60" stroke-width="1.5"/>' +
          anim("a-roll", '<rect x="44" y="57" width="34" height="5" fill="#fff" stroke="#9aa3ad"/><ellipse cx="62" cy="74" rx="24" ry="13" fill="#e8462e"/><path d="M38 74l-6-3v6z" fill="#c6362c"/>' +
            '<g fill="none" stroke="#9aa3ad" stroke-width="1.5"><rect x="58" y="86" width="4" height="9" rx="2"/><rect x="65" y="86" width="4" height="9" rx="2"/></g>', "--dx:180px");
      }
    },
    "wind-evaporation": {
      alt: "A fan blows across three shallow dishes of water on a tray one meter away. Water vapor drifts away from the dishes.",
      draw: function () {
        let s = WALL + TABLE + fan(50, 140) + '<path d="M80 154h120" stroke="#fff" stroke-dasharray="4 3"/>' + t(140, 168, "1 m", 9, "#fff");
        [170, 225, 280].forEach(function (x, i) {
          s += '<path d="M' + (x - 24) + ' 128h48l-4 12h-40z" fill="#8fcbec" stroke="#8fb6cf" stroke-width="2"/>' +
            anim("a-blow", '<path d="M' + (x - 10) + " 122c4-4 10-4 14 0s10 4 14 0" + '" fill="none" stroke="#7fb8dc" stroke-width="2"/>', "animation-delay:" + i * 0.5 + "s");
        });
        return s + anim("a-blow", '<path d="M86 80h40M90 92h30M86 104h40" stroke="#9aa3ad" stroke-width="2" stroke-linecap="round"/>');
      }
    },
    "solar-panel-angle": {
      alt: "A small solar panel on a cardboard stand tilts to different angles toward the sun, wired to a resistor and a multimeter.",
      draw: function () {
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(270, 36) +
          '<path d="M60 140h60" stroke="#8a5a2b" stroke-width="5"/>' +
          anim("a-tilt", '<g><rect x="60" y="124" width="70" height="14" fill="#1f3c74" stroke="#9aa3ad" stroke-width="2"/><path d="M77 124v14M95 124v14M112 124v14" stroke="#5aa6dd"/></g>') +
          '<path d="M60 140a30 30 0 0 1 30-30" fill="none" stroke="#9aa3ad" stroke-dasharray="3 3"/>' +
          '<path d="M128 138C160 150 170 150 196 134" fill="none" stroke="#d6372e" stroke-width="2"/><rect x="150" y="142" width="16" height="6" rx="2" fill="#c8a06a"/>' + meter(214, 140, "_._ V");
      }
    },
    "wind-turbine-blades": {
      alt: "A fan blows on a model wind turbine with four cardstock blades on a small motor. Wires run from the motor to a multimeter.",
      draw: function () {
        return WALL + TABLE + fan(50, 140) +
          '<rect x="176" y="70" width="8" height="70" fill="#8a5a2b"/><rect x="164" y="134" width="32" height="6" fill="#8a5a2b"/><rect x="170" y="60" width="20" height="14" rx="3" fill="#9aa3ad"/>' +
          '<g transform="translate(166 67)">' + anim("a-spin", '<g fill="#f5c431" stroke="#c99a14"><rect x="-4" y="-34" width="8" height="30" rx="2"/><rect x="-4" y="4" width="8" height="30" rx="2"/><rect x="-34" y="-4" width="30" height="8" rx="2"/><rect x="4" y="-4" width="30" height="8" rx="2"/></g><circle r="5" fill="#7a4b2a"/>') + "</g>" +
          '<path d="M190 66C230 70 240 100 250 104" fill="none" stroke="#d6372e" stroke-width="2"/>' + meter(266, 140, "_._ V");
      }
    },
    "earthquake-model-buildings": {
      alt: "Three straw model buildings on a shake table: one with no braces, one with some diagonal braces, and one fully braced. The table shakes side to side.",
      draw: function () {
        return WALL + TABLE + '<rect x="40" y="132" width="240" height="8" rx="2" fill="#5c6a60"/>' +
          '<g fill="#5aa6dd"><circle cx="70" cy="137" r="3"/><circle cx="130" cy="137" r="3"/><circle cx="190" cy="137" r="3"/><circle cx="250" cy="137" r="3"/></g>' +
          anim("a-shake", '<rect x="50" y="122" width="220" height="10" rx="2" fill="#c8a06a"/>' + frame(90, 122, 0) + frame(160, 122, 1) + frame(230, 122, 2)) +
          t(90, 160, "no braces", 8, "#fff") + t(160, 160, "some braces", 8, "#fff") + t(230, 160, "all braced", 8, "#fff");
      }
    },
    "soil-erosion-ground-cover": {
      alt: "Three tilted trays of soil, one bare, one covered in mulch, and one with grass, get the same rain from a sprinkler bottle. Muddy runoff drains into cups.",
      draw: function () {
        let s = WALL + TABLE;
        [[60, "#7a4b2a", "bare"], [160, "#b5803f", "mulch"], [260, "#4f9a4a", "grass"]].forEach(function (c, i) {
          s += '<path d="M' + (c[0] - 40) + " 104L" + (c[0] + 34) + " 120v6L" + (c[0] - 40) + ' 110z" fill="#9aa3ad"/>' +
            '<path d="M' + (c[0] - 40) + " 98L" + (c[0] + 34) + " 114v6L" + (c[0] - 40) + ' 104z" fill="' + c[1] + '"/>' +
            (c[2] === "grass" ? '<path d="M' + (c[0] - 36) + " 98l2-6 2 6M" + (c[0] - 20) + " 102l2-6 2 6M" + (c[0] - 4) + " 106l2-6 2 6M" + (c[0] + 12) + " 109l2-6 2 6M" + (c[0] + 26) + ' 112l2-6 2 6" stroke="#2f7a35" fill="none"/>' : "") +
            cup(c[0] + 38, 140, 18, 16, 0.5, "#b8a07e") +
            drop(c[0] - 20, 56, i * 0.3, 40) + drop(c[0], 56, 0.6 + i * 0.3, 44) + t(c[0], 160, c[2], 8, "#fff");
        });
        return s;
      }
    },
    "automated-plant-watering": {
      alt: "Two potted plants: one gets water through a tube from a small pump when its moisture sensor says the soil is dry, and the other is watered by hand at 8 a.m. The electronics sit in a protective box.",
      draw: function () {
        return WALL + TABLE + pot(80, 140) + plant(80, 113, 30) + '<rect x="90" y="96" width="4" height="22" fill="#2e7d4a"/>' + t(80, 160, "sensor", 8, "#fff") +
          '<rect x="140" y="104" width="34" height="36" rx="3" fill="#cfe8f3" stroke="#8fb6cf" stroke-width="2"/><rect x="142" y="116" width="30" height="22" fill="#8fcbec"/>' + t(157, 98, "water", 8) +
          '<path d="M157 114V80H78v14" fill="none" stroke="#5aa6dd" stroke-width="3"/>' + drop(78, 102, 0, 10) +
          '<rect x="190" y="70" width="44" height="30" rx="4" fill="#e6f2fb" stroke="#9aa3ad" stroke-width="2"/><rect x="198" y="78" width="28" height="14" fill="#2e7d4a"/>' + t(212, 110, "kit in box", 8) +
          '<path d="M92 96C120 60 180 60 200 72" fill="none" stroke="#26292b" stroke-width="1.5" stroke-dasharray="3 2"/>' +
          pot(270, 140) + plant(270, 113, 28, 0.5) + t(270, 160, "8 a.m.", 8, "#fff");
      }
    },
    "solar-oven-insulation": {
      alt: "A pizza-box solar oven with a foil reflector flap, a plastic window, black paper inside, and a thermometer sits in the sun. Heat shimmers above it.",
      draw: function () {
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(270, 36) +
          '<path d="M70 140l20-24h140l20 24z" fill="#c8a06a"/><path d="M90 116h140l-14-6H104z" fill="#b08a5a"/>' +
          '<path d="M104 110L120 56h120l-24 54z" fill="#d9dee3" stroke="#9aa3ad" stroke-width="2"/>' +
          anim("a-pulse", '<path d="M246 52L180 100M260 64L196 104" stroke="#f5c431" stroke-width="2.5" stroke-dasharray="5 4"/>') +
          '<path d="M98 132l14-14h96l14 14z" fill="#26292b" opacity=".85"/><path d="M98 132l14-14h96l14 14z" fill="#dff1fb" opacity=".35"/>' +
          thermo(160, 130, 18, 0.7) + heat(140, 112, 0) + heat(180, 112, 0.9);
      }
    },
    "water-wheel": {
      alt: "Water pours from a bottle onto a paddle wheel, which spins and winds a string to lift a small cup of washers.",
      draw: function () {
        let paddles = "";
        for (let i = 0; i < 8; i++) paddles += '<rect x="-3" y="-34" width="6" height="14" fill="#5aa6dd" transform="rotate(' + i * 45 + ')"/>';
        return WALL + TABLE + '<rect x="70" y="20" width="30" height="40" rx="4" fill="#cfe8f3" stroke="#8fb6cf" stroke-width="2"/>' +
          '<path d="M100 52q20 0 22 26" stroke="#4a9fd8" stroke-width="5" fill="none"/>' +
          '<path d="M100 134V96M180 134V96" stroke="#8a5a2b" stroke-width="5"/><rect x="60" y="130" width="160" height="10" fill="#8fcbec" opacity=".8"/>' +
          '<g transform="translate(140 96)">' + anim("a-spin-slow", '<circle r="24" fill="#fff" stroke="#9aa3ad" stroke-width="2"/>' + paddles) + '<circle r="4" fill="#7a4b2a"/></g>' +
          '<path d="M100 96H240" stroke="#7a4b2a" stroke-width="3"/>' +
          anim("a-lift", '<path d="M240 96v26" stroke="#5c6a60"/><path d="M230 122h20l-3 14h-14z" fill="#fff" stroke="#9aa3ad"/>') + t(268, 112, "lifts", 8);
      }
    },
    "model-house-insulation": {
      alt: "Shoebox model houses with roofs, one cut open to show insulation lining and a capped bottle of warm water inside with a thermometer probe. The water temperature is recorded every 10 minutes.",
      draw: function () {
        function house(x, lined) {
          return '<path d="M' + (x - 34) + " 140v-46h68v46z" + '" fill="#c8a06a"/><path d="M' + (x - 40) + " 94l40-26 40 26z" + '" fill="#a8552c"/>' +
            '<path d="M' + (x - 26) + " 134v-34h52v34z" + '" fill="' + (lined ? "#f2d9e6" : "#efe6d6") + '"/>' +
            (lined ? '<path d="M' + (x - 26) + " 108h52M" + (x - 26) + " 118h52M" + (x - 26) + ' 128h52" stroke="#d9a6c0"/>' : "") +
            '<rect x="' + (x - 7) + '" y="106" width="14" height="28" rx="4" fill="#8fcbec" stroke="#5aa6dd"/><path d="M' + x + " 106V64" + '" stroke="#26292b" stroke-width="1.5"/>';
        }
        return WALL + TABLE + house(90, false) + house(220, true) +
          '<rect x="250" y="40" width="30" height="20" rx="3" fill="#2b2f33"/>' + t(265, 54, "°C", 9, "#7cf08c") + '<path d="M220 64C230 50 240 50 250 50" fill="none" stroke="#26292b" stroke-width="1.5"/>' +
          t(90, 160, "no insulation", 8, "#fff") + t(220, 160, "insulated", 8, "#fff");
      }
    },
    "cantilever-beam": {
      alt: "A folded paper beam sticks out from the edge of a table, held down by heavy books. A cup of pennies hangs from its tip, and an upright ruler measures how much it bends.",
      draw: function () {
        return WALL + '<rect x="0" y="80" width="130" height="100" fill="#c98a4b"/><rect x="0" y="80" width="130" height="6" fill="#26292b"/>' + books(70, 80, 3) +
          anim("a-bend", '<path d="M40 74h170v6H40z" fill="#fff" stroke="#9aa3ad"/><path d="M206 80v12" stroke="#5c6a60"/><path d="M196 92h20l-3 16h-14z" fill="#fff" stroke="#9aa3ad"/><ellipse cx="206" cy="96" rx="7" ry="2" fill="#c87533"/>') +
          ruler(240, 160, 110, true) + '<path d="M210 77h28" stroke="#d6372e" stroke-dasharray="3 2"/>';
      }
    },
    "sound-reducing-materials": {
      alt: "A small speaker sits inside a box lined with foam. Sound waves spread out toward a phone with a sound meter app 50 centimeters away.",
      draw: function () {
        let foam = "";
        for (let i = 0; i < 6; i++) foam += '<path d="M' + (52 + i * 14) + " 74q7-8 14 0" + '" fill="none" stroke="#7a4b9a" stroke-width="3"/>';
        return WALL + TABLE + '<path d="M40 140V68h110v72z" fill="#c8a06a"/><path d="M48 132V76h94v56z" fill="#cdb6dd"/>' + foam +
          '<rect x="80" y="100" width="30" height="32" rx="4" fill="#2b2f33"/><circle cx="95" cy="116" r="9" fill="#5c6a60"/>' +
          anim("a-wave", '<path d="M160 96a24 24 0 0 1 0 36" fill="none" stroke="#2f6fc4" stroke-width="2.5"/>') +
          anim("a-wave", '<path d="M176 88a36 36 0 0 1 0 52" fill="none" stroke="#2f6fc4" stroke-width="2.5"/>', "animation-delay:.4s") +
          '<rect x="252" y="84" width="34" height="56" rx="5" fill="#2b2f33"/><rect x="256" y="90" width="26" height="40" fill="#cfe6d6"/>' + t(269, 112, "dB", 9) +
          '<path d="M150 154h100" stroke="#fff" stroke-dasharray="4 3"/>' + t(200, 168, "50 cm", 8, "#fff");
      }
    },
    "water-storage-temperature": {
      alt: "Four identical clear boxes in the sun hold bottles; some bottles are filled with water and some are empty. A thermometer probe hangs in each box.",
      draw: function () {
        let s = OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(290, 30);
        [[50, 0], [118, 1], [186, 2], [254, 4]].forEach(function (b) {
          s += '<rect x="' + (b[0] - 30) + '" y="92" width="60" height="48" rx="4" fill="#fff" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/>';
          for (let i = 0; i < 4; i++) {
            s += '<rect x="' + (b[0] - 24 + i * 12) + '" y="112" width="9" height="26" rx="3" fill="' + (i < b[1] ? "#5aa6dd" : "#fff") + '" stroke="#8fb6cf"/>';
          }
          s += '<path d="M' + b[0] + ' 92v12" stroke="#26292b"/><circle cx="' + b[0] + '" cy="105" r="2" fill="#d6372e"/>' + t(b[0], 158, b[1] * 500 + " mL", 8, "#163d24");
        });
        return s;
      }
    },
    "series-parallel-circuits": {
      alt: "Two circuit boards side by side: two bulbs connected in a single loop (series) and two bulbs on separate branches (parallel), each with a battery pack and an ammeter.",
      draw: function () {
        return WALL + TABLE + '<rect x="14" y="30" width="140" height="106" rx="6" fill="#fff" stroke="#c9d3cc"/><rect x="166" y="30" width="140" height="106" rx="6" fill="#fff" stroke="#c9d3cc"/>' +
          t(84, 46, "series", 10) + t(236, 46, "parallel", 10) +
          '<path d="M34 116V78h100v38H34" fill="none" stroke="#2b2f33" stroke-width="2"/>' + bulb(68, 86, 1) + bulb(102, 86, 1) +
          '<rect x="60" y="108" width="30" height="16" rx="2" fill="#2b2f33"/><rect x="62" y="110" width="12" height="12" fill="#c98a1b"/>' +
          '<circle cx="120" cy="116" r="8" fill="#f5c431" stroke="#2b2f33" stroke-width="1.5"/>' + t(120, 119, "A", 8) +
          '<path d="M186 62H270M186 116H270M230 62V116M270 62V116M186 62V116" fill="none" stroke="#2b2f33" stroke-width="2"/>' +
          bulb(230, 100, 1) + bulb(270, 100, 1) +
          '<rect x="178" y="78" width="16" height="30" rx="2" fill="#2b2f33"/><rect x="180" y="80" width="12" height="12" fill="#c98a1b"/>' +
          '<circle cx="208" cy="62" r="8" fill="#f5c431" stroke="#2b2f33" stroke-width="1.5"/>' + t(208, 65, "A", 8);
      }
    },

    /* ----- Projects 37–56 ----- */
    "elephant-toothpaste-yeast": {
      alt: "A tall clear container on a tray fills with pink foam. A ruler stands beside it, and a small cup of yeast mixture waits nearby.",
      draw: function () {
        return WALL + TABLE + '<rect x="60" y="132" width="190" height="8" rx="3" fill="#9aa3ad"/>' +
          anim("a-fill", '<path d="M136 132V70q6-10 13-4q7-10 14-2q7-8 13 2v66z" fill="#f7c6d9"/><circle cx="146" cy="96" r="3" fill="#fff"/><circle cx="160" cy="82" r="2.5" fill="#fff"/><circle cx="166" cy="112" r="3" fill="#fff"/><circle cx="150" cy="120" r="2" fill="#fff"/>') +
          '<rect x="134" y="40" width="44" height="92" rx="3" fill="#fff" fill-opacity=".3" stroke="#8fb6cf" stroke-width="2"/>' +
          ruler(186, 132, 90, true) + cup(96, 132, 26, 24, 0.5, "#e8d3a8") +
          t(96, 160, "yeast", 8, "#fff") + t(156, 160, "3% peroxide", 8, "#fff") + timer(270, 112);
      }
    },
    "lava-lamp-tablet": {
      alt: "A clear jar holds a red water layer under yellow oil. Red blobs float up through the oil. Whole, half, and quarter tablets lie beside it.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="122" y="52" width="56" height="58" fill="#f6d77a" opacity=".85"/><rect x="122" y="110" width="56" height="30" fill="#e0524a"/>' +
          anim("a-lift", '<circle cx="138" cy="104" r="5" fill="#e0524a"/><circle cx="140" cy="111" r="1.5" fill="#fff"/>') +
          anim("a-lift", '<circle cx="160" cy="102" r="6" fill="#e0524a"/><circle cx="158" cy="110" r="1.5" fill="#fff"/>', "animation-delay:.8s") +
          anim("a-lift", '<circle cx="150" cy="96" r="4" fill="#e0524a"/>', "animation-delay:1.6s") +
          '<rect x="120" y="42" width="60" height="98" rx="4" fill="#fff" fill-opacity=".2" stroke="#8fb6cf" stroke-width="2"/>' +
          t(150, 80, "oil", 8, "#7a5a12") + t(150, 128, "water", 8, "#fff") +
          '<circle cx="222" cy="130" r="9" fill="#fff" stroke="#9aa3ad"/><path d="M244 130a9 9 0 0 1 18 0z" fill="#fff" stroke="#9aa3ad"/><path d="M278 130v-9a9 9 0 0 1 9 9z" fill="#fff" stroke="#9aa3ad"/>' +
          t(222, 156, "1", 8, "#fff") + t(253, 156, "1/2", 8, "#fff") + t(282, 156, "1/4", 8, "#fff") + timer(60, 112);
      }
    },
    "slime-stretch": {
      alt: "Green slime stretches into a long strand above a meter stick. A glue bottle and a saline bottle stand in the back.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="20" y="58" width="24" height="46" rx="4" fill="#fff" stroke="#c9d3cc"/><path d="M26 58l6-12 6 12z" fill="#f28c28"/>' + t(32, 86, "glue", 7) +
          '<rect x="276" y="60" width="22" height="44" rx="4" fill="#dff1fb" stroke="#8fb6cf"/><rect x="282" y="52" width="10" height="9" fill="#2f6fc4"/>' + t(287, 86, "saline", 6) +
          ruler(30, 140, 260) + '<ellipse cx="60" cy="116" rx="18" ry="12" fill="#5cc87a"/>' +
          anim("a-bend", '<path d="M72 110C120 114 180 116 228 112v8C180 122 120 122 72 122z" fill="#5cc87a"/><ellipse cx="240" cy="116" rx="14" ry="10" fill="#5cc87a"/>');
      }
    },
    "balloon-race-car": {
      alt: "A cardboard car with bottle-cap wheels and a red balloon on top rolls away from a tape starting line across the floor.",
      draw: function () {
        return WALL + FLOOR + '<rect x="20" y="140" width="6" height="40" fill="#5aa6dd"/>' + t(23, 136, "start", 7) +
          '<rect x="30" y="162" width="270" height="8" fill="#f5d76e"/>' +
          anim("a-roll",
            '<rect x="28" y="116" width="62" height="8" rx="2" fill="#c8a06a"/><circle cx="40" cy="131" r="9" fill="#2f6fc4"/><circle cx="78" cy="131" r="9" fill="#2f6fc4"/><circle cx="40" cy="131" r="3" fill="#fff"/><circle cx="78" cy="131" r="3" fill="#fff"/>' +
            '<path d="M30 112h36" stroke="#9aa3ad" stroke-width="3"/><ellipse cx="74" cy="96" rx="18" ry="15" fill="#e0524a"/><path d="M62 106l-6 6" stroke="#e0524a" stroke-width="4"/>', "--dx:190px");
      }
    },
    "fizzy-volcano": {
      alt: "A cardboard volcano on a tray has a window cut in its side, showing a clear cup where foam rises beside a ruler. A vinegar bottle and baking soda box sit nearby.",
      draw: function () {
        return WALL + TABLE + '<rect x="40" y="132" width="230" height="8" rx="3" fill="#9aa3ad"/>' +
          '<path d="M60 132L128 50h44l68 82z" fill="#8a6440"/><path d="M128 50h44l-6 8h-32z" fill="#6b4c30"/>' +
          '<rect x="134" y="62" width="34" height="70" fill="#eef5ef"/>' +
          anim("a-fill", '<path d="M136 132V96q5-7 10-2q5-7 10 0q5-6 10 2v36z" fill="#f2a65a"/><circle cx="146" cy="110" r="2.5" fill="#fff"/><circle cx="158" cy="120" r="2" fill="#fff"/>') +
          '<rect x="134" y="62" width="34" height="70" fill="none" stroke="#8fb6cf" stroke-width="2"/>' + ruler(170, 132, 70, true) +
          '<rect x="268" y="70" width="24" height="62" rx="4" fill="#fff" stroke="#c9d3cc"/><rect x="274" y="62" width="12" height="9" fill="#d6372e"/>' + t(280, 104, "vinegar", 6) +
          '<rect x="14" y="98" width="34" height="34" fill="#f5c431"/>' + t(31, 114, "baking", 6) + t(31, 122, "soda", 6);
      }
    },
    "bubble-glycerin": {
      alt: "A shimmering bubble dome sits on a wet plate inside a drawn circle, with a straw nearby. Four labeled bottles of bubble solution stand behind it.",
      draw: function () {
        let s = WALL + TABLE + '<ellipse cx="110" cy="136" rx="66" ry="7" fill="#dfe6ea" stroke="#9aa3ad"/>' +
          anim("a-pulse", '<path d="M62 136a48 48 0 0 1 96 0z" fill="#cfe9f7" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/><path d="M80 110a30 30 0 0 1 22-14" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>') +
          '<path d="M168 112l38-34" stroke="#e8462e" stroke-width="5" stroke-linecap="round"/>';
        ["0%", "2.5%", "5%", "10%"].forEach(function (lab, i) {
          const x = 222 + i * 24;
          s += '<rect x="' + (x - 9) + '" y="98" width="18" height="40" rx="3" fill="#e6f6ff" stroke="#8fb6cf"/><rect x="' + (x - 5) + '" y="92" width="10" height="7" fill="#7a4b9a"/>' + t(x, 156, lab, 7, "#fff");
        });
        return s;
      }
    },
    "oobleck-flow": {
      alt: "A smooth board is propped on books to make a ramp. A white blob of cornstarch mixture slides down from a tape start line. A bowl of mixture and a stopwatch sit nearby.",
      draw: function () {
        return WALL + TABLE + books(52, 140, 4) +
          '<path d="M30 98L250 136v4L30 102z" fill="#9aa3ad"/><path d="M48 96l4 10" stroke="#5aa6dd" stroke-width="4"/>' +
          anim("a-roll", '<ellipse cx="70" cy="104" rx="14" ry="4" fill="#f4f1e8" stroke="#d8d2bf" transform="rotate(10 70 104)"/>', "--dx:40px") +
          '<path d="M250 120h50a25 14 0 0 1-50 0z" fill="#f4f1e8" stroke="#c9c2ab" stroke-width="2"/>' + timer(282, 70);
      }
    },
    "shell-free-egg-osmosis": {
      alt: "Two clear jars each hold one shell-free egg, one labeled water and one labeled sugar. A third egg rests on a kitchen scale.",
      draw: function () {
        function jar(x, label, liquid) {
          return '<rect x="' + (x - 24) + '" y="72" width="48" height="68" rx="6" fill="' + liquid + '" fill-opacity=".5" stroke="#8fb6cf" stroke-width="2"/><rect x="' + (x - 26) + '" y="64" width="52" height="9" rx="2" fill="#5c6a60"/>' +
            '<ellipse cx="' + x + '" cy="114" rx="13" ry="17" fill="#f7e7c6" fill-opacity=".9" stroke="#e2c58f"/><circle cx="' + x + '" cy="118" r="6" fill="#f5c431" opacity=".55"/>' + t(x, 158, label, 8, "#fff");
        }
        return WALL + TABLE + jar(70, "water", "#dff1fb") + jar(150, "sugar", "#f6efd9") +
          scale(250, 140, "g") + '<ellipse cx="250" cy="112" rx="12" ry="15" fill="#f7e7c6" stroke="#e2c58f"/>';
      }
    },
    "invisible-ink-cabbage": {
      alt: "A brush paints purple cabbage juice over a sheet of paper, and a hidden word, SCIENCE, appears. A cup of purple indicator sits beside it.",
      draw: function () {
        return WALL + TABLE + '<rect x="40" y="40" width="160" height="96" fill="#fff" stroke="#c9d3cc"/>' +
          anim("a-fill", '<rect x="42" y="42" width="156" height="92" fill="#a77fc4" opacity=".75"/>') +
          anim("a-pulse", '<text x="120" y="96" class="pa-t" text-anchor="middle" style="font-size:22px;fill:#3f8f5a">SCIENCE</text>') +
          '<path d="M210 40l40-22" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><path d="M204 44l10-6 4 6-10 6z" fill="#7a4b9a"/>' +
          cup(262, 140, 40, 40, 0.6, "#7a4b9a") + t(262, 158, "indicator", 7, "#fff");
      }
    },
    "marker-chromatography": {
      alt: "Four cups each hold a paper strip hanging from a pencil, with a black ink dot just above the water. Water creeps up each strip. Four black markers lie on the table.",
      draw: function () {
        let s = WALL + TABLE;
        ["A", "B", "C", "D"].forEach(function (lab, i) {
          const x = 50 + i * 70;
          s += '<path d="M' + (x - 26) + ' 46h52" stroke="#f5c431" stroke-width="5" stroke-linecap="round"/>' +
            '<rect x="' + (x - 7) + '" y="48" width="14" height="86" fill="#fff" stroke="#c9d3cc"/>' +
            anim("a-grow", '<rect x="' + (x - 6) + '" y="70" width="12" height="62" fill="#cfe9f7"/>', "animation-delay:" + i * 0.3 + "s") +
            '<circle cx="' + x + '" cy="118" r="2.5" fill="#26292b"/>' + cup(x, 140, 40, 60, 0.18) + t(x, 40, lab, 9);
        });
        return s + '<rect x="70" y="150" width="40" height="7" rx="3" fill="#26292b"/><rect x="200" y="150" width="40" height="7" rx="3" fill="#26292b"/>';
      }
    },
    "dancing-raisins": {
      alt: "Four clear cups of water labeled fresh, 2 hours, 24 hours, and tap. In each cup, raisins sit at the bottom while one rises with bubbles.",
      draw: function () {
        let s = WALL + TABLE;
        ["fresh", "2 hr", "24 hr", "tap"].forEach(function (lab, i) {
          const x = 50 + i * 72;
          s += cup(x, 140, 52, 74, 0.85, "#dff1fb") +
            '<ellipse cx="' + (x - 6) + '" cy="135" rx="4" ry="3" fill="#5a2f4a"/><ellipse cx="' + (x + 6) + '" cy="135" rx="4" ry="3" fill="#5a2f4a"/>' +
            anim("a-lift", '<ellipse cx="' + x + '" cy="126" rx="4" ry="3" fill="#5a2f4a"/><circle cx="' + (x - 4) + '" cy="122" r="1.5" fill="#fff"/><circle cx="' + (x + 4) + '" cy="123" r="1.5" fill="#fff"/>', "animation-delay:" + i * 0.4 + "s") +
            t(x, 158, lab, 8, "#fff");
        });
        return s;
      }
    },
    "walking-water-bridges": {
      alt: "Three pairs of cups are joined by paper-towel bridges of three widths. Colored water travels from each full cup into the empty cup beside it.",
      draw: function () {
        let s = WALL + TABLE;
        [[56, 3, "2 cm"], [160, 6, "4 cm"], [264, 9, "6 cm"]].forEach(function (p) {
          const x = p[0];
          s += cup(x - 22, 140, 40, 56, 0.75, "#5aa6dd") +
            anim("a-fill", '<path d="M' + (x + 12) + ' 132h20l-2 8h-16z" fill="#5aa6dd"/>') + cup(x + 22, 140, 40, 56, 0) +
            '<path d="M' + (x - 22) + " 136V76q22-14 44 0V136" + '" fill="none" stroke="#f2f2f2" stroke-width="' + p[1] + '" stroke-linejoin="round"/>' +
            '<path d="M' + (x - 22) + " 136V96" + '" fill="none" stroke="#5aa6dd" stroke-opacity=".5" stroke-width="' + p[1] + '"/>' + t(x, 158, p[2], 8, "#fff");
        });
        return s;
      }
    },
    "gummy-bear-salt": {
      alt: "Four clear cups labeled 0 grams, 2 grams, 5 grams, and 10 grams of salt each hold three identical gummy bears. A salt shaker and a scale sit nearby.",
      draw: function () {
        function bear(x, y, color) {
          return '<g fill="' + color + '" opacity=".9"><circle cx="' + (x - 3) + '" cy="' + (y - 11) + '" r="1.8"/><circle cx="' + (x + 3) + '" cy="' + (y - 11) + '" r="1.8"/><circle cx="' + x + '" cy="' + (y - 8) + '" r="3.6"/><ellipse cx="' + x + '" cy="' + (y - 1) + '" rx="4" ry="5"/></g>';
        }
        let s = WALL + TABLE;
        ["0 g", "2 g", "5 g", "10 g"].forEach(function (lab, i) {
          const x = 40 + i * 58;
          s += cup(x, 140, 46, 56, 0.7, "#e6f6ff") + bear(x - 9, 136, "#e0524a") + bear(x, 136, "#e0524a") + bear(x + 9, 136, "#e0524a") + t(x, 158, lab, 8, "#fff");
        });
        return s + '<path d="M262 132v-26q0-8 8-8h4q8 0 8 8v26z" fill="#fff" stroke="#9aa3ad"/><path d="M264 98q8-10 16 0" fill="#9aa3ad"/>' + t(272, 120, "salt", 7) + scale(292, 140, "g");
      }
    },
    "ice-cream-salt": {
      alt: "A big zip-top bag full of ice cubes and salt surrounds a smaller bag of cream. It shakes back and forth while a thermometer and a salt container wait nearby.",
      draw: function () {
        let ice = "";
        [[96, 70], [118, 66], [176, 70], [196, 76], [92, 104], [196, 106], [110, 118], [182, 118], [140, 120]].forEach(function (c) { ice += iceCube(c[0], c[1], 14); });
        return WALL + TABLE +
          anim("a-shake", '<rect x="80" y="54" width="140" height="84" rx="12" fill="#eef8fd" fill-opacity=".7" stroke="#8fb6cf" stroke-width="2"/><path d="M80 64h140" stroke="#2f6fc4" stroke-width="3"/>' + ice +
            '<rect x="126" y="84" width="50" height="34" rx="6" fill="#fbf3dc" stroke="#d9c79a"/>' + t(151, 104, "cream", 7, "#7a5a12")) +
          thermo(250, 132, 70, 0.25) + '<rect x="272" y="94" width="28" height="44" rx="4" fill="#2f6fc4"/>' + t(286, 120, "salt", 8, "#fff") + t(150, 160, "ice + salt", 8, "#fff");
      }
    },
    "straw-rocket-fins": {
      alt: "A straw rests on a launch box at an angle, and a small paper rocket with fins flies off it across the room toward a sticky note on the floor.",
      draw: function () {
        return WALL + FLOOR + '<rect x="20" y="104" width="44" height="36" fill="#c8a06a"/><path d="M40 104l36-22" stroke="#5aa6dd" stroke-width="5" stroke-linecap="round"/>' +
          '<rect x="30" y="162" width="270" height="8" fill="#f5d76e"/><rect x="262" y="146" width="14" height="10" fill="#ffe27a" stroke="#d9a90f"/>' +
          '<path d="M78 80Q170 20 268 140" fill="none" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          anim("a-fly", '<g transform="rotate(-30 80 80)"><rect x="70" y="76" width="24" height="8" rx="2" fill="#fff" stroke="#5c6a60" stroke-width="1.5"/><path d="M94 76l6 4-6 4z" fill="#e8462e"/><path d="M70 76l-6-5v5zM70 84l-6 5v-5z" fill="#2f6fc4"/></g>', "--dx:190px;--dy:60px");
      }
    },
    "marble-coaster-loop": {
      alt: "An orange foam track drops from high on a wall into a loop and runs out to a catch tray. A marble waits at the top, and a dashed arrow shows the release height.",
      draw: function () {
        return WALL + FLOOR +
          '<path d="M24 34C80 40 130 134 200 134" fill="none" stroke="#f28c28" stroke-width="7" stroke-linecap="round"/>' +
          '<circle cx="204" cy="100" r="34" fill="none" stroke="#f28c28" stroke-width="7"/><path d="M208 134H286" stroke="#f28c28" stroke-width="7" stroke-linecap="round"/>' +
          '<rect x="280" y="128" width="34" height="12" rx="2" fill="#c8a06a"/>' +
          anim("a-pulse", '<circle cx="30" cy="28" r="6" fill="#2f6fc4" stroke="#fff" stroke-width="1.5"/>') +
          '<path d="M12 30V134" stroke="#26292b" stroke-dasharray="4 3"/><path d="M8 36l4-6 4 6M8 128l4 6 4-6" fill="none" stroke="#26292b"/>' + t(70, 160, "release height", 8, "#5c4a12");
      }
    },
    "mini-hovercraft": {
      alt: "A hovercraft made of a plastic lid with a bottle cap and a balloon on top glides across a table on a cushion of air, pushed off from a ruler.",
      draw: function () {
        return WALL + TABLE + '<rect x="14" y="124" width="10" height="16" fill="#f5d76e"/>' +
          anim("a-roll",
            '<path d="M36 132q40-10 80 0v4H36z" fill="#2f6fc4"/><rect x="70" y="118" width="12" height="12" fill="#e6f6ff" stroke="#8fb6cf"/><rect x="68" y="112" width="16" height="7" rx="2" fill="#2e7d4a"/>' +
            '<ellipse cx="76" cy="92" rx="20" ry="20" fill="#f5c431"/><path d="M70 110l6 4 6-4" fill="#f5c431"/>' +
            anim("a-blow", '<path d="M118 136h10M118 132h8" stroke="#8fb6cf" stroke-width="2" stroke-linecap="round"/>'), "--dx:170px");
      }
    },
    "crayon-water-resistance": {
      alt: "A paper square with a crayon-colored box is taped over a clear cup. A dropper lets a blue drop fall onto it. Uncoated and coated squares and a crayon lie beside it.",
      draw: function () {
        let squares = "";
        [0, 2, 4, 8].forEach(function (n, i) {
          const x = 196 + i * 30;
          squares += '<rect x="' + x + '" y="112" width="24" height="24" fill="#fff" stroke="#c9d3cc"/><rect x="' + (x + 6) + '" y="118" width="12" height="12" fill="#f5c431" opacity="' + (n ? 0.2 + n * 0.09 : 0) + '"/>' + t(x + 12, 152, n, 8, "#fff");
        });
        return WALL + TABLE + cup(100, 140, 64, 64, 0) + '<rect x="62" y="72" width="76" height="4" fill="#fff" stroke="#c9d3cc"/><rect x="84" y="70" width="32" height="3" fill="#f5c431"/>' +
          '<path d="M96 22h8v20l-4 6-4-6z" fill="#e6f6ff" stroke="#8fb6cf"/><rect x="94" y="12" width="12" height="10" rx="3" fill="#d6372e"/>' +
          drop(100, 54, 0, 14, "#2f6fc4") + squares + '<rect x="20" y="132" width="36" height="7" rx="3" fill="#f5c431"/><path d="M56 132l6 3.5-6 3.5z" fill="#e2b72a"/>';
      }
    },
    "crater-drop-height": {
      alt: "A golf ball falls from beside an upright meter stick toward a pan of smooth sand on the floor.",
      draw: function () {
        return WALL + FLOOR + '<rect x="60" y="114" width="190" height="26" rx="3" fill="#7a7f86"/><rect x="64" y="116" width="182" height="8" fill="#e8d3a1"/>' +
          '<ellipse cx="150" cy="119" rx="16" ry="3.5" fill="#cdb684"/>' + ruler(262, 140, 120, true) +
          anim("a-fall", '<circle cx="150" cy="34" r="8" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><circle cx="147" cy="31" r="1" fill="#c9d3cc"/><circle cx="152" cy="36" r="1" fill="#c9d3cc"/>', "--dy:76px") +
          '<path d="M164 34h96" stroke="#26292b" stroke-dasharray="3 3"/>';
      }
    },
    "magnetic-maze": {
      alt: "A cardboard maze board rests on two stacks of books. A magnet held underneath drags a paper clip along the maze path on top.",
      draw: function () {
        return WALL + TABLE + books(44, 140, 3) + books(276, 140, 3) +
          '<path d="M40 86h240l20 22H20z" fill="#d9b98a"/><rect x="20" y="108" width="280" height="6" fill="#b8925e"/><path d="M20 111h280" stroke="#9c7748" stroke-width=".8"/>' +
          '<path d="M60 92h70l10 10h60l-10-10h50" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-dasharray="5 3"/>' +
          anim("a-roll", '<path d="M96 95h14a2 2 0 0 0 0-4H98a2 2 0 0 0 0 3h10" fill="none" stroke="#5c6a60" stroke-width="1.5"/><rect x="92" y="117" width="22" height="16" rx="2" fill="#d6372e"/><rect x="92" y="117" width="11" height="16" rx="2" fill="#2f6fc4"/>', "--dx:90px");
      }
    },
    /* ----- Projects 57–75 ----- */
    "bath-bomb-fizz": {
      alt: "Three clear cups of water labeled cool, room, and warm, each with a thermometer. A round white tablet sits in each cup with bubbles rising. A stopwatch waits beside them.",
      draw: function () {
        let s = WALL + TABLE;
        ["cool", "room", "warm"].forEach(function (lab, i) {
          const x = 60 + i * 80;
          s += cup(x, 140, 56, 66, 0.75, "#cfe9f8") + '<ellipse cx="' + x + '" cy="134" rx="10" ry="4" fill="#fff" stroke="#c9d3cc"/>' +
            vapor(x - 6, 126, i * 0.4).replace(/#7fb8dc/g, "#ffffff") +
            anim("a-rise", '<circle cx="' + (x + 4) + '" cy="124" r="2" fill="#fff" stroke="#8fb6cf" stroke-width=".8"/><circle cx="' + (x - 3) + '" cy="116" r="1.6" fill="#fff" stroke="#8fb6cf" stroke-width=".8"/>', "animation-delay:" + (i * 0.3) + "s") +
            thermo(x + 20, 130, 50, 0.5) + t(x, 160, lab, 8, "#fff");
        });
        return s + timer(286, 120);
      }
    },
    "static-butterfly": {
      alt: "A tissue-paper butterfly is taped to a cardboard board. A balloon is held above one wing beside an upright ruler, and the wing tip lifts toward the balloon.",
      draw: function () {
        return WALL + TABLE + '<rect x="40" y="132" width="200" height="8" fill="#d9b98a"/>' +
          '<rect x="128" y="120" width="10" height="14" rx="4" fill="#2b2f33"/>' +
          '<path d="M128 128L74 132L80 124z" fill="#f28cb8" opacity=".85"/>' +
          anim("a-tilt", '<path d="M138 130L196 130L190 122z" fill="#f28cb8" opacity=".85"/>', "transform-origin:0% 100%;animation-duration:1.6s!important") +
          ruler(228, 132, 90, true) +
          '<ellipse cx="196" cy="62" rx="26" ry="30" fill="#e8462e"/><path d="M192 92l4 6 4-6z" fill="#c6362c"/><ellipse cx="186" cy="50" rx="6" ry="10" fill="#fff" opacity=".35"/>' +
          anim("a-pulse", '<g fill="#2f6fc4" font-size="9" font-weight="800"><text x="182" y="96">+</text><text x="204" y="96">−</text></g>') +
          '<path d="M222 92H234" stroke="#26292b" stroke-dasharray="3 2"/>' + t(270, 160, "distance", 8, "#fff");
      }
    },
    "balloon-in-bottle": {
      alt: "A clear plastic bottle with a small vent hole near the bottom holds a balloon whose mouth is stretched over the bottle opening. A small hand pump is attached, and tape covers with different hole sizes lie beside it.",
      draw: function () {
        let covers = "";
        ["0", "1", "6", "12"].forEach(function (mm, i) {
          const x = 220 + i * 24;
          covers += '<rect x="' + x + '" y="114" width="18" height="18" fill="#c9b27a"/>' + (i ? '<circle cx="' + (x + 9) + '" cy="123" r="' + (i === 1 ? 0.8 : i === 2 ? 3 : 6) + '" fill="#eef5ef"/>' : "") + t(x + 9, 150, mm, 7, "#fff");
        });
        return WALL + TABLE +
          '<path d="M80 60h60v76a4 4 0 0 1-4 4H84a4 4 0 0 1-4-4z" fill="#fff" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/><path d="M80 60q0-14 22-18h16q22 4 22 18" fill="#fff" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/><rect x="100" y="32" width="20" height="10" fill="#e6f6ff" stroke="#8fb6cf"/>' +
          anim("a-pulse", '<ellipse cx="110" cy="84" rx="18" ry="24" fill="#f5c431" opacity=".9"/>') + '<path d="M106 42v18h8V42" fill="#f5c431"/>' +
          '<circle cx="136" cy="128" r="4" fill="#eef5ef" stroke="#5c6a60"/>' + anim("a-blow", '<path d="M142 128h8M142 124h6" stroke="#8fb6cf" stroke-width="1.5" stroke-linecap="round"/>') +
          '<rect x="104" y="12" width="12" height="20" fill="#2f6fc4"/><rect x="100" y="6" width="20" height="6" rx="2" fill="#26292b"/>' + covers + t(258, 104, "vent covers (mm)", 8);
      }
    },
    "cartesian-diver": {
      alt: "A tall plastic bottle full of water with two tape lines on its side. A dropper diver with copper wire wrapped around its tip rises between the lines. A stopwatch sits beside it.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M120 50h64v86a4 4 0 0 1-4 4h-56a4 4 0 0 1-4-4z" fill="#cfe9f8" stroke="#8fb6cf" stroke-width="2"/><path d="M120 50q0-14 22-18h20q22 4 22 18" fill="#cfe9f8" stroke="#8fb6cf" stroke-width="2"/><rect x="142" y="18" width="20" height="14" rx="2" fill="#2f6fc4"/>' +
          '<rect x="114" y="60" width="76" height="3" fill="#f5c431"/><rect x="114" y="122" width="76" height="3" fill="#f5c431"/>' +
          anim("a-lift", '<g><ellipse cx="152" cy="108" rx="7" ry="9" fill="#fff" fill-opacity=".8" stroke="#5c6a60"/><rect x="149.5" y="104" width="5" height="6" fill="#8fcbec"/><path d="M152 117v10" stroke="#5c6a60" stroke-width="2.5"/><path d="M148 121h8M148 124h8" stroke="#c87533" stroke-width="1.6"/></g>', "animation-duration:2.4s!important") +
          t(212, 64, "upper line", 7) + t(212, 126, "lower line", 7) + timer(270, 118);
      }
    },
    "candy-color-race": {
      alt: "A clear flat dish of water sits on white paper with a ring drawn on it. A red candy in the center sends a red color circle spreading outward toward the ring. A thermometer and stopwatch are nearby.",
      draw: function () {
        return WALL + TABLE + '<path d="M40 128h180l10 12H30z" fill="#fff"/>' +
          '<ellipse cx="130" cy="128" rx="80" ry="12" fill="#e6f6ff" stroke="#8fb6cf" stroke-width="2"/>' +
          '<ellipse cx="130" cy="128" rx="54" ry="8" fill="none" stroke="#26292b" stroke-dasharray="4 3"/>' +
          anim("a-wave", '<ellipse cx="130" cy="128" rx="40" ry="6" fill="#e8462e" opacity=".35"/>', "transform-origin:50% 50%;animation-duration:3s!important") +
          '<ellipse cx="130" cy="127" rx="6" ry="3" fill="#d6372e"/>' + thermo(250, 134, 56, 0.45) + timer(290, 118) + t(130, 160, "3 cm ring", 8, "#fff");
      }
    },
    "milk-color-soap": {
      alt: "A shallow dish of white milk with a drop of blue food coloring in the center. A dropper above releases a drop of soap, and the blue color spreads outward. A ruler lies beside the dish and a phone films from above.",
      draw: function () {
        return WALL + TABLE +
          '<ellipse cx="140" cy="128" rx="78" ry="12" fill="#fbfaf4" stroke="#c9d3cc" stroke-width="2"/>' +
          anim("a-wave", '<ellipse cx="140" cy="128" rx="34" ry="5" fill="none" stroke="#2f6fc4" stroke-width="3" opacity=".7"/>', "transform-origin:50% 50%") +
          '<ellipse cx="140" cy="128" rx="7" ry="2.5" fill="#2f6fc4"/>' +
          '<path d="M136 46h8v20l-4 6-4-6z" fill="#e6f6ff" stroke="#8fb6cf"/><rect x="134" y="36" width="12" height="10" rx="3" fill="#2e7d4a"/>' + drop(140, 80, 0, 40, "#f5c431") +
          '<rect x="220" y="130" width="80" height="8" fill="#f5d76e"/>' +
          '<rect x="210" y="14" width="48" height="26" rx="4" fill="#26292b"/><circle cx="234" cy="27" r="7" fill="#5aa6dd"/>' + t(70, 160, "soap: 0 – 100%", 8, "#fff");
      }
    },
    "water-xylophone": {
      alt: "Five identical glasses on a tray hold increasing amounts of water. A wooden spoon taps one glass while a phone with a tuner app shows the frequency in hertz.",
      draw: function () {
        let s = WALL + TABLE + '<rect x="20" y="134" width="236" height="6" rx="2" fill="#7a4b2a"/>';
        [0.05, 0.25, 0.45, 0.65, 0.85].forEach(function (lv, i) {
          s += cup(48 + i * 46, 134, 36, 62, lv, "#7fb8dc");
        });
        return s + anim("a-swing", '<path d="M200 30l26 40" stroke="#b07a3a" stroke-width="4" stroke-linecap="round"/><ellipse cx="228" cy="74" rx="5" ry="7" fill="#b07a3a"/>', "transform-origin:0% 0%") +
          anim("a-wave", '<path d="M246 64q8 8 0 16M252 60q12 12 0 24" fill="none" stroke="#2f6fc4" stroke-width="2"/>', "transform-origin:0% 50%") +
          '<rect x="268" y="84" width="34" height="56" rx="5" fill="#26292b"/><rect x="272" y="92" width="26" height="36" fill="#cfe6d6"/>' + t(285, 113, "Hz", 9);
      }
    },
    "straw-oboe": {
      alt: "Four drinking straws of different lengths, each with a pointed, flattened reed at one end, lie on a table next to scissors, a ruler, and a phone showing a tuner.",
      draw: function () {
        let s = WALL + TABLE;
        [200, 160, 120, 80].forEach(function (len, i) {
          const y = 52 + i * 20;
          s += '<rect x="30" y="' + (y - 3) + '" width="' + (len - 14) + '" height="6" rx="2" fill="#5aa6dd"/><path d="M' + (16 + len) + " " + (y - 3) + "l14 3-14 3z" + '" fill="#8fcbec"/>';
        });
        return s + anim("a-wave", '<path d="M244 52q8 6 0 12M250 48q12 10 0 20" fill="none" stroke="#2f6fc4" stroke-width="2"/>', "transform-origin:0% 50%") +
          ruler(30, 140, 180) + '<path d="M232 120l20 8M232 132l20-8" stroke="#5c6a60" stroke-width="3"/><circle cx="228" cy="118" r="5" fill="none" stroke="#d6372e" stroke-width="2.5"/><circle cx="228" cy="134" r="5" fill="none" stroke="#d6372e" stroke-width="2.5"/>' +
          '<rect x="268" y="84" width="34" height="56" rx="5" fill="#26292b"/><rect x="272" y="92" width="26" height="36" fill="#cfe6d6"/>' + t(285, 113, "Hz", 9);
      }
    },
    "spinning-sprinkler": {
      alt: "A wide plastic container hangs from a string and swivel over a tub. Water streams out of two bent straws near its bottom, pointing in opposite directions, and the container turns.",
      draw: function () {
        return WALL + FLOOR + '<rect x="20" y="10" width="280" height="6" rx="3" fill="#8a5a2b"/><path d="M160 16v22" stroke="#5c6a60" stroke-width="1.5"/><circle cx="160" cy="40" r="3" fill="#9aa3ad"/>' +
          '<path d="M160 43l-26 19M160 43l26 19M160 43v19" stroke="#5c6a60" stroke-width="1"/>' +
          anim("a-shake", '<path d="M130 62h60l-4 40h-52z" fill="#fff" fill-opacity=".55" stroke="#8fb6cf" stroke-width="2"/><path d="M133 72h54l-3 30h-48z" fill="#8fcbec"/><rect x="152" y="78" width="16" height="6" fill="#f5c431"/>' +
            '<path d="M134 98h-26v8" fill="none" stroke="#5aa6dd" stroke-width="4" stroke-linecap="round"/><path d="M186 98h26v-8" fill="none" stroke="#5aa6dd" stroke-width="4" stroke-linecap="round"/>', "animation-duration:.5s!important") +
          drop(108, 112, 0, 26) + drop(112, 112, 0.5, 26) + '<path d="M212 88q14-4 20 6" fill="none" stroke="#4a9fd8" stroke-width="2" stroke-dasharray="3 3"/>' +
          '<path d="M60 128h200l-10 20H70z" fill="#5aa6dd" opacity=".55"/><path d="M56 126h208" stroke="#2f6fc4" stroke-width="4"/>' + timer(284, 120);
      }
    },
    "hydraulic-lift": {
      alt: "Two needle-free syringes are joined by colored-water tubing. Pushing the plunger of the small input syringe lifts a cardboard platform with coins on the larger output syringe beside an upright ruler.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="40" y="70" width="20" height="60" rx="2" fill="#fff" fill-opacity=".6" stroke="#8fb6cf" stroke-width="2"/><rect x="42" y="96" width="16" height="32" fill="#e8462e" opacity=".6"/>' +
          anim("a-lift", '<rect x="47" y="40" width="6" height="56" fill="#9aa3ad"/><rect x="38" y="36" width="24" height="6" rx="2" fill="#5c6a60"/>', "animation-direction:alternate-reverse") +
          '<path d="M50 130v8h90q30 0 30-14v-6" fill="none" stroke="#e8462e" stroke-width="4" opacity=".75"/>' +
          '<rect x="156" y="70" width="32" height="50" rx="3" fill="#fff" fill-opacity=".6" stroke="#8fb6cf" stroke-width="2"/><rect x="158" y="94" width="28" height="24" fill="#e8462e" opacity=".6"/>' +
          anim("a-lift", '<rect x="168" y="44" width="8" height="50" fill="#9aa3ad"/><rect x="152" y="38" width="40" height="6" fill="#d9b98a"/><g fill="#c99a2e"><ellipse cx="164" cy="36" rx="6" ry="2"/><ellipse cx="164" cy="33" rx="6" ry="2"/><ellipse cx="180" cy="36" rx="6" ry="2"/></g>', "animation-duration:4s!important;--x:0") +
          ruler(204, 130, 100, true) + t(50, 160, "input", 8, "#fff") + t(172, 160, "output", 8, "#fff");
      }
    },
    "mini-catapult": {
      alt: "A craft-stick catapult taped behind a launch line flings a pom-pom in an arc across the floor toward a tape measure. A small upright ruler beside the arm marks the pullback distance.",
      draw: function () {
        return WALL + FLOOR + '<rect x="56" y="140" width="4" height="40" fill="#26292b"/>' +
          '<rect x="20" y="126" width="30" height="10" rx="2" fill="#e5c07b" stroke="#b9934f"/><path d="M16 136l40-6" stroke="#e5c07b" stroke-width="5" stroke-linecap="round"/>' +
          anim("a-tilt", '<path d="M16 132l40-16" stroke="#e5c07b" stroke-width="5" stroke-linecap="round"/><ellipse cx="54" cy="114" rx="6" ry="3" fill="#2f6fc4"/>', "transform-origin:0% 100%;animation-duration:1.8s!important") +
          ruler(62, 136, 40, true) +
          '<path d="M60 108Q160 20 270 150" fill="none" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          anim("a-fly", '<circle cx="62" cy="104" r="6" fill="#f28cb8"/>', "--dx:200px;--dy:40px") +
          '<rect x="60" y="164" width="250" height="8" fill="#f5d76e"/>';
      }
    },
    "paper-helicopter": {
      alt: "A paper helicopter with two bent rotor blades and a paper clip at the bottom spins as it falls beside a tall measuring tape on the wall. A stopwatch waits on the floor.",
      draw: function () {
        return WALL + FLOOR + ruler(50, 140, 130, true) + '<rect x="40" y="18" width="40" height="3" fill="#d6372e"/>' + t(100, 22, "drop height", 8) +
          anim("a-fall", '<g>' + anim("a-shake", '<path d="M156 20h-20v-5h20z" fill="#5aa6dd"/><path d="M164 20h20v-5h-20z" fill="#8fcbec"/><rect x="156" y="20" width="8" height="30" fill="#5aa6dd"/><path d="M157 50h6v6h-6z" fill="none" stroke="#5c6a60" stroke-width="1.5"/>', "animation-duration:.18s!important") + "</g>", "--dy:80px") +
          timer(250, 122);
      }
    },
    "green-roof-model": {
      alt: "Four small pans sit tilted on blocks. One is bare, and the others hold thin, medium, and thick layers of soil. A cup with pinholes rains water on the last pan, and runoff drips from its low end into a measuring cup.",
      draw: function () {
        let s = WALL + TABLE;
        [0, 6, 12, 18].forEach(function (d, i) {
          const x = 14 + i * 60;
          s += '<rect x="' + x + '" y="124" width="8" height="16" fill="#7a4b2a"/>' +
            '<g transform="rotate(8 ' + (x + 25) + ' 126)"><rect x="' + x + '" y="114" width="50" height="20" fill="#c9cfd4" stroke="#8a939b"/>' +
            (d ? '<rect x="' + (x + 2) + '" y="' + (130 - d) + '" width="46" height="' + d + '" fill="#5b3a23"/><rect x="' + (x + 2) + '" y="130" width="46" height="2" fill="#9aa3ad"/>' : "") + "</g>" +
            t(x + 25, 160, d ? d / 3 + " cm" : "bare", 8, "#fff");
        });
        return s + '<path d="M182 30h36l-4 24h-28z" fill="#fff" stroke="#8fb6cf" stroke-width="2"/>' + t(200, 24, "rain cup", 8) +
          drop(190, 62, 0, 40) + drop(200, 62, 0.4, 40) + drop(210, 62, 0.8, 40) +
          drop(240, 138, 0.2, 8) + cup(262, 140, 26, 20, 0.3) + t(292, 132, "runoff", 8);
      }
    },
    "seed-dispersal-flyers": {
      alt: "A box fan on the floor blows toward a paper seed model with a paper clip that drifts down across the floor above a tape measure. Paper wings shaped like a rectangle, triangle, circle, and two squares wait on the side.",
      draw: function () {
        return WALL + FLOOR + fan(40, 140) +
          anim("a-blow", '<path d="M70 70h16M70 84h22M70 98h14" stroke="#8fb6cf" stroke-width="2" stroke-linecap="round"/>') +
          '<path d="M96 40Q180 50 250 150" fill="none" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="4 4"/>' +
          anim("a-fly", '<rect x="94" y="34" width="16" height="8" fill="#fff" stroke="#5c6a60"/><path d="M101 42v4" stroke="#5c6a60" stroke-width="2"/>', "--dx:150px;--dy:100px") +
          '<rect x="60" y="164" width="250" height="8" fill="#f5d76e"/>' +
          '<rect x="232" y="24" width="20" height="10" fill="#fff" stroke="#5c6a60"/><path d="M262 34l10-14 10 14z" fill="#fff" stroke="#5c6a60"/><circle cx="296" cy="28" r="7" fill="#fff" stroke="#5c6a60"/><rect x="250" y="44" width="10" height="10" fill="#fff" stroke="#5c6a60"/><rect x="262" y="44" width="10" height="10" fill="#fff" stroke="#5c6a60"/>';
      }
    },
    "potato-osmosis": {
      alt: "Five clear cups of salt water labeled 0, 1, 2, 5, and 10 grams each hold a potato stick. A kitchen scale and paper towel sit to the side.",
      draw: function () {
        let s = WALL + TABLE;
        ["0", "1", "2", "5", "10"].forEach(function (g, i) {
          const x = 34 + i * 46;
          s += cup(x, 140, 38, 52, 0.7, "#e6f6ff") + '<rect x="' + (x - 3) + '" y="104" width="7" height="32" rx="1" fill="#f3e1a6" stroke="#c9ab5a" transform="rotate(12 ' + x + ' 120)"/>' + t(x, 160, g + " g", 8, "#fff");
        });
        return s + scale(282, 140, "g") + '<rect x="266" y="110" width="12" height="5" rx="1" fill="#f3e1a6" stroke="#c9ab5a"/><rect x="252" y="96" width="40" height="10" rx="2" fill="#fff" stroke="#c9d3cc"/>';
      }
    },
    "apple-browning": {
      alt: "Apple slices sit on five labeled plates: untreated, water, 25%, 50%, and 100% lemon juice. A bottle of lemon juice and a white reference card with a numbered color scale stand behind them.",
      draw: function () {
        let s = WALL + TABLE + '<rect x="16" y="40" width="120" height="44" rx="3" fill="#fff" stroke="#c9d3cc"/>' + t(76, 52, "browning scale", 8);
        ["#f7f0d0", "#f0dfae", "#e3c58a", "#cfa463", "#a8743f"].forEach(function (c, i) {
          s += '<rect x="' + (24 + i * 22) + '" y="58" width="18" height="14" fill="' + c + '" stroke="#c9d3cc"/>' + t(33 + i * 22, 80, i, 7);
        });
        ["none", "0%", "25%", "50%", "100%"].forEach(function (lab, i) {
          const x = 36 + i * 50;
          s += '<ellipse cx="' + x + '" cy="132" rx="22" ry="6" fill="#fff" stroke="#c9d3cc"/><circle cx="' + x + '" cy="124" r="10" fill="#f7f0d0" stroke="#c6362c" stroke-width="2"/><path d="M' + (x - 2) + " 120l2 4 2-4" + '" stroke="#7a4b2a" stroke-width="1.5" fill="none"/>' + t(x, 160, lab, 8, "#fff");
        });
        return s + '<rect x="270" y="78" width="26" height="60" rx="5" fill="#f5e663" stroke="#c9b43a"/><rect x="276" y="68" width="14" height="10" fill="#2e7d4a"/>' + t(283, 112, "lemon", 7) + timer(208, 62);
      }
    },
    "yeast-balloon": {
      alt: "Four small plastic bottles of yeast mixture labeled 0, 5, 10, and 20 grams of sugar each have a balloon stretched over the neck. A string wraps around one balloon to measure it.",
      draw: function () {
        let s = WALL + TABLE;
        ["0 g", "5 g", "10 g", "20 g"].forEach(function (lab, i) {
          const x = 46 + i * 62;
          s += '<path d="M' + (x - 18) + " 96h36v40a4 4 0 0 1-4 4h-28a4 4 0 0 1-4-4z" + '" fill="#fff" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/><path d="M' + (x - 18) + " 96q0-12 12-16h12q12 4 12 16" + '" fill="#fff" fill-opacity=".45" stroke="#8fb6cf" stroke-width="2"/>' +
            '<rect x="' + (x - 16) + '" y="112" width="32" height="26" fill="#e8d3a1"/><rect x="' + (x - 6) + '" y="72" width="12" height="8" fill="#e8462e"/>' +
            anim("a-pulse", '<ellipse cx="' + x + '" cy="56" rx="14" ry="17" fill="#e8462e" opacity=".85"/>', "animation-delay:" + (i * 0.2) + "s") + t(x, 160, lab, 8, "#fff");
        });
        return s + '<path d="M32 56h28" stroke="#26292b" stroke-width="1.5" stroke-dasharray="2 2"/>' + timer(290, 122);
      }
    },
    "diy-periscope": {
      alt: "A tall cardboard periscope stands upright with a mirror at the top and bottom. Light from a grid poster on the far wall enters the top window, bounces down, and leaves the bottom window toward an eye.",
      draw: function () {
        let grid = '<rect x="236" y="20" width="60" height="96" fill="#fff" stroke="#c9d3cc"/>';
        for (let y = 28; y < 116; y += 10) grid += '<path d="M240 ' + y + 'h52" stroke="#9aa3ad"/>';
        return WALL + TABLE + grid + '<circle cx="266" cy="48" r="5" fill="#e8462e"/>' +
          '<rect x="96" y="30" width="44" height="108" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="140" y="38" width="3" height="22" fill="#eef5ef"/><rect x="93" y="108" width="3" height="22" fill="#eef5ef"/>' +
          anim("a-stir", '<path d="M102 66L134 36" stroke="#9cc7e0" stroke-width="5" stroke-linecap="round"/>', "transform-origin:50% 50%;animation-duration:2.4s!important") +
          '<path d="M102 134L134 104" stroke="#9cc7e0" stroke-width="5" stroke-linecap="round"/><circle cx="118" cy="51" r="2.5" fill="#5c4a12"/>' +
          '<path d="M236 48H120V118H60" fill="none" stroke="#f5c431" stroke-width="2" stroke-dasharray="5 3"/>' +
          '<path d="M46 112q10-10 20 0q-10 10-20 0z" fill="#fff" stroke="#26292b" stroke-width="1.5"/><circle cx="56" cy="112" r="3.5" fill="#2f6fc4"/>' + t(118, 160, "upper mirror angle", 8, "#fff");
      }
    },
    "domino-chain": {
      alt: "A straight row of dominoes stands on a paper spacing template. The first few dominoes tip over into the next ones while a phone on a stand films the chain from the side.",
      draw: function () {
        let s = WALL + TABLE + '<rect x="20" y="134" width="240" height="6" fill="#fff"/>';
        for (let i = 0; i < 12; i++) {
          const x = 36 + i * 19;
          s += '<path d="M' + x + ' 134v6" stroke="#9aa3ad"/>';
          s += i < 2 ? '<rect x="' + x + '" y="104" width="6" height="30" rx="1" fill="#26292b" transform="rotate(' + (i ? 40 : 62) + " " + (x + 6) + ' 134)"/>'
            : i === 2 ? '<rect x="' + x + '" y="104" width="6" height="30" rx="1" fill="#26292b" transform="rotate(18 ' + (x + 6) + ' 134)"/>' + anim("a-pulse", '<path d="M' + (x + 12) + ' 100q4 6 0 12" fill="none" stroke="#e8462e" stroke-width="2"/>')
            : '<rect x="' + x + '" y="104" width="6" height="30" rx="1" fill="#26292b"/>';
        }
        return s + '<rect x="268" y="80" width="30" height="48" rx="4" fill="#26292b"/><circle cx="276" cy="90" r="4" fill="#5aa6dd"/><path d="M283 128v12" stroke="#5c6a60" stroke-width="3"/>' + t(140, 160, "spacing", 8, "#fff");
      }
    },

    /* ---------- Projects 76–100 (added 2026-12-16) ---------- */
    "aluminum-foil-boats": {
      alt: "A foil boat floats in a clear tub of water with pennies spread across its floor. Another penny drops in from above, and the boat rides a little lower. A scale with a stack of pennies sits beside the tub.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M30 66h190l-8 74H38z" fill="#eef6fb" stroke="#8fb6cf" stroke-width="2"/><path d="M33 96h184l-5 42H38z" fill="#8fcbec" opacity=".85"/><path d="M33 96h184" stroke="#5aa6dd" stroke-width="1.5"/>' +
          anim("a-sink", '<path d="M92 82h64l-8 16h-48z" fill="#c9d1d8" stroke="#7d8a94" stroke-width="1.5"/><path d="M96 84h56" stroke="#eef2f4"/>' +
            '<g fill="#c87533" stroke="#8a4f1f" stroke-width=".6"><ellipse cx="108" cy="92" rx="5" ry="1.8"/><ellipse cx="122" cy="92" rx="5" ry="1.8"/><ellipse cx="136" cy="92" rx="5" ry="1.8"/><ellipse cx="115" cy="89.5" rx="5" ry="1.8"/><ellipse cx="129" cy="89.5" rx="5" ry="1.8"/></g>', "--dy:5px") +
          anim("a-fall", '<ellipse cx="122" cy="34" rx="5" ry="1.8" fill="#c87533" stroke="#8a4f1f" stroke-width=".6"/>', "--dy:50px") +
          t(122, 26, "add 1 penny at a time", 7) + t(196, 90, "waterline", 7) + t(124, 122, "foil boat", 8) +
          '<rect x="238" y="96" width="62" height="12" rx="6" fill="#c9d1d8" stroke="#9aa3ad"/>' + t(269, 90, "foil", 7) +
          scale(270, 140, "2.5 g") + '<g fill="#c87533" stroke="#8a4f1f" stroke-width=".6"><ellipse cx="270" cy="124" rx="7" ry="2.2"/><ellipse cx="270" cy="121" rx="7" ry="2.2"/><ellipse cx="270" cy="118" rx="7" ry="2.2"/></g>';
      }
    },
    "disappearing-coin": {
      alt: "A side view of a mug with a coin on the bottom near the far wall. A dashed straight line from an eye passes over the rim and misses the coin. When water fills the mug, a yellow light ray from the coin bends at the water's surface and reaches the eye.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="142.5" y="70" width="105" height="67" fill="#f6efe6"/>' +
          anim("a-fill", '<rect x="142.5" y="100" width="105" height="37" fill="#8fcbec" opacity=".9"/>', "animation-duration:5s!important") +
          '<path d="M140 70v68h110V70" fill="none" stroke="#b5523b" stroke-width="5"/><path d="M250 86q22 0 22 20t-22 20" fill="none" stroke="#b5523b" stroke-width="5"/>' +
          '<path d="M143 128h5M143 118h5M143 108h5M143 98h5M143 88h5M143 78h5" stroke="#26292b"/>' +
          '<ellipse cx="223" cy="134" rx="9" ry="2.5" fill="#c99a2e" stroke="#8a6a12"/>' +
          '<path d="M94 42L246 133" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="4 3"/>' +
          '<path d="M194 88v24" stroke="#2f6fc4" stroke-dasharray="2 2"/>' +
          anim("a-pulse", '<path d="M223 133L194 100L94 42" fill="none" stroke="#f5c431" stroke-width="2.5" stroke-linejoin="round"/>') +
          '<path d="M70 40q12-12 24 0q-12 12-24 0z" fill="#fff" stroke="#26292b" stroke-width="1.5"/><circle cx="82" cy="40" r="4" fill="#2f6fc4"/>' +
          t(82, 62, "eye stays still", 7) + t(222, 126, "coin", 7) + t(172, 124, "water", 7) + t(226, 94, "ray bends", 7) + t(195, 160, "opaque mug", 8, "#fff");
      }
    },
    "plant-transpiration-bags": {
      alt: "Outdoors, a leafy shrub in full sun and another under a shade cloth each have a clear bag tied around one branch. Water vapor rises from the leaves and collects as drops in the bottom of each bag. An empty control bag hangs on a stake in the sun.",
      draw: function () {
        function shrub(x) {
          return '<path d="M' + x + ' 140v-24" stroke="#7a4b2a" stroke-width="4"/><g fill="#43a267"><circle cx="' + x + '" cy="104" r="20"/><circle cx="' + (x - 16) + '" cy="114" r="14"/><circle cx="' + (x + 16) + '" cy="114" r="14"/><circle cx="' + x + '" cy="88" r="13"/></g>' +
            '<g fill="#2f7a35" opacity=".5"><circle cx="' + (x + 6) + '" cy="98" r="5"/><circle cx="' + (x - 8) + '" cy="110" r="5"/></g>';
        }
        function leafBag(x, y, water) {
          return '<path d="M' + (x + 22) + " " + (y + 6) + "H" + (x + 6) + '" stroke="#7a4b2a" stroke-width="2.5"/>' +
            '<g fill="#43a267"><ellipse cx="' + (x - 2) + '" cy="' + (y + 2) + '" rx="6" ry="3" transform="rotate(-30 ' + (x - 2) + " " + (y + 2) + ')"/><ellipse cx="' + (x - 3) + '" cy="' + (y + 12) + '" rx="6" ry="3" transform="rotate(25 ' + (x - 3) + " " + (y + 12) + ')"/><ellipse cx="' + (x + 4) + '" cy="' + (y + 6) + '" rx="5" ry="2.5"/></g>' +
            vapor(x - 4, y - 2, 0) + vapor(x + 3, y, 1.1) +
            '<path d="M' + (x + 8) + " " + (y - 8) + "q-22 2-24 22q0 16 12 18q12-2 12-18" + '" fill="#fff" fill-opacity=".3" stroke="#9cc7e0" stroke-width="1.5"/>' +
            '<path d="M' + (x - 13) + " " + (y + 26) + "q7 6 14 0" + '" fill="#4a9fd8" opacity="' + water + '" stroke="#4a9fd8" stroke-width="3"/>' +
            '<g fill="#4a9fd8" opacity=".6"><circle cx="' + (x - 12) + '" cy="' + (y + 4) + '" r="1.2"/><circle cx="' + (x - 9) + '" cy="' + (y + 16) + '" r="1.4"/><circle cx="' + (x + 3) + '" cy="' + (y + 20) + '" r="1.2"/></g>' +
            '<rect x="' + (x + 6) + '" y="' + (y + 3) + '" width="3" height="7" fill="#f5c431"/>';
        }
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' + sun(42, 36) +
          '<path d="M200 140V34M300 140V34" stroke="#8a5a2b" stroke-width="3"/><path d="M192 30h116l-6 8H198z" fill="#2e7d4a"/><rect x="198" y="38" width="104" height="102" fill="#163d24" opacity=".12"/>' +
          shrub(110) + leafBag(76, 96, 0.9) + shrub(262) + leafBag(228, 96, 0.9) +
          '<path d="M160 140V74" stroke="#8a5a2b" stroke-width="2.5"/><path d="M160 78h8" stroke="#8a5a2b" stroke-width="2"/><path d="M172 80q-12 2-12 18q0 12 8 14q8-2 8-14q0-14-4-18z" fill="#fff" fill-opacity=".3" stroke="#9cc7e0" stroke-width="1.5"/>' +
          t(96, 158, "full sun", 8, "#163d24") + t(250, 158, "shade", 8, "#163d24") + t(182, 134, "empty bag", 7);
      }
    },
    "magnet-cardboard-distance": {
      alt: "A magnet is taped under a board that sticks out from a stack of books. Layers of cardboard are taped under the magnet, and a chain of paper clips hangs below them. Dashed magnetic field lines pulse around the magnet, and a bracket marks the distance.",
      draw: function () {
        function clip(x, y) {
          return '<path d="M' + (x - 3) + " " + (y + 3) + "v9a3 3 0 0 0 6 0v-11a2.5 2.5 0 0 0-5 0v9" + '" fill="none" stroke="#5c6a60" stroke-width="1.4"/>';
        }
        return WALL + TABLE + books(70, 140, 7) +
          '<rect x="48" y="69" width="150" height="8" fill="#c8a06a" stroke="#8a5a2b"/>' +
          anim("a-pulse", '<g fill="none" stroke="#d6372e" stroke-width="1.2" stroke-dasharray="3 3"><path d="M138 82q-24 14 0 28"/><path d="M166 82q24 14 0 28"/><path d="M134 80q-40 22 2 44"/><path d="M170 80q40 22-2 44"/></g>') +
          '<rect x="140" y="77" width="24" height="6" fill="#d6372e"/><rect x="140" y="83" width="24" height="6" fill="#2f6fc4"/>' +
          '<rect x="138" y="89" width="28" height="3" fill="#d9b98a"/><rect x="138" y="92" width="28" height="3" fill="#c8a06a"/><rect x="138" y="95" width="28" height="3" fill="#d9b98a"/><rect x="138" y="98" width="28" height="3" fill="#c8a06a"/>' +
          anim("a-swing", clip(152, 101) + clip(152, 115) + clip(152, 129), "animation-duration:2.4s!important;--x:0") +
          '<path d="M176 89v12M172 89h8M172 101h8" stroke="#26292b" stroke-width="1.2"/>' + t(206, 98, "distance", 7) + t(152, 64, "magnet", 7) +
          '<rect x="230" y="128" width="60" height="3" fill="#d9b98a"/><rect x="232" y="131" width="60" height="3" fill="#c8a06a"/><rect x="230" y="134" width="60" height="3" fill="#d9b98a"/><rect x="232" y="137" width="60" height="3" fill="#c8a06a"/>' +
          t(262, 122, "cardboard squares", 7) + t(152, 160, "paper clip chain", 8, "#fff");
      }
    },
    "chalk-weathering": {
      alt: "A capped plastic jar of water with a piece of chalk inside shakes back and forth while tiny chalk bits break off and settle. Beside it, a long unshaken chalk piece and a shorter, rounded shaken piece sit on paper plates, with a timer nearby.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M58 78q-7 12 0 24M48 74q-9 16 0 32M142 78q7 12 0 24M152 74q9 16 0 32" stroke="#9aa3ad" stroke-width="2" fill="none" stroke-linecap="round"/>' +
          anim("a-shake",
            '<rect x="70" y="58" width="60" height="82" rx="10" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/><rect x="74" y="48" width="52" height="12" rx="3" fill="#2f6fc4"/>' +
            '<rect x="72" y="82" width="56" height="56" rx="8" fill="#8fcbec" opacity=".7"/>' +
            '<rect x="88" y="100" width="26" height="9" rx="4" fill="#fff" stroke="#c9d3cc" transform="rotate(-18 101 104)"/>' +
            anim("a-fall", '<g fill="#fff"><circle cx="92" cy="112" r="1.6"/><circle cx="108" cy="110" r="1.3"/><circle cx="100" cy="116" r="1.5"/></g>', "--dy:18px") +
            '<g fill="#f4f4f4" stroke="#c9d3cc" stroke-width=".5"><circle cx="84" cy="134" r="1.6"/><circle cx="96" cy="135" r="1.3"/><circle cx="110" cy="134" r="1.8"/><circle cx="118" cy="135" r="1.2"/></g>') +
          t(100, 160, "shake in water", 8, "#fff") +
          '<ellipse cx="206" cy="134" rx="30" ry="6" fill="#fff" stroke="#c9d3cc"/><rect x="186" y="124" width="40" height="9" rx="2" fill="#fff" stroke="#c9d3cc"/>' +
          '<ellipse cx="274" cy="134" rx="30" ry="6" fill="#fff" stroke="#c9d3cc"/><rect x="261" y="124" width="26" height="9" rx="4.5" fill="#fff" stroke="#c9d3cc"/>' +
          t(206, 154, "before", 8, "#fff") + t(274, 154, "after drying", 8, "#fff") + timer(238, 88) + t(238, 116, "time", 7);
      }
    },
    "cup-telephone-strings": {
      alt: "Two paper cups are joined by a long, tight string across a hallway. Sound waves spread from the speaker's cup, red pulses travel along the string, and waves leave the listener's cup. A tape measure on the floor shows the cups are 6 meters apart.",
      draw: function () {
        return WALL + FLOOR +
          '<path d="M30 66L54 72V88L30 94Z" fill="#fff" stroke="#9aa3ad" stroke-width="2"/><path d="M290 66L266 72V88L290 94Z" fill="#fff" stroke="#9aa3ad" stroke-width="2"/>' +
          '<path d="M54 80H266" stroke="#8a5a2b" stroke-width="1.5"/>' +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px") +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px;animation-delay:1s") +
          anim("a-roll", '<circle cx="60" cy="80" r="2.6" fill="#d6372e"/>', "--dx:200px;animation-delay:2s") +
          anim("a-wave", '<path d="M22 70q-8 10 0 20M16 66q-12 14 0 28" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-linecap="round"/>', "transform-origin:100% 50%") +
          anim("a-wave", '<path d="M298 70q8 10 0 20M304 66q12 14 0 28" fill="none" stroke="#2f6fc4" stroke-width="2" stroke-linecap="round"/>', "animation-delay:.8s") +
          t(36, 112, "speaker", 8) + t(284, 112, "listener", 8) + t(160, 70, "tight string", 8) +
          t(160, 40, "cotton • yarn • fishing line • floss", 8, "#2f6fc4") +
          '<rect x="30" y="156" width="260" height="8" fill="#f5d76e"/>' +
          (function () { let s = ""; for (let i = 0; i <= 260; i += 26) s += '<path d="M' + (30 + i) + ' 156v4" stroke="#5c4a12"/>'; return s; })() + t(160, 151, "6 m apart", 8);
      }
    },
    "sundial-shadows": {
      alt: "Outdoors, a pencil stands straight up in the center of a round cardboard board. Its shadow slowly swings across the board past hour marks labeled 9 through 3, while a dashed arc shows the Sun's path across the sky. A warning says never look at the Sun.",
      draw: function () {
        let marks = "";
        const hours = ["9", "10", "11", "12", "1", "2", "3"];
        for (let i = 0; i < 7; i++) {
          const a = (200 + i * 23.3) * Math.PI / 180;
          const x = 150 + 78 * Math.cos(a), y = 148 + 17 * Math.sin(a);
          marks += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="1.8" fill="#26292b"/>' + t((x + (i === 3 ? 8 : 0)).toFixed(1), (y - 5).toFixed(1), hours[i], 6.5);
        }
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' +
          '<path d="M24 80Q160 -14 300 80" stroke="#f5c431" stroke-width="2" stroke-dasharray="5 5" fill="none"/>' + sun(258, 50) +
          t(70, 24, "Never look at the Sun!", 8, "#d6372e") +
          '<ellipse cx="150" cy="150" rx="104" ry="24" fill="#d9b98a" stroke="#8a5a2b" stroke-width="2"/>' + marks +
          anim("a-swing", '<path d="M150 150L92 145L92 148Z" fill="#26292b" opacity=".55"/>', "transform-origin:100% 50%;animation-duration:4s!important") +
          '<ellipse cx="150" cy="150" rx="6" ry="3" fill="#e0a84a"/><path d="M150 150V106" stroke="#f5c431" stroke-width="4"/><path d="M148 106l2-5 2 5z" fill="#26292b"/>' +
          '<path d="M282 166l6-14 6 14-6-4z" fill="#d6372e"/>' + t(288, 149, "N", 7) + t(110, 168, "shadow", 7);
      }
    },
    "ramp-friction-angle": {
      alt: "A board ramp covered in sandpaper rests with its high end on a stack of books. A block slides down it from near the top. A curved mark at the bottom shows the ramp angle, and squares of sandpaper, felt, wax paper, and foil wait to be tested.",
      draw: function () {
        return WALL + TABLE + books(205, 140, 8) +
          '<g transform="rotate(-23 40 138)"><rect x="40" y="132" width="180" height="6" fill="#c98a4b" stroke="#8a5a2b"/><rect x="40" y="129" width="180" height="3" fill="#c9a36b"/>' +
          anim("a-roll", '<rect x="176" y="113" width="28" height="16" rx="2" fill="#2f6fc4" stroke="#1f4c8a"/>', "--dx:-110px") + "</g>" +
          '<path d="M80 138A40 40 0 0 0 76.8 122.4" fill="none" stroke="#d6372e" stroke-width="2"/>' + t(98, 132, "angle", 8) +
          '<rect x="236" y="84" width="22" height="16" fill="#c9a36b"/><rect x="282" y="84" width="22" height="16" fill="#7a4b9a"/><rect x="236" y="112" width="22" height="16" fill="#f6f1e2" stroke="#c9d3cc"/><rect x="282" y="112" width="22" height="16" fill="#c9d1d8" stroke="#9aa3ad"/>' +
          '<g fill="#8a6a3a"><circle cx="241" cy="89" r=".9"/><circle cx="248" cy="94" r=".9"/><circle cx="254" cy="88" r=".9"/><circle cx="245" cy="97" r=".9"/></g>' +
          t(247, 108, "sandpaper", 6) + t(293, 108, "felt", 6) + t(247, 136, "wax paper", 6) + t(293, 136, "foil", 6) +
          t(120, 160, "raise slowly until it slides", 8, "#fff");
      }
    },
    "floating-egg-salt": {
      alt: "Two tall glasses of water. In the fresh-water glass an egg rests on the bottom. In the salt-water glass, salt pours in from a spoon and the egg slowly rises toward the top. A salt container stands nearby.",
      draw: function () {
        return WALL + TABLE +
          cup(70, 140, 60, 92, 0.82) + '<ellipse cx="70" cy="127" rx="8" ry="10.5" fill="#fbf3e2" stroke="#c9b38a" stroke-width="1.2"/>' +
          cup(170, 140, 60, 92, 0.82, "#b9dcef") +
          anim("a-lift", '<ellipse cx="170" cy="127" rx="8" ry="10.5" fill="#fbf3e2" stroke="#c9b38a" stroke-width="1.2"/>', "animation-duration:4s!important") +
          '<path d="M200 36h40" stroke="#9aa3ad" stroke-width="3" stroke-linecap="round"/><ellipse cx="192" cy="38" rx="10" ry="5" fill="#d9e6ef" stroke="#9aa3ad" transform="rotate(25 192 38)"/>' +
          anim("a-fall", '<g fill="#fff" stroke="#9aa3ad" stroke-width=".4"><rect x="184" y="46" width="2" height="2"/><rect x="188" y="50" width="2" height="2"/><rect x="181" y="52" width="2" height="2"/></g>', "--dy:26px") +
          '<rect x="246" y="92" width="34" height="48" rx="3" fill="#2f6fc4"/><rect x="250" y="86" width="26" height="8" rx="2" fill="#9aa3ad"/>' + t(263, 120, "SALT", 8, "#fff") +
          t(70, 158, "fresh water", 8, "#fff") + t(170, 158, "salt water", 8, "#fff") + t(220, 26, "10 g at a time", 7);
      }
    },
    "sunscreen-uv-beads": {
      alt: "Outdoors, violet UV rays from the Sun fall on three clear plastic sheets over white beads on dark paper. On the bare sheet the rays reach the bead, which turns purple. The sheets with SPF 15 and SPF 50 sunscreen catch the rays, and their beads are marked with question marks. A color chart from 0 to 4 stands to the side.",
      draw: function () {
        function ray(x, dy, delay) {
          return anim("a-fall", '<path d="M' + x + ' 46v12" stroke="#7a4b9a" stroke-width="2.5" stroke-linecap="round"/>', "--dy:" + dy + "px;animation-delay:" + delay + "s");
        }
        let chart = "";
        for (let i = 0; i < 5; i++) chart += '<rect x="282" y="' + (54 + i * 14) + '" width="14" height="12" fill="#c03fb5" fill-opacity="' + (i * 0.22 + 0.04) + '" stroke="#9aa3ad"/>' + t(304, 63 + i * 14, String(i), 7);
        return OUTSIDE + TABLE + sun(40, 34) + t(84, 30, "UV", 9, "#7a4b9a") +
          ray(112, 76, 0) + ray(112, 76, 0.8) + ray(172, 66, 0.3) + ray(172, 66, 1.1) + ray(232, 66, 0.5) + ray(232, 66, 1.3) +
          '<rect x="84" y="132" width="176" height="8" fill="#2b2f33"/>' +
          anim("a-pulse", '<circle cx="112" cy="131" r="5" fill="#c03fb5"/>') +
          '<circle cx="172" cy="131" r="5" fill="#fff" stroke="#c9d3cc"/><circle cx="232" cy="131" r="5" fill="#fff" stroke="#c9d3cc"/>' +
          '<rect x="88" y="122" width="48" height="3" fill="#dff1fb" stroke="#8fb6cf"/><rect x="148" y="122" width="48" height="3" fill="#dff1fb" stroke="#8fb6cf"/><rect x="208" y="122" width="48" height="3" fill="#dff1fb" stroke="#8fb6cf"/>' +
          '<rect x="152" y="119" width="40" height="3" rx="1.5" fill="#fff" opacity=".9"/><rect x="212" y="119" width="40" height="3" rx="1.5" fill="#fff" opacity=".9"/>' +
          t(172, 114, "?", 9) + t(232, 114, "?", 9) +
          t(112, 156, "bare plastic", 7, "#fff") + t(172, 156, "SPF 15", 7, "#fff") + t(232, 156, "SPF 50", 7, "#fff") +
          '<rect x="278" y="48" width="36" height="78" rx="3" fill="#fff" stroke="#c9d3cc"/>' + chart + t(296, 44, "chart", 7);
      }
    },
    "spoon-heat-conduction": {
      alt: "Metal, plastic, and wooden spoons stand in a mug of hot water with heat rising from it. A dab of butter sits at the same height on each handle. A warm glow creeps up the metal handle and its butter begins to melt. A comparison dab of butter sits on a plate beside a timer.",
      draw: function () {
        return WALL + TABLE +
          '<path d="M135 94L95 30" stroke="#9aa3ad" stroke-width="5" stroke-linecap="round"/>' +
          anim("a-pulse", '<path d="M135 94L113 59" stroke="#e8462e" stroke-width="5" stroke-linecap="round" opacity=".55"/>') +
          '<path d="M155 94V22" stroke="#2f6fc4" stroke-width="6" stroke-linecap="round"/><path d="M175 94L215 30" stroke="#c8a06a" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M103 47l6-3M150 42h10M198 44l6 3" stroke="#26292b" stroke-width="1"/>' +
          anim("a-melt", '<rect x="102" y="43" width="10" height="7" rx="3" fill="#f7dc6f" stroke="#d9b13a"/>') +
          '<rect x="150" y="37" width="10" height="7" rx="3" fill="#f7dc6f" stroke="#d9b13a"/><rect x="198" y="40" width="10" height="7" rx="3" fill="#f7dc6f" stroke="#d9b13a"/>' +
          '<path d="M116 88h78v48a4 4 0 0 1-4 4h-70a4 4 0 0 1-4-4z" fill="#e8eef2" stroke="#5c6a60" stroke-width="2"/><ellipse cx="155" cy="94" rx="36" ry="4" fill="#8fcbec"/>' +
          heat(136, 84) + heat(176, 84, 0.8) +
          t(84, 26, "metal", 8) + t(155, 14, "plastic", 8) + t(228, 26, "wood", 8) + t(155, 120, "hot water", 8) +
          '<ellipse cx="262" cy="136" rx="26" ry="5" fill="#fff" stroke="#c9d3cc"/><rect x="257" y="126" width="10" height="7" rx="3" fill="#f7dc6f" stroke="#d9b13a"/>' +
          t(262, 154, "plate", 8, "#fff") + timer(270, 86);
      }
    },
    "shock-absorber-clay": {
      alt: "A clay ball drops from the 1 meter mark beside an upright meter stick onto a square of bubble wrap. Nearby, a dropped clay ball with a flat bottom has its flat spot measured. Squares of sponge, folded towel, and foam wait to be tested.",
      draw: function () {
        let bubbles = "";
        for (let x = 60; x < 104; x += 8) bubbles += '<circle cx="' + x + '" cy="134" r="3" fill="#fff" stroke="#9cc7e0"/>';
        return WALL + FLOOR + ruler(36, 140, 100, true) +
          '<path d="M50 38h50" stroke="#d6372e" stroke-width="1.5" stroke-dasharray="4 3"/>' + t(76, 32, "1 m drop", 7) +
          anim("a-fall", '<circle cx="80" cy="46" r="8" fill="#e0a84a" stroke="#b5823a"/>', "--dy:76px") +
          '<rect x="56" y="136" width="50" height="4" fill="#dff1fb" stroke="#9cc7e0"/>' + bubbles +
          '<rect x="144" y="136" width="64" height="4" fill="#9aa3ad"/><path d="M164 136q0-13 12-13t12 13z" fill="#e0a84a" stroke="#b5823a"/>' +
          '<path d="M164 116h24M164 113v6M188 113v6" stroke="#26292b" stroke-width="1.2"/>' + t(176, 108, "flat spot width", 7) +
          '<rect x="222" y="124" width="28" height="16" fill="#f5d76e" stroke="#d9a90f"/><g fill="#d9a90f"><circle cx="229" cy="130" r="1.5"/><circle cx="240" cy="134" r="1.5"/><circle cx="244" cy="128" r="1.2"/></g>' +
          '<rect x="256" y="128" width="28" height="4" fill="#8fcbec"/><rect x="256" y="132" width="28" height="4" fill="#5aa6dd"/><rect x="256" y="136" width="28" height="4" fill="#8fcbec"/>' +
          '<rect x="290" y="130" width="24" height="10" fill="#7ac27a" stroke="#4f9a54"/>' +
          t(236, 152, "sponge", 7) + t(270, 152, "towel", 7) + t(302, 152, "foam", 7) + t(80, 152, "bubble wrap", 7);
      }
    },
    "soil-pore-space": {
      alt: "Three clear cups filled to the same line hold gravel, sand, and dried beans. Water pours from a tilted beaker into the gravel cup and fills the spaces between the stones. A yellow line on each cup marks 200 milliliters.",
      draw: function () {
        let gravel = "", sand = "", beans = "";
        for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) gravel += '<circle cx="' + (62 + c * 10.5 + (r % 2) * 4) + '" cy="' + (133 - r * 10) + '" r="5.4" fill="#9aa3ad" stroke="#6f7a82"/>';
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) sand += '<circle cx="' + (128 + c * 5.2 + (r % 2) * 2.4) + '" cy="' + (135 - r * 5) + '" r="1" fill="#b8954f"/>';
        for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) beans += '<ellipse cx="' + (204 + c * 11 + (r % 2) * 4) + '" cy="' + (133 - r * 9) + '" rx="5" ry="3.2" fill="#8a3f2a" transform="rotate(' + ((r + c) % 2 ? 25 : -20) + " " + (204 + c * 11 + (r % 2) * 4) + " " + (133 - r * 9) + ')"/>';
        function glass(x) {
          return '<path d="M' + (x - 26) + ' 78v58a4 4 0 0 0 4 4h44a4 4 0 0 0 4-4V78" fill="none" stroke="#8fb6cf" stroke-width="2"/><path d="M' + (x - 28) + " 90h56" + '" stroke="#f5c431" stroke-width="2"/>';
        }
        return WALL + TABLE +
          anim("a-fill", '<rect x="56" y="90" width="48" height="48" fill="#8fcbec"/>', "animation-duration:5s!important") + gravel +
          '<rect x="126" y="90" width="48" height="48" fill="#e3c98f"/>' + sand +
          '<rect x="196" y="90" width="48" height="48" fill="#f3ead8"/>' + beans +
          glass(80) + glass(150) + glass(220) +
          '<g transform="rotate(40 66 46)"><path d="M54 30h24v30H54z" fill="#fff" fill-opacity=".5" stroke="#8fb6cf" stroke-width="2"/><rect x="55" y="46" width="22" height="13" fill="#8fcbec"/></g>' +
          drop(80, 70, 0, 18) + drop(80, 70, 0.7, 18) +
          t(80, 158, "gravel", 8, "#fff") + t(150, 158, "sand", 8, "#fff") + t(220, 158, "beans", 8, "#fff") + t(282, 93, "200 mL line", 7);
      }
    },
    "shadow-size-distance": {
      alt: "A flashlight on a stack of books shines a cone of light across the table at a white screen. A small cardboard figure on a stick slides between them, and its dark shadow on the screen shrinks as the figure moves closer to the screen. A meter stick runs along the table.",
      draw: function () {
        return WALL + TABLE + books(36, 140, 4) +
          '<path d="M60 98L262 34V140H160z" fill="#fff3c4" opacity=".6"/>' +
          '<rect x="262" y="24" width="44" height="116" fill="#fff" stroke="#c9d3cc"/>' +
          anim("a-shrink", '<rect x="274" y="56" width="20" height="84" rx="2" fill="#26292b" opacity=".75"/>') +
          '<rect x="20" y="92" width="32" height="12" rx="3" fill="#2b2f33"/><path d="M52 90h8v16h-8z" fill="#5c6a60"/>' +
          anim("a-shift", '<rect x="126" y="84" width="10" height="28" fill="#c8a06a" stroke="#8a5a2b"/><path d="M131 112v24" stroke="#8a5a2b" stroke-width="2"/><ellipse cx="131" cy="137" rx="7" ry="3" fill="#d6372e"/>', "--dx:70px") +
          ruler(60, 156, 200) + t(160, 172, "distance from the light", 8, "#fff") + t(284, 18, "screen", 7) + t(36, 84, "flashlight", 7);
      }
    },

    "lung-model": {
      alt: "A clear bottle held by a clamp has a tube through its clay-sealed neck that splits into two pink balloon lungs. A rubber sheet stretched over the open bottom is pulled down by a string, and the balloons swell as it moves down. A grid behind the balloons helps measure their width.",
      draw: function () {
        let grid = "";
        for (let x = 118; x <= 202; x += 8) grid += '<path d="M' + x + ' 56v52" stroke="#cfe0d6"/>';
        for (let y = 56; y <= 108; y += 8) grid += '<path d="M118 ' + y + 'h84" stroke="#cfe0d6"/>';
        return WALL + TABLE +
          '<path d="M250 140V30M250 64h-38" stroke="#5c6a60" stroke-width="4"/><rect x="204" y="58" width="12" height="12" rx="2" fill="#5c6a60"/>' +
          grid +
          '<path d="M145 22h30v12q35 6 35 26v58h-100V60q0-20 35-26z" fill="#fff" fill-opacity=".35" stroke="#8fb6cf" stroke-width="2"/>' +
          '<rect x="145" y="22" width="30" height="9" rx="2" fill="#e0a84a"/>' +
          '<path d="M160 8V52M160 52L142 66M160 52L178 66" fill="none" stroke="#9aa3ad" stroke-width="4" stroke-linejoin="round"/>' +
          anim("a-beat", '<ellipse cx="140" cy="80" rx="14" ry="16" fill="#f29bb0" stroke="#c8607a" stroke-width="1.5"/>', "transform-origin:50% 0") +
          anim("a-beat", '<ellipse cx="180" cy="80" rx="14" ry="16" fill="#f29bb0" stroke="#c8607a" stroke-width="1.5"/>', "transform-origin:50% 0") +
          anim("a-sink", '<path d="M110 118q50 10 100 0" fill="none" stroke="#d6608a" stroke-width="4"/><path d="M160 123v9" stroke="#26292b" stroke-width="1.5"/><circle cx="160" cy="134" r="3.5" fill="#2f6fc4"/>', "--dy:7px") +
          t(184, 12, "windpipe", 7) + t(96, 82, "lung", 7) + t(80, 120, "diaphragm", 7) + t(160, 160, "pull down", 8, "#fff");
      }
    },
    "ocean-currents-model": {
      alt: "A clear tank of room-temperature water. A syringe releases blue cold water at the left end, which sinks and slides along the bottom, while red warm water drifts along the surface the other way. Dashed arrows show the water circling, and tape marks on the bottom are 30 centimeters apart.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="30" y="62" width="260" height="76" rx="3" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/><rect x="32" y="72" width="256" height="65" fill="#cfe9f8"/>' +
          '<path d="M48 80q-6 30 10 48h40" stroke="#2f6fc4" opacity=".3" stroke-width="9" fill="none" stroke-linecap="round"/>' +
          anim("a-roll", '<ellipse cx="74" cy="129" rx="13" ry="5" fill="#2f6fc4" opacity=".75"/>', "--dx:180px") +
          anim("a-roll", '<ellipse cx="74" cy="129" rx="13" ry="5" fill="#2f6fc4" opacity=".75"/>', "--dx:180px;animation-delay:1.5s") +
          anim("a-roll", '<ellipse cx="262" cy="78" rx="13" ry="4" fill="#d6372e" opacity=".6"/>', "--dx:-170px;animation-delay:.6s") +
          '<path d="M276 120V90M272 96l4-8 4 8M44 92v22M40 108l4 8 4-8" fill="none" stroke="#5c6a60" stroke-width="1.5" stroke-dasharray="3 2"/>' +
          '<rect x="42" y="24" width="10" height="42" rx="2" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><rect x="43.5" y="44" width="7" height="20" fill="#2f6fc4"/><path d="M47 66v14" stroke="#9aa3ad" stroke-width="2"/><rect x="40" y="18" width="14" height="5" fill="#5c6a60"/>' +
          thermo(250, 128, 44, 0.5) +
          '<path d="M64 138v7M214 138v7" stroke="#f5c431" stroke-width="3"/>' + t(139, 156, "30 cm", 8, "#fff") +
          t(104, 112, "cold sinks", 7) + t(186, 92, "warm stays on top", 7) + t(76, 18, "cold, blue", 7);
      }
    },
    "eye-model-lens": {
      alt: "A flashlight with an arrow-shaped cutout shines toward a magnifying-glass lens standing in clay. Three yellow light rays from the tip of the arrow pass through the lens and meet on a white screen behind it, where the arrow's image appears upside down. The screen stands for the retina.",
      draw: function () {
        return WALL + TABLE + ruler(24, 156, 270) +
          '<rect x="24" y="100" width="30" height="16" rx="3" fill="#2b2f33"/><rect x="54" y="84" width="6" height="48" fill="#26292b"/><path d="M57 110V92M53 97l4-6 4 6" stroke="#f5c431" stroke-width="2" fill="none"/>' +
          anim("a-pulse", '<g fill="none" stroke="#f5c431" stroke-width="1.6" stroke-linejoin="round" opacity=".9"><path d="M60 90H150L240 130"/><path d="M60 90L240 130"/><path d="M60 90L150 130H240"/></g>') +
          '<ellipse cx="150" cy="110" rx="5" ry="28" fill="#cfe9f8" fill-opacity=".7" stroke="#26292b" stroke-width="3"/><ellipse cx="150" cy="138" rx="10" ry="3" fill="#e0a84a"/>' +
          '<rect x="232" y="72" width="24" height="68" fill="#fff" stroke="#c9d3cc"/><path d="M244 110V128M240 123l4 6 4-6" stroke="#e0a020" stroke-width="2" fill="none"/>' +
          t(150, 74, "lens", 8) + t(244, 66, "screen = retina", 7) + t(48, 78, "object", 7) + t(195, 172, "lens-to-screen distance", 7, "#fff");
      }
    },
    "tsunami-barriers": {
      alt: "A long clear bin holds water at one end and a sloping sand beach with small block houses at the other. A paddle at the left pushes forward to send a wave across the water toward a pile of rocks offshore that acts as a breakwater.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="14" y="68" width="292" height="70" rx="3" fill="#fff" fill-opacity=".35" stroke="#8fb6cf" stroke-width="2"/>' +
          '<rect x="16" y="104" width="224" height="34" fill="#8fcbec"/><path d="M16 104H238" stroke="#5aa6dd" stroke-width="1.5"/>' +
          '<path d="M150 138L290 84H304V138Z" fill="#e3c98f"/><path d="M150 138L290 84" stroke="#c9a96a" stroke-width="1.5"/>' +
          '<g fill="#8a8f94" stroke="#5c6a60" stroke-width=".8"><circle cx="198" cy="114" r="5"/><circle cx="208" cy="112" r="5.5"/><circle cx="203" cy="105" r="4.5"/><circle cx="214" cy="106" r="4"/></g>' +
          anim("a-roll", '<path d="M40 104q14-16 28 0z" fill="#5aa6dd"/>', "--dx:160px") +
          anim("a-shift", '<rect x="26" y="58" width="6" height="78" rx="2" fill="#8a5a2b"/>', "--dx:16px;animation-duration:1.5s!important") +
          '<rect x="54" y="128" width="8" height="10" fill="#5c6a60"/>' +
          '<g><rect x="252" y="87" width="9" height="8" fill="#fff" stroke="#9aa3ad"/><path d="M251 87l5.5-5 5.5 5z" fill="#d6372e"/><rect x="270" y="80" width="9" height="8" fill="#fff" stroke="#9aa3ad"/><path d="M269 80l5.5-5 5.5 5z" fill="#d6372e"/><rect x="288" y="73" width="9" height="8" fill="#fff" stroke="#9aa3ad"/><path d="M287 73l5.5-5 5.5 5z" fill="#d6372e"/></g>' +
          t(30, 52, "wave maker", 7) + t(206, 96, "breakwater", 7) + t(274, 62, "houses", 7) + t(255, 116, "run-up", 7) + t(160, 160, "beach slope", 8, "#fff");
      }
    },
    "glacier-erosion": {
      alt: "A block of ice with gravel frozen into its bottom and a weight on top slides back and forth along a lane on a slab of clay. It leaves long scratches in the clay. A toothpick stands in one groove to measure its depth.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="28" y="130" width="272" height="10" rx="2" fill="#9aa3ad"/>' +
          '<path d="M40 128h240l20-24H60z" fill="#e0a070"/><rect x="40" y="128" width="240" height="8" fill="#c9814f"/>' +
          '<path d="M50 126h228M64 108h228" stroke="#c8a06a" stroke-width="3"/>' +
          '<g stroke="#9c5a33" stroke-width="1.2"><path d="M66 112h150M60 116h160M58 120h150M62 123h140"/></g>' +
          '<path d="M78 104v14" stroke="#c8a06a" stroke-width="2"/><path d="M78 104v3" stroke="#26292b" stroke-width="2"/>' +
          anim("a-shift",
            '<path d="M140 88h50l10-8h-50z" fill="#e6f6ff" stroke="#9cc7e0"/><rect x="140" y="88" width="50" height="30" fill="#cfe9f8" fill-opacity=".9" stroke="#9cc7e0"/><path d="M190 88l10-8v30l-10 8z" fill="#b8ddf2" stroke="#9cc7e0"/>' +
            '<g fill="#6f7a82"><circle cx="146" cy="115" r="2.4"/><circle cx="155" cy="116" r="2"/><circle cx="164" cy="115" r="2.6"/><circle cx="174" cy="116" r="2"/><circle cx="184" cy="115" r="2.4"/></g>' +
            '<rect x="156" y="64" width="22" height="22" rx="2" fill="#9aa3ad"/><ellipse cx="167" cy="64" rx="11" ry="3" fill="#c9d1d8"/>' + t(167, 79, "500 g", 6.5, "#fff"),
            "--dx:70px") +
          t(190, 40, "ice block with gravel frozen in", 8) + t(92, 98, "grooves", 7) + t(160, 152, "modeling clay", 8, "#fff");
      }
    },
    "heart-pump-model": {
      alt: "A jar of red water is capped with a stretched balloon that is pressed down and springs back like a heartbeat. One straw carries red water out through a floppy one-way valve into a measuring cup, and another straw draws water in from a bowl. A metronome keeps the beat.",
      draw: function () {
        return WALL + TABLE +
          '<rect x="100" y="72" width="70" height="68" rx="8" fill="#fff" fill-opacity=".4" stroke="#8fb6cf" stroke-width="2"/><rect x="103" y="88" width="64" height="49" rx="6" fill="#d6372e" opacity=".75"/>' +
          anim("a-sink", '<path d="M98 70q37 8 74 0" fill="none" stroke="#f29bb0" stroke-width="5"/><path d="M135 46v12M131 54l4 6 4-6" stroke="#26292b" stroke-width="1.5" fill="none"/>', "--dy:4px;animation-duration:1s!important") +
          '<path d="M150 130V36H232V76" fill="none" stroke="#f5f5f5" stroke-width="5" stroke-linejoin="round"/><path d="M150 130V36H232V76" fill="none" stroke="#c9d3cc" stroke-width="1"/>' +
          '<path d="M118 130V36H50V108" fill="none" stroke="#f5f5f5" stroke-width="5" stroke-linejoin="round"/><path d="M118 130V36H50V108" fill="none" stroke="#c9d3cc" stroke-width="1"/>' +
          anim("a-roll", '<circle cx="156" cy="36" r="2.5" fill="#d6372e"/>', "--dx:70px") +
          anim("a-roll", '<circle cx="58" cy="36" r="2.5" fill="#d6372e"/>', "--dx:54px;animation-delay:.8s") +
          anim("a-stir", '<path d="M229 76h6l2 8h-10z" fill="#f29bb0"/>') + drop(232, 92, 0, 24, "#d6372e") +
          '<path d="M216 90h32l-3 50h-26z" fill="#fff" fill-opacity=".5" stroke="#8fb6cf" stroke-width="2"/><rect x="220" y="124" width="25" height="15" fill="#d6372e" opacity=".7"/><path d="M216 110h6M216 120h6M216 130h6" stroke="#5c6a60"/>' +
          '<path d="M22 112h56q-4 28-28 28t-28-28z" fill="#d6372e" opacity=".75" stroke="#9aa3ad" stroke-width="2"/>' +
          '<path d="M272 140l12-46 12 46z" fill="#8a5a2b"/>' + anim("a-swing", '<path d="M284 132V98" stroke="#26292b" stroke-width="2"/><rect x="281" y="104" width="6" height="5" fill="#f5c431"/>', "transform-origin:50% 100%") +
          t(254, 74, "one-way valve", 7) + t(50, 104, "blood supply", 7) + t(135, 160, "heart pump", 8, "#fff") + t(232, 160, "mL pumped", 8, "#fff") + t(284, 160, "beat", 8, "#fff");
      }
    },
    "mars-rover-wheels": {
      alt: "On a reddish, rocky model of the Mars surface, a small cardboard rover with a battery pack and camera mast drives toward a checkered finish flag. Its wheels have paddle-like grousers and spin as it rolls.",
      draw: function () {
        function wheel(x, y) {
          let g = "";
          for (let i = 0; i < 8; i++) g += '<rect x="' + (x - 2) + '" y="' + (y - 13) + '" width="4" height="4" fill="#5c6a60" transform="rotate(' + i * 45 + " " + x + " " + y + ')"/>';
          return anim("a-spin-slow", '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#2b2f33"/>' + g + '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#f5c431"/><path d="M' + x + " " + (y - 9) + "v18" + '" stroke="#9aa3ad"/>');
        }
        return '<rect width="320" height="180" fill="#f6d9c4"/><circle cx="270" cy="30" r="8" fill="#fbe9d8"/>' +
          '<path d="M0 132q40-8 80-2t80 0t80-4t80 4V180H0z" fill="#c96a3e"/><path d="M0 150q60-6 120 0t120-2t80 2" stroke="#a9542e" fill="none"/>' +
          '<g fill="#8a4a2c"><ellipse cx="150" cy="134" rx="9" ry="5"/><ellipse cx="190" cy="132" rx="6" ry="4"/><ellipse cx="212" cy="136" rx="10" ry="5"/><ellipse cx="128" cy="138" rx="5" ry="3"/></g>' +
          '<path d="M290 136V86" stroke="#5c6a60" stroke-width="2.5"/><rect x="290" y="86" width="22" height="14" fill="#fff" stroke="#26292b"/><path d="M290 86h5.5v7h-5.5zM301 86h5.5v7h-5.5zM295.5 93h5.5v7h-5.5zM306.5 93h5.5v7h-5.5z" fill="#26292b"/>' +
          anim("a-roll",
            '<rect x="38" y="106" width="64" height="12" rx="2" fill="#c8a06a" stroke="#8a5a2b"/><rect x="50" y="96" width="32" height="10" rx="2" fill="#2b2f33"/><rect x="74" y="98" width="5" height="5" fill="#7ac27a"/>' +
            '<path d="M94 106V82" stroke="#5c6a60" stroke-width="2.5"/><rect x="88" y="76" width="14" height="8" rx="2" fill="#5c6a60"/><circle cx="99" cy="80" r="2" fill="#5aa6dd"/>' +
            '<rect x="42" y="118" width="12" height="6" fill="#f5c431"/><rect x="84" y="118" width="12" height="6" fill="#f5c431"/>' +
            wheel(48, 126) + wheel(92, 126), "--dx:160px;animation-duration:4s!important") +
          t(160, 24, "model Mars course", 8) + t(300, 78, "finish", 7) + t(70, 160, "start", 8, "#fff");
      }
    },
    "weather-station": {
      alt: "An outdoor weather station on the grass: a spinning cup anemometer on a pole, a wind vane that swings with the wind, a rain gauge bottle with a ruler slowly filling, and a white slatted box in the shade holding a thermometer. A cloud drifts by.",
      draw: function () {
        return OUTSIDE + '<rect y="140" width="320" height="40" fill="#8bc47a"/>' +
          anim("a-roll", '<g fill="#fff"><circle cx="40" cy="26" r="10"/><circle cx="54" cy="22" r="13"/><circle cx="68" cy="27" r="9"/><rect x="40" y="26" width="28" height="9"/></g>', "--dx:120px;animation-duration:8s!important") +
          '<path d="M70 140V92" stroke="#5c6a60" stroke-width="3"/><path d="M48 90h44" stroke="#5c6a60" stroke-width="2"/><path d="M48 90a5 5 0 0 1-5-5h5zM92 90a5 5 0 0 0 5-5h-5z" fill="#fff" stroke="#5c6a60" stroke-width="1.2"/><path d="M70 90v-4" stroke="#5c6a60" stroke-width="2"/>' +
          '<circle cx="70" cy="52" r="26" fill="#fff" fill-opacity=".85" stroke="#9aa3ad" stroke-width="1.5"/><path d="M62 77l8 7 8-7" fill="none" stroke="#9aa3ad" stroke-width="1.5"/>' +
          anim("a-spin-slow", '<path d="M52 52h36M70 34v36" stroke="#5c6a60" stroke-width="2"/><g fill="#fff" stroke="#5c6a60" stroke-width="1.5"><path d="M50 46a6 6 0 0 0 0 12z"/><path d="M90 58a6 6 0 0 0 0-12z"/><path d="M64 32a6 6 0 0 0 12 0z"/></g><path d="M64 72a6 6 0 0 1 12 0z" fill="#d6372e" stroke="#5c6a60" stroke-width="1.5"/>') + t(70, 22, "top view", 6.5) +
          '<path d="M140 140V66" stroke="#5c6a60" stroke-width="3"/><path d="M126 84h28M140 76v16" stroke="#9aa3ad" stroke-width="1.5"/>' + t(124, 86, "W", 6) + t(157, 86, "E", 6) + t(140, 74, "N", 6) +
          anim("a-swing", '<path d="M118 62h44" stroke="#26292b" stroke-width="2"/><path d="M162 62l-8-5v10z" fill="#d6372e"/><path d="M118 56l8 6-8 6z" fill="#2f6fc4"/>', "transform-origin:50% 50%;animation-duration:2.4s!important") +
          '<path d="M196 98h22v42h-22z" fill="#fff" fill-opacity=".5" stroke="#8fb6cf" stroke-width="2"/><path d="M194 98l12 10 12-10" fill="none" stroke="#8fb6cf" stroke-width="2"/>' +
          anim("a-fill", '<rect x="198" y="118" width="18" height="20" fill="#8fcbec"/>', "animation-duration:6s!important") +
          ruler(220, 138, 40, true) +
          '<path d="M270 140V94" stroke="#8a5a2b" stroke-width="3"/><rect x="250" y="56" width="40" height="38" fill="#fff" stroke="#9aa3ad" stroke-width="2"/><path d="M254 64h32M254 72h32M254 80h32M254 88h32" stroke="#c9d3cc" stroke-width="2"/>' +
          thermo(270, 88, 26, 0.6) +
          t(70, 104, "anemometer", 7) + t(140, 104, "wind vane", 7) + t(207, 92, "rain gauge", 7) + t(270, 50, "thermometer", 7) + t(270, 112, "(in shade)", 6.5);
      }
    },
    "robotic-hand": {
      alt: "A cardboard hand with straw-piece guides on each finger and strings running from the fingertips down into a cardboard tube. When the strings are pulled, the finger tips curl forward. Red grip pads cover the fingertips, and a plastic cup with washers waits to be lifted.",
      draw: function () {
        function finger(x, delay) {
          return '<rect x="' + x + '" y="52" width="12" height="20" rx="3" fill="#c8a06a" stroke="#8a5a2b"/><rect x="' + (x + 4) + '" y="56" width="4" height="12" fill="#e8eef2" stroke="#9aa3ad" stroke-width=".6"/>' +
            anim("a-melt", '<rect x="' + x + '" y="30" width="12" height="22" rx="3" fill="#c8a06a" stroke="#8a5a2b"/><rect x="' + (x + 1.5) + '" y="30" width="9" height="6" rx="2" fill="#d6372e"/><rect x="' + (x + 4) + '" y="38" width="4" height="10" fill="#e8eef2" stroke="#9aa3ad" stroke-width=".6"/>', "animation-duration:2.4s!important;animation-delay:" + delay + "s");
        }
        return WALL + TABLE +
          '<rect x="124" y="104" width="34" height="36" fill="#b8925e" stroke="#8a5a2b"/>' +
          '<rect x="110" y="70" width="62" height="38" rx="7" fill="#c8a06a" stroke="#8a5a2b"/>' +
          finger(112, 0) + finger(127, 0.1) + finger(142, 0.2) + finger(157, 0.3) +
          '<g transform="rotate(-48 112 98)"><rect x="100" y="76" width="12" height="24" rx="4" fill="#c8a06a" stroke="#8a5a2b"/><rect x="101.5" y="76" width="9" height="6" rx="2" fill="#d6372e"/></g>' +
          '<g fill="none" stroke="#2f6fc4" stroke-width="1"><path d="M118 76V102l20 8M133 76v26l6 8M148 76v26l-6 8M163 76v26l-20 8"/></g>' +
          '<path d="M158 124h18M158 128h22" stroke="#2f6fc4" stroke-width="1"/><circle cx="178" cy="124" r="2.5" fill="#f5c431"/><circle cx="182" cy="128" r="2.5" fill="#f5c431"/>' +
          cup(250, 140, 40, 42, 0) + '<g fill="#9aa3ad" stroke="#5c6a60" stroke-width=".6"><ellipse cx="250" cy="134" rx="8" ry="2.5"/><ellipse cx="250" cy="130" rx="8" ry="2.5"/><ellipse cx="250" cy="126" rx="8" ry="2.5"/></g><path d="M232 98q18-22 36 0" fill="none" stroke="#8a5a2b" stroke-width="1.2"/>' +
          t(196, 34, "grip pads", 7) + t(206, 92, "string tendons", 7) + t(80, 58, "straw guides", 7) + t(250, 160, "load cup", 8, "#fff") + t(141, 160, "cardboard tube", 8, "#fff");
      }
    },
    "light-spectrometer": {
      alt: "A lamp shines toward the narrow slit at one end of a cereal-box spectrometer lying on a table. A piece of a DVD inside the far end spreads the light into colors, shown in a viewing bubble as a band of violet, blue, green, yellow, orange, and red across a millimeter scale.",
      draw: function () {
        const colors = ["#7a4b9a", "#2f6fc4", "#2e9a5a", "#f5c431", "#f08a24", "#d6372e"];
        let band = "", ticks = "";
        colors.forEach(function (c, i) { band += '<rect x="' + (227 + i * 8) + '" y="42" width="8" height="14" fill="' + c + '"/>'; });
        for (let x = 227; x <= 275; x += 4) ticks += '<path d="M' + x + ' 58v' + ((x - 227) % 16 ? 3 : 5) + '" stroke="#26292b" stroke-width=".8"/>';
        return WALL + TABLE +
          '<rect x="22" y="134" width="36" height="6" rx="2" fill="#5c6a60"/><path d="M40 134V74l14-10" stroke="#5c6a60" stroke-width="3" fill="none"/>' +
          anim("a-pulse", '<circle cx="58" cy="62" r="12" fill="#ffe27a" opacity=".55"/>') + '<circle cx="58" cy="62" r="7" fill="#fff6c9" stroke="#9aa3ad" stroke-width="1.5"/>' +
          '<path d="M64 66L90 108" stroke="#f5c431" stroke-width="2" stroke-dasharray="4 3"/>' +
          '<path d="M90 98h140v30H90z" fill="#f5c431" stroke="#c99a2e" stroke-width="2"/><path d="M90 98l14-12h140l-14 12z" fill="#f7d35c" stroke="#c99a2e" stroke-width="2"/><path d="M230 98l14-12v30l-14 12z" fill="#e3b520" stroke="#c99a2e" stroke-width="2"/>' +
          '<path d="M108 106h60M108 112h44" stroke="#d6372e" stroke-width="3"/><rect x="88" y="104" width="4" height="16" fill="#c9d1d8" stroke="#5c6a60" stroke-width=".8"/><path d="M90 106v12" stroke="#26292b" stroke-width="1"/>' +
          '<path d="M234 112l6-6v10z" fill="#9aa3ad" stroke="#5c6a60" stroke-width=".6"/>' +
          '<path d="M240 104L232 72" stroke="#9aa3ad" stroke-dasharray="2 2"/>' +
          '<circle cx="251" cy="52" r="32" fill="#fff" stroke="#9aa3ad" stroke-width="2"/><rect x="227" y="42" width="48" height="14" fill="#26292b"/>' +
          anim("a-pulse", band) + ticks + t(251, 74, "mm scale", 6.5) +
          '<path d="M262 106q12-12 24 0q-12 12-24 0z" fill="#fff" stroke="#26292b" stroke-width="1.5"/><circle cx="274" cy="106" r="3.5" fill="#2f6fc4"/>' +
          t(78, 92, "slit", 7) + t(160, 124, "cereal box", 8) + t(48, 32, "light source", 7) + t(274, 126, "view here", 7) + t(160, 160, "DVD piece spreads the colors", 8, "#fff");
      }
    },
    "seismograph-model": {
      alt: "A cardboard box frame with one open side holds a sand-filled cup hanging by a string, with a marker poking out of its bottom. The box and the paper strip under the marker shake while the heavy cup stays nearly still, drawing a wavy line. A book drops onto the table nearby to make the shaking.",
      draw: function () {
        return WALL + TABLE +
          anim("a-shake",
            '<rect x="96" y="38" width="108" height="100" fill="#c8a06a" stroke="#8a5a2b" stroke-width="2"/><rect x="104" y="46" width="92" height="88" fill="#ead6b2"/>' +
            '<rect x="50" y="128" width="210" height="8" fill="#fff" stroke="#c9d3cc"/>' +
            anim("a-roll", '<path d="M150 132h-8l-3-3-3 5-3-6-3 6-3-4-3 3-3-2h-60" fill="none" stroke="#26292b" stroke-width="1.2"/>', "--dx:-40px")) +
          '<path d="M150 42V84" stroke="#5c6a60" stroke-width="1.5"/>' +
          '<path d="M136 84h28l-4 30h-20z" fill="#fff" stroke="#9aa3ad" stroke-width="1.5"/><rect x="139" y="96" width="22" height="16" fill="#e3c98f"/>' +
          '<rect x="147.5" y="112" width="5" height="16" fill="#26292b"/><path d="M148 128l2 4 2-4z" fill="#26292b"/>' +
          anim("a-fall", '<rect x="246" y="56" width="40" height="12" rx="2" fill="#2f6fc4" stroke="#1f4c8a"/>', "--dy:70px") +
          '<path d="M260 140l-4-6M272 140l4-6" stroke="#e8462e" stroke-width="1.5"/>' +
          t(150, 30, "box frame", 7) + '<path d="M166 96h44" stroke="#5c6a60" stroke-width="1"/>' + t(232, 99, "heavy cup", 7) + t(266, 48, "dropped book", 7) + t(150, 160, "moving paper strip", 8, "#fff");
      }
    }
  };
})();

/* Builds the full SVG for one project (or "" if no drawing exists yet) */
function projectArt(id) {
  const art = PROJECT_ART[id];
  if (!art) return "";
  return '<svg class="pa" viewBox="0 0 320 180" role="img" aria-label="' + art.alt.replace(/"/g, "&quot;") + '">' + art.draw() + "</svg>";
}

/* Independent, original low-cost project artwork. */

Object.assign(PROJECT_ART, (function () {
/* Original 320 x 180 setup illustrations for the affordable Easy expansion. */
const EASY_ART = (() => {
 const wall='<rect width="320" height="180" fill="#eef5ef"/><rect y="140" width="320" height="40" fill="#c98a4b"/><rect y="140" width="320" height="6" fill="#26292b"/>';
 const r=(x,y,w,h,f,s='#51655b',rad=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${f}" stroke="${s}" stroke-width="1.4"/>`;
 const l=(x,y,X,Y,c='#51655b',w=1.5)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
 const p=(d,f,s='#51655b',w=1.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const c=(x,y,rad,f,s='#51655b')=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" stroke="${s}" stroke-width="1.2"/>`;
 const t=(x,y,s,sz=10,color='#163d24')=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${sz}" font-family="Nunito Sans,Arial,sans-serif" font-weight="700" fill="${color}">${s}</text>`;
 const a=(cls,s,style='')=>`<g class="ea-${cls}" style="${style}">${s}</g>`;
 const label=(x,s)=>t(x,167,s,10,'#fff');
 const tray=(x,y,w)=>r(x,y,w,10,'#c9d3cc','#7d8790',3);
 const ruler=(x,y,w,h=14)=>r(x,y,w,h,'#ffe49a','#987b32')+Array.from({length:Math.floor(w/9)},(_,i)=>l(x+5+i*9,y,x+5+i*9,y+(i%2?5:9),'#987b32',1)).join('');
 const vr=(x,y,h)=>r(x,y,14,h,'#ffe49a','#987b32')+Array.from({length:Math.floor(h/8)},(_,i)=>l(x,y+5+i*8,x+(i%2?5:10),y+5+i*8,'#987b32',1)).join('');
 const coin=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="3.5" fill="#bf9550" stroke="#8d682e"/>`;
 const jar=(x,y,w,h,fill)=>r(x,y,w,h,'#ffffff','#7da9bf',6)+r(x+3,y+h-34,w-6,31,fill,'none',3)+l(x+6,y+8,x+6,y+h-8,'#d1ebf4',3);
 const countW=(x,y,n)=>Array.from({length:n},(_,i)=>coin(x,y-i*4)).join('');
 const waterDrop=(x,y)=>p(`M${x} ${y-9}q-9 12 0 15q9-3 0-15z`,'#74c3e9','#367da7');
 const marks=(x,y,opacity=1)=>`<g opacity="${opacity}">`+Array.from({length:10},(_,i)=>l(x+i*5,y,x+i*5+9,y-19,'#53605b',2)).join('')+'</g>';
 const cone=(cx,base,height,color)=>p(`M${cx-38} ${base}Q${cx-20} ${base-8} ${cx} ${base-height}Q${cx+22} ${base-8} ${cx+38} ${base}Z`,color,'#a78b55');
 const entries={
 "pencil-eraser-battle":{alt:"Three erasers beside identical graphite-marked squares; a pink eraser slides over one patch, while lighter and darker example residues show the visual rating comparison.",draw:()=>wall+t(160,18,"Equal pencil marks • equal strokes",11)+r(26,30,268,107,'#ffffff','#c9d3cc',5)+[55,140,225].map((x,i)=>r(x-10,43,72,73,'#f8faf8','#d3ddd6')+marks(x,76,[1,.45,.18][i])+t(x+25,106,['rubber','vinyl','gum'][i],9)).join('')+a('erase',r(49,67,34,15,'#f3a6a6','#ac6666',3),'--ea-x:32px')+r(144,80,35,15,'#fff7d5','#ac9d6d')+r(228,80,32,15,'#d5b477','#ad8e4f')+p('M40 126L111 126L120 129L111 132L40 132Z','#e7b64c','#a07c34')+label(160,'Compare remaining graphite')},
 "sticky-tape-showdown":{alt:"Three equal tape strips grip paper strips on an upright smooth testing board; little cups hang just above a tray, with a coin dropping and one tape edge peeling.",draw:()=>wall+t(160,17,"Same contact area",11)+r(26,27,266,112,'#f3e5cf','#bb985d')+[64,160,255].map((x,i)=>l(x,53,x,95,'#fffbf3',8)+r(x-17,40,34,21,['#a6d8ee','#f3da9d','#9ca6a3'][i])+(i===2?a('peel',p(`M${x+4} 40h13v21l-13-5z`,'#bbbfb8'),'--ea-x:4px'):'')+l(x,91,x-12,105,'#546e61')+l(x,91,x+12,105,'#546e61')+p(`M${x-19} 105h38l-5 25h-28z`,'#d8e8e3')+countW(x,118,i+1)+t(x,34,['clear','masking','duct'][i],9)).join('')+a('fall',coin(160,65),'--ea-y:50px')+tray(28,131,264)+label(160,'Small loads • catch tray')},
 "pinecone-weather-mystery":{alt:"A mature open pinecone and a damp closed cone with a width ruler and droplets; the scales on the damp cone slowly move inward in the demonstration.",draw:()=>{const scales=(x,y,wide)=>Array.from({length:5},(_,i)=>Array.from({length:3},(_,j)=>p(`M${x+(j-1)*wide} ${y+i*15}q-12 8 0 14q12-6 0-14z`,['#c79d65','#b48a52','#a97841'][j],'#80592e')).join('')).join('');return wall+t(160,17,"Measure the widest point",11)+p('M93 31q-35 34-27 73q27 42 54 0q8-39-27-73z','#c2a06d','#79512e')+scales(93,44,20)+p('M226 32q-16 40-15 70q15 25 30 0q1-30-15-70z','#ae8550','#79512e')+a('close-scales',scales(226,45,10),'transform-origin:226px 83px')+a('fall',waterDrop(247,27),'--ea-y:32px')+l(57,85,129,85,'#2f6fc4')+l(59,80,59,90,'#2f6fc4')+l(128,80,128,90,'#2f6fc4')+l(208,86,245,86,'#2f6fc4')+ruler(43,125,100,12)+tray(192,131,68)+label(93,'dry / open')+label(226,'damp / closed')}},
 "rubber-band-stretch-lab":{alt:"A rubber band hangs from a rigid support next to a millimeter ruler. Its small coin cup moves down as the band stretches, above a catch tray.",draw:()=>wall+r(30,21,10,117,'#bfc7c3')+r(30,20,180,8,'#bfc7c3')+vr(182,32,102)+l(109,27,109,40)+a('stretch',p('M101 40q-2 44 8 56q10-12 8-56z','none','#e8a948',5),'transform-origin:109px 40px')+a('slide-down',l(109,94,109,106)+p('M92 105h34l-5 20H97z','#d8e8e3')+countW(109,117,3),'--ea-y:8px')+l(126,42,179,42,'#2f6fc4')+l(126,98,179,98,'#2f6fc4')+t(150,36,'start',8)+t(151,94,'end',8)+tray(51,131,118)+t(244,66,'coins',11)+countW(244,99,4)+label(160,'Measure extension in mm')},
 "sandcastle-challenge":{alt:"Three identical sand towers made from dry, damp and wetter sand rest in trays. Small coin loads are placed on equal flat caps, with one tower showing a collapse illustration.",draw:()=>wall+t(160,17,"Same mold and packing force",11)+[62,160,258].map((x,i)=>tray(x-41,130,82)+p(`M${x-29} 128l7-64h44l7 64z`,['#e8d4a0','#c4ad75','#b79a64'][i],'#a78b55')+r(x-24,59,48,5,'#d9c69d')+countW(x,57,2)+t(x,43,['0 mL','5 mL','10 mL'][i],10)).join('')+a('fall',coin(160,31),'--ea-y:20px')+a('crumble',p('M232 91l17 6-8 17-13-6z','#d0b985'),'transform-origin:240px 105px')+label(62,'dry')+label(160,'slightly damp')+label(258,'wetter')},
 "celery-color-lab":{alt:"Three celery stalks stand in colored water with dye rising through narrow xylem channels. A circular cross section labels colored vascular bundles.",draw:()=>wall+t(160,17,"Time the colored water movement",11)+[47,114,181].map((x,i)=>p(`M${x-24} 92h48l-4 43h-40z`,'#d8f0f8','#91b8cb')+r(x-18,111,36,21,'#d86668','none')+p(`M${x-9} 113l5-82 9-2 5 84z`,'#9acb75','#529762')+p(`M${x+2} 37q15-18 24-10q-4 13-24 18z`,'#55a66b','#32824e')+a('xylem',l(x,112,x+3,46,'#c83e49',2.8),'transform-origin:'+x+'px 112px;animation-delay:'+i*.3+'s')+t(x,27,['0 min','120 min','240 min'][i],9)).join('')+c(261,84,34,'#acd982','#529762')+c(261,84,22,'#daedbe','#79aa6f')+[0,1,2,3,4,5].map(i=>c(261+Math.cos(i)*20,84+Math.sin(i)*20,3,'#c83e49','#9c404a')).join('')+l(278,73,302,50,'#c83e49')+t(294,45,'xylem',9,'#a2343d')+label(160,'Compare dye distance above waterline')},
 "homemade-salad-dressing-lab":{alt:"Three transparent jars contain oil and vinegar with no ingredient, mustard and mayonnaise. Droplets mix then separate into an upper oily layer while a timer tracks the change.",draw:()=>wall+t(160,17,"Shake equally • time separation",11)+[57,160,263].map((x,i)=>jar(x-29,37,58,99,'#e6bf73')+r(x-26,78,52,30,'#f6dc80','none')+r(x-31,31,62,9,'#738779')+a('mix-drops',[0,1,2,3,4,5].map((n)=>c(x-19+(n%3)*19,88+Math.floor(n/3)*18,3,'#f1b84a','#cb9045')).join(''),'--ea-y:24px')+a('separate',r(x-26,70,52,27,'#f3d968','none'),'transform-origin:'+x+'px 70px')+l(x-24,101,x+24,101,'#b5a46d')+t(x,27,['no additive','mustard','mayonnaise'][i],9)).join('')+label(160,'Compare first clear oil layer')},
 "orange-juice-challenge":{alt:"Three orange varieties sit near a manual juicer, a kitchen scale reading grams and a measuring cup. An orange juice stream trickles downward into the collecting cup.",draw:()=>wall+t(160,17,"Juice volume ÷ whole fruit mass",11)+r(20,103,86,35,'#d4e5db')+r(43,117,40,13,'#263c32')+t(63,127,'grams',8,'#fff')+c(63,85,22,'#ed9d38','#c5712a')+p('M63 63q-5-12-14-4q6 8 14 4z','#55a66b')+c(23,82,12,'#efb449','#c5712a')+c(100,83,13,'#d78026','#ab571d')+p('M123 66q38 23 76 0l-10 31h-56z','#f8dfac','#b98b4c')+p('M139 66l22-31 20 31z','#ffb44b','#bd7d2f')+r(146,99,30,6,'#b4bdb2')+a('fall',waterDrop(161,106).replaceAll('#74c3e9','#efab42'),'--ea-y:18px')+jar(222,66,57,70,'#efac43')+[0,1,2,3].map(i=>l(222,88+i*10,231,88+i*10,'#7da9bf')).join('')+t(249,60,'mL',10)+label(61,'weigh')+label(160,'press equally')+label(250,'measure juice')},
 "settling-soil-showdown":{alt:"Three transparent jars of coarse sand, fine sand and silt-rich soil show suspended particles drifting downward and forming sediment layers; a stripe is behind the upper water.",draw:()=>wall+t(160,17,"Same water volume • same soil amount",11)+[58,160,262].map((x,i)=>r(x-31,32,62,106,'#fafeff','#83afbd',6)+r(x-28,48,56,86,'#b9dde5','none',4)+r(x-28,116-i*5,56,18+i*5,['#e1c58a','#c3a479','#9c805c'][i],'none')+a('settle',[...Array(10)].map((_,n)=>c(x-19+(n%3)*19,56+Math.floor(n/3)*9,3-i*.5,['#b69a63','#af8b57','#8b7354'][i],'none')).join(''),'--ea-y:'+String(35-i*10)+'px;animation-duration:'+String(2+i*2)+'s')+r(x-27,59,54,4,'#4a514c','none')+t(x,26,['coarse sand','fine sand','silt-rich'][i],9)).join('')+label(160,'Watch clear water and sediment layers')},
 "the-tipping-point":{alt:"Three containers have narrow, medium and wide base plates. A fourth container on a sloped adjustable board gradually tips near an angle indicator.",draw:()=>wall+t(160,17,"Keep model height and mass the same",11)+[40,106,172].map((x,i)=>r(x-12,44,24,56,'#e4b454','#996f32')+r(x-15-i*5,99,30+i*10,6,'#b79d75','#92754e')+t(x,118,['4 cm','6 cm','8 cm'][i],9)).join('')+p('M205 132L291 93L294 101L208 140Z','#b4aa96','#7d6d50')+p('M270 130h26v-30z','#ded7c4','#b1a27c')+a('tip',r(239,61,24,44,'#e4b454','#996f32')+r(229,104,44,5,'#b79d75','#92754e'),'transform-origin:251px 106px')+p('M207 132h41a38 38 0 0 0-4-15','none','#2f6fc4')+t(243,128,'angle',8,'#2f6fc4')+label(160,'Measure first tipping angle')},
 "sand-mountain-mystery":{alt:"A paper funnel drops grains onto small fine-sand, coarse-sand and gravel piles; side profile rulers and slope arcs show height and angle of repose.",draw:()=>wall+t(160,17,"Equal volume and pouring height",11)+[58,160,262].map((x,i)=>p(`M${x-15} 32h30l-12 20h-6z`,'#fff8dc','#9aa3ad')+a('fall',[0,1,2].map(n=>c(x+(n%2?2:-2),58+n*9,1.5+i*.7,'#ad8a59','none')).join(''),'--ea-y:'+String(23-i*6)+'px')+cone(x,132,45+i*11,['#e7c98b','#c6a46d','#af9878'][i])+l(x,132,x,87-i*11,'#2f6fc4',1.5)+p(`M${x-37} 132h24a24 24 0 0 0-7-18`,'none','#2f6fc4',1.3)+t(x-21,126,'°',9,'#2f6fc4')).join('')+label(58,'fine')+label(160,'coarse')+label(262,'gravel')},
 "shopping-bag-challenge":{alt:"Three same-sized paper shopping bags have one tape strip, double tape and a reinforcement tab. Coins are added gradually, and an attachment point deforms above a low catch tray.",draw:()=>wall+t(160,17,"Same bag and handle length",11)+[57,160,263].map((x,i)=>p(`M${x-33} 75h66v54h-66z`,'#d6ba88','#99794e')+p(`M${x-19} 77q-5-54 19-54t19 54`,'none','#526b5b',3)+r(x-25,72,12+i*4,17,['#dbe7de','#9caf9f','#e6d4a8'][i])+r(x+13-i*4,72,12+i*4,17,['#dbe7de','#9caf9f','#e6d4a8'][i])+countW(x,112,2+i)+tray(x-41,131,82)+t(x,44,['single','double','tab'][i],9)).join('')+a('fall',coin(160,49),'--ea-y:62px')+a('peel',p('M35 74h11l-5 12z','#e5ddd0'),'transform-origin:40px 77px')+label(160,'Observe first handle deformation')},
 "paper-funnel-challenge":{alt:"Three cardstock funnels with different outlet openings feed dry rice into bowls. Small grains stream downward, and a stopwatch times the flow.",draw:()=>wall+t(160,17,"Same 50 g of rice in each funnel",11)+[58,160,262].map((x,i)=>p(`M${x-34} 37h68l-${31-i*3} 43v13h-${6+i*6}v-13z`,'#f9faf8','#99aca0')+p(`M${x-28} 43h56l-20 28h-16z`,'#e7d4a5','#c6a46d')+a('rice',[0,1,2,3].map(n=>r(x-2+(n%2)*4,98+n*6,2.5,4,'#d8bb87','#826b47')).join(''),'--ea-y:16px;animation-duration:'+String(2.4-i*.5)+'s')+p(`M${x-30} 116h60l-9 19h-42z`,'#d9eaf0','#8fb6cf')+t(x,30,[10,15,20][i]+' mm',10,'#2f6fc4')).join('')+c(160,24,7,'#fff','#2f6fc4')+a('clock',l(160,24,160,19,'#2f6fc4'),'transform-origin:160px 24px')+label(160,'Record flow time and jams')},
 "knot-strength-challenge":{alt:"Three different cord knots (reef, sheet bend and overhand bend) are shown on an equal cord test board. Tiny coin cups pull gently, and marker lines show a knot slipping.",draw:()=>wall+t(160,17,"Compare first 2 mm of slip",11)+r(27,28,266,6,'#b9c6bf')+[58,160,262].map((x,i)=>l(x,34,x,57,'#a78b55',3)+p(i===0?`M${x-17} 59q7-15 17 0t17 0q-7 15-17 0t-17 0`:i===1?`M${x-15} 59q-5-21 15-9q22 12 0 23q-19 7-15-14q18 0 32 8`:`M${x-17} 56q20-16 25 1q5 17-14 15q-12-8 6-20l13 13`,'none','#a78b55',3)+a('slide-down',l(x,72,x,102,'#a78b55',3)+p(`M${x-15} 103h30l-5 23h-20z`,'#d4e8df')+countW(x,118,2),'--ea-y:4px')+l(x-17,68,x-9,68,'#d84c40',2)+l(x+8,70,x+17,70,'#d84c40',2)+tray(x-31,131,62)+t(x,44,['reef','sheet bend','overhand'][i],9)).join('')+label(160,'Small load • never attach to people')},
 };
 return Object.freeze(entries);
})();

return EASY_ART;
})());

Object.assign(PROJECT_ART, (function () {
/* Seven original animated setup diagrams, using the Project Center's 320 × 180 palette.
   Animations are demonstrations, not predictions of measured outcomes. */
const MEDIUM_ART = (() => {
  const green='#2e7d4a', ink='#163d24', navy='#245478', blue='#77c5e6', pale='#eef5ef', tan='#c98a4b', brown='#875a32', gold='#f5c431', grey='#6e817d';
  const wall = '<rect width="320" height="180" fill="'+pale+'"/><path d="M0 140H320V180H0Z" fill="'+tan+'"/><path d="M0 140H320V145H0Z" fill="#26292b"/>';
  const T=(x,y,s,size=9,color=ink) => '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-size="'+size+'" font-weight="700" fill="'+color+'">'+s+'</text>';
  const R=(x,y,w,h,fill,stroke='none',r=2)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.4"/>';
  const C=(x,y,r,fill,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.5"/>';
  const L=(d,stroke=ink,w=2,extra='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  const G=(cls,s,style='')=>'<g class="'+cls+'"'+(style?' style="'+style+'"':'')+'>'+s+'</g>';
  const arrow=(x,y,dir='right',col=green)=>dir==='right'?L('M'+(x-12)+' '+y+'h12m-5 -5l5 5-5 5',col,2):L('M'+x+' '+(y+12)+'v-12m-5 5l5 -5 5 5',col,2);
  const ruler=(x,y,w,h)=>R(x,y,w,h,gold,'#af8d24',1)+Array.from({length:7},(_,i)=>L('M'+(x+2)+' '+(y+5+i*(h-10)/6)+'h'+(i%2===0?7:4),'#8e7124',1)).join('');
  const scale=(x,y,h=45)=>R(x,y,15,h,'#f7fbfc',grey,3)+L('M'+(x+4)+' '+(y+7)+'v'+(h-14),navy,1)+[0,1,2,3,4].map(i=>L('M'+(x+4)+' '+(y+7+i*(h-14)/4)+'h6',navy,1)).join('')+R(x+2,y+15,11,3,'#e8462e')+L('M'+(x+7)+' '+(y+h)+'v7',grey,2);
  const wheel=(x,y,r)=>G('a-spin',C(x,y,r,'#e8c796',brown)+C(x,y,2.5,ink)+[0,1,2,3].map(i=>{const a=i*Math.PI/2;return L('M'+x+' '+y+'l'+(Math.cos(a)*r*.78).toFixed(2)+' '+(Math.sin(a)*r*.78).toFixed(2),brown,1.5)}).join(''));
  const cup=(x,y,w,h,c)=>'<path d="M'+x+' '+y+'h'+w+'l-4 '+h+'h-'+(w-8)+'Z" stroke="'+navy+'" stroke-width="1.6" fill="#fff" fill-opacity=".45"/><path d="M'+(x+3)+' '+(y+h*.5)+'h'+(w-6)+'l-2 '+(h*.5-2)+'h-'+(w-10)+'Z" fill="'+c+'" fill-opacity=".85"/>';
  return {
    'siphon-tube-diameter': {
      alt:'A full transparent curved tube connects a raised source tub to a low measuring cup. Blue water flows over the source rim down to the outlet; source level falls and receiving level rises. Three tube width samples are shown.',
      draw:()=>wall+T(160,13,'TUBE DIAMETER • EQUAL HEIGHT DIFFERENCE',9)+R(17,99,106,40,'#d2b28a',brown)+R(25,43,90,56,'#fff',navy,5)+G('a-med-level-down',R(29,53,82,42,blue), 'transform-origin:50% 100%')+L('M25 43v56h90V43',navy,2)+L('M30 53h79',navy,1,'stroke-dasharray="4 3"')+T(66,109,'source tub',8)+R(207,91,72,49,'#fff',navy,2)+G('a-med-level-up',R(211,108,64,28,blue),'transform-origin:50% 100%')+L('M207 91v49h72V91',navy,2)+[0,1,2,3].map(i=>L('M263 '+(100+10*i)+'h12',navy,1)).join('')+T(243,154,'mL collected',9)+L('M53 77V42Q53 25 71 25H144Q170 25 170 51V75Q170 82 177 82H235V92','#657e89',9)+L('M53 77V42Q53 25 71 25H144Q170 25 170 51V75Q170 82 177 82H235V92',blue,6)+L('M53 77V42Q53 25 71 25H144Q170 25 170 51V75Q170 82 177 82H235V92','#f5ffff',2,'class="a-med-flow" stroke-dasharray="10 8"')+G('a-drip',C(235,95,3,blue),'--dy:22px')+L('M122 55h17M130 55v27M122 82h17',green,1.4)+T(138,65,'same',8)+T(138,76,'drop',8)+[3,5,7].map((n,i)=>C(24+30*i,157,8,'#f8fbfc',navy)+C(24+30*i,157,n*0.65,blue)+T(24+30*i,173,n+' mm',7,'#fff')).join('')+T(243,173,'10 s • compare mL/s',8,'#fff')
    },
    'pulley-supporting-rope': {
      alt:'A side-by-side fixed pulley and movable pulley use the same small bottle load. A spring scale measures pull, the wheels rotate, the moving-pulley load lifts, and colored arrows identify the two supporting rope sections.',
      draw:()=>wall+T(160,13,'FIXED VS. MOVABLE PULLEY',10)+R(18,23,284,10,'#c8a06a',brown)+L('M29 33v105M291 33v105',brown,5)+L('M159 43v94','#b6cabe',1,'stroke-dasharray="4 5"')+T(84,44,'1 supporting section',8)+T(236,44,'2 supporting sections',8)+wheel(77,60,13)+L('M64 60v54M64 60Q64 47 77 47Q90 47 90 60v27','#a17643',2.8)+scale(84,88,27)+R(54,109,20,25,blue,navy,4)+R(59,105,10,5,navy)+T(64,153,'fixed wheel',8)+L('M220 33v55M252 88V48','#a17643',2.8)+G('a-med-pulley-load',wheel(236,88,16)+L('M220 88Q220 104 236 104Q252 104 252 88','#a17643',3)+L('M236 104v6',ink,2)+R(226,110,20,24,blue,navy,4)+R(231,106,10,5,navy))+
       L('M218 76l0 -16m-4 5l4-5 4 5M254 76v-16m-4 5l4-5 4 5',green,2)+scale(245,48,30)+T(270,87,'N',9)+T(236,153,'movable wheel',8)+R(35,136,100,6,'#dde3e4',grey)+R(188,136,100,6,'#dde3e4',grey)+T(160,170,'Same load • compare steady spring-scale reading',9,'#fff')
    },
    'natural-dye-washfastness': {
      alt:'Three cups contain turmeric yellow, beet red and onion skin amber dye, with fabric strips absorbing color. Swatches are rinsed in a water basin and compared in paired before and after spaces.',
      draw:()=>wall+T(160,13,'DYE • WASH • COMPARE',10)+[["turmeric","#e2b319"],["beetroot","#b64068"],["onion skin","#bd6b2b"]].map(([name,col],i)=>{let x=16+i*63;return cup(x,37,48,53,col)+R(x+17,22,17,51,'#fff','#a5b2a4',1)+G('a-med-dye',R(x+18,46,15,26,col))+T(x+24,102,name,8)}).join('')+arrow(218,65)+R(242,43,64,54,'#d3e2ea',navy,4)+R(247,63,54,29,blue)+G('a-shake',R(263,52,20,22,'#e1aa32','#9e7e38'))+G('a-rise',C(252,73,3,'#fff')+C(294,65,2,'#fff'))+T(273,106,'equal wash',8)+R(17,118,285,17,'#fdf9ec','#b6cabe')+T(55,129,'BEFORE',8)+T(265,129,'AFTER',8)+['#e2b319','#b64068','#bd6b2b'].map((col,i)=>R(98+i*16,122,13,10,col)+G('a-med-dye-fade',R(190+i*16,122,13,10,col))).join('')+T(160,163,'Score both samples dry, in the same light',9,'#fff')
    },
    'homemade-glue-bond': {
      alt:'Three cups show flour, mixed flour and cornstarch, and cornstarch pastes. A spoon spreads equal paste on a marked paper overlap, a calendar shows 24 hours drying, and a hanging test cup receives small washers above a low catch tray.',
      draw:()=>wall+T(160,13,'MIX • BOND • DRY • TEST',10)+['Flour','Mixed','Starch'].map((n,i)=>cup(15+53*i,28,39,35,['#ede1c2','#e7d9b2','#fff8dd'][i])+T(35+53*i,74,n,8)).join('')+R(15,92,100,22,'#f9f0d9','#a79876')+R(62,98,77,22,'#fefcf3','#a79876')+R(62,98,37,16,'#f1dc9a','#c4ab54',0)+L('M62 124h37M62 121v6M99 121v6',green,1.2)+T(80,134,'3 cm area',7)+G('a-med-glue-spread',L('M68 86l20 -15','#a17643',4)+C(68,86,4,'#e8d39b'))+R(163,28,41,40,'#fff',navy)+R(163,28,41,10,green)+T(183,50,'24 h',11)+T(183,61,'dry',8)+T(260,23,'LOAD TEST',9)+R(224,32,74,7,'#c8a06a',brown)+R(234,39,5,98,'#c8a06a',brown)+R(278,39,5,98,'#c8a06a',brown)+R(250,40,12,27,'#f9f0d9','#a79876')+R(250,62,12,24,'#fff','#a79876')+R(251,63,10,5,'#f1dc9a')+L('M256 86v12',navy,2)+cup(239,101,34,28,'#d1d8d6')+G('a-fall',C(256,91,3,'#9fa7a8',grey),'--dy:25px')+R(224,132,74,6,'#d9e1e1',grey)+T(260,154,'low catch tray',8)+T(160,168,'Same paper, paste amount and drying time',9,'#fff')
    },
    'bottle-water-clock-consistency': {
      alt:'Three inverted clear bottles are open at the top, each with start and 30-second water marks and a cap hole of different size. Their water levels fall into collection cups while a clock hand rotates.',
      draw:()=>wall+T(160,12,'CALIBRATE • REFILL • TIME',10)+[1,2,3].map((n,i)=>{let x=21+i*77;return L('M'+(x+5)+' 24V75q0 8 15 18l2 7h10l2 -7q15 -10 15 -18V24',navy,2)+'<path d="M'+(x+8)+' 76h38q-1 8 -13 16l-2 7h-7l-2 -7q-13 -8 -14 -16Z" fill="'+blue+'"/>'+G('a-med-clock-level',R(x+7,38,40,41,blue),'transform-origin:50% 100%')+L('M'+(x+6)+' 38h43',green,1.5,'stroke-dasharray="3 2"')+L('M'+(x+6)+' 65h43',gold,2,'stroke-dasharray="3 2"')+R(x+21,100,13,5,'#2f6fc4',navy)+C(x+27.5,105,n*.45,'#173c5c')+G('a-drip',C(x+27,108,n*.65+1,blue),'--dy:16px')+cup(x+10,122,34,16,'#b2d8dc')+T(x+27,152,n+' mm',8)}).join('')+
        C(274,64,25,'#fff',green)+C(274,64,2,green)+G('a-med-clock-hand',L('M274 64V46',ink,2.8),'transform-origin:274px 64px')+[0,1,2,3].map(i=>{const a=i*Math.PI/2;return L('M'+(274+Math.sin(a)*19)+' '+(64+Math.cos(a)*19)+'l'+(Math.sin(a)*3)+' '+(Math.cos(a)*3),grey,1.5)}).join('')+T(274,99,'30 s target',8)+T(274,114,'start mark',8)+L('M251 118h46',green,1,'stroke-dasharray="4 2"')+T(274,131,'time mark',8)+L('M251 135h46',gold,2,'stroke-dasharray="4 2"')+T(160,170,'Measure actual time between the two marks',9,'#fff')
    },
    'roller-diameter-force': {
      alt:'A book rests across four cylindrical rollers and is pulled horizontally with a spring scale. Roller wheels rotate and the book moves a little; inset samples show three different measured roller diameters.',
      draw:()=>wall+T(160,13,'ROLLER DIAMETER • PULLING FORCE',10)+R(17,116,286,23,'#d2b28a',brown)+G('a-med-roller-slide',[40,70,100,130].map(x=>wheel(x,106,9)).join(''))+G('a-med-roller-book',R(29,74,119,24,'#2f6fc4',navy,3)+R(33,78,110,17,'#f7f2de','#d2c6a6')+R(29,74,119,4,'#4c80b5')+L('M148 87h34',brown,1.8)+R(182,79,62,16,'#f7fbfc',grey,4)+L('M189 84h43',navy,1)+[0,1,2,3,4].map(i=>L('M'+(190+i*10)+' 84v5',navy,1)).join('')+R(215,80,3,13,'#e8462e')+L('M244 87h24',grey,2)+arrow(282,87))+T(212,72,'spring scale (N)',8)+L('M27 128h149',ink,1.5)+[0,1,2,3,4,5,6,7].map(i=>L('M'+(27+i*20)+' 128v5',ink,1)).join('')+T(105,152,'15 cm path',8)+[6,9,12].map((r,i)=>{let x=55+i*62;return C(x,46,r,'#e6c498',brown)+L('M'+(x-r)+' 46h'+2*r,ink,1,'stroke-dasharray="2 2"')+T(x,65,(i+1)+' cm',8)}).join('')+T(257,44,'Same material',8)+T(257,54,'same book',8)+T(160,171,'Compare steady pull rather than the starting jerk',8,'#fff')
    },
    'weaving-thread-spacing': {
      alt:'A notched cardboard loom carries vertical warp yarn. A shuttle passes alternating over and under the warp while horizontal weft rows form. A separate woven fabric sample is clamped and supports a test cup of washers above a low tray.',
      draw:()=>wall+T(160,12,'WEAVE • KEEP SIZE FIXED • TEST',10)+R(14,24,168,109,'#d7b27c',brown,4)+R(23,32,150,91,'#f5e3c2','#9b784b')+[0,1,2,3,4,5,6,7,8,9].map(i=>{let x=30+i*15;return R(x-1,24,3,7,'#6d543a')+R(x-1,126,3,7,'#6d543a')+L('M'+x+' 31V126',green,2)}).join('')+
        [0,1,2,3,4].map(row=>Array.from({length:9},(_,i)=>L('M'+(30+i*15)+' '+(40+row*12)+'h15',i%2===row%2?'#ca6f41':'#f3ae7f',5)).join('')).join('')+
        [0,1,2,3,4].map(row=>Array.from({length:10},(_,i)=>i%2===row%2?L('M'+(30+i*15)+' '+(36+row*12)+'v8',green,2.8):'').join('')).join('')+G('a-med-weave-row',Array.from({length:9},(_,i)=>L('M'+(30+i*15)+' 101h15',i%2?'#ca6f41':'#f3ae7f',5)).join(''))+G('a-med-shuttle',R(33,96,24,9,'#8f6036',brown,3)+L('M40 100h10','#efb76b',2.6))+
        T(98,154,'warp ↕ / weft ↔',9)+R(199,25,107,7,'#c8a06a',brown)+R(204,32,5,104,'#c8a06a',brown)+R(296,32,5,104,'#c8a06a',brown)+R(232,42,39,5,grey,ink)+R(235,47,33,42,'#e9bd91','#a17643',1)+[0,1,2,3].map(i=>L('M'+(241+i*7)+' 47v42',green,2)).join('')+[0,1,2,3,4].map(i=>L('M235 '+(51+i*8)+'h33','#ca6f41',2)).join('')+R(232,89,39,5,grey,ink)+L('M252 94v9',ink,2)+cup(235,107,34,24,'#d1d8d6')+G('a-fall',C(252,98,3,'#9fa7a8',grey),'--dy:24px')+R(218,134,68,5,'#dbe2e0',grey)+T(253,152,'equal sample sizes',8)+T(160,170,'Change warp spacing, use the same yarn',9,'#fff')
    }
  };
})();

return MEDIUM_ART;
})());

Object.assign(PROJECT_ART, (function () {
/* Four original low-budget mechanical engineering illustrations.
   Shapes are 320 x 180 and use the same pa-t and a-* contract as the existing center. */
const HARD_ART = (function () {
  const WALL='<rect width="320" height="180" fill="#eef5ef"/>';
  const TABLE='<rect y="140" width="320" height="40" fill="#c98a4b"/><rect y="140" width="320" height="6" fill="#26292b"/>';
  const mk=(x,y,text,size=8,color="#163d24")=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" class="pa-t" style="font-size:'+size+'px;fill:'+color+'">'+text+'</text>';
  const wheel=(cx,cy,r,cl)=>'<g class="'+cl+'" style="transform-origin:'+cx+'px '+cy+'px;transform-box:view-box"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#dcb687" stroke="#805f3e" stroke-width="1.8"/><path d="M'+(cx-r+3)+' '+cy+'h'+(r*2-6)+'M'+cx+' '+(cy-r+3)+'v'+(r*2-6)+'" stroke="#907050" stroke-width="1.6"/><circle cx="'+cx+'" cy="'+cy+'" r="3" fill="#556b60" stroke="#30473c"/></g>';
  return {
    "mechanical-motion-machine": {
      alt:"A cardboard automaton has a rotating off-center cam on a hand-cranked shaft. The cam pushes a vertical guided follower, making a small cardboard bird rise and fall beside a ruler. Three different cam profiles are shown.",
      draw:function(){
        return WALL+TABLE+
        '<rect x="20" y="24" width="186" height="116" rx="7" fill="#e5cba7" stroke="#8a5a2b" stroke-width="2"/><path d="M25 29h176v109H25z" fill="#fff7e8" stroke="#c8a06a"/><path d="M28 31h170M28 137h170" stroke="#bc925d" stroke-width="3"/>'+
        '<path d="M39 107h140" stroke="#65796d" stroke-width="6" stroke-linecap="round"/><rect x="37" y="100" width="11" height="14" rx="2" fill="#a7b7b0" stroke="#52675a"/>'+
        '<g class="a-h-cam" style="transform-origin:112px 107px;transform-box:view-box"><circle cx="112" cy="101" r="25" fill="#f1c85a" stroke="#bd842e" stroke-width="2"/><path d="M112 101l18 13M112 101v-18" fill="none" stroke="#b17c29" stroke-width="1.8"/><circle cx="112" cy="107" r="4" fill="#485b52"/></g>'+
        '<path d="M179 107h10l15-17h7" fill="none" stroke="#53695e" stroke-width="4" stroke-linecap="round"/><rect x="207" y="83" width="13" height="14" rx="5" fill="#d0a46b" stroke="#8a5a2b"/>'+
        '<g class="a-h-follower"><rect x="109" y="33" width="6" height="41" rx="2" fill="#997142"/><rect x="101" y="74" width="22" height="2" rx="1" fill="#556c61"/><path d="M100 30q-10-11-20-4l11 8-7 6 17 1 15-7 6-12 14-1-10-6q-12-7-17 1l-2 10z" fill="#3f8d68" stroke="#24573f" stroke-width="1.2"/><circle cx="122" cy="18" r="1.8" fill="#1b3126"/><path d="M131 20l7 3-7 3" fill="#eaaa43"/><path d="M98 32l-8 18m12-16-2 17" stroke="#b37b3e" stroke-width="1.5"/></g>'+
        '<path d="M105 45h14v6h-14zM105 60h14v6h-14z" fill="#d3dcd5" stroke="#62786c"/>'+
        '<path d="M78 75V31" stroke="#2f6fc4" stroke-width="1.7"/><path d="M74 36l4-5 4 5M74 70l4 5 4-5" stroke="#2f6fc4" stroke-width="1.6" fill="none"/><path d="M149 75V27h8v48z" fill="#fff6cf" stroke="#987c3b"/>'+
        Array.from({length:10},(_,i)=>'<path d="M149 '+(29+i*4.5)+'h'+(i%2?4:7)+'" stroke="#7a6338" stroke-width=".8"/>').join("")+
        mk(161,21,"mm",7)+mk(56,90,"shaft",7)+mk(116,133,"CAM",8)+mk(203,78,"crank",7)+
        '<rect x="228" y="26" width="80" height="113" rx="6" fill="#fff" stroke="#c5d5c8"/><path d="M235 43h65" stroke="#c5d5c8"/>'+mk(268,37,"CAM PROFILES",7)+
        '<circle cx="244" cy="60" r="10" fill="#f3d68e" stroke="#b58835"/><circle cx="244" cy="60" r="2" fill="#52675a"/>'+mk(279,62,"center",7)+
        '<circle cx="244" cy="88" r="10" fill="#f3d68e" stroke="#b58835"/><circle cx="244" cy="92" r="2" fill="#52675a"/>'+mk(279,90,"offset",7)+
        '<path d="M244 103q12 15 8 22-8 13-16 0-4-7 8-22z" fill="#f3d68e" stroke="#b58835"/><circle cx="244" cy="124" r="2" fill="#52675a"/>'+mk(279,122,"pear",7)+
        mk(160,161,"ROTATION  →  RISE &amp; FALL",9,"#fff");
      }
    },
    "hand-powered-conveyor-belt":{
      alt:"A cardboard conveyor supports a dark flexible belt around two rotating rollers. Lightweight cubes travel along the top belt toward a catch tray; arrow marks and sliding bearing supports show how the roller position adjusts tension.",
      draw:function(){
        return WALL+TABLE+
        '<path d="M35 119h253v20H35z" fill="#b78d56" stroke="#86613b"/><path d="M41 119l28-18h226l-7 18z" fill="#edcda0" stroke="#a47b4b"/>'+
        '<path d="M53 114V77h12v40M236 114V77h12v40" fill="#cca671" stroke="#8a5a2b" stroke-width="1.6"/><path d="M76 107l31-27m89 27l-31-27" stroke="#aa8350" stroke-width="3"/>'+
        '<rect x="59" y="49" width="190" height="41" rx="20.5" fill="#545f59" stroke="#26392f" stroke-width="2.5"/>'+
        wheel(79,69,17,"a-h-wheel")+wheel(229,69,17,"a-h-wheel")+
        '<rect x="80" y="59" width="149" height="21" fill="#6d8175"/><path d="M80 50h149M229 89H80" fill="none" stroke="#a7bcaf" stroke-width="2.5" stroke-dasharray="8 7" class="a-h-belt"/>'+
        '<g class="a-h-cargo"><rect x="84" y="32" width="17" height="17" rx="2" fill="#e8ba57" stroke="#9f732c"/><path d="M84 32l5-4h17l-5 4zM101 32l5-4v17l-5 4z" fill="#f4d98c" stroke="#ac8236"/><rect x="117" y="32" width="17" height="17" rx="2" fill="#82ae90" stroke="#467458"/><path d="M117 32l5-4h17l-5 4zM134 32l5-4v17l-5 4z" fill="#b3cfb5" stroke="#71937b"/></g>'+
        '<path d="M228 69h22l12 11h9" fill="none" stroke="#53695e" stroke-width="3" stroke-linecap="round"/><rect x="268" y="74" width="12" height="12" rx="4" fill="#c8a06a" stroke="#8a5a2b"/>'+
        '<path d="M253 96h42l-5 24h-32z" fill="#e3e9e1" stroke="#6c8877" stroke-width="1.5"/><path d="M260 112h28" stroke="#bdd3c1" stroke-width="3"/><rect x="266" y="107" width="8" height="8" rx="1" fill="#e8ba57" stroke="#aa8237"/>'+
        '<rect x="204" y="100" width="43" height="10" rx="3" fill="#ead8bd" stroke="#8a5a2b"/><path d="M211 104h28" stroke="#6e775d" stroke-width="3" stroke-linecap="round"/><path d="M208 94h34m-34 0 5-3m-5 3 5 3m29-3-5-3m5 3-5 3" stroke="#2f6fc4" stroke-width="1.5" fill="none"/>'+
        '<path d="M130 19h51l-7-4m7 4-7 4" stroke="#2e7d4a" stroke-width="2" fill="none"/>'+mk(155,13,"BELT TRAVEL",7)+mk(65,94,"roller",7)+mk(282,92,"crank",7)+mk(274,133,"catch tray",7)+mk(224,116,"adjust axle",7)+mk(160,161,"LOOSE  •  SNUG  •  FIRMER",9,"#fff");
      }
    },
    "gravity-marble-sorter":{
      alt:"A low cardboard sorting machine has a hopper, inclined rail chute and long size-selection gap. A small marble drops through the gap into the small bin while a larger marble crosses the rails and enters the large bin. A protractor marks the ramp angle.",
      draw:function(){
        return WALL+TABLE+
        '<path d="M32 124h258v15H32z" fill="#e1c49b" stroke="#966c3f"/><path d="M45 42v82h18V47" fill="#c9a06e" stroke="#8a5a2b"/><path d="M221 105v19h12v-16" fill="#c9a06e" stroke="#8a5a2b"/>'+
        '<path d="M18 16h51l-10 30H36z" fill="#e5cba6" stroke="#8a5a2b" stroke-width="1.8"/><path d="M18 16l7-4h50l-6 4" fill="#f8ecd1" stroke="#8a5a2b"/>'+
        '<circle cx="39" cy="24" r="6" fill="#5da0ca" stroke="#2c6593"/><circle cx="49" cy="21" r="8" fill="#e6ad53" stroke="#a8772d"/><circle cx="55" cy="34" r="5" fill="#5da0ca" stroke="#2c6593"/>'+
        '<path d="M37 44L260 104l-5 17L34 61z" fill="#b88b56" stroke="#87613b" stroke-width="1.5"/><path d="M37 44l10-10 223 60-10 10z" fill="#f3d9aa" stroke="#a17a4e"/><path d="M36 48L260 108" stroke="#f7d6a6" stroke-width="3"/><path d="M41 40L264 100" stroke="#927042" stroke-width="3"/>'+
        '<path d="M106 63l7-9 92 25-8 11z" fill="#496159" stroke="#31473d" stroke-width="1.5"/><path d="M106 63l92 27M113 54l91 25" fill="none" stroke="#f3dcad" stroke-width="2.5"/>'+
        '<path d="M126 49h30" stroke="#2f6fc4" stroke-width="1.5"/><path d="M126 46v6m30-6v6" stroke="#2f6fc4"/>'+mk(141,45,"fixed gap",7)+
        '<g class="a-h-small-marble"><circle cx="58" cy="42" r="4.7" fill="#5ba6cf" stroke="#22628f" stroke-width="1.2"/><circle cx="56.6" cy="40.4" r="1.4" fill="#d6f2ff"/></g>'+
        '<g class="a-h-large-marble"><circle cx="55" cy="38" r="7.3" fill="#e5a74f" stroke="#a77127" stroke-width="1.3"/><circle cx="52.7" cy="35.5" r="2.1" fill="#fff0c6"/></g>'+
        '<path d="M139 88v16m-4-5 4 5 4-5" stroke="#2f6fc4" stroke-width="1.8" fill="none" stroke-dasharray="4 3"/>'+
        '<path d="M107 111h73l-7 28h-59z" fill="#e4eef4" stroke="#5384a3" stroke-width="1.8"/><path d="M237 113h64l-5 26h-54z" fill="#fff1d7" stroke="#ba8746" stroke-width="1.8"/>'+
        '<circle cx="127" cy="130" r="4" fill="#5da0ca" stroke="#2c6593"/><circle cx="137" cy="130" r="4" fill="#5da0ca" stroke="#2c6593"/><circle cx="151" cy="130" r="4" fill="#5da0ca" stroke="#2c6593"/><circle cx="259" cy="130" r="7" fill="#e5a74f" stroke="#a77127"/><circle cx="276" cy="130" r="7" fill="#e5a74f" stroke="#a77127"/>'+
        '<path d="M54 124h45M54 124l40-19M72 124a18 18 0 0 0-1-8" fill="none" stroke="#2e7d4a" stroke-width="1.6"/>'+mk(85,113,"θ",9)+mk(82,132,"angle",7)+mk(143,118,"small",7)+mk(266,121,"large",7)+mk(47,10,"hopper",7)+mk(160,161,"GRAVITY  •  SIZE SEPARATION",9,"#fff");
      }
    },
    "working-canal-lock":{
      alt:"An open-air canal lock has an upper reservoir, a central chamber holding a floating toy boat, and a lower reservoir. Both main gates remain closed while water flows through an adjustable inlet at the bottom. The upper surface falls as the central water rises and lifts the boat.",
      draw:function(){
        return WALL+TABLE+
        '<rect x="13" y="44" width="294" height="96" rx="5" fill="#dce8df" stroke="#789986" stroke-width="2"/><path d="M16 45h289" stroke="#c1d8c7" stroke-width="3"/>'+
        '<g class="a-h-upper-water" style="transform-box:view-box;transform-origin:109px 136px"><rect x="17" y="57" width="91" height="79" fill="#86c3e8"/><path d="M17 57h91" stroke="#458ab6" stroke-width="2"/><path d="M23 65q10-3 20 0t20 0t20 0t20 0" stroke="#cdeeff" stroke-width="1.5" fill="none"/></g>'+
        '<g class="a-h-lock-water" style="transform-box:view-box;transform-origin:160px 136px"><rect x="114" y="104" width="92" height="32" fill="#86c3e8"/><path d="M114 104h92" stroke="#458ab6" stroke-width="2"/><path d="M121 111q9-3 18 0t18 0t18 0t18 0" stroke="#cdeeff" stroke-width="1.5" fill="none"/></g>'+
        '<rect x="211" y="104" width="92" height="32" fill="#86c3e8"/><path d="M211 104h92" stroke="#458ab6" stroke-width="2"/>'+
        '<g class="a-h-boat"><path d="M140 97h40l-7 13h-25z" fill="#d7a366" stroke="#8d613a" stroke-width="1.5"/><path d="M146 97v-7h11v7m2 0v-13h3v13" fill="#fff6d6" stroke="#957d4c"/><path d="M162 85l11 4-11 3z" fill="#e8a13e"/><path d="M146 102h27" stroke="#f4d8ae" stroke-width="1.3"/></g>'+
        '<path d="M108 104h7v10h-7zM108 126h7v10h-7zM206 44h7v92h-7z" fill="#bb966c" stroke="#8a5a2b" stroke-width="1.5"/><g class="a-h-gate-rise"><rect x="103" y="42" width="17" height="61" rx="2" fill="#ead3ad" stroke="#947345" stroke-width="1.5"/><path d="M106 50h11m-11 8h11m-11 8h11m-11 8h11m-11 8h11m-11 8h11" stroke="#ac8958" stroke-width="1"/><path d="M108 42v-7h7v7" fill="none" stroke="#947345" stroke-width="2"/></g><rect x="201" y="42" width="17" height="94" rx="2" fill="#ead3ad" stroke="#947345" stroke-width="1.5"/><path d="M205 50h11m-11 12h11m-11 12h11m-11 12h11m-11 12h11m-11 12h11m-11 12h11" stroke="#ac8958" stroke-width="1"/>'+
        '<path d="M95 119h34" stroke="#246c98" stroke-width="2" stroke-dasharray="5 3" class="a-h-flow"/><path d="M130 119l-7-4v8z" fill="#246c98"/><rect class="a-h-inlet-flap" x="105" y="114" width="4" height="12" fill="#e99e3c" stroke="#9e632e"/>'+
        '<path d="M17 44h10v92H17zM292 44h10v92h-10z" fill="#fff7d6" stroke="#ae925c"/>'+
        Array.from({length:10},(_,i)=>'<path d="M18 '+(49+i*9)+'h'+(i%2?4:8)+'M293 '+(49+i*9)+'h'+(i%2?4:8)+'" stroke="#806e45" stroke-width=".7"/>').join("")+
        '<path d="M188 101V68" stroke="#2e7d4a" stroke-width="1.7"/><path d="M184 73l4-5 4 5" fill="none" stroke="#2e7d4a" stroke-width="1.5"/>'+
        mk(60,33,"UPPER CANAL",8)+mk(160,33,"LOCK CHAMBER",8)+mk(265,33,"LOWER CANAL",8)+mk(111,16,"UPPER GATE",7)+mk(209,16,"GATE CLOSED",7)+mk(160,132,"inlet flow →",7)+mk(160,161,"WATER LEVELS EQUALIZE BEFORE GATE OPENS",8,"#fff");
      }
    }
  };
})();

return HARD_ART;
})());
