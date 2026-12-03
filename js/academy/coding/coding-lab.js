/* Coding Academy — page runner.
   lesson.html?l=coding-01 → loads ONLY the library that lesson needs (Blockly for robot lessons,
   CodeMirror for studio lessons), then builds the lesson with the shared framework (lesson.js).
   studio.html → the free-play Website Studio. index.html → the lesson list. */
(function () {
  "use strict";
  var LIB = window.ACADEMY_LIB = window.ACADEMY_LIB || "../../../js/academy/lib/";
  var NEEDS = {
    robot: { js: ["blockly/blockly_compressed.js", "blockly/blocks_compressed.js", "blockly/en.js"], css: [] },
    studio: { js: ["codemirror/codemirror.js", "codemirror/xml.js", "codemirror/javascript.js", "codemirror/css.js", "codemirror/htmlmixed.js", "codemirror/closetag.js", "codemirror/closebrackets.js", "codemirror/matchbrackets.js", "codemirror/xml-fold.js", "codemirror/matchtags.js"], css: ["codemirror/codemirror.css"] }
  };
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("Couldn't load " + src)); }; document.head.appendChild(s); }); }
  function loadKind(kind) {
    var n = NEEDS[kind];
    n.css.forEach(function (c) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = LIB + c + "?v=1"; document.head.appendChild(l); });
    return n.js.reduce(function (p, src) { return p.then(function () { return loadScript(LIB + src + "?v=1"); }); }, Promise.resolve());
  }
  function fail(root, e) { root.innerHTML = '<div class="panel"><div class="panel-body"><h1>Something didn\'t load</h1><p>' + String(e.message || e) + '</p><p>Try refreshing the page. <a href="index.html">Back to the Coding Academy</a></p></div></div>'; }

  function start(id) {
    var root = document.getElementById("lesson");
    var all = CodingLessons.list.concat(CodingLessons.bugs);
    var L = CodingLessons.get(id);
    if (!L) { root.innerHTML = '<div class="panel"><div class="panel-body"><h1>Lesson not found</h1><p><a href="index.html">Back to the Coding Academy</a></p></div></div>'; return; }
    document.title = L.title + " | Coding Academy | Mr. Watford";
    document.body.setAttribute("data-academy-lesson", L.id);
    var list = L.bug ? CodingLessons.bugs : CodingLessons.list, i = list.indexOf(L);
    var prev = list[i - 1], next = list[i + 1];
    root.innerHTML = '<p class="cd-loading">Loading the ' + (L.kind === "robot" ? "block workspace" : "code editor") + "…</p>";
    loadKind(L.kind).then(function () {
      root.innerHTML = "";
      AcademyLesson.start({
        id: L.id, dept: "Coding Academy • " + (L.bug ? "Bug Hunt" : "Lesson " + L.n), title: L.title,
        level: L.level, minutes: L.minutes, xp: L.xp, passCheck: 67,
        back: { title: "Coding Academy", url: "index.html" }, progressUrl: "../progress.html",
        prev: prev ? { title: prev.title, url: "lesson.html?l=" + prev.id } : null,
        next: next ? { title: next.title, url: "lesson.html?l=" + next.id } : null,
        objectives: L.objectives, vocab: L.vocab, intro: L.intro,
        example: L.kind === "robot"
          ? '<p class="ls-tip"><b>How block coding works:</b> drag blocks from the left edge of the workspace and snap them under <b>▶ when Run is clicked</b>. Can\'t drag? Open <b>⌨️ Build with buttons</b> under the workspace. Press <b>▶ Run</b> to watch the robot. Your blocks are saved in this browser.</p>'
          : '<p class="ls-tip"><b>How the studio works:</b> type in the editor tabs (index.html, style.css, script.js) and watch the <b>Preview</b>. The <b>⚠ Things to fix</b> list explains problems in plain words. Press <b>✅ Check my work</b> to test the requirements. Your code is saved in this browser, and the preview is a safe practice area that can\'t reach the internet.</p>',
        practice: L.practice.map(function (p) {
          return { kind: p.kind, title: p.title, intro: p.intro, mount: function (el, api, ctx) {
            if (L.kind === "robot") RobotCode.activity(el, api, p.level, ctx);
            else StudioCode.activity(el, api, p.studio, ctx);
          } };
        }),
        check: L.quiz
      });
    }).catch(function (e) { fail(root, e); });
  }

  function freeStudio(el) {
    loadKind("studio").then(function () { StudioCode.free(el, { templates: CodingLessons.templates }); }).catch(function (e) { fail(el, e); });
  }

  window.CodingLab = { start: start, freeStudio: freeStudio, loadKind: loadKind };
})();
