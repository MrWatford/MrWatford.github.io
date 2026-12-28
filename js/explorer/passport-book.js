/* Explorer Passport book — draws the passport (cover, identity, map of stamps, collection, badges, journal,
 * customize, backup) into any element with  data-explorer-passport .
 * Needs passport-core.js and registry.js first. Plain script.
 */
(function () {
  'use strict';
  var P = window.ExplorerPassport, R = window.ExplorerRegistry, A = window.ExplorerAvatar, X = window.ExplorerExtras;
  if (!P || !R || !A || !X) return;
  var SRC = (document.currentScript && document.currentScript.src) || location.href;
  var ROOT = new URL('../../', SRC).href;            // site root
  var ASSETS = new URL('assets/', SRC).href;
  var uid = 0, worldD = null, SHAPES = null, state = { open: false, tab: 'identity', sel: null, jMore: false, cat: 'outfit', fresh: {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var hash = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
  var reduced = function () { return P.reducedMotion ? P.reducedMotion() : false; };

  // ---------- shared SVG definitions (filters + gradients) ----------
  var DEFS = '<svg class="pp-defs" aria-hidden="true" focusable="false"><defs>' +
    '<filter id="pp-ink" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="4" result="n"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="9" result="m"/>' +
    '<feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.65" result="ma"/><feComposite in="d" in2="ma" operator="in"/></filter>' +
    '<filter id="pp-wash" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="3" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="6"/></filter>' +
    '<linearGradient id="pp-foil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".45" stop-color="#e5bd62"/><stop offset=".55" stop-color="#b8892f"/><stop offset="1" stop-color="#f0d27f"/></linearGradient>' +
    '<linearGradient id="pp-foil-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e3a1"/><stop offset=".5" stop-color="#c99a3e"/><stop offset="1" stop-color="#f3d98f"/></linearGradient>' +
    '<radialGradient id="pp-brass" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fbe7a6"/><stop offset=".5" stop-color="#c8963c"/><stop offset="1" stop-color="#6e4a16"/></radialGradient>' +
    '<radialGradient id="pp-silver" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9bec4"/><stop offset="1" stop-color="#5d6268"/></radialGradient>' +
    '<radialGradient id="pp-bronze" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".5" stop-color="#b06d36"/><stop offset="1" stop-color="#5a3013"/></radialGradient>' +
    '</defs></svg>';

  function icon(name, x, y, s, color, sw) {
    var d = R.ICONS[name] || R.ICONS.compass;
    return '<path d="' + d + '" transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="none" stroke="' + color + '" stroke-width="' + (sw || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"/>';
  }
  function shapePath(shape, inset) {
    var i = inset || 0;
    switch (shape) {
      case 'hex': return '<polygon points="' + [[80, 6 + i], [144 - i, 43], [144 - i, 117], [80, 154 - i], [16 + i, 117], [16 + i, 43]].map(function (p) { return p.join(','); }).join(' ') + '"/>';
      case 'octagon': return '<polygon points="' + [[52, 8 + i], [108, 8 + i], [152 - i, 52], [152 - i, 108], [108, 152 - i], [52, 152 - i], [8 + i, 108], [8 + i, 52]].map(function (p) { return p.join(','); }).join(' ') + '"/>';
      case 'rect': return '<rect x="' + (6 + i) + '" y="' + (26 + i) + '" width="' + (148 - 2 * i) + '" height="' + (108 - 2 * i) + '" rx="' + (10 - i / 2) + '"/>';
      case 'oval': return '<ellipse cx="80" cy="80" rx="' + (74 - i) + '" ry="' + (56 - i) + '"/>';
      case 'shield': return '<path d="M80 ' + (6 + i) + 'L' + (148 - i) + ' 28V80c0 40-32 62-68 ' + (74 - i) + 'C44 142 ' + (12 + i) + ' 120 ' + (12 + i) + ' 80V28z"/>';
      default: return '<circle cx="80" cy="80" r="' + (74 - i) + '"/>';
    }
  }
  /** One inked stamp. */
  function stampSVG(a, earned, date) {
    var id = 'pps' + (++uid), ink = earned ? a.ink || (R.DEPTS[a.dept] || {}).ink || '#5a3b1a' : '#9b8a6a';
    var circ = a.shape === 'circle' || a.shape === 'hex' || a.shape === 'octagon' || a.shape === 'shield' || !a.shape;
    var tight = a.shape === 'hex' || a.shape === 'shield';   // narrower shapes: tighter lettering, no inner line, so words stay inside
    var title = String(a.title).toUpperCase(), place = String(a.place || '').toUpperCase();
    var rot = earned ? ((hash(a.id) % 15) - 7) : 0;
    var t = '<svg viewBox="0 0 160 160" role="img" aria-label="' + esc(a.title + (earned ? ', collected' : ', not collected yet')) + '">' +
      '<g transform="rotate(' + rot + ' 80 80)" ' + (earned ? 'filter="url(#pp-ink)"' : '') + ' opacity="' + (earned ? .92 : .8) + '">' +
      '<g fill="none" stroke="' + ink + '" stroke-width="' + (earned ? 4 : 2) + '"' + (earned ? '' : ' stroke-dasharray="5 5"') + '>' + shapePath(a.shape) + '</g>' +
      (tight ? '' : '<g fill="none" stroke="' + ink + '" stroke-width="1.4">' + shapePath(a.shape, 9) + '</g>');
    if (circ) {
      // pick a letter size that always fits the curve (top about 172 long, bottom about 190)
      var ts0 = title.length > 16 ? .4 : 1.5, ps0 = place.length > 16 ? .3 : 1.2;
      var tl = Math.min(13, ((tight ? 150 : 172) / Math.max(4, title.length) - ts0) / .74).toFixed(1), pl = Math.min(11, ((tight ? 158 : 188) / Math.max(4, place.length) - ps0) / .74).toFixed(1);
      var art = a.art && SHAPES && SHAPES[a.art];
      t += '<defs><path id="' + id + 't" d="' + (tight ? 'M31 80a49 49 0 0 1 98 0' : 'M24 80a56 56 0 0 1 112 0') + '"/><path id="' + id + 'b" d="' + (tight ? 'M25 80a55 55 0 0 0 110 0' : 'M18 80a62 62 0 0 0 124 0') + '"/></defs>' +
        '<text font-family="Georgia,serif" font-weight="700" font-size="' + tl + '" fill="' + ink + '" letter-spacing="' + ts0 + '"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">' + esc(title) + '</textPath></text>' +
        (place ? '<text font-family="Georgia,serif" font-weight="700" font-size="' + pl + '" fill="' + ink + '" letter-spacing="' + ps0 + '"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">' + esc(place) + '</textPath></text>' : '') +
        (art ? '<path d="' + art + '" transform="translate(51,46) scale(.058)" fill="' + ink + '" fill-opacity=".28" fill-rule="evenodd" stroke="' + ink + '" stroke-width="26" stroke-linejoin="round"/>' : a.sketch ? '<path d="' + a.sketch + '" transform="translate(' + (tight ? '53,46) scale(.54' : '50,46) scale(.6') + ')" fill="none" stroke="' + ink + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' : icon(a.icon, 53, tight ? 45 : 50, 2.25, ink, 1.4)) + (date ? '<text x="80" y="' + (tight ? 109 : 118) + '" text-anchor="middle" font-family="Georgia,serif" font-size="' + (tight ? 8.6 : 10) + '" font-weight="700" fill="' + ink + '">' + esc(date) + '</text>' : '');
    } else {
      // straight lettering: every line is sized to stay inside the border ("Time Traveler: Pompeii" shows as POMPEII; the full name is under the stamp)
      var ov = a.shape === 'oval', short = title.replace(/^TIME TRAVELER: /, ''), w = ov ? 100 : 122;
      var line = function (txt, y, max, wide) { return '<text x="80" y="' + y + '" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="' + Math.min(max, (wide / Math.max(4, txt.length) - .5) / .76).toFixed(1) + '" fill="' + ink + '" letter-spacing=".5">' + esc(txt) + '</text>'; };
      t += line(short, ov ? 57 : 51, 14, w) + icon(a.icon, 65, date ? 57 : 62, date ? 1.2 : 1.45, ink, 1.6) + line(place, date ? (ov ? 101 : 104) : (ov ? 110 : 116), 10, w) + (date ? line(String(date).toUpperCase(), ov ? 112 : 117, 9, 84) : '');
    }
    return t + '</g></svg>';
  }
  function medalSVG(metal, iconName, label, coverBase) {
    var g = metal === 'silver' ? 'pp-silver' : metal === 'bronze' ? 'pp-bronze' : 'pp-brass';
    var rays = ''; for (var i = 0; i < 24; i++) rays += '<path d="M80 4l4 12h-8z" transform="rotate(' + (i * 15) + ' 80 80)" fill="url(#' + g + ')"/>';
    return '<svg viewBox="0 0 160 160" role="img" aria-label="' + esc(label) + '">' + rays +
      '<circle cx="80" cy="80" r="64" fill="url(#' + g + ')" stroke="rgba(60,35,10,.5)" stroke-width="1.5"/>' +
      '<circle cx="80" cy="80" r="52" fill="' + (coverBase || '#173a27') + '" stroke="url(#pp-foil-h)" stroke-width="3"/>' +
      '<circle cx="80" cy="80" r="46" fill="none" stroke="rgba(231,197,116,.5)" stroke-width="1" stroke-dasharray="2 3"/>' +
      icon(iconName, 53, 53, 2.25, '#f0d48a', 1.5) + '</svg>';
  }
  function laurel(side) {
    var s = '', cx = 120, cy = 112, r = 68;
    for (var i = 0; i < 10; i++) {
      var th = 98 + i * 13, rot = th + 18;
      if (side === 'r') { th = 180 - th; rot = th - 18; }
      var x = cx + Math.cos(th * Math.PI / 180) * r, y = cy + Math.sin(th * Math.PI / 180) * r;
      var k = 1 - i * 0.045;
      s += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + (3.6 * k).toFixed(2) + '" ry="' + (9.5 * k).toFixed(2) + '" transform="rotate(' + rot.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="url(#pp-foil-h)"/>';
    }
    var a0 = side === 'r' ? 82 : 98, a1 = side === 'r' ? -35 : 215;
    var p0 = [cx + Math.cos(a0 * Math.PI / 180) * (r - 6), cy + Math.sin(a0 * Math.PI / 180) * (r - 6)], p1 = [cx + Math.cos(a1 * Math.PI / 180) * (r - 6), cy + Math.sin(a1 * Math.PI / 180) * (r - 6)];
    s += '<path d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + 'A' + (r - 6) + ' ' + (r - 6) + ' 0 0 ' + (side === 'r' ? 0 : 1) + ' ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '" fill="none" stroke="url(#pp-foil-h)" stroke-width="1.4"/>';
    return s;
  }
  function coverArt(p, c) {
    var pins = (p.pins || []).map(function (id) { return X.PATCHES.filter(function (x) { return x.id === id && x.have(c) >= x.of; })[0]; }).filter(Boolean);
    var nick = p.nickname ? esc(p.nickname) : '';
    var globe = '<clipPath id="pp-gclip"><circle cx="120" cy="112" r="56"/></clipPath>' +
      '<g clip-path="url(#pp-gclip)"><g transform="translate(64 84) scale(.112)" fill="url(#pp-foil-h)" opacity=".95">' + (worldD ? '<path d="' + worldD + '"/>' : '') + '</g></g>' +
      '<circle cx="120" cy="112" r="56" fill="none" stroke="url(#pp-foil)" stroke-width="2.5"/>' +
      '<ellipse cx="120" cy="112" rx="22" ry="56" fill="none" stroke="url(#pp-foil)" stroke-width="1" opacity=".7"/><ellipse cx="120" cy="112" rx="42" ry="56" fill="none" stroke="url(#pp-foil)" stroke-width="1" opacity=".5"/>' +
      '<path d="M64 112h112M70 86h100M70 138h100" stroke="url(#pp-foil)" stroke-width="1" opacity=".55"/>' +
      '<path d="M120 36l7 68 -7 84 -7 -84z" fill="url(#pp-foil)" stroke="#5a3d10" stroke-width=".6"/><path d="M60 112l52 -5 70 5 -70 5z" fill="url(#pp-foil)" opacity=".85"/>';
    return '<svg viewBox="0 0 240 340" aria-hidden="true">' +
      '<text x="120" y="38" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" letter-spacing="4" fill="#0006" transform="translate(0 1.4)">EXPLORER</text>' +
      '<text x="120" y="38" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" letter-spacing="4" fill="url(#pp-foil)">EXPLORER</text>' +
      '<text x="120" y="68" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" letter-spacing="4" fill="#0006" transform="translate(0 1.4)">PASSPORT</text>' +
      '<text x="120" y="68" text-anchor="middle" font-family="Georgia,serif" font-size="25" font-weight="700" letter-spacing="4" fill="url(#pp-foil)">PASSPORT</text>' +
      '<g transform="translate(0 50)">' + laurel('l') + laurel('r') + globe + '</g>' +
      (pins.length ? pins.map(function (x, i) { return X.patchSVG(x, true, true).replace('<svg ', '<svg x="' + (120 - pins.length * 31 + i * 62 + 2) + '" y="238" width="58" height="58" '); }).join('') :
      '<path d="M40 292l26-30 14 14 22-34 18 26 12-12 22 26 16-18 30 28z" fill="none" stroke="url(#pp-foil)" stroke-width="1.6" stroke-linejoin="round"/>' +
      '<path d="M96 254l6 8M140 262l5 6" stroke="url(#pp-foil)" stroke-width="1.2"/>') +
      '<path d="M36 300h168" stroke="url(#pp-foil)" stroke-width="1"/>' +
      '<text x="120" y="322" text-anchor="middle" font-family="Georgia,serif" font-size="11" letter-spacing="2.5" fill="url(#pp-foil)">' + (nick ? nick.toUpperCase() : 'MR. WATFORD’S CLASSROOM') + '</text></svg>';
  }
  function deskProps() {
    var rose = ''; for (var i = 0; i < 8; i++) rose += '<path d="M100 100l' + (i % 2 ? '6 -40' : '9 -62') + ' 0 0z" transform="rotate(' + (i * 45) + ' 100 100)"/>';
    var compass = '<svg viewBox="0 0 200 220" style="right:-30px;bottom:-40px;width:230px" aria-hidden="true"><circle cx="100" cy="26" r="12" fill="none" stroke="url(#pp-brass)" stroke-width="6"/>' +
      '<circle cx="100" cy="110" r="92" fill="url(#pp-brass)"/><circle cx="100" cy="110" r="78" fill="#f1e4c4" stroke="#6e4a16" stroke-width="3"/>' +
      '<g transform="translate(0 10)" fill="#3b2a17" opacity=".8">' + rose.replace(/<path d="M100 100l([^"]+)"/g, function (m, a) { var p = a.split(' '); return '<path d="M100 100l' + p[0] + ' ' + p[1] + ' ' + (-2 * parseFloat(p[0])) + ' 0z"'; }) + '</g>' +
      '<g font-family="Georgia,serif" font-size="15" font-weight="700" fill="#3b2a17" text-anchor="middle"><text x="100" y="52">N</text><text x="100" y="180">S</text><text x="160" y="116">E</text><text x="40" y="116">W</text></g>' +
      '<path d="M100 60l7 50-7 50-7-50z" fill="#9c2f22"/><path d="M100 110l7 0-7 50-7-50z" fill="#e8e2d0"/><circle cx="100" cy="110" r="5" fill="url(#pp-brass)"/>' +
      '<circle cx="100" cy="110" r="78" fill="url(#pp-sheen)" opacity=".25"/></svg>';
    var map = '<svg viewBox="0 0 300 160" style="left:-40px;bottom:30px;width:300px;transform:rotate(-12deg)" aria-hidden="true">' +
      '<rect x="20" y="40" width="250" height="90" fill="#e9d6a8"/><path d="M20 40h250v90H20z" fill="none" stroke="#a7884f"/>' +
      '<ellipse cx="20" cy="85" rx="16" ry="45" fill="#d8c18c" stroke="#8a6c38"/><ellipse cx="270" cy="85" rx="16" ry="45" fill="#cfb57c" stroke="#8a6c38"/>' +
      '<path d="M60 70c20-10 40 6 60-4s30 10 50 2 40 6 60-2M70 100c25 8 50-10 75 0s40-6 70 4" fill="none" stroke="#8a6c38" stroke-width="1.2" stroke-dasharray="4 3"/>' +
      '<path d="M140 50l6 14 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z" fill="none" stroke="#9c2f22" stroke-width="1.2"/></svg>';
    return '<div class="pp-props" aria-hidden="true">' + map + compass + '</div>';
  }

  // ---------- data helpers ----------
  // Big collections (195 countries, 50 states, 88 constellations) get their own page so they do not flood the stamp page and map.
  var SETS = {
    country: { name: 'Countries', test: /^country\.[a-z0-9\-]+\.explorer$/, how: 'Pass the Country check on a country’s page.', start: 'history/world-explorer/index.html', startLabel: 'Open the globe' },
    state: { name: 'U.S. states', test: /^usa\.state\.[a-z0-9\-]+$/, how: 'Pass the quiz on a state’s page.', start: 'history/world-explorer/usa/index.html', startLabel: 'Open U.S. Explorer' },
    constellation: { name: 'Constellations', test: /^observatory\.constellation\.[a-z\-]+$/, how: 'Find a constellation in the Observatory sky and connect its stars.', start: 'science/museum/observatory/index.html#con', startLabel: 'Open the constellation lab' }
  };
  function setOf(a) { for (var k in SETS) if (SETS[k].test.test(a.id)) return k; return null; }
  function setItems(d, k) { return d.all.filter(function (a) { return setOf(a) === k; }); }
  function data() {
    var all = R.awards().concat(R.legacy()), earned = {}, awards = P.awards();
    P.allEarned().forEach(function (id) { earned[id] = awards[id] ? awards[id].at : true; });
    var p = P.profile(), cover = R.COVERS.filter(function (c) { return c.id === (p.equipped && p.equipped.cover); })[0] || R.COVERS[0];
    var n = P.count();
    var c = X.counts(earned), keys = X.unlockedKeys(c), seen = {}; (p.seen || []).forEach(function (k) { seen[k] = 1; });
    return { c: c, keys: keys, unseen: keys.filter(function (k) { return !seen[k]; }), all: all, earned: earned, n: n, profile: p, cover: cover, rank: R.rankFor(n), next: R.nextRank(n) };
  }
  function fmtDate(at) { if (!at || at === true) return ''; var d = new Date(at); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase(); }
  function link(a) { return a.href ? new URL(a.href, ROOT).href : ''; }

  // ---------- pages ----------
  var TABS = [
    ['identity', 'Explorer page', 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8z M4 21c1-5 5-7 8-7s7 2 8 7'],
    ['explorer', 'My explorer', 'M4 9c3-1.5 13-1.5 16 0 M7.5 8c0-5 2-5 4.5-4.500S16.5 3 16.5 8 M8 10v3a4 4 0 0 0 8 0v-3 M4 21c1-3 4-4 8-4s7 1 8 4'],
    ['map', 'Map of stamps', R.ICONS.map],
    ['stamps', 'Stamp collection', 'M4 4h16v16H4z M4 4l2 2M20 4l-2 2M4 20l2-2M20 20l-2-2 M8 12h8M12 8v8'],
    ['countries', 'Countries and states', R.ICONS.globe],
    ['stars', 'Constellations', 'M2.500 5.500l5 .8 4 3.700 3.500 3 M15 13l6.500-1.200-1.300 7.200-4.700-.8z'],
    ['badges', 'Medals', R.ICONS.star],
    ['patches', 'Patches', 'M12 2.500l8 3v6.500c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.500V5.500z M12 7.500l1.400 2.900 3.100.4-2.300 2.200.6 3.100-2.800-1.5-2.800 1.5.6-3.100-2.300-2.200 3.100-.4z'],
    ['photos', 'Photo album', 'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 5 M16 9h.01'],
    ['journal', 'Field journal', 'M6 3h12v18H6z M9 7h6M9 11h6M9 15h4'],
    ['customize', 'Covers and paper', 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.5-.8z'],
    ['backup', 'Backup and reset', 'M12 3v12 M7 10l5 5 5-5 M4 19h16']
  ];
  function deptCounts(d) {
    var out = {};
    d.all.forEach(function (a) { if (setOf(a)) return; var o = out[a.dept] || (out[a.dept] = { have: 0, total: 0 }); o.total++; if (d.earned[a.id]) o.have++; });
    return out;
  }
  function recentBlock(d) {
    var got = d.all.filter(function (a) { return d.earned[a.id]; });
    got.sort(function (a, b) { var x = d.earned[a.id], y = d.earned[b.id]; x = x === true ? '' : x; y = y === true ? '' : y; return x < y ? 1 : -1; });
    if (!got.length) return '<h4>Latest stamps</h4><p class="pp-small">No stamps yet. Your first one will appear here.</p>';
    return '<h4>Latest stamps</h4><div class="pp-grid" style="grid-template-columns:repeat(3,1fr)">' + got.slice(0, 3).map(function (a) {
      return '<button type="button" class="pp-slot" data-goto-tab="stamps" data-sel="' + esc(a.id) + '">' + stampSVG(a, true, fmtDate(d.earned[a.id])) + '<small>' + esc(a.title) + '</small></button>'; }).join('') + '</div>';
  }
  function pageIdentity(d) {
    var p = d.profile, pct = d.next ? Math.round((d.n - d.rank.at) / (d.next.at - d.rank.at) * 100) : 100;
    var em = R.EMBLEMS.filter(function (e) { return e.id === p.avatar; })[0] || R.EMBLEMS[0];
    var L = '<p class="pp-kicker">Explorer identification</p><h3>' + (p.nickname ? esc(p.nickname) : 'Explorer') + '</h3>' +
      '<div class="pp-rule"></div><div class="pp-id"><button type="button" class="pp-portrait" data-tab="explorer" aria-label="Dress my explorer">' + A.svg(lookOf(d)) + '<span class="pp-pin">' + medalSVG('gold', em.id, em.name + ' emblem', d.cover.base) + '</span><span class="pp-edit">Dress me</span></button><div>' +
      '<label class="pp-field">Explorer nickname (optional)<input id="pp-nick" maxlength="24" autocomplete="off" value="' + esc(p.nickname) + '" placeholder="Pick a nickname"></label>' +
      '<p class="pp-small">Use a nickname, not your real name. It stays in this browser only.</p></div></div>' +
      '<h4>Rank: ' + esc(d.rank.name) + '</h4><div class="pp-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '" aria-label="Progress to next rank"><i style="width:' + pct + '%"></i></div>' +
      '<p class="pp-small" style="margin-top:6px">' + d.n + ' stamp' + (d.n === 1 ? '' : 's') + ' collected. ' + (d.next ? (d.next.at - d.n) + ' more to become ' + (/^[AEIOU]/i.test(d.next.name) ? 'an ' : 'a ') + esc(d.next.name) + '.' : 'You reached the highest rank!') + '</p>' +
      recentBlock(d) + '<span class="pp-folio">i</span>';
    var dc = deptCounts(d), rows = Object.keys(R.DEPTS).filter(function (k) { return dc[k]; }).map(function (k) {
      return '<li><span class="pp-dot" style="background:' + R.DEPTS[k].ink + '"></span>' + esc(R.DEPTS[k].name) + '<b>' + dc[k].have + ' / ' + dc[k].total + '</b></li>'; }).join('') +
      Object.keys(SETS).map(function (k) { var l = setItems(d, k); return l.length ? '<li><span class="pp-dot" style="background:#8a6c38"></span>' + SETS[k].name + '<b>' + l.filter(function (a) { return d.earned[a.id]; }).length + ' / ' + l.length + '</b></li>' : ''; }).join('');
    var Rt = '<p class="pp-kicker">Where you have explored</p><h3>Departments</h3><ul class="pp-depts">' + rows + '</ul>' +
      '<div class="pp-rule"></div><h4>How stamps work</h4><p>Finish an activity the real way, such as passing a challenge, and its stamp appears here by itself. Retrying never gives the same stamp twice.</p>' +
      '<p class="pp-small">Your History Explorer stamps are shown too. They are only read here, never changed.</p>' +
      '<h4>Certificate</h4><p>Print a certificate that shows your rank and stamps.</p><button type="button" class="pp-btn" data-pp="cert">Print my certificate</button>' +
      '<span class="pp-folio">ii</span>';
    return [L, Rt];
  }
  function mapXY(a) { return { x: (a.lon + 180) / 360 * 100, y: (90 - a.lat) / 180 * 100 }; }
  function pageMap(d) {
    var onMap = d.all.filter(function (a) { return typeof a.lat === 'number' && (d.earned[a.id] || !setOf(a)); }), seen = {}, pins = '', route = [];
    var earnedOnMap = onMap.filter(function (a) { return d.earned[a.id]; });
    earnedOnMap.sort(function (a, b) { var x = d.earned[a.id], y = d.earned[b.id]; return (x === true ? '' : x) < (y === true ? '' : y) ? -1 : 1; });
    var many = earnedOnMap.length, size = many > 60 ? '26px' : many > 20 ? 'clamp(34px,5%,54px)' : 'clamp(58px,10%,104px)';
    onMap.forEach(function (a) {
      var k = Math.round(a.lat / 3) + ':' + Math.round(a.lon / 3), n = seen[k] = (seen[k] || 0) + 1, xy = mapXY(a), got = !!d.earned[a.id];
      var dx = (n - 1) * 3.2, dy = (n - 1) * 2.6;
      if (got) route.push([(xy.x + dx) * 10, (xy.y + dy) * 5]);
      pins += '<button type="button" class="pp-onmap" data-sel="' + esc(a.id) + '" style="left:' + (got ? 'clamp(calc(var(--s)*.56),' + (xy.x + dx) + '%,calc(100% - var(--s)*.56))' : (xy.x + dx) + '%') + ';top:' + (xy.y + dy) + '%;--s:' + (got ? size : '22px') + ';--r:' + ((hash(a.id) % 17) - 8) + 'deg" aria-label="' + esc(a.title + (got ? ' (collected)' : ' (not yet)')) + '">' +
        (got ? stampSVG(a, true, fmtDate(d.earned[a.id])) : '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" fill="none" stroke="#8a6c38" stroke-width="1.6" stroke-dasharray="2 2"/><circle cx="10" cy="10" r="1.6" fill="#8a6c38"/></svg>') + '</button>';
    });
    var grat = ''; for (var x = 0; x <= 1000; x += 83.33) grat += 'M' + x + ' 0V500'; for (var y = 0; y <= 500; y += 83.33) grat += 'M0 ' + y + 'H1000';
    var world = '<svg class="pp-world" viewBox="0 0 1000 500" aria-hidden="true"><path d="' + grat + '" stroke="#8a6c38" stroke-width=".5" opacity=".35" fill="none"/>' +
      (worldD ? '<g filter="url(#pp-wash)"><path d="' + worldD + '" fill="#a9bd7c" opacity=".55"/></g><path d="' + worldD + '" fill="none" stroke="#6b5330" stroke-width=".7" opacity=".8"/>' : '') +
      (route.length > 1 ? '<polyline points="' + route.map(function (p) { return p.join(','); }).join(' ') + '" fill="none" stroke="#7a3f12" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".8"/>' : '') +
      '<g transform="translate(70 400)" stroke="#6b5330" fill="none"><circle r="34" stroke-width="1"/><path d="M0-44l6 38 38 6-38 6-6 38-6-38-38-6 38-6z" fill="#6b5330" opacity=".55"/><text y="-50" text-anchor="middle" font-family="Georgia,serif" font-size="14" fill="#6b5330" stroke="none">N</text></g></svg>';
    var legend = Object.keys(R.DEPTS).filter(function (k) { return onMap.some(function (a) { return a.dept === k; }); })
      .map(function (k) { return '<span><i class="pp-dot" style="background:' + R.DEPTS[k].ink + '"></i>' + esc(R.DEPTS[k].name) + '</span>'; }).join('');
    return { wide: '<p class="pp-kicker">Places I have explored</p><h3>Map of stamps</h3><div class="pp-map">' + world + pins + '</div>' +
      '<div class="pp-legend">' + legend + '<span><svg width="16" height="16" viewBox="0 0 20 20"><circle cx="10" cy="10" r="6" fill="none" stroke="#8a6c38" stroke-width="1.6" stroke-dasharray="2 2"/></svg>Not yet collected</span></div>' +
      '<div class="pp-detail" id="pp-detail" aria-live="polite">' + detail(d) + '</div><p class="pp-small" style="margin-top:8px">The dotted line joins your stamps in the order you earned them. Stamp positions are approximate.</p>' };
  }
  function detail(d) {
    var a = state.sel && R.get(state.sel);
    if (!a) return '<p class="pp-small">Choose a stamp to read about it.</p>';
    var got = d.earned[a.id], when = fmtDate(got);
    return '<strong>' + esc(a.title) + '</strong> · ' + esc(R.DEPTS[a.dept].name) + '<br><span class="pp-small">' +
      (got ? 'Collected' + (when ? ' on ' + when.toLowerCase().replace(/\b\w/g, function (c) { return c.toUpperCase(); }) : '') + '.' : 'Not collected yet. ' + esc(a.how)) + '</span>' +
      (a.href ? ' <a href="' + esc(link(a)) + '">' + (got ? 'Visit again →' : 'Go there →') + '</a>' : '');
  }
  function slots(list, d) {
    return '<div class="pp-grid">' + list.map(function (a) {
      var got = d.earned[a.id];
      return '<button type="button" class="pp-slot' + (got ? '' : ' locked') + '" data-sel="' + esc(a.id) + '">' + stampSVG(a, !!got, fmtDate(got)) + '<small>' + esc(a.title) + '</small></button>';
    }).join('') + '</div>';
  }
  function setBlock(d, k) {
    var S = SETS[k], list = setItems(d, k); if (!list.length) return '';
    var got = list.filter(function (a) { return d.earned[a.id]; }), left = list.filter(function (a) { return !d.earned[a.id]; });
    got.sort(function (a, b) { return String(d.earned[a.id]) < String(d.earned[b.id]) ? 1 : -1; });
    return '<h3>' + S.name + '</h3><p class="pp-small">' + got.length + ' of ' + list.length + ' collected. ' + S.how + '</p>' +
      '<div class="pp-meter" role="progressbar" aria-valuemin="0" aria-valuemax="' + list.length + '" aria-valuenow="' + got.length + '" aria-label="' + S.name + ' collected"><i style="width:' + (got.length / list.length * 100) + '%"></i></div>' +
      (got.length ? slots(got, d) : '<p>Your first stamp will appear here.</p>') +
      '<p style="margin-top:12px"><a class="pp-btn" href="' + esc(new URL(S.start, ROOT).href) + '">' + S.startLabel + '</a></p>' +
      (left.length ? '<details class="pp-left"><summary>Still to explore (' + left.length + ')</summary><ul>' + left.map(function (a) { return '<li><a href="' + esc(link(a)) + '">' + esc(a.title) + '</a></li>'; }).join('') + '</ul></details>' : '');
  }
  function pageCountries(d) {
    var c = setBlock(d, 'country'), u = setBlock(d, 'state');
    var det = '<div class="pp-detail" id="pp-detail" aria-live="polite">' + detail(d) + '</div>';
    return ['<p class="pp-kicker">World collection</p>' + (c || '<h3>Countries</h3>') + (u ? '' : det),
      u ? '<p class="pp-kicker">Home country collection</p>' + u + det : '<p class="pp-kicker">Tips</p><h3>How to earn one</h3><ul><li>Open a country and read its page.</li><li>Answer the questions in the Country check.</li><li>Find the country on the map.</li></ul><p class="pp-small">You can try as many times as you like.</p>'];
  }
  function pageStars(d) {
    return ['<p class="pp-kicker">Sky collection</p>' + (setBlock(d, 'constellation') || '<h3>Constellations</h3><p class="pp-small">Open the Observatory to begin.</p>'),
      '<p class="pp-kicker">Tips</p><h3>How to earn one</h3><ul><li>Pick any of the 88 constellations in the Observatory.</li><li>Find it in the sky and connect its stars.</li><li>Answer one question.</li></ul><p class="pp-small">You can try as many times as you like.</p><div class="pp-detail" id="pp-detail" aria-live="polite">' + detail(d) + '</div>'];
  }
  function pageStamps(d) {
    var fresh = d.all.filter(function (a) { return !a.legacy && a.kind !== 'badge' && !setOf(a); }), old = d.all.filter(function (a) { return a.legacy; });
    var oldGot = old.filter(function (a) { return d.earned[a.id]; }).length;
    return ['<p class="pp-kicker">World and science</p><h3>Stamp collection</h3><p class="pp-small">Earn these in World Explorer and new activities. Choose a stamp to learn how.</p>' + slots(fresh, d) +
      '<div class="pp-detail" id="pp-detail" aria-live="polite">' + detail(d) + '</div><span class="pp-folio">iii</span>',
      '<p class="pp-kicker">From History Explorer</p><h3>History stamps</h3><p class="pp-small">' + oldGot + ' of ' + old.length + ' collected. These come from your History Explorer passport.</p>' + slots(old, d) + '<span class="pp-folio">iv</span>'];
  }
  var METALS = ['bronze', 'bronze', 'bronze', 'silver', 'silver', 'gold', 'gold', 'gold'], RANK_ICONS = ['compass', 'map', 'magnifier', 'scroll', 'mountain', 'ship', 'globe', 'star'];
  function pageBadges(d) {
    var L = '<p class="pp-kicker">Rank medals</p><h3>Medals</h3><p class="pp-small">Each rank you reach adds a medal.</p><div class="pp-badges">' +
      R.RANKS.map(function (r, i) { var got = d.n >= r.at; return '<div class="pp-badge' + (got ? '' : ' locked') + '">' + medalSVG(METALS[i], RANK_ICONS[i], r.name + (got ? ' medal, earned' : ' medal, locked'), d.cover.base) + '<strong>' + esc(r.name) + '</strong><small>' + (got ? 'Earned' : r.at + ' stamps') + '</small></div>'; }).join('') + '</div><span class="pp-folio">v</span>';
    var dc = deptCounts(d), keys = Object.keys(R.DEPTS).filter(function (k) { return dc[k]; });
    var badges = d.all.filter(function (a) { return a.kind === 'badge'; });
    var Rt = '<p class="pp-kicker">Department medals</p><h3>Complete a collection</h3><p class="pp-small">Collect every stamp in a department to earn its medal.</p><div class="pp-badges">' +
      keys.map(function (k) { var o = dc[k], got = o.have === o.total; return '<div class="pp-badge' + (got ? '' : ' locked') + '">' + medalSVG('gold', k === 'history' ? 'column' : k === 'world' ? 'globe' : 'star', R.DEPTS[k].name + (got ? ' medal, earned' : ' medal, locked'), d.cover.base) + '<strong>' + esc(R.DEPTS[k].name) + '</strong><small>' + o.have + ' of ' + o.total + '</small></div>'; }).join('') +
      badges.map(function (a) { var got = d.earned[a.id]; return '<div class="pp-badge' + (got ? '' : ' locked') + '">' + medalSVG('gold', a.icon, a.title, d.cover.base) + '<strong>' + esc(a.title) + '</strong><small>' + (got ? 'Earned' : esc(a.how)) + '</small></div>'; }).join('') +
      '</div><span class="pp-folio">vi</span>';
    return [L, Rt];
  }
  function pageJournal(d) {
    var j = P.journal(), shown = state.jMore ? j : j.slice(0, 8);
    var entry = function (e, i) {
      var a = e.award && R.get(e.award);
      return '<article class="pp-entry pp-paper-' + esc(paperOf(d).id) + '" style="--r:' + ((i % 3) - 1) * 0.6 + 'deg">' + (a ? stampSVG(a, true, '') : '<svg viewBox="0 0 160 160" aria-hidden="true">' + icon('compass', 50, 50, 2.5, '#8a6c38') + '</svg>') +
        '<div><h5>' + esc(e.title) + '</h5><time datetime="' + esc(e.at) + '">' + esc(fmtDate(e.at)) + (e.place ? ' · ' + esc(e.place) : '') + '</time>' +
        '<label class="sr-only" for="pp-n' + i + '">Your note about ' + esc(e.title) + '</label><textarea id="pp-n' + i + '" data-note="' + esc(e.id) + '" maxlength="280" placeholder="Write what you noticed…">' + esc(e.note) + '</textarea></div></article>';
    };
    if (!j.length) return ['<p class="pp-kicker">Field journal</p><h3>My notes</h3><p>Your journal fills in by itself when you earn a stamp. Then you can write what you noticed, like a real explorer’s field notes.</p><p class="pp-small">Try the Country Finder in World Explorer to make your first entry.</p><p><a class="pp-btn" href="' + esc(new URL('history/world-explorer/index.html?mode=finder', ROOT).href) + '">Open World Explorer</a></p><span class="pp-folio">vii</span>',
      '<p class="pp-kicker">Tips</p><h3>Good field notes</h3><ul><li>What did you see first?</li><li>What surprised you?</li><li>What would you like to find out next?</li></ul><p class="pp-small">Notes stay in this browser. Don’t write your full name or other private details.</p><span class="pp-folio">viii</span>'];
    var half = Math.ceil(shown.length / 2);
    return ['<p class="pp-kicker">Field journal</p><h3>My notes</h3><div class="pp-journal">' + shown.slice(0, half).map(entry).join('') + '</div><span class="pp-folio">vii</span>',
      '<div class="pp-journal" style="margin-top:44px">' + shown.slice(half).map(function (e, i) { return entry(e, i + half); }).join('') + '</div>' +
      (j.length > 8 ? '<p style="margin-top:12px"><button type="button" class="pp-btn ghost" data-pp="jmore">' + (state.jMore ? 'Show fewer' : 'Show all ' + j.length + ' entries') + '</button></p>' : '') +
      '<p class="pp-small" style="margin-top:12px">Notes save when you click away. Don’t write private details.</p><span class="pp-folio">viii</span>'];
  }
  function pageCustomize(d) {
    var p = d.profile;
    var covers = R.COVERS.map(function (c) { var ok = X.has(d.c, c), on = d.cover.id === c.id;
      return '<button type="button" class="pp-choice" data-cover="' + c.id + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + '><span class="sw" style="background:' + c.base + '"></span>' + esc(c.name) + newTag('cover.' + c.id) + '<br><small>' + (ok ? (on ? 'In use' : 'Unlocked') : '🔒 ' + c.need + ' stamps') + '</small></button>'; }).join('');
    var ems = R.EMBLEMS.map(function (e) { var ok = X.has(d.c, e), on = p.avatar === e.id;
      return '<button type="button" class="pp-choice" data-emblem="' + e.id + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + '>' + medalSVG('gold', e.id, '', d.cover.base) + esc(e.name) + newTag('emblem.' + e.id) + '<br><small>' + (ok ? (on ? 'In use' : 'Unlocked') : '🔒 ' + e.need + ' stamps') + '</small></button>'; }).join('');
    var papers = X.PAPERS.map(function (e) { var ok = X.has(d.c, e), on = paperOf(d).id === e.id;
      return '<button type="button" class="pp-choice" data-paper="' + e.id + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + '><span class="pp-swatch pp-paper-' + e.id + '"></span>' + esc(e.name) + newTag('paper.' + e.id) + '<br><small>' + (ok ? (on ? 'In use' : 'Unlocked') : '🔒 ' + esc(X.why(e))) + '</small></button>'; }).join('');
    return ['<p class="pp-kicker">Make it yours</p><h3>Passport cover</h3><p class="pp-small">New covers unlock as you collect stamps.</p><div class="pp-choices">' + covers + '</div><h4>Journal paper</h4><div class="pp-choices">' + papers + '</div><span class="pp-folio">ix</span>',
      '<p class="pp-kicker">Make it yours</p><h3>Explorer emblem</h3><p class="pp-small">Your emblem appears on your explorer page.</p><div class="pp-choices">' + ems + '</div><span class="pp-folio">x</span>'];
  }
  function pageBackup() {
    var saveOk = P.canSave();
    return ['<p class="pp-kicker">Keep your stamps safe</p><h3>Backup</h3><p>Stamps live in this browser on this computer. To move them to another computer, download a backup file and open it there.</p>' +
      (saveOk ? '' : '<p class="pp-small"><strong>This browser can’t save progress right now</strong> (maybe a private window). Stamps you earn will disappear when you close it.</p>') +
      '<p><button type="button" class="pp-btn" data-pp="export">Download backup file</button></p>' +
      '<h4>Restore a backup</h4><p class="pp-small">Restoring adds stamps from the file. It never removes stamps you already have.</p>' +
      '<p><label class="pp-btn ghost" style="cursor:pointer">Choose backup file<input type="file" accept="application/json,.json" data-pp="import" class="sr-only"></label></p>' +
      '<p id="pp-backup-msg" class="pp-small" role="status"></p><span class="pp-folio">xi</span>',
      '<p class="pp-kicker">Start over</p><h3>Reset</h3><p>Resetting clears the new passport in this browser: World Explorer stamps, journal, nickname, and choices.</p>' +
      '<p class="pp-small">Your History Explorer stamps are not changed. They have their own reset button lower on this page.</p>' +
      '<div id="pp-reset-box"><button type="button" class="pp-btn ghost" data-pp="reset">Reset the new passport…</button></div>' +
      '<div class="pp-rule"></div><h4>Privacy</h4><p class="pp-small">No accounts, names, grades, or answers are sent anywhere. Nothing here affects a grade.</p><span class="pp-folio">xii</span>'];
  }
  // ---------- explorer, patches, photos ----------
  function pick(list, id) { return list.filter(function (x) { return x.id === id; })[0] || list[0]; }
  function paperOf(d) { var e = pick(X.PAPERS, d.profile.equipped && d.profile.equipped.paper); return X.has(d.c, e) ? e : X.PAPERS[0]; }
  function frameOf(d) { var e = pick(X.FRAMES, d.profile.equipped && d.profile.equipped.frame); return X.has(d.c, e) ? e : X.FRAMES[0]; }
  /** The saved look, with anything unknown or still locked swapped for the starter item. */
  function lookOf(d) {
    var l = d.profile.look || {}, o = { glasses: !!l.glasses };
    Object.keys(A.WARDROBE).forEach(function (k) { var w = A.WARDROBE[k], it = w.items.filter(function (i) { return i.id === l[k]; })[0]; o[k] = it && (w.free || X.has(d.c, it)) ? it.id : A.DEFAULT[k]; });
    return o;
  }
  function newTag(key) { return state.fresh[key] ? ' <span class="pp-new">New</span>' : ''; }
  var CROP = { hat: '70 24 260 260', hair: '70 24 260 260', skin: '70 24 260 260', hairColor: '70 24 260 260', outfit: '40 268 320 212', gear: '40 268 320 212', scene: '0 0 400 480' };
  function pageExplorer(d) {
    var look = lookOf(d), cat = A.WARDROBE[state.cat] ? state.cat : 'outfit', w = A.WARDROBE[cat], total = 0, have = 0;
    Object.keys(A.WARDROBE).forEach(function (k) { var c = A.WARDROBE[k]; if (!c.free) c.items.forEach(function (i) { total++; if (X.has(d.c, i)) have++; }); });
    var L = '<p class="pp-kicker">My explorer</p><h3>' + (d.profile.nickname ? esc(d.profile.nickname) : 'Dress your explorer') + '</h3><div class="pp-bigcard">' + A.svg(look, 'My explorer') + '<span class="pp-plate">' + esc(d.rank.name) + '</span></div>' +
      '<div class="pp-actions"><button type="button" class="pp-btn ghost" data-pp="glasses" aria-pressed="' + look.glasses + '">' + (look.glasses ? 'Take off glasses' : 'Add glasses') + '</button><button type="button" class="pp-btn ghost" data-pp="mix">Mix it up</button></div>';
    var cats = Object.keys(A.WARDROBE).map(function (k) { var n = d.unseen.concat(Object.keys(state.fresh)).some(function (u) { return u.indexOf(k + '.') === 0; }); return '<button type="button" data-cat="' + k + '" aria-pressed="' + (k === cat) + '">' + A.WARDROBE[k].name + (n ? '<i class="pp-newdot" aria-label="new items"></i>' : '') + '</button>'; }).join('');
    var items = w.items.map(function (i) {
      var ok = w.free || X.has(d.c, i), on = look[cat] === i.id, l = JSON.parse(JSON.stringify(look)); l[cat] = i.id; if (cat === 'hair' || cat === 'hairColor') l.hat = 'none'; if (cat === 'outfit') l.gear = 'none';
      return '<button type="button" class="pp-choice pp-wear" data-wear="' + i.id + '" aria-pressed="' + on + '"' + (ok ? '' : ' disabled') + '>' + A.svg(l, '').replace('viewBox="0 0 400 480" role="img" aria-label="My explorer"', 'viewBox="' + CROP[cat] + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"') + '<span>' + esc(i.name) + newTag(cat + '.' + i.id) + '</span><small>' + (ok ? (on ? 'In use' : 'Unlocked') : '🔒 ' + esc(X.why(i))) + '</small></button>'; }).join('');
    return [L, '<p class="pp-kicker">Wardrobe</p><h3>' + w.name + '</h3><div class="pp-cats" role="group" aria-label="Wardrobe drawers">' + cats + '</div><div class="pp-choices pp-wardrobe">' + items + '</div><p class="pp-small" style="margin-top:12px">' + have + ' of ' + total + ' items unlocked. Earn stamps to unlock more.</p>'];
  }
  function pagePatches(d) {
    var pins = d.profile.pins || [], got = 0, cards = X.PATCHES.map(function (p) {
      var n = Math.min(p.of, p.have(d.c)), ok = n >= p.of, on = pins.indexOf(p.id) >= 0; if (ok) got++;
      return '<div class="pp-patch' + (ok ? '' : ' locked') + '">' + X.patchSVG(p, ok) + '<strong>' + esc(p.name) + newTag('patch.' + p.id) + '</strong><small>' + esc(p.how) + '</small>' + (ok ? '<button type="button" class="pp-pinbtn" data-pin="' + p.id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Take ' : 'Sew ') + esc(p.name) + (on ? ' off my cover' : ' on my cover') + '">' + (on ? '✓ On my cover' : 'Sew on cover') + '</button>' : '<span class="pp-meter" role="progressbar" aria-valuemin="0" aria-valuemax="' + p.of + '" aria-valuenow="' + n + '" aria-label="' + esc(p.name) + ' progress"><i style="width:' + n / p.of * 100 + '%"></i></span><small>' + n + ' of ' + p.of + '</small>') + '</div>'; });
    return ['<p class="pp-kicker">Sash</p><h3>Patches</h3><p class="pp-small">' + got + ' of ' + X.PATCHES.length + ' earned. Pick up to 3 to sew on your cover.</p><p class="pp-small" id="pp-pinmsg" role="status">' + (state.msg || '') + '</p><div class="pp-patches">' + cards.slice(0, 11).join('') + '</div>', '<div class="pp-patches pp-patches-r">' + cards.slice(11).join('') + '</div>'];
  }
  function pagePhotos(d) {
    var fr = frameOf(d), got = X.PHOTOS.filter(function (p) { return X.has(d.c, p); }).length;
    var frames = X.FRAMES.map(function (f) { var ok = X.has(d.c, f); return '<button type="button" class="pp-choice" data-frame="' + f.id + '" aria-pressed="' + (f.id === fr.id) + '"' + (ok ? '' : ' disabled') + '><span class="pp-frame pp-f-' + f.id + '"><i></i></span>' + esc(f.name) + newTag('frame.' + f.id) + '<br><small>' + (ok ? (f.id === fr.id ? 'In use' : 'Unlocked') : '🔒 ' + esc(X.why(f))) + '</small></button>'; }).join('');
    var shots = X.PHOTOS.map(function (p, i) {
      var ok = X.has(d.c, p); if (!ok) return '<a class="pp-shot locked" href="' + esc(new URL(p.href, ROOT).href) + '"><span class="pp-empty">?</span><strong>' + esc(p.place) + '</strong><small>Finish this 3D trip to add the picture</small></a>';
      return '<button type="button" class="pp-shot" data-photo="' + p.id + '" style="--r:' + ((i * 7 % 5) - 2) * .7 + 'deg"><span class="pp-frame pp-f-' + fr.id + '"><img src="' + esc(new URL(p.src, ROOT).href) + '" alt="' + esc(p.place + ': ' + p.text) + '" width="800" height="533" loading="lazy"></span><strong>' + esc(p.place) + newTag('photo.' + p.id) + '</strong><small>' + esc(p.text) + '</small></button>'; }).join('');
    return { wide: '<p class="pp-kicker">Places I have visited</p><h3>Photo album</h3><p class="pp-small">' + got + ' of ' + X.PHOTOS.length + ' pictures. These are pictures of our own 3D models, not real photographs.</p><h4>Frames</h4><div class="pp-choices pp-frames">' + frames + '</div><div class="pp-album">' + shots + '</div><dialog class="pp-dialog" aria-label="Picture"></dialog>' };
  }
  var TABKINDS = { explorer: null, patches: ['patch'], photos: ['photo', 'frame'], customize: ['cover', 'emblem', 'paper'] };
  function kindsOf(tab) { return tab === 'explorer' ? Object.keys(A.WARDROBE) : TABKINDS[tab] || []; }
  function isKind(k, kinds) { return kinds.indexOf(k.split('.')[0]) >= 0; }

  var PAGES = { explorer: pageExplorer, patches: pagePatches, photos: pagePhotos, identity: pageIdentity, map: pageMap, stamps: pageStamps, countries: pageCountries, stars: pageStars, badges: pageBadges, journal: pageJournal, customize: pageCustomize, backup: pageBackup };

  // ---------- render ----------
  function render(root, flip, opening) {
    var d = data();
    root.style.setProperty('--cv', d.cover.base);
    // the page's own rank line (History passport page) shows this same rank, so there is only one
    var line = document.getElementById('passport-rank');
    if (line) { line.hidden = false; line.textContent = 'Rank: ' + d.rank.name + ' · ' + d.n + ' stamp' + (d.n === 1 ? '' : 's') + ' in all'; }
    var head = '<div class="pp-head' + (state.open ? ' is-open' : '') + '"><h2>Explorer Passport</h2><p>One passport for your adventures across the website. Stamps appear when you finish activities.</p></div>';
    if (!state.open) {
      root.querySelector('.pp-desk').innerHTML = deskProps() + head + '<div class="pp-stage"><button type="button" class="pp-closed" data-pp="open" aria-label="Open your Explorer Passport"><span class="pp-cover"><span class="pp-leather"></span><span class="pp-border"></span><span class="pp-foil">' + coverArt(d.profile, d.c) + '</span></span></button></div>' +
        '<p class="pp-open-hint">' + esc(d.rank.name) + ' · ' + d.n + ' stamp' + (d.n === 1 ? '' : 's') + ' · <button type="button" class="pp-btn" data-pp="open">Open passport</button></p>';
      return;
    }
    // things seen for the first time on this page get a "New" tag until the reader turns the page
    if (flip) state.fresh = {};
    var kinds = state.tab === 'explorer' ? [state.cat] : kindsOf(state.tab), now = d.unseen.filter(function (k) { return isKind(k, kinds); });
    if (now.length) { now.forEach(function (k) { state.fresh[k] = 1; }); d.unseen = d.unseen.filter(function (k) { return now.indexOf(k) < 0; }); P.setProfile({ seen: (d.profile.seen || []).concat(now) }); }
    var pg = PAGES[state.tab](d);
    var tabs = '<div class="pp-tabs" role="tablist" aria-label="Passport pages">' + TABS.map(function (t) {
      return '<button type="button" role="tab" id="pp-tab-' + t[0] + '" aria-controls="pp-pages" aria-selected="' + (t[0] === state.tab) + '" tabindex="' + (t[0] === state.tab ? 0 : -1) + '" data-tab="' + t[0] + '" aria-label="' + t[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + t[2] + '"/></svg>' + (d.unseen.some(function (k) { return isKind(k, kindsOf(t[0])); }) ? '<i class="pp-newdot"></i>' : '') + '<span class="pp-tip" aria-hidden="true">' + t[1] + '</span></button>'; }).join('') + '</div>';
    var pages = pg.wide ? '<section class="pp-page l ' + (flip ? 'pp-flip' : '') + '" style="grid-column:1/-1;border-radius:8px;background:linear-gradient(90deg,#efdfbc,var(--pp-paper) 6%,var(--pp-paper) 47%,#dcc596 50%,var(--pp-paper) 53%,var(--pp-paper) 94%,#e7d6b0)">' + pg.wide + '</section>'
      : '<section class="pp-page l">' + pg[0] + '</section><section class="pp-page r ' + (flip ? 'pp-flip' : '') + '">' + pg[1] + '</section>';
    root.querySelector('.pp-desk').innerHTML = deskProps() + head + '<div class="pp-book' + (opening ? '' : ' still') + '" id="pp-pages" role="tabpanel" aria-labelledby="pp-tab-' + state.tab + '"><button type="button" class="pp-btn ghost pp-close" data-pp="close" style="background:#f3e6c8">Close passport</button>' + tabs + pages + '</div>';
    if (reduced()) root.querySelectorAll('.pp-flip').forEach(function (e) { e.classList.remove('pp-flip'); });
  }
  function certificate(root) {
    var d = data(), c = root.querySelector('.pp-cert');
    var date = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    c.innerHTML = '<div class="pp-cert-in"><p style="letter-spacing:.3em">MR. WATFORD’S CLASSROOM</p><h1>Certificate of Exploration</h1><p>This certifies that</p><p class="big">' + esc(d.profile.nickname || 'An Explorer') + '</p>' +
      '<p>has reached the rank of</p><p class="big">' + esc(d.rank.name) + '</p><p>with ' + d.n + ' passport stamp' + (d.n === 1 ? '' : 's') + '.</p><p style="margin-top:40px">' + esc(date) + '</p></div>';
    document.body.classList.add('pp-printing');
    var done = function () { document.body.classList.remove('pp-printing'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done); window.print(); setTimeout(done, 1500);
  }
  function pop(root) { var c = root.querySelector('.pp-bigcard .ea'); if (c && !reduced()) c.classList.add('pp-pop'); }
  function photo(root, id) {
    var p = X.PHOTOS.filter(function (x) { return x.id === id; })[0], b = root.querySelector('.pp-dialog'); if (!p || !b || !b.showModal) return;
    b.innerHTML = '<span class="pp-frame pp-f-' + frameOf(data()).id + '"><img src="' + esc(new URL(p.src, ROOT).href) + '" alt="" width="800" height="533"></span><h3>' + esc(p.place) + '</h3><p>' + esc(p.text) + ' ' + esc(p.where) + '.</p><p class="pp-actions"><a class="pp-btn" href="' + esc(new URL(p.href, ROOT).href) + '">Visit again</a><button type="button" class="pp-btn ghost" data-pp="photo-close">Close</button></p>';
    b.showModal();
  }
  function mount(root) {
    root.classList.add('pp');
    root.innerHTML = DEFS + '<div class="pp-desk"></div><div class="pp-cert" aria-hidden="true"></div>';
    try { state.open = sessionStorage.getItem('pp-open') === '1'; } catch (e) {}
    var hashTab = (location.hash.match(/^#passport-(\w+)/) || [])[1];
    if (hashTab && PAGES[hashTab]) { state.open = true; state.tab = hashTab; }
    render(root);
    fetch(ASSETS + 'stamp-shapes.json').then(function (r) { return r.json(); }).then(function (j) { SHAPES = j; render(root); }).catch(function () {});
    fetch(ASSETS + 'world-outline.json').then(function (r) { return r.json(); }).then(function (j) { worldD = j.d; render(root); }).catch(function () {});
    root.addEventListener('click', function (e) {
      var keep = function (sel) { render(root); var b = root.querySelector(sel); b && b.focus({ preventScroll: true }); };
      var ca = e.target.closest('[data-cat]'); if (ca) { state.cat = ca.dataset.cat; keep('[data-cat="' + state.cat + '"]'); return; }
      var we = e.target.closest('[data-wear]'); if (we) { var lk = lookOf(data()); lk[state.cat] = we.dataset.wear; P.setProfile({ look: lk }); keep('[data-wear="' + we.dataset.wear + '"]'); pop(root); return; }
      var pi = e.target.closest('[data-pin]'); if (pi) { var id = pi.dataset.pin, l = P.profile().pins || [], at = l.indexOf(id); if (at >= 0) { l.splice(at, 1); state.msg = 'Patch taken off your cover.'; } else if (l.length >= 3) state.msg = 'Your cover has 3 patches. Take one off first.'; else { l.push(id); state.msg = 'Sewn on! Close your passport to see it.'; } P.setProfile({ pins: l }); keep('[data-pin="' + id + '"]'); return; }
      var fr = e.target.closest('[data-frame]'); if (fr) { P.setProfile({ frame: fr.dataset.frame }); keep('[data-frame="' + fr.dataset.frame + '"]'); return; }
      var pa = e.target.closest('[data-paper]'); if (pa) { P.setProfile({ paper: pa.dataset.paper }); keep('[data-paper="' + pa.dataset.paper + '"]'); return; }
      var ph = e.target.closest('[data-photo]'); if (ph) { photo(root, ph.dataset.photo); return; }
      var t = e.target.closest('[data-tab]'); if (t) { state.tab = t.dataset.tab; state.sel = null; state.msg = ''; render(root, true); var b = root.querySelector('[role=tab][data-tab="' + state.tab + '"]'); b && b.focus(); return; }
      var s = e.target.closest('[data-sel]'); if (s && s.dataset.gotoTab) { state.tab = s.dataset.gotoTab; state.sel = s.dataset.sel; render(root, true); return; } if (s) { state.sel = s.dataset.sel; var det = root.querySelector('#pp-detail'); if (det) det.innerHTML = detail(data()); return; }
      var cv = e.target.closest('[data-cover]'); if (cv) { P.setProfile({ cover: cv.dataset.cover }); render(root); root.querySelector('[data-cover="' + cv.dataset.cover + '"]').focus(); return; }
      var em = e.target.closest('[data-emblem]'); if (em) { P.setProfile({ avatar: em.dataset.emblem }); render(root); root.querySelector('[data-emblem="' + em.dataset.emblem + '"]').focus(); return; }
      var a = e.target.closest('[data-pp]'); if (!a) return;
      var act = a.dataset.pp;
      if (act === 'open') { state.open = true; try { sessionStorage.setItem('pp-open', '1'); } catch (x) {} render(root, false, true); root.querySelector('[role=tab][data-tab="' + state.tab + '"]').focus(); }
      else if (act === 'close') { state.open = false; try { sessionStorage.removeItem('pp-open'); } catch (x) {} render(root); root.querySelector('.pp-closed').focus(); }
      else if (act === 'cert') certificate(root);
      else if (act === 'glasses') { var g = lookOf(data()); g.glasses = !g.glasses; P.setProfile({ look: g }); keep('[data-pp=glasses]'); pop(root); }
      else if (act === 'mix') { var dd = data(), m = lookOf(dd); ['outfit', 'hat', 'gear', 'scene'].forEach(function (k) { var o = A.WARDROBE[k].items.filter(function (i) { return X.has(dd.c, i); }); m[k] = o[Math.floor(Math.random() * o.length)].id; }); P.setProfile({ look: m }); keep('[data-pp=mix]'); pop(root); }
      else if (act === 'photo-close') root.querySelector('.pp-dialog').close();
      else if (act === 'jmore') { state.jMore = !state.jMore; render(root); }
      else if (act === 'export') {
        var blob = new Blob([P.exportData()], { type: 'application/json' }), u = URL.createObjectURL(blob), l = document.createElement('a');
        l.href = u; l.download = 'explorer-passport-backup-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
        root.querySelector('#pp-backup-msg').textContent = 'Backup file downloaded.';
      }
      else if (act === 'reset') {
        root.querySelector('#pp-reset-box').innerHTML = '<p><strong>Are you sure?</strong> This clears the new passport in this browser.</p><button type="button" class="pp-btn danger" data-pp="reset-yes">Yes, reset it</button> <button type="button" class="pp-btn ghost" data-pp="reset-no">Keep my passport</button>';
        root.querySelector('[data-pp=reset-no]').focus();
      }
      else if (act === 'reset-no') { render(root); }
      else if (act === 'reset-yes') { P.resetAll(); state.tab = 'identity'; render(root); }
    });
    root.addEventListener('keydown', function (e) {
      var t = e.target.closest('[role=tab]'); if (!t || ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
      e.preventDefault(); var i = TABS.findIndex(function (x) { return x[0] === t.dataset.tab; }), n = TABS[(i + (e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length][0];
      state.tab = n; state.sel = null; render(root, true); root.querySelector('[data-tab="' + n + '"]').focus();
    });
    root.addEventListener('change', function (e) {
      if (e.target.id === 'pp-nick') { P.setProfile({ nickname: e.target.value }); }
      if (e.target.dataset.pp === 'import' && e.target.files[0]) {
        e.target.files[0].text().then(function (txt) { var r = P.importData(txt); state.tab = 'backup'; render(root); root.querySelector('#pp-backup-msg').textContent = r.ok ? 'Backup restored. ' + r.added + ' new item' + (r.added === 1 ? '' : 's') + ' added.' : r.why; });
      }
    });
    var noteT = 0;
    root.addEventListener('input', function (e) { var t = e.target; if (!t.dataset || !t.dataset.note) return; clearTimeout(noteT); noteT = setTimeout(function () { P.setNote(t.dataset.note, t.value); }, 400); });
    root.addEventListener('focusout', function (e) { if (e.target.dataset && e.target.dataset.note) { clearTimeout(noteT); P.setNote(e.target.dataset.note, e.target.value); } });
    P.listen(function (type) { if (type === 'external' || type === 'complete') render(root); });
    window.addEventListener('history-passport-change', function () { render(root); });
    window.addEventListener('storage', function (ev) { if (!ev.key || ev.key.indexOf('mw-explorer') === 0 || ev.key === 'history-explorer.passport.v1') render(root); });
  }
  function boot() { document.querySelectorAll('[data-explorer-passport]').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.ExplorerPassportBook = { stampSVG: stampSVG, medalSVG: medalSVG };
})();
