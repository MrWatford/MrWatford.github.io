/* Technology Academy — Keyboarding Center typing engine (detailed stats).
   (The older Typing Classroom pages keep using js/typing-box.js; this engine is for the Keyboarding Center.)

   var t = Typer.create(el, { text, seconds, strict, onFinish(stats), onProgress(stats) })
     text     – the passage; "\n" means the student presses Enter
     seconds  – optional time limit (otherwise the student types the whole passage)
     strict   – true: a wrong key does NOT move ahead (it's counted as an error and must be fixed by typing the right key)
   stats = { gross, net, accuracy, seconds, typed, correct, incorrect, uncorrected, keys, errors,
             keyMisses: { expectedKey: count }, confusions: { "a→s": count }, complete }

   How the numbers are calculated (standard typing-test formulas):
     • A "word" = 5 characters (spaces and Enter count as characters).
     • Gross WPM = (characters typed ÷ 5) ÷ minutes.
     • Net WPM  = Gross WPM − (uncorrected errors ÷ minutes), never below 0.
       (Uncorrected errors = mistakes still on the screen at the end. Fixing a mistake with Backspace
        removes the penalty, but it still counts against accuracy.)
     • Accuracy = (keys pressed correctly ÷ all character keys pressed) × 100, rounded down.
   Pasting is blocked, and more than 2 new characters at once (autocomplete) is ignored. */
(function () {
  "use strict";
  function fmtTime(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function keyName(ch) { return ch === " " ? "space" : ch === "\n" ? "enter" : ch; }

  function create(el, o) {
    var text = String(o.text).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n");
    var limit = o.seconds || 0, strict = !!o.strict;
    el.innerHTML =
      '<div class="ty' + (strict ? " strict" : "") + '">' +
        '<div class="ty-stats" aria-live="off"><span><small>' + (limit ? "Time left" : "Time") + '</small><b class="ty-time">' + fmtTime(limit) + '</b></span><span><small>Net speed</small><b class="ty-net">0</b> WPM</span><span><small>Accuracy</small><b class="ty-acc">100</b>%</span><span><small>Progress</small><b class="ty-prog">0</b>%</span></div>' +
        '<div class="ty-area"><div class="ty-text" aria-hidden="true"></div>' +
        '<textarea class="ty-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type the passage here"></textarea>' +
        '<div class="ty-start">Click here and start typing.<br><small>The timer starts on your first key.' + (strict ? " Wrong keys won't move you forward." : "") + "</small></div></div>" +
        '<p class="ty-sr" aria-live="polite"></p></div>';
    var disp = el.querySelector(".ty-text"), input = el.querySelector(".ty-input"), startMsg = el.querySelector(".ty-start");
    var tEl = el.querySelector(".ty-time"), nEl = el.querySelector(".ty-net"), aEl = el.querySelector(".ty-acc"), pEl = el.querySelector(".ty-prog");
    el.querySelector(".ty-sr").textContent = "Passage: " + text.replace(/\n/g, " (new line) ");
    var spans = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < text.length; i++) {
      var s = document.createElement("span");
      if (text[i] === "\n") { s.textContent = "↵"; s.className = "nl"; frag.appendChild(s); frag.appendChild(document.createElement("br")); }
      else { s.textContent = text[i]; if (text[i] === " ") s.className = "sp"; frag.appendChild(s); }
      spans.push(s);
    }
    disp.appendChild(frag);

    var prev = "", t0 = 0, keys = 0, errors = 0, timer = 0, done = false, misses = {}, conf = {};
    function elapsed() { return t0 ? (performance.now() - t0) / 1000 : 0; }
    function stats() {
      var sec = limit ? Math.min(elapsed(), limit) : elapsed(), min = Math.max(sec, 1) / 60;
      var correct = 0;
      for (var i = 0; i < prev.length; i++) if (prev[i] === text[i]) correct++;
      var unc = prev.length - correct;
      var gross = sec >= 2 ? (prev.length / 5) / min : 0;
      var net = sec >= 2 ? Math.max(0, gross - unc / min) : 0;
      return { gross: Math.round(gross), net: Math.round(net), accuracy: keys ? Math.floor((keys - errors) / keys * 100) : 100, seconds: Math.round(sec),
               typed: prev.length, correct: correct, incorrect: unc, uncorrected: unc, keys: keys, errors: errors, total: text.length,
               keyMisses: Object.assign({}, misses), confusions: Object.assign({}, conf), complete: prev.length >= text.length };
    }
    function paint() {
      var st = stats();
      tEl.textContent = fmtTime(limit ? limit - elapsed() : elapsed());
      nEl.textContent = st.net; aEl.textContent = st.accuracy; pEl.textContent = Math.floor(prev.length / text.length * 100);
      if (o.onProgress) o.onProgress(st);
    }
    function mark(from, to) {
      for (var i = Math.max(0, from); i < Math.min(to, spans.length); i++) {
        var cls = text[i] === " " ? "sp" : text[i] === "\n" ? "nl" : "";
        if (i < prev.length) cls += prev[i] === text[i] ? " ok" : " bad";
        if (i === prev.length) cls += " cur";
        spans[i].className = cls.trim();
      }
    }
    function scroll() {
      var cur = spans[Math.min(prev.length, spans.length - 1)];
      var top = cur.offsetTop - disp.offsetTop;
      if (top > disp.scrollTop + disp.clientHeight - 40 || top < disp.scrollTop) disp.scrollTop = Math.max(0, top - 30);
    }
    function finish() {
      if (done) return;
      done = true; clearInterval(timer); input.disabled = true;
      el.querySelector(".ty").classList.add("done"); startMsg.hidden = true;
      paint();
      if (o.onFinish) o.onFinish(stats());
    }
    input.addEventListener("focus", function () { startMsg.hidden = true; el.querySelector(".ty").classList.add("focus"); });
    input.addEventListener("blur", function () { if (!done && !prev.length) startMsg.hidden = false; el.querySelector(".ty").classList.remove("focus"); });
    input.addEventListener("keydown", function (e) { if (e.key === "Tab") e.preventDefault(); });
    ["paste", "drop", "cut"].forEach(function (ev) { input.addEventListener(ev, function (e) { e.preventDefault(); }); });
    input.addEventListener("input", function () {
      if (done) return;
      var val = input.value.replace(/\r/g, "");
      if (val.length > text.length) val = val.slice(0, text.length);
      if (val.length - prev.length > 2) { input.value = prev; return; }
      if (!t0 && val.length) { t0 = performance.now(); timer = setInterval(function () { paint(); if (limit && elapsed() >= limit) finish(); }, 250); }
      if (val.length > prev.length && val.slice(0, prev.length) === prev) {
        for (var i = prev.length; i < val.length; i++) {
          keys++;
          if (val[i] !== text[i]) {
            errors++;
            var k = keyName(text[i]).toLowerCase();
            misses[k] = (misses[k] || 0) + 1;
            var pair = keyName(text[i]) + "→" + keyName(val[i]);
            conf[pair] = (conf[pair] || 0) + 1;
            if (strict) { val = val.slice(0, i); break; }
          }
        }
      } else if (val.length > prev.length) {
        // The student changed something in the middle; treat the new text as typed.
        keys += val.length - prev.length;
      }
      var old = prev.length;
      prev = val;
      if (input.value !== val) input.value = val;
      mark(Math.min(old, val.length) - 1, Math.max(old, val.length) + 2);
      scroll(); paint();
      if (prev.length >= text.length && (!strict || prev === text)) finish();
    });
    mark(0, 1);
    return { focus: function () { input.focus(); }, stats: stats, finish: finish };
  }

  window.Typer = { create: create, fmtTime: fmtTime };
})();
