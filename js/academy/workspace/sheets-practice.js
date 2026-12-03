/* Google Sheets Academy — "Spreadsheet Skills Practice" (lesson id sheets-00).
   Students practice in the browser's practice spreadsheet (sheet-sim.js) before using real Google Sheets.
   Each task is checked automatically from the spreadsheet itself (a typed answer does NOT count where a
   formula is required). Runs inside the shared lesson framework (lesson.js). */
(function () {
  "use strict";
  function low(v) { return String(v == null ? "" : v).trim().toLowerCase(); }
  function isFormula(s, ref) { return /^=/.test(s.formula(ref)); }
  function near(a, b) { return typeof a === "number" && Math.abs(a - b) < 0.005; }

  var GUIDED = {
    cols: 3, rows: 9,
    cells: { A1: "Supply", B1: "Count", A3: "Markers", B3: 8, A4: "Glue sticks", B4: 15, A5: "Rulers", B5: 10, A6: "Notebooks", B6: 24 },
    tasks: [
      { t: "Click cell <b>A2</b>, type <code>Pencils</code>, press Tab, type <code>30</code>, and press Enter.", ok: function (s) { return low(s.value("A2")) === "pencils" && s.value("B2") === 30; } },
      { t: "Select <b>A1:B1</b> (click A1, Shift+click B1) and click <b>B</b> to make the header bold.", ok: function (s) { return s.fmt("A1").b && s.fmt("B1").b; } },
      { t: "In <b>B7</b>, add up the counts with a formula: <code>=SUM(B2:B6)</code>", ok: function (s) { return isFormula(s, "B7") && s.value("B7") === 87 + (s.value("B3") - 8); } },
      { t: "Now change <b>B3</b> from 8 to <code>12</code>. Watch B7 update by itself. That's why formulas beat typing the answer!", ok: function (s) { return s.value("B3") === 12 && isFormula(s, "B7") && s.value("B7") === 91; } }
    ]
  };
  var CHALLENGE = {
    cols: 4, rows: 11,
    cells: { A1: "Item", B1: "Price", C1: "Qty", D1: "Cost", A2: "Milk", B2: 3.1, C2: 2, A3: "Apples", B3: 0.5, C3: 6, A4: "Juice", B4: 2.5, C4: 2, A5: "Bread", B5: 2.25, C5: 1, A6: "Cheese", B6: 4.75, C6: 1, A8: "Average price", A9: "Highest price" },
    bold: ["A1", "B1", "C1", "D1"],
    tasks: [
      { t: "Sort the items A→Z: click a cell in column <b>A</b> and press <b>Sort A→Z</b>. (Sort <i>before</i> adding formulas.)", ok: function (s) { var n = ["A2", "A3", "A4", "A5", "A6"].map(function (r) { return low(s.value(r)); }); return n.join() === "apples,bread,cheese,juice,milk" && s.value("B2") === 0.5 && s.value("B6") === 3.1; } },
      { t: "In <b>D2</b>, multiply price × quantity: <code>=B2*C2</code>. Do the same for D3 through D6 (change the row numbers!).", ok: function (s) { return [2, 3, 4, 5, 6].every(function (r) { return isFormula(s, "D" + r) && near(s.value("D" + r), s.value("B" + r) * s.value("C" + r)); }); } },
      { t: "In <b>D7</b>, total the costs with SUM.", ok: function (s) { return isFormula(s, "D7") && near(s.value("D7"), 21.2); } },
      { t: "Select <b>B2:B6</b> and press <b>$</b>. Then select <b>D2:D7</b> and press <b>$</b> again.", ok: function (s) { return [2, 3, 4, 5, 6].every(function (r) { return s.fmt("B" + r).money && s.fmt("D" + r).money; }) && s.fmt("D7").money; } },
      { t: "In <b>B8</b>, find the average price with <code>=AVERAGE(B2:B6)</code>. In <b>B9</b>, find the highest price with <code>=MAX(B2:B6)</code>.", ok: function (s) { return isFormula(s, "B8") && near(s.value("B8"), 2.62) && isFormula(s, "B9") && near(s.value("B9"), 4.75); } },
      { t: "Select <b>A1:B6</b> (items and prices) and press <b>📊 Chart</b>.", ok: function (s) { return !!s.chart && s.chart.c1 === 0 && s.chart.r1 === 0 && s.chart.r2 >= 5; } }
    ]
  };

  function activity(cfg) {
    return function (el, api) {
      el.innerHTML = '<div class="sp"><ol class="sp-tasks"></ol><div class="sp-sheet"></div></div>';
      var list = el.querySelector(".sp-tasks"), finished = false;
      var sheet = SheetSim.mount(el.querySelector(".sp-sheet"), { cols: cfg.cols, rows: cfg.rows, cells: cfg.cells, bold: cfg.bold, onWarn: function (m) { api.feedback(false, m); } });
      function paint() {
        var res = cfg.tasks.map(function (t) { try { return !!t.ok(sheet); } catch (e) { return false; } });
        list.innerHTML = cfg.tasks.map(function (t, i) { return '<li class="' + (res[i] ? "ok" : "") + '">' + t.t + "</li>"; }).join("");
        if (res.every(Boolean) && !finished) { finished = true; api.feedback(true, "Every task is done! You're ready for real Google Sheets."); api.done(100); }
      }
      sheet.onChange(function (e) {
        if (e && e.type === "edit" && /^\d/.test(sheet.formula(e.ref)) === false && /SUM|AVERAGE|MAX|MIN/i.test(sheet.formula(e.ref)) && sheet.formula(e.ref)[0] !== "=") api.feedback(false, "Formulas must start with an equals sign, like <code>=SUM(B2:B6)</code>.");
        paint();
      });
      paint();
      window.__sheetPractice = sheet;
    };
  }

  function start() {
    document.body.setAttribute("data-academy-lesson", "sheets-00");
    AcademyLesson.start({
      id: "sheets-00", dept: "Google Sheets Academy • Start here", title: "Spreadsheet Skills Practice",
      level: 1, minutes: 25, xp: 40, passCheck: 67,
      back: { title: "Google Sheets Academy", url: "index.html" }, progressUrl: "../progress.html",
      next: { title: "Lesson 1: Classroom Supply Inventory", url: "lesson.html?l=sheets-01" },
      objectives: ["Find cells by their address (like B7).", "Tell the difference between typing a number and writing a formula.", "Use SUM, AVERAGE, and MAX, formatting, sorting, and a chart."],
      vocab: [["Spreadsheet", "A grid of rows and columns for organizing and calculating data."], ["Cell", "One box in the grid. Its address is its column letter + row number, like B7."], ["Formula", "A calculation that starts with =, like =SUM(B2:B6). It updates automatically."], ["Range", "A group of cells, like B2:B6 (B2 through B6)."], ["Function", "A built-in formula word: SUM adds, AVERAGE finds the mean, MAX finds the largest."]],
      intro: "<h3>Rows, columns, and cells</h3><p>Columns have letters (A, B, C…) and rows have numbers (1, 2, 3…). The box where column B meets row 7 is cell <b>B7</b>.</p><p>The superpower of a spreadsheet is the <b>formula</b>. Type <code>=SUM(B2:B6)</code> and the spreadsheet adds those cells, and keeps the answer up to date when the numbers change. If you type the answer yourself, it never updates.</p><p class=\"ls-tip\">This practice spreadsheet works a lot like Google Sheets, but it's a simpler version that runs right in this page. Then you'll use the real thing in the lessons.</p>",
      practice: [
        { kind: "guided", title: "Supply list", intro: "Do the tasks in order. Each one checks itself as soon as you finish it.", mount: activity(GUIDED) },
        { kind: "challenge", title: "Grocery math", intro: "Fewer directions this time. Each task still checks itself.", mount: activity(CHALLENGE) }
      ],
      check: [
        { q: "What is the address of the cell in column C, row 4?", choices: ["4C", "C4", "C:4", "Row 4"], answer: 1, why: "Column letter first, then row number." },
        { q: "You type 87 in B7 instead of =SUM(B2:B6). Then a count changes. What happens to B7?", choices: ["It updates", "It stays 87 and is now wrong", "It turns red", "It becomes a formula"], answer: 1, why: "A typed number never changes. Only formulas recalculate." },
        { q: "Which formula finds the largest number in B2:B6?", choices: ["=SUM(B2:B6)", "=AVERAGE(B2:B6)", "=MAX(B2:B6)", "=BIG(B2:B6)"], answer: 2, why: "MAX finds the largest value; MIN finds the smallest." }
      ]
    });
  }
  window.SheetsPractice = { start: start, GUIDED: GUIDED, CHALLENGE: CHALLENGE };
})();
