/* Mr. Watford's Technology Academy — shared progress, experience points (XP), and achievements.

   Everything is saved in THIS browser only (localStorage key "academy-progress").
   Nothing is sent anywhere. No names, emails, or passwords are ever stored.

   Pages use it like this:
     Academy.complete("start-01", { score: 90, xp: 50 })  -> marks a lesson done (XP is given only once)
     Academy.recordTyping({ wpm, accuracy, seconds, errors, exercise })
     Academy.visit("docs-01")                            -> "Recently opened" list
     Academy.get()                                        -> a copy of the saved data
   A page whose <body> has data-academy-lesson="<id>" is recorded as visited automatically.

   Saved data shape (version 1) — see "Technology Academy Plan.md" section 5:
     { version, created, lessons: { id: { done, best, tries, first, last } },
       xp: { "<reason>": points }, achievements: { id: "YYYY-MM-DD" },
       typing: { history: [ { wpm, accuracy, seconds, errors, exercise, date } ], keyMisses: {} },
       recent: [ { id, at } ], career: {}, extra: {} }
   "career" and "extra" are reserved for Master Prompt 2 (career ranks, pretend earnings, certificates). */
(function () {
  "use strict";
  var KEY = "academy-progress";
  var VERSION = 1;
  var MAX_HISTORY = 60, MAX_RECENT = 8;
  var Cat = window.AcademyCatalog;

  /* ---------- small helpers ---------- */
  function today() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function isObj(v) { return v && typeof v === "object" && !Array.isArray(v); }
  function num(v, lo, hi, dflt) {
    v = Number(v);
    if (!isFinite(v)) return dflt;
    return Math.min(hi, Math.max(lo, v));
  }
  function str(v, max) { return typeof v === "string" ? v.slice(0, max || 40) : ""; }
  var ID_RE = /^[a-z0-9][a-z0-9:_.-]{0,60}$/;

  function fresh() {
    return { version: VERSION, created: today(), lessons: {}, xp: {}, achievements: {},
             typing: { history: [], keyMisses: {}, confusions: {} }, recent: [], career: {}, extra: {} };
  }

  /* ---------- checking + upgrading saved data ----------
     Used for what's in localStorage AND for imported files, so a broken or edited
     file can never crash a page. Anything that doesn't look right is dropped. */
  function clean(raw) {
    var d = fresh();
    if (!isObj(raw)) return d;
    // Future versions: convert older shapes here, e.g. if (raw.version === 1) { ... raw.version = 2; }
    d.created = str(raw.created, 10) || d.created;
    if (isObj(raw.lessons)) Object.keys(raw.lessons).forEach(function (id) {
      var l = raw.lessons[id];
      if (!ID_RE.test(id) || !isObj(l)) return;
      d.lessons[id] = { done: l.done === true, best: num(l.best, 0, 100, 0), tries: Math.round(num(l.tries, 0, 9999, 0)),
                        first: str(l.first, 10), last: str(l.last, 10) };
    });
    if (isObj(raw.xp)) Object.keys(raw.xp).forEach(function (k) {
      if (ID_RE.test(k)) d.xp[k] = Math.round(num(raw.xp[k], 0, 500, 0));
    });
    if (isObj(raw.achievements)) Object.keys(raw.achievements).forEach(function (k) {
      if (ID_RE.test(k)) d.achievements[k] = str(raw.achievements[k], 10) || today();
    });
    if (isObj(raw.typing)) {
      if (Array.isArray(raw.typing.history)) raw.typing.history.slice(-MAX_HISTORY).forEach(function (t) {
        if (!isObj(t)) return;
        d.typing.history.push({ wpm: Math.round(num(t.wpm, 0, 250, 0)), accuracy: Math.round(num(t.accuracy, 0, 100, 0)),
          seconds: Math.round(num(t.seconds, 0, 3600, 0)), errors: Math.round(num(t.errors, 0, 9999, 0)),
          exercise: str(t.exercise, 40) || "typing", date: str(t.date, 10), legacy: t.legacy === true || undefined,
          gross: t.gross != null ? Math.round(num(t.gross, 0, 300, 0)) : undefined, net: t.net != null ? Math.round(num(t.net, 0, 300, 0)) : undefined,
          correct: t.correct != null ? Math.round(num(t.correct, 0, 99999, 0)) : undefined, incorrect: t.incorrect != null ? Math.round(num(t.incorrect, 0, 99999, 0)) : undefined });
      });
      if (isObj(raw.typing.keyMisses)) Object.keys(raw.typing.keyMisses).slice(0, 120).forEach(function (k) {
        if (k.length <= 6) d.typing.keyMisses[k] = Math.round(num(raw.typing.keyMisses[k], 0, 99999, 0));
      });
      if (isObj(raw.typing.confusions)) Object.keys(raw.typing.confusions).slice(0, 200).forEach(function (k) {
        if (k.length <= 14) d.typing.confusions[k] = Math.round(num(raw.typing.confusions[k], 0, 99999, 0));
      });
    }
    if (Array.isArray(raw.recent)) raw.recent.slice(0, MAX_RECENT).forEach(function (r) {
      if (isObj(r) && ID_RE.test(r.id || "")) d.recent.push({ id: r.id, at: str(r.at, 10) });
    });
    if (isObj(raw.career)) d.career = raw.career;
    if (isObj(raw.extra)) d.extra = raw.extra;
    return d;
  }

  var data = load();
  function load() {
    try { return clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { return fresh(); }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked: progress just isn't kept */ }
    listeners.forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  var listeners = [];

  /* ---------- totals ---------- */
  function totalXp() { return Object.keys(data.xp).reduce(function (s, k) { return s + data.xp[k]; }, 0); }
  function doneIds() { return Object.keys(data.lessons).filter(function (id) { return data.lessons[id].done; }); }
  function countDone(prefix) { return doneIds().filter(function (id) { return id.indexOf(prefix) === 0; }).length; }
  function bestTyping(minSeconds, minAcc) {
    return data.typing.history.reduce(function (b, t) {
      return t.seconds >= (minSeconds || 0) && t.accuracy >= (minAcc || 0) && t.wpm > b ? t.wpm : b;
    }, 0);
  }
  function typingTests(minAcc) { return data.typing.history.filter(function (t) { return t.accuracy >= (minAcc || 0); }).length; }

  /* ---------- achievements ----------
     Each one has a clear, measurable rule. progress() returns [have, need] for the progress bar.
     Rules only read saved completion data, so nothing is awarded that can't be checked. */
  /* helpers for the simple badges: a list of lesson ids, or "any N lessons that start with ..." */
  function run(prefix, from, to, digits) { var l = []; for (var i = from; i <= to; i++) l.push(prefix + (digits === 1 ? i : String(i).padStart(2, "0"))); return l; }
  function need(id, name, cat, rule, what, n) {
    return { id: id, name: name, cat: cat, rule: rule, progress: function () { return typeof what === "string" ? [Math.min(n, countDone(what)), n] : [what.filter(isDone).length, what.length]; } };
  }
  var CAREERS = ["it", "sec", "data", "adm", "web", "art", "pc", "game"];
  var ACHIEVEMENTS = [
    { id: "first-lesson", name: "First Lesson Completed", cat: "Academy", icon: "rocket",
      rule: "Finish any Academy lesson.", progress: function () { return [Math.min(1, doneIds().length), 1]; } },
    { id: "keyboard-apprentice", name: "Keyboard Apprentice", cat: "Keyboarding", icon: "keyboard",
      rule: "Finish a speed test with at least 80% accuracy.", progress: function () { return [Math.min(1, typingTests(80)), 1]; } },
    { id: "wpm-25", name: "25 WPM Club", cat: "Keyboarding", icon: "keyboard",
      rule: "Type 25 WPM or faster on a 1-minute (or longer) speed test with at least 90% accuracy.",
      progress: function () { return [Math.min(25, bestTyping(55, 90)), 25]; } },
    { id: "wpm-35", name: "35 WPM Club", cat: "Keyboarding", icon: "keyboard",
      rule: "Type 35 WPM or faster on a 1-minute (or longer) speed test with at least 90% accuracy.",
      progress: function () { return [Math.min(35, bestTyping(55, 90)), 35]; } },
    { id: "accuracy-specialist", name: "Accuracy Specialist", cat: "Keyboarding", icon: "keyboard",
      rule: "Finish a 1-minute (or longer) speed test with 98% accuracy or better.",
      progress: function () {
        var ok = data.typing.history.some(function (t) { return t.seconds >= 55 && t.accuracy >= 98; });
        return [ok ? 1 : 0, 1];
      } },
    { id: "documents-specialist", name: "Documents Specialist", cat: "Google Workspace", icon: "doc",
      rule: "Check off every step in 6 Google Docs lessons.", progress: function () { return [Math.min(6, countDone("docs-")), 6]; } },
    { id: "coding-beginner", name: "Coding Beginner", cat: "Coding", icon: "code",
      rule: "Finish Coding Academy lessons 1–3.", progress: function () { return [["coding-01", "coding-02", "coding-03"].filter(isDone).length, 3]; } },
    { id: "junior-web-developer", name: "Junior Web Developer", cat: "Coding", icon: "code",
      rule: "Finish the three HTML lessons (Coding lessons 7–9).",
      progress: function () { return [["coding-07", "coding-08", "coding-09"].filter(isDone).length, 3]; } },
    { id: "bug-hunter", name: "Bug Hunter", cat: "Coding", icon: "code",
      rule: "Repair the broken web page in Coding lesson 12.", progress: function () { return [isDone("coding-12") ? 1 : 0, 1]; } },
    { id: "it-apprentice", name: "IT Apprentice", cat: "Troubleshooting", icon: "wrench",
      rule: "Close 3 Watford Tech Repair tickets.", progress: function () { return [Math.min(3, countDone("repair-")), 3]; } },
    { id: "computer-troubleshooter", name: "Computer Troubleshooter", cat: "Troubleshooting", icon: "wrench",
      rule: "Close 10 Watford Tech Repair tickets.", progress: function () { return [Math.min(10, countDone("repair-")), 10]; } },
    { id: "file-management-specialist", name: "File Management Specialist", cat: "File Management", icon: "desktop",
      rule: "Finish 6 Watford OS Learning Lab missions.", progress: function () { return [Math.min(6, countDone("desktop-")), 6]; } },
    { id: "spreadsheet-apprentice", name: "Spreadsheet Apprentice", cat: "Google Workspace", icon: "sheet",
      rule: "Finish 3 Google Sheets lessons.", progress: function () { return [Math.min(3, countDone("sheets-")), 3]; } },
    { id: "presentation-designer", name: "Presentation Designer", cat: "Google Workspace", icon: "slides",
      rule: "Finish 3 Google Slides lessons.", progress: function () { return [Math.min(3, countDone("slides-")), 3]; } },
    { id: "hardware-apprentice", name: "Hardware Apprentice", cat: "Hardware", icon: "chip",
      rule: "Finish 3 PC Building Lab missions.", progress: function () { return [Math.min(3, countDone("hardware-")), 3]; } },
    { id: "compatibility-expert", name: "Compatibility Expert", cat: "Hardware", icon: "chip",
      rule: "Finish PC Building Lab missions 2–5.", progress: function () { return [["hardware-02", "hardware-03", "hardware-04", "hardware-05"].filter(isDone).length, 4]; } },
    { id: "first-pc-build", name: "First PC Build", cat: "Hardware", icon: "chip",
      rule: "Build a whole computer in PC Building Lab mission 6.", progress: function () { return [isDone("hardware-06") ? 1 : 0, 1]; } },
    { id: "budget-builder", name: "Budget Builder", cat: "Hardware", icon: "chip",
      rule: "Finish 3 customer jobs in the PC Building Lab.", progress: function () { return [Math.min(3, Object.keys(data.xp).filter(function (k) { return k.indexOf("bonus:hardware-x-") === 0; }).length), 3]; } },
    { id: "computer-engineering-specialist", name: "Computer Engineering Specialist", cat: "Hardware", icon: "chip",
      rule: "Finish all 12 PC Building Lab missions.", progress: function () { return [Math.min(12, countDone("hardware-")), 12]; } },
    { id: "phishing-detective", name: "Phishing Detective", cat: "Cybersecurity", icon: "shield",
      rule: "Finish Cybersecurity investigations 2, 3, and 6.", progress: function () { return [["cyber-02", "cyber-03", "cyber-06"].filter(isDone).length, 3]; } },
    { id: "password-safety-specialist", name: "Password Safety Specialist", cat: "Cybersecurity", icon: "shield",
      rule: "Finish Cybersecurity investigations 4, 5, and 13.", progress: function () { return [["cyber-04", "cyber-05", "cyber-13"].filter(isDone).length, 3]; } },
    { id: "digital-defender", name: "Digital Defender", cat: "Cybersecurity", icon: "shield",
      rule: "Close 3 extra case files in the Cybersecurity Academy.", progress: function () { return [Math.min(3, Object.keys(data.xp).filter(function (k) { return k.indexOf("bonus:cyber-x-") === 0; }).length), 3]; } },
    { id: "cybersecurity-specialist", name: "Cybersecurity Specialist", cat: "Cybersecurity", icon: "shield",
      rule: "Finish all 14 Cybersecurity investigations.", progress: function () { return [Math.min(14, countDone("cyber-")), 14]; } },
    { id: "first-professional-email", name: "First Professional Email", cat: "Professional Communication", icon: "mail",
      rule: "Finish Email lesson 2, Write Your First Professional Email.", progress: function () { return [isDone("mail-02") ? 1 : 0, 1]; } },
    { id: "attachment-specialist", name: "Attachment Specialist", cat: "Professional Communication", icon: "mail",
      rule: "Finish Email lessons 4, 8, and 9.", progress: function () { return [["mail-04", "mail-08", "mail-09"].filter(isDone).length, 3]; } },
    { id: "inbox-organizer", name: "Inbox Organizer", cat: "Professional Communication", icon: "mail",
      rule: "Finish Email lessons 1 and 7.", progress: function () { return [["mail-01", "mail-07"].filter(isDone).length, 2]; } },
    { id: "professional-communicator", name: "Professional Communicator", cat: "Professional Communication", icon: "mail",
      rule: "Finish all 10 Email lessons.", progress: function () { return [Math.min(10, countDone("mail-")), 10]; } },
    { id: "source-detective", name: "Source Detective", cat: "Digital Research", icon: "search",
      rule: "Finish Research lessons 3 and 5.", progress: function () { return [["research-03", "research-05"].filter(isDone).length, 2]; } },
    { id: "credit-giver", name: "Honest Researcher", cat: "Digital Research", icon: "search",
      rule: "Finish Research lessons 6, 7, and 8.", progress: function () { return [["research-06", "research-07", "research-08"].filter(isDone).length, 3]; } },
    { id: "ai-fact-checker", name: "AI Fact-Checker", cat: "Digital Research", icon: "search",
      rule: "Finish Research lesson 9, AI Fact-Checking Challenge.", progress: function () { return [isDone("research-09") ? 1 : 0, 1]; } },
    { id: "research-expert", name: "Research Expert", cat: "Digital Research", icon: "search",
      rule: "Finish all 10 Research lessons.", progress: function () { return [Math.min(10, countDone("research-")), 10]; } },
    { id: "career-first-day", name: "First Day on the Job", cat: "Technology Career", icon: "building",
      rule: "Finish the welcome at Watford Technology Corporation.", progress: function () { return [data.xp["bonus:career-welcome"] != null ? 1 : 0, 1]; } },
    { id: "career-first-client", name: "First Client Assignment", cat: "Technology Career", icon: "building",
      rule: "Finish 1 job at Watford Technology Corporation.", progress: function () { return [Math.min(1, countDone("career-")), 1]; } },
    { id: "career-promotion", name: "First Promotion", cat: "Technology Career", icon: "building",
      rule: "Finish 2 jobs at Watford Technology Corporation.", progress: function () { return [Math.min(2, countDone("career-")), 2]; } },
    { id: "career-specialist", name: "Department Specialist", cat: "Technology Career", icon: "building",
      rule: "Finish every job in one company department.", progress: function () { return [Math.max.apply(null, CAREERS.map(function (c) { return [1, 2, 3].filter(function (n) { return isDone("career-" + c + "-" + n); }).length; })), 3]; } },
    { id: "career-explorer", name: "Career Explorer", cat: "Technology Career", icon: "building",
      rule: "Finish a job in all 8 company departments.", progress: function () { return [CAREERS.filter(function (c) { return [1, 2, 3].some(function (n) { return isDone("career-" + c + "-" + n); }); }).length, 8]; } },
    { id: "career-master", name: "Career Master", cat: "Technology Career", icon: "building",
      rule: "Finish the final company project.", progress: function () { return [isDone("career-final-1") ? 1 : 0, 1]; } },

    { id: "first-typing-test", name: "First Typing Test", cat: "Keyboarding",
      rule: "Finish any typing test or timed exercise.", progress: function () { return [Math.min(1, data.typing.history.length), 1]; } },
    { id: "wpm-45", name: "45 WPM Club", cat: "Keyboarding",
      rule: "Type 45 WPM or faster on a 1-minute (or longer) speed test with at least 90% accuracy.",
      progress: function () { return [Math.min(45, bestTyping(55, 90)), 45]; } },
    { id: "wpm-60", name: "60 WPM Club", cat: "Keyboarding",
      rule: "Type 60 WPM or faster on a 1-minute (or longer) speed test with at least 90% accuracy.",
      progress: function () { return [Math.min(60, bestTyping(55, 90)), 60]; } },
    need("keyboard-master", "Keyboard Master", "Keyboarding", "Finish all 12 Keyboarding Center exercises.", run("key-", 1, 12)),

    need("first-line-of-code", "First Line of Code", "Coding", "Finish Coding lesson 1, What Is Coding?", ["coding-01"]),
    need("algorithm-apprentice", "Algorithm Apprentice", "Coding", "Finish Coding lesson 2, Algorithms.", ["coding-02"]),
    need("loop-master", "Loop Master", "Coding", "Finish Coding lesson 4, Loops, and Bug Hunt 6.", ["coding-04", "coding-bug6"]),
    need("html-builder", "HTML Builder", "Coding", "Finish Coding lessons 7 and 8.", ["coding-07", "coding-08"]),
    need("css-designer", "CSS Designer", "Coding", "Finish Coding lessons 10 and 11.", ["coding-10", "coding-11"]),
    need("junior-developer", "Junior Developer", "Coding", "Finish Coding lessons 13 and 14.", ["coding-13", "coding-14"]),
    need("web-development-specialist", "Web Development Specialist", "Coding", "Finish all 15 Coding Academy lessons.", run("coding-", 1, 15)),

    need("first-repair", "First Repair", "Troubleshooting", "Close 1 Watford Tech Repair ticket.", "repair-", 1),
    need("network-detective", "Network Detective", "Troubleshooting", "Close repair tickets 3 and 11.", ["repair-03", "repair-11"]),
    need("peripheral-specialist", "Peripheral Specialist", "Troubleshooting", "Close repair tickets 4, 5, 6, and 7 (sound, mouse, keyboard, printer).", run("repair-", 4, 7)),
    need("storage-specialist", "Storage Specialist", "Troubleshooting", "Close repair tickets 9 and 10.", ["repair-09", "repair-10"]),
    need("master-troubleshooter", "Master Troubleshooter", "Troubleshooting", "Close all 15 Watford Tech Repair tickets.", run("repair-", 1, 15)),

    need("desktop-organizer", "Desktop Organizer", "File Management", "Finish Watford OS missions 2 and 9.", ["desktop-02", "desktop-09"]),
    need("file-detective", "File Detective", "File Management", "Finish Watford OS missions 4, 7, and 8.", ["desktop-04", "desktop-07", "desktop-08"]),
    need("folder-specialist", "Folder Specialist", "File Management", "Finish Watford OS missions 3, 5, and 6.", ["desktop-03", "desktop-05", "desktop-06"]),
    need("shortcut-expert", "Keyboard Shortcut Expert", "File Management", "Finish Watford OS mission 11 and Keyboarding exercise 9.", ["desktop-11", "key-09"]),

    need("spreadsheet-specialist", "Spreadsheet Specialist", "Google Workspace", "Finish all 13 Google Sheets lessons.", run("sheets-", 0, 12)),
    need("presentation-specialist", "Presentation Specialist", "Google Workspace", "Finish all 12 Google Slides lessons.", run("slides-", 1, 12)),
    { id: "office-master", name: "Office Productivity Master", cat: "Google Workspace",
      rule: "Finish 6 lessons each in Google Docs, Sheets, and Slides.",
      progress: function () { return [["docs-", "sheets-", "slides-"].reduce(function (n, p) { return n + Math.min(6, countDone(p)); }, 0), 18]; } },

    need("photo-apprentice", "Photo Editing Apprentice", "Creative Design", "Finish Creative Studio lessons 2, 3, and 4.", run("studio-", 2, 4)),
    need("layer-specialist", "Layer Specialist", "Creative Design", "Finish Creative Studio lessons 8 and 9.", ["studio-08", "studio-09"]),
    need("poster-designer", "Poster Designer", "Creative Design", "Finish Creative Studio lessons 10 and 11.", ["studio-10", "studio-11"]),
    need("creative-portfolio", "Creative Portfolio", "Creative Design", "Finish Creative Studio lesson 15, Final Creative Portfolio.", ["studio-15"]),
    need("graphic-design-specialist", "Graphic Design Specialist", "Creative Design", "Finish all 15 Creative Studio lessons.", run("studio-", 1, 15)),

    { id: "career-supervisor", name: "Technology Supervisor", cat: "Technology Career",
      rule: "Finish 15 company jobs, with every job done in 4 departments and an 80% average.",
      progress: function () {
        var ids = CAREERS.reduce(function (l, c) { return l.concat(run("career-" + c + "-", 1, 3, 1)); }, []).filter(isDone);
        var full = CAREERS.filter(function (c) { return run("career-" + c + "-", 1, 3, 1).every(isDone); }).length;
        var avg = ids.length ? ids.reduce(function (s, id) { return s + data.lessons[id].best; }, 0) / ids.length : 0;
        var n = Math.min(15, ids.length);
        return [n === 15 && (full < 4 || avg < 80) ? 14 : n, 15];
      } },
    need("ai-beginner", "AI Beginner", "AI Innovation", "Complete the first 5 AI Innovation Lab missions.", run("ai-", 1, 5)),
    need("ai-prompt-engineer", "Prompt Engineer", "AI Innovation", "Complete the first 10 AI Innovation Lab missions.", run("ai-", 1, 10)),
    need("ai-creator", "AI Creator", "AI Innovation", "Complete the first 15 AI Innovation Lab missions.", run("ai-", 1, 15)),
    need("ai-developer", "AI Developer", "AI Innovation", "Complete the first 20 AI Innovation Lab missions.", run("ai-", 1, 20)),
    { id: "ai-specialist", name: "AI Innovation Specialist", cat: "AI Innovation", icon: "chip",
      rule: "Complete all 25 Innovation Lab missions, with at least 80% on the evidence-based capstone.",
      progress: function () { var n = run("ai-", 1, 25).filter(isDone).length, s = data.lessons["ai-25"]; return [n === 25 && (!s || s.best < 80) ? 24 : n, 25]; } },
    { id: "academy-master", name: "Technology Academy Master", cat: "Academy",
      rule: "Earn the other 11 Academy certificates.",
      progress: function () { return [CERTIFICATES.filter(function (c) { return c.badge !== "academy-master" && !c.supplemental && data.achievements[c.badge]; }).length, CERTIFICATES.filter(function (c) { return c.badge !== "academy-master" && !c.supplemental; }).length]; } }
  ];

  /* Badge look: the category gives the color and picture; the tier gives the metal and shape. */
  var CATEGORIES = {
    "Academy": ["#a8321f", "rocket"], "Keyboarding": ["#1e7a4a", "keyboard"], "Coding": ["#6b3fd6", "code"], "Troubleshooting": ["#c25e12", "wrench"],
    "File Management": ["#0f6c8c", "desktop"], "Google Workspace": ["#2f6fc4", "doc"], "Creative Design": ["#c2185b", "brush"], "Hardware": ["#455a64", "chip"],
    "Cybersecurity": ["#00796b", "shield"], "Professional Communication": ["#3949ab", "mail"], "Digital Research": ["#5d4037", "search"], "Technology Career": ["#22303f", "building"], "AI Innovation": ["#2e7d4a", "chip"]
  };
  var GOLD = "wpm-60 keyboard-master web-development-specialist master-troubleshooter spreadsheet-specialist presentation-specialist office-master graphic-design-specialist computer-engineering-specialist cybersecurity-specialist professional-communicator research-expert career-supervisor career-master ai-specialist academy-master".split(" ");
  var BRONZE = "first-lesson keyboard-apprentice first-typing-test wpm-25 coding-beginner first-line-of-code algorithm-apprentice html-builder it-apprentice first-repair desktop-organizer spreadsheet-apprentice presentation-designer photo-apprentice hardware-apprentice first-professional-email inbox-organizer career-first-day career-first-client career-promotion ai-beginner".split(" ");
  ACHIEVEMENTS.forEach(function (a) { a.tier = GOLD.indexOf(a.id) >= 0 ? 3 : BRONZE.indexOf(a.id) >= 0 ? 1 : 2; a.icon = a.icon || { "spreadsheet-specialist": "sheet", "presentation-specialist": "slides" }[a.id] || CATEGORIES[a.cat][1]; });

  /* One printable certificate for each big badge, so both always follow the same rule. */
  var CERTIFICATES = [
    { id: "keyboarding", badge: "keyboard-master", name: "Keyboarding Achievement", did: "finishing all 12 Keyboarding Center exercises" },
    { id: "docs", badge: "documents-specialist", name: "Google Docs Specialist", did: "finishing 6 Google Docs lessons" },
    { id: "sheets", badge: "spreadsheet-specialist", name: "Spreadsheet Specialist", did: "finishing all 13 Google Sheets lessons" },
    { id: "slides", badge: "presentation-specialist", name: "Presentation Design Specialist", did: "finishing all 12 Google Slides lessons" },
    { id: "web", badge: "web-development-specialist", name: "Web Development Specialist", did: "finishing all 15 Coding Academy lessons" },
    { id: "repair", badge: "master-troubleshooter", name: "Computer Troubleshooting Specialist", did: "closing all 15 Watford Tech Repair tickets" },
    { id: "design", badge: "graphic-design-specialist", name: "Graphic Design Specialist", did: "finishing all 15 Creative Studio lessons" },
    { id: "hardware", badge: "computer-engineering-specialist", name: "Computer Hardware Specialist", did: "finishing all 12 PC Building Lab missions" },
    { id: "cyber", badge: "cybersecurity-specialist", name: "Cybersecurity Awareness", did: "finishing all 14 Cybersecurity investigations" },
    { id: "mail", badge: "professional-communicator", name: "Professional Communication", did: "finishing all 10 Email lessons" },
    { id: "career", badge: "career-master", name: "Technology Career Completion", did: "finishing the final company project" },
    { id: "ai-innovation", badge: "ai-specialist", name: "AI Innovation Lab Proficiency", did: "completing all 25 AI missions and demonstrating capstone proficiency", supplemental: true },
    { id: "academy", badge: "academy-master", name: "Technology Academy Completion", did: "earning all 11 other Academy certificates" }
  ];

  /* original medal art: bronze circle, silver flower shape, gold burst */
  function medal(a, got) {
    var col = got ? CATEGORIES[a.cat][0] : "#8a96a3", rim = got ? [["#d08a52", "#8f5426"], ["#dfe5ea", "#8b98a5"], ["#ffd65c", "#c08a10"]][a.tier - 1] : ["#e7eaee", "#c3cbd3"], pts = "", i, r, t, n = [0, 0, 16, 32][a.tier];
    if (a.tier > 1) for (i = 0; i < n; i++) { r = i % 2 ? (a.tier === 3 ? 31 : 32) : 37; t = Math.PI * 2 * i / n; pts += (40 + r * Math.sin(t)).toFixed(1) + "," + (39 - r * Math.cos(t)).toFixed(1) + " "; }
    return '<svg class="ac-medal-art" viewBox="0 0 80 94" aria-hidden="true"><path d="M24 60l-7 32 13-6 8 6 4-28z" fill="' + col + '"/><path d="M56 60l7 32-13-6-8 6-4-28z" fill="' + col + '"/><path d="M24 60l-7 32 13-6 8 6 4-28zM56 60l7 32-13-6-8 6-4-28z" opacity=".22"/>' +
      (a.tier === 1 ? '<circle cx="40" cy="39" r="35" fill="' + rim[0] + '" stroke="' + rim[1] + '" stroke-width="2"/>' : '<polygon points="' + pts + '" fill="' + rim[0] + '" stroke="' + rim[1] + '" stroke-width="2" stroke-linejoin="round"/>') +
      '<circle cx="40" cy="39" r="26" fill="' + (got ? col : "#fff") + '" stroke="' + rim[1] + '" stroke-width="2"/><g transform="translate(24 23) scale(1.333)" fill="none" stroke="' + (got ? "#fff" : "#66727e") + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      Cat.icon(a.icon).replace(/^<svg[^>]*>|<\/svg>$/g, "") + "</g></svg>";
  }
  function isDone(id) { return !!(data.lessons[id] && data.lessons[id].done); }

  var newlyEarned = [];
  function checkAchievements() {
    var earned = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (data.achievements[a.id]) return;
      var p = a.progress();
      if (p[0] >= p[1]) { data.achievements[a.id] = today(); earned.push(a); }
    });
    if (earned.length) { newlyEarned = newlyEarned.concat(earned); toastSoon(); }
    return earned;
  }

  /* ---------- actions ---------- */
  function giveXp(reason, points) {
    // XP for a reason is given only once, so replaying a lesson or refreshing never adds more.
    if (data.xp[reason] != null) return 0;
    data.xp[reason] = points;
    return points;
  }

  function complete(id, opts) {
    opts = opts || {};
    if (!ID_RE.test(id)) return null;
    var l = data.lessons[id] || { done: false, best: 0, tries: 0, first: "", last: "" };
    var score = Math.round(num(opts.score, 0, 100, 100));
    l.tries++;
    l.last = today();
    if (!l.first) l.first = today();
    l.best = Math.max(l.best, score);
    var wasDone = l.done;
    l.done = true;
    data.lessons[id] = l;
    var xp = giveXp("lesson:" + id, Math.round(num(opts.xp, 0, 500, 50)));
    var earned = checkAchievements();
    save();
    return { firstTime: !wasDone, xp: xp, earned: earned, best: l.best };
  }

  /* Extra challenges that are not lessons: XP one time, and hasBonus() remembers they are finished. */
  function bonus(id, points) {
    if (!ID_RE.test("bonus:" + id)) return 0;
    var got = giveXp("bonus:" + id, Math.round(num(points, 0, 100, 25)));
    checkAchievements();
    save();
    return got;
  }
  function hasBonus(id) { return data.xp["bonus:" + id] != null; }

  function attempt(id, score) {
    // A try that didn't pass: counts the try and best score, but the lesson isn't done yet.
    if (!ID_RE.test(id)) return;
    var l = data.lessons[id] || { done: false, best: 0, tries: 0, first: "", last: "" };
    l.tries++; l.last = today(); l.best = Math.max(l.best, Math.round(num(score, 0, 100, 0)));
    data.lessons[id] = l;
    save();
  }

  function recordTyping(r) {
    var entry = { wpm: Math.round(num(r.wpm, 0, 250, 0)), accuracy: Math.round(num(r.accuracy, 0, 100, 0)),
                  seconds: Math.round(num(r.seconds, 0, 3600, 0)), errors: Math.round(num(r.errors, 0, 9999, 0)),
                  exercise: str(r.exercise, 40) || "typing", date: today() };
    if (r.gross != null) entry.gross = Math.round(num(r.gross, 0, 300, 0));
    if (r.net != null) entry.net = Math.round(num(r.net, 0, 300, 0));
    if (r.correct != null) entry.correct = Math.round(num(r.correct, 0, 99999, 0));
    if (r.incorrect != null) entry.incorrect = Math.round(num(r.incorrect, 0, 99999, 0));
    if (entry.seconds < 10) return null;         // too short to count
    var oldBest = bestTyping(0, 80);
    data.typing.history.push(entry);
    if (data.typing.history.length > MAX_HISTORY) data.typing.history = data.typing.history.slice(-MAX_HISTORY);
    if (r.keyMisses && isObj(r.keyMisses)) Object.keys(r.keyMisses).forEach(function (k) {
      if (k.length <= 6) data.typing.keyMisses[k] = (data.typing.keyMisses[k] || 0) + Math.round(num(r.keyMisses[k], 0, 999, 0));
    });
    if (r.confusions && isObj(r.confusions)) Object.keys(r.confusions).forEach(function (k) {
      if (k.length <= 14) data.typing.confusions[k] = (data.typing.confusions[k] || 0) + Math.round(num(r.confusions[k], 0, 999, 0));
    });
    var xp = 0;
    if (entry.accuracy >= 80) {
      xp += giveXp("typing:first", 20);
      // 10 XP each time the personal best goes up (only once per WPM number, so it can't be farmed).
      if (entry.wpm > oldBest && oldBest > 0) xp += giveXp("typing:best:" + entry.wpm, 10);
    }
    var earned = checkAchievements();
    save();
    return { xp: xp, earned: earned };
  }

  function visit(id) {
    if (!ID_RE.test(id)) return;
    data.recent = [{ id: id, at: today() }].concat(data.recent.filter(function (r) { return r.id !== id; })).slice(0, MAX_RECENT);
    save();
  }

  /* Reads progress the site already saved before the Academy existed:
     - Google Docs lessons: a lesson counts as done when all of its step check marks are checked.
       (These are check marks students tick themselves, so they earn a smaller 30 XP.)
     - Speed test personal best (typing-speedtest-best) becomes one typing record, once. */
  function syncLegacy() {
    if (!Cat) return;
    var changed = false;
    Cat.allLessons().forEach(function (l) {
      if (!l.legacy || isDone(l.id)) return;
      var list;
      try { list = JSON.parse(localStorage.getItem(l.legacy + "-done") || "[]"); } catch (e) { list = []; }
      if (Array.isArray(list) && list.length >= (l.steps || 10)) {
        data.lessons[l.id] = { done: true, best: 100, tries: 1, first: today(), last: today() };
        giveXp("lesson:" + l.id, 30);
        changed = true;
      }
    });
    if (!data.extra.importedSpeedBest) {
      try {
        var b = JSON.parse(localStorage.getItem("typing-speedtest-best") || "null");
        if (isObj(b) && b.wpm) {
          data.typing.history.unshift({ wpm: Math.round(num(b.wpm, 0, 250, 0)), accuracy: Math.round(num(b.accuracy, 0, 100, 0)),
            seconds: 60, errors: 0, exercise: "speed-test (earlier best)", date: "", legacy: true });
        }
      } catch (e) {}
      data.extra.importedSpeedBest = true;
      changed = true;
    }
    if (checkAchievements().length) changed = true;
    if (changed) save();
  }

  /* ---------- export / import / reset ---------- */
  function exportFile() {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "technology-academy-progress-" + today() + ".json";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function importText(text) {
    if (typeof text !== "string" || text.length > 500000) return { ok: false, msg: "That file is too large to be a progress file." };
    var raw;
    try { raw = JSON.parse(text); } catch (e) { return { ok: false, msg: "That file isn't a Technology Academy progress file (it couldn't be read)." }; }
    if (!isObj(raw) || typeof raw.version !== "number" || !isObj(raw.lessons) || !isObj(raw.xp)) {
      return { ok: false, msg: "That file isn't a Technology Academy progress file." };
    }
    if (raw.version > VERSION) return { ok: false, msg: "That file was saved by a newer version of the Academy. Refresh the page and try again." };
    data = clean(raw);
    checkAchievements();
    save();
    return { ok: true, msg: "Progress loaded: " + doneIds().length + " lessons and " + totalXp() + " XP." };
  }
  function reset() {
    data = fresh();
    data.extra.importedSpeedBest = true;   // don't re-import the old speed test best after a reset
    save();
  }

  // A scoped classroom option: clear only Lab lesson records, Lab XP and Lab-specific badges.
  // Re-read saved progress first, preserving work recorded in another Academy department.
  function resetAIProgress() {
    data = load();
    var ids = run("ai-", 1, 25);
    ids.forEach(function (id) {
      delete data.lessons[id];
      delete data.xp["lesson:" + id];
    });
    data.recent = data.recent.filter(function (r) { return ids.indexOf(r.id) === -1; });
    ACHIEVEMENTS.filter(function (a) { return a.cat === "AI Innovation"; }).forEach(function (a) {
      delete data.achievements[a.id];
    });
    newlyEarned = newlyEarned.filter(function(a) { return a.cat !== "AI Innovation"; });
    save();
  }

  /* ---------- small achievement pop-up (does not block the lesson) ---------- */
  var toastTimer = 0;
  function toastSoon() { clearTimeout(toastTimer); toastTimer = setTimeout(showToasts, 300); }
  function showToasts() {
    if (!newlyEarned.length || !document.body) return;
    // Many at once (for example, after loading a backup) become one short message.
    var a = newlyEarned.length > 2 ? { name: newlyEarned.splice(0).length + " badges! See them in the Progress Center." } : newlyEarned.shift();
    var t = document.createElement("div");
    t.setAttribute("role", "status");
    t.className = "ac-toast";
    t.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9999;max-width:320px;display:flex;gap:12px;align-items:center;" +
      "background:#13233a;color:#fff;padding:12px 16px;border-radius:14px;box-shadow:0 12px 30px -8px rgba(0,0,0,.5);" +
      "font:700 15px/1.3 'Nunito Sans',system-ui,sans-serif;border:2px solid #f5c431";
    t.innerHTML = '<span style="font-size:28px" aria-hidden="true">🏅</span><span><small style="display:block;color:#f5c431;font-weight:800;letter-spacing:.04em">ACHIEVEMENT UNLOCKED</small></span>';
    t.lastChild.appendChild(document.createTextNode(a.name));
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); if (newlyEarned.length) showToasts(); }, 4200);
  }

  window.Academy = {
    VERSION: VERSION, ACHIEVEMENTS: ACHIEVEMENTS, CATEGORIES: CATEGORIES, CERTIFICATES: CERTIFICATES, medal: medal,
    get: function () { return JSON.parse(JSON.stringify(data)); },
    complete: complete, attempt: attempt, bonus: bonus, hasBonus: hasBonus, recordTyping: recordTyping, visit: visit,
    isDone: isDone, totalXp: totalXp, doneIds: doneIds, bestTyping: bestTyping,
    syncLegacy: syncLegacy, exportFile: exportFile, importText: importText, reset: reset, resetAIProgress: resetAIProgress,
    onChange: function (fn) { listeners.push(fn); },
    today: today, _clean: clean,
    // "2026-12-03" -> "Dec 3, 2026" for display
    fmtDate: function (s) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
      return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : (s || "");
    }
  };

  // Keep in step with other tabs (e.g. a lesson finished in another tab).
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) { data = load(); listeners.forEach(function (fn) { try { fn(); } catch (x) {} }); }
  });

  function boot() {
    syncLegacy();
    var id = document.body && document.body.getAttribute("data-academy-lesson");
    if (id) visit(id);
    // Google Docs lesson pages: re-check after each check mark so finishing the last step counts right away.
    document.addEventListener("change", function (e) {
      if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-done")) setTimeout(syncLegacy, 50);
    });
    if (newlyEarned.length) toastSoon();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
