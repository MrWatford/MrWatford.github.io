/* Watford OS Learning Lab — runs a mission inside the shared lesson framework (js/academy/lesson.js).
   mission.html?m=N builds the lesson from WatfordMissions; sandbox.html calls WatfordLab.sandbox().
   The pretend computer's state is saved in this browser (key "wos-save-<mission id>") so a reload
   doesn't lose work. "Reset computer" or "Start this activity over" puts it back to the start. */
(function () {
  "use strict";

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      if (val === null) localStorage.removeItem(key); else localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function freshFS(mission) {
    var fs = WatfordFS.create(mission.spec);
    if (mission.setup) mission.setup(fs);
    WatfordMissions.markOriginals(fs);
    fs.resetHistory();
    return fs;
  }

  function computer(holder, fs, opts) {
    holder.innerHTML = '<div class="om-pc"><button type="button" class="btn small om-exit">Exit full screen</button><div class="om-screen"></div></div>';
    var pc = holder.querySelector(".om-pc");
    var os = WatfordOS.mount(pc.querySelector(".om-screen"), { fs: fs, showExt: opts.showExt, onChange: opts.onChange });
    pc.querySelector(".om-exit").addEventListener("click", function () { full(false); });
    function full(on) {
      pc.classList.toggle("full", on);
      document.documentElement.style.overflow = on ? "hidden" : "";
      if (on) pc.querySelector(".om-exit").focus();
    }
    return { os: os, full: full, pc: pc };
  }

  /* ----- one mission, mounted as a lesson activity ----- */
  function mountMission(el, api, mission, ctx) {
    var KEY = "wos-save-" + mission.id;
    var fs, resumed = false;
    if (!(ctx && ctx.restart) && store(KEY)) {
      fs = WatfordFS.create({});
      resumed = fs.restoreState(store(KEY));
      if (!resumed) fs = freshFS(mission);
    } else {
      store(KEY, null);
      fs = freshFS(mission);
    }
    var H = WatfordMissions.helpers(fs);
    var hintsUsed = 0, finished = false, saveTimer = 0;

    el.innerHTML =
      '<div class="om-shell"><aside class="om-brief" aria-label="Mission checklist">' +
        "<h3>Mission " + mission.n + ": " + esc(mission.title) + '</h3><p class="om-client">' + esc(mission.client) + "</p>" +
        '<ul class="om-goals" aria-live="polite"></ul>' +
        '<div class="om-btns"><button type="button" class="om-h">💡 Hint</button><button type="button" class="om-r">↺ Reset computer</button><button type="button" class="om-f">⛶ Full screen</button></div>' +
        '<div class="om-hint" hidden></div><p class="om-score"></p>' +
      '</aside><div class="om-holder"></div></div>';
    var goalsEl = el.querySelector(".om-goals"), hintEl = el.querySelector(".om-hint"), scoreEl = el.querySelector(".om-score");
    var pcBox = computer(el.querySelector(".om-holder"), fs, { showExt: mission.showExt, onChange: changed });
    window.__wosLab = { fs: fs, os: pcBox.os, mission: mission };   // test hook

    function mistakes() {
      var keep = (mission.keep || []).map(function (k) { return k.toLowerCase(); });
      return fs.log.reduce(function (n, e) {
        if (e.op === "purge" && e.names.some(function (x) { return keep.indexOf(String(x).toLowerCase()) !== -1; })) n++;
        if (e.op === "rename" && e.extChanged) n++;
        return n;
      }, 0);
    }
    function score() { return Math.max(40, 100 - hintsUsed * 10 - mistakes() * 15); }
    var lastDone = {};
    function paint() {
      var results = mission.goals.map(function (g) { try { return !!g.check(fs, H); } catch (e) { return false; } });
      goalsEl.innerHTML = mission.goals.map(function (g, i) { return '<li class="' + (results[i] ? "ok" : "") + '">' + esc(g.text) + "</li>"; }).join("");
      var firstPaint = !Object.keys(lastDone).length;
      results.forEach(function (ok, i) {
        if (ok && !lastDone[i] && !finished && !firstPaint) pcBox.os.toast("✓ Goal done: " + mission.goals[i].text.replace(/\.$/, ""), "goal");
        lastDone[i] = ok;
      });
      var m = mistakes();
      scoreEl.textContent = "Hints used: " + hintsUsed + " • Mistakes: " + m + " • Score if you finish now: " + score() + "%";
      // A starting file is "lost" only if no copy of it exists anywhere (even renamed, or inside a deleted folder).
      var everything = fs.allFiles().concat(fs.allFiles(fs.TRASH));
      var lost = (mission.keep || []).filter(function (k) {
        k = k.toLowerCase();
        return !everything.some(function (n) { return n.name.toLowerCase() === k || String(n.orig || "").toLowerCase() === k; });
      });
      if (lost.length && !finished) api.feedback(false, "<b>" + esc(lost.join(", ")) + "</b> " + (lost.length > 1 ? "were" : "was") + " deleted forever, so this mission can't be finished. That's why it's important to check the Recycle Bin before emptying it! Click <b>Start this activity over</b> to try again.");
      if (results.every(Boolean) && !finished) {
        finished = true;
        api.feedback(true, "Mission complete! Every goal is checked off." + (m ? " (" + m + " mistake" + (m > 1 ? "s" : "") + " lowered your score a little. Deleting important files forever or changing extensions can cause real problems.)" : ""));
        api.done(score());
        pcBox.os.toast("🎉 Mission complete!", "goal");
      }
    }
    function changed() {
      paint();
      clearTimeout(saveTimer);
      saveTimer = setTimeout(function () { store(KEY, fs.serialize()); }, 250);
    }
    el.querySelector(".om-h").addEventListener("click", function () {
      if (hintsUsed >= mission.hints.length) { hintEl.hidden = false; hintEl.innerHTML = "That's every hint! " + esc(mission.hints[mission.hints.length - 1]); return; }
      hintEl.hidden = false;
      hintEl.textContent = "Hint " + (hintsUsed + 1) + " of " + mission.hints.length + ": " + mission.hints[hintsUsed];
      hintsUsed++;
      paint();
    });
    el.querySelector(".om-r").addEventListener("click", function () {
      if (!confirm("Put this pretend computer back the way it started? Your changes in this mission will be undone.")) return;
      store(KEY, null);
      api.restart();
    });
    el.querySelector(".om-f").addEventListener("click", function () { pcBox.full(true); });
    paint();
    if (resumed) pcBox.os.toast("Welcome back! Your pretend computer is just how you left it.");
    else pcBox.os.toast("Mission " + mission.n + ": " + mission.title);
  }

  /* ----- build the whole lesson page for mission N ----- */
  function startMission(n) {
    var mission = WatfordMissions.get(n);
    var root = document.getElementById("lesson");
    if (!mission) { root.innerHTML = '<div class="panel"><div class="panel-body"><h1>Mission not found</h1><p><a href="index.html">Back to the Watford OS Learning Lab</a></p></div></div>'; return; }
    document.title = "Mission " + n + ": " + mission.title + " | Watford OS Learning Lab | Mr. Watford";
    document.body.setAttribute("data-academy-lesson", mission.id);
    var prev = WatfordMissions.get(n - 1), next = WatfordMissions.get(n + 1);
    AcademyLesson.start({
      id: mission.id, dept: "Watford OS Learning Lab • Mission " + n, title: mission.title,
      level: mission.level, minutes: mission.minutes, xp: mission.xp, passCheck: 67,
      back: { title: "Watford OS Learning Lab", url: "index.html" }, progressUrl: "../progress.html",
      prev: prev ? { title: "Mission " + prev.n + ": " + prev.title, url: "mission.html?m=" + prev.n } : null,
      next: next ? { title: "Mission " + next.n + ": " + next.title, url: "mission.html?m=" + next.n } : null,
      objectives: mission.objectives, vocab: mission.vocab, intro: mission.intro,
      example: '<p class="ls-tip"><b>How missions work:</b> the checklist next to the pretend computer ticks off each goal the moment you do it. Hints are there if you need them (each one lowers your score a little). Nothing you do can harm your real computer, and <b>Ctrl+Z</b> or <b>Reset computer</b> fixes any mistake.</p>',
      practice: [{ kind: n <= 4 ? "guided" : "challenge", title: mission.title, intro: esc(mission.task), mount: function (el, api, ctx) { mountMission(el, api, mission, ctx); } }],
      check: mission.quiz
    });
  }

  /* ----- free-play sandbox ----- */
  function sandbox(el) {
    var KEY = "wos-save-sandbox";
    function make(useSaved) {
      var fs = WatfordFS.create({}), ok = useSaved && store(KEY) && fs.restoreState(store(KEY));
      if (!ok) fs = WatfordFS.create(WatfordMissions.SANDBOX);
      var t = 0;
      var box = computer(el.querySelector(".sb-holder"), fs, { showExt: true, onChange: function () { clearTimeout(t); t = setTimeout(function () { store(KEY, fs.serialize()); }, 300); } });
      box.os.toast(ok ? "Welcome back to the sandbox!" : "Welcome to the Watford OS sandbox. Explore!");
      document.querySelector(".sb-full").onclick = function () { box.full(true); };
    }
    document.querySelector(".sb-reset").addEventListener("click", function () {
      if (!confirm("Reset the sandbox computer to how it started?")) return;
      store(KEY, null); make(false);
    });
    make(true);
  }

  window.WatfordLab = { startMission: startMission, sandbox: sandbox, mountMission: mountMission };
})();
