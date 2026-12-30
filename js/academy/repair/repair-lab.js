/* Watford Tech Repair — runs one service ticket inside the shared lesson framework (js/academy/lesson.js).
   ticket.html?t=N calls RepairLab.start(N). The bench is saved in this browser ("rp-save-<ticket id>")
   so a reload keeps the repair in progress; "Start this activity over" or "Reset the bench" starts fresh.

   Technician evaluation (shown live and used for the score):
     fixed + verified        – all ticket goals checked off (required to finish)
     safe procedures         – no unsafe steps                (-15 each)
     careful with data       – no destructive steps           (-20 each)
     simple checks first     – looked/tried something simple before any big step (-10 if not)
     hints                   – -10 each
   Lowest possible score 30%. */
(function () {
  "use strict";
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  function evaluate(sim) {
    var log = sim.log.filter(function (e) { return e.a !== "sawDesktop"; });
    var unsafe = log.filter(function (e) { return e.kind === "unsafe"; }).length;
    var destructive = log.filter(function (e) { return e.kind === "destructive"; }).length;
    var firstBig = -1;
    for (var i = 0; i < log.length; i++) if (log[i].kind === "disruptive" || log[i].kind === "destructive") { firstBig = i; break; }
    var orderOk = firstBig === -1 || log.slice(0, firstBig).some(function (e) { return e.kind === "inspect" || e.kind === "simple" || e.kind === "software"; });
    return { unsafe: unsafe, destructive: destructive, orderOk: orderOk };
  }

  function mountTicket(el, api, t, ctx) {
    var KEY = "rp-save-" + t.id;
    var saved = !(ctx && ctx.restart) && store(KEY);
    if (!saved) store(KEY, null);
    var sim;
    try { sim = RepairSim.create(t.patch, saved || null); } catch (e) { sim = RepairSim.create(t.patch); }
    var hints = 0, finished = false, timer = 0, lastGoals = null;

    el.innerHTML = '<div class="rl-shell"><aside class="om-brief rl-brief" aria-label="Service ticket">' +
      '<p class="rl-tag">SERVICE TICKET #' + (1040 + t.n) + "</p><h3>" + esc(t.title) + '</h3><p class="om-client"><b>' + esc(t.customer) + "</b><br>" + esc(t.complaint) + "</p>" +
      '<p class="rl-h">System status</p><div class="rl-lights"></div>' +
      '<p class="rl-h">Repair checklist</p><ul class="om-goals" aria-live="polite"></ul>' +
      '<p class="rl-h">Technician evaluation</p><ul class="rl-eval"></ul>' +
      '<div class="om-btns"><button type="button" class="om-h">💡 Hint</button><button type="button" class="om-r">↺ Reset the bench</button></div>' +
      '<div class="om-hint" hidden></div><p class="om-score"></p></aside><div class="rl-bench"></div></div>';
    var bench = RepairBench.mount(el.querySelector(".rl-bench"), { sim: sim, ticket: t, onChange: changed });
    window.__repairLab = { sim: sim, bench: bench, ticket: t };   // test hook

    function score(ev) { return Math.max(30, 100 - hints * 10 - ev.unsafe * 15 - ev.destructive * 20 - (ev.orderOk ? 0 : 10)); }
    function paint() {
      var st = sim.status(), S = sim.s, ev = evaluate(sim);
      el.querySelector(".rl-lights").innerHTML = t.systems.map(function (k) { return '<span class="rl-light ' + (st[k] ? "ok" : "bad") + '">' + (st[k] ? "●" : "●") + " " + esc(RepairTickets.LABELS[k]) + "<b>" + (st[k] ? "OK" : "Problem") + "</b></span>"; }).join("");
      var res = t.goals.map(function (g) { try { return !!g.check(sim, st, S); } catch (e) { return false; } });
      el.querySelector(".om-goals").innerHTML = t.goals.map(function (g, i) { return '<li class="' + (res[i] ? "ok" : "") + '">' + esc(g.text) + "</li>"; }).join("");
      el.querySelector(".rl-eval").innerHTML =
        '<li class="' + (ev.unsafe ? "bad" : "ok") + '">Safe procedures' + (ev.unsafe ? ": " + ev.unsafe + " unsafe step" + (ev.unsafe > 1 ? "s" : "") : "") + "</li>" +
        '<li class="' + (ev.destructive ? "bad" : "ok") + '">Careful with customer data' + (ev.destructive ? ": " + ev.destructive + " risky step" + (ev.destructive > 1 ? "s" : "") : "") + "</li>" +
        '<li class="' + (ev.orderOk ? "ok" : "bad") + '">Simple checks before big steps</li>';
      el.querySelector(".om-score").textContent = "Hints used: " + hints + " • Score if you finish now: " + score(ev) + "%";
      if (ev.destructive && !finished && !res.every(Boolean)) api.feedback(false, "A risky step may have damaged the customer's data or computer. If the checklist can't be finished now, click <b>Start this activity over</b>. Real technicians avoid this by checking the simple things first.");
      if (res.every(Boolean) && !finished) {
        finished = true;
        var notes = [];
        if (ev.unsafe) notes.push(ev.unsafe + " unsafe step" + (ev.unsafe > 1 ? "s" : ""));
        if (ev.destructive) notes.push(ev.destructive + " risky step" + (ev.destructive > 1 ? "s" : ""));
        if (!ev.orderOk) notes.push("a big step before simple checks");
        api.feedback(true, "Repair complete and verified! " + (notes.length ? "Your score was lowered for " + notes.join(", ") + ". " : "Clean, safe work. ") + "Now fill out the technician report.");
        api.done(score(ev));
      }
      lastGoals = res;
    }
    function changed() {
      paint();
      clearTimeout(timer);
      timer = setTimeout(function () { store(KEY, sim.serialize()); }, 250);
    }
    el.querySelector(".om-h").addEventListener("click", function () {
      var hb = el.querySelector(".om-hint");
      hb.hidden = false;
      if (hints >= t.hints.length) { hb.textContent = "That's every hint! " + t.hints[t.hints.length - 1]; return; }
      hb.textContent = "Hint " + (hints + 1) + " of " + t.hints.length + ": " + t.hints[hints];
      hints++;
      paint();
    });
    el.querySelector(".om-r").addEventListener("click", function () {
      if (!confirm("Put the computer back the way the customer brought it in? Your repair steps will be undone.")) return;
      store(KEY, null);
      api.restart();
    });
    paint();
  }

  function start(n) {
    var t = RepairTickets.get(n), root = document.getElementById("lesson");
    if (!t) { root.innerHTML = '<div class="panel"><div class="panel-body"><h1>Ticket not found</h1><p><a href="index.html">Back to Watford Tech Repair</a></p></div></div>'; return; }
    document.title = "Ticket " + n + ": " + t.title + " | Watford Tech Repair | Mr. Watford";
    document.body.setAttribute("data-academy-lesson", t.id);
    var prev = RepairTickets.get(n - 1), next = RepairTickets.get(n + 1);
    AcademyLesson.start({
      id: t.id, dept: "Watford Tech Repair • Ticket " + n, title: t.title,
      level: t.level, minutes: t.minutes, xp: t.xp, passCheck: 67,
      back: { title: "Watford Tech Repair", url: "index.html" }, progressUrl: "../progress.html",
      prev: prev ? { title: "Ticket " + prev.n + ": " + prev.title, url: "ticket.html?t=" + prev.n } : null,
      next: next ? { title: "Ticket " + next.n + ": " + next.title, url: "ticket.html?t=" + next.n } : null,
      objectives: t.objectives, vocab: t.vocab, intro: t.intro,
      example: '<p class="ls-tip"><b>How repairs work:</b> inspect parts on the 🔧 Workbench, use the apps on the 🖥️ Computer screen, and grab spare parts from the 🧰 Toolbox. Your checklist ticks off as you fix things. You\'re graded on fixing <i>and</i> verifying the problem, working safely, protecting the customer\'s data, and checking simple things first. This is a pretend repair shop: never unplug or open real school computers.</p>',
      practice: [{ kind: n <= 3 ? "guided" : "challenge", title: "Repair the computer", intro: "Read the customer's complaint, diagnose the problem, fix it, and verify the fix.", mount: function (el, api, ctx) { mountTicket(el, api, t, ctx); } }],
      check: t.quiz.map(function (q) { return q; })
    });
    // Rename the skills check to "Technician report" (same framework, clearer for this department).
    var steps = document.querySelectorAll(".ls-step");
    if (steps[2]) steps[2].lastChild.textContent = " Technician report";
  }

  window.RepairLab = { start: start, evaluate: evaluate, mount: mountTicket };
})();
