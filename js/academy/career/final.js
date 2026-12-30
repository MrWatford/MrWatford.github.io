/* Watford Technology Corporation — the final company project: help a new learning center open its doors.
   W.FINAL has the same shape as a job in jobs.js, with nine steps. It isn't counted as one of the 24 jobs.
   This file also holds the slide maker (deck:{…}), the grading rubric, the teacher page, and the printed report.
   The center, its people, prices, and addresses are all made up. */
(function () {
  "use strict";
  var W = window.WTC, esc = W.esc, TECH = "@watfordtech.example", LANTERN = "@bright-lantern.example";
  function f(s, ref) { return /^=/.test(s.formula(ref)); }
  function is(s, ref, n) { var v = s.value(ref); return typeof v === "number" && Math.abs(v - n) < 0.006; }
  function get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  var DAY = /monday,?\s+aug(ust|\.)?\s+9\b/i, NAME = /bright\s+lantern/i, HOURS = /\b3(:00)?\s*(p\.?m\.?)?\s*(to|-|–|until)\s*6\b/i;

  /* ---------- web page and picture helpers ---------- */
  function light(v) { var m = String(v).match(/[\d.]+/g) || [255, 255, 255]; return m.slice(0, 3).map(function (x) { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }).reduce(function (t, x, i) { return t + x * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function empty(v) { return !v || v === "transparent" || /, 0\)$/.test(v); }
  function clear(a, b) { var x = light(a), y = light(empty(b) ? "rgb(255,255,255)" : b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 4.5; }
  function E() { return window.WCS; }
  function T(text, y, size, o) { return E().text(Object.assign({ text: text, x: 540, y: y, w: 980, size: size }, o || {})); }
  function says(t, re) { return { t: t, f: function (c) { return re.test(c.words()); } }; }

  /* ---------- the people and the mailbox ---------- */
  var P = { ave: ["Mrs. Avery", "avery" + LANTERN, "Client"], lin: ["Mrs. Lin", "lin" + TECH, "Office manager"], hale: ["Mr. Hale", "hale" + TECH, "Computer Repair"] };
  function mail() {
    var me = [W.me(), W.me().toLowerCase().replace(/ /g, ".") + TECH];
    function m(id, from, subj, when, body, x) { return Object.assign({ id: id, from: P[from].slice(0, 2), to: [me[1]], subj: subj, when: when, body: body, folder: "inbox" }, x || {}); }
    return { me: me, sig: W.me() + "\nWatford Technology Corporation", people: [P.ave, P.lin, P.hale],
      fs: { Desktop: {}, Documents: { "Bright Lantern": { "Final Budget.xlsx": "Total cost: $3,720\nMoney left: $280", "Project Report.pdf": "Files, computers, website, ad, budget, and presentation: all finished.", "Door Codes.docx": "PRIVATE. Do not email." } }, Pictures: {} },
      mail: [
        m("f1", "lin", "Time to finish the project", "8:10 AM", ["Good morning,", "Please email Mrs. Avery to say that the project is finished, and put me in Cc.", "Tell her that the website is ready, how much money is left, and which day the center opens. Attach the Final Budget and the Project Report.", "Never email the Door Codes. They're private.", "Mrs. Lin"]),
        m("f2", "ave", "So excited!", "7:45 AM", ["Hello,", "The desks came yesterday, and the room looks wonderful. I can't wait to meet our first students!", "Mrs. Avery"])],
      after: m("f9", "ave", "Thank you!", "Now", ["Dear team,", "Everything is ready, and I understood every word of your email.", "Thank you for your honest, careful work. Our doors open on Monday!", "Mrs. Avery"]), end: "The project is finished!",
      goals: [
        { t: "Read <b>Mrs. Lin's</b> message.", id: "f1", open: 1 },
        { t: "Email <b>Mrs. Avery</b> that the project is finished. Put <b>Mrs. Lin</b> in Cc, and attach both files.", send: { to: [P.ave[1]], cc: [P.lin[1]], files: ["Final Budget.xlsx", "Project Report.pdf"], fileTip: "Attach the Final Budget and the Project Report. They're in Documents, in the Bright Lantern folder. The Door Codes are private.", min: 25, say: [[/web\s*(site|page)/i, "Says the website is ready"], [/\$\s?280\b/, "Tells how much money is left, $280"], [/monday|august\s+9/i, "Tells which day the center opens"]], self: ["I read it one more time and fixed mistakes.", "It sounds polite and professional."] } }] };
  }

  var REP = ["Report it and don't click anything", "Reply and ask if it's real", "Forward it to everyone"], TEAM = "team" + TECH;

  W.FINAL = { id: "final-1", dept: "final", n: 1, final: true, title: "Open a Learning Center", client: "Mrs. Avery, Bright Lantern Learning Center",
    ask: "\"My new tutoring center opens soon! I need computers, a website, an ad, a budget, and more. Can your company get us ready?\"",
    level: 4, minutes: 220, time: "About 6 class days", pay: 300, xp: 200, skills: ["Files", "Hardware", "Repair", "Web pages", "Design", "Spreadsheets", "Slides", "Online safety", "Email"],
    grade: ["All nine parts are finished", "The facts match in every part", "Your work is clear, neat, and honest"], wow: "The doors are open, and the first students are inside. You used everything you learned to help someone.",
    facts: [["Name", "Bright Lantern Learning Center"], ["Opens", "Monday, August 9"], ["Hours", "Monday to Thursday, 3 to 6 p.m."], ["Phone", "555-0188"], ["Helps with", "Reading, math, and typing"], ["Money to spend", "$4,000"]],
    steps: [
      { title: "Organize the files", min: 15, intro: "Put Mrs. Avery's files in order. Open a file if you aren't sure what it is.", os: { title: "Bright Lantern files", client: "Mrs. Avery needs the receipts together, the lessons together, and the junk gone.", keep: ["desk-receipt.pdf", "chair-receipt.pdf", "scan0107.pdf", "math-lesson.docx", "reading-lesson.docx", "front-door.jpg", "opening-facts.docx"],
        spec: { Desktop: { "desk-receipt.pdf": "RECEIPT\n4 desks\nTotal: $480", "chair-receipt.pdf": "RECEIPT\n8 chairs\nTotal: $360", "scan0107.pdf": "RECEIPT\n1 printer\nTotal: $180", "math-lesson.docx": "Math Lesson 1: Fractions", "reading-lesson.docx": "Reading Lesson 1: Finding the main idea", "front-door.jpg": "The front door of the new center.", "asdf.txt": "asdf", "blank copy.txt": "" }, Documents: { "opening-facts.docx": "Bright Lantern Learning Center\nOpens Monday, August 9\nMonday to Thursday, 3 to 6 p.m.\n555-0188" }, Pictures: {} },
        goals: [
          { text: "In Documents, make a folder named Money and a folder named Lessons.", check: function (fs, H) { return H.folderWith("Documents", ["Money", "Lessons"]); } },
          { text: "Move the desk and chair receipts into Money.", check: function (fs, H) { return ["desk-receipt.pdf", "chair-receipt.pdf"].every(function (x) { return H.within(x, "Documents/Money"); }); } },
          { text: "Open scan0107.pdf. Rename it printer-receipt.pdf, and put it in Money.", check: function (fs, H) { return H.within("printer-receipt.pdf", "Documents/Money"); } },
          { text: "Move both lessons into Lessons.", check: function (fs, H) { return ["math-lesson.docx", "reading-lesson.docx"].every(function (x) { return H.within(x, "Documents/Lessons"); }); } },
          { text: "Move the front door photo into Pictures.", check: function (fs, H) { return H.within("front-door.jpg", "Pictures"); } },
          { text: "Delete the 2 junk files.", check: function (fs, H) { return ["asdf.txt", "blank copy.txt"].every(function (x) { return !H.live(x).length; }); } }],
        hints: ["Open Documents in File Explorer. Use New folder to make Money and Lessons.", "Right-click a file and choose Move to. Then pick the folder.", "Double-click scan0107.pdf to read it. To rename it, right-click it and choose Rename. Keep the .pdf at the end.", "The junk files are asdf.txt and blank copy.txt. Click one and press Delete."] } },
      { title: "Choose a computer", min: 25, intro: "Build one student computer for $600 or less. It's for reading, math games, and typing.", pc: { help: true, need: { budget: 600, cpu: 5, ram: 16, gb: 500, ssd: true } } },
      { title: "Fix a computer", min: 15, intro: "The front desk computer has a black screen, a dead keyboard, and no internet.", repair: { title: "Front desk computer", complaint: "\"We just moved this computer to the front desk. The screen is black, the keyboard is dead, and there's no internet.\"", patch: { monitor: { cablePc: false }, kb: { plugged: false }, net: { routerPower: false } }, systems: ["power", "display", "keyboard", "internet"],
        goals: [{ text: "Get a picture on the monitor.", check: function (sim, st) { return st.display; } }, { text: "Get the keyboard working.", check: function (sim, st) { return st.keyboard; } }, { text: "Get the internet working.", check: function (sim, st) { return st.internet; } }, { text: "Prove it: open the 🖥️ Computer screen tab, and load the school website.", check: function (sim) { return sim.test("site"); } }],
        hints: ["The computer has power. Look at the cables on the back of the computer.", "Plug in the HDMI video cable. Then plug in the keyboard.", "Look at the lights on the Wi-Fi router. Is it plugged in?", "On the Computer screen tab, open the web browser and click the School website bookmark."] } },
      { title: "Make the web page", min: 40, intro: "Use the project facts. The notes in the code show you where to work.", code: { tabs: ["html", "css"], files: {
        html: "<!DOCTYPE html>\n<html>\n<head>\n  <title>My Page</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <!-- 1. Put the center's full name in the heading. -->\n  <h1></h1>\n\n  <!-- 2. Add a picture with alt text. Try tree.svg or sun.svg. -->\n\n  <h2>We can help with</h2>\n  <ul>\n    <li>Reading</li>\n    <!-- 3. Add two more. -->\n  </ul>\n\n  <h2>Visit us</h2>\n  <!-- 4. Tell the opening day, the hours, and the phone number. -->\n  <p></p>\n</body>\n</html>\n",
        css: "body {\n  font-family: Arial, sans-serif;\n  font-size: 18px;\n  padding: 20px;\n}\n\nimg {\n  width: 200px;\n}\n\n/* 5. Give the body a background color. */\n\n/* 6. Give the h1 a color that's easy to read. */\n" },
        checks: [{ text: "The heading has the center's full name.", test: function (c) { return /bright\s+lantern\s+learning\s+center/i.test(c.text("h1")); } }, { text: "There is a picture with alt text.", test: function (c) { var n = c.doc.querySelector("img[src]"); return !!n && (n.getAttribute("alt") || "").trim().length > 2; } }, { text: "The list has 3 things the center helps with.", test: function (c) { return [].filter.call(c.doc.querySelectorAll("li"), function (n) { return n.textContent.trim().length > 1; }).length >= 3; } }, { text: "It says Monday, August 9.", test: function (c) { return DAY.test(c.text("body")); } }, { text: "It gives the hours, 3 to 6.", test: function (c) { return HOURS.test(c.text("body")); } }, { text: "It gives the phone number, 555-0188.", test: function (c) { return /555-0188/.test(c.text("body")); } }, { text: "The page has a background color, and the words are easy to read.", test: function (c) { var b = c.style("body", "background-color"); return !empty(b) && b !== "rgb(255, 255, 255)" && clear(c.style("body", "color"), b) && clear(c.style("h1", "color"), b); } }, { text: "There are no code mistakes.", test: function (c) { return c.problems.length === 0; } }],
        hint: "A picture looks like &lt;img src=\"sun.svg\" alt=\"The Sun\"&gt;. For the background, add background-color: lightyellow; inside body { }. For the heading, add h1 { color: darkblue; }.", success: "The web page is ready for visitors." } },
      { title: "Design the ad", min: 35, intro: "Make a square ad that helps families find the center.", art: { file: "bright-lantern-ad", title: "Bright Lantern Ad", tools: ["move", "hand", "text", "shapes", "library"], show: ["text", "place", "turn", "opacity", "textfx", "shapefx", "border", "color"], goalNote: "One example. Make yours different.", start: function () { return E().doc({ w: 1080, h: 1080, bg: "#fff6dc", layers: [] }); },
        goal: function () { var a = window.WCSAssets.art.books, w = 420; return E().doc({ w: 1080, h: 1080, bg: "#17375e", layers: [E().shape({ shape: "circle", x: 540, y: 560, w: 520, h: 520, fill: "#ffcf3f" }), E().image({ src: "art:books", name: "Books", x: 540, y: 565, w: w, h: w * a.h / a.w }), T("Bright Lantern", 130, 130, { font: "Fredoka", color: "#ffffff" }), T("Learning Center", 240, 72, { font: "Fredoka", color: "#ffcf3f" }), T("Opens Monday, August 9", 900, 64, { color: "#ffffff" }), T("Call 555-0188", 990, 56, { color: "#ffcf3f" })] }); },
        checks: [{ t: "Add at least one picture or icon.", f: function (c) { return c.images.length > 0 || c.shapes.some(function (l) { return /^icon-/.test(l.shape); }); } }, says("Include the name “Bright Lantern.”", NAME), { t: "Make one line the biggest (size 80 or more).", f: function (c) { var b = c.biggest(); return !b ? "Add some words." : b.size >= 80 || "Your biggest words are size " + Math.round(b.size) + "."; } }, says("Include Monday, August 9.", DAY), says("Include 555-0188.", /555-0188/), { t: "Every word is easy to read.", f: function (c) { return c.readable(3); } }, { t: "Keep words away from the edges and off each other.", f: function (c) { var r = c.margins(20); return r !== true ? r : c.noOverlap(); } }, { t: "Export your finished picture (pink button).", exp: "any" }],
        hint: "Use the Text tool for each line. Put light words on dark colors, or dark words on light colors.", success: "Families will notice this ad." } },
      { title: "Prepare the budget", min: 20, intro: "Mrs. Avery has $4,000. Can she buy everything on the list?", sheet: { cols: 4, rows: 11, cells: { A1: "Item", B1: "Price", C1: "How many", D1: "Cost", A2: "Computers", B2: 600, C2: 4, A3: "Desks", B3: 120, C3: 4, A4: "Chairs", B4: 45, C4: 8, A5: "Printer", B5: 180, C5: 1, A6: "Books", B6: 15, C6: 20, A8: "Total cost", A9: "Money to spend", D9: 4000, A10: "Money left" }, bold: ["A1", "B1", "C1", "D1", "A8", "A10"], tasks: [
        { t: "In <b>D2</b>, find the cost: <code>=B2*C2</code>. Do the same for <b>D3</b> through <b>D6</b>.", ok: function (s) { return [2, 3, 4, 5, 6].every(function (r) { return f(s, "D" + r) && is(s, "D" + r, s.value("B" + r) * s.value("C" + r)); }); } },
        { t: "In <b>D8</b>, find the total cost.", ok: function (s) { return f(s, "D8") && is(s, "D8", 3720); } },
        { t: "In <b>D10</b>, find the money left. Subtract the total from the money to spend.", ok: function (s) { return f(s, "D10") && is(s, "D10", 280); } },
        { t: "Click <b>D10</b> and press <b>$</b>.", ok: function (s) { return /\$/.test(s.shown("D10")); } }] } },
      { title: "Make the presentation", min: 40, intro: "Mrs. Avery's helpers want to see your work. Make 5 slides for them.", deck: { checks: [
        { t: "Put the center's name on slide 1.", f: function (d) { return NAME.test(d[0].t + " " + d[0].b); } },
        { t: "Make 5 slides or more. Give each one a title.", f: function (d) { return d.length >= 5 && d.every(function (s) { return s.t.trim().length > 1; }); } },
        { t: "Put 2 to 4 short lines on slides 2, 3, and 4.", f: function (d) { return d.length >= 4 && d.slice(1, 4).every(function (s) { var L = lines(s); return L.length >= 2 && L.length <= 4 && L.every(function (x) { return x.split(/\s+/).length <= 12; }); }); }, tip: "Short means 12 words or fewer on each line." },
        { t: "Tell the opening day and the hours.", f: function (d) { var w = all(d); return DAY.test(w) && HOURS.test(w); } },
        { t: "Tell how much money is left, $280.", f: function (d) { return /\$\s?280\b/.test(all(d)); } },
        { t: "Add a picture to 3 slides or more.", f: function (d) { return d.filter(function (s) { return s.p; }).length >= 3; } },
        { t: "Press Present, and go to the last slide.", shown: 1 }],
        ideas: ["Name of the center", "What the center does", "When it's open", "Computers and budget", "Thank you"] } },
      { title: "Spot the scam", min: 10, intro: "Three emails came to the center. Click each part, flag the warning signs, and decide.", cy: { desk: [
        { k: "mail", bad: true, name: "Website bill", to: TEAM, from: ["Web Names Office", "billing@web-names-renewal-now.example", "This isn't a company we work with."], subj: "FINAL NOTICE: Your website will be erased tonight", subjS: "It tries to scare and rush you.", body: ["Bright Lantern Learning Center,", { t: "Pay $95 with gift cards in the next 2 hours.", s: "Real companies don't ask for gift cards." }, { link: "Pay now", btn: true, to: "https://web-names-renewal-now.example/pay", s: "The link goes to a site we don't know." }], why: "The site is brand new, so no bill is due. Asking for gift cards is a sure sign of a scam.", act: REP },
        { k: "mail", name: "Paint color", to: TEAM, from: ["Mrs. Avery", "avery" + LANTERN], subj: "Paint color for the reading room", body: ["Hello, team,", "We chose light blue for the reading room. The painters will finish on Friday.", "Mrs. Avery"], why: "It comes from Mrs. Avery's real address and doesn't ask for anything private.", act: ["Thank Mrs. Avery for the news", "Report Mrs. Avery", "Send her your password"] },
        { k: "mail", bad: true, name: "Avery's new account", to: TEAM, from: ["Mrs. Avery", "avery@bright-lantem.example", "Look closely. The r and n became an m."], subj: "Send the center's money here today", subjS: "It rushes you about money.", body: ["Hi,", { t: "Send the $4,000 to my new bank account today. Don't call me, I'm in a meeting.", s: "It tells you not to check with her." }, "Mrs. Avery"], why: "The address is one letter off, and it doesn't want you to call. Call the real Mrs. Avery to check.", act: REP }] } },
      { title: "Email the client", min: 20, intro: "Read Mrs. Lin's message first. Then write to Mrs. Avery.", mail: mail }]
  };
  var J = W.FINAL, KEY = "career-" + J.id + "-";
  W.finalKeys = { web: 3, sheet: 5, deck: 6, mail: 8 };

  /* The project opens after a job in 4 departments. Teachers can open everything, and a direct link always works. */
  W.finalNeed = function () { var n = W.CAREERS.filter(function (c) { return W.doneIn(c.id) > 0; }).length, r = W.S.jobs[J.id]; return W.S.all || n >= 4 || (r && (r.at > 0 || r.best != null)) ? 0 : 4 - n; };
  W.finalCard = function () {
    var r = W.S.jobs[J.id] || { at: 0 }, need = W.finalNeed(), done = W.isDone(J.id), n = J.steps.length;
    return '<section class="panel ct-final"><div class="panel-body"><div><p class="ct-count">Final company project</p><h2>' + esc(J.title) + "</h2><p>" + esc(J.client) + "</p>" +
      (done ? '<p class="ct-state">' + W.starHtml(W.stars(r.best)) + " Finished</p>" : r.at ? '<div class="ct-bar" role="img" aria-label="' + r.at + " of " + n + ' parts finished"><i style="width:' + Math.round(r.at / n * 100) + '%"></i></div><p><b>' + r.at + " of " + n + " parts finished</b></p>" : "<p>Nine parts. One big finish.</p>") +
      (need ? '<p class="ct-lock">🔒 Finish a job in ' + need + (need > 1 ? " more departments" : " more department") + " to open it.</p>" : "") + '</div><p class="ct-final-go">' + (need ? "" : '<a class="btn" href="job.html?j=' + J.id + '">' + (done ? "Look again" : r.at ? "Keep working" : "Start the project") + "</a>") + '<a class="btn ghost" href="final-project.html">Plan and rubric</a></p></div></section>';
  };
  W.factsHtml = function (j) { return '<details class="ct-facts"><summary>📌 Project facts</summary><dl>' + j.facts.map(function (x) { return "<div><dt>" + esc(x[0]) + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }).join("") + "</dl></details>"; };
  W.partsHtml = function (r) { return '<ol class="ct-parts">' + J.steps.map(function (s, k) { var ok = k < r.at; return '<li class="' + (ok ? "ok" : "") + '"><span>' + esc(s.title) + (ok ? '<span class="sr-only"> (finished)</span>' : "") + "</span><small>" + s.min + " min</small></li>"; }).join("") + "</ol>"; };

  /* ---------- the slide maker ---------- */
  function lines(s) { return s.b.split("\n").map(function (x) { return x.trim(); }).filter(Boolean); }
  function all(d) { return d.map(function (s) { return s.t + " " + s.b.replace(/\n/g, " "); }).join(" "); }
  var LOOKS = [["Navy", "#17375e", "#ffffff", "#ffcf3f"], ["Cream", "#fff6dc", "#2c2418", "#a8321f"], ["Green", "#1c5a3c", "#ffffff", "#ffe28a"], ["Sky", "#dff0fb", "#17304a", "#1a4f9c"]];
  var PICS = [["", "No picture"], ["📚", "Books"], ["💻", "Laptop"], ["✏️", "Pencil"], ["🕒", "Clock"], ["📅", "Calendar"], ["💡", "Light bulb"], ["🏫", "School"], ["🪙", "Coin"], ["🎉", "Party popper"], ["🙂", "Smile"]];
  function tidy(d) {
    if (!d || !Array.isArray(d.s) || !d.s.length) return null;
    return { look: LOOKS[d.look] ? d.look : 0, shown: !!d.shown, s: d.s.slice(0, 12).map(function (x) { x = x || {}; return { t: String(x.t || "").slice(0, 70), b: String(x.b || "").slice(0, 500), p: PICS.some(function (p) { return p[0] === x.p; }) ? x.p : "" }; }) };
  }
  function slide(d, i) {
    var s = d.s[i], L = LOOKS[d.look], B = lines(s);
    return '<div class="dk-slide' + (i ? "" : " first") + '" style="background:' + L[1] + ";color:" + L[2] + '"><div class="dk-t" style="color:' + L[3] + '">' + (esc(s.t) || "&nbsp;") + "</div><div class=\"dk-in\">" + (i ? "<ul>" + B.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "<div>" + B.map(esc).join("<br>") + "</div>") + (s.p ? '<span class="dk-p" role="img" aria-label="' + PICS.filter(function (p) { return p[0] === s.p; })[0][1] + '">' + s.p + "</span>" : "") + "</div></div>";
  }
  W.deck = function (el, api, o, key, ctx) {
    var K = "ct-deck-" + key, d = ctx.restart ? null : tidy(get(K)), at = 0, done = false;
    if (ctx.restart) set(K, null);
    if (!d) d = { look: 0, shown: false, s: o.ideas.map(function () { return { t: "", b: "", p: "" }; }) };
    el.innerHTML = '<div class="sp dk"><ol class="sp-tasks" aria-label="Tasks"></ol><div><div class="dk-list" role="group" aria-label="Slides"></div><div class="dk-view"></div><div class="dk-form"></div></div></div>';
    function q(s) { return el.querySelector(s); }
    function save() { set(K, d); }
    function tasks() {
      var ok = o.checks.map(function (c) { return c.shown ? d.shown : !!c.f(d.s); });
      q(".sp-tasks").innerHTML = o.checks.map(function (c, i) { return '<li class="' + (ok[i] ? "ok" : "") + '">' + esc(c.t) + (ok[i] ? '<span class="sr-only"> (done)</span>' : c.tip ? "<br><small>" + esc(c.tip) + "</small>" : "") + "</li>"; }).join("");
      if (ok.every(Boolean) && !done) { done = true; api.feedback(true, "Your presentation is ready to share."); api.done(100); }
    }
    function pics() {
      q(".dk-list").innerHTML = d.s.map(function (s, i) { return '<button type="button" data-at="' + i + '" aria-pressed="' + (i === at) + '" aria-label="Slide ' + (i + 1) + ": " + (esc(s.t) || "no title yet") + '"><span aria-hidden="true">' + slide(d, i) + "</span><small>" + (i + 1) + "</small></button>"; }).join("");
      q(".dk-view").innerHTML = slide(d, at);
    }
    function form() {
      var s = d.s[at], n = d.s.length;
      q(".dk-form").innerHTML = "<h3>Slide " + (at + 1) + (o.ideas[at] ? " <small>Idea: " + esc(o.ideas[at]) + "</small>" : "") + '</h3><label>Title<input type="text" data-f="t" maxlength="70" value="' + esc(s.t) + '"></label><label>Lines <small>(press Enter to start a new line)</small><textarea data-f="b" rows="4" maxlength="500">' + esc(s.b) + '</textarea></label><div class="dk-row"><label>Picture<select data-f="p">' + PICS.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === s.p ? " selected" : "") + ">" + (p[0] ? p[0] + " " : "") + p[1] + "</option>"; }).join("") + '</select></label><label>Colors for every slide<select data-f="look">' + LOOKS.map(function (L, i) { return '<option value="' + i + '"' + (i === d.look ? " selected" : "") + ">" + L[0] + "</option>"; }).join("") + '</select></label></div><div class="ls-row dk-btns"><button type="button" class="btn" data-do="show">▶ Present</button><button type="button" class="btn ghost" data-do="add"' + (n >= 12 ? " disabled" : "") + '>+ Add a slide</button><button type="button" class="btn ghost" data-do="up"' + (at ? "" : " disabled") + '>Move earlier</button><button type="button" class="btn ghost" data-do="down"' + (at < n - 1 ? "" : " disabled") + '>Move later</button><button type="button" class="btn ghost" data-do="cut"' + (n > 1 ? "" : " disabled") + ">Delete this slide</button></div>";
    }
    function draw() { pics(); form(); tasks(); }
    function present() {
      var i = 0, box = document.createElement("div"), back = document.activeElement;
      box.className = "dk-full"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Your presentation");
      function paint() {
        box.innerHTML = slide(d, i) + '<div class="dk-bar"><button type="button" class="btn ghost" data-go="-1"' + (i ? "" : " disabled") + '>← Back</button><span aria-live="polite">Slide ' + (i + 1) + " of " + d.s.length + '</span><button type="button" class="btn" data-go="1"' + (i < d.s.length - 1 ? "" : " disabled") + '>Next →</button><button type="button" class="btn ghost" data-go="x">Close</button></div>';
        if (i === d.s.length - 1) { d.shown = true; save(); }
        (box.querySelector('[data-go="1"]:not(:disabled)') || box.querySelector('[data-go="x"]')).focus();
      }
      function shut() { document.removeEventListener("keydown", keys, true); box.remove(); tasks(); if (back && back.isConnected) back.focus(); }
      function step(n) { if (i + n >= 0 && i + n < d.s.length) { i += n; paint(); } }
      function keys(e) {
        if (e.key === "Escape") shut(); else if (e.key === "ArrowRight" || e.key === "PageDown") step(1); else if (e.key === "ArrowLeft" || e.key === "PageUp") step(-1);
        else if (e.key === "Tab") { var b = [].slice.call(box.querySelectorAll("button:not(:disabled)")), k = b.indexOf(document.activeElement); b[(k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } else return;
        e.preventDefault(); e.stopPropagation();
      }
      box.onclick = function (e) { var b = e.target.closest("[data-go]"); if (!b || b.disabled) return; if (b.dataset.go === "x") shut(); else step(+b.dataset.go); };
      document.addEventListener("keydown", keys, true); document.body.appendChild(box); paint();
    }
    q(".dk-list").onclick = function (e) { var b = e.target.closest("[data-at]"); if (!b) return; at = +b.dataset.at; draw(); q('[data-at="' + at + '"]').focus({ preventScroll: true }); };
    q(".dk-form").oninput = function (e) { var k = e.target.dataset.f; if (!k) return; if (k === "look") d.look = +e.target.value; else d.s[at][k] = e.target.value; save(); pics(); tasks(); };
    q(".dk-form").onclick = function (e) {
      var b = e.target.closest("[data-do]"), a, x; if (!b || b.disabled) return; a = b.dataset.do;
      if (a === "show") return present();
      if (a === "add") { d.s.splice(at + 1, 0, { t: "", b: "", p: "" }); at++; }
      if (a === "cut") { if ((d.s[at].t || d.s[at].b) && !confirm("Delete this slide?")) return; d.s.splice(at, 1); at = Math.min(at, d.s.length - 1); }
      if (a === "up" || a === "down") { x = d.s.splice(at, 1)[0]; at += a === "up" ? -1 : 1; d.s.splice(at, 0, x); }
      save(); draw(); (q('[data-do="' + a + '"]:not(:disabled)') || q('[data-f="t"]')).focus({ preventScroll: true });
    };
    draw();
  };

  /* ---------- rubric, teacher page, and printed report ---------- */
  var ROWS = [["Web page", "Every fact is right. The page looks neat and is easy to read.", "The facts are right. One small thing needs fixing.", "A fact is wrong, or parts are hard to read.", "Mostly starter code."],
    ["Ad", "Clear message and a fresh idea. It's easy to read from across the room.", "Clear message. One small spacing or color problem.", "Crowded, or the message is hard to find.", "Not finished."],
    ["Presentation", "Short, clear lines. The pictures fit. The student explains it well.", "Mostly clear. The student explains most of it.", "Long lines, or the student mostly reads the slides aloud.", "Missing slides."],
    ["Client email", "Polite and complete. There are no mistakes.", "Polite and complete. One or two small mistakes.", "Missing a detail, or several mistakes.", "Hard to understand."],
    ["Work habits", "Used time well, fixed mistakes, and did honest work.", "Usually used time well.", "Needed many reminders.", "Did not finish."]];
  W.rubric = function (r) {
    return "<h2>Grading rubric</h2><h3>Part A: Finished parts (10 points)</h3><p>Give 1 point for each finished part and 1 point for turning in the report.</p><ul class=\"ct-tick\">" + J.steps.map(function (s, k) { return "<li>" + (r && k < r.at ? "☑" : "☐") + " " + esc(s.title) + "</li>"; }).join("") + "<li>☐ Report turned in</li></ul>" +
      '<h3>Part B: Quality (20 points)</h3><p>A person decides these. The computer can’t judge good work or good manners.</p><div class="ct-rubwrap" tabindex="0" role="region" aria-label="Rubric table"><table class="ct-rub"><thead><tr><th scope="col">Look for</th><th scope="col">4 Excellent</th><th scope="col">3 Good</th><th scope="col">2 Getting there</th><th scope="col">1 Just started</th></tr></thead><tbody>' + ROWS.map(function (x) { return '<tr><th scope="row">' + x[0] + "</th>" + x.slice(1).map(function (y) { return "<td>" + y + "</td>"; }).join("") + "</tr>"; }).join("") + '</tbody></table></div><p class="ct-total"><b>Part A:</b> ____ / 10 &nbsp; <b>Part B:</b> ____ / 20 &nbsp; <b>Total:</b> ____ / 30</p><p>Comment: ______________________________________________</p>';
  };
  function print(html) { var p = document.getElementById("ct-print"); if (!p) { p = document.createElement("div"); p.id = "ct-print"; document.body.appendChild(p); } p.innerHTML = html; window.print(); }
  W.reportHtml = function () {
    var r = W.rec(J.id), d = tidy(get("ct-deck-" + KEY + 6)), web = get("code-studio-" + KEY + 3), m = get("wm-" + KEY + 8), sent, words = "", h;
    if (web && web.html) { var doc = new DOMParser().parseFromString(web.html, "text/html"); words = [].map.call(doc.querySelectorAll("h1,h2,h3,p,li"), function (n) { return n.textContent.trim(); }).filter(Boolean); }
    sent = m && Array.isArray(m.mail) ? m.mail.filter(function (x) { return x.folder === "sent" && x.to && x.to.indexOf(P.ave[1]) >= 0; }).pop() : null;
    h = '<div class="ct-report"><small>WATFORD TECHNOLOGY CORPORATION</small><h1>Final Project Report</h1><p>' + esc(J.title) + " • " + esc(J.client) + '</p><p>Name: ______________________________ &nbsp; Date: ______________</p><h2>Finished parts</h2><ol>' + J.steps.map(function (s, k) { return "<li>" + esc(s.title) + ": <b>" + (r.sc[k] == null ? "not finished" : r.sc[k] + "%") + "</b></li>"; }).join("") + "</ol>";
    h += "<h2>Web page words</h2>" + (words && words.length ? "<p>" + words.map(esc).join("<br>") + "</p>" : "<p>No web page saved yet.</p>");
    h += "<h2>Slides</h2>" + (d && all(d.s).trim() ? "<ol>" + d.s.map(function (s) { return "<li><b>" + esc(s.t) + "</b>" + (lines(s).length ? "<br>" + lines(s).map(esc).join("<br>") : "") + "</li>"; }).join("") + "</ol>" : "<p>No slides saved yet.</p>");
    h += "<h2>Email to the client</h2>" + (sent ? "<p><b>Subject:</b> " + esc(sent.subj) + "</p><p>" + esc(window.WM && sent.html != null ? WM.text(sent.html) : (sent.body || []).join("\n")).replace(/\n/g, "<br>") + "</p>" : "<p>No email sent yet.</p>");
    return h + "<p><b>Show your teacher the web page and the ad on your screen.</b></p></div>" + '<div class="ct-report next">' + W.rubric(r) + "</div>";
  };
  W.printReport = function () { print(W.reportHtml()); };
  W.printFinalCert = function () { print('<div class="ct-cert"><small>WATFORD TECHNOLOGY CORPORATION</small><h1>Certificate of Achievement</h1><p>This certificate is given to</p><p class="line"></p><p>for finishing the final company project</p><h2>' + esc(J.title) + "</h2><p>Files • Hardware • Repair • Web pages • Design<br>Spreadsheets • Slides • Online safety • Email</p><div class=\"sign\"><span>Date</span><span>Teacher</span></div><small>Lighthouse Baptist Academy • Mr. Watford</small></div>"); };

  var DAYS = [["Day 1", "Parts 1 and 2: organize the files and choose a computer"], ["Day 2", "Part 3: fix a computer. Start Part 4, the web page."], ["Day 3", "Finish the web page. Start Part 5, the ad."], ["Day 4", "Finish the ad. Do Part 6, the budget."], ["Day 5", "Part 7: make the presentation"], ["Day 6", "Parts 8 and 9: spot the scam and email the client. Print the report."]];
  W.project = function (el) {
    var r = W.S.jobs[J.id] || { at: 0, sc: [] };
    document.title = "Final Project Plan and Rubric | Watford Technology Corporation | Mr. Watford";
    el.innerHTML = '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">🏢</span> Watford Technology Corporation</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">← Company building</a></p><h1>Final Project: ' + esc(J.title) + '</h1><p class="lead">A new tutoring center is opening. Get it ready with everything you’ve learned.</p><div class="ls-row"><a class="btn" href="job.html?j=' + J.id + '">Open the project</a><button type="button" class="btn ghost" data-print="1">🖨️ Print this page</button></div></div></div>' +
      '<div class="ct-two" style="margin-top:20px"><section class="panel"><h2 class="panel-head">The nine parts</h2><div class="panel-body">' + W.partsHtml(r) + '</div></section><section class="panel"><h2 class="panel-head">Plan your days</h2><div class="panel-body"><ol class="ct-days">' + DAYS.map(function (x) { return "<li><b>" + x[0] + "</b>" + x[1] + "</li>"; }).join("") + "</ol></div></section></div>" +
      '<div class="panel" style="margin-top:20px"><h2 class="panel-head">Good to know</h2><div class="panel-body"><p><b>Your work saves by itself.</b> Use the same computer and browser each day.</p><p><b>Do the parts in order.</b> You can go back to a finished part at any time.</p><p><b>At the end, print your report.</b> Then show your web page and ad to your teacher.</p><p><b>For teachers:</b> the button above always opens the project, even if a student hasn’t finished other jobs.</p></div></div>' +
      '<div class="panel" style="margin-top:20px"><div class="panel-body ct-sheet">' + W.rubric(null) + "</div></div>";
    el.onclick = function (e) { if (e.target.closest("[data-print]")) print('<div class="ct-report"><small>WATFORD TECHNOLOGY CORPORATION</small><h1>Final Project: ' + esc(J.title) + '</h1><p>Name: ______________________________</p><h2>The nine parts</h2><ol>' + J.steps.map(function (s) { return "<li>" + esc(s.title) + " (" + s.min + " min)</li>"; }).join("") + "</ol><h2>Plan your days</h2><ul>" + DAYS.map(function (x) { return "<li><b>" + x[0] + ":</b> " + x[1] + "</li>"; }).join("") + '</ul></div><div class="ct-report next">' + W.rubric(null) + "</div>"); };
  };
})();
