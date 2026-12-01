/* =========================================================
   Museum artwork — simple drawings made for this site
   (not photographs). MuseumArt.svg("trex", 200) returns SVG markup.
   Every drawing uses a 200 × 200 canvas. Dinosaur pictures are
   reconstructions: an artist's best guess from fossil bones.
   ========================================================= */
(function () {
  "use strict";
  // tiny seeded random numbers so textures look the same every time
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function tile(c1, c2) {
    return '<defs><linearGradient id="IDbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="200" height="200" rx="18" fill="url(#IDbg)"/>';
  }
  function ground(c) { return '<path d="M0 168h200v14a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="' + c + '"/>'; }
  function dots(n, seed, x0, y0, w, h, r0, r1, colors, op) {
    const r = rng(seed); let s = "";
    for (let i = 0; i < n; i++) s += '<circle cx="' + (x0 + r() * w).toFixed(1) + '" cy="' + (y0 + r() * h).toFixed(1) + '" r="' + (r0 + r() * (r1 - r0)).toFixed(1) + '" fill="' + colors[i % colors.length] + '"' + (op ? ' opacity="' + op + '"' : "") + "/>";
    return s;
  }
  const ROCK = "M38 132Q30 96 58 76Q84 52 122 60Q160 66 168 100Q176 134 146 150Q110 166 72 158Q44 152 38 132Z";
  function rock(base, inner, seed) {
    return '<defs><clipPath id="IDrk"><path d="' + ROCK + '"/></clipPath><radialGradient id="IDsh" cx="40%" cy="35%" r="70%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>' +
      '<ellipse cx="102" cy="166" rx="66" ry="8" fill="#000" opacity=".18"/><path d="' + ROCK + '" fill="' + base + '"/><g clip-path="url(#IDrk)">' + inner + '</g><path d="' + ROCK + '" fill="url(#IDsh)"/>';
  }

  const D = {
    /* ---------- dinosaurs (reconstructions) ---------- */
    trex: function () {
      return tile("#ffe9c2", "#f7c98b") + '<circle cx="160" cy="40" r="18" fill="#fff4d6"/>' + ground("#c98a4b") +
        '<path d="M92 110L84 146L80 166H94L96 146L104 118Z" fill="#4f6e28"/>' +
        '<path d="M20 88Q60 78 72 92L74 112Q50 106 20 88Z" fill="#6b8f3a"/>' +
        '<ellipse cx="96" cy="100" rx="40" ry="26" fill="#6b8f3a"/>' +
        '<path d="M118 88Q132 72 140 66L152 84Q140 96 126 110Z" fill="#6b8f3a"/>' +
        '<path d="M132 52Q150 44 178 52Q187 58 185 66L171 70L185 74Q183 83 172 85Q150 87 136 77Q127 64 132 52Z" fill="#6b8f3a"/>' +
        '<path d="M171 70l3 4 3-4 3 4 3-4" fill="none" stroke="#fff" stroke-width="2"/>' +
        '<circle cx="160" cy="59" r="4" fill="#fff"/><circle cx="161" cy="59" r="2" fill="#222"/>' +
        '<path d="M100 104Q120 112 116 134L112 166H130L124 160L126 132Q128 106 110 96Z" fill="#5d7f32"/>' +
        '<path d="M128 100l9 7-3 4" fill="none" stroke="#4f6e28" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M60 92q20-8 40-2" fill="none" stroke="#86a84f" stroke-width="5" stroke-linecap="round" opacity=".6"/>';
    },
    triceratops: function () {
      return tile("#e4f2d0", "#c7e3a6") + ground("#9c7a4c") +
        '<path d="M14 116Q40 106 54 112V126Q34 124 14 116Z" fill="#a0683c"/>' +
        '<rect x="60" y="126" width="15" height="40" rx="6" fill="#7d4f2c"/><rect x="112" y="126" width="15" height="40" rx="6" fill="#7d4f2c"/>' +
        '<ellipse cx="96" cy="114" rx="48" ry="28" fill="#a0683c"/>' +
        '<rect x="74" y="128" width="16" height="40" rx="6" fill="#8e5a32"/><rect x="124" y="128" width="16" height="40" rx="6" fill="#8e5a32"/>' +
        '<path d="M130 70Q150 48 172 64Q178 92 160 112L136 112Q124 92 130 70Z" fill="#d8a066"/>' +
        '<path d="M136 74q14-12 28-2M134 88q16-8 30 0" fill="none" stroke="#b97f48" stroke-width="3"/>' +
        '<path d="M140 98Q162 92 184 108Q188 116 178 121L152 126Q138 118 140 98Z" fill="#a0683c"/>' +
        '<path d="M178 108l12 2-8 10z" fill="#5a3a20"/>' +
        '<path d="M158 98L192 72L164 104Z" fill="#f3ead6"/><path d="M150 96L176 66L156 100Z" fill="#e8dcc2"/>' +
        '<path d="M178 106L190 92L184 108Z" fill="#f3ead6"/>' +
        '<circle cx="160" cy="106" r="3.5" fill="#fff"/><circle cx="161" cy="106" r="1.8" fill="#222"/>';
    },
    stegosaurus: function () {
      let plates = "";
      [[60, 96, 16, 22], [76, 86, 18, 28], [94, 82, 20, 32], [112, 84, 19, 30], [130, 92, 16, 24], [146, 100, 13, 18], [44, 106, 12, 16]].forEach(function (p) {
        plates += '<path d="M' + (p[0] - p[2] / 2) + " " + (p[1] + 8) + "L" + p[0] + " " + (p[1] - p[3]) + "L" + (p[0] + p[2] / 2) + " " + (p[1] + 8) + 'Z" fill="#d1683c" stroke="#a54a28" stroke-width="2"/>';
      });
      return tile("#d9eef7", "#b7dcee") + ground("#8aa35a") + plates +
        '<rect x="66" y="128" width="13" height="38" rx="5" fill="#4d7a55"/><rect x="122" y="128" width="13" height="38" rx="5" fill="#4d7a55"/>' +
        '<ellipse cx="100" cy="118" rx="54" ry="26" fill="#5f9467"/>' +
        '<path d="M150 112Q176 100 190 92L192 102Q170 116 150 128Z" fill="#5f9467"/>' +
        '<path d="M182 96l8-14M186 98l12-8M178 100l4-16M188 100l10 0" stroke="#e8dcc2" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M50 118Q34 116 22 128Q20 136 30 138Q44 138 52 130Z" fill="#5f9467"/>' +
        '<circle cx="30" cy="128" r="2.5" fill="#222"/>' +
        '<rect x="80" y="130" width="13" height="38" rx="5" fill="#57885e"/><rect x="134" y="130" width="13" height="38" rx="5" fill="#57885e"/>';
    },
    tracks: function () {
      let s = tile("#f2dcb0", "#e1bd84");
      [[40, 150, -8], [70, 120, 6], [100, 92, -8], [130, 62, 6], [160, 34, -8]].forEach(function (t) {
        s += '<g transform="translate(' + t[0] + " " + t[1] + ") rotate(" + (t[2] - 30) + ')" fill="#9c6b3a"><ellipse cx="0" cy="6" rx="7" ry="8"/><path d="M-3 0L-12 -18L-6 -19L0 -2Z"/><path d="M-1 -2L0 -24L5 -24L3 -2Z"/><path d="M2 0L12 -17L16 -14L5 2Z"/></g>';
      });
      return s + dots(30, 7, 10, 10, 180, 180, .8, 2, ["#c9a06a"], .7);
    },
    notdino: function () {
      return tile("#dff1ff", "#7fc3e8") + '<path d="M0 120h200v62a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="#2f7fb8"/>' +
        '<path d="M100 52L40 30L70 58L20 70L96 66Z M100 52L160 30L130 58L180 70L104 66Z" fill="#7a5b8f"/><path d="M92 56Q100 46 112 50L128 44L112 58Q100 64 92 56Z" fill="#5f4675"/>' +
        '<path d="M60 160Q90 140 120 152Q140 158 154 150Q150 166 120 170Q86 172 60 160Z" fill="#3d6a5a"/><path d="M118 150Q130 120 150 112Q158 110 158 118Q148 122 132 150Z" fill="#3d6a5a"/>' +
        '<path d="M80 164l-14 14M110 170l-6 16" stroke="#2f5547" stroke-width="7" stroke-linecap="round"/><circle cx="153" cy="115" r="2" fill="#fff"/>';
    },
    bible: function () {
      return tile("#fff6dc", "#f3dca4") + '<g opacity=".5" stroke="#f5c431" stroke-width="4"><path d="M100 50V14M70 56L52 24M130 56L148 24M58 72L26 56M142 72L174 56"/></g>' +
        '<path d="M100 82Q70 66 30 72V158Q70 152 100 168Z" fill="#fff" stroke="#8a5a2b" stroke-width="4"/><path d="M100 82Q130 66 170 72V158Q130 152 100 168Z" fill="#fffdf5" stroke="#8a5a2b" stroke-width="4"/>' +
        '<g stroke="#b9a27a" stroke-width="2.5"><path d="M42 90q24-4 48 4M42 104q24-4 48 4M42 118q24-4 48 4M42 132q24-4 48 4M110 94q24-8 48-4M110 108q24-8 48-4M110 122q24-8 48-4M110 136q24-8 48-4"/></g>';
    },
    /* ---------- space ---------- */
    rocky: function () {
      return tile("#1b2152", "#0b1030") + dots(30, 3, 5, 5, 190, 190, .5, 1.6, ["#fff"], .8) +
        '<circle cx="38" cy="104" r="11" fill="#b9b2a8"/><circle cx="76" cy="104" r="19" fill="#e9c27a"/><circle cx="124" cy="104" r="20" fill="#3d8ee0"/><path d="M112 96q8-6 14 2t12 4q-4 10-14 4t-12-10z" fill="#4caf50"/><circle cx="168" cy="104" r="14" fill="#d9603b"/>';
    },
    giants: function () {
      return tile("#1b2152", "#0b1030") + dots(30, 4, 5, 5, 190, 190, .5, 1.6, ["#fff"], .8) +
        '<circle cx="52" cy="64" r="34" fill="#e8b98a"/><path d="M20 54h64M18 70h68" stroke="#c98a5a" stroke-width="6"/><ellipse cx="64" cy="76" rx="8" ry="5" fill="#c0563a"/>' +
        '<ellipse cx="142" cy="66" rx="50" ry="12" fill="none" stroke="#d9c08a" stroke-width="6" transform="rotate(-12 142 66)"/><circle cx="142" cy="66" r="26" fill="#f0d27a"/>' +
        '<circle cx="62" cy="148" r="22" fill="#9fe3e8"/><path d="M62 118a6 30 0 0 0 0 60" fill="none" stroke="#cdeef0" stroke-width="2"/><circle cx="140" cy="148" r="22" fill="#4a6fe0"/>';
    },
    moons: function () {
      return tile("#1b2152", "#0b1030") + dots(30, 5, 5, 5, 190, 190, .5, 1.6, ["#fff"], .8) +
        '<circle cx="56" cy="70" r="30" fill="#a89a88"/><g fill="#8a7d6c"><circle cx="46" cy="62" r="8"/><circle cx="66" cy="82" r="6"/></g>' +
        '<circle cx="142" cy="78" r="28" fill="#e3a54a"/><circle cx="142" cy="78" r="33" fill="#e8b25e" opacity=".35"/>' +
        '<circle cx="98" cy="146" r="26" fill="#efe7da"/><path d="M76 136q22 8 44-4M80 154q18-10 40 4M90 128l16 36" stroke="#a5683a" stroke-width="2" fill="none"/>';
    },
    telescope: function () {
      return tile("#1b2152", "#0b1030") + dots(40, 6, 5, 5, 190, 190, .5, 1.6, ["#fff"], .8) +
        '<g transform="rotate(-20 60 80)"><rect x="30" y="66" width="70" height="28" rx="4" fill="#cfd6df"/><rect x="96" y="70" width="10" height="20" fill="#8c96a3"/><rect x="40" y="40" width="40" height="22" fill="#2f5fb0"/><rect x="40" y="98" width="40" height="22" fill="#2f5fb0"/></g>' +
        '<g transform="translate(136 130)"><path d="M-36 30L36 30L28 44L-28 44Z" fill="#7d5aa8"/>' +
        [[0, 0], [-14, -8], [14, -8], [-14, 8], [14, 8], [0, -16], [0, 16]].map(function (p) { return '<polygon points="' + [0, 1, 2, 3, 4, 5].map(function (k) { const a = Math.PI / 3 * k; return (p[0] + Math.cos(a) * 8).toFixed(1) + "," + (p[1] + Math.sin(a) * 8).toFixed(1); }).join(" ") + '" fill="#e8b63c" stroke="#a87e1c"/>'; }).join("") + "</g>";
    },
    /* ---------- animals ---------- */
    "a-whale": function () {
      return tile("#cfe9fb", "#5aa7df") + '<path d="M20 110Q40 74 104 78Q150 80 160 100L184 84L180 104L192 124L166 112Q140 134 90 132Q34 130 20 110Z" fill="#3a6ea5"/>' +
        '<path d="M28 116Q60 128 96 128Q130 128 150 116" stroke="#b9d7ee" stroke-width="3" fill="none"/><path d="M40 120h70M44 125h60" stroke="#6b97c3" stroke-width="2"/>' +
        '<path d="M76 118q-4 18 14 22" fill="#2f5e90" stroke="#2f5e90" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="102" r="3" fill="#fff"/>' +
        '<path d="M60 76q-4-12 4-20M64 76q2-12 12-16" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>';
    },
    "a-bat": function () {
      return tile("#3a3466", "#1e1a3e") + '<circle cx="150" cy="44" r="18" fill="#fff4d6"/>' +
        '<path d="M100 92Q70 60 20 74Q40 86 36 104Q56 96 66 112Q76 100 96 110Z M100 92Q130 60 180 74Q160 86 164 104Q144 96 134 112Q124 100 104 110Z" fill="#6b4a3a"/>' +
        '<ellipse cx="100" cy="102" rx="13" ry="20" fill="#7d5544"/><path d="M90 84l4-12 4 10M102 82l4-10 4 12" fill="#7d5544"/><circle cx="95" cy="90" r="2" fill="#fff"/><circle cx="105" cy="90" r="2" fill="#fff"/>';
    },
    "a-penguin": function () {
      return tile("#e6f4ff", "#a9d4f0") + '<path d="M0 160h200v22a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="#fff"/>' +
        '<ellipse cx="100" cy="106" rx="38" ry="58" fill="#1e2630"/><ellipse cx="100" cy="116" rx="26" ry="46" fill="#fff"/>' +
        '<path d="M82 66q-6 14 2 26" stroke="#f2b632" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M118 66q6 14-2 26" stroke="#f2b632" stroke-width="7" fill="none" stroke-linecap="round"/>' +
        '<path d="M96 62l14 6-14 4z" fill="#f08a24"/><circle cx="92" cy="60" r="3" fill="#fff"/><path d="M62 96q-14 30-4 46" stroke="#1e2630" stroke-width="12" stroke-linecap="round" fill="none"/>' +
        '<ellipse cx="88" cy="164" rx="10" ry="4" fill="#f08a24"/><ellipse cx="112" cy="164" rx="10" ry="4" fill="#f08a24"/>';
    },
    "a-gecko": function () {
      return tile("#fbe7c4", "#e9c08a") + ground("#d8a868") +
        '<path d="M24 120Q20 104 40 102Q60 98 74 108L140 108Q160 104 176 112Q186 120 174 128Q156 136 140 130L74 130Q50 140 30 132Q22 128 24 120Z" fill="#f2c94a"/>' +
        '<path d="M40 118Q30 112 26 118" fill="none" stroke="#e0a92a" stroke-width="3"/>' +
        dots(22, 11, 70, 106, 100, 24, 2, 4, ["#4a3a22"]) +
        '<path d="M76 130l-10 18M90 130l6 18M132 130l-8 18M146 128l8 16" stroke="#e8b23a" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="164" cy="114" r="4" fill="#222"/><path d="M178 120q-6 4-12 2" stroke="#8a5a2b" stroke-width="2" fill="none"/>';
    },
    "a-frog": function () {
      return tile("#dff5e1", "#7cc48a") + '<ellipse cx="100" cy="168" rx="80" ry="14" fill="#3d8a8f"/>' +
        '<ellipse cx="100" cy="120" rx="54" ry="38" fill="#4c9b3a"/><circle cx="74" cy="84" r="16" fill="#4c9b3a"/><circle cx="126" cy="84" r="16" fill="#4c9b3a"/>' +
        '<circle cx="74" cy="82" r="9" fill="#f5e6a3"/><circle cx="126" cy="82" r="9" fill="#f5e6a3"/><circle cx="74" cy="82" r="5" fill="#222"/><circle cx="126" cy="82" r="5" fill="#222"/>' +
        '<path d="M70 114q30 16 60 0" stroke="#2f6b25" stroke-width="3" fill="none"/><ellipse cx="100" cy="136" rx="30" ry="16" fill="#e8f0b8"/>' +
        '<path d="M50 144q-16 10-6 18h22M150 144q16 10 6 18h-22" fill="#3f8a30"/>';
    },
    "a-shark": function () {
      return tile("#cfe9fb", "#2f7fb8") + '<path d="M20 104Q60 76 120 84L132 56L144 88Q170 94 184 104Q170 114 140 118L176 140L132 124Q90 132 46 120Q30 116 20 104Z" fill="#8c9aa8"/>' +
        '<path d="M26 106Q70 122 132 118" fill="#e9eef3" stroke="none"/><path d="M28 108Q60 124 120 120Q80 128 40 118Z" fill="#e9eef3"/>' +
        '<path d="M86 116l-10 22 26-16z" fill="#7a8896"/><circle cx="44" cy="98" r="3" fill="#222"/><path d="M60 98v10M66 98v10M72 98v10" stroke="#6b7884" stroke-width="2"/>';
    },
    "a-bee": function () {
      return tile("#fff6cc", "#ffe27a") + '<circle cx="40" cy="160" r="18" fill="#f07ab0"/><circle cx="40" cy="160" r="6" fill="#f5c431"/>' +
        '<ellipse cx="86" cy="72" rx="24" ry="14" fill="#e8f6ff" opacity=".85" transform="rotate(-24 86 72)"/><ellipse cx="116" cy="70" rx="24" ry="14" fill="#e8f6ff" opacity=".85" transform="rotate(24 116 70)"/>' +
        '<ellipse cx="112" cy="104" rx="38" ry="24" fill="#f5c431"/><path d="M98 82v44M114 80v48M130 84v40" stroke="#2b2b2b" stroke-width="8"/>' +
        '<circle cx="70" cy="100" r="16" fill="#3a2f22"/><circle cx="64" cy="96" r="3" fill="#fff"/><path d="M62 86q-8-14-16-12M70 85q-2-14 6-18" stroke="#2b2b2b" stroke-width="2.5" fill="none"/>' +
        '<path d="M88 124l-6 16M102 126l0 18M118 126l6 16M84 120l-14 8M134 122l12 10M96 126l-10 14" stroke="#2b2b2b" stroke-width="3" stroke-linecap="round"/>';
    },
    "a-spider": function () {
      let web = '<g stroke="#ffffff" stroke-width="1.2" opacity=".7" fill="none">';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; web += '<path d="M100 100L' + (100 + Math.cos(a) * 110).toFixed(0) + " " + (100 + Math.sin(a) * 110).toFixed(0) + '"/>'; }
      [24, 44, 64, 84].forEach(function (r) { web += '<circle cx="100" cy="100" r="' + r + '"/>'; });
      web += "</g>";
      let legs = "";
      [[-1, -40], [-1, -14], [-1, 14], [-1, 40], [1, -40], [1, -14], [1, 14], [1, 40]].forEach(function (l) {
        const s = l[0], a = l[1] * Math.PI / 180;
        legs += '<path d="M' + (100 + s * 10) + " 92Q" + (100 + s * 40) + " " + (92 + Math.sin(a) * 30 - 24) + " " + (100 + s * 62) + " " + (92 + Math.sin(a) * 60) + '" stroke="#1e1e1e" stroke-width="4" fill="none" stroke-linecap="round"/>';
      });
      return tile("#cfe6d6", "#8fbf9c") + web + legs + '<ellipse cx="100" cy="88" rx="12" ry="10" fill="#2b2b2b"/><ellipse cx="100" cy="116" rx="20" ry="24" fill="#2b2b2b"/>' +
        '<path d="M88 106h24M86 116h28M88 126h24" stroke="#f5c431" stroke-width="4"/>';
    },
    "a-octopus": function () {
      let t = "";
      for (let i = 0; i < 8; i++) {
        const x = 52 + i * 14, d = i % 2 ? 1 : -1;
        t += '<path d="M' + x + " 110Q" + (x + d * 14) + " 140 " + (x - d * 4) + " 160Q" + (x - d * 14) + " 172 " + (x + d * 6) + ' 178" stroke="#d9603b" stroke-width="9" fill="none" stroke-linecap="round"/>';
      }
      return tile("#d7f0ff", "#4fa3d1") + t + '<ellipse cx="100" cy="82" rx="42" ry="40" fill="#e46e45"/>' +
        '<circle cx="86" cy="92" r="7" fill="#fff"/><circle cx="114" cy="92" r="7" fill="#fff"/><circle cx="86" cy="93" r="3.5" fill="#222"/><circle cx="114" cy="93" r="3.5" fill="#222"/>' +
        dots(8, 13, 70, 54, 60, 26, 2, 4, ["#f39a76"]);
    },
    "a-seastar": function () {
      const pts = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 74; pts.push((100 + Math.cos(a) * r).toFixed(1) + "," + (104 + Math.sin(a) * r).toFixed(1)); }
      return tile("#ffe9d6", "#f2b98a") + '<polygon points="' + pts.join(" ") + '" fill="#e8742c" stroke="#c4561c" stroke-width="4" stroke-linejoin="round"/>' + dots(26, 17, 60, 64, 80, 80, 1.6, 3, ["#ffd2a6"]);
    },
    /* ---------- rocks & minerals ---------- */
    granite: function () { return tile("#f3efe8", "#ddd3c4") + rock("#d9c9bd", dots(140, 21, 30, 50, 150, 120, 2, 7, ["#f2e8e1", "#2b2b2b", "#e7b8a8", "#9a8f86", "#f7f2ec"]), 1); },
    basalt: function () { return tile("#e9edf0", "#c9d1d8") + rock("#3a3d42", dots(160, 22, 30, 50, 150, 120, .6, 1.6, ["#4b4f55", "#2c2e32"]), 2); },
    pumice: function () { return tile("#eef3f6", "#cfe0ea") + rock("#e4dfd2", dots(70, 23, 30, 50, 150, 120, 1.5, 6, ["#b9b19f", "#cfc8b6"]), 3); },
    sandstone: function () {
      let s = ""; for (let y = 54; y < 170; y += 14) s += '<path d="M20 ' + y + 'q60 -6 160 4" stroke="#c98a4b" stroke-width="5" fill="none" opacity=".5"/>';
      return tile("#fff1dc", "#f2d3a8") + rock("#e2b27a", s + dots(120, 24, 30, 50, 150, 120, .8, 1.8, ["#f3d3a6", "#b98654"]), 4);
    },
    limestone: function () {
      let shells = ""; const r = rng(25);
      for (let i = 0; i < 6; i++) { const x = 60 + r() * 90, y = 80 + r() * 60; shells += '<path d="M' + x.toFixed(0) + " " + y.toFixed(0) + 'a10 10 0 1 1 14 0z" fill="none" stroke="#a89f86" stroke-width="2"/><path d="M' + (x + 7).toFixed(0) + " " + y.toFixed(0) + "l0 -9M" + (x + 3).toFixed(0) + " " + y.toFixed(0) + "l-3 -7M" + (x + 11).toFixed(0) + " " + y.toFixed(0) + 'l3 -7" stroke="#a89f86" stroke-width="1.5"/>'; }
      return tile("#f6f4ea", "#e2ddc8") + rock("#d9d2bd", shells + dots(60, 26, 30, 50, 150, 120, .6, 1.4, ["#c4bca4"]), 5);
    },
    marble: function () { return tile("#f4f6f8", "#dfe5ea") + rock("#f4f1ec", '<path d="M30 90Q80 70 110 110T190 100M40 130Q90 120 120 150M70 60Q90 100 80 160" stroke="#b9bcc4" stroke-width="3" fill="none"/><path d="M50 110Q100 96 150 130" stroke="#d7d9de" stroke-width="6" fill="none"/>', 6); },
    slate: function () {
      let s = ""; for (let y = 50; y < 175; y += 9) s += '<path d="M20 ' + y + 'L190 ' + (y - 10) + '" stroke="#4a5560" stroke-width="2" opacity=".7"/>';
      return tile("#e9edf2", "#c8d0da") + rock("#5c6873", s, 7);
    },
    minerals: function () {
      return tile("#f1ecff", "#d8ceff") + '<path d="M30 150l10-40 16-6 10 46z" fill="#e8f0f2" stroke="#b7c4c8" stroke-width="2"/>' +
        '<path d="M80 150l8-60 12-14 12 14 8 60z" fill="#f4f0ff" stroke="#b9a8e8" stroke-width="2"/><path d="M100 76v74M88 90l12 60 12-60" stroke="#d8ceff" stroke-width="1.5" fill="none"/>' +
        '<path d="M140 120l16-16 16 16-16 30z" fill="#e8fbff" stroke="#7fc3d6" stroke-width="2"/><path d="M140 120h32M156 104v46" stroke="#bfeaf5" stroke-width="1.5"/>' +
        '<g font-family="Nunito Sans, sans-serif" font-weight="800" font-size="16" fill="#4a3a8a" text-anchor="middle"><text x="48" y="172">1</text><text x="100" y="172">7</text><text x="156" y="172">10</text></g>';
    },
    /* ---------- ocean ---------- */
    reef: function () {
      return tile("#7fd3f0", "#1f7fa8") + '<path d="M0 160Q50 150 100 158T200 156v26a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="#e8d6a8"/>' +
        '<path d="M40 160V120M40 132l-12-14M40 126l12-16M40 140l14-8" stroke="#f07ab0" stroke-width="8" stroke-linecap="round" fill="none"/>' +
        '<path d="M88 160Q70 100 110 90Q140 100 120 160Z" fill="#c9774a" opacity=".85"/><path d="M96 150l8-50M108 150l2-54M116 150l-4-50" stroke="#e8a07a" stroke-width="2"/>' +
        '<ellipse cx="160" cy="150" rx="22" ry="16" fill="#9fc65a"/><path d="M142 148q18-10 36 0M144 156q16-8 32 0" stroke="#6f9a34" stroke-width="2" fill="none"/>' +
        '<path d="M120 56q14-10 28 0q-14 10-28 0zM148 56l8-6v12z" fill="#f5c431"/><path d="M56 76q10-8 20 0q-10 8-20 0zM76 76l6-5v10z" fill="#ff8a3d"/>';
    },
    kelp: function () {
      let k = "";
      [40, 80, 124, 164].forEach(function (x, i) {
        k += '<path d="M' + x + " 186Q" + (x - 14) + " 140 " + (x + 6) + " 100T" + (x - 4) + ' 14" stroke="#6b7a2a" stroke-width="5" fill="none"/>';
        for (let y = 160; y > 30; y -= 26) k += '<ellipse cx="' + (x + (y % 52 ? 12 : -12)) + '" cy="' + (y - i * 4) + '" rx="12" ry="5" fill="#8a9a3a" transform="rotate(' + (y % 52 ? -30 : 30) + " " + x + " " + y + ')"/><circle cx="' + x + '" cy="' + (y - i * 4) + '" r="3" fill="#a8b24a"/>';
      });
      return tile("#5fc3d6", "#1d5f7a") + '<g opacity=".25" fill="#fff"><path d="M30 0l20 0-40 200h-10z"/><path d="M110 0l14 0-30 200h-10z"/></g>' + k;
    },
    vent: function () {
      let worms = "";
      [118, 126, 134, 142, 150].forEach(function (x, i) { worms += '<path d="M' + x + " 170V" + (140 - i % 2 * 10) + '" stroke="#f4efe6" stroke-width="6"/><ellipse cx="' + x + '" cy="' + (138 - i % 2 * 10) + '" rx="5" ry="8" fill="#d6322c"/>'; });
      return tile("#123047", "#050d18") + '<path d="M0 170h200v12a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="#2b2b33"/>' +
        '<path d="M60 170L70 90H90L100 170Z" fill="#4a4040"/><path d="M80 90Q60 60 78 40T70 0" stroke="#1a1a1a" stroke-width="22" fill="none" opacity=".85"/><path d="M80 90Q64 64 80 44" stroke="#3a3232" stroke-width="10" fill="none" opacity=".6"/>' + worms;
    },
    angler: function () {
      return tile("#0d1630", "#02050e") + dots(20, 31, 5, 5, 190, 190, .5, 1.2, ["#6fc7ff"], .5) +
        '<circle cx="132" cy="58" r="16" fill="#fff6a8" opacity=".25"/><circle cx="132" cy="58" r="7" fill="#fff6a8"/><path d="M96 92Q110 54 126 58" stroke="#3a3f4a" stroke-width="3" fill="none"/>' +
        '<path d="M30 120Q40 80 90 86Q130 92 140 120Q130 150 90 152Q46 152 30 120Z" fill="#3a3f4a"/><path d="M30 120l-18-20v44z" fill="#2c3038"/>' +
        '<path d="M100 130Q120 124 140 120Q128 146 100 140Z" fill="#141820"/><path d="M106 130l4 6 4-7 4 6 4-7 4 6 4-6" stroke="#e6e6e6" stroke-width="2" fill="none"/>' +
        '<circle cx="116" cy="106" r="5" fill="#9fb4d6"/>';
    },
    /* ---------- plants ---------- */
    pea: function () {
      return tile("#eef8e2", "#c8e6a6") + ground("#8a6a4a") +
        '<path d="M100 168V30" stroke="#4f8a2f" stroke-width="5"/>' +
        '<ellipse cx="74" cy="132" rx="20" ry="12" fill="#6fae45"/><ellipse cx="126" cy="112" rx="20" ry="12" fill="#6fae45"/><ellipse cx="76" cy="86" rx="18" ry="11" fill="#6fae45"/>' +
        '<path d="M100 60q22-6 22 10t-12 8" stroke="#6fae45" stroke-width="3" fill="none"/><path d="M100 98q-26 0-24 14t12 4" stroke="#6fae45" stroke-width="3" fill="none"/>' +
        '<path d="M108 44q20-18 30 0q-14 10-30 0z" fill="#fff"/><path d="M110 46q14 -2 22 8" stroke="#e7d6f0" stroke-width="3" fill="none"/>' +
        '<path d="M104 140q30-4 46 14q-30 10-46-14z" fill="#79b84a"/><g fill="#a8d46e"><circle cx="118" cy="146" r="4"/><circle cx="128" cy="148" r="4"/><circle cx="138" cy="151" r="4"/></g>';
    },
    fern: function () {
      let f = "";
      [[100, 170, -60], [100, 170, -100], [100, 170, -140], [100, 170, -30], [100, 170, -160]].forEach(function (p, i) {
        const a = p[2] * Math.PI / 180, ex = p[0] + Math.cos(a) * 120, ey = p[1] + Math.sin(a) * 120;
        f += '<path d="M' + p[0] + " " + p[1] + "Q" + ((p[0] + ex) / 2) + " " + ((p[1] + ey) / 2 - 20) + " " + ex.toFixed(0) + " " + ey.toFixed(0) + '" stroke="#3f7f3a" stroke-width="4" fill="none"/>';
        for (let t = 0.15; t < 0.95; t += 0.1) {
          const x = p[0] + (ex - p[0]) * t, y = p[1] + (ey - p[1]) * t - Math.sin(t * Math.PI) * 18;
          f += '<ellipse cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" rx="' + (10 * (1 - t) + 3).toFixed(0) + '" ry="3.5" fill="#5da64f" transform="rotate(' + (p[2] + 90) + " " + x.toFixed(0) + " " + y.toFixed(0) + ')"/>';
          if (i === 1 && t > 0.3 && t < 0.8) f += '<circle cx="' + (x + 4).toFixed(0) + '" cy="' + (y + 2).toFixed(0) + '" r="1.8" fill="#8a5a2b"/>';
        }
      });
      return tile("#e4f3df", "#b4dba8") + ground("#7a5a3a") + f;
    },
    pine: function () {
      return tile("#e2f1ff", "#b9dbf2") + ground("#8aa35a") + '<rect x="64" y="130" width="14" height="40" fill="#7a4f2c"/>' +
        '<path d="M71 26L30 86H50L22 132H120L92 86H112Z" fill="#2f6b3a"/>' +
        '<g transform="translate(148 120)"><ellipse rx="16" ry="26" fill="#9c6b3a"/>' + [-16, -8, 0, 8, 16].map(function (y) { return '<path d="M-14 ' + y + 'q14 8 28 0" stroke="#6f4a26" stroke-width="2.5" fill="none"/>'; }).join("") + "</g>";
    },
    flower: function () {
      let pet = "";
      for (let i = 0; i < 6; i++) pet += '<ellipse cx="62" cy="58" rx="12" ry="26" fill="#f07ab0" transform="rotate(' + i * 60 + ' 62 84)"/>';
      return tile("#fff0f6", "#f8cfe2") + '<path d="M62 84V176" stroke="#4f8a2f" stroke-width="5"/>' + pet + '<circle cx="62" cy="84" r="10" fill="#f5c431"/>' +
        '<circle cx="144" cy="112" r="38" fill="#e0453a"/><path d="M144 74q-4-12 6-18" stroke="#6b4a2a" stroke-width="4" fill="none"/>' +
        '<circle cx="144" cy="112" r="28" fill="#fff3d6"/><g fill="#5a3a20"><ellipse cx="138" cy="106" rx="3" ry="5"/><ellipse cx="150" cy="106" rx="3" ry="5"/><ellipse cx="138" cy="120" rx="3" ry="5"/><ellipse cx="150" cy="120" rx="3" ry="5"/></g>';
    },
    parts: function () {
      return tile("#eef8e2", "#cfe8b4") + '<path d="M0 120h200v62a18 18 0 0 1-18 18H18A18 18 0 0 1 0 182z" fill="#8a6a4a"/>' +
        '<path d="M100 120V40" stroke="#4f8a2f" stroke-width="6"/><ellipse cx="76" cy="78" rx="24" ry="12" fill="#6fae45"/><ellipse cx="124" cy="62" rx="24" ry="12" fill="#6fae45"/>' +
        '<path d="M100 120q-10 20-30 30M100 120q12 24 34 34M100 120v44M86 140l-12 4M114 146l14-2" stroke="#f3e6c8" stroke-width="3" fill="none"/>' +
        '<path d="M100 104l-8-18M100 70l10-14" stroke="#7fd0ff" stroke-width="3" stroke-dasharray="4 4" marker-end="url(#IDar)"/>';
    },
    /* ---------- plate boundaries (side views) ---------- */
    "p-apart": function () {
      return '<rect width="200" height="200" rx="18" fill="#dff1ff"/><path d="M0 80h200v40H0z" fill="#2f7fb8"/>' +
        '<path d="M0 120h92l8-14 8 14h92v30H0z" fill="#8a6a4a"/><path d="M0 150h200v50H0z" fill="#e0703a"/>' +
        '<path d="M100 196V124" stroke="#ffb04a" stroke-width="6"/><path d="M92 112l8-12 8 12" fill="#5a4a3a"/>' +
        '<path d="M70 134h-40M30 134l8-6M30 134l8 6M130 134h40M170 134l-8-6M170 134l-8 6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    "p-together": function () {
      return '<rect width="200" height="200" rx="18" fill="#dff1ff"/><path d="M0 80h100v40H0z" fill="#2f7fb8"/>' +
        '<path d="M0 120h96L150 196H0z" fill="#5a6a7a"/><path d="M100 120L120 70L140 96L160 60L200 90V200H150Z" fill="#8a6a4a"/>' +
        '<path d="M120 70l-4-10 10 4z" fill="#e0453a"/><path d="M0 196h200v4H0z" fill="#e0703a"/>' +
        '<path d="M20 106h40M60 106l-8-6M60 106l-8 6M188 140h-30M158 140l8-6M158 140l8 6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>';
    },
    "p-past": function () {
      return '<rect width="200" height="200" rx="18" fill="#efe4cf"/><rect x="10" y="20" width="86" height="160" rx="6" fill="#b48a5a"/><rect x="104" y="20" width="86" height="160" rx="6" fill="#9c7448"/>' +
        '<path d="M100 14V186" stroke="#5a3a20" stroke-width="4" stroke-dasharray="10 6"/>' +
        '<path d="M53 140V60M53 60l-8 10M53 60l8 10M147 60v80M147 140l-8-10M147 140l8-10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        '<path d="M92 100l8-6 8 6-8 6z" fill="#e0453a"/>';
    },
    /* the pea plant with numbered parts for the labeling activity */
    "pea-label": function () {
      function pin(n, x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="11" fill="#163d24"/><text x="' + x + '" y="' + (y + 5) + '" text-anchor="middle" font-family="Nunito Sans, sans-serif" font-weight="800" font-size="14" fill="#fff">' + n + "</text>"; }
      return D.pea().replace('fill="#8a6a4a"/>', 'fill="#8a6a4a"/><path d="M100 170q-8 14-20 22M100 170q8 12 22 20M100 170v26" stroke="#f3e6c8" stroke-width="3" fill="none"/>') +
        '<g stroke="#163d24" stroke-width="2"><path d="M124 40L150 26M60 136L34 140M114 72L150 80M140 150L168 162M100 100L170 104M96 186L60 190"/></g>' +
        pin(1, 160, 22) + pin(2, 24, 142) + pin(3, 160, 82) + pin(4, 178, 166) + pin(5, 180, 104) + pin(6, 48, 190);
    }
  };
  // Animal-group cards reuse the animal drawings
  D["g-mammal"] = D["a-whale"]; D["g-bird"] = D["a-penguin"]; D["g-reptile"] = D["a-gecko"]; D["g-amphibian"] = D["a-frog"];
  D["g-fish"] = D["a-shark"]; D["g-arthropod"] = D["a-bee"]; D["g-invert"] = D["a-octopus"];

  let n = 0;
  window.MuseumArt = {
    svg: function (key, size) {
      const f = D[key];
      if (!f) return "";
      const id = "m" + (n++) + "-";
      const arrow = '<defs><marker id="IDar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7fd0ff"/></marker></defs>';
      return '<svg viewBox="0 0 200 200" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' + (arrow + f()).replace(/ID/g, id) + "</svg>";
    },
    has: function (key) { return !!D[key]; }
  };
})();
