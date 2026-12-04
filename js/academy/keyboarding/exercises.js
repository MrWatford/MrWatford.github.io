/* Technology Academy — Keyboarding Center exercises (key-01 … key-12).
   KeyEx.start("key-03") builds one exercise page. Every finished typing attempt is saved to the
   Progress Center (Academy.recordTyping: gross/net WPM, accuracy, missed keys, confused keys), and
   meeting the exercise's goal marks it complete (Academy.complete). All passages are original
   writing except Scripture, which is the King James Version (public domain). Names are made up. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var LV = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");
  var MOD = isMac ? "Cmd" : "Ctrl";

  var EX = [
    { id: "key-01", n: 1, title: "Accuracy Training", skill: "Eliminate typing errors", level: 1, minutes: 10, kind: "passages", strict: true,
      goal: "Finish all 5 sentences with 95% accuracy or better.", pass: function (all) { return all.length === 5 && all.every(function (s) { return s.accuracy >= 95; }); },
      how: "Strict mode: a wrong key won't move you forward. Slow down and hit the right key every time. Accuracy first, speed later!",
      items: ["Good typists keep their eyes on the screen.", "Rest your fingers lightly on the home row keys.", "Quick brown foxes rarely jump over lazy dogs.", "Practice a little every day to build strong habits.", "Pause, breathe, and find the correct key before you press it."] },
    { id: "key-02", n: 2, title: "Numerical Entry", skill: "Type numbers and data", level: 2, minutes: 10, kind: "passages",
      goal: "Finish all 3 sets with 95% accuracy or better.", pass: function (all) { return all.length === 3 && all.every(function (s) { return s.accuracy >= 95; }); },
      how: "Use the number row above the letters. Reach up from the home row and come right back. (If your keyboard has a number pad on the right, you can use that too.)",
      items: ["Room 214 has 28 desks, 31 chairs, and 6 tables.", "Order 4518: 12 pencils at $0.25 = $3.00; 3 binders at $2.75 = $8.25.", "Call 555-0147 on 12/09/2026 at 3:45 p.m. about invoice 90826."] },
    { id: "key-03", n: 3, title: "Coding Symbols", skill: "Brackets and programming punctuation", level: 3, minutes: 12, kind: "passages",
      goal: "Finish all 4 lines with 92% accuracy or better.", pass: function (all) { return all.length === 4 && all.every(function (s) { return s.accuracy >= 92; }); },
      how: "Programmers type symbols all day: < > ( ) { } [ ] ; \" = and more. Many need the Shift key. Use the opposite hand's Shift.",
      items: ["<h1 class=\"title\">Hello!</h1>", "body { color: navy; font-size: 18px; }", "let total = (price * qty) + tax;", "if (score >= 10) { show(\"You win!\"); }"] },
    { id: "key-04", n: 4, title: "Business Letter Typing", skill: "Reproduce a professional letter", level: 3, minutes: 15, kind: "passages",
      goal: "Finish the letter with 92% accuracy or better.", pass: function (all) { return all.length === 1 && all[0].accuracy >= 92; },
      how: "Press Enter at the end of each line, where you see ↵. Business letters use block format: every line starts at the left margin.",
      items: ["Lighthouse Technology Club\n123 Harbor Road\nMobile, AL 36602\n\nDecember 4, 2026\n\nDear Ms. Rivera:\n\nThank you for speaking to our club about computer careers. Your talk about fixing networks was very helpful.\n\nWe would like to visit your office next spring. Please let us know which dates work best for you.\n\nSincerely,\n\nJordan Lee\nClub Secretary"] },
    { id: "key-05", n: 5, title: "Audio Dictation", skill: "Type what you hear", level: 3, minutes: 12, kind: "dictation",
      goal: "Type 4 of the 5 sentences with at least 80% of the words correct, without showing the sentence.",
      how: "Press ▶ Play to hear a sentence, then type it. You can replay it as many times as you need and slow it down. No microphone is used. Can't use sound? Press \"Show the sentence\" to practice by reading instead (that one won't count toward the goal).",
      items: ["The class garden needs water every morning.", "Please save your work before you close the laptop.", "Our science fair is on the second Friday in March.", "A strong password uses many different words.", "Cheeto the gecko likes to rest on his warm rock."] },
    { id: "key-06", n: 6, title: "Timed Transcription", skill: "Type a longer passage for 3 minutes", level: 3, minutes: 5, kind: "passages", seconds: 180,
      goal: "Type for the full 3 minutes with 90% accuracy or better.", pass: function (all) { return all.some(function (s) { return s.seconds >= 175 && s.accuracy >= 90; }); },
      how: "Keep a steady rhythm for three minutes. If you make a mistake, keep going or fix it quickly. Don't stop!",
      items: ["Long before smartphones and laptops, people wrote letters by hand and waited days for an answer. Then came typewriters, which let office workers produce neat pages much faster. A good typist could fill a page in a few minutes, but every mistake meant starting over or using messy correction fluid. Computers changed everything. Now we can fix errors with a single key, move whole paragraphs, and share our work with someone across the world in seconds. Even so, the skill of typing quickly and accurately is just as valuable as ever. Students type essays and research notes, scientists type their findings, and business owners type emails to customers all day long. The secret to becoming a strong typist has not changed since the days of the typewriter: sit up straight, keep your fingers on the home row, look at the screen instead of the keys, and practice a little bit every single day. Small amounts of practice add up to big improvements over a school year. Before long, your fingers will find every key without you even thinking about it, and your thoughts will flow onto the screen as fast as you can think them."] },
    { id: "key-07", n: 7, title: "Copy Editing", skill: "Correct spelling and formatting errors", level: 3, minutes: 15, kind: "copyedit",
      goal: "Fix all three rough drafts so they match the corrected version exactly.",
      how: "Each rough draft has mistakes: spelling, capital letters, punctuation, and extra words. Type the paragraph correctly in the box. The hints tell you how many mistakes to find.",
      items: [
        { draft: "our class went to the the aquarium on tuesday. we seen sea turtles, sharks and a octopus.", fixed: "Our class went to the aquarium on Tuesday. We saw sea turtles, sharks, and an octopus.", hint: "6 fixes: two capital letters at the start of sentences, a day of the week, a doubled word, \"seen\" → \"saw\", a missing comma, and \"a\" → \"an\"." },
        { draft: "Please bring you're permision slip back by friday. Students with out a slip cant go on the trip", fixed: "Please bring your permission slip back by Friday. Students without a slip can't go on the trip.", hint: "6 fixes: you're/your, a misspelled word, a day of the week, \"with out\", a missing apostrophe, and a missing period." },
        { draft: "Mr. watford said that typeing every day helps alot. Their is no shortcut to becoming a fast typist!", fixed: "Mr. Watford said that typing every day helps a lot. There is no shortcut to becoming a fast typist!", hint: "4 fixes: a name, a misspelled word, \"alot\", and their/there." }
      ] },
    { id: "key-08", n: 8, title: "Scripture Typing", skill: "Practice with KJV Bible passages", level: 2, minutes: 12, kind: "passages",
      goal: "Finish all 4 passages with 95% accuracy or better.", pass: function (all) { return all.length === 4 && all.every(function (s) { return s.accuracy >= 95; }); },
      how: "These verses are from the King James Version. Type every word, capital letter, and punctuation mark exactly as written. Notice that \"LORD\" is in capital letters.",
      items: ["Thy word is a lamp unto my feet, and a light unto my path. Psalm 119:105", "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths. Proverbs 3:5-6", "And whatsoever ye do, do it heartily, as to the Lord, and not unto men; Colossians 3:23", "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest. Joshua 1:9"] },
    { id: "key-09", n: 9, title: "Keyboard Shortcuts", skill: "Complete tasks using shortcuts", level: 2, minutes: 8, kind: "shortcuts",
      goal: "Complete all 12 shortcut tasks.",
      how: "Click in the practice box, then press the shortcut for each task. Hold " + MOD + " (" + (isMac ? "the Command key ⌘" : "the Control key") + "), then tap the letter. Shortcuts the browser normally uses (like Save and Print) are caught by this page, so nothing actually saves or prints. ⚠ Careful: don't press " + MOD + " with W, Q, N, or T. Those close or open windows and tabs, and no web page can stop them." },
    { id: "key-10", n: 10, title: "Data Entry Challenge", skill: "Enter records accurately", level: 3, minutes: 15, kind: "dataentry",
      goal: "Enter all 8 records with at least 90% of the fields exactly right.",
      how: "Copy each record from the table into the form, then press Enter (or Add record). Data entry is all about accuracy: one wrong digit in a customer number can send a package to the wrong house!" },
    { id: "key-11", n: 11, title: "Customer Service Typing", skill: "Respond to customer messages", level: 4, minutes: 20, kind: "service",
      goal: "Write replies to all 3 customers that pass every requirement.",
      how: "You work for the (pretend) Watford School Supply Store help desk. Read each customer's message and type a polite, helpful reply. The checklist checks the required parts. Mr. Watford can judge your tone and writing." },
    { id: "key-12", n: 12, title: "Typing Championship", skill: "Improve your personal records", level: 4, minutes: 6, kind: "championship",
      goal: "Complete all 3 one-minute rounds with 85% accuracy or better.",
      how: "Three one-minute rounds. Your best round counts. Medals: 🥉 Bronze at 20 net WPM, 🥈 Silver at 30, 🥇 Gold at 40, 💎 Diamond at 55 (each needs 90% accuracy). You compete against your own record, not against anyone else.",
      items: ["Every great journey begins with a single step. The same is true for typing. Each day you practice, your fingers learn a little more about where every key lives. Keep your eyes up, stay relaxed, and let your hands do the work. When you feel yourself rushing, slow down for a moment and find the rhythm again. Smooth, steady typing is faster than hurried typing full of mistakes. Champions are not born overnight; they are built one practice session at a time, with patience and a good attitude.", "The library was quiet except for the soft tapping of keyboards. Students worked on reports about rivers, mountains, and oceans. One by one, they printed their pages and smiled at what they had made. Their teacher walked from table to table, reading over shoulders and offering kind suggestions. Some students added maps and charts, while others carefully checked their spelling one more time. By the end of the hour, the shelf by the door held a stack of neat reports ready to share with the class.", "A lighthouse stands tall on the rocky shore. When storms roll in and the night grows dark, its bright beam sweeps across the waves and guides the ships safely home. For many years, a keeper climbed the winding stairs every evening to light the great lamp and polish the glass. Today most lighthouses run on their own, but they still stand as faithful watchmen over the sea. Sailors far from shore are glad to see that steady light shining through the darkness."] }
  ];

  var SHORTCUTS = [
    { task: "Select all the text in the box", keys: "A", label: "Select all" }, { task: "Copy the selected text", keys: "C", label: "Copy" },
    { task: "Paste the text", keys: "V", label: "Paste" }, { task: "Undo your last change", keys: "Z", label: "Undo" },
    { task: "Make text bold", keys: "B", label: "Bold", block: true }, { task: "Make text italic", keys: "I", label: "Italic", block: true },
    { task: "Underline text", keys: "U", label: "Underline", block: true }, { task: "Save your work", keys: "S", label: "Save", block: true },
    { task: "Find a word on the page", keys: "F", label: "Find", block: true }, { task: "Print the page", keys: "P", label: "Print", block: true },
    { task: "Cut the selected text", keys: "X", label: "Cut" }, { task: "Redo what you undid", keys: "Y", label: "Redo", alt: "shift+Z" }
  ];
  var RECORDS = [["C-1042", "Avery Brooks", "Mobile", "24.50"], ["C-1043", "Jordan Lee", "Daphne", "112.00"], ["C-1051", "Riley Carter", "Fairhope", "8.75"], ["C-1066", "Morgan Diaz", "Theodore", "57.20"], ["C-1070", "Casey Nguyen", "Saraland", "3.99"], ["C-1088", "Taylor Reed", "Semmes", "240.00"], ["C-1093", "Dana Okafor", "Spanish Fort", "19.05"], ["C-1101", "Emerson Hall", "Bay Minette", "66.40"]];
  var SERVICE = [
    { from: "Ms. Patel", msg: "Hi, I ordered 3 packs of colored pencils for my classroom last week, but only 2 packs arrived. Can you help? Order #7781.", keywords: [["pencil"], ["send", "ship", "mail"]], tone: "sorry", hint: "Apologize, say you'll send the missing pack, and mention the pencils." },
    { from: "Mr. Brooks", msg: "Do you sell graphing calculators? My son needs one for Pre-Algebra next year.", keywords: [["calculator"], ["$", "price", "cost", "dollars"]], tone: "thank", hint: "Thank him for asking, say yes and give a (made-up) price." },
    { from: "Jordan", msg: "The zipper on the backpack I bought broke after one week. Can I return it?", keywords: [["return", "exchange", "replace"], ["receipt", "store", "mail", "label"]], tone: "sorry", hint: "Apologize, explain how to return or exchange it, and what they need to bring or do." }
  ];

  function rec(st, exName) {
    if (!window.Academy) return null;
    return Academy.recordTyping({ wpm: st.net, gross: st.gross, net: st.net, accuracy: st.accuracy, seconds: st.seconds, errors: st.errors, correct: st.correct, incorrect: st.incorrect, keyMisses: st.keyMisses, confusions: st.confusions, exercise: exName });
  }
  function statCard(st, title) {
    var miss = Object.keys(st.keyMisses || {}).sort(function (a, b) { return st.keyMisses[b] - st.keyMisses[a]; }).slice(0, 5);
    return '<div class="kx-result" role="status"><h3>' + esc(title) + '</h3><div class="kx-nums">' +
      "<span><b>" + st.net + "</b>net WPM</span><span><b>" + st.gross + "</b>gross WPM</span><span><b>" + st.accuracy + "%</b>accuracy</span><span><b>" + Typer.fmtTime(st.seconds) + "</b>time</span></div>" +
      '<p class="kx-small">Correct characters: <b>' + st.correct + "</b> • Mistakes left on screen: <b>" + st.incorrect + "</b> • Wrong keys pressed: <b>" + st.errors + "</b>" +
      (miss.length ? "<br>Keys you missed most: " + miss.map(function (k) { return "<kbd>" + esc(k) + "</kbd>×" + st.keyMisses[k]; }).join(" ") : "") + "</p></div>";
  }

  /* ---------- passage exercises (1,2,3,4,6,8) ---------- */
  function runPassages(E, box, done) {
    var all = [], k = 0;
    function next() {
      if (k >= E.items.length) { done(all); return; }
      box.innerHTML = '<p class="kx-count">' + (E.items.length > 1 ? "Passage " + (k + 1) + " of " + E.items.length : "") + '</p><div class="kx-typer"></div><div class="kx-after"></div>';
      var t = Typer.create(box.querySelector(".kx-typer"), {
        text: E.items[k], seconds: E.seconds, strict: E.strict,
        onFinish: function (st) {
          all.push(st); rec(st, E.title);
          var after = box.querySelector(".kx-after");
          after.innerHTML = statCard(st, E.items.length > 1 ? "Passage " + (k + 1) + " done!" : "Done!") +
            '<div class="ls-row"><button type="button" class="btn kx-again">↺ Try this one again</button>' + (k + 1 < E.items.length ? '<button type="button" class="btn kx-next">Next passage →</button>' : '<button type="button" class="btn kx-next">See my results →</button>') + "</div>";
          after.querySelector(".kx-again").onclick = function () { all.pop(); next(); };
          after.querySelector(".kx-next").onclick = function () { k++; next(); };
          after.querySelector(".kx-next").focus();
        }
      });
      setTimeout(function () { t.focus(); }, 50);
    }
    next();
  }

  /* ---------- 5. dictation ---------- */
  function wordScore(typed, target) {
    var norm = function (s) { return s.toLowerCase().replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean); };
    var a = norm(typed), b = norm(target), m = [];
    for (var i = 0; i <= a.length; i++) { m[i] = []; for (var j = 0; j <= b.length; j++) m[i][j] = i && j ? (a[i - 1] === b[j - 1] ? m[i - 1][j - 1] + 1 : Math.max(m[i - 1][j], m[i][j - 1])) : 0; }
    return b.length ? Math.round(m[a.length][b.length] / Math.max(b.length, a.length) * 100) : 0;
  }
  function runDictation(E, box, done) {
    var k = 0, results = [];
    var can = "speechSynthesis" in window;
    function speak(rate) {
      if (!can) return;
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(E.items[k]); u.rate = rate; u.lang = "en-US";
      window.speechSynthesis.speak(u);
    }
    function next() {
      if (k >= E.items.length) { done(results); return; }
      var shown = false, t0 = 0;
      box.innerHTML = '<p class="kx-count">Sentence ' + (k + 1) + " of " + E.items.length + "</p>" +
        '<div class="kx-dict"><div class="ls-row"><button type="button" class="btn kx-play">▶ Play</button><button type="button" class="btn ghost kx-replay">↺ Replay</button>' +
        '<label class="kx-small">Speed <input type="range" class="kx-rate" min="0.6" max="1.2" step="0.1" value="0.9"></label>' +
        '<button type="button" class="btn ghost small kx-show">👁 Show the sentence</button></div>' + (can ? "" : '<p class="kx-warn">This browser can\'t read aloud. Use "Show the sentence" to practice by reading.</p>') +
        '<p class="kx-reveal" hidden></p><textarea class="kx-ans" rows="2" aria-label="Type the sentence you heard" autocomplete="off" spellcheck="false"></textarea>' +
        '<div class="ls-row"><button type="button" class="btn kx-check">Check my sentence</button></div><div class="kx-after"></div></div>';
      var rate = function () { return +box.querySelector(".kx-rate").value; };
      box.querySelector(".kx-play").onclick = function () { speak(rate()); box.querySelector(".kx-ans").focus(); };
      box.querySelector(".kx-replay").onclick = function () { speak(rate()); box.querySelector(".kx-ans").focus(); };
      box.querySelector(".kx-show").onclick = function () { shown = true; var r = box.querySelector(".kx-reveal"); r.hidden = false; r.textContent = E.items[k]; };
      var ans = box.querySelector(".kx-ans");
      ans.addEventListener("paste", function (e) { e.preventDefault(); });
      ans.addEventListener("input", function () { if (!t0) t0 = performance.now(); });
      box.querySelector(".kx-check").onclick = function () {
        var sc = wordScore(ans.value, E.items[k]);
        var sec = t0 ? (performance.now() - t0) / 1000 : 0;
        results.push({ score: sc, shown: shown });
        if (sec >= 2 && window.Academy) Academy.recordTyping({ wpm: Math.round(ans.value.length / 5 / (sec / 60)), accuracy: sc, seconds: Math.round(sec), exercise: "Audio Dictation" });
        box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>' + (sc >= 80 ? "✅ " : "💡 ") + sc + "% of the words match" + (shown ? " (with the sentence shown)" : "") + '</h3><p class="kx-small">The sentence was: <b>' + esc(E.items[k]) + '</b></p></div><div class="ls-row"><button type="button" class="btn kx-next">' + (k + 1 < E.items.length ? "Next sentence →" : "See my results →") + "</button></div>";
        box.querySelector(".kx-check").disabled = true;
        box.querySelector(".kx-next").onclick = function () { window.speechSynthesis && window.speechSynthesis.cancel(); k++; next(); };
        box.querySelector(".kx-next").focus();
      };
    }
    next();
  }

  /* ---------- 7. copy editing ---------- */
  function runCopyEdit(E, box, done) {
    var k = 0, tries = 0;
    function words(s) { return s.trim().split(/\s+/); }
    function next() {
      if (k >= E.items.length) { done([{ tries: tries }]); return; }
      var it = E.items[k];
      box.innerHTML = '<p class="kx-count">Rough draft ' + (k + 1) + " of " + E.items.length + '</p><div class="kx-draft"><b>Rough draft:</b> ' + esc(it.draft) + '</div><details class="kx-hint"><summary>💡 Hint</summary>' + esc(it.hint) + "</details>" +
        '<textarea class="kx-ans" rows="3" aria-label="Type the corrected paragraph" spellcheck="false" autocomplete="off"></textarea><div class="ls-row"><button type="button" class="btn kx-check">Check my edits</button></div><div class="kx-after"></div>';
      var ans = box.querySelector(".kx-ans");
      ans.addEventListener("paste", function (e) { e.preventDefault(); });
      box.querySelector(".kx-check").onclick = function () {
        tries++;
        var a = words(ans.value), b = words(it.fixed);
        if (a.join(" ") === b.join(" ")) {
          box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>✅ Perfect! Every mistake is fixed.</h3></div><div class="ls-row"><button type="button" class="btn kx-next">' + (k + 1 < E.items.length ? "Next draft →" : "See my results →") + "</button></div>";
          box.querySelector(".kx-next").onclick = function () { k++; next(); };
          box.querySelector(".kx-next").focus();
          return;
        }
        var wrong = 0, marked = a.map(function (w, i) { var ok = w === b[i]; if (!ok) wrong++; return ok ? esc(w) : '<mark>' + esc(w) + "</mark>"; }).join(" ");
        if (a.length !== b.length) wrong += Math.abs(a.length - b.length);
        box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>💡 Not quite yet: about ' + wrong + " word" + (wrong === 1 ? "" : "s") + ' to fix</h3><p class="kx-small">Highlighted words don\'t match the corrected version (from where the first difference starts):</p><p>' + marked + "</p></div>";
      };
      ans.focus();
    }
    next();
  }

  /* ---------- 9. shortcuts ---------- */
  function runShortcuts(E, box, done) {
    var k = 0, wrong = 0, t0 = performance.now();
    box.innerHTML = '<div class="kx-sc"><p class="kx-task" aria-live="polite"></p><textarea class="kx-pad" rows="4" aria-label="Shortcut practice box">Practice text: Typing shortcuts save time every single day.</textarea><p class="kx-fb" aria-live="polite"></p><ol class="kx-sclist"></ol></div>';
    var pad = box.querySelector(".kx-pad"), task = box.querySelector(".kx-task"), fb = box.querySelector(".kx-fb"), list = box.querySelector(".kx-sclist");
    function paint() {
      list.innerHTML = SHORTCUTS.map(function (s, i) { return '<li class="' + (i < k ? "ok" : i === k ? "now" : "") + '">' + esc(s.task) + (i < k ? " — <kbd>" + MOD + "+" + (s.alt && isMac ? "Shift+Z" : s.keys) + "</kbd>" : "") + "</li>"; }).join("");
      if (k < SHORTCUTS.length) task.innerHTML = "Task " + (k + 1) + " of 12: <b>" + esc(SHORTCUTS[k].task) + "</b>";
    }
    pad.addEventListener("keydown", function (e) {
      if (k >= SHORTCUTS.length) return;
      var mod = isMac ? e.metaKey : e.ctrlKey;
      if (!mod || ["Control", "Meta", "Shift", "Alt"].indexOf(e.key) !== -1) return;
      var key = e.key.toUpperCase(), want = SHORTCUTS[k];
      var match = key === want.keys && !(want.keys === "Z" && e.shiftKey) || (want.alt === "shift+Z" && key === "Z" && e.shiftKey);
      var found = SHORTCUTS.filter(function (s) { return s.keys === key && !(s.keys === "Z" && e.shiftKey); })[0];
      if (["B", "I", "U", "S", "F", "P"].indexOf(key) !== -1) e.preventDefault();   // stop Save/Print/Find dialogs from opening
      if (match) {
        fb.className = "kx-fb ok"; fb.textContent = "✓ " + MOD + "+" + (want.alt && e.shiftKey ? "Shift+Z" : want.keys) + " = " + want.label + (want.block ? " (caught by the practice page, so nothing really happens)" : "");
        k++; paint();
        if (k >= SHORTCUTS.length) { var sec = Math.round((performance.now() - t0) / 1000); task.innerHTML = "🎉 All 12 done in " + Typer.fmtTime(sec) + " with " + wrong + " wrong tr" + (wrong === 1 ? "y" : "ies") + "!"; done([{ seconds: sec, wrong: wrong }]); }
      } else {
        wrong++;
        fb.className = "kx-fb no"; fb.textContent = "That was " + MOD + "+" + key + (found ? " (" + found.label + ")" : "") + ". Try another one for: " + want.task + ".";
      }
    });
    paint();
    pad.focus();
  }

  /* ---------- 10. data entry ---------- */
  function runDataEntry(E, box, done) {
    var rows = [], t0 = 0;
    box.innerHTML = '<div class="kx-de"><table class="kx-src"><caption>Customer orders to enter (all made up)</caption><thead><tr><th>Customer ID</th><th>Name</th><th>City</th><th>Order total</th></tr></thead><tbody>' +
      RECORDS.map(function (r, i) { return '<tr data-i="' + i + '"><td>' + r.join("</td><td>") + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<form class="kx-form"><p class="kx-count">Record <span class="kx-n">1</span> of ' + RECORDS.length + '</p><div class="kx-fields">' +
      ["Customer ID", "Name", "City", "Order total"].map(function (l, i) { return '<label>' + l + '<input data-f="' + i + '" autocomplete="off" spellcheck="false"></label>'; }).join("") +
      '</div><div class="ls-row"><button type="submit" class="btn">Add record ↵</button></div></form><div class="kx-after"></div></div>';
    var form = box.querySelector(".kx-form"), inputs = box.querySelectorAll(".kx-fields input");
    inputs.forEach(function (inp) { inp.addEventListener("paste", function (e) { e.preventDefault(); }); inp.addEventListener("input", function () { if (!t0) t0 = performance.now(); }); });
    function highlight() { box.querySelectorAll(".kx-src tbody tr").forEach(function (tr, i) { tr.classList.toggle("now", i === rows.length); tr.classList.toggle("done", i < rows.length); }); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var vals = Array.prototype.map.call(inputs, function (x) { return x.value.trim(); });
      if (vals.every(function (v) { return !v; })) return;
      rows.push(vals);
      inputs.forEach(function (x) { x.value = ""; });
      inputs[0].focus();
      highlight();
      box.querySelector(".kx-n").textContent = Math.min(rows.length + 1, RECORDS.length);
      if (rows.length >= RECORDS.length) {
        form.hidden = true;
        var total = RECORDS.length * 4, right = 0, chars = 0, cells = [];
        rows.forEach(function (r, i) { r.forEach(function (v, j) { var ok = v === RECORDS[i][j]; if (ok) right++; chars += v.length + 1; cells.push(ok); }); });
        var sec = (performance.now() - t0) / 1000, pct = Math.round(right / total * 100), wpm = Math.round(chars / 5 / (sec / 60));
        if (window.Academy && sec >= 2) Academy.recordTyping({ wpm: wpm, gross: wpm, net: wpm, accuracy: pct, seconds: Math.round(sec), exercise: "Data Entry Challenge" });
        box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>' + (pct >= 90 ? "✅ " : "💡 ") + right + " of " + total + " fields exactly right (" + pct + '%)</h3><div class="kx-nums"><span><b>' + Typer.fmtTime(sec) + "</b>time</span><span><b>" + wpm + '</b>WPM</span></div><table class="kx-src kx-check2"><tbody>' +
          rows.map(function (r, i) { return "<tr>" + r.map(function (v, j) { var ok = v === RECORDS[i][j]; return '<td class="' + (ok ? "ok" : "no") + '">' + esc(v || "(blank)") + (ok ? "" : '<small> should be ' + esc(RECORDS[i][j]) + "</small>") + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
        done([{ pct: pct, seconds: sec }]);
      }
    });
    highlight();
    inputs[0].focus();
  }

  /* ---------- 11. customer service ---------- */
  var ABBR = /\b(u|ur|r|lol|idk|thx|pls|plz|omg|btw|k)\b/i;
  function serviceChecks(text, c) {
    var t = text.trim(), low = t.toLowerCase(), words = t.split(/\s+/).filter(Boolean);
    return [
      ["Starts with a greeting (Hello, Hi, Dear, or Good morning/afternoon)", /^(hello|hi|dear|good (morning|afternoon|evening))\b/i.test(t)],
      ["Uses the customer's name (" + c.from + ")", low.indexOf(c.from.toLowerCase().replace(/^(ms|mr|mrs)\.\s*/, "")) !== -1],
      [c.tone === "sorry" ? "Apologizes for the problem (sorry / apologize)" : "Thanks the customer (thank)", c.tone === "sorry" ? /sorry|apolog/.test(low) : /thank/.test(low)],
      ["Answers the question (" + c.keywords.map(function (g) { return g.join("/"); }).join(" and ") + ")", c.keywords.every(function (g) { return g.some(function (w) { return low.indexOf(w) !== -1; }); })],
      ["Ends politely (Sincerely, Thank you, Best, or Have a great day)", /(sincerely|thank you|thanks again|best( regards| wishes)?|have a (great|good|nice|wonderful))[\s\S]{0,60}$/i.test(t)],
      ["At least 40 words", words.length >= 40],
      ["No texting abbreviations (u, ur, lol, thx…)", !ABBR.test(t)],
      ["No ALL-CAPS shouting", !/\b[A-Z]{4,}\b/.test(t.replace(/\b(USA|ID)\b/g, ""))]
    ];
  }
  function runService(E, box, done) {
    var k = 0;
    function next() {
      if (k >= SERVICE.length) { done([{}]); return; }
      var c = SERVICE[k], t0 = 0;
      box.innerHTML = '<p class="kx-count">Customer ' + (k + 1) + " of " + SERVICE.length + '</p><div class="kx-msg"><b>From: ' + esc(c.from) + "</b><p>" + esc(c.msg) + '</p></div><details class="kx-hint"><summary>💡 Hint</summary>' + esc(c.hint) + "</details>" +
        '<textarea class="kx-ans" rows="7" aria-label="Type your reply" autocomplete="off"></textarea><p class="kx-small kx-live"></p><ul class="kx-svc"></ul><div class="ls-row"><button type="button" class="btn kx-check">Send reply</button></div><div class="kx-after"></div>';
      var ans = box.querySelector(".kx-ans"), list = box.querySelector(".kx-svc");
      ans.addEventListener("paste", function (e) { e.preventDefault(); });
      function paint() {
        var ch = serviceChecks(ans.value, c);
        list.innerHTML = ch.map(function (x) { return '<li class="' + (x[1] ? "ok" : "") + '">' + esc(x[0]) + "</li>"; }).join("");
        var sec = t0 ? (performance.now() - t0) / 1000 : 0, w = ans.value.trim().split(/\s+/).filter(Boolean).length;
        box.querySelector(".kx-live").textContent = w + " words" + (sec > 5 ? " • about " + Math.round(ans.value.length / 5 / (sec / 60)) + " WPM while writing" : "");
        return ch;
      }
      ans.addEventListener("input", function () { if (!t0) t0 = performance.now(); paint(); });
      box.querySelector(".kx-check").onclick = function () {
        var ch = paint(), ok = ch.every(function (x) { return x[1]; });
        if (!ok) { box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>💡 Almost! Some requirements are still unchecked.</h3></div>'; return; }
        var sec = (performance.now() - t0) / 1000;
        if (window.Academy && sec >= 2) Academy.recordTyping({ wpm: Math.round(ans.value.length / 5 / (sec / 60)), accuracy: 100, seconds: Math.round(sec), exercise: "Customer Service Typing" });
        box.querySelector(".kx-after").innerHTML = '<div class="kx-result"><h3>✅ Reply sent (pretend)!</h3><p class="kx-small">Every requirement passed. Before a real reply goes out, proofread it one more time.</p></div><div class="ls-row"><button type="button" class="btn kx-next">' + (k + 1 < SERVICE.length ? "Next customer →" : "See my results →") + "</button></div>";
        box.querySelector(".kx-next").onclick = function () { k++; next(); };
        box.querySelector(".kx-next").focus();
      };
      paint(); ans.focus();
    }
    next();
  }

  /* ---------- 12. championship ---------- */
  function medal(st) {
    if (!st || st.accuracy < 90) return "";
    return st.net >= 55 ? "💎 Diamond" : st.net >= 40 ? "🥇 Gold" : st.net >= 30 ? "🥈 Silver" : st.net >= 20 ? "🥉 Bronze" : "";
  }
  function runChampionship(E, box, done) {
    var rounds = [], k = 0;
    var before = window.Academy ? Academy.get().typing.history.filter(function (h) { return h.exercise === "Typing Championship"; }).reduce(function (b, h) { return h.accuracy >= 85 && h.wpm > b ? h.wpm : b; }, 0) : 0;
    function next() {
      if (k >= 3) {
        var best = rounds.slice().sort(function (a, b) { return b.net - a.net; })[0];
        box.innerHTML = '<div class="kx-result"><h3>🏆 Championship complete!</h3><div class="kx-nums">' + rounds.map(function (r, i) { return "<span><b>" + r.net + "</b>Round " + (i + 1) + " (" + r.accuracy + "%)</span>"; }).join("") + "</div>" +
          "<p>Best round: <b>" + best.net + " net WPM</b> with " + best.accuracy + "% accuracy. " + (medal(best) ? "Medal: <b>" + medal(best) + "</b>" : "Keep practicing to earn a medal!") + "</p>" +
          "<p>" + (before ? (best.net > before ? "🎉 New personal record! Your old best was " + before + " net WPM." : "Your personal record is still " + before + " net WPM. You'll get it next time!") : "This is your first championship, so it's your new record!") + "</p></div>";
        done(rounds);
        return;
      }
      box.innerHTML = '<p class="kx-count">Round ' + (k + 1) + ' of 3 • 1 minute</p><div class="kx-typer"></div><div class="kx-after"></div>';
      var t = Typer.create(box.querySelector(".kx-typer"), {
        text: E.items[k], seconds: 60,
        onFinish: function (st) {
          rounds.push(st); rec(st, "Typing Championship");
          box.querySelector(".kx-after").innerHTML = statCard(st, "Round " + (k + 1) + (medal(st) ? " • " + medal(st) : "")) + '<div class="ls-row"><button type="button" class="btn kx-next">' + (k < 2 ? "Next round →" : "See the results →") + "</button></div>";
          box.querySelector(".kx-next").onclick = function () { k++; next(); };
          box.querySelector(".kx-next").focus();
        }
      });
      setTimeout(function () { t.focus(); }, 50);
    }
    next();
  }

  /* ---------- the page ---------- */
  function start(id) {
    var E = EX.filter(function (x) { return x.id === id; })[0] || EX[0];
    var i = EX.indexOf(E), prev = EX[i - 1], next = EX[i + 1];
    document.title = "Exercise " + E.n + ": " + E.title + " | Keyboarding Center | Mr. Watford";
    document.body.setAttribute("data-academy-lesson", E.id);
    var root = document.getElementById("lesson");
    root.innerHTML =
      '<div class="panel ls-head"><p class="panel-head"><span class="ic" aria-hidden="true">⌨️</span> Keyboarding Center • Exercise ' + E.n + '</p><div class="panel-body"><p class="breadcrumb"><a href="index.html">← Keyboarding Center</a></p>' +
        "<h1>" + esc(E.title) + '</h1><p class="lead">' + esc(E.skill) + '.</p><p class="ls-meta"><span class="ls-chip lv' + E.level + '">Level ' + E.level + ": " + LV[E.level] + '</span><span class="ls-chip">⏱ About ' + E.minutes + ' min</span><span class="ls-chip">⭐ 30 XP</span><span class="ls-chip ls-status" id="kx-status"></span></p></div></div>' +
      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">🎯</span> Goal</h2><div class="panel-body"><p class="kx-goal"><b>' + esc(E.goal) + '</b></p><p>' + esc(E.how) + '</p>' +
        (E.kind === "passages" || E.kind === "championship" ? '<details class="kx-math"><summary>How are net WPM and accuracy calculated?</summary><p>A "word" is 5 characters, including spaces. <b>Gross WPM</b> = characters typed ÷ 5 ÷ minutes. <b>Net WPM</b> = gross WPM minus (mistakes still on the screen ÷ minutes). <b>Accuracy</b> = keys you pressed correctly ÷ all keys you pressed. Fixing a mistake with Backspace removes the net-WPM penalty, but the wrong key still counts against accuracy.</p></details>' : "") +
      '</div></section>' +
      '<section class="panel"><h2 class="panel-head"><span class="ic" aria-hidden="true">⌨️</span> ' + esc(E.title) + '</h2><div class="panel-body"><div class="kx-box"></div><div class="kx-summary" role="status" aria-live="polite"></div><div class="ls-row"><button type="button" class="btn ghost small kx-restart">↺ Start the whole exercise over</button></div></div></section>' +
      '<nav class="ls-lessons" aria-label="Other exercises">' + (prev ? '<a class="prev" href="exercise.html?e=' + prev.id + '"><small>← Previous</small>' + esc(prev.title) + "</a>" : "<span></span>") + (next ? '<a class="next" href="exercise.html?e=' + next.id + '"><small>Next →</small>' + esc(next.title) + "</a>" : "<span></span>") + "</nav>";
    function status() { var d = window.Academy && Academy.isDone(E.id), s = document.getElementById("kx-status"); s.textContent = d ? "✓ Completed" : "Not finished yet"; s.classList.toggle("done", !!d); }
    var box = root.querySelector(".kx-box"), sum = root.querySelector(".kx-summary");
    function finished(results) {
      var ok;
      if (E.kind === "dictation") ok = results.filter(function (r) { return r.score >= 80 && !r.shown; }).length >= 4;
      else if (E.kind === "dataentry") ok = results[0].pct >= 90;
      else if (E.kind === "championship") ok = results.length === 3 && results.every(function (r) { return r.accuracy >= 85; });
      else if (E.kind === "copyedit" || E.kind === "shortcuts" || E.kind === "service") ok = true;
      else ok = E.pass(results);
      var r = ok && window.Academy ? Academy.complete(E.id, { xp: 30, score: 100 }) : null;
      sum.innerHTML = ok ? '<div class="kx-pass">🎉 Goal met! ' + (r && r.xp ? "+" + r.xp + " XP. " : "") + (r && r.earned && r.earned.length ? "New badge: " + esc(r.earned.map(function (a) { return a.name; }).join(", ")) + ". " : "") + 'Exercise complete. See all your typing stats in the <a href="index.html">Keyboarding Center</a>.</div>'
                         : '<div class="kx-notyet">💡 Not quite at the goal yet: ' + esc(E.goal) + " Press <b>Start the whole exercise over</b> to try again. Every attempt still counts toward your typing history.</div>";
      status();
    }
    function run() {
      sum.innerHTML = "";
      var runner = { passages: runPassages, dictation: runDictation, copyedit: runCopyEdit, shortcuts: runShortcuts, dataentry: runDataEntry, service: runService, championship: runChampionship }[E.kind];
      runner(E, box, finished);
    }
    root.querySelector(".kx-restart").onclick = function () { if (window.speechSynthesis) window.speechSynthesis.cancel(); run(); };
    status(); run();
  }

  window.KeyEx = { list: EX, start: start, wordScore: wordScore, serviceChecks: serviceChecks, SERVICE: SERVICE, RECORDS: RECORDS };
})();
