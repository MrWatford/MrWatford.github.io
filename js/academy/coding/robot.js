/* Coding Academy — Environment A: block coding with a robot.
   Uses Blockly (js/academy/lib/blockly, Apache 2.0) only as the drag-and-drop editor.
   Programs are NOT turned into JavaScript and run; this file reads the blocks and runs them itself,
   one step at a time, with a step limit, so a never-ending loop can't freeze the Chromebook.

   RobotCode.activity(el, api, level)   mounts one robot challenge inside a lesson (see lesson.js)
   level = {
     id, rows: ["#######", "#S..G.#"], dir: "E",     // # wall, . floor, S start, G goal, * gem
     layouts: [rows, rows],      // optional: program must work on EVERY layout (for if/else lessons)
     tools: ["move","left","right","repeat","until","if","ifelse","collect","set","change"],
     limit: 6,                   // optional: most blocks allowed (not counting the ▶ block)
     need: { gems: true, score: "score" },   // optional extra success rules
     starter: [["move"],["move"]] // optional starting program (or "broken" programs for debugging)
     task: "text shown above", hint: "text"
   } */
(function () {
  "use strict";
  var DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }, ORDER = ["N", "E", "S", "W"];
  var MAX_STEPS = 400;
  var defined = false;
  var NAMES = { move: "move forward", left: "turn left", right: "turn right", repeat: "repeat … times", until: "repeat until at goal", "if": "if …", ifelse: "if … else", collect: "pick up gem", set: "set variable", change: "change variable" };
  var TYPES = { move: "robot_move", left: "robot_left", right: "robot_right", repeat: "robot_repeat", until: "robot_until", "if": "robot_if", ifelse: "robot_ifelse", collect: "robot_collect", set: "robot_set", change: "robot_change" };

  function defineBlocks() {
    if (defined) return;
    defined = true;
    var C = [["path ahead", "path"], ["wall ahead", "wall"], ["gem here", "gem"]];
    Blockly.defineBlocksWithJsonArray([
      { type: "robot_move", message0: "move forward", previousStatement: null, nextStatement: null, colour: 215, tooltip: "Move one square forward." },
      { type: "robot_left", message0: "turn left ↺", previousStatement: null, nextStatement: null, colour: 215, tooltip: "Turn to face left. (The robot stays in the same square.)" },
      { type: "robot_right", message0: "turn right ↻", previousStatement: null, nextStatement: null, colour: 215, tooltip: "Turn to face right. (The robot stays in the same square.)" },
      { type: "robot_collect", message0: "pick up gem 💎", previousStatement: null, nextStatement: null, colour: 290, tooltip: "Pick up a gem if there's one in this square." },
      { type: "robot_repeat", message0: "repeat %1 times", args0: [{ type: "field_number", name: "N", value: 3, min: 1, max: 20, precision: 1 }], message1: "%1", args1: [{ type: "input_statement", name: "DO" }], previousStatement: null, nextStatement: null, colour: 35, tooltip: "Do the blocks inside this many times." },
      { type: "robot_until", message0: "repeat until at goal 🏁", message1: "%1", args1: [{ type: "input_statement", name: "DO" }], previousStatement: null, nextStatement: null, colour: 35, tooltip: "Keep doing the blocks inside until the robot reaches the goal." },
      { type: "robot_if", message0: "if %1", args0: [{ type: "field_dropdown", name: "C", options: C }], message1: "%1", args1: [{ type: "input_statement", name: "DO" }], previousStatement: null, nextStatement: null, colour: 140, tooltip: "Only do the blocks inside when this is true." },
      { type: "robot_ifelse", message0: "if %1", args0: [{ type: "field_dropdown", name: "C", options: C }], message1: "%1", args1: [{ type: "input_statement", name: "DO" }], message2: "else", message3: "%1", args3: [{ type: "input_statement", name: "ELSE" }], previousStatement: null, nextStatement: null, colour: 140, tooltip: "Do the top blocks when it's true, otherwise do the bottom blocks." },
      { type: "robot_set", message0: "set %1 to %2", args0: [{ type: "field_input", name: "V", text: "score" }, { type: "field_number", name: "N", value: 0, precision: 1 }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "Store a number in a variable." },
      { type: "robot_change", message0: "change %1 by %2", args0: [{ type: "field_input", name: "V", text: "score" }, { type: "field_number", name: "N", value: 1, precision: 1 }], previousStatement: null, nextStatement: null, colour: 0, tooltip: "Add to the number stored in a variable." }
    ]);
    Blockly.Blocks.robot_start = {
      init: function () {
        this.jsonInit({ message0: "▶ when Run is clicked", nextStatement: null, colour: 50, tooltip: "Your program starts here." });
        this.hat = "cap";
        this.setDeletable(false);
      }
    };
  }

  /* ---------- reading the blocks ---------- */
  function chain(block) {
    var out = [];
    while (block) { out.push(toAst(block)); block = block.getNextBlock(); }
    return out;
  }
  function toAst(b) {
    var t = b.type, n = { id: b.id, type: t };
    if (t === "robot_repeat") { n.n = Math.max(1, Math.min(20, Math.round(+b.getFieldValue("N") || 1))); n.body = chain(b.getInputTargetBlock("DO")); }
    else if (t === "robot_until") n.body = chain(b.getInputTargetBlock("DO"));
    else if (t === "robot_if") { n.cond = b.getFieldValue("C"); n.body = chain(b.getInputTargetBlock("DO")); }
    else if (t === "robot_ifelse") { n.cond = b.getFieldValue("C"); n.body = chain(b.getInputTargetBlock("DO")); n.elseBody = chain(b.getInputTargetBlock("ELSE")); }
    else if (t === "robot_set" || t === "robot_change") { n.v = String(b.getFieldValue("V") || "").trim() || "score"; n.n = +b.getFieldValue("N") || 0; }
    return n;
  }
  function countBlocks(ws) { return ws.getAllBlocks(false).filter(function (b) { return b.type !== "robot_start" && b.getRootBlock().type === "robot_start"; }).length; }

  /* ---------- the world ---------- */
  function parse(rows, dir) {
    var w = { rows: rows.length, cols: rows[0].length, walls: {}, gems: {}, start: null, goal: null, dir: dir || "E" };
    rows.forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        var k = c + "," + r;
        if (ch === "#") w.walls[k] = true;
        if (ch === "*") w.gems[k] = true;
        if (ch === "S") w.start = [c, r];
        if (ch === "G") w.goal = [c, r];
      });
    });
    return w;
  }
  function freshState(w) { return { x: w.start[0], y: w.start[1], dir: w.dir, gems: Object.assign({}, w.gems), got: 0, vars: {}, steps: 0, crashed: false, err: "" }; }
  function ahead(w, s) { var d = DIRS[s.dir]; return [s.x + d[0], s.y + d[1]]; }
  function blocked(w, x, y) { return x < 0 || y < 0 || x >= w.cols || y >= w.rows || w.walls[x + "," + y]; }
  function test(w, s, cond) {
    var a = ahead(w, s);
    if (cond === "path") return !blocked(w, a[0], a[1]);
    if (cond === "wall") return !!blocked(w, a[0], a[1]);
    if (cond === "gem") return !!s.gems[s.x + "," + s.y];
    if (cond === "goal") return s.x === w.goal[0] && s.y === w.goal[1];
    return false;
  }

  /* Runs the program and returns a list of frames (one per action) for the animation. */
  function run(w, prog) {
    var s = freshState(w), frames = [];
    function snap(id, note) { frames.push({ id: id, x: s.x, y: s.y, dir: s.dir, gems: Object.assign({}, s.gems), got: s.got, vars: Object.assign({}, s.vars), note: note || "" }); }
    function tick() { s.steps++; if (s.steps > MAX_STEPS) { s.err = "loop"; throw 0; } }
    function exec(list) {
      for (var i = 0; i < list.length; i++) {
        var n = list[i];
        if (s.crashed) return;
        switch (n.type) {
          case "robot_move":
            tick();
            var a = ahead(w, s);
            if (blocked(w, a[0], a[1])) { s.crashed = true; snap(n.id, "bump"); return; }
            s.x = a[0]; s.y = a[1]; snap(n.id); break;
          case "robot_left": tick(); s.dir = ORDER[(ORDER.indexOf(s.dir) + 3) % 4]; snap(n.id); break;
          case "robot_right": tick(); s.dir = ORDER[(ORDER.indexOf(s.dir) + 1) % 4]; snap(n.id); break;
          case "robot_collect":
            tick();
            var k = s.x + "," + s.y;
            if (s.gems[k]) { delete s.gems[k]; s.got++; snap(n.id, "gem"); } else snap(n.id, "nogem");
            break;
          case "robot_repeat": for (var r = 0; r < n.n; r++) { tick(); exec(n.body); if (s.crashed) return; } break;
          case "robot_until": while (!test(w, s, "goal")) { tick(); exec(n.body); if (s.crashed) return; } break;
          case "robot_if": tick(); if (test(w, s, n.cond)) exec(n.body); break;
          case "robot_ifelse": tick(); if (test(w, s, n.cond)) exec(n.body); else exec(n.elseBody); break;
          case "robot_set": tick(); s.vars[n.v] = n.n; snap(n.id, "var"); break;
          case "robot_change": tick(); s.vars[n.v] = (s.vars[n.v] || 0) + n.n; snap(n.id, "var"); break;
        }
      }
    }
    snap(null);
    try { exec(prog); } catch (e) { if (e !== 0) throw e; }
    return { frames: frames, s: s, atGoal: test(w, s, "goal") };
  }

  /* ---------- drawing ---------- */
  var CELL = 56;
  function robotSvg(dir) {
    var rot = { N: -90, E: 0, S: 90, W: 180 }[dir];
    return '<g class="rb-bot" transform="rotate(' + rot + ')">' +
      '<rect x="-19" y="-17" width="38" height="34" rx="9" fill="#2f6fc4" stroke="#163d6e" stroke-width="2"/>' +
      '<rect x="-13" y="-11" width="22" height="16" rx="5" fill="#d9ecff"/><circle cx="3" cy="-3" r="4" fill="#13233a"/><circle cx="4.4" cy="-4.3" r="1.3" fill="#fff"/>' +
      '<path d="M19 -6 L27 0 L19 6 Z" fill="#f5c431" stroke="#9a7b10" stroke-width="1.5"/>' +
      '<rect x="-16" y="-23" width="10" height="6" rx="2" fill="#163d6e"/><rect x="-16" y="17" width="10" height="6" rx="2" fill="#163d6e"/>' +
      '<line x1="-10" y1="-17" x2="-14" y2="-27" stroke="#163d6e" stroke-width="2"/><circle cx="-14" cy="-28" r="3" fill="#ff5a4f"/></g>';
  }
  function drawWorld(w, f, bump) {
    var W = w.cols * CELL, H = w.rows * CELL, out = '<svg class="rb-world" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Robot world">';
    for (var r = 0; r < w.rows; r++) for (var c = 0; c < w.cols; c++) {
      var k = c + "," + r, x = c * CELL, y = r * CELL;
      if (w.walls[k]) out += '<rect x="' + x + '" y="' + y + '" width="' + CELL + '" height="' + CELL + '" fill="#5b6575"/><path d="M' + x + " " + (y + 18) + "h" + CELL + "M" + x + " " + (y + 38) + "h" + CELL + "M" + (x + 28) + " " + y + "v18M" + (x + 14) + " " + (y + 18) + "v20M" + (x + 42) + " " + (y + 18) + "v20M" + (x + 28) + " " + (y + 38) + 'v18" stroke="#4a5363" stroke-width="2"/>';
      else out += '<rect x="' + x + '" y="' + y + '" width="' + CELL + '" height="' + CELL + '" fill="' + ((r + c) % 2 ? "#eef4ec" : "#e4eee1") + '"/>';
    }
    var g = w.goal;
    out += '<g transform="translate(' + (g[0] * CELL + 14) + " " + (g[1] * CELL + 8) + ')"><rect x="0" y="0" width="3" height="40" fill="#444"/><path d="M3 2h22l-6 7 6 7H3z" fill="#2e9d5b"/><ellipse cx="2" cy="40" rx="9" ry="3" fill="#00000022"/></g>';
    Object.keys(f.gems).forEach(function (k) { var p = k.split(","), x = p[0] * CELL + 28, y = p[1] * CELL + 30; out += '<path d="M' + (x - 11) + " " + (y - 4) + "l5 -7h12l5 7-11 13z" + '" fill="#b05cff" stroke="#6a2bb0" stroke-width="1.5"/><path d="M' + (x - 11) + " " + (y - 4) + "h22" + '" stroke="#e6ccff" stroke-width="1.5"/>'; });
    out += '<g transform="translate(' + (f.x * CELL + 28) + " " + (f.y * CELL + 28) + ')"' + (bump ? ' class="rb-bump"' : "") + ">" + robotSvg(f.dir) + "</g>";
    return out + "</svg>";
  }

  /* ---------- the activity ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }

  function activity(el, api, level, ctx) {
    defineBlocks();
    var KEY = "code-ws-" + level.id;
    var worlds = (level.layouts || [level.rows]).map(function (rows) { return parse(rows, level.dir); });
    var shown = 0, timer = 0, fails = 0, hintsUsed = 0, finished = false;
    var tools = level.tools || ["move", "left", "right"];

    el.innerHTML =
      '<div class="rb">' +
        '<div class="rb-left"><div class="rb-ws" aria-label="Block workspace: drag blocks from the left into your program"></div>' +
          '<details class="rb-kb"><summary>⌨️ Build with buttons instead of dragging</summary><p class="rb-small">Each button adds a block to the end of your program.</p><div class="rb-kbtns"></div>' +
          '<label class="rb-small"><input type="checkbox" class="rb-inside"> Put new blocks <b>inside</b> the last repeat / if block</label>' +
          '<div class="rb-kbtns"><button type="button" class="rb-b" data-k="undo">↶ Remove last block</button><button type="button" class="rb-b" data-k="clear">🗑 Clear program</button></div></details>' +
        '</div>' +
        '<div class="rb-right"><div class="rb-tabs"></div><div class="rb-stage"></div>' +
          '<div class="rb-ctrl"><button type="button" class="rb-b rb-go">▶ Run</button><button type="button" class="rb-b stop" disabled>■ Stop</button><button type="button" class="rb-b reset">↺ Reset robot</button>' +
          '<label class="rb-small">Speed <input type="range" class="rb-speed" min="1" max="5" value="3"></label></div>' +
          '<p class="rb-vars" aria-live="polite"></p><p class="rb-count"></p>' +
          (level.hint ? '<button type="button" class="rb-b rb-hint">💡 Hint</button>' : "") +
        "</div>" +
      "</div>";
    var wsEl = el.querySelector(".rb-ws"), stage = el.querySelector(".rb-stage"), varsEl = el.querySelector(".rb-vars"), countEl = el.querySelector(".rb-count");
    var go = el.querySelector(".rb-go"), stop = el.querySelector(".stop");

    var toolbox = { kind: "flyoutToolbox", contents: tools.map(function (t) { return { kind: "block", type: TYPES[t] }; }) };
    var ws = Blockly.inject(wsEl, {
      toolbox: toolbox, media: (window.ACADEMY_LIB || "../../../js/academy/lib/") + "blockly/media/", sounds: false,
      trashcan: true, renderer: "zelos", zoom: { controls: true, startScale: 0.85, wheel: false }, move: { scrollbars: true, drag: true, wheel: true },
      maxInstances: { robot_start: 1 }
    });
    // Load saved program, a starter program, or just the ▶ block.
    var saved = !(ctx && ctx.restart) && store(KEY);
    if (ctx && ctx.restart) store(KEY, null);
    function startBlock() { return ws.getTopBlocks(false).filter(function (b) { return b.type === "robot_start"; })[0]; }
    function addAfter(type, parent, inside) {
      var b = ws.newBlock(type); b.initSvg(); b.render();
      if (inside) {
        var inp = parent.getInput("DO"), last = inp.connection.targetBlock();
        if (!last) inp.connection.connect(b.previousConnection);
        else { while (last.getNextBlock()) last = last.getNextBlock(); last.nextConnection.connect(b.previousConnection); }
      } else parent.nextConnection.connect(b.previousConnection);
      return b;
    }
    function freshProgram() {
      ws.clear();
      var st = ws.newBlock("robot_start"); st.initSvg(); st.render(); st.moveBy(20, 20);
      if (level.starter) {
        var cur = st;
        level.starter.forEach(function (item) { cur = buildOne(item, cur, false); });
      }
    }
    // Builds [type, arg, arg2] items; items may have .body / .elseBody arrays.
    function buildOne(item, parent, inside, input) {
      var b = ws.newBlock(TYPES[item[0]]); b.initSvg();
      if (item[0] === "repeat" && item[1] != null) b.setFieldValue(String(item[1]), "N");
      if ((item[0] === "if" || item[0] === "ifelse") && item[1]) b.setFieldValue(item[1], "C");
      if ((item[0] === "set" || item[0] === "change") && item[1] != null) { b.setFieldValue(item[1], "V"); b.setFieldValue(String(item[2]), "N"); }
      b.render();
      if (inside) parent.getInput(input).connection.connect(b.previousConnection);
      else parent.nextConnection.connect(b.previousConnection);
      if (item.body) { var c = null; item.body.forEach(function (x, i) { c = i === 0 ? buildOne(x, b, true, "DO") : buildOne(x, c, false); }); }
      if (item.elseBody) { var e = null; item.elseBody.forEach(function (x, i) { e = i === 0 ? buildOne(x, b, true, "ELSE") : buildOne(x, e, false); }); }
      return b;
    }
    if (saved) { try { Blockly.serialization.workspaces.load(JSON.parse(saved), ws); } catch (e) { freshProgram(); } if (!startBlock()) freshProgram(); }
    else freshProgram();

    function paintCount() {
      var n = countBlocks(ws);
      countEl.textContent = "Blocks in your program: " + n + (level.limit ? " (goal: " + level.limit + " or fewer)" : "");
      countEl.classList.toggle("over", !!(level.limit && n > level.limit));
    }
    ws.addChangeListener(function (e) {
      if (e.isUiEvent) return;
      paintCount();
      try { store(KEY, JSON.stringify(Blockly.serialization.workspaces.save(ws))); } catch (x) {}
    });

    // world tabs (several layouts)
    var tabs = el.querySelector(".rb-tabs");
    if (worlds.length > 1) {
      tabs.innerHTML = worlds.map(function (w, i) { return '<button type="button" class="rb-tab' + (i ? "" : " on") + '" data-w="' + i + '">Maze ' + (i + 1) + "</button>"; }).join("") + '<span class="rb-small">Your program must work in every maze.</span>';
      tabs.addEventListener("click", function (e) { var b = e.target.closest("[data-w]"); if (!b) return; halt(); shown = +b.dataset.w; tabs.querySelectorAll(".rb-tab").forEach(function (x, i) { x.classList.toggle("on", i === shown); }); show(freshFrame(shown)); });
    }
    function freshFrame(i) { var s = freshState(worlds[i]); return { x: s.x, y: s.y, dir: s.dir, gems: s.gems, got: 0, vars: {} }; }
    function show(f, bump) {
      stage.innerHTML = drawWorld(worlds[shown], f, bump);
      var vs = Object.keys(f.vars || {});
      varsEl.innerHTML = (Object.keys(worlds[shown].gems).length ? "💎 Gems picked up: <b>" + f.got + "</b> of " + Object.keys(worlds[shown].gems).length : "") +
        (vs.length ? (Object.keys(worlds[shown].gems).length ? " • " : "") + "Variables: " + vs.map(function (k) { return "<b>" + esc(k) + "</b> = " + f.vars[k]; }).join(", ") : "");
    }
    function halt() { clearInterval(timer); timer = 0; go.disabled = false; stop.disabled = true; ws.highlightBlock(null); }

    function program() { var st = startBlock(); return st ? chain(st.getNextBlock()) : []; }
    function judge(res, w) {
      if (res.s.err === "loop") return "Your program ran " + MAX_STEPS + " steps without finishing. Is there a loop that never ends? (For example, \"repeat until at goal\" with nothing inside that moves the robot.)";
      if (res.s.crashed) return "Bump! The robot ran into a wall. Watch where it stopped, then fix the block that sent it there.";
      if (!res.atGoal) return "The program finished, but the robot isn't on the goal flag yet. What else does it need to do?";
      if (level.need && level.need.gems && Object.keys(res.s.gems).length) return "The robot reached the goal but left " + Object.keys(res.s.gems).length + " gem" + (Object.keys(res.s.gems).length > 1 ? "s" : "") + " behind. Use \"pick up gem\" on each gem square.";
      if (level.need && level.need.score) {
        var v = res.s.vars[level.need.score];
        if (v === undefined) return "Use a variable named \"" + level.need.score + "\" to count the gems: set it to 0 at the start, and change it by 1 for each gem.";
        if (v !== res.s.got) return "Your variable \"" + level.need.score + "\" says " + v + ", but the robot picked up " + res.s.got + " gems. Make the count match.";
      }
      return "";
    }

    go.addEventListener("click", function () {
      halt();
      var prog = program();
      if (!prog.length) { api.feedback(false, "Your program is empty. Snap some blocks under the ▶ block first."); return; }
      // Run on every maze first (instantly) to decide pass/fail; animate the one that's showing (or the first that fails).
      var results = worlds.map(function (w) { return run(w, prog); });
      var problems = results.map(function (r, i) { return judge(r, worlds[i]); });
      var firstBad = problems.findIndex(function (p) { return !!p; });
      if (firstBad !== -1 && worlds.length > 1) { shown = firstBad; tabs.querySelectorAll(".rb-tab").forEach(function (x, i) { x.classList.toggle("on", i === shown); }); }
      var frames = results[shown].frames, i = 0;
      go.disabled = true; stop.disabled = false;
      var speed = [0, 650, 450, 300, 170, 80][+el.querySelector(".rb-speed").value];
      timer = setInterval(function () {
        var f = frames[i];
        if (!f) {
          halt();
          var n = countBlocks(ws);
          if (firstBad === -1) {
            if (level.limit && n > level.limit) { fails++; api.feedback(false, "It works! Now make it shorter: use " + level.limit + " blocks or fewer. (You used " + n + ".) Hint: a <b>repeat</b> block can replace blocks that are the same."); return; }
            api.feedback(true, worlds.length > 1 ? "Your program solved every maze! That's the power of if/else: one program that reacts to what it finds." : "The robot made it! 🎉");
            if (!finished) { finished = true; api.done(Math.max(60, 100 - fails * 5 - hintsUsed * 10)); }
          } else {
            fails++;
            api.feedback(false, (worlds.length > 1 ? "Maze " + (firstBad + 1) + ": " : "") + problems[firstBad]);
          }
          return;
        }
        ws.highlightBlock(f.id);
        show(f, f.note === "bump");
        i++;
      }, speed);
    });
    stop.addEventListener("click", function () { halt(); api.feedback(false, "Stopped. Press Reset to put the robot back."); });
    el.querySelector(".reset").addEventListener("click", function () { halt(); show(freshFrame(shown)); });
    var hb = el.querySelector(".rb-hint");
    if (hb) hb.addEventListener("click", function () { hintsUsed = 1; api.hint(level.hint); });

    // keyboard / button building
    var kb = el.querySelectorAll(".rb-kbtns")[0];
    kb.innerHTML = tools.map(function (t) { return '<button type="button" class="rb-b" data-add="' + t + '">+ ' + NAMES[t] + "</button>"; }).join("");
    el.querySelector(".rb-kb").addEventListener("click", function (e) {
      var b = e.target.closest("[data-add],[data-k]"); if (!b) return;
      var st = startBlock(); if (!st) return;
      var last = st; while (last.getNextBlock()) last = last.getNextBlock();
      if (b.dataset.add) {
        var inside = el.querySelector(".rb-inside").checked;
        var container = null;
        if (inside) { var all = []; (function walk(x) { while (x) { if (x.getInput && x.getInput("DO")) all.push(x); x = x.getNextBlock(); } })(st); container = all[all.length - 1]; }
        if (inside && container) addAfter(TYPES[b.dataset.add], container, true);
        else addAfter(TYPES[b.dataset.add], last, false);
        api.feedback(true, "Added \"" + NAMES[b.dataset.add] + "\"" + (inside && container ? " inside the last " + (container.type === "robot_repeat" || container.type === "robot_until" ? "repeat" : "if") + " block." : " to the end of your program.") + " You can change numbers and choices by clicking on the block.");
      } else if (b.dataset.k === "undo") {
        var deepest = last;
        if (last === st) return;
        // remove the very last block (inside containers too)
        (function findLast(x) { var inp = x.getInput && (x.getInput("ELSE") || x.getInput("DO")); var t = inp && inp.connection.targetBlock(); if (t) { while (t.getNextBlock()) t = t.getNextBlock(); deepest = t; findLast(t); } })(last);
        deepest.dispose(true);
      } else if (b.dataset.k === "clear") {
        if (confirm("Remove every block from your program?")) { var n = st.getNextBlock(); if (n) n.dispose(false); }
      }
    });

    show(freshFrame(0));
    paintCount();
    // Blockly needs a size refresh after the panel becomes visible.
    setTimeout(function () { Blockly.svgResize(ws); }, 50);
    window.addEventListener("resize", function () { Blockly.svgResize(ws); });
    window.__robotLab = { ws: ws, run: function () { go.click(); }, program: program, worlds: worlds, runInstant: function () { return worlds.map(function (w) { var r = run(w, program()); return judge(r, w) || "ok"; }); }, build: function (list) { ws.clear(); var st = ws.newBlock("robot_start"); st.initSvg(); st.render(); st.moveBy(20, 20); var cur = st; list.forEach(function (it) { cur = buildOne(it, cur, false); }); paintCount(); } };
  }

  window.RobotCode = { activity: activity, run: run, parse: parse };
})();
