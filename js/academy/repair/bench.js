/* Watford Tech Repair — the repair bench screen.
   RepairBench.mount(element, { sim, ticket, onChange })
   Three views: 🔧 Workbench (drawn hardware you can inspect), 🖥️ Computer screen (the pretend computer's
   desktop and apps), 🧰 Toolbox. Every button has data-act="<sim action>" so all changes go through sim.act(). */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function btn(label, act, arg, cls) { return '<button type="button" class="rp-b ' + (cls || "") + '" data-act="' + act + '"' + (arg != null ? ' data-arg="' + esc(arg) + '"' : "") + ">" + label + "</button>"; }
  var KIND_LABEL = { unsafe: "⚠ Unsafe", destructive: "⚠ Risky", disruptive: "Big step" };

  function mount(el, opts) {
    var sim = opts.sim, s = function () { return sim.s; };
    var ui = { tab: "bench", part: null, app: null, sub: {} };

    el.innerHTML =
      '<div class="rp">' +
        '<div class="rp-bar" role="tablist" aria-label="Repair views">' +
          '<button type="button" role="tab" data-tab="bench">🔧 Workbench</button>' +
          '<button type="button" role="tab" data-tab="screen">🖥️ Computer screen</button>' +
          '<button type="button" role="tab" data-tab="tools">🧰 Toolbox</button>' +
          '<span class="rp-sp"></span>' +
          '<button type="button" class="rp-hb" data-open="handbook">📘 Technician handbook</button>' +
          '<button type="button" class="rp-adv" data-open="advanced">⚠ Advanced repairs</button>' +
        "</div>" +
        '<div class="rp-msg" role="status" aria-live="polite"></div>' +
        '<div class="rp-view"></div>' +
        '<details class="rp-hist"><summary>Repair history (<span class="rp-hn">0</span> steps)</summary><ol></ol></details>' +
        '<div class="rp-modal" hidden></div>' +
      "</div>";
    var viewEl = el.querySelector(".rp-view"), msgEl = el.querySelector(".rp-msg"), modalEl = el.querySelector(".rp-modal");

    /* ===================== WORKBENCH ===================== */
    function benchSvg() {
      var S = s(), st = sim.status();
      var on = st.running, hdmi = S.monitor.cablePc && S.monitor.cableMon;
      var screenFill = !on || !S.monitor.on ? "#0b0d10" : st.display ? "#2f6fc4" : "#111";
      var g = function (part, label, body, lx, ly) {
        return '<g class="rp-hot' + (ui.part === part ? " sel" : "") + '" data-part="' + part + '" tabindex="0" role="button" aria-label="' + ({ back: "Back of the computer: ports and cables", front: "Computer: power button and case" }[part] || label) + '">' + body +
          '<text class="rp-lbl" x="' + lx + '" y="' + ly + '" text-anchor="middle">' + label + "</text></g>";
      };
      var svg = '<svg class="rp-svg" viewBox="0 0 900 430" role="group" aria-label="Repair workbench. Select a part to inspect it.">' +
        '<rect width="900" height="300" fill="#e9eef5"/><rect y="0" width="900" height="300" fill="url(#rp-grid)" opacity=".5"/>' +
        '<defs><pattern id="rp-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#dbe3ee"/></pattern></defs>' +
        '<rect x="730" y="150" width="150" height="8" fill="#a86f38"/>' +
        '<rect y="300" width="900" height="18" fill="#7a5230"/><rect y="318" width="900" height="112" fill="#5b3c22"/>' +
        '<rect x="0" y="318" width="900" height="6" fill="#4a3019"/>';
      // cables (drawn first, behind things)
      svg += '<path d="M150 300 C 170 360, 300 400, ' + (S.pcCable ? "345 402" : "250 395") + '" fill="none" stroke="#222" stroke-width="5"/>';
      if (!S.pcCable) svg += '<rect x="244" y="388" width="14" height="12" rx="2" fill="#222"/>';
      svg += '<path d="M200 140 C 240 120, 270 160, ' + (S.monitor.cablePc && S.monitor.cableMon ? "300 230" : "262 200") + '" fill="none" stroke="#3a3f45" stroke-width="4" stroke-dasharray="' + (hdmi ? "0" : "6 5") + '"/>';
      svg += '<path d="M500 403 C 600 380, 700 360, 760 300" fill="none" stroke="#222" stroke-width="4"/>';
      // power strip
      svg += g("strip", "Power strip",
        '<rect x="330" y="392" width="220" height="22" rx="5" fill="#f1f1f1" stroke="#999"/>' +
        [360, 395, 430, 465].map(function (x) { return '<rect x="' + x + '" y="398" width="16" height="10" rx="2" fill="#555"/>'; }).join("") +
        '<rect x="512" y="396" width="28" height="14" rx="3" fill="' + (S.strip.on ? "#ff5a4f" : "#7a2a26") + '"/>' + (S.strip.on ? '<rect x="512" y="396" width="28" height="14" rx="3" fill="none" stroke="#ffb3ad" stroke-width="2"/>' : ""),
        440, 386);
      // tower
      svg += g("front", "Computer",
        '<rect x="40" y="110" width="130" height="190" rx="8" fill="#2f353b"/><rect x="50" y="120" width="110" height="170" rx="4" fill="#262b30"/>' +
        '<circle cx="105" cy="145" r="10" fill="none" stroke="' + (on ? "#6fd3ff" : "#555") + '" stroke-width="3"/><path d="M105 136v9" stroke="' + (on ? "#6fd3ff" : "#555") + '" stroke-width="3"/>' +
        (S.caseOpen ? '<rect x="58" y="175" width="94" height="105" fill="#4b5560"/><circle cx="105" cy="228" r="28" fill="' + (S.dust ? "#9a9a92" : "#384049") + '" stroke="#222"/><path d="M105 200v56M77 228h56" stroke="#222" stroke-width="3"/>' :
          [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M62 ' + (215 + i * 11) + 'h86" stroke="#3b4249" stroke-width="4" stroke-linecap="round"/>'; }).join("")),
        92, 104);
      svg += g("back", "Back ↻",
        '<rect x="178" y="110" width="44" height="105" rx="4" fill="#3d444b" stroke="#22272c"/>' +
        '<rect x="186" y="118" width="28" height="14" rx="2" fill="' + (S.psuSwitch ? "#2b2b2b" : "#5a1d1d") + '"/><circle cx="200" cy="148" r="6" fill="' + (S.pcCable ? "#111" : "#777") + '"/>' +
        '<rect x="186" y="164" width="12" height="6" fill="#111"/><rect x="202" y="164" width="12" height="6" fill="#111"/><rect x="186" y="176" width="12" height="6" fill="#111"/><circle cx="208" cy="194" r="4" fill="#2e9d5b"/>',
        208, 104);
      if (S.ventsBlocked) svg += g("vents", "Box by the vents", '<rect x="172" y="222" width="96" height="78" fill="#c8a06a" stroke="#8a6a3f" stroke-width="2"/><path d="M172 240h96M220 222v78" stroke="#a9834f" stroke-width="2"/><text x="220" y="272" text-anchor="middle" font-size="11" fill="#6b4f2a" font-weight="700">DONATIONS</text>', 220, 215);
      // monitor
      svg += g("monitor", "Monitor",
        '<rect x="430" y="255" width="40" height="34" fill="#3b4045"/><rect x="395" y="287" width="110" height="10" rx="4" fill="#3b4045"/>' +
        '<rect x="290" y="60" width="320" height="200" rx="10" fill="#22262a"/><rect x="302" y="72" width="296" height="170" rx="3" fill="' + screenFill + '"/>' +
        (on && S.monitor.on && !st.display ? '<rect x="370" y="140" width="160" height="34" rx="4" fill="#1d1d1d" stroke="#555"/><text x="450" y="162" text-anchor="middle" fill="#ddd" font-size="14" font-family="Arial">No signal: ' + esc(S.monitor.input) + "</text>" : "") +
        (st.display ? '<rect x="302" y="226" width="296" height="16" fill="#13233a"/><rect x="320" y="92" width="60" height="44" rx="4" fill="#fff" opacity=".9"/><rect x="400" y="92" width="80" height="60" rx="4" fill="#fff" opacity=".9"/>' : "") +
        '<circle cx="592" cy="252" r="3.5" fill="' + (S.monitor.on ? "#41d67d" : "#333") + '"/>',
        450, 52);
      // keyboard, mouse
      svg += g("keyboard", "Keyboard", '<rect x="320" y="284" width="250" height="15" rx="4" fill="#e3e5e8" stroke="#9aa0a6"/><path d="M330 290h230M330 295h230" stroke="#b9bec4" stroke-width="2.5" stroke-dasharray="10 3"/>', 445, 278);
      svg += g("mouse", "Mouse", '<ellipse cx="598" cy="290" rx="11" ry="13" fill="#e3e5e8" stroke="#9aa0a6"/>' + (S.mouse.battery ? '<circle cx="598" cy="300" r="2.4" fill="#ff3b30"/>' : "") + (S.mouse.spareWired ? '<path d="M610 285 C 640 270, 650 250, 680 240" stroke="#333" stroke-width="2" fill="none"/>' : ""), 598, 270);
      // speakers
      svg += g("speakers", "Speakers",
        '<rect x="626" y="200" width="34" height="100" rx="6" fill="#2b2f33"/><rect x="668" y="200" width="34" height="100" rx="6" fill="#2b2f33"/>' +
        '<circle cx="643" cy="270" r="11" fill="#4a5056"/><circle cx="685" cy="270" r="11" fill="#4a5056"/><circle cx="643" cy="220" r="3" fill="' + (S.speakers.on ? "#41d67d" : "#555") + '"/>',
        664, 194);
      // printer
      svg += g("printer", "Printer",
        '<rect x="726" y="224" width="130" height="76" rx="8" fill="#e8eaed" stroke="#9aa0a6"/><rect x="745" y="212" width="92" height="16" fill="' + (S.printer.paper ? "#fff" : "#ccc") + '" stroke="#9aa0a6"/>' +
        '<rect x="790" y="236" width="52" height="14" rx="2" fill="#203040"/><text x="816" y="246" text-anchor="middle" fill="#9fe" font-size="8" font-family="Arial">' + (!S.printer.power ? "" : !S.printer.paper ? "NO PAPER" : S.printer.queue.some(function (j) { return j.error; }) ? "ERROR" : "READY") + "</text>" +
        '<circle cx="742" cy="243" r="4" fill="' + (S.printer.power ? (S.printer.paper ? "#41d67d" : "#ffb020") : "#555") + '"/>',
        791, 206);
      // router
      svg += g("router", "Wi-Fi router",
        '<rect x="760" y="118" width="96" height="30" rx="6" fill="#1f2a36"/><path d="M772 118l-8-30M844 118l8-30" stroke="#1f2a36" stroke-width="4" stroke-linecap="round"/>' +
        [0, 1, 2, 3].map(function (i) { return '<circle cx="' + (782 + i * 16) + '" cy="133" r="3.2" fill="' + (S.net.routerPower ? "#41d67d" : "#2c3640") + '"/>'; }).join(""),
        808, 80);
      svg += "</svg>";
      return svg;
    }

    var PARTS = {
      strip: function (S) { return { title: "Power strip", look: S.strip.on ? "The strip's switch light is glowing red, so it's ON. The computer's power cord " + (S.pcCable ? "is plugged in here." : "doesn't reach the computer: it's loose at the other end!") : "The power strip's switch is OFF. Its light is dark, so nothing plugged into it gets power.", acts: [btn(S.strip.on ? "Turn the strip off" : "Turn the strip ON", "strip")] }; },
      front: function (S, st) {
        return { title: "Computer (front)", look: (st.running ? "The power light is blue and the fans are humming." : "The power light is dark and the computer is silent.") + (S.caseOpen ? " The side panel is open. " + (S.dust ? "The fan is clogged with dust!" : "Inside looks clean.") : "") + (st.running && !st.temp ? " The fans are roaring and the case feels HOT." : ""),
          acts: [btn("Press the power button", "powerButton"), S.caseOpen ? btn("Close the side panel", "closeCase") : btn("Open the side panel", "openCase"), S.caseOpen ? btn("Clean the fan with compressed air", "blowDust") : ""].join("") };
      },
      back: function (S) {
        var row = function (label, ok, okText, badText, act) { return '<li class="' + (ok ? "ok" : "bad") + '"><span>' + label + ": <b>" + (ok ? okText : badText) + "</b></span>" + btn(ok ? "Unplug" : "Plug in", act) + "</li>"; };
        return { title: "Back of the computer", look: "You shine a flashlight on the ports.",
          list: '<ul class="rp-ports">' +
            row("Power cable", S.pcCable, "firmly plugged in", "loose / not plugged in", "pcCable") +
            '<li class="' + (S.psuSwitch ? "ok" : "bad") + '"><span>Power supply switch: <b>' + (S.psuSwitch ? "ON ( | )" : "OFF ( O )") + "</b></span>" + btn("Flip switch", "psuSwitch") + "</li>" +
            row("HDMI video cable", S.monitor.cablePc, "plugged in", "not plugged in", "cablePc") +
            row("Keyboard (USB)", S.kb.plugged, "plugged in", "empty port: cable is hanging loose", "kbCable") +
            row("Wireless mouse receiver (USB)", S.mouse.receiver, "plugged in", "missing", "mouseReceiver") +
            row("Speaker cable (green jack)", S.speakers.plugged, "plugged in", "not plugged in", "speakerCable") +
            row("Printer cable (USB)", S.printer.cable, "plugged in", "not plugged in", "printerCable") + "</ul>", acts: "" };
      },
      vents: function () { return { title: "Cardboard box", look: "A box of donations is pushed right up against the computer's air vents. Hot air can't get out!", acts: btn("Move the box away from the vents", "moveBox") }; },
      monitor: function (S, st) {
        return { title: "Monitor", look: (S.monitor.on ? "The power light is green." : "The power light is OFF.") + (S.monitor.on && st.running && !st.display ? " The screen says \"No signal: " + S.monitor.input + "\"." : "") + " The HDMI cable at the monitor end is " + (S.monitor.cableMon ? "plugged in." : "NOT plugged in.") + " Input buttons on the side let you choose which port the monitor shows.",
          acts: btn("Press monitor power", "monitorPower") + ["HDMI", "DisplayPort", "VGA"].map(function (v) { return btn("Input: " + v + (S.monitor.input === v ? " ✓" : ""), "monitorInput", v); }).join("") + btn(S.monitor.cableMon ? "Unplug HDMI at monitor" : "Plug HDMI into monitor", "cableMon") };
      },
      keyboard: function (S) { return { title: "Keyboard", look: S.kb.plugged ? "When you press Caps Lock, its little light turns on." : "You press Caps Lock, but its light never turns on. Follow the cable: it ends at the back of the computer.", acts: '<button type="button" class="rp-b" data-part-go="back">Check the cable at the back</button>' }; },
      mouse: function (S) { return { title: "Mouse (wireless)", look: (S.mouse.battery ? "The red light under the mouse is on." : "The red light under the mouse is OFF, even when you move it.") + " Wireless mice run on AA batteries and talk to a small USB receiver." + (S.mouse.spareWired ? " A spare wired mouse is plugged in too." : ""),
        acts: btn("Put in fresh batteries", "mouseBattery") + '<button type="button" class="rp-b" data-part-go="back">Check the USB receiver</button>' + btn(S.mouse.spareWired ? "Unplug spare wired mouse" : "Plug in the spare wired mouse", "spareMouse") }; },
      speakers: function (S) { return { title: "Speakers", look: (S.speakers.on ? "The speaker power light is green." : "The speaker power light is off.") + " The cable goes to the green audio jack on the back.", acts: btn("Turn the power knob", "speakerPower") + '<button type="button" class="rp-b" data-part-go="back">Check the audio jack</button>' }; },
      printer: function (S) {
        var screen = !S.printer.power ? "(blank)" : !S.printer.paper ? "\"Load paper in Tray 1\"" : S.printer.queue.some(function (j) { return j.error; }) ? "\"Error: job stuck\"" : "\"Ready\"";
        return { title: "Printer", look: "Power: " + (S.printer.power ? "on" : "off") + ". The little screen says " + screen + ". Paper tray: " + (S.printer.paper ? "full." : "EMPTY.") + " USB cable: " + (S.printer.cable ? "connected." : "loose."),
          acts: btn("Press printer power", "printerPower") + btn("Load paper", "printerPaper") + btn(S.printer.cable ? "Unplug USB cable" : "Plug in USB cable", "printerCable") };
      },
      router: function (S) { return { title: "Wi-Fi router", look: S.net.routerPower ? "Four green lights are on. The internet is reaching the shop." : "All of the router's lights are DARK. Its power adapter has fallen out of the outlet.", acts: btn(S.net.routerPower ? "Unplug the router" : "Plug the router back in", "routerPower") }; }
    };

    function renderBench() {
      var S = s(), st = sim.status();
      var p = ui.part && PARTS[ui.part] ? PARTS[ui.part](S, st) : null;
      viewEl.innerHTML = '<div class="rp-benchwrap">' + benchSvg() + "</div>" +
        '<div class="rp-inspect">' + (p ? "<h4>🔍 " + esc(p.title) + "</h4><p>" + esc(p.look) + "</p>" + (p.list || "") + '<div class="rp-acts">' + p.acts + "</div>"
                                       : '<p class="rp-tip">Click any part of the workbench (or Tab to it and press Enter) to inspect it. Start with the simplest, safest checks: power, cables, and switches.</p>') + "</div>";
    }

    /* ===================== TOOLBOX ===================== */
    function renderTools() {
      var tools = [
        ["🔦", "Flashlight", "See the ports on the back of the computer.", '<button type="button" class="rp-b" data-part-go="back">Look at the back</button>'],
        ["🔋", "Fresh AA batteries", "For wireless mice and keyboards.", btn("Put batteries in the mouse", "mouseBattery")],
        ["🖱️", "Spare wired mouse", "Swap in a known-good part to test.", btn(s().mouse.spareWired ? "Unplug spare mouse" : "Plug in spare mouse", "spareMouse")],
        ["📄", "Paper", "A ream of printer paper.", btn("Load the printer", "printerPaper")],
        ["💨", "Compressed air", "Blows dust out of fans and vents. Only with the computer OFF and UNPLUGGED.", btn("Clean the fan", "blowDust")],
        ["🧤", "Anti-static wrist strap", "Wear it when working inside a case so static electricity doesn't harm parts.", '<span class="rp-note">Good habit!</span>']
      ];
      viewEl.innerHTML = '<div class="rp-tools">' + tools.map(function (t) { return '<div class="rp-tool"><span class="ic" aria-hidden="true">' + t[0] + "</span><div><b>" + t[1] + "</b><p>" + t[2] + "</p>" + t[3] + "</div></div>"; }).join("") + "</div>";
    }

    /* ===================== COMPUTER SCREEN ===================== */
    var APPS = [["settings", "⚙️", "Settings"], ["taskmgr", "📊", "Task Manager"], ["printers", "🖨️", "Printers"], ["storage", "💾", "Storage"], ["files", "📁", "Files"], ["browser", "🌐", "Browser"], ["slides", "📽️", "Slides Maker"]];
    function appBody(app) {
      var S = s(), st = sim.status(), sub = ui.sub[app];
      if (app === "settings") {
        var tabs = [["wifi", "Wi-Fi"], ["sound", "Sound"], ["devices", "Keyboard & mouse"], ["updates", "Updates"], ["security", "Security"]];
        sub = sub || "wifi";
        var body = "";
        if (sub === "wifi") {
          var nets = S.net.wifi && !S.net.airplane ? ["WatfordRepair", "FREE_WIFI_FAST", "Neighbor-5G"] : [];
          body = '<label class="rp-tog"><input type="checkbox" data-act-check="wifi"' + (S.net.wifi ? " checked" : "") + "> Wi-Fi</label>" +
                 '<label class="rp-tog"><input type="checkbox" data-act-check="airplane"' + (S.net.airplane ? " checked" : "") + "> Airplane mode</label>" +
                 "<p><b>Status:</b> " + (!S.net.wifi ? "Wi-Fi is off." : S.net.airplane ? "Airplane mode is on." : S.net.ssid ? "Connected to " + esc(S.net.ssid) + (S.net.routerPower ? "" : " (no internet)") : "Not connected.") + "</p>" +
                 (nets.length ? '<ul class="rp-nets">' + nets.map(function (n) { return "<li><span>📶 " + n + (n === "FREE_WIFI_FAST" ? ' <small>(open, not secured)</small>' : n === "WatfordRepair" ? " <small>(the shop's network, secured)</small>" : " <small>(secured, belongs to a neighbor)</small>") + "</span>" + (S.net.ssid === n ? "<b>Connected</b>" : btn("Connect", "connect", n)) + "</li>"; }).join("") + "</ul>" : '<p class="rp-note">Turn Wi-Fi on to see networks.</p>');
        } else if (sub === "sound") {
          body = '<label class="rp-tog"><input type="checkbox" data-act-check="mute"' + (S.audio.muted ? " checked" : "") + "> Mute all sound</label>" +
                 '<label class="rp-field">Volume: <b>' + S.audio.volume + '</b><input type="range" min="0" max="100" value="' + S.audio.volume + '" data-act-range="volume"></label>' +
                 '<label class="rp-field">Play sound through <select data-act-select="output">' + ["Speakers", "Headphones (not plugged in)", "Monitor speakers (none)"].map(function (o) { return "<option" + (S.audio.output === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label>" +
                 btn("▶ Play test sound", "testSound", null, "primary");
        } else if (sub === "devices") {
          body = '<p><b>Keyboard test:</b> type a few letters.</p><input type="text" class="rp-kbtest" placeholder="Type here…" autocomplete="off">' +
                 '<p><b>Mouse test:</b> ' + btn("🎯 Click the target", "mouseTest") + "</p>";
        } else if (sub === "updates") {
          body = S.app.needsUpdate && !S.app.updated ? '<p>1 update available:</p><p><b>Slides Maker 4.3</b>: fixes freezing when opening large files.</p>' + btn("Download and install", "installUpdate", null, "primary") : "<p>✓ Everything is up to date.</p>";
        } else if (sub === "security") {
          body = "<p><b>Browser extensions:</b></p>" + (S.browser.extension ? '<ul class="rp-nets"><li><span>🧩 Coupon Helper Plus <small>(added 3 days ago, shows ads)</small></span>' + btn("Remove", "removeExt") + "</li></ul>" : '<p class="rp-note">No extensions installed.</p>') +
                 btn("🛡️ Run security scan", "scan", null, "primary") + (S.security.scanned ? ' <span class="rp-okmsg">Last scan: clean</span>' : "");
        }
        return '<div class="rp-subtabs">' + tabs.map(function (t) { return '<button type="button" data-sub="settings:' + t[0] + '" class="' + (sub === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '</div><div class="rp-sbody">' + body + "</div>";
      }
      if (app === "taskmgr") {
        sub = sub || "procs";
        var b2 = "";
        if (sub === "procs") b2 = '<table class="rp-tbl"><tr><th>Program</th><th>CPU</th><th>Memory</th><th></th></tr>' + S.procs.map(function (p) {
          return "<tr><td>" + esc(p.name) + (p.kind === "system" ? ' <small class="rp-sys">system</small>' : p.kind === "customer" ? ' <small class="rp-cust">customer\'s open work</small>' : "") + "</td><td>" + p.cpu + "%</td><td>" + (p.mem / 1000).toFixed(1) + " GB</td><td>" + btn("End task", "endTask", p.id, "small") + "</td></tr>";
        }).join("") + "</table>";
        if (sub === "perf") b2 = '<div class="rp-meters"><div><span>CPU</span><b>' + sim.cpu() + '%</b><i style="width:' + Math.min(100, sim.cpu()) + '%" class="' + (sim.cpu() >= 60 ? "hot" : "") + '"></i></div><div><span>Memory</span><b>' + (sim.mem() / 1000).toFixed(1) + ' of 8 GB</b><i style="width:' + Math.min(100, sim.mem() / 80) + '%" class="' + (sim.mem() >= 6000 ? "hot" : "") + '"></i></div><div><span>CPU temperature</span><b>' + sim.temp() + '°C</b><i style="width:' + Math.min(100, sim.temp()) + '%" class="' + (sim.temp() >= 75 ? "hot" : "") + '"></i></div></div>' + btn("Check performance", "perfCheck") + btn("Check temperature", "tempCheck");
        if (sub === "startup") { var keys = Object.keys(S.startup); b2 = keys.length ? '<table class="rp-tbl"><tr><th>Starts automatically</th><th>Status</th><th></th></tr>' + keys.map(function (k) { var p = S.startup[k]; return "<tr><td>" + esc(p.name) + "</td><td>" + (p.enabled ? "Enabled" : "Disabled") + "</td><td>" + btn(p.enabled ? "Disable" : "Enable", "startup", k, "small") + "</td></tr>"; }).join("") + "</table>" : '<p class="rp-note">No extra startup programs.</p>'; }
        return '<div class="rp-subtabs">' + [["procs", "Processes"], ["perf", "Performance"], ["startup", "Startup apps"]].map(function (t) { return '<button type="button" data-sub="taskmgr:' + t[0] + '" class="' + (sub === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '</div><div class="rp-sbody">' + b2 + "</div>";
      }
      if (app === "printers") {
        return '<div class="rp-sbody"><p><b>Office Printer</b>: ' + (!S.printer.power ? "Offline (turned off)" : !S.printer.cable ? "Not connected" : !S.printer.paper ? "Out of paper" : S.printer.paused ? "Paused" : "Ready") + "</p>" +
          "<p><b>Print queue</b></p>" + (S.printer.queue.length ? '<table class="rp-tbl"><tr><th>Document</th><th>Status</th><th></th></tr>' + S.printer.queue.map(function (j, i) { return "<tr><td>" + esc(j.doc) + "</td><td>" + (j.error ? "⚠ Error" : "Waiting") + "</td><td>" + btn("Cancel", "cancelJob", i, "small") + "</td></tr>"; }).join("") + "</table>" : '<p class="rp-note">The queue is empty.</p>') +
          (S.printer.paused ? btn("Resume printer", "resumePrinter") : "") + btn("🖨️ Print a test page", "printTest", null, "primary") + btn("Reinstall printer driver", "reinstallDriver") + "</div>";
      }
      if (app === "storage") {
        var t = S.storage, used = sim.used(), pct = Math.round(used / t.total * 100);
        var cats = [["temp", "Temporary files", "Leftovers apps make. Safe to delete."], ["trash", "Recycle Bin", "Already-deleted files. Check for anything important first!"], ["installers", "Old program installers (Downloads)", "Setup files for apps that are already installed."], ["docs", "Documents", "The customer's school and work files."], ["photos", "Photos", "The customer's family pictures."], ["apps", "Apps", "Installed programs."], ["system", "System", "Watford OS itself."]];
        return '<div class="rp-sbody"><p><b>' + used + " GB of " + t.total + " GB used (" + pct + '%)</b></p><div class="rp-bar2"><i style="width:' + pct + '%" class="' + (pct >= 85 ? "hot" : "") + '"></i></div>' +
          '<table class="rp-tbl">' + cats.map(function (c) { return "<tr><td><b>" + c[1] + "</b><br><small>" + c[2] + "</small></td><td>" + t[c[0]] + " GB</td><td>" + (c[0] === "apps" || c[0] === "system" ? "" : t[c[0]] ? btn("Delete", "clean", c[0], "small") : "") + "</td></tr>"; }).join("") + "</table>" + btn("Check storage", "storageCheck") + "</div>";
      }
      if (app === "files") {
        var q = ui.fileQ || "";
        var all = [].concat(S.files.misplaced.map(function (f) { return { name: f.name, where: f.where, mis: true }; }), (S.files.restored || []).map(function (n) { return { name: n, where: "Documents › Business", ok: true }; }), [{ name: "grocery-list.txt", where: "Documents" }, { name: "vacation-photo.jpg", where: "Pictures" }]);
        var hits = q ? all.filter(function (f) { return f.name.toLowerCase().indexOf(q.toLowerCase()) !== -1; }) : [];
        return '<div class="rp-sbody"><div class="rp-search"><input type="search" class="rp-fq" placeholder="Search all files…" value="' + esc(q) + '">' + '<button type="button" class="rp-b rp-fgo">Search</button></div>' +
          (q ? "<p><b>Results for \"" + esc(q) + "\":</b></p>" + (hits.length ? '<ul class="rp-nets">' + hits.map(function (f) { return "<li><span>📄 " + esc(f.name) + " <small>in " + esc(f.where) + "</small></span>" + (f.mis ? btn("Move back to Business", "moveBack", f.name, "small") : "") + btn("Open", "openFile", f.name, "small") + "</li>"; }).join("") + "</ul>" : '<p class="rp-note">No files found.</p>') : "") +
          "<p><b>🗑️ Recycle Bin</b></p>" + (S.files.trash.length ? '<ul class="rp-nets">' + S.files.trash.map(function (f) { return "<li><span>" + esc(f.name) + " <small>from " + esc(f.from) + "</small></span>" + btn("Restore", "restore", f.name, "small") + "</li>"; }).join("") + "</ul>" + btn("Empty Recycle Bin", "emptyTrash") : '<p class="rp-note">Empty.</p>') + "</div>";
      }
      if (app === "browser") {
        var page = S.browser.page;
        var shown = { "": "<p>Type an address or click the bookmark.</p>", offline: "<h4>😕 No connection</h4><p>You're not connected to a network.</p>", nointernet: "<h4>😕 No internet</h4><p>Connected to Wi-Fi, but the internet isn't reaching it.</p>", ok: "<h4>🏫 Watford School (practice site)</h4><p>Welcome! Lunch menu, calendar, and homework links.</p>", typo: "<h4>This site can't be found</h4><p>Check the spelling of the address.</p>", other: "<h4>Some other page</h4><p>Not the school website.</p>" }[page || ""];
        return '<div class="rp-sbody"><div class="rp-search"><input type="text" class="rp-url" value="' + esc(S.browser.typed || "") + '" placeholder="Type a web address" aria-label="Web address"><button type="button" class="rp-b rp-go">Go</button></div>' +
          '<p class="rp-bm">⭐ Bookmark: <button type="button" class="rp-link" data-act="browse" data-arg="' + esc(S.browser.bookmark) + '">School website (' + esc(S.browser.bookmark) + ")</button>" + (S.browser.bookmark !== "www.watfordschool.example" ? " " + btn("Fix bookmark spelling", "fixBookmark", null, "small") : "") + "</p>" +
          '<div class="rp-page">' + shown + "</div></div>";
      }
      if (app === "slides") {
        return '<div class="rp-sbody"><p>📽️ <b>Slides Maker</b>: the customer needs <i>Science-Fair-Presentation.slides</i> (a big file with lots of photos).</p>' + btn("Open the presentation", "openApp", null, "primary") + (S.app.frozen ? '<p class="rp-bad">Slides Maker (Not responding). The window won\'t react. Try Task Manager → End task.</p>' : "") + "</div>";
      }
      return "";
    }
    function renderScreen() {
      var S = s(), st = sim.status(), inner;
      if (!st.running) inner = '<div class="rp-dark">' + (S.monitor.on ? "<p>The screen is dark.</p><p class=\"rp-note\">The monitor's light is " + (S.monitor.on ? "on" : "off") + ", but the computer isn't running.</p>" : "<p>The screen is dark, and the monitor's power light is off.</p>") + "</div>";
      else if (!S.monitor.on) inner = '<div class="rp-dark"><p>The screen is completely dark. The monitor\'s power light is off.</p></div>';
      else if (!st.display) inner = '<div class="rp-dark"><div class="rp-osd">No signal<br><small>Input: ' + esc(S.monitor.input) + "</small></div></div>";
      else {
        if (!sim.test("display")) setTimeout(function () { sim.act("sawDesktop"); if (opts.onChange) opts.onChange(); }, 0);
        var app = ui.app;
        inner = '<div class="rp-desk">' +
          '<div class="rp-icons">' + APPS.map(function (a) { return '<button type="button" class="rp-icon" data-app="' + a[0] + '"><span aria-hidden="true">' + a[1] + "</span>" + a[2] + "</button>"; }).join("") + "</div>" +
          (app ? '<div class="rp-win" role="dialog" aria-label="' + esc(APPS.filter(function (a) { return a[0] === app; })[0][2]) + '"><div class="rp-wt"><span>' + APPS.filter(function (a) { return a[0] === app; })[0].slice(1).join(" ") + '</span><button type="button" data-app="" aria-label="Close window">✕</button></div>' + appBody(app) + "</div>" : '<div class="rp-welcome">Double-check the customer\'s complaint, then open the right app.</div>') +
          (S.browser.popup ? '<div class="rp-popup" role="alertdialog" aria-label="Scary pop-up"><div class="rp-pt">⚠️ WARNING!!! <button type="button" class="rp-px" data-act="closePopup" aria-label="Close this tab">✕ close tab</button></div><p><b>YOUR COMPUTER HAS 5 VIRUSES!</b> Call "PC Protection Center" NOW at 1-555-0142 or your files will be DELETED in 5:00 minutes!</p><div class="rp-acts">' + btn("📞 Call support now", "popupClick", "call", "danger") + btn("⬇️ Download Virus Cleaner", "popupClick", "download", "danger") + btn("🙋 Tell the supervisor (adult)", "tellAdult") + "</div></div>" : "") +
          '<div class="rp-task"><button type="button" class="rp-start" data-open="power">⏻ Power</button><span>' + (st.network ? "📶" : "🚫📶") + " " + (S.audio.muted ? "🔇" : "🔊") + (st.running && !st.temp ? ' <b class="rp-hot2">🌡️ ' + sim.temp() + "°C</b>" : "") + "</span></div>" +
          (!st.mouse ? '<div class="rp-frozen"><p>🖱️ The mouse pointer is stuck in the corner and won\'t move. You can\'t click anything on this screen.</p><p class="rp-note">Fix the mouse on the workbench first.</p></div>' : "") +
          "</div>";
      }
      viewEl.innerHTML = '<div class="rp-monitor"><div class="rp-screen">' + inner + '</div><div class="rp-stand"></div></div>';
      var kb = viewEl.querySelector(".rp-kbtest");
      if (kb) kb.addEventListener("input", function () { if (!s().kb.plugged) { kb.value = ""; showMsg({ ok: false, msg: "Nothing appears when you type. The keyboard isn't sending anything.", kind: "software" }); } else if (kb.value.length >= 3 && !sim.test("keyboard")) { doAct("kbTest"); } });
      var go = viewEl.querySelector(".rp-go");
      if (go) { var u = viewEl.querySelector(".rp-url"); go.addEventListener("click", function () { doAct("browse", u.value); }); u.addEventListener("keydown", function (e) { if (e.key === "Enter") doAct("browse", u.value); }); }
      var fgo = viewEl.querySelector(".rp-fgo");
      if (fgo) { var fq = viewEl.querySelector(".rp-fq"); var run = function () { ui.fileQ = fq.value.trim(); if (ui.fileQ) sim.act("search", ui.fileQ); render(); }; fgo.addEventListener("click", run); fq.addEventListener("keydown", function (e) { if (e.key === "Enter") run(); }); }
    }

    /* ===================== modals ===================== */
    function modal(title, html) {
      modalEl.innerHTML = '<div class="rp-dlg" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="rp-dt"><b>' + esc(title) + '</b><button type="button" class="rp-dx" aria-label="Close">✕</button></div><div class="rp-db">' + html + "</div></div>";
      modalEl.hidden = false;
      var prev = document.activeElement;
      modalEl.querySelector(".rp-dx").focus();
      modalEl.querySelector(".rp-dx").addEventListener("click", close);
      modalEl.onkeydown = function (e) { if (e.key === "Escape") close(); };
      function close() { modalEl.hidden = true; modalEl.innerHTML = ""; if (prev && prev.focus) prev.focus(); }
      return close;
    }
    function handbook() {
      modal("Technician handbook",
        "<h4>The troubleshooting steps</h4><ol>" +
        "<li><b>Listen.</b> Read the ticket. What exactly isn't working? What changed?</li>" +
        "<li><b>Check the simple things first.</b> Is it plugged in? Turned on? Cables firmly connected? Right setting chosen?</li>" +
        "<li><b>Change one thing at a time</b> and test after each change, so you know what fixed it.</li>" +
        "<li><b>Restart</b> if settings and cables look right. It clears many glitches but closes open work, so save first.</li>" +
        "<li><b>Swap in a known-good part</b> (spare mouse, spare cable) to find out if a part is broken.</li>" +
        "<li><b>Verify.</b> Test the thing the customer complained about. Don't just guess it's fixed.</li>" +
        "<li><b>Write it up.</b> Tell the customer what was wrong and how to avoid it next time.</li></ol>" +
        "<h4>Safety rules</h4><ul>" +
        "<li>⚡ Shut down AND unplug before opening a computer case.</li>" +
        "<li>⛔ Never open a power supply, monitor, or battery. They can hold dangerous electricity.</li>" +
        "<li>💾 Never erase or reset a computer without the owner's permission and a backup.</li>" +
        "<li>🙋 If something smells like burning, sparks, or is swollen or damaged, stop and get an adult or a qualified technician.</li>" +
        "<li>🚫 Never call phone numbers or download \"fixes\" from pop-ups.</li></ul>" +
        '<p class="rp-note">At school: never unplug or open school computers yourself. Tell your teacher. This repair shop is pretend practice.</p>');
    }
    function advanced() {
      var c = modal("⚠ Advanced repairs", '<p>These are big, slow, or dangerous steps. Real technicians only use them after every simple check, and some never at all.</p><div class="rp-acts">' +
        btn("Reset this PC (erase everything)", "adv", "reset", "danger") + btn("Reinstall the operating system", "adv", "reinstall", "danger") + btn("Open the power supply", "adv", "psu", "danger") + btn("Replace the motherboard", "adv", "board", "danger") + "</div>");
      modalEl.querySelectorAll("[data-act]").forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); c(); doAct(b.dataset.act, b.dataset.arg); }); });
    }
    function powerMenu() {
      var c = modal("Power", '<div class="rp-acts">' + btn("↻ Restart", "restart") + btn("⏻ Shut down", "shutdown") + "</div>");
      modalEl.querySelectorAll("[data-act]").forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); c(); doAct(b.dataset.act); }); });
    }

    /* ===================== wiring ===================== */
    function showMsg(r) {
      if (!r) { msgEl.className = "rp-msg"; msgEl.textContent = ""; return; }
      msgEl.className = "rp-msg " + (r.kind === "unsafe" || r.kind === "destructive" ? "bad" : r.ok ? "ok" : "info");
      msgEl.innerHTML = (KIND_LABEL[r.kind] ? '<span class="rp-kind">' + KIND_LABEL[r.kind] + "</span> " : "") + esc(r.msg);
    }
    function doAct(name, arg) {
      var r = sim.act(name, arg);
      showMsg(r);
      render();
      return r;
    }
    function render() {
      el.querySelectorAll("[data-tab]").forEach(function (b) { var on = b.dataset.tab === ui.tab; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
      var focusSel = document.activeElement && el.contains(document.activeElement) ? (document.activeElement.dataset.part ? '[data-part="' + document.activeElement.dataset.part + '"]' : null) : null;
      if (ui.tab === "bench") renderBench(); else if (ui.tab === "tools") renderTools(); else renderScreen();
      if (focusSel) { var f = viewEl.querySelector(focusSel); if (f) f.focus(); }
      var ol = el.querySelector(".rp-hist ol");
      ol.innerHTML = sim.log.filter(function (e) { return e.a !== "sawDesktop"; }).slice(-60).map(function (e) { return '<li class="k-' + e.kind + '">' + esc(e.msg) + "</li>"; }).join("");
      el.querySelector(".rp-hn").textContent = sim.log.filter(function (e) { return e.a !== "sawDesktop" && e.a !== "inspect"; }).length;
      if (opts.onChange) opts.onChange();
    }

    el.addEventListener("click", function (e) {
      var t = e.target.closest("[data-tab],[data-part],[data-part-go],[data-act],[data-app],[data-sub],[data-open]");
      if (!t || !el.contains(t) || modalEl.contains(t)) return;
      if (t.dataset.tab) { ui.tab = t.dataset.tab; showMsg(null); render(); return; }
      if (t.dataset.partGo) { ui.tab = "bench"; ui.part = t.dataset.partGo; sim.act("inspect", ui.part); render(); return; }
      if (t.dataset.part) { ui.part = t.dataset.part; sim.act("inspect", ui.part); showMsg(null); render(); return; }
      if (t.dataset.act) { doAct(t.dataset.act, t.dataset.arg); return; }
      if (t.dataset.app != null && t.hasAttribute("data-app")) { ui.app = t.dataset.app || null; render(); return; }
      if (t.dataset.sub) { var p = t.dataset.sub.split(":"); ui.sub[p[0]] = p[1]; render(); return; }
      if (t.dataset.open === "handbook") { sim.act("inspect", "handbook"); handbook(); }
      if (t.dataset.open === "advanced") advanced();
      if (t.dataset.open === "power") powerMenu();
    });
    el.addEventListener("keydown", function (e) {
      var t = e.target.closest && e.target.closest("[data-part]");
      if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); t.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
    });
    el.addEventListener("change", function (e) {
      var t = e.target;
      if (t.dataset.actCheck) doAct(t.dataset.actCheck);
      if (t.dataset.actSelect) doAct(t.dataset.actSelect, t.value);
      if (t.dataset.actRange) doAct(t.dataset.actRange, t.value);
    });

    render();
    return { render: render, doAct: doAct, ui: ui, showTab: function (t) { ui.tab = t; render(); } };
  }

  window.RepairBench = { mount: mount };
})();
