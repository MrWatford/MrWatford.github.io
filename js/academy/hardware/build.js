/* Watford PC Building Lab — the rules. No drawing here, just: what fits, what is connected, and what happens at power-on.
   A build is plain data (PB.blank()). PB.place / PB.take change it and always explain a "no".
   This is a simplified classroom model. Real computers vary by maker. */
(function () {
  "use strict";
  var PB = window.PB, P = PB.parts;
  function g(id) { return id ? P[id] : null; }

  PB.blank = function () { return { case: null, board: null, cpu: null, paste: false, cooler: null, ram: [], storage: [], gpu: null, psu: null, fans: 0, cables: {}, mon: null }; };
  /* turn anything (an old save, a bad file) into a safe build */
  PB.clean = function (o) {
    var s = PB.blank(); if (!o || typeof o !== "object") return s;
    ["case", "board", "cpu", "cooler", "gpu", "psu"].forEach(function (k) { if (typeof o[k] === "string" && P[o[k]] && P[o[k]].type === k) s[k] = o[k]; });
    ["ram", "storage"].forEach(function (k) { if (Array.isArray(o[k])) s[k] = o[k].filter(function (id) { return typeof id === "string" && P[id] && P[id].type === k; }).slice(0, 4); });
    if (!s.case) return PB.blank();
    if (!s.board) { s.cpu = null; s.ram = []; s.gpu = null; s.storage = s.storage.filter(function (id) { return P[id].bus === "SATA"; }); }
    if (!s.cpu) s.cooler = null;
    s.paste = !!o.paste && !!s.cpu; s.fans = Math.max(0, Math.min(3, o.fans | 0));
    if (o.cables && typeof o.cables === "object") PB.CABLES.forEach(function (c) { if (o.cables[c.id]) s.cables[c.id] = true; });
    if (o.mon === "board" || o.mon === "gpu") s.mon = o.mon;
    tidy(s); return s;
  };

  /* ---------- cables ---------- */
  PB.CABLES = [
    { id: "atx24", name: "24-pin motherboard power", to: "motherboard", tip: "The biggest plug. It carries the main power from the power supply to the motherboard.", need: function (s) { return s.psu && s.board; }, miss: "Install the power supply and the motherboard first." },
    { id: "eps8", name: "8-pin CPU power", to: "top corner of the motherboard", tip: "Separate power just for the processor.", need: function (s) { return s.psu && s.board; }, miss: "Install the power supply and the motherboard first." },
    { id: "cpufan", name: "CPU fan wire", to: "CPU_FAN pins", tip: "Lets the motherboard run the cooler's fan.", need: function (s) { return s.cooler && s.board; }, miss: "Install the CPU cooler first." },
    { id: "front", name: "Power button wire", to: "front panel pins", tip: "Connects the case's power button to the motherboard.", need: function (s) { return s.case && s.board; }, miss: "Install the motherboard first." },
    { id: "gpupwr", name: "8-pin graphics power", to: "graphics card", tip: "Extra power for bigger graphics cards. Small cards don't need it.", need: function (s) { return s.psu && s.gpu; }, miss: "Install the power supply and a graphics card first." },
    { id: "satad", name: "SATA data cable", to: "drive and motherboard", tip: "Carries files between a SATA drive and the motherboard.", need: function (s) { return s.board && sata(s).length; }, miss: "Install the motherboard and a SATA drive first. M.2 drives don't use this cable." },
    { id: "satap", name: "SATA power cable", to: "drive", tip: "Carries electricity from the power supply to a SATA drive.", need: function (s) { return s.psu && sata(s).length; }, miss: "Install the power supply and a SATA drive first. M.2 drives don't use this cable." },
    { id: "usb", name: "Keyboard and mouse", to: "USB ports", tip: "They plug in to USB ports on the back.", need: function (s) { return s.board; }, miss: "Install the motherboard first. It holds the USB ports." },
    { id: "mon", name: "Monitor cable (HDMI)", to: "video port", tip: "Sends the picture to the monitor. Plug it into the graphics card if there is one.", need: function (s) { return s.board; }, miss: "Install the motherboard first." },
    { id: "wall", name: "Wall power cord", to: "power supply", tip: "Plug this in last. Unplug it before you touch anything inside.", need: function (s) { return s.psu; }, miss: "Install the power supply first." }
  ];
  PB.cable = function (id) { return PB.CABLES.filter(function (c) { return c.id === id; })[0]; };
  function sata(s) { return s.storage.filter(function (id) { return P[id].bus === "SATA"; }); }
  function m2(s) { return s.storage.filter(function (id) { return P[id].bus === "M.2"; }); }
  PB.sata = sata; PB.m2 = m2;
  PB.sticks = function (s) { return s.ram.reduce(function (n, id) { return n + P[id].sticks; }, 0); };
  PB.isOn = function (s, id) { return id === "mon" ? !!s.mon : !!s.cables[id]; };
  /* the cables this build really needs */
  PB.needed = function (s) {
    return PB.CABLES.filter(function (c) { if (!c.need(s)) return false; return c.id !== "gpupwr" || g(s.gpu).pins > 0; }).map(function (c) { return c.id; });
  };
  function tidy(s) {
    PB.CABLES.forEach(function (c) { if (c.id !== "mon" && s.cables[c.id] && !c.need(s)) delete s.cables[c.id]; });
    if (s.cables.gpupwr && !g(s.gpu).pins) delete s.cables.gpupwr;
    if (s.mon === "gpu" && !s.gpu) s.mon = null;
    if (!s.board) s.mon = null;
  }

  /* ---------- money, power, speed ---------- */
  PB.ids = function (s) { var a = [s.case, s.board, s.cpu, s.cooler, s.gpu, s.psu].filter(Boolean).concat(s.ram, s.storage); for (var i = 0; i < s.fans; i++) a.push("fan-120"); return a; };
  PB.cost = function (s) { return PB.ids(s).reduce(function (n, id) { return n + P[id].price; }, 0); };
  PB.draw = function (s) { return (s.cpu ? g(s.cpu).watts : 0) + (s.gpu ? g(s.gpu).watts : 0) + 60; };
  PB.wantWatts = function (s) { return Math.ceil(PB.draw(s) * 1.4 / 10) * 10; };
  PB.fansIn = function (s) { return s.case ? g(s.case).fans + s.fans : 0; };
  PB.fansNeed = function (s) { var h = (s.cpu ? g(s.cpu).watts : 0) + (s.gpu ? g(s.gpu).watts : 0); return h < 150 ? 1 : h < 340 ? 2 : 3; };
  PB.stats = function (s) {
    var st = s.storage.map(g), ssd = st.filter(function (d) { return d.kind === "SSD"; });
    return { cpu: s.cpu ? g(s.cpu).perf : 0, gfx: s.gpu ? g(s.gpu).perf : s.cpu ? g(s.cpu).igpu : 0, ram: s.ram.reduce(function (n, id) { return n + P[id].gb; }, 0),
      gb: st.reduce(function (n, d) { return n + d.gb; }, 0), ssd: ssd.length > 0, speed: st.reduce(function (n, d) { return Math.max(n, d.speed); }, 0), wifi: !!(s.board && g(s.board).wifi) };
  };
  var TASKS = [["Office work", [3, 1, 8], [4, 1, 16]], ["School and video calls", [4, 1, 8], [5, 2, 16]], ["Gaming", [5, 4, 16], [6, 8, 16]], ["Photo and video editing", [6, 4, 16], [8, 8, 32]]];
  /* 0 = struggles, 1 = okay, 2 = great */
  PB.rate = function (s) {
    var t = PB.stats(s);
    return TASKS.map(function (k) { function ok(n) { return t.cpu >= n[0] && t.gfx >= n[1] && t.ram >= n[2]; } var v = ok(k[2]) ? 2 : ok(k[1]) ? 1 : 0; if (v === 2 && !t.ssd) v = 1; return { task: k[0], v: v }; });
  };

  /* ---------- can this part go in? ---------- */
  function no(why) { return { ok: false, why: why }; }
  var YES = { ok: true };
  PB.can = function (s, id) {
    var p = P[id], c = g(s.case), b = g(s.board), n;
    if (s.cables.wall) return no("The computer is plugged in. <b>Unplug the wall power cord first.</b> That's rule number one.");
    if (p.type === "case") return s.case ? no("There is already a case on the bench. Remove it first.") : YES;
    if (!c) return no("Put a case on the bench first.");
    if (p.type === "board") {
      if (b) return no("There is already a motherboard in the case. Remove it first.");
      return c.forms.indexOf(p.form) >= 0 ? YES : no("This motherboard is <b>" + p.form + "</b> size. The " + c.name + " only fits " + c.forms.join(" and ") + ".");
    }
    if (p.type === "psu") return s.psu ? no("There is already a power supply. Remove it first.") : YES;
    if (p.type === "fan") return PB.fansIn(s) < c.fanMax ? YES : no("The " + c.name + " has no room for more fans.");
    if (p.type === "storage" && p.bus === "SATA") {
      if (sata(s).length >= c.bays) return no("The drive bay in this case is full.");
      return b && sata(s).length >= b.sata ? no("All the SATA ports are used.") : YES;
    }
    if (!b) return no("Install the motherboard first. This part attaches to it.");
    if (p.type === "cpu") {
      if (s.cpu) return no("There is already a processor in the socket. Remove it first.");
      return p.socket === b.socket ? YES : no("This processor needs socket <b>" + p.socket + "</b>, but the motherboard has socket <b>" + b.socket + "</b>. The pins don't line up. Never force it.");
    }
    if (p.type === "cooler") {
      if (!s.cpu) return no("Install the processor first. The cooler sits on top of it.");
      if (s.cooler) return no("There is already a cooler. Remove it first.");
      if (!s.paste) return no("Put <b>thermal paste</b> on the processor first. It helps heat move into the cooler.");
      return p.height <= c.coolerMax ? YES : no("This cooler is " + p.height + " mm tall. The " + c.name + " only has room for " + c.coolerMax + " mm, so the side panel wouldn't close.");
    }
    if (p.type === "ram") {
      if (p.ram !== b.ram) return no("This is <b>" + p.ram + "</b> memory, but the motherboard uses <b>" + b.ram + "</b>. The notch is in a different place, so it won't go in.");
      n = b.slots - PB.sticks(s);
      return p.sticks <= n ? YES : no("Not enough open memory slots. This kit needs " + p.sticks + ", and " + n + " " + (n === 1 ? "is" : "are") + " open.");
    }
    if (p.type === "storage") return m2(s).length < b.m2 ? YES : no("Every M.2 slot on this motherboard is full.");
    if (p.type === "gpu") {
      if (s.gpu) return no("There is already a graphics card. Remove it first.");
      return p.len <= c.gpuMax ? YES : no("This card is " + p.len + " mm long. The " + c.name + " only has room for " + c.gpuMax + " mm.");
    }
    return YES;
  };
  PB.canPaste = function (s) {
    if (s.cables.wall) return no("The computer is plugged in. <b>Unplug the wall power cord first.</b>");
    if (!s.cpu) return no("Install the processor first. The paste goes on top of it.");
    if (s.paste) return no("There is already paste on the processor. A small dot is plenty.");
    return YES;
  };
  PB.canCable = function (s, id, where) {
    var c = PB.cable(id);
    if (PB.isOn(s, id)) return no("That cable is already connected.");
    if (!c.need(s)) return no(c.miss);
    if (s.cables.wall && id !== "usb" && id !== "mon") return no("The computer is plugged in. <b>Unplug the wall power cord first.</b>");
    if (id === "gpupwr") {
      if (!g(s.gpu).pins) return no("The " + g(s.gpu).name + " doesn't need extra power. It gets enough from its slot.");
      if (g(s.psu).pcie < g(s.gpu).pins) return no("The " + g(s.gpu).name + " needs " + g(s.gpu).pins + " graphics plugs, but this power supply has " + g(s.psu).pcie + ". Choose a bigger power supply.");
    }
    if (id === "mon" && where === "gpu" && !s.gpu) return no("There is no graphics card to plug into.");
    return YES;
  };

  /* ---------- change the build ---------- */
  PB.place = function (s, it) {
    var r = it.k === "paste" ? PB.canPaste(s) : it.k === "cable" ? PB.canCable(s, it.id, it.where) : PB.can(s, it.id);
    if (!r.ok) return r;
    if (it.k === "paste") s.paste = true;
    else if (it.k === "cable") { if (it.id === "mon") s.mon = it.where === "gpu" ? "gpu" : "board"; else s.cables[it.id] = true; }
    else { var t = P[it.id].type; if (t === "ram" || t === "storage") s[t].push(it.id); else if (t === "fan") s.fans++; else s[t] = it.id; }
    return YES;
  };
  PB.take = function (s, it) {
    var note = "";
    if (it.k === "cable") { if (it.id === "mon") s.mon = null; else delete s.cables[it.id]; return YES; }
    if (s.cables.wall) return no("The computer is plugged in. <b>Unplug the wall power cord first.</b>");
    if (it.k === "paste") { if (s.cooler) return no("Take the cooler off first."); s.paste = false; return YES; }
    var t = P[it.id].type;
    if (t === "cpu") { if (s.cooler) return no("Take the CPU cooler off first. The processor is under it."); s.cpu = null; s.paste = false; }
    else if (t === "cooler") { s.cooler = null; s.paste = false; note = "You wiped off the old thermal paste. Use fresh paste next time."; }
    else if (t === "ram" || t === "storage") { var i = s[t].indexOf(it.id); if (i >= 0) s[t].splice(i, 1); }
    else if (t === "fan") s.fans = Math.max(0, s.fans - 1);
    else if (t === "board") { if (s.cpu || s.ram.length || s.gpu || m2(s).length) note = "Everything on the motherboard went back to the shelf too."; s.board = s.cpu = s.cooler = s.gpu = null; s.paste = false; s.ram = []; s.storage = sata(s); }
    else if (t === "case") { var b = PB.blank(); Object.keys(b).forEach(function (k) { s[k] = b[k]; }); note = "Everything in the case went back to the shelf too."; }
    else s[t] = null;
    tidy(s); return { ok: true, note: note };
  };

  /* ---------- the compatibility report ---------- */
  PB.check = function (s) {
    var out = [], c = g(s.case), b = g(s.board), u = g(s.cpu), k = g(s.cooler), v = g(s.gpu), w = g(s.psu);
    function add(id, name, state, text) { out.push({ id: id, name: name, state: state, text: text }); }   // state: ok | bad | wait
    if (b && u) add("cpu", "Processor and motherboard", b.series.indexOf(u.series) >= 0 ? "ok" : "bad", b.series.indexOf(u.series) >= 0 ? "Same socket (" + u.socket + "), and the " + b.chipset + " chipset supports it." : "The socket matches, but the " + b.chipset + " chipset only runs series " + b.series.join(" and ") + ". This is a series " + u.series + " processor.");
    else add("cpu", "Processor and motherboard", "wait", "Install both to check them.");
    if (u && k) add("cool", "CPU cooling", k.max >= u.watts ? "ok" : "bad", k.max >= u.watts ? "The cooler handles " + k.max + " W. The processor makes " + u.watts + " W." : "The processor makes " + u.watts + " W of heat, but this cooler only handles " + k.max + " W.");
    else add("cool", "CPU cooling", "wait", "Needs a processor, thermal paste, and a cooler.");
    if (w && u) { var need = PB.wantWatts(s), plugs = !v || w.pcie >= v.pins; add("watts", "Power supply size", w.watts >= need && plugs ? "ok" : "bad", !plugs ? "The graphics card needs " + v.pins + " power plugs. This supply has " + w.pcie + "." : "This build should have at least " + need + " W. You have " + w.watts + " W."); }
    else add("watts", "Power supply size", "wait", "Needs a processor and a power supply.");
    if (u) add("video", "A way to make a picture", u.igpu || v ? "ok" : "bad", v ? "The graphics card makes the picture." : u.igpu ? "The processor has built-in graphics, so a card isn't required." : "This processor has no built-in graphics. Add a graphics card.");
    else add("video", "A way to make a picture", "wait", "Install a processor to check.");
    if (c && u) { var fn = PB.fansNeed(s), fi = PB.fansIn(s); add("air", "Case airflow", fi >= fn ? "ok" : "bad", "This much heat needs " + fn + (fn > 1 ? " case fans" : " case fan") + ". You have " + fi + "."); }
    else add("air", "Case airflow", "wait", "Needs a case and a processor.");
    return out;
  };

  /* ---------- press the power button ----------
     returns { ok, code, light, screen:[lines], title, why, fix, fans } ; light = CPU | DRAM | VGA | BOOT | null */
  PB.power = function (s) {
    var b = g(s.board), u = g(s.cpu), k = g(s.cooler), v = g(s.gpu), w = g(s.psu), pre = ["Watford BIOS", ""];
    function dead(code, why, fix) { return { ok: false, code: code, light: null, fans: false, screen: [], title: "Nothing happens", why: why, fix: fix }; }
    function stop(code, light, title, why, fix, screen) { return { ok: false, code: code, light: light, fans: true, screen: screen || [], title: title, why: why, fix: fix }; }
    if (!s.case || !b) return dead("empty", "There isn't a computer to turn on yet.", "Start with a case and a motherboard.");
    if (!w) return dead("nopsu", "No power supply is installed, so there is no electricity.", "Install a power supply.");
    if (!s.cables.wall) return dead("wall", "The computer isn't plugged in to the wall.", "Connect the wall power cord.");
    if (!s.cables.atx24) return dead("atx24", "The motherboard has no main power.", "Connect the 24-pin motherboard power cable.");
    if (!s.cables.front) return dead("front", "You pressed the button, but the motherboard never got the message.", "Connect the power button wire to the front panel pins.");
    if (!u) return stop("nocpu", "CPU", "Fans spin, then stop", "There is no processor to run anything.", "Install a processor.");
    if (!s.cables.eps8) return stop("eps8", "CPU", "Fans spin, but the screen stays black", "The processor has no power of its own.", "Connect the 8-pin CPU power cable.");
    if (b.series.indexOf(u.series) < 0) return stop("chipset", "CPU", "Fans spin, but the screen stays black", "The processor fits the socket, but the " + b.chipset + " chipset doesn't know how to run a series " + u.series + " processor.", "Choose a processor or motherboard from the same series.");
    if (!k) return stop("nocooler", "CPU", "It turns on, then shuts off", "With no cooler, the processor got too hot in seconds and shut down to protect itself.", "Add thermal paste and a CPU cooler.");
    if (!s.ram.length) return stop("noram", "DRAM", "Beep, beep, beep. The screen stays black", "The computer has no memory to work in.", "Install RAM.");
    if (v && v.pins && !s.cables.gpupwr) return stop("gpupwr", "VGA", "Fans spin, but there is no picture", "The graphics card isn't getting enough power.", "Connect the 8-pin graphics power cable.");
    if (!v && !u.igpu) return stop("novideo", "VGA", "Fans spin, but there is no picture", "This processor has no built-in graphics, and there is no graphics card.", "Install a graphics card.");
    if (!s.mon) return stop("nomon", null, "It sounds like it's running, but the monitor is dark", "The monitor cable isn't connected.", "Connect the monitor cable.");
    if (s.mon === "board" && v) return stop("monport", null, "No signal", "The computer is making its picture on the graphics card, but the monitor is plugged in to the motherboard.", "Move the monitor cable to the graphics card.", ["NO SIGNAL"]);
    if (!s.cables.cpufan) return stop("cpufan", null, "CPU FAN ERROR", "The motherboard can't tell that the cooler's fan is spinning, so it stopped to keep the processor safe.", "Connect the CPU fan wire.", pre.concat(["CPU FAN ERROR", "Fan speed: 0 RPM", "", "System halted."]));
    if (!s.cables.usb) return stop("usb", null, "Keyboard not detected", "The computer can't find a keyboard.", "Connect the keyboard and mouse.", pre.concat(["Keyboard not detected.", "Connect a keyboard to continue."]));
    if (k.max < u.watts) return stop("weakcool", "CPU", "It runs for a minute, then shuts off", "The processor makes " + u.watts + " W of heat, but the cooler only handles " + k.max + " W.", "Install a stronger cooler.", pre.concat(["WARNING: CPU temperature 100 °C", "Shutting down to protect the processor."]));
    if (w.watts < PB.wantWatts(s)) return stop("weakpsu", null, "It shuts off when it works hard", "This build needs a power supply of at least " + PB.wantWatts(s) + " W. This one is " + w.watts + " W.", "Install a bigger power supply.", pre.concat(["Power test: FAILED", "Not enough power for these parts."]));
    if (PB.fansIn(s) < PB.fansNeed(s)) return stop("air", null, "The case is getting too hot", "This much heat needs " + PB.fansNeed(s) + " case fans, and you have " + PB.fansIn(s) + ".", "Add another case fan.", pre.concat(["WARNING: case temperature high", "Improve airflow before using this computer."]));
    var sd = sata(s), drives = m2(s).concat(s.cables.satad && s.cables.satap ? sd : []);
    if (!drives.length) return stop("noboot", "BOOT", "No boot device found", sd.length ? "A SATA drive is installed, but it needs two cables: one for data and one for power." : "There is no storage drive, so there is no operating system to load.", sd.length ? "Connect the SATA data and SATA power cables." : "Install a storage drive.", pre.concat(["No boot device found.", "Insert a drive that has an operating system."]));
    if (sd.length && drives.length < s.storage.length) return stop("halfsata", null, "One drive is missing", "The computer starts, but it can't see the SATA drive because a cable is missing.", "Connect the SATA data and SATA power cables.", pre.concat(["Drives found: " + drives.length + " of " + s.storage.length, "Check the SATA cables."]));
    var t = PB.stats(s);
    return { ok: true, code: "ok", light: null, fans: true, title: "It works!", why: "Every startup test passed.", fix: "", screen: pre.concat(["Processor: " + u.name + "  OK", "Memory: " + t.ram + " GB " + b.ram + "  OK", "Graphics: " + (v ? v.name : "built in") + "  OK", "Storage: " + drives.map(function (id) { return PB.size(P[id].gb) + " " + P[id].kind; }).join(" + ") + "  OK", "Cooling: OK   Power: OK", "", "All tests passed. Starting Watford OS…"]) };
  };

  /* ---------- does it meet the customer's needs? ----------
     need: { budget, cpu, gfx, ram, gb, ssd, wifi } */
  PB.meets = function (s, need) {
    var t = PB.stats(s), out = [];
    function add(k, text, ok, have) { out.push({ k: k, text: text, ok: ok, have: have }); }
    if (need.cpu) add("cpu", "Processor speed score of " + need.cpu + " or more", t.cpu >= need.cpu, t.cpu || "none");
    if (need.gfx) add("gfx", "Graphics score of " + need.gfx + " or more", t.gfx >= need.gfx, t.gfx || "none");
    if (need.ram) add("ram", "At least " + need.ram + " GB of memory", t.ram >= need.ram, t.ram + " GB");
    if (need.gb) add("gb", "At least " + PB.size(need.gb) + " of storage", t.gb >= need.gb, t.gb ? PB.size(t.gb) : "none");
    if (need.ssd) add("ssd", "A solid state drive (SSD), so it starts fast", t.ssd, t.ssd ? "yes" : "no");
    if (need.wifi) add("wifi", "Built-in Wi-Fi", t.wifi, t.wifi ? "yes" : "no");
    if (need.budget) add("budget", "Costs $" + need.budget.toLocaleString("en-US") + " or less", PB.cost(s) <= need.budget && PB.cost(s) > 0, "$" + PB.cost(s).toLocaleString("en-US"));
    return out;
  };
  /* wire up every cable a build needs (used for example computers and tests) */
  PB.wire = function (s, skip) { skip = skip || []; PB.needed(s).forEach(function (id) { if (skip.indexOf(id) >= 0) return; if (id === "mon") s.mon = s.gpu ? "gpu" : "board"; else s.cables[id] = true; }); return s; };
  PB.make = function (o, skip) { var s = PB.blank(); Object.keys(o).forEach(function (k) { s[k] = Array.isArray(o[k]) ? o[k].slice() : o[k]; }); s.paste = o.paste !== false && !!s.cpu; return PB.wire(s, skip); };
})();
