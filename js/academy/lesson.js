/* Mr. Watford's Technology Academy — shared lesson framework.

   A lesson page loads departments.js, progress.js, and this file, then calls:

   AcademyLesson.start({
     id: "start-01", dept: "Start Here", title: "Parts of a Computer",
     level: 1, minutes: 15, xp: 50,
     objectives: ["..."], vocab: [["Term", "plain meaning"]],
     intro: "<p>html</p>", example: "<figure>html</figure>",
     practice: [
       { kind: "guided",    title: "...", intro: "...", mount: function (el, api) { ... } },
       { kind: "challenge", title: "...", intro: "...", mount: function (el, api) { ... } }
     ],
     check: [ { q: "...", choices: ["a", "b"], answer: 1, why: "..." } ],
     passCheck: 70,                      // % needed on the skills check
     back: { title, url }, prev: { title, url }, next: { title, url }
   });

   Inside mount(el, api, ctx):   (ctx.restart is true when the student chose "Start this activity over")
     api.done(score)          activity finished (score 0–100); unlocks the next stage
     api.feedback(ok, text)   green/red message explaining why
     api.hint(text)           shows a hint box (api.hint(null) hides it)
     api.restart()            re-builds the activity from scratch
   Stages: Learn → Guided practice → Challenge → Skills check → Results.
   The lesson only counts as complete when both activities are finished AND the skills check passes. */
(function () {
  "use strict";
  var LEVELS = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];

  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function start(L) {
    var root = document.getElementById("lesson");
    var stages = [{ key: "learn", label: "Learn" }];
    L.practice.forEach(function (p, i) { stages.push({ key: "p" + i, label: p.kind === "challenge" ? "Challenge" : "Guided practice", p: p }); });
    stages.push({ key: "check", label: "Skills check" }, { key: "results", label: "Results" });

    var state = { at: 0, unlocked: 0, scores: {}, checkScore: null };

    /* ----- header ----- */
    var head = h("div", "panel ls-head");
    head.innerHTML =
      '<p class="panel-head"><span class="ic" aria-hidden="true">🎓</span> Technology Academy • ' + esc(L.dept) + "</p>" +
      '<div class="panel-body">' +
        '<p class="breadcrumb"><a href="' + esc(L.back.url) + '">← ' + esc(L.back.title) + "</a></p>" +
        "<h1>" + esc(L.title) + "</h1>" +
        '<p class="ls-meta"><span class="ls-chip lv' + L.level + '">Level ' + L.level + ": " + LEVELS[L.level] + "</span>" +
        '<span class="ls-chip">⏱ About ' + L.minutes + " min</span>" +
        '<span class="ls-chip">⭐ ' + L.xp + " XP</span>" +
        '<span class="ls-chip ls-status" id="ls-status"></span></p>' +
      "</div>";
    root.appendChild(head);

    /* ----- stepper ----- */
    var nav = h("ol", "ls-steps");
    nav.setAttribute("aria-label", "Lesson stages");
    stages.forEach(function (s, i) {
      var li = h("li");
      var b = h("button", "ls-step", '<span class="n">' + (i + 1) + "</span> " + s.label);
      b.type = "button";
      b.addEventListener("click", function () { if (i <= state.unlocked) go(i); });
      li.appendChild(b);
      nav.appendChild(li);
      s.btn = b;
    });
    root.appendChild(nav);

    var stageBox = h("div", "ls-stage");
    stageBox.setAttribute("tabindex", "-1");
    root.appendChild(stageBox);

    var bottom = h("nav", "ls-lessons");
    bottom.setAttribute("aria-label", "Other lessons");
    bottom.innerHTML = (L.prev ? '<a class="prev" href="' + esc(L.prev.url) + '"><small>← Previous lesson</small>' + esc(L.prev.title) + "</a>" : "<span></span>") +
                       (L.next ? '<a class="next" href="' + esc(L.next.url) + '"><small>Next lesson →</small>' + esc(L.next.title) + "</a>" : "<span></span>");
    root.appendChild(bottom);

    function paintStatus() {
      var st = document.getElementById("ls-status");
      var done = window.Academy && Academy.isDone(L.id);
      st.textContent = done ? "✓ Completed" : "Not finished yet";
      st.classList.toggle("done", !!done);
      stages.forEach(function (s, i) {
        s.btn.disabled = i > state.unlocked;
        s.btn.classList.toggle("is-current", i === state.at);
        s.btn.classList.toggle("is-done", i < state.unlocked || (s.key === "results" && done));
        if (i === state.at) s.btn.setAttribute("aria-current", "step"); else s.btn.removeAttribute("aria-current");
      });
    }

    function unlock(i) { if (i > state.unlocked) state.unlocked = i; paintStatus(); }

    function nextButton(label, enabled) {
      var b = h("button", "btn ls-next", label + " →");
      b.type = "button";
      b.disabled = !enabled;
      b.addEventListener("click", function () { go(state.at + 1); });
      return b;
    }

    function go(i) {
      state.at = i;
      stageBox.innerHTML = "";
      var s = stages[i];
      if (s.key === "learn") renderLearn();
      else if (s.key === "check") renderCheck();
      else if (s.key === "results") renderResults();
      else renderPractice(s);
      paintStatus();
      stageBox.focus({ preventScroll: true });
      var top = nav.getBoundingClientRect().top + window.scrollY - 12;
      if (window.scrollY > top) window.scrollTo({ top: top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }

    /* ----- 1. Learn ----- */
    function renderLearn() {
      var p = h("section", "panel ls-panel");
      var vocab = L.vocab.map(function (v) { return "<div><dt>" + esc(v[0]) + "</dt><dd>" + esc(v[1]) + "</dd></div>"; }).join("");
      p.innerHTML =
        '<h2 class="panel-head"><span class="ic" aria-hidden="true">📘</span> Learn</h2>' +
        '<div class="panel-body">' +
          '<div class="ls-learn-top">' +
            '<div><h3>By the end of this lesson you can…</h3><ul class="ls-goals">' +
              L.objectives.map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul></div>" +
            '<div><h3>Words to know</h3><dl class="ls-vocab">' + vocab + "</dl></div>" +
          "</div>" +
          '<div class="ls-intro">' + L.intro + "</div>" +
          (L.example ? '<div class="ls-example">' + L.example + "</div>" : "") +
        "</div>";
      var row = h("div", "ls-row");
      var b = nextButton("I'm ready to practice", true);
      b.addEventListener("click", function () { unlock(1); }, true);
      row.appendChild(b);
      p.querySelector(".panel-body").appendChild(row);
      stageBox.appendChild(p);
    }

    /* ----- 2/3. Practice activities ----- */
    function renderPractice(s) {
      var idx = stages.indexOf(s);
      var p = h("section", "panel ls-panel " + (s.p.kind === "challenge" ? "ls-challenge" : "ls-guided"));
      p.innerHTML =
        '<h2 class="panel-head"><span class="ic" aria-hidden="true">' + (s.p.kind === "challenge" ? "🏁" : "🧭") + "</span> " +
          esc(s.label) + ": " + esc(s.p.title) + "</h2>" +
        '<div class="panel-body"><p class="ls-task">' + s.p.intro + '</p><div class="ls-activity"></div>' +
        '<div class="ls-feedback" role="status" aria-live="polite"></div><div class="ls-hint" hidden></div>' +
        '<div class="ls-row"></div></div>';
      stageBox.appendChild(p);
      var actEl = p.querySelector(".ls-activity"), fb = p.querySelector(".ls-feedback"), hint = p.querySelector(".ls-hint"),
          row = p.querySelector(".ls-row");
      var restartBtn = h("button", "btn ghost", "↺ Start this activity over");
      restartBtn.type = "button";
      var nb = nextButton(idx + 1 === stages.length - 2 ? "Go to the skills check" : "Next: " + stages[idx + 1].label, s.key in state.scores);
      row.appendChild(restartBtn);
      row.appendChild(nb);

      var api = {
        done: function (score) {
          var first = !(s.key in state.scores);
          var sc = Math.max(0, Math.min(100, Math.round(score)));
          state.scores[s.key] = first ? sc : Math.max(state.scores[s.key], sc);
          nb.disabled = false;
          unlock(idx + 1);
          nb.focus({ preventScroll: true });
        },
        feedback: function (ok, text) {
          fb.className = "ls-feedback " + (ok ? "ok" : "no");
          fb.innerHTML = (ok ? "✅ " : "💡 ") + text;
        },
        hint: function (text) { hint.hidden = !text; hint.innerHTML = text ? "<strong>Hint:</strong> " + text : ""; },   // api.hint(null) hides it
        restart: function () { build(true); }
      };
      function build(isRestart) {
        actEl.innerHTML = ""; fb.className = "ls-feedback"; fb.textContent = ""; hint.hidden = true;
        s.p.mount(actEl, api, { restart: !!isRestart });
      }
      restartBtn.addEventListener("click", function () { build(true); });
      build();
    }

    /* ----- 4. Skills check ----- */
    function renderCheck() {
      var p = h("section", "panel ls-panel");
      p.innerHTML = '<h2 class="panel-head"><span class="ic" aria-hidden="true">✅</span> Skills check</h2>' +
        '<div class="panel-body"><p class="ls-task">Answer each question. Your first answer counts, and you will see why right away. You need ' +
        (L.passCheck || 70) + '% to complete the lesson.</p><ol class="ls-quiz"></ol><div class="ls-row"></div></div>';
      stageBox.appendChild(p);
      var list = p.querySelector(".ls-quiz"), row = p.querySelector(".ls-row");
      state.recorded = false;
      var first = {}, answered = 0;
      var nb = nextButton("See my results", false);
      L.check.forEach(function (q, qi) {
        var li = h("li", "ls-q");
        li.innerHTML = '<p class="q">' + esc(q.q) + '</p><div class="ls-choices" role="group" aria-label="Choices for question ' + (qi + 1) + '"></div><p class="ls-why" hidden></p>';
        var box = li.querySelector(".ls-choices"), why = li.querySelector(".ls-why");
        q.choices.forEach(function (c, ci) {
          var b = h("button", "ls-choice", esc(c));
          b.type = "button";
          b.addEventListener("click", function () {
            var right = ci === q.answer;
            if (!(qi in first)) { first[qi] = right; answered++; }
            Array.prototype.forEach.call(box.children, function (x, xi) {
              x.classList.remove("picked-no");
              if (xi === q.answer && right) x.classList.add("picked-ok");
            });
            if (!right) b.classList.add("picked-no");
            why.hidden = false;
            why.className = "ls-why " + (right ? "ok" : "no");
            why.innerHTML = (right ? "✅ Correct. " : "Not quite. Try another answer. ") + esc(q.why);
            if (right) Array.prototype.forEach.call(box.children, function (x) { x.disabled = true; });
            if (answered === L.check.length) {
              var correct = Object.keys(first).filter(function (k) { return first[k]; }).length;
              state.checkScore = Math.round(correct / L.check.length * 100);
              nb.disabled = false;
              unlock(stages.length - 1);
            }
          });
          box.appendChild(b);
        });
        list.appendChild(li);
      });
      row.appendChild(nb);
    }

    /* ----- 5. Results ----- */
    function renderResults() {
      var p = h("section", "panel ls-panel ls-results");
      var practiceKeys = stages.filter(function (s) { return s.p; }).map(function (s) { return s.key; });
      var allPractice = practiceKeys.every(function (k) { return k in state.scores; });
      var pass = allPractice && state.checkScore != null && state.checkScore >= (L.passCheck || 70);
      var parts = practiceKeys.map(function (k) { return state.scores[k] || 0; });
      var practiceAvg = parts.reduce(function (a, b) { return a + b; }, 0) / Math.max(1, parts.length);
      var overall = Math.round(practiceAvg * 0.6 + (state.checkScore || 0) * 0.4);
      // Save once per finished skills check (opening Results again is not another try).
      if (!state.recorded && window.Academy) {
        state.result = pass ? Academy.complete(L.id, { score: overall, xp: L.xp }) : (Academy.attempt(L.id, overall), null);
        state.recorded = true;
      }
      var result = pass ? state.result : null;
      var rows = stages.filter(function (s) { return s.p; }).map(function (s) {
        return "<li><span>" + esc(s.label) + ": " + esc(s.p.title) + "</span><b>" + (state.scores[s.key] || 0) + "%</b></li>";
      }).join("") + "<li><span>Skills check</span><b>" + (state.checkScore || 0) + "%</b></li>";
      var msg;
      if (pass) {
        msg = "<h2>🎉 Lesson complete!</h2><p>Great work. Your overall score is <b>" + overall + "%</b>.</p>" +
          (result && result.xp ? '<p class="ls-xp">+' + result.xp + " XP earned</p>" : '<p class="ls-xp muted">XP for this lesson was already earned. Replaying is great practice, but it doesn\'t add more XP.</p>') +
          (result && result.earned.length ? '<p class="ls-badges">🏅 New achievement: ' + result.earned.map(function (a) { return esc(a.name); }).join(", ") + "</p>" : "");
      } else {
        msg = "<h2>Almost there!</h2><p>You need " + (L.passCheck || 70) + "% on the skills check to complete the lesson. You scored <b>" +
          (state.checkScore || 0) + "%</b>. Look back at the Learn section, then try the skills check again.</p>";
      }
      p.innerHTML = '<h2 class="panel-head"><span class="ic" aria-hidden="true">🏆</span> Results</h2><div class="panel-body">' + msg +
        '<ul class="ls-scores">' + rows + '</ul><p class="ls-saved">Saved in this browser only. See all your progress in the <a href="' +
        esc(L.progressUrl || "../progress.html") + '">Progress Center</a>.</p><div class="ls-row"></div></div>';
      var row = p.querySelector(".ls-row");
      var again = h("button", "btn ghost", pass ? "↺ Do the whole lesson again" : "↺ Retry the skills check");
      again.type = "button";
      again.addEventListener("click", function () {
        if (pass) { state.scores = {}; state.checkScore = null; state.unlocked = 0; go(0); }
        else { state.checkScore = null; go(stages.length - 2); }
      });
      var review = h("button", "btn ghost", "📘 Review the lesson");
      review.type = "button";
      review.addEventListener("click", function () { go(0); });
      row.appendChild(again);
      row.appendChild(review);
      if (pass && L.next) { var n = h("a", "btn", "Next lesson: " + esc(L.next.title) + " →"); n.href = L.next.url; row.appendChild(n); }
      else if (pass && L.back) { var bk = h("a", "btn", "Back to " + esc(L.back.title)); bk.href = L.back.url; row.appendChild(bk); }
      stageBox.appendChild(p);
      paintStatus();
    }

    go(0);
  }

  window.AcademyLesson = { start: start };
})();
