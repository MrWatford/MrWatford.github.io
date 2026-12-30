/* Watford PC Building Lab — the workbench screen.
   PB.bench(host, { key, start, shelf:[part ids], goals:[{t, f(ctx)}], need, help, tabs, onWin }) -> { state(), power(), change(fn), restart() }
   Pick up a part (click or drag), then put it where it goes. All rules live in build.js. */
(function () {
  "use strict";
  var PB = window.PB, P = PB.parts;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function money(n) { return "$" + n.toLocaleString("en-US"); }
  var SHORT = { case: "Cases", board: "Motherboards", cpu: "Processors", cooler: "Cooling", ram: "Memory", storage: "Storage", gpu: "Graphics", psu: "Power", fan: "Fans", cables: "Cables" };
  var SLOT = { case: "case", board: "board", cpu: "cpu", cooler: "cpu", ram: "ram", gpu: "gpu", psu: "psu", fan: "fan" };
  function targets(it) {
    if (it.k === "paste") return ["cpu"];
    if (it.k === "cable") return it.id === "mon" ? ["p-mon-board", "p-mon-gpu"] : ["p-" + it.id];
    var p = P[it.id]; return [p.type === "storage" ? (p.bus === "M.2" ? "m2" : "bay") : SLOT[p.type]];
  }
  function nameOf(it) { return it.k === "paste" ? "thermal paste" : it.k === "cable" ? PB.cable(it.id).name : P[it.id].name; }

  /* the instruction manual: ticks itself off and points at the next step */
  PB.steps = function (s, on) {
    var u = s.cpu && P[s.cpu], a = [["case", "Put a case on the bench", s.case], ["board", "Install the motherboard", s.board], ["cpu", "Set the processor in its socket", s.cpu], ["cooler", "Put thermal paste on the processor", s.paste], ["cooler", "Attach the CPU cooler", s.cooler], ["ram", "Click memory into its slots", s.ram.length], ["storage", "Install a storage drive", s.storage.length]];
    if (s.gpu || (u && !u.igpu)) a.push(["gpu", "Install a graphics card", s.gpu]);
    a.push(["psu", "Slide in the power supply", s.psu]);
    var need = PB.needed(s), full = s.board && s.psu && s.cooler;
    if (full) need.forEach(function (id) { a.push(["cables", (id === "usb" || id === "mon" || id === "wall" ? "Plug in: " : "Connect: ") + PB.cable(id).name, PB.isOn(s, id)]); });
    else a.push(["cables", "Connect the cables", false]);
    a.push(["power", "Press Power and read the screen", on]);
    return a;
  };

  PB.bench = function (host, o) {
    var KEY = o.key ? "pb-save-" + o.key : null, s, undo = [], hold = null, sel = null, on = false, last = null, tab = "case", pane = o.goals || o.need ? "goals" : "manual", help = o.help !== false, won = false, count = { miss: 0, press: 0 };
    PB.defs();
    var shelf = o.shelf || PB.list.map(function (p) { return p.id; });
    var types = PB.TYPES.map(function (t) { return t[0]; }).filter(function (t) { return t === "cooler" || shelf.some(function (id) { return P[id].type === t; }); }).concat("cables");
    function fresh() { return PB.clean(o.start ? o.start() : PB.blank()); }
    function load() { try { var v = KEY && JSON.parse(localStorage.getItem(KEY)); return v ? PB.clean(v) : null; } catch (e) { return null; } }
    function save() { try { if (KEY) localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage full or blocked */ } }
    if (o.restart && KEY) try { localStorage.removeItem(KEY); } catch (e) { /* ok */ }
    s = load() || fresh();

    host.innerHTML = '<div class="pb"><div class="pb-bar"><button type="button" class="pb-b" data-a="undo">↶ Undo</button><button type="button" class="pb-b" data-a="help" aria-pressed="false">💡 Show me where</button><button type="button" class="pb-b" data-a="over">↺ Start over</button><span class="pb-sp"></span><span class="pb-cost" title="Pretend classroom prices"></span></div>' +
      '<div class="pb-body"><div class="pb-shelf"><div class="pb-tabs" role="group" aria-label="Parts shelf"></div><div class="pb-cards"></div></div>' +
      '<div class="pb-stage"><div class="pb-scene"></div><div class="pb-msg" role="status" aria-live="polite"></div></div>' +
      '<div class="pb-side"><div class="pb-mon"><div class="pb-screen" role="status" aria-live="polite" aria-label="Monitor" tabindex="0"></div><div class="pb-row"><div class="pb-leds" aria-hidden="true"></div><button type="button" class="pb-power" data-a="power">⏻ Power</button></div></div>' +
      '<div class="pb-st" role="tablist"></div><div class="pb-pane" role="tabpanel" tabindex="0"></div></div></div></div>';
    var $ = function (q) { return host.querySelector(q); }, scene = $(".pb-scene"), msg = $(".pb-msg"), cards = $(".pb-cards"), root = $(".pb");
    var panes = [].concat(o.goals || o.need ? [["goals", "To do"]] : [], [["manual", "Manual"]], o.noCheck ? [] : [["check", "Fit check"]], [["build", "My build"]]);
    if (o.tab) tab = o.tab;

    function say(html, kind) { msg.className = "pb-msg" + (kind ? " " + kind : ""); msg.innerHTML = "<span>" + html + "</span>"; }
    function ctx() { return { s: s, power: last, on: on, ok: !!(last && last.ok), t: PB.stats(s), has: function (id) { return PB.ids(s).indexOf(id) >= 0; }, all: PB.needed(s).filter(function (id) { return id !== "wall"; }).every(function (id) { return PB.isOn(s, id); }), count: count }; }
    function goals() {
      var c = ctx(), list = (o.goals || []).map(function (k) { var v = false; try { v = k.f(c); } catch (e) { v = false; } return { t: k.t, ok: v === true, why: typeof v === "string" ? v : "" }; });
      if (o.need) list = PB.meets(s, o.need).map(function (m) { return { t: m.text, ok: m.ok, why: m.ok || !s.case ? "" : "Now: " + m.have }; }).concat(list, [{ t: "Turns on and passes every test", ok: !!(on && last && last.ok), why: "" }]);
      return list;
    }

    /* ----- drawing the screen ----- */
    function drawScene() {
      var hot = hold && help ? targets(hold) : [];
      scene.innerHTML = PB.scene(s, { on: on && (!last || last.fans), glow: hot, sel: sel, ports: tab === "cables" || (hold && hold.k === "cable") });
    }
    function drawShelf() {
      $(".pb-tabs").innerHTML = types.map(function (t) { return '<button type="button" data-tab="' + t + '" aria-pressed="' + (t === tab) + '">' + SHORT[t] + "</button>"; }).join("");
      var h = "";
      if (tab === "cables") h = PB.CABLES.map(function (c) { var isOn = PB.isOn(s, c.id); return '<button type="button" class="pb-card cable' + (isOn ? " on" : "") + '" data-cable="' + c.id + '" aria-pressed="' + !!(hold && hold.id === c.id) + '"><span><b>' + (isOn ? "✓ " : "") + esc(c.name) + "</b><small>" + (isOn ? "Connected. Click to unplug it." : esc(c.tip)) + "</small></span></button>"; }).join("");
      else {
        if (tab === "cooler") h = '<button type="button" class="pb-card" data-paste="1" aria-pressed="' + !!(hold && hold.k === "paste") + '">' + PB.pic("paste") + "<span><b>Thermal paste <i>free</i></b><small>Goes on the processor before the cooler. Helps heat move out.</small></span></button>";
        h += shelf.filter(function (id) { return P[id].type === tab; }).map(function (id) { var p = P[id]; return '<button type="button" class="pb-card" data-part="' + id + '" aria-pressed="' + !!(hold && hold.id === id) + '">' + PB.pic(id) + "<span><b>" + esc(p.name) + " <i>" + money(p.price) + "</i></b><small>" + PB.facts(p).map(function (f) { return esc(f[0]) + ": <strong>" + esc(f[1]) + "</strong>"; }).join("<br>") + "</small></span></button>"; }).join("");
        if (!h) h = '<p style="padding:8px">Nothing on this shelf for this job.</p>';
      }
      cards.innerHTML = h;
    }
    function li(cls, a, b) { return '<li class="' + cls + '"><span>' + a + (b ? "<small>" + b + "</small>" : "") + "</span></li>"; }
    function drawPane() {
      $(".pb-st").innerHTML = panes.map(function (p) { return '<button type="button" role="tab" data-pane="' + p[0] + '" aria-selected="' + (p[0] === pane) + '">' + p[1] + "</button>"; }).join("");
      var h = "", el = $(".pb-pane");
      if (pane === "goals") h = "<h3>" + (o.need ? "What the customer needs" : "Your job") + '</h3><ul class="pb-list">' + goals().map(function (x) { return li(x.ok ? "ok" : "", x.t, x.ok ? "" : esc(x.why)); }).join("") + "</ul>";
      if (pane === "manual") { var nx = false; h = '<h3>Instruction manual</h3><ul class="pb-list">' + PB.steps(s, on && last && last.ok).map(function (x) { var c = x[2] ? "ok" : !nx ? (nx = true, "next") : ""; return li(c, esc(x[1]), c === "next" ? "Do this next." : ""); }).join("") + '</ul><p class="pb-n"><b>Safety:</b> unplug the wall cord before you touch anything inside. Never open a real power supply. This is a pretend computer. Don\'t open a school computer.</p>'; }
      if (pane === "check") h = '<h3>Do the parts work together?</h3><ul class="pb-list">' + PB.check(s).map(function (x) { return li(x.state === "wait" ? "" : x.state, "<b>" + x.name + "</b>", x.text); }).join("") + "</ul>";
      if (pane === "build") {
        var ids = PB.ids(s);
        h = "<h3>Parts in this computer</h3>" + (ids.length ? '<div class="pb-inv">' + ids.map(function (id) { return "<div><span><b>" + esc(P[id].name) + "</b> " + money(P[id].price) + '</span><button type="button" data-take="' + id + '" aria-label="Remove ' + esc(P[id].name) + '">Remove</button></div>'; }).join("") + (s.paste && !s.cooler ? '<div><span><b>Thermal paste</b></span><button type="button" data-take="paste" aria-label="Wipe off the thermal paste">Remove</button></div>' : "") + "</div>" : "<p>No parts yet.</p>") + '<div class="pb-total"><span>Total (pretend prices)</span><span>' + money(PB.cost(s)) + "</span></div>" +
          (s.cpu ? '<h3>What it\'s good for</h3><div class="pb-rate">' + PB.rate(s).map(function (r) { return "<span>" + r.task + '</span><b class="v' + r.v + '">' + ["Struggles", "Okay", "Great"][r.v] + "</b>"; }).join("") + '</div><p class="pb-n">These are simple classroom ratings, not real test scores.</p>' : "");
      }
      var y = el.scrollTop; el.innerHTML = h; el.scrollTop = y;
    }
    function drawMon() {
      var sc = $(".pb-screen"), r = on || last ? last : null;
      sc.className = "pb-screen" + (!r || !r.screen.length ? " off" : r.ok ? " good" : "");
      sc.textContent = !r ? "The computer is off. Press Power to try it." : r.screen.length ? r.screen.join("\n") : "(black screen)";
      $(".pb-leds").innerHTML = ["CPU", "DRAM", "VGA", "BOOT"].map(function (n) { return '<span class="' + (r && r.light === n ? "on" : "") + '">' + n + "</span>"; }).join("");
      var b = $(".pb-power"); b.classList.toggle("on", on); b.textContent = on ? "⏻ Turn off" : "⏻ Power";
    }
    function draw() {
      drawScene(); drawShelf(); drawPane(); drawMon();
      $('[data-a="undo"]').disabled = !undo.length; $('[data-a="help"]').setAttribute("aria-pressed", help);
      var c = $(".pb-cost"), n = PB.cost(s), lim = o.need && o.need.budget; c.textContent = lim ? money(n) + " of " + money(lim) : "Total " + money(n); c.classList.toggle("over", !!lim && n > lim);
    }
    function win() { var g = goals(); if (!won && g.length && g.every(function (x) { return x.ok; })) { won = true; if (o.onWin) o.onWin(ctx()); } }
    function changed() { on = false; last = null; save(); }

    /* ----- actions ----- */
    function snap() { undo.push(JSON.stringify(s)); if (undo.length > 40) undo.shift(); }
    function pick(it) {
      if (hold && hold.k === it.k && hold.id === it.id) { hold = null; say("Okay, you put it back on the shelf."); return draw(); }
      if (it.k === "cable" && PB.isOn(s, it.id)) return remove(it);
      sel = null; hold = it;
      /* no place for it yet? say why right away */
      var spots = targets(it), was = tab; if (it.k === "cable") tab = "cables";
      drawScene();
      if (!spots.some(function (t) { return host.querySelector('[data-slot="' + t + '"]'); })) { var r = it.k === "paste" ? PB.canPaste(s) : it.k === "cable" ? PB.canCable(s, it.id) : PB.can(s, it.id); hold = null; tab = was; say(r.ok ? "There is no place for that yet." : r.why, "no"); return draw(); }
      say("You picked up: <b>" + esc(nameOf(it)) + "</b>. " + (help ? "Click the green spot." : "Click where it goes."));
      draw();
    }
    function put(slot) {
      var it = hold; if (!it) return;
      if (targets(it).indexOf(slot) < 0) { count.miss++; say("That isn't where the " + esc(nameOf(it)) + " goes. " + (it.k === "cable" ? "It goes to the " + PB.cable(it.id).to + "." : help ? "Look for the green spot." : "Try again, or press Show me where."), "no"); return drawScene(); }
      if (it.k === "cable" && it.id === "mon") it = { k: "cable", id: "mon", where: slot === "p-mon-gpu" ? "gpu" : "board" };
      snap(); var r = PB.place(s, it); hold = null;
      if (!r.ok) { undo.pop(); count.miss++; say(r.why + (s.cables.wall && /Unplug/.test(r.why) ? ' <button type="button" class="pb-b" data-a="unplug">🔌 Unplug it</button>' : ""), "no"); return draw(); }
      changed(); say("✓ " + cap(nameOf(it)) + (it.k === "cable" ? " connected." : it.k === "paste" ? " applied. A small dot is plenty." : " installed."), "ok");
      if (it.k !== "cable") { var nx = PB.steps(s).filter(function (x) { return !x[2]; })[0]; if (nx && nx[0] !== "power" && types.indexOf(nx[0]) >= 0 && nx[0] !== tab) { tab = nx[0]; cards.scrollTop = 0; } }
      draw(); win();
    }
    function cap(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function remove(it) {
      snap(); var r = PB.take(s, it); sel = null; hold = null;
      if (!r.ok) { undo.pop(); say(r.why + (s.cables.wall ? ' <button type="button" class="pb-b" data-a="unplug">🔌 Unplug it</button>' : ""), "no"); return draw(); }
      changed(); say((it.k === "cable" ? cap(nameOf(it)) + " unplugged." : cap(nameOf(it)) + " went back to the shelf.") + (r.note ? " " + r.note : "")); draw(); win();
    }
    function look(slot) {
      var items = [];
      if (slot.indexOf("p-") === 0) { var id = slot.indexOf("p-mon") === 0 ? "mon" : slot.slice(2), isOn = id === "mon" ? s.mon === slot.slice(6) : PB.isOn(s, id); if (isOn) items = [{ k: "cable", id: id }]; else return say("This is where the <b>" + esc(PB.cable(id).name) + "</b> connects. Pick that cable from the shelf."); }
      else if (slot === "cpu") items = s.cooler ? [{ k: "part", id: s.cooler }] : s.cpu ? [{ k: "part", id: s.cpu }] : [];
      else if (slot === "ram") items = s.ram.map(function (i) { return { k: "part", id: i }; });
      else if (slot === "m2") items = PB.m2(s).map(function (i) { return { k: "part", id: i }; });
      else if (slot === "bay") items = PB.sata(s).map(function (i) { return { k: "part", id: i }; });
      else if (slot === "fan") items = s.fans ? [{ k: "part", id: "fan-120" }] : [];
      else if (s[slot]) items = [{ k: "part", id: s[slot] }];
      sel = slot;
      if (!items.length) { var t = { m2: "storage", bay: "storage" }[slot] || slot; if (types.indexOf(t) >= 0) tab = t; say(slot === "fan" ? "These fans came with the case. They pull in cool air." : "Nothing is here yet. Choose a part from the shelf."); return draw(); }
      msg.className = "pb-msg"; msg.innerHTML = "<span>" + items.map(function (it) { return "<b>" + esc(nameOf(it)) + "</b>" + (it.k === "part" ? ": " + PB.facts(P[it.id]).slice(0, 4).map(function (f) { return esc(f[0]) + " " + esc(f[1]); }).join(", ") : ""); }).join("<br>") + "</span>" + items.map(function (it) { return '<button type="button" class="pb-b" ' + (it.k === "cable" ? 'data-pull="' + it.id + '">Unplug' : 'data-take="' + it.id + '">Remove') + (items.length > 1 ? " " + esc(P[it.id].name) : "") + "</button>"; }).join("");
      drawScene();
    }
    function power() {
      if (on) { on = false; last = null; say("The computer is off."); return draw(); }
      hold = null; sel = null; count.press++; last = PB.power(s); on = last.fans || last.ok;
      say(last.ok ? "✓ <b>" + last.title + "</b> " + last.why : "<b>" + last.title + ".</b> " + (o.quiet ? "Read the screen and the warning lights. What is missing?" : last.why + " <b>Try this:</b> " + last.fix), last.ok ? "ok" : "no");
      draw(); win();
    }

    root.addEventListener("click", function (e) {
      var b = e.target.closest("button, [data-slot]"); if (!b) return;
      var d = b.dataset, a = d.a, y;
      if (d.slot) { if (hold) put(d.slot); else look(d.slot); return; }
      if (d.tab) { tab = d.tab; hold = null; cards.scrollTop = 0; draw(); return refocus('[data-tab="' + d.tab + '"]'); }
      if (d.pane) { pane = d.pane; drawPane(); $(".pb-pane").scrollTop = 0; return refocus('[data-pane="' + pane + '"]'); }
      if (d.part || d.cable || d.paste) { if (dragged) return; y = cards.scrollTop; pick(d.part ? { k: "part", id: d.part } : d.cable ? { k: "cable", id: d.cable } : { k: "paste" }); if (tab === (d.cable ? "cables" : tab)) cards.scrollTop = y; return refocus(hold ? (d.part ? '[data-part="' + d.part + '"]' : d.cable ? '[data-cable="' + d.cable + '"]' : "[data-paste]") : null); }
      if (d.take) return remove(d.take === "paste" ? { k: "paste" } : { k: "part", id: d.take });
      if (d.pull) return remove({ k: "cable", id: d.pull });
      if (a === "power") return power();
      if (a === "unplug") return remove({ k: "cable", id: "wall" });
      if (a === "help") { help = !help; draw(); return say(help ? "Green spots will show where a part goes." : "Green spots are off."); }
      if (a === "undo" && undo.length) { s = JSON.parse(undo.pop()); hold = null; sel = null; changed(); say("Undid your last change."); return draw(); }
      if (a === "over") { snap(); s = fresh(); hold = null; sel = null; tab = o.tab || types[0]; changed(); say("Started over. Press Undo if you didn't mean to."); return draw(); }
    });
    function refocus(q) { var el = q && host.querySelector(q); if (el) el.focus({ preventScroll: true }); }
    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && hold) { hold = null; say("Okay, you put it back."); draw(); }
      var t = e.target.closest("[data-slot]"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); var n = t.dataset.slot; if (hold) put(n); else look(n); var again = host.querySelector('[data-slot="' + n + '"]'); if (again) again.focus({ preventScroll: true }); }
    });

    /* drag and drop with a mouse (touch and keyboard use click, click) */
    var dragged = false;
    cards.addEventListener("pointerdown", function (e) {
      var b = e.target.closest(".pb-card"); dragged = false; if (!b || e.button || e.pointerType !== "mouse") return;
      var x0 = e.clientX, y0 = e.clientY, ghost = null, d = b.dataset, it = d.part ? { k: "part", id: d.part } : d.cable ? { k: "cable", id: d.cable } : { k: "paste" };
      function move(ev) {
        if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) { dragged = true; hold = null; pick(it); if (!hold) return end(); ghost = document.createElement("div"); ghost.className = "pb-ghost"; ghost.innerHTML = PB.pic(it.k === "cable" ? "cables" : it.k === "paste" ? "paste" : it.id); document.body.appendChild(ghost); }
        if (ghost) { ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px"; ev.preventDefault(); }
      }
      function end() { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); if (ghost) ghost.remove(); }
      function up(ev) { var g = ghost; end(); if (!g) return; if (ev.type === "pointerup") { var el = document.elementFromPoint(ev.clientX, ev.clientY), t = el && el.closest && el.closest("[data-slot]"); if (t && host.contains(t)) { put(t.dataset.slot); } else say("Drop it on the computer, or click the spot where it goes."); } setTimeout(function () { dragged = false; }, 0); }
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up);
    });

    var first = PB.steps(s).filter(function (x) { return !x[2]; })[0]; if (!o.tab && first && types.indexOf(first[0]) >= 0) tab = first[0];
    say(o.hello || "Pick a part from the shelf, then click where it goes."); draw();
    return { state: function () { return s; }, power: power, set: function (n) { s = PB.clean(n); changed(); draw(); win(); }, goals: goals, pick: pick, put: put, remove: remove };
  };
})();
