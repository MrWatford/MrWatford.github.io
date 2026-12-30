/* Certificates page (typing/academy/certificates.html).
   Which certificates are open comes from the badges in progress.js. The name and date typed here
   are used only for printing. They are never saved and never sent anywhere. */
(function () {
  "use strict";
  var A = window.Academy, box = document.getElementById("cf-app");
  if (!A || !box) return;
  var open = null, teacher = false;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function badge(c) { return A.ACHIEVEMENTS.filter(function (a) { return a.id === c.badge; })[0]; }
  function longDate(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : ""; }

  /* original academy emblem: a computer on an open book under a gold star */
  var EMBLEM = '<svg class="cf-emblem" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="57" fill="#17375e"/><circle cx="60" cy="60" r="51" fill="none" stroke="#e0a92e" stroke-width="2.5"/><path d="M60 15l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.1-7.2-3.9-7.2 3.9 1.4-8.1-5.9-5.7 8.1-1.1z" fill="#e0a92e"/><rect x="33" y="43" width="54" height="35" rx="4" fill="#fff"/><rect x="37" y="47" width="46" height="27" rx="2" fill="#2f7fb5"/><path d="M48 55l-6 5.500 6 5.500M72 55l6 5.500-6 5.500M63 53l-6 15" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 88c-8-6-20-7-31-5v11c11-2 23-1 31 5 8-6 20-7 31-5V83c-11-2-23-1-31 5z" fill="#fff"/><path d="M60 88v11" stroke="#17375e" stroke-width="2"/></svg>';
  function corner(r) { return '<g transform="translate(' + r[0] + " " + r[1] + ") scale(" + r[2] + " " + r[3] + ')"><path d="M30 92V52q0-22 22-22h40" stroke-width="3"/><path d="M42 74q0-32 32-32M54 54q-14-14-2-22 10 6 2 22zm0 0q-14-14-22-2 6 10 22 2z" stroke-width="2"/></g>'; }
  var BORDER = '<svg class="cf-border" viewBox="0 0 1100 850" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="#17375e"><rect x="12" y="12" width="1076" height="826" stroke-width="10"/><g stroke="#c08a10"><rect x="24" y="24" width="1052" height="802" stroke-width="2"/>' +
    [[12, 12, 1, 1], [1088, 12, -1, 1], [12, 838, 1, -1], [1088, 838, -1, -1]].map(corner).join("") + '<path d="M120 42H980M120 808H980M42 120V730M1058 120V730" stroke-width="3"/></g></g></svg>';

  var pen = document.createElement("canvas").getContext("2d");
  function wide(s) { pen.font = "700 100px Georgia, serif"; return pen.measureText(s).width; }
  function paper(c, name, date, sample) {
    var size = Math.min(4.4, 5900 / Math.max(1, wide(name))).toFixed(2);   // long names get smaller letters so they stay on the line
    return '<div class="cf-paper">' + BORDER + '<div class="cf-in">' + EMBLEM + '<p class="cf-org">Mr. Watford’s Technology Academy</p><p class="cf-kind">Certificate of Achievement</p><p class="cf-to">This certificate is presented to</p>' +
      '<p class="cf-name" style="font-size:' + size + 'cqw">' + (esc(name) || "&nbsp;") + '</p><p class="cf-to">for earning</p><h2 class="cf-title">' + esc(c.name) + '</h2><p class="cf-did">by ' + esc(c.did) + '</p>' +
      '<div class="cf-sign"><p><b>' + (esc(date) || "&nbsp;") + "</b><span>Date</span></p><p><b>&nbsp;</b><span>Instructor signature</span></p></div>" +
      '<p class="cf-fine">This is a classroom achievement. It is not an industry certification or a professional qualification.</p></div>' + (sample ? '<div class="cf-sample">SAMPLE</div>' : "") + "</div>";
  }

  function draw() {
    var d = A.get(), l = A.CERTIFICATES, n = l.filter(function (c) { return d.achievements[c.badge]; }).length;
    box.innerHTML = '<p class="cf-count" role="status"><b>' + n + " of " + l.length + "</b> certificates earned</p>" +
      '<ul class="cf-list">' + l.map(function (c) {
        var a = badge(c), got = d.achievements[c.badge], p = a.progress();
        return '<li class="' + (got ? "got" : "") + '">' + A.medal(a, got) + "<div><h3>" + esc(c.name) + "</h3><p>" + esc(a.rule) + "</p>" +
          (got ? '<p class="cf-ok">✓ Earned ' + esc(A.fmtDate(got)) + "</p>" : '<div class="ac-bar" role="img" aria-label="' + p[0] + " of " + p[1] + ' finished"><span style="width:' + Math.min(100, p[0] / p[1] * 100) + '%"></span></div><p><small>' + p[0] + " of " + p[1] + "</small></p>") +
          '<button type="button" class="btn' + (got ? "" : " ghost") + '" data-open="' + c.id + '">' + (got || teacher ? "Print it" : "See a sample") + '<span class="sr-only">: ' + esc(c.name) + "</span></button></div></li>";
      }).join("") + "</ul>" +
      '<label class="cf-teach"><input type="checkbox" id="cf-teach"' + (teacher ? " checked" : "") + "> <span><b>For teachers:</b> open every certificate for printing. Your signature makes it official.</span></label>";
  }

  /* ---------- the preview window ---------- */
  var dlg = document.getElementById("cf-dlg");
  function show(id) {
    var c = A.CERTIFICATES.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var got = A.get().achievements[c.badge], can = !!(got || teacher);
    open = { c: c, can: can };
    dlg.innerHTML = '<div class="cf-top"><h2 id="cf-h">' + esc(c.name) + '</h2><button type="button" class="btn ghost" data-close="1">Close</button></div>' +
      (can ? '<div class="cf-form"><label>Name<input id="cf-name" maxlength="44" autocomplete="off" spellcheck="false"></label><label>Date<input id="cf-date" type="date" value="' + esc(/^\d{4}-\d\d-\d\d$/.test(got || "") ? got : A.today()) + '"></label><button type="button" class="btn" data-print="1">🖨️ Print</button></div><p class="cf-tip">The name is only for printing. It isn’t saved. To make a PDF, click Print and choose <b>Save as PDF</b>.</p>'
           : "<p>This is a sample. To earn it: " + esc(badge(c).rule) + "</p>") + '<div id="cf-view"></div>';
    paint(); dlg.showModal();
    var f = dlg.querySelector("#cf-name"); if (f) f.focus();
  }
  function html() {
    var n = dlg.querySelector("#cf-name"), d = dlg.querySelector("#cf-date");
    return paper(open.c, n ? n.value.trim().replace(/\s+/g, " ") : "Student Name", d ? longDate(d.value) : longDate(A.today()), !open.can);
  }
  function paint() { dlg.querySelector("#cf-view").innerHTML = html(); }
  /* The printed copy sits at the top level of the page, so nothing else prints with it. */
  function sheet() {
    var p = document.getElementById("cf-print"), on = !!(open && open.can);
    if (!p) { p = document.createElement("div"); p.id = "cf-print"; document.body.appendChild(p); }
    p.innerHTML = on ? html() : ""; document.documentElement.classList.toggle("cf-on", on);
  }
  window.addEventListener("beforeprint", sheet);

  box.addEventListener("click", function (e) { var b = e.target.closest("[data-open]"); if (b) show(b.dataset.open); });
  box.addEventListener("change", function (e) { if (e.target.id === "cf-teach") { teacher = e.target.checked; draw(); document.getElementById("cf-teach").focus(); } });
  dlg.addEventListener("input", paint);
  dlg.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) dlg.close();
    else if (e.target.closest("[data-print]")) { sheet(); window.print(); }
  });
  dlg.addEventListener("close", function () { if (dlg.open) return; /* another one was opened right away */ var id = open && open.c.id; open = null; dlg.innerHTML = ""; sheet(); var b = id && box.querySelector('[data-open="' + id + '"]'); if (b) b.focus(); });

  draw();
  A.onChange(draw);
})();
