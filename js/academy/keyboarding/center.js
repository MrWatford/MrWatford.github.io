/* Keyboarding Center dashboard (typing/academy/keyboarding/index.html):
   personal bests, improvement, recent results, a keyboard heatmap of missed keys, most-confused keys,
   and the 12 exercise cards. Everything comes from the Progress Center data in this browser. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var SHIFT = { "!": "1", "@": "2", "#": "3", "$": "4", "%": "5", "^": "6", "&": "7", "*": "8", "(": "9", ")": "0", "_": "-", "+": "=", "{": "[", "}": "]", "|": "\\", ":": ";", "\"": "'", "<": ",", ">": ".", "?": "/", "~": "`" };
  var ROWS = [["`", "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="], ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p", "[", "]", "\\"], ["a", "s", "d", "f", "g", "h", "j", "k", "l", ";", "'", "enter"], ["z", "x", "c", "v", "b", "n", "m", ",", ".", "/"], ["space"]];
  var LV = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];

  // Speed used for records: true net WPM, or the classic speed test's score. Dictation/customer-service
  // writing speeds aren't net WPM, so they're left out of speed records (they still show in the history table).
  function speedOf(t) { return t.net != null ? t.net : /^speed test/i.test(t.exercise || "") ? t.wpm : null; }
  function baseKey(k) { k = String(k); if (k === "space" || k === "enter") return k; var l = k.toLowerCase(); return SHIFT[l] || l; }

  function render() {
    var A = window.Academy, d = A ? A.get() : { typing: { history: [], keyMisses: {}, confusions: {} } };
    var h = d.typing.history || [], misses = {};
    Object.keys(d.typing.keyMisses || {}).forEach(function (k) { var b = baseKey(k); misses[b] = (misses[b] || 0) + d.typing.keyMisses[k]; });
    var timed = h.filter(function (t) { return speedOf(t) != null; });
    var good = timed.filter(function (t) { return t.accuracy >= 80; });
    var bestNet = good.reduce(function (b, t) { return Math.max(b, speedOf(t)); }, 0);
    var bestGross = h.reduce(function (b, t) { return Math.max(b, t.gross || 0); }, 0);
    var last10 = h.slice(-10), avgAcc = last10.length ? Math.round(last10.reduce(function (s, t) { return s + t.accuracy; }, 0) / last10.length) : 0;
    var imp = "";
    if (timed.length >= 6) {
      var sp = function (a) { return a.reduce(function (s, t) { return s + speedOf(t); }, 0) / a.length; };
      var diff = Math.round(sp(timed.slice(-5)) - sp(timed.slice(0, 5)));
      imp = (diff >= 0 ? "+" : "") + diff;
    }
    document.getElementById("kc-stats").innerHTML =
      '<div class="pg-card"><b>' + (bestNet || "–") + "</b><small>best net WPM (80%+ accuracy)</small></div>" +
      '<div class="pg-card"><b>' + (bestGross || "–") + "</b><small>best gross WPM</small></div>" +
      '<div class="pg-card"><b>' + (last10.length ? avgAcc + "%" : "–") + "</b><small>average accuracy (last 10)</small></div>" +
      '<div class="pg-card"><b>' + (imp || "–") + '</b><small>' + (imp ? "WPM change: first 5 vs. last 5 results" : "improvement (after 6 results)") + "</small></div>";

    // chart of the last 20 results
    var last = timed.slice(-20), max = Math.max.apply(null, last.map(speedOf).concat([20]));
    document.getElementById("kc-chart").innerHTML = last.length
      ? '<div class="pg-chart" role="img" aria-label="Your last ' + last.length + ' typing speeds">' + last.map(function (t) { var v = speedOf(t); return '<span style="height:' + Math.max(4, v / max * 100) + '%" title="' + esc(t.exercise) + ": " + v + " WPM, " + t.accuracy + '%"></span>'; }).join("") + '</div><p class="kx-small">Each bar is one result (newest on the right). Point at a bar to see details.</p>'
      : '<p class="pg-empty">No typing results yet. Try an exercise below or the speed test!</p>';

    // heatmap
    var top = Math.max.apply(null, Object.keys(misses).map(function (k) { return misses[k]; }).concat([1]));
    document.getElementById("kc-heat").innerHTML = '<div class="kc-kb" role="img" aria-label="Keyboard heatmap of missed keys">' + ROWS.map(function (row, ri) {
      return '<div class="kc-row r' + ri + '">' + row.map(function (k) {
        var n = misses[k] || 0, a = n / top;
        var bg = n ? "rgba(217, 48, 37, " + (0.15 + a * 0.8).toFixed(2) + ")" : "#fff";
        return '<span class="kc-key' + (k.length > 1 ? " wide " + k : "") + '" style="background:' + bg + ";" + (a > 0.55 ? "color:#fff;" : "") + '" title="' + (n ? n + " miss" + (n === 1 ? "" : "es") : "no misses") + '">' + esc(k === "space" ? "space" : k === "enter" ? "enter" : k.toUpperCase()) + (n ? "<small>" + n + "</small>" : "") + "</span>";
      }).join("") + "</div>";
    }).join("") + '</div><p class="kx-small">Darker red = missed more often. Numbers show how many times. Symbols count on the key they share (for example, ! counts on 1).</p>';
    var tk = Object.keys(misses).sort(function (a, b) { return misses[b] - misses[a]; }).slice(0, 5);
    var conf = d.typing.confusions || {}, tc = Object.keys(conf).sort(function (a, b) { return conf[b] - conf[a]; }).slice(0, 5);
    document.getElementById("kc-trouble").innerHTML = (tk.length ? "<p><b>Keys to practice:</b> " + tk.map(function (k) { return "<kbd>" + esc(k) + "</kbd> (" + misses[k] + ")"; }).join(" ") + "</p>" : '<p class="pg-empty">No missed keys recorded yet. Exercises in the Keyboarding Center track every key.</p>') +
      (tc.length ? "<p><b>Keys you mix up:</b> " + tc.map(function (c) { var p = c.split("→"); return "typed <kbd>" + esc(p[1]) + "</kbd> instead of <kbd>" + esc(p[0]) + "</kbd> (" + conf[c] + "×)"; }).join(" • ") + "</p>" : "") +
      (tk.length ? '<p><a class="btn small" href="exercise.html?e=key-01">Practice with Accuracy Training →</a></p>' : "");

    // recent results
    var rec = h.slice(-8).reverse();
    document.getElementById("kc-recent").innerHTML = rec.length ? '<div class="ws-rubwrap"><table class="pg-table"><thead><tr><th>Date</th><th>Activity</th><th>Net</th><th>Gross</th><th>Accuracy</th><th>Time</th></tr></thead><tbody>' +
      rec.map(function (t) { return "<tr><td>" + esc(A.fmtDate(t.date) || "earlier") + "</td><td>" + esc(t.exercise) + "</td><td>" + (speedOf(t) != null ? speedOf(t) : "–") + "</td><td>" + (t.gross != null ? t.gross : "–") + "</td><td>" + t.accuracy + "%</td><td>" + (t.seconds ? t.seconds + " s" : "") + "</td></tr>"; }).join("") + "</tbody></table></div>" : '<p class="pg-empty">Your results will show up here.</p>';

    // exercises
    document.getElementById("kc-list").innerHTML = KeyEx.list.map(function (E) {
      var ok = A && A.isDone(E.id);
      return '<a class="om-card kc-card' + (ok ? " done" : "") + '" href="exercise.html?e=' + E.id + '">' + (ok ? '<span class="badge">✓ Done</span>' : "") + '<span class="n">EXERCISE ' + E.n + "</span><h3>" + esc(E.title) + "</h3><p>" + esc(E.skill) + '.</p><span class="ac-meta"><span class="ac-chip">Level ' + E.level + ": " + LV[E.level] + '</span><span class="ac-chip">⏱ ~' + E.minutes + " min</span></span></a>";
    }).join("");
    var n = KeyEx.list.filter(function (E) { return A && A.isDone(E.id); }).length;
    document.getElementById("kc-progress").textContent = n + " of 12 exercises done";
  }
  window.KeyCenter = { render: render, baseKey: baseKey };
  render();
  if (window.Academy) Academy.onChange(render);
})();
