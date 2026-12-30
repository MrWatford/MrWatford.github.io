/* Watford Technology Corporation — the company: saved career, ranks, pretend pay, workstation items, and artwork.
   Saved only in this browser (localStorage "career-v1"). Money is worked out from finished jobs, so it can't be typed in by accident.
   WTC.jobs (jobs.js) holds the assignments. app.js draws the pages. */
(function () {
  "use strict";
  var W = window.WTC = {}, KEY = "career-v1";
  W.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  W.NAMES = ["Alex Carter", "Jamie Brooks", "Casey Nguyen", "Riley Stone", "Morgan Diaz", "Jordan Ellis"];
  /* open: false = the department is drawn, but its jobs aren't ready yet */
  W.CAREERS = [
    { id: "it", name: "IT Technician", room: "Computer Repair Workshop", color: "#1f6f8b", open: true, boss: "Mr. Hale", about: "Fix computers, printers, and networks for customers.", skills: "Troubleshooting, safety, customer service", lab: ["Watford Tech Repair", "../repair/index.html"] },
    { id: "sec", name: "Cybersecurity Analyst", room: "Cybersecurity Command Center", color: "#4b3f8f", open: true, boss: "Ms. Vega", about: "Spot scams, investigate problems, and keep people safe.", skills: "Careful reading, investigating, reporting", lab: ["Cybersecurity Academy", "../cyber/index.html"] },
    { id: "data", name: "Data Analyst", room: "Data Analytics Department", color: "#1c7a4b", open: true, boss: "Mr. Sato", about: "Turn numbers into answers that help people decide.", skills: "Spreadsheets, formulas, charts, explaining", lab: ["Spreadsheet practice", "../sheets/practice.html"] },
    { id: "adm", name: "Administrative Assistant", room: "Administrative Office", color: "#a8481f", open: true, boss: "Mrs. Lin", about: "Keep the office organized with email, files, and plans.", skills: "Email, organizing files, planning", lab: ["Watford Mail", "../mail/index.html"] },
    { id: "web", name: "Web Developer", room: "Coding Office", color: "#2457a6", open: true, boss: "Mr. Ortiz", about: "Build and repair websites for clients.", skills: "HTML, CSS, JavaScript, testing", lab: ["Coding Academy", "../coding/index.html"] },
    { id: "art", name: "Graphic Designer", room: "Graphic Design Studio", color: "#b0326a", open: true, boss: "Miss Nair", about: "Design posters, ads, and logos.", skills: "Layout, color, photo editing, listening", lab: ["Creative Studio", "../creative/index.html"] },
    { id: "pc", name: "Computer Engineer", room: "Computer Engineering Workshop", color: "#5c6470", open: true, boss: "Mrs. Banks", about: "Choose parts and build computers on a budget.", skills: "Matching parts, budgets, building, testing", lab: ["PC Building Lab", "../hardware/index.html"] },
    { id: "game", name: "Game Developer", room: "Game Development Department", color: "#7a3fb0", open: true, boss: "Mr. Quinn", about: "Program characters and fix broken games.", skills: "Block coding, debugging, testing", lab: ["Coding Academy", "../coding/index.html"] }
  ];
  var FINALE = { id: "final", name: "Final project", room: "Final Company Project", color: "#a8321f", boss: "Mrs. Lin", lab: ["Technology Academy", "../../index.html"] };   // final.js holds the project itself
  W.career = function (id) { return id === "final" ? FINALE : W.CAREERS.filter(function (c) { return c.id === id; })[0]; };

  /* ---------- workstation items: looks only, they never change a job or a score ---------- */
  W.SLOTS = [["desk", "Desk"], ["monitor", "Monitor"], ["keys", "Keyboard"], ["tower", "Computer case"], ["wall", "Office theme"], ["extra", "Decorations"]];
  W.ITEMS = [
    ["desk-oak", "desk", "Oak desk", 0], ["desk-white", "desk", "White desk", 80], ["desk-dark", "desk", "Walnut desk", 120], ["desk-blue", "desk", "Navy desk", 150],
    ["mon-one", "monitor", "Basic monitor", 0], ["mon-wide", "monitor", "Wide monitor", 160], ["mon-two", "monitor", "Two monitors", 240],
    ["keys-gray", "keys", "Gray keyboard", 0], ["keys-green", "keys", "Green keyboard", 40], ["keys-sunset", "keys", "Sunset keyboard", 60],
    ["tower-black", "tower", "Black case", 0], ["tower-white", "tower", "White case", 60], ["tower-glow", "tower", "Glowing blue case", 140],
    ["wall-cream", "wall", "Cream office", 0], ["wall-sky", "wall", "Mountain view", 130], ["wall-forest", "wall", "Forest room", 130], ["wall-night", "wall", "Night sky room", 180],
    ["ex-plant", "extra", "Potted plant", 30], ["ex-lamp", "extra", "Desk lamp", 40], ["ex-mug", "extra", "Company mug", 20], ["ex-globe", "extra", "Globe", 70], ["ex-fish", "extra", "Fish tank", 150], ["ex-rocket", "extra", "Model rocket", 90]
  ].map(function (a) { return { id: a[0], slot: a[1], name: a[2], cost: a[3] }; });
  W.item = function (id) { return W.ITEMS.filter(function (x) { return x.id === id; })[0]; };
  var FREE = {}; W.ITEMS.forEach(function (x) { if (!x.cost) FREE[x.slot] = x.id; });

  /* ---------- saved career ---------- */
  function num(v, lo, hi) { v = Math.round(Number(v)); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null; }
  function clean(r) {
    var d = { v: 1, name: 0, face: 0, ready: false, all: false, fresh: false, jobs: {}, own: [], use: Object.assign({}, FREE), extras: [] }; if (!r || typeof r !== "object") return d;
    d.name = num(r.name, 0, W.NAMES.length - 1) || 0; d.face = num(r.face, 0, 5) || 0; d.ready = !!r.ready; d.all = !!r.all; d.fresh = !!r.fresh;
    if (r.jobs && typeof r.jobs === "object") Object.keys(r.jobs).forEach(function (k) {
      var j = r.jobs[k]; if (!/^[a-z]+-\d$/.test(k) || !j || typeof j !== "object") return;
      d.jobs[k] = { at: num(j.at, 0, 9) || 0, sc: (Array.isArray(j.sc) ? j.sc : []).slice(0, 9).map(function (x) { return x == null ? null : num(x, 0, 100); }), best: j.best == null ? null : num(j.best, 0, 100), when: /^\d{4}-\d\d-\d\d$/.test(j.when) ? j.when : "" };
    });
    if (Array.isArray(r.own)) d.own = r.own.filter(function (x, i, a) { return W.item(x) && W.item(x).cost && a.indexOf(x) === i; });
    function has(x) { return W.item(x) && (!W.item(x).cost || d.own.indexOf(x) >= 0); }
    if (r.use) Object.keys(FREE).forEach(function (s) { if (has(r.use[s]) && W.item(r.use[s]).slot === s) d.use[s] = r.use[s]; });
    if (Array.isArray(r.extras)) d.extras = r.extras.filter(function (x) { return has(x) && W.item(x).slot === "extra"; });
    return d;
  }
  function read() { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return clean(null); } }
  W.S = read();
  W.save = function () { try { localStorage.setItem(KEY, JSON.stringify(W.S)); } catch (e) { /* storage blocked: still works until the page closes */ } };
  W.me = function () { return W.NAMES[W.S.name]; };
  W.rec = function (id) { return W.S.jobs[id] || (W.S.jobs[id] = { at: 0, sc: [], best: null, when: "" }); };
  W.isDone = function (id) { return !!W.S.jobs[id] && W.S.jobs[id].best != null; };
  W.job = function (id) { return W.FINAL && id === W.FINAL.id ? W.FINAL : W.jobs.filter(function (j) { return j.id === id; })[0]; };
  W.of = function (c) { return W.jobs.filter(function (j) { return j.dept === c; }); };
  W.doneIn = function (c) { return W.of(c).filter(function (j) { return W.isDone(j.id); }).length; };
  W.finished = function () { return W.jobs.filter(function (j) { return W.isDone(j.id); }); };
  /* a job opens when the one before it in that department is finished */
  W.locked = function (j) { if (W.S.all || j.n === 1 || W.isDone(j.id)) return null; var p = W.of(j.dept).filter(function (x) { return x.n === j.n - 1; })[0]; return p && !W.isDone(p.id) ? p : null; };

  /* ---------- pay, ratings, ranks ---------- */
  W.stars = function (s) { return s >= 90 ? 3 : s >= 70 ? 2 : 1; };
  W.starHtml = function (n) { return '<span class="ct-stars" role="img" aria-label="' + n + ' of 3 stars">' + "★★★".slice(0, n) + "<i>" + "★★★".slice(n) + "</i></span>"; };
  W.payFor = function (j, s) { return Math.round(j.pay * (0.7 + 0.3 * s / 100) / 5) * 5; };
  W.earned = function () { return W.finished().reduce(function (t, j) { return t + W.payFor(j, W.S.jobs[j.id].best); }, W.FINAL && W.isDone(W.FINAL.id) ? W.payFor(W.FINAL, W.S.jobs[W.FINAL.id].best) : 0); };
  W.spent = function () { return W.S.own.reduce(function (t, x) { return t + W.item(x).cost; }, 0); };
  W.money = function () { return Math.max(0, W.earned() - W.spent()); };
  W.quality = function () { var f = W.finished(); return f.length ? Math.round(f.reduce(function (t, j) { return t + W.S.jobs[j.id].best; }, 0) / f.length) : 0; };
  W.reputation = function () { var n = W.finished().length, q = W.quality(); return !n ? "New here" : n < 2 ? "Off to a good start" : q >= 92 ? "Outstanding" : q >= 80 ? "Trusted" : q >= 65 ? "Dependable" : "Still learning"; };
  function depts(full) { return W.CAREERS.filter(function (c) { var n = W.of(c.id).length; return n && (full ? W.doneIn(c.id) === n : W.doneIn(c.id) > 0); }).length; }
  /* every rank lists exactly what it takes: [words, have, need] */
  W.RANKS = [
    { name: "Visitor", need: function () { return []; } },
    { name: "Intern", need: function () { return [["Finish your first-day welcome", W.S.ready ? 1 : 0, 1]]; } },
    { name: "Junior Employee", need: function () { return [["Finish 2 jobs", W.finished().length, 2]]; } },
    { name: "Associate", need: function () { return [["Finish 4 jobs", W.finished().length, 4], ["Work in 2 departments", depts(), 2]]; } },
    { name: "Specialist", need: function () { return [["Finish 6 jobs", W.finished().length, 6], ["Finish every job in 1 department", depts(true), 1]]; } },
    { name: "Senior Specialist", need: function () { return [["Finish 9 jobs", W.finished().length, 9], ["Finish every job in 2 departments", depts(true), 2], ["Average quality of 80%", W.quality(), 80]]; } },
    { name: "Department Supervisor", need: function () { return [["Finish 15 jobs", W.finished().length, 15], ["Finish every job in 4 departments", depts(true), 4], ["Average quality of 80%", W.quality(), 80]]; } },
    { name: "Technology Expert", need: function () { return [["Finish 22 jobs", W.finished().length, 22], ["Work in all 8 departments", depts(), 8], ["Average quality of 85%", W.quality(), 85]]; } }
  ];
  W.rank = function () { var r = 0; while (r + 1 < W.RANKS.length && W.RANKS[r + 1].need().every(function (x) { return x[1] >= x[2]; })) r++; return r; };
  W.rankName = function () { return W.RANKS[W.rank()].name; };

  /* ---------- artwork (all original) ---------- */
  function svg(vb, label, body) { return '<svg viewBox="' + vb + '" ' + (label ? 'role="img" aria-label="' + label + '"' : 'aria-hidden="true"') + ' preserveAspectRatio="xMidYMid slice">' + body + "</svg>"; }
  function r(x, y, w, h, f, rx, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '" rx="' + (rx || 0) + '"' + (more || "") + "/>"; }
  function p(d, f, s, w) { return '<path d="' + d + '" fill="' + (f || "none") + '"' + (s ? ' stroke="' + s + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : "") + "/>"; }
  function c(x, y, q, f) { return '<circle cx="' + x + '" cy="' + y + '" r="' + q + '" fill="' + f + '"/>'; }
  var LOOK = [["#f1c9a5", "#5a3a22", "#2f7fb5"], ["#8d5a3b", "#1f1713", "#c1553b"], ["#e6b98f", "#17171c", "#3c8f5a"], ["#f6d5b8", "#c98a3a", "#7a4fa3"], ["#c68a5f", "#2b1a12", "#d19a1f"], ["#6e4530", "#120d0a", "#2a8f94"]];
  function hair(i, x, y) { return [p("M" + (x - 17) + " " + y + "q-1-22 17-22t17 22q-8-12-17-11t-17 11z", LOOK[i][1]), p("M" + (x - 19) + " " + (y + 14) + "q-5-36 19-37t19 37l-5-1q1-17-7-23-13 6-20 3-3 8-1 20z", LOOK[i][1])][i % 2]; }
  function person(i, x, y) { var L = LOOK[i]; return p("M" + (x - 25) + " " + (y + 58) + "q0-32 25-32t25 32z", L[2]) + r(x - 6, y + 14, 12, 15, L[0], 4) + c(x, y, 17, L[0]) + hair(i, x, y) + c(x - 6, y + 2, 2.2, "#26211d") + c(x + 6, y + 2, 2.2, "#26211d") + p("M" + (x - 5) + " " + (y + 8) + "q5 4 10 0", null, "#7a3b2b", 2); }
  W.face = function (i, label) { return svg("0 0 80 80", label, r(0, 0, 80, 80, "#dfe9f2", 14) + '<g transform="translate(-10 -12) scale(1.25)">' + person(i, 40, 38) + "</g>"); };
  function pc(x, y, s) { return r(x, y, 46, 31, "#2b3340", 3) + r(x + 3, y + 3, 40, 25, s, 1) + r(x + 19, y + 31, 8, 7, "#56606e") + r(x + 12, y + 37, 22, 3, "#56606e", 1); }
  function table(x, y, w, f) { return r(x, y, w, 8, f, 2) + r(x + 6, y + 8, 6, 28, f) + r(x + w - 12, y + 8, 6, 28, f); }
  function room(wall, floor, body) { return r(0, 0, 300, 170, wall) + r(0, 134, 300, 36, floor) + r(0, 131, 300, 4, "#000", 0, ' opacity=".12"') + body; }
  var ROOM = {
    it: function () { return room("#d8e8ee", "#a9998a", r(18, 18, 112, 58, "#b98d5c", 3) + [30, 50, 70].map(function (x, i) { return p("M" + x + " 30v24", null, ["#c0392b", "#33475b", "#d98a1f"][i], 6); }).join("") + p("M92 30l10 10-10 10M112 30l-10 10 10 10", null, "#33475b", 4) + table(20, 106, 172, "#8a6238") + r(38, 66, 34, 40, "#39424f", 3) + r(43, 71, 24, 22, "#5c6b7d", 2) + c(55, 82, 7, "#20262f") + pc(92, 66, "#4aa3c7") + r(150, 96, 30, 10, "#c0392b", 2) + p("M158 96v-5h14v5", null, "#7e2219", 3) + person(0, 232, 76) + r(258, 92, 28, 42, "#7d8894", 3) + p("M262 104h20M262 116h20", null, "#56606e", 3)); },
    sec: function () { return room("#26223f", "#3a3458", [16, 82, 148].map(function (x, i) { return r(x, 18, 58, 38, "#0f1522", 3, ' stroke="#6f62c9" stroke-width="2"') + [p("M" + (x + 7) + " 46l10-14 9 8 10-17 14 12", null, "#5fe0a5", 2.500), p("M" + (x + 29) + " 24l13 5v9q-3 10-13 14-10-4-13-14v-9z", "#7fb4ff"), r(x + 8, 26, 30, 4, "#ffcf5c", 2) + r(x + 8, 35, 42, 4, "#7d8bb0", 2) + r(x + 8, 44, 22, 4, "#7d8bb0", 2)][i]; }).join("") + table(24, 106, 178, "#5a4fa0") + pc(44, 66, "#5fe0a5") + pc(112, 66, "#7fb4ff") + person(1, 246, 76) + r(218, 18, 66, 26, "#5fe0a5", 5) + '<text x="251" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#12261d">ALL CLEAR</text>'); },
    data: function () { return room("#e2f0e6", "#b9a98e", r(18, 16, 120, 66, "#fff", 4, ' stroke="#8fb39d" stroke-width="3"') + [26, 40, 34, 52].map(function (h, i) { return r(32 + i * 25, 74 - h, 16, h, ["#1c7a4b", "#e09a1f", "#2f7fb5", "#c1553b"][i], 1); }).join("") + r(152, 16, 60, 44, "#fff", 4, ' stroke="#8fb39d" stroke-width="3"') + p("M160 50l12-12 11 6 20-20", null, "#1c7a4b", 3) + table(24, 106, 176, "#a77b4a") + pc(58, 66, "#5fbf86") + r(124, 98, 30, 8, "#fff") + r(128, 92, 30, 8, "#ffe28a") + person(2, 244, 76)); },
    adm: function () { return room("#f6e6d6", "#a98a6c", r(16, 22, 60, 46, "#fff", 3, ' stroke="#c58a5f" stroke-width="3"') + r(16, 22, 60, 12, "#c1553b", 2) + [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return r(23 + (i % 4) * 13, 40 + Math.floor(i / 4) * 13, 8, 8, i === 5 ? "#ffcf5c" : "#ead8c6"); }).join("") + r(206, 58, 40, 76, "#8b95a1", 3) + [66, 90, 114].map(function (y) { return r(211, y, 30, 18, "#a9b3be", 2) + r(221, y + 7, 10, 3, "#59636f", 1); }).join("") + table(20, 106, 172, "#9a5f38") + pc(84, 66, "#f3b58c") + r(36, 92, 30, 14, "#5a6470", 3) + p("M34 91q17-12 34 0", null, "#39424f", 6) + r(148, 90, 28, 16, "#fff") + p("M152 95h20M152 100h14", null, "#b9b0a6", 2) + person(5, 270, 78)); },
    web: function () { return room("#dbe6f6", "#9aa3b2", r(22, 16, 120, 56, "#1e2a3f", 4) + '<text x="34" y="38" font-family="monospace" font-size="15" font-weight="700" fill="#7fd1ff">&lt;h1&gt;</text><text x="46" y="58" font-family="monospace" font-size="15" font-weight="700" fill="#ffcf5c">Hello!</text>' + table(24, 106, 176, "#5c7096") + pc(42, 66, "#7fd1ff") + pc(112, 66, "#ffcf5c") + person(5, 244, 76)); },
    art: function () { return room("#f8e1ea", "#c2a4ae", p("M46 128l22-92 22 92M56 88h24", null, "#8a6238", 5) + r(28, 34, 80, 52, "#fff", 2, ' stroke="#8a6238" stroke-width="3"') + c(52, 56, 11, "#ffcf5c") + p("M32 84l24-20 14 10 14-16 20 26z", "#4aa36c") + table(122, 106, 90, "#b77") + r(136, 82, 40, 24, "#39424f", 3) + r(140, 86, 32, 16, "#ff9ec2") + [184, 192, 200].map(function (x, i) { return p("M" + x + " 104v-18", null, ["#c0392b", "#2f7fb5", "#e09a1f"][i], 4); }).join("") + person(3, 252, 76)); },
    pc: function () { return room("#e4e7eb", "#8f979f", [18, 72, 126].map(function (x, i) { return r(x, 20, 46, 50, ["#39424f", "#f4f6f8", "#2457a6"][i], 4) + c(x + 23, 40, 12, "#1c222b") + c(x + 23, 40, 5, "#6fd3ff") + r(x + 8, 58, 30, 4, "#9aa3ad", 2); }).join("") + r(12, 72, 170, 6, "#6b5136") + table(24, 106, 176, "#6d7680") + r(52, 78, 60, 28, "#1c6b46", 3) + r(68, 84, 18, 15, "#c9d1d9", 1) + p("M96 82v20M102 82v20", null, "#e0b64a", 3) + r(128, 96, 48, 10, "#d98a1f", 2) + person(1, 246, 76)); },
    game: function () { return room("#e9def6", "#a48fbd", r(20, 16, 130, 62, "#1b1430", 5) + r(28, 62, 114, 9, "#3fae6a") + r(66, 46, 16, 16, "#ffcf5c", 2) + r(98, 38, 26, 7, "#c97bff", 2) + c(110, 30, 4, "#ffe28a") + r(38, 50, 11, 12, "#ff7a6b", 3) + table(24, 106, 176, "#7f64a8") + pc(90, 66, "#c97bff") + p("M42 104q-6-16 8-16h20q14 0 8 16-8 2-10-5H52q-2 7-10 5z", "#39424f") + c(52, 94, 2.500, "#ffcf5c") + c(68, 94, 2.500, "#ff7a6b") + person(0, 246, 76)); },
    hello: function () { return room("#f4ead6", "#b69c79", r(112, 20, 76, 26, "#17375e", 5) + '<text x="150" y="38" text-anchor="middle" font-family="Fredoka,Arial,sans-serif" font-size="15" font-weight="600" fill="#fff">WELCOME</text>' + r(78, 96, 144, 40, "#8a6238", 4) + r(72, 90, 156, 9, "#a97a48", 3) + person(3, 150, 66) + r(78, 98, 144, 38, "#8a6238", 3) + r(190, 78, 20, 12, "#ffcf5c", 2) + p("M36 134v-26", null, "#6b4a2c", 6) + c(36, 92, 16, "#3c8f5a") + c(25, 102, 11, "#4aa36c") + c(47, 102, 11, "#4aa36c") + r(250, 58, 34, 76, "#9fc6d8", 2, ' stroke="#56606e" stroke-width="4"')); },
    board: function () { return room("#e3e9f0", "#9c8b78", r(52, 14, 196, 72, "#fffdf6", 4, ' stroke="#8a6238" stroke-width="5"') + [["#ffe28a", 66, 26], ["#bfe3f2", 112, 30], ["#ffc9b3", 158, 25], ["#cfe8c5", 204, 30], ["#e2d2f5", 88, 56], ["#ffe28a", 178, 56]].map(function (n) { return r(n[1], n[2], 32, 23, n[0], 1) + p("M" + (n[1] + 5) + " " + (n[2] + 9) + "h22M" + (n[1] + 5) + " " + (n[2] + 15) + "h14", null, "#6b6459", 2); }).join("") + r(56, 116, 188, 12, "#8a6238", 6) + r(142, 126, 16, 26, "#6b4a2c") + [80, 130, 180, 220].map(function (x) { return r(x - 13, 98, 26, 18, "#17375e", 5); }).join("")); },
    desk: function () { return room("#f7efdf", "#b9986f", r(196, 20, 70, 48, "#bfe3f2", 2, ' stroke="#fff" stroke-width="5"') + p("M199 66l20-22 14 12 10-9 20 19z", "#4aa36c") + table(44, 104, 190, "#a97a48") + pc(110, 64, "#7fb4ff") + r(112, 98, 44, 6, "#8b95a1", 2) + r(196, 74, 20, 30, "#39424f", 3) + p("M66 104v-12h14v12z", "#c1553b") + p("M73 92q-12-6-8-18 10 2 8 18 0-16 11-20 2 14-11 20z", "#3c8f5a")); },
    center: function () { return room("#fbf1d2", "#b08d57", r(34, 70, 232, 7, "#8a6238") + [70, 126, 182, 236].map(function (x, i) { var f = ["#e0a92e", "#aeb7c0", "#c07b3f", "#e0a92e"][i]; return p("M" + (x - 13) + " 34h26q0 20-13 20t-13-20z", f) + r(x - 3, 54, 6, 8, f) + r(x - 11, 62, 22, 8, "#5a3a22", 1); }).join("") + r(104, 92, 92, 42, "#fff", 4, ' stroke="#17375e" stroke-width="4"') + p("M116 124l18-12 16 6 30-18", null, "#1c7a4b", 4)); }
  };
  W.room = function (id, label) { return svg("0 0 300 170", label, ROOM[id]()); };

  var DESK = { "desk-oak": "#b8864f", "desk-white": "#eef0f2", "desk-dark": "#5b3a26", "desk-blue": "#25406b" }, KEYS = { "keys-gray": "#a4adb7", "keys-green": "#3c9d63", "keys-sunset": "#f0824a" }, TOWER = { "tower-black": "#2a303a", "tower-white": "#f2f4f6", "tower-glow": "#16233f" };
  function wall(id) {
    if (id === "wall-sky") return r(0, 0, 900, 430, "#d5e8f3") + r(520, 40, 320, 170, "#9fd3ee", 4, ' stroke="#fff" stroke-width="14"') + p("M527 203l84-104 58 62 50-54 114 96z", "#6f93a8") + p("M611 99l-22 28 18-5 10 10 14-8z", "#fff") + c(780, 78, 20, "#ffe28a");
    if (id === "wall-forest") return r(0, 0, 900, 430, "#d8e6cf") + [60, 170, 560, 690, 810].map(function (x, i) { return r(x - 7, 150, 14, 130, "#7b5a3c") + p("M" + x + " " + (30 + i % 2 * 20) + "l52 80h-26l34 60H" + (x - 60) + "l34-60h-26z", i % 2 ? "#4f8a56" : "#3c7547"); }).join("");
    if (id === "wall-night") return r(0, 0, 900, 430, "#18203f") + [[60, 50], [150, 110], [250, 40], [560, 60], [640, 130], [840, 60], [780, 180], [40, 190]].map(function (s) { return c(s[0], s[1], 3, "#fff3c4"); }).join("") + c(730, 90, 36, "#f6e7b0") + c(718, 82, 7, "#e0cf93") + c(742, 104, 5, "#e0cf93");
    return r(0, 0, 900, 430, "#f6eddb") + r(560, 44, 250, 160, "#cfe7f3", 4, ' stroke="#fff" stroke-width="12"') + p("M685 44v160M560 124h250", null, "#fff", 8);
  }
  function screen(x, y, w, h) { return r(x, y, w, h, "#20262f", 8) + r(x + 8, y + 8, w - 16, h - 16, "#2f6fb0", 3) + r(x + 20, y + 22, w * .4, 9, "#fff", 4, ' opacity=".9"') + r(x + 20, y + 40, w * .6, 7, "#bcd8f2", 3) + r(x + 20, y + 55, w * .5, 7, "#bcd8f2", 3) + r(x + w / 2 - 9, y + h, 18, 26, "#59636f") + r(x + w / 2 - 38, y + h + 24, 76, 8, "#59636f", 4); }
  var EXTRA = {
    "ex-plant": function () { return p("M88 332l8-44h40l8 44z", "#c1553b") + p("M116 290q-46-16-42-66 40 10 42 66 2-60 40-72 8 50-40 72z", "#3c8f5a"); },
    "ex-lamp": function () { return r(172, 324, 52, 9, "#33475b", 4) + p("M198 324l-16-52 40-32", null, "#33475b", 7) + p("M206 222l44 20-26 26z", "#e0a92e"); },
    "ex-mug": function () { return r(604, 298, 32, 34, "#17375e", 4) + p("M636 306q16 0 14 10t-15 8", null, "#17375e", 6) + '<text x="620" y="321" text-anchor="middle" font-family="Fredoka,Arial,sans-serif" font-size="16" font-weight="600" fill="#ffcf5c">W</text>'; },
    "ex-globe": function () { return r(262, 325, 48, 8, "#8a6238", 3) + r(283, 312, 6, 14, "#8a6238") + c(286, 288, 26, "#3f8fc9") + p("M270 278q10-12 18-6t2 14-14 6-6-14zM292 294q12-6 14 4-4 12-12 8z", "#5fae62"); },
    "ex-fish": function () { return r(44, 246, 0, 0, "none") + r(796, 254, 92, 78, "#9fdcf0", 6, ' stroke="#5e7f8d" stroke-width="4"') + r(799, 318, 86, 11, "#e0c98f") + p("M826 290q14-12 28 0-14 12-28 0zM826 290l-11-8v16z", "#f0824a") + c(847, 288, 2, "#222") + p("M870 318q-8-16 0-30 8-12 0-20", null, "#3c8f5a", 5); },
    "ex-rocket": function () { return p("M54 332l-10-0v-22l12-14zM22 332h10v-22l-12-14z", "#c0392b") + p("M38 226q22 26 17 78l-5 24H26l-5-24q-5-52 17-78z", "#f4f6f8", "#9aa3ad", 2) + c(38, 272, 8, "#3f8fc9"); }
  };
  W.station = function () {
    var S = W.S, dk = DESK[S.use.desk], tw = TOWER[S.use.tower], ky = KEYS[S.use.keys], b = wall(S.use.wall), won = W.CAREERS.filter(function (x) { var n = W.of(x.id).length; return n && W.doneIn(x.id) === n; });
    b += r(262, 52, 230, 9, "#8a6238", 2) + (won.length ? won.slice(0, 8).map(function (x, i) { var X = 282 + i * 27; return p("M" + (X - 9) + " 20h18q0 15-9 15t-9-15z", "#e0a92e") + r(X - 2, 35, 4, 7, "#e0a92e") + r(X - 8, 42, 16, 10, x.color, 1); }).join("") : '<text x="377" y="44" text-anchor="middle" font-family="Nunito Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="' + (S.use.wall === "wall-night" ? "#fff" : "#5b4a35") + '">Trophies go here</text>');
    if (W.FINAL && W.isDone(W.FINAL.id)) b += r(108, 40, 104, 78, "#8a6238", 5) + r(115, 47, 90, 64, "#fffdf6", 2) + p("M160 52l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z", "#e0a92e") + '<text x="160" y="106" text-anchor="middle" font-family="Nunito Sans,Arial,sans-serif" font-size="10" font-weight="800" fill="#17375e">FINAL PROJECT</text>';
    b += r(0, 380, 900, 50, S.use.wall === "wall-night" ? "#2a2f4c" : "#b79b78");
    b += r(20, 332, 860, 26, dk, 5, S.use.desk === "desk-white" ? ' stroke="#c3cad1" stroke-width="2"' : "") + r(52, 358, 26, 62, dk) + r(822, 358, 26, 62, dk) + r(20, 352, 860, 6, "#000", 0, ' opacity=".16"');
    b += S.use.monitor === "mon-wide" ? screen(330, 172, 260, 126) : S.use.monitor === "mon-two" ? screen(316, 180, 146, 118) + screen(470, 180, 146, 118).replace("#2f6fb0", "#1c7a4b") : screen(376, 170, 176, 128);
    b += r(392, 334, 144, 13, ky, 4) + p("M400 340.500h128", null, "#fff", 2) + r(552, 334, 20, 13, ky, 6);
    b += r(678, 212, 86, 120, tw, 7, ' stroke="#8e98a3" stroke-width="2"') + c(721, 252, 22, S.use.tower === "tower-glow" ? "#35b6ff" : "#59636f") + c(721, 252, 9, S.use.tower === "tower-glow" ? "#d8f3ff" : "#2a303a") + r(694, 296, 54, 6, S.use.tower === "tower-glow" ? "#35b6ff" : "#8e98a3", 3) + c(721, 314, 5, "#5fe0a5");
    S.extras.forEach(function (x) { b += EXTRA[x](); });
    return svg("0 0 900 430", "Your workstation: " + W.SLOTS.slice(0, 5).map(function (s) { return W.item(S.use[s[0]]).name; }).concat(S.extras.map(function (x) { return W.item(x).name; })).join(", "), b);
  };
})();
