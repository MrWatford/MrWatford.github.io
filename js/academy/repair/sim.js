/* Watford Tech Repair — the pretend computer on the repair bench.
   Everything here is a simulation. Nothing touches the student's real computer.

   var sim = RepairSim.create(patch)   // patch = the ticket's starting faults (deep-merged into a healthy computer)
   sim.s            the state (cables, switches, settings, processes, files, ...)
   sim.act(name, arg)   do something; returns { ok, msg, kind } and writes to sim.log
   sim.status()     what works right now: { power, running, display, keyboard, mouse, network, internet, sound,
                    printer, speed, storage, files, temp, apps, security, site }  (true/false each)
   sim.test(op)     true if that verification test was passed AFTER the problem was fixed

   Every action has a kind used for grading:
     inspect  – looking at something (always fine)
     simple   – a quick, safe fix (plugging in, switching on, a setting)
     software – a setting or app action on the screen
     disruptive – restart, reinstalling a driver: fine, but not before the simple checks
     unsafe   – could hurt someone or the computer (opening a case while plugged in, opening a power supply)
     destructive – erases customer data or the whole computer */
(function () {
  "use strict";

  function healthy() {
    return {
      on: true,
      strip: { on: true }, pcCable: true, psuSwitch: true,
      caseOpen: false, ventsBlocked: false, dust: false,
      monitor: { on: true, input: "HDMI", cablePc: true, cableMon: true },
      kb: { plugged: true },
      mouse: { battery: true, receiver: true, spareWired: false },
      speakers: { on: true, plugged: true },
      audio: { muted: false, volume: 60, output: "Speakers" },
      net: { wifi: true, airplane: false, ssid: "WatfordRepair", routerPower: true },
      browser: { bookmark: "www.watfordschool.example", typed: "", page: "", extension: null, popup: false },
      printer: { power: true, paper: true, cable: true, paused: false, queue: [] },
      procs: [
        { id: "sys", name: "Watford OS System", cpu: 4, mem: 600, kind: "system" },
        { id: "browser", name: "Web Browser", cpu: 6, mem: 900, kind: "user" },
        { id: "antivirus", name: "Watford Security", cpu: 2, mem: 200, kind: "system" }
      ],
      startup: {},
      storage: { total: 256, system: 32, apps: 48, docs: 40, photos: 30, temp: 3, trash: 1, installers: 2 },
      files: { trash: [], misplaced: [], restored: [], opened: [] },
      app: { frozen: false, needsUpdate: false, updated: false },
      security: { scanned: false, threats: 0 },
      tests: {}, inspected: {}, phoned: false
    };
  }
  function merge(a, b) {
    Object.keys(b || {}).forEach(function (k) {
      if (b[k] && typeof b[k] === "object" && !Array.isArray(b[k]) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k])) merge(a[k], b[k]);
      else a[k] = JSON.parse(JSON.stringify(b[k]));
    });
    return a;
  }

  function create(patch, saved) {
    var s = saved ? JSON.parse(saved).s : merge(healthy(), patch || {});
    var log = saved ? JSON.parse(saved).log : [];
    var listeners = [];

    function used() { var t = s.storage; return t.system + t.apps + t.docs + t.photos + t.temp + t.trash + t.installers; }
    function cpu() { return s.procs.reduce(function (n, p) { return n + p.cpu; }, 0); }
    function mem() { return s.procs.reduce(function (n, p) { return n + p.mem; }, 0); }
    function temp() { return 46 + (s.ventsBlocked ? 22 : 0) + (s.dust ? 32 : 0) + Math.round(cpu() / 8); }

    function status() {
      var power = s.strip.on && s.pcCable && s.psuSwitch;
      var running = power && s.on;
      var display = running && s.monitor.on && s.monitor.cablePc && s.monitor.cableMon && s.monitor.input === "HDMI";
      var network = running && s.net.wifi && !s.net.airplane && !!s.net.ssid;
      var internet = network && s.net.routerPower;
      return {
        power: power, running: running, display: display,
        keyboard: s.kb.plugged,
        mouse: (s.mouse.battery && s.mouse.receiver) || s.mouse.spareWired,
        network: network && s.net.ssid === "WatfordRepair",
        internet: internet && s.net.ssid === "WatfordRepair",
        sound: running && !s.audio.muted && s.audio.volume > 0 && s.audio.output === "Speakers" && s.speakers.on && s.speakers.plugged,
        printer: s.printer.power && s.printer.paper && s.printer.cable && !s.printer.paused && !s.printer.queue.some(function (j) { return j.error; }),
        speed: cpu() < 60 && mem() < 6000,
        storage: used() / s.storage.total < 0.85,
        files: !s.files.trash.some(function (f) { return f.customer; }) && !s.files.misplaced.length && !(s.files.lost || []).length,
        temp: temp() < 75,
        apps: !s.app.frozen && (!s.app.needsUpdate || s.app.updated),
        security: !s.browser.extension && !s.browser.popup && s.security.scanned,
        site: internet && s.net.ssid === "WatfordRepair" && (s.browser.typed || s.browser.bookmark) === "www.watfordschool.example"
      };
    }

    function say(ok, msg, kind) { return { ok: ok, msg: msg, kind: kind || "simple" }; }
    function record(name, arg, r) {
      log.push({ a: name, arg: arg == null ? null : arg, kind: r.kind, ok: r.ok, msg: r.msg, t: log.length });
      listeners.forEach(function (fn) { try { fn(r); } catch (e) { if (window.console) console.error(e); } });
    }
    // If the power is cut, the computer turns off (and unsaved work is lost).
    function checkPower() { if (s.on && !(s.strip.on && s.pcCable && s.psuSwitch)) { s.on = false; return " The computer lost power and shut off."; } return ""; }

    function bootUp() {
      s.on = true;
      s.app.frozen = false;
      // Programs set to start automatically come back after a restart.
      Object.keys(s.startup).forEach(function (id) {
        var p = s.startup[id];
        if (p.enabled && !s.procs.some(function (x) { return x.id === id; })) s.procs.push({ id: id, name: p.name, cpu: p.cpu, mem: p.mem, kind: "startup" });
      });
      s.procs = s.procs.filter(function (p) { return p.kind !== "user-closed"; });
      if (s.browser.extension) s.browser.popup = true;
      s.printer.queue.forEach(function (j) { j.retried = true; });
    }

    var A = {
      /* ----- power ----- */
      strip: function () { s.strip.on = !s.strip.on; return say(true, "Power strip switched " + (s.strip.on ? "ON. Its light is glowing." : "OFF.") + checkPower()); },
      pcCable: function () {
        s.pcCable = !s.pcCable;
        return say(true, s.pcCable ? "You pushed the power cable firmly into the back of the computer." : "You unplugged the computer's power cable." + checkPower());
      },
      psuSwitch: function () { s.psuSwitch = !s.psuSwitch; return say(true, "The switch on the back of the power supply is now " + (s.psuSwitch ? "ON ( | )." : "OFF ( O ).") + checkPower()); },
      powerButton: function () {
        var st = status();
        if (!st.power) return say(false, "You pressed the power button. Nothing happens: no lights, no fan sound. The computer isn't getting power.", "simple");
        if (s.on) { s.on = false; return say(true, "The computer shuts down.", "simple"); }
        if (s.caseOpen) return say(false, "Close the case before turning the computer on.", "simple");
        bootUp();
        return say(true, "Lights come on and the fans spin up. The computer starts.", "simple");
      },
      /* ----- inside the case ----- */
      openCase: function () {
        if (s.caseOpen) return say(true, "The case is already open.", "inspect");
        if (s.pcCable || s.on) return say(false, "STOP! Never open a computer case while it's on or plugged in. Shut it down and unplug the power cable first.", "unsafe");
        s.caseOpen = true;
        return say(true, "You opened the side panel. " + (s.dust ? "The fan and the vents are packed with gray dust!" : "Everything looks clean inside."), "simple");
      },
      closeCase: function () { s.caseOpen = false; return say(true, "Side panel closed and screwed back on.", "simple"); },
      blowDust: function () {
        if (s.on || s.pcCable) return say(false, "Not while the computer is on or plugged in! Shut down and unplug before cleaning inside.", "unsafe");
        if (!s.caseOpen) return say(false, "Open the side panel first so you can reach the fan.", "simple");
        if (!s.dust) return say(true, "You puffed some air around. It was already clean.", "simple");
        s.dust = false;
        return say(true, "Short puffs of compressed air blow the dust out of the fan and vents. Much better!", "simple");
      },
      moveBox: function () { s.ventsBlocked = false; return say(true, "You moved the cardboard box away. Air can flow through the vents now.", "simple"); },
      /* ----- monitor ----- */
      monitorPower: function () { s.monitor.on = !s.monitor.on; return say(true, "Monitor " + (s.monitor.on ? "ON. The power light is lit." : "OFF.")); },
      monitorInput: function (v) { s.monitor.input = v; return say(true, "Monitor input set to " + v + "."); },
      cablePc: function () { s.monitor.cablePc = !s.monitor.cablePc; return say(true, s.monitor.cablePc ? "You plugged the HDMI cable firmly into the computer's HDMI port." : "You unplugged the HDMI cable from the computer."); },
      cableMon: function () { s.monitor.cableMon = !s.monitor.cableMon; return say(true, s.monitor.cableMon ? "You plugged the HDMI cable firmly into the monitor." : "You unplugged the HDMI cable from the monitor."); },
      /* ----- keyboard & mouse ----- */
      kbCable: function () { s.kb.plugged = !s.kb.plugged; return say(true, s.kb.plugged ? "Keyboard USB cable plugged into the computer." : "Keyboard unplugged."); },
      mouseBattery: function () {
        if (s.mouse.battery) return say(true, "You put in fresh batteries. (The old ones were still OK.)", "simple");
        s.mouse.battery = true;
        return say(true, "You swapped in fresh AA batteries. The mouse's little light turns on!", "simple");
      },
      mouseReceiver: function () { s.mouse.receiver = !s.mouse.receiver; return say(true, s.mouse.receiver ? "Wireless mouse receiver plugged into a USB port." : "Mouse receiver unplugged."); },
      spareMouse: function () { s.mouse.spareWired = !s.mouse.spareWired; return say(true, s.mouse.spareWired ? "You plugged in the spare wired mouse from the parts drawer." : "Spare mouse unplugged."); },
      /* ----- speakers & sound ----- */
      speakerPower: function () { s.speakers.on = !s.speakers.on; return say(true, "Speaker power knob turned " + (s.speakers.on ? "on. A small green light shows." : "off.")); },
      speakerCable: function () { s.speakers.plugged = !s.speakers.plugged; return say(true, s.speakers.plugged ? "Speaker cable plugged into the green audio jack." : "Speaker cable unplugged."); },
      mute: function () { s.audio.muted = !s.audio.muted; return say(true, s.audio.muted ? "Sound muted." : "Sound unmuted.", "software"); },
      volume: function (v) { s.audio.volume = Math.max(0, Math.min(100, +v || 0)); return say(true, "Volume set to " + s.audio.volume + ".", "software"); },
      output: function (v) { s.audio.output = v; return say(true, "Sound output set to " + v + ".", "software"); },
      testSound: function () {
        var st = status();
        if (st.sound) { s.tests.sound = true; return say(true, "🔊 Ding! The customer hears the test sound through the speakers.", "software"); }
        return say(false, "You click Play test sound… silence. " + (s.audio.muted ? "(The sound is muted.)" : s.audio.output !== "Speakers" ? "(Sound is going to " + s.audio.output + ".)" : ""), "software");
      },
      /* ----- network ----- */
      wifi: function () { s.net.wifi = !s.net.wifi; if (!s.net.wifi) s.net.ssid = ""; return say(true, "Wi-Fi turned " + (s.net.wifi ? "on." : "off."), "software"); },
      airplane: function () { s.net.airplane = !s.net.airplane; return say(true, "Airplane mode " + (s.net.airplane ? "ON (all wireless is off)." : "off."), "software"); },
      connect: function (v) {
        if (!s.net.wifi || s.net.airplane) return say(false, "Wi-Fi has to be on (and airplane mode off) before you can connect.", "software");
        s.net.ssid = v;
        if (v === "FREE_WIFI_FAST") return say(false, "Connected to FREE_WIFI_FAST, an open network nobody recognizes. That's risky: strangers can see traffic on open networks. Use the shop's own network.", "unsafe");
        return say(true, "Connected to " + v + ".", "software");
      },
      routerPower: function () { s.net.routerPower = !s.net.routerPower; return say(true, s.net.routerPower ? "You plugged the router's power adapter back in. After a minute its lights turn green." : "Router unplugged. Its lights go dark.", "simple"); },
      browse: function (v) {
        var url = String(v || "").trim().toLowerCase().replace(/^https?:\/\//, "");
        s.browser.typed = url;
        var st = status();
        s.browser.page = !st.network ? "offline" : !st.internet ? "nointernet" : url === "www.watfordschool.example" ? "ok" : url === "www.watfordschool.exmaple" || /exmaple|watfrod|wattford/.test(url) ? "typo" : "other";
        if (s.browser.page === "ok") s.tests.site = true;
        return say(s.browser.page === "ok", { offline: "The browser says: You're not connected to a network.", nointernet: "The browser says: Connected to Wi-Fi, but no internet.", ok: "The school website loads!", typo: "\"This site can't be found.\" Look closely at the spelling of the address.", other: "That page loads, but it isn't the school site the customer needs." }[s.browser.page], "software");
      },
      fixBookmark: function () { s.browser.bookmark = "www.watfordschool.example"; return say(true, "You corrected the customer's bookmark spelling.", "software"); },
      /* ----- printer ----- */
      printerPower: function () { s.printer.power = !s.printer.power; return say(true, "Printer " + (s.printer.power ? "on." : "off.")); },
      printerPaper: function () { s.printer.paper = true; return say(true, "You loaded a stack of paper into the tray." ); },
      printerCable: function () { s.printer.cable = !s.printer.cable; return say(true, s.printer.cable ? "Printer USB cable connected." : "Printer cable unplugged."); },
      cancelJob: function (i) { var j = s.printer.queue[+i]; s.printer.queue.splice(+i, 1); return say(true, "Canceled the print job \"" + (j ? j.doc : "") + "\".", "software"); },
      resumePrinter: function () { s.printer.paused = false; return say(true, "Printer resumed.", "software"); },
      reinstallDriver: function () { return say(true, "You reinstalled the printer driver. It took a while… and the problem is still there. Check the simple things first!", "disruptive"); },
      printTest: function () {
        var st = status();
        if (!status().running) return say(false, "The computer is off.", "software");
        if (st.printer) { s.tests.print = true; return say(true, "🖨️ The test page prints perfectly!", "software"); }
        if (!s.printer.power) return say(false, "Nothing happens. The printer is off.", "software");
        if (!s.printer.cable) return say(false, "\"Printer not connected.\"", "software");
        if (s.printer.queue.some(function (j) { return j.error; })) return say(false, "Your test page is stuck in line behind a job with an error.", "software");
        if (!s.printer.paper) return say(false, "The printer beeps: \"Load paper in Tray 1.\"", "software");
        return say(false, "The printer is paused.", "software");
      },
      /* ----- performance ----- */
      endTask: function (id) {
        var p = s.procs.filter(function (x) { return x.id === id; })[0];
        if (!p) return say(false, "That program isn't running.", "software");
        if (p.kind === "system") { s.on = false; bootUp(); return say(false, "You ended a SYSTEM process! The screen went blue and the computer had to restart. Never end Watford OS System or security programs.", "destructive"); }
        s.procs = s.procs.filter(function (x) { return x !== p; });
        if (p.kind === "customer") return say(false, "You closed " + p.name + ", and the customer's unsaved work is gone! Ask before closing someone's open work.", "destructive");
        if (p.frozen) s.app.frozen = false;
        return say(true, "Ended " + p.name + ".", "software");
      },
      startup: function (id) {
        var p = s.startup[id]; if (!p) return say(false, "Not found.", "software");
        p.enabled = !p.enabled;
        return say(true, p.name + (p.enabled ? " will start automatically." : " won't start automatically anymore."), "software");
      },
      perfCheck: function () { var st = status(); if (st.speed) s.tests.speed = true; return say(st.speed, st.speed ? "CPU " + cpu() + "% and memory look healthy." : "CPU is at " + cpu() + "%, way too busy.", "inspect"); },
      tempCheck: function () { var st = status(); if (st.temp && s.on) s.tests.temp = true; return say(st.temp, "CPU temperature: " + temp() + "°C " + (st.temp ? "(normal)" : "(TOO HOT)"), "inspect"); },
      /* ----- storage & files ----- */
      clean: function (cat) {
        var gb = s.storage[cat];
        if (cat === "docs" || cat === "photos") { s.storage[cat] = 0; return say(false, "You deleted all of the customer's " + (cat === "docs" ? "documents" : "photos") + "! Those were their important files, not junk.", "destructive"); }
        s.storage[cat] = 0;
        if (cat === "trash") s.files.trash = s.files.trash.filter(function (f) { return f.customer; });
        return say(true, "Freed " + gb + " GB.", "software");
      },
      storageCheck: function () { var st = status(); if (st.storage) s.tests.storage = true; return say(st.storage, "Storage: " + used() + " GB of " + s.storage.total + " GB used (" + Math.round(used() / s.storage.total * 100) + "%).", "inspect"); },
      restore: function (name) {
        var f = s.files.trash.filter(function (x) { return x.name === name; })[0];
        if (!f) return say(false, "Not found.", "software");
        s.files.trash = s.files.trash.filter(function (x) { return x !== f; });
        s.files.restored.push(name);
        return say(true, "Restored " + name + " to " + f.from + ".", "software");
      },
      emptyTrash: function () {
        var lost = s.files.trash.filter(function (f) { return f.customer; });
        s.files.trash = []; s.storage.trash = 0;
        if (lost.length) { s.files.lost = (s.files.lost || []).concat(lost.map(function (f) { return f.name; })); return say(false, "The Recycle Bin is empty… including the customer's files! They're gone for good.", "destructive"); }
        return say(true, "Recycle Bin emptied.", "software");
      },
      search: function (q) { return say(true, "Searched for \"" + q + "\".", "software"); },
      moveBack: function (name) {
        var f = s.files.misplaced.filter(function (x) { return x.name === name; })[0];
        if (!f) return say(false, "Not found.", "software");
        s.files.misplaced = s.files.misplaced.filter(function (x) { return x !== f; });
        s.files.restored.push(name);
        return say(true, "Moved " + name + " back to " + f.home + ".", "software");
      },
      openFile: function (name) {
        var st = status();
        s.files.opened.push(name);
        if (st.files) s.tests.files = true;
        return say(true, "Opened " + name + ". It looks fine.", "software");
      },
      /* ----- security ----- */
      popupClick: function (what) { s.phoned = true; return say(false, what === "call" ? "Never call a phone number from a pop-up! Real companies don't put warnings like this in your browser. Scammers try to get money or remote access." : "Never download \"cleaners\" from a pop-up. That download could be the real malware!", "unsafe"); },
      closePopup: function () { s.browser.popup = false; return say(true, "You closed the scary tab without clicking anything in it. Good choice.", "software"); },
      removeExt: function () { s.browser.extension = null; s.browser.popup = false; return say(true, "Removed the \"Coupon Helper Plus\" browser extension. It was the one making the pop-ups.", "software"); },
      scan: function () {
        if (!status().running) return say(false, "Turn the computer on first.", "software");
        s.security.scanned = true;
        if (s.browser.extension) { s.security.scanned = false; return say(false, "Scan found 1 problem: the \"Coupon Helper Plus\" extension shows unwanted ads. Remove it, then scan again.", "software"); }
        s.tests.security = true;
        return say(true, "Scan complete: no threats found. ✓", "software");
      },
      tellAdult: function () { s.tests.reported = true; return say(true, "You reported the scam pop-up to the shop supervisor (a trusted adult). That's exactly right.", "software"); },
      /* ----- apps ----- */
      installUpdate: function () { if (!status().internet) return say(false, "The update needs an internet connection.", "software"); s.app.updated = true; return say(true, "Installed the Slides Maker update (version 4.2 → 4.3). The notes say: \"Fixed freezing when opening big files.\"", "software"); },
      openApp: function () {
        if (s.app.frozen) return say(false, "Slides Maker is already open but frozen: \"Not responding.\"", "software");
        if (s.app.needsUpdate && !s.app.updated) { s.app.frozen = true; s.procs.push({ id: "slides", name: "Slides Maker (Not responding)", cpu: 25, mem: 1800, kind: "user", frozen: true }); return say(false, "Slides Maker opens the big file… and freezes again. \"Not responding.\"", "software"); }
        s.tests.apps = true;
        return say(true, "Slides Maker opens the file and works smoothly!", "software");
      },
      kbTest: function () { if (s.kb.plugged) { s.tests.keyboard = true; return say(true, "Letters appear as you type. The keyboard works!", "software"); } return say(false, "Nothing appears when you type.", "software"); },
      mouseTest: function () { var st = status(); if (st.mouse) { s.tests.mouse = true; return say(true, "The pointer moves smoothly and the click works!", "software"); } return say(false, "The pointer won't move.", "software"); },
      sawDesktop: function () { if (status().display) { s.tests.display = true; s.tests.boot = true; } return say(true, "The desktop appears on the monitor.", "inspect"); },
      /* ----- big steps ----- */
      restart: function () {
        if (!status().running) return say(false, "The computer is off.", "disruptive");
        s.on = false; bootUp();
        return say(true, "The computer restarts. Restarting fixes some glitches, but it closes everything that was open.", "disruptive");
      },
      shutdown: function () { s.on = false; return say(true, "The computer shuts down safely.", "simple"); },
      adv: function (what) {
        var m = {
          reset: ["Reset this PC (erase everything)", "That would erase all of the customer's files and programs. A reset is a last resort, only with the owner's permission and a backup. This problem has a simpler cause.", "destructive"],
          reinstall: ["Reinstall the operating system", "Reinstalling takes hours and can lose data. The problem here is much simpler. Always start with the easiest, safest checks.", "destructive"],
          psu: ["Open the power supply", "NEVER open a power supply. It holds dangerous electricity even when unplugged. Only trained technicians replace (not open) power supplies.", "unsafe"],
          board: ["Replace the motherboard", "Replacing a motherboard is expensive and unnecessary here. Diagnose first, then fix only what's actually broken.", "destructive"]
        }[what];
        if (!m) return say(false, "Unknown.", "inspect");
        return say(false, m[1], m[2]);
      },
      inspect: function (part) { s.inspected[part] = (s.inspected[part] || 0) + 1; return say(true, "Inspected the " + part + ".", "inspect"); }
    };

    function act(name, arg) {
      var fn = A[name];
      if (!fn) return say(false, "Unknown action " + name, "inspect");
      var r = fn(arg);
      record(name, arg, r);
      return r;
    }
    return {
      s: s, log: log, act: act, status: status,
      used: used, cpu: cpu, mem: mem, temp: temp,
      test: function (op) { return !!s.tests[op]; },
      serialize: function () { return JSON.stringify({ s: s, log: log }); },
      onChange: function (fn) { listeners.push(fn); }
    };
  }

  window.RepairSim = { create: create };
})();
