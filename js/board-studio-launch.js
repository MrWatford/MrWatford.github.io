/* =========================================================
   Science Fair Board Studio — launch banner
   Adds the "Science Fair Board Studio" banner to the top of the
   Display Your Project section (#board) on project-center.html.
   It does not change the guide, diagram, or video below it.
   Reads only the small list of saved boards ("board-studio-index")
   so the Resume button can open the last board. Nothing is sent anywhere.
   ========================================================= */
(function () {
  "use strict";
  var section = document.getElementById("board");
  if (!section || typeof PROJECTS === "undefined") return;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function saved() {
    try { var l = JSON.parse(localStorage.getItem("board-studio-index") || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  }
  var STUDIO = "board-studio.html";

  /* An original illustration: a decorated trifold on a table with a few craft supplies. */
  var ART =
    '<svg class="bsl-art" viewBox="0 0 360 240" aria-hidden="true" focusable="false">' +
      '<ellipse cx="180" cy="222" rx="160" ry="12" fill="#163d24" opacity=".12"/>' +
      '<rect x="20" y="196" width="320" height="16" rx="5" fill="#c8945c"/><rect x="20" y="196" width="320" height="5" rx="2.5" fill="#dcae78"/>' +
      // left panel (angled)
      '<path d="M54 44 L118 30 V190 L54 198 Z" fill="#f2f7ff" stroke="#163d24" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M62 52 L111 42 V58 L62 67 Z" fill="#2f6fc4"/><path d="M62 76 L111 67 V102 L62 110 Z" fill="#fff" stroke="#9cbbe3" stroke-width="1.5"/>' +
      '<path d="M62 118 L111 110 V146 L62 152 Z" fill="#fff" stroke="#9cbbe3" stroke-width="1.5"/><path d="M62 160 L111 154 V182 L62 188 Z" fill="#fff" stroke="#9cbbe3" stroke-width="1.5"/>' +
      // center panel
      '<rect x="118" y="30" width="124" height="160" fill="#ffffff" stroke="#163d24" stroke-width="2.5"/>' +
      '<rect x="128" y="40" width="104" height="30" rx="4" fill="#2e7d4a"/>' +
      '<g fill="#fff"><rect x="136" y="49" width="10" height="12" rx="2" fill="#f5c431"/><rect x="149" y="49" width="10" height="12" rx="2" fill="#e94f37"/><rect x="162" y="49" width="10" height="12" rx="2" fill="#2f6fc4"/><rect x="175" y="49" width="10" height="12" rx="2" fill="#f5c431"/><rect x="188" y="49" width="10" height="12" rx="2" fill="#e94f37"/><rect x="201" y="49" width="10" height="12" rx="2" fill="#7b4fb0"/><rect x="214" y="49" width="10" height="12" rx="2" fill="#2f6fc4"/></g>' +
      '<rect x="128" y="78" width="50" height="56" rx="3" fill="#eef6f0" stroke="#9cc9aa" stroke-width="1.5"/><rect x="182" y="78" width="50" height="56" rx="3" fill="#eef6f0" stroke="#9cc9aa" stroke-width="1.5"/>' +
      '<g stroke="#9cc9aa" stroke-width="2" stroke-linecap="round"><path d="M134 92h38M134 100h32M134 108h36M188 92h38M188 100h30M188 108h34"/></g>' +
      '<rect x="128" y="142" width="104" height="40" rx="3" fill="#fff8e1" stroke="#f5c431" stroke-width="1.5"/>' +
      '<rect x="136" y="148" width="26" height="22" fill="#fff" stroke="#163d24" stroke-width="1.2" transform="rotate(-5 149 159)"/><rect x="139" y="151" width="20" height="13" fill="#a9cdf0" transform="rotate(-5 149 159)"/>' +
      '<rect x="168" y="148" width="26" height="22" fill="#fff" stroke="#163d24" stroke-width="1.2" transform="rotate(4 181 159)"/><rect x="171" y="151" width="20" height="13" fill="#b9e3c4" transform="rotate(4 181 159)"/>' +
      '<path d="M204 170 l6 -10 l6 10 z" fill="#e0a400"/><circle cx="218" cy="156" r="5" fill="#2e7d4a"/>' +
      // right panel (angled)
      '<path d="M242 30 L306 44 V198 L242 190 Z" fill="#fff5f2" stroke="#163d24" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M249 42 L299 52 V66 L249 57 Z" fill="#e94f37"/>' +
      '<path d="M251 76 L297 84 V126 L251 120 Z" fill="#fff" stroke="#f0b3a8" stroke-width="1.5"/>' +
      '<g stroke="#2f6fc4" stroke-width="5" stroke-linecap="round"><path d="M260 116 v-10M270 117 v-18M280 119 v-26M290 120 v-14"/></g>' +
      '<path d="M251 132 L297 138 V178 L251 174 Z" fill="#fff" stroke="#f0b3a8" stroke-width="1.5"/>' +
      // ribbon
      '<circle cx="296" cy="40" r="11" fill="#f5c431" stroke="#163d24" stroke-width="2"/><circle cx="296" cy="40" r="5" fill="#fff8e1"/><path d="M290 50 l-5 16 l7 -4 l4 7 l2 -18 M302 50 l5 16 l-7 -4 l-4 7" fill="#e94f37" stroke="#163d24" stroke-width="1.5" stroke-linejoin="round"/>' +
      // supplies on the table
      '<rect x="26" y="182" width="30" height="16" rx="3" fill="#2f6fc4" transform="rotate(-8 41 190)"/><rect x="26" y="182" width="30" height="4" rx="2" fill="#7fa9e3" transform="rotate(-8 41 190)"/>' +
      '<g transform="translate(318 168) rotate(18)"><rect x="-3" y="0" width="7" height="28" rx="2" fill="#e94f37"/><path d="M-3 28 l3.5 8 l3.5 -8 z" fill="#f3d2a6"/></g>' +
      '<circle cx="330" cy="192" r="7" fill="none" stroke="#c49a6c" stroke-width="5"/>' +
      // sparkles (no flames, no emoji)
      '<g class="bsl-spark" fill="#f5c431"><path d="M30 40 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3 z"/><path d="M332 94 l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2 z"/><path d="M178 8 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 z"/></g>' +
    "</svg>";

  var groups = { Easy: [], Medium: [], Hard: [] };
  PROJECTS.slice().sort(function (a, b) { return a.title.localeCompare(b.title); }).forEach(function (p) { (groups[p.difficulty] || (groups[p.difficulty] = [])).push(p); });
  var options = Object.keys(groups).filter(function (k) { return groups[k].length; }).map(function (k) {
    return '<optgroup label="' + esc(k) + ' projects">' + groups[k].map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.title) + "</option>"; }).join("") + "</optgroup>";
  }).join("");

  var banner = document.createElement("section");
  banner.className = "bsl";
  banner.id = "board-studio";
  banner.setAttribute("aria-labelledby", "bsl-title");
  banner.innerHTML =
    '<div class="bsl-copy">' +
      '<p class="bsl-kicker">New for Science Fair 2027</p>' +
      '<h3 id="bsl-title">SCIENCE FAIR BOARD STUDIO</h3>' +
      '<p class="bsl-tag">Design it. Decorate it. Bring your science project to life.</p>' +
      '<p class="bsl-desc">Plan your trifold on a true-to-size 36 × 48 inch board with all 13 required sections, templates, science art, photos, and graphs. Then print a plan to build the real thing.</p>' +
      '<div class="bsl-actions">' +
        '<a class="btn bsl-launch" href="' + STUDIO + '?start=1&amp;from=board">Launch Board Studio</a>' +
        '<a class="btn ghost bsl-resume" href="' + STUDIO + '" hidden>Resume My Board</a>' +
      "</div>" +
      '<form class="bsl-pick" action="' + STUDIO + '" method="get">' +
        '<label for="bsl-project">Start with your project</label>' +
        '<div class="bsl-row">' +
          '<select id="bsl-project" name="project"><option value="">Choose one of the ' + PROJECTS.length + " projects…</option>" + options + '<option value="__custom">My project isn’t on the list</option></select>' +
          '<button type="submit" class="btn small">Go</button>' +
        "</div>" +
        '<div class="bsl-custom" hidden><label for="bsl-custom-title">Your project title</label><input id="bsl-custom-title" type="text" maxlength="120" placeholder="Type your project title" autocomplete="off"></div>' +
        '<input type="hidden" name="from" value="board">' +
      "</form>" +
      '<p class="bsl-note">Practice only. Boards are saved in this browser on this device, never uploaded. Your teacher’s handouts list the real requirements.</p>' +
    "</div>" +
    '<div class="bsl-visual">' + ART + "</div>";

  var top = section.querySelector(".pc-section-top");
  if (top && top.nextSibling) section.insertBefore(banner, top.nextSibling); else section.insertBefore(banner, section.firstChild);

  // Resume button: the most recently changed board on this device
  var list = saved().slice().sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
  var resume = banner.querySelector(".bsl-resume");
  if (list.length && list[0].id) {
    resume.hidden = false;
    resume.href = STUDIO + "?board=" + encodeURIComponent(list[0].id) + "&from=board";
    resume.innerHTML = 'Resume My Board<span class="bsl-resume-name">' + esc(list[0].name || "") + "</span>";
  }

  // Project picker
  var form = banner.querySelector(".bsl-pick"), select = form.querySelector("select"), custom = form.querySelector(".bsl-custom"), customInput = custom.querySelector("input");
  select.addEventListener("change", function () {
    custom.hidden = select.value !== "__custom";
    if (!custom.hidden) customInput.focus();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = select.value;
    if (!v) { select.focus(); return; }
    if (v === "__custom") {
      var t = customInput.value.trim();
      if (!t) { customInput.focus(); return; }
      location.href = STUDIO + "?custom=" + encodeURIComponent(t.slice(0, 120)) + "&from=board";
      return;
    }
    location.href = STUDIO + "?project=" + encodeURIComponent(v) + "&from=board";
  });
})();
