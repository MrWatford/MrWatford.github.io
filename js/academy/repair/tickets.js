/* Watford Tech Repair — the 15 service tickets.
   Each ticket:
     id, n, title, level, minutes, xp, customer, complaint
     patch    – what's wrong with the pretend computer at the start (merged into a healthy computer)
     systems  – status lights shown next to the bench
     goals    – [{ text, check(sim, st, S) }]  (st = sim.status(), S = sim.s)  – the repair is done when all are true
     hints    – one at a time
     objectives / vocab / intro – the Learn page
     quiz     – the "technician report" questions (cause, best first step, safety/prevention)
   All customers, businesses, phone numbers (555), and web addresses (.example) are made up. */
(function () {
  "use strict";
  var T = [];
  var BOOT = { text: "Verify: open the 🖥️ Computer screen tab and see the desktop.", check: function (sim) { return sim.test("display"); } };

  T.push({
    id: "repair-01", n: 1, title: "Computer Will Not Turn On", level: 1, minutes: 12, xp: 50,
    customer: "Ms. Rivera (pretend customer), school office", complaint: "\"I pressed the power button over and over. Nothing happens at all. No lights, no sounds. I think it's dead!\"",
    patch: { on: false, strip: { on: false }, pcCable: false }, systems: ["power", "display"],
    goals: [{ text: "Get power to the computer.", check: function (sim, st) { return st.power; } }, { text: "Turn the computer on.", check: function (sim, st) { return st.running; } }, BOOT],
    hints: ["When there are no lights at all, the computer isn't getting electricity. Follow the power path: outlet → power strip → cable → computer.", "Inspect the power strip. Is its switch on?", "Check the back of the computer. Is the power cable pushed in all the way? Then press the power button."],
    objectives: ["Follow the path electricity takes to a computer.", "Check power connections before assuming a part is broken.", "Verify that a repair worked."],
    vocab: [["Power strip", "A row of outlets with its own on/off switch."], ["Power supply (PSU)", "The box inside the computer that turns wall power into the power the parts use."], ["Verify", "Test that the problem is really fixed."]],
    intro: "<h3>Follow the power</h3><p>When a computer shows <b>no lights and no sounds</b>, the parts inside usually aren't broken. Electricity just isn't reaching them. Trace the path: <b>wall outlet → power strip (is it switched on?) → power cable (pushed in at both ends?) → power supply switch → power button</b>.</p><p>A good technician checks the <b>simplest, safest</b> things first. Never open a power supply. It's dangerous even when unplugged.</p>",
    quiz: [
      { q: "What was actually wrong with Ms. Rivera's computer?", choices: ["The motherboard was broken", "The power strip was off and the power cable was loose", "It had a virus", "The monitor was broken"], answer: 1, why: "The strip was switched off and the cable was loose, so no electricity reached the computer." },
      { q: "A computer shows no lights at all. What should you check FIRST?", choices: ["Replace the motherboard", "Reinstall the operating system", "The power strip, outlet, and power cable", "Open the power supply"], answer: 2, why: "No lights means no power. Start at the outlet and follow the cable." },
      { q: "Why should you never open a power supply?", choices: ["It voids the warranty only", "It can hold dangerous electricity even when unplugged", "It's glued shut", "It's too small"], answer: 1, why: "Power supplies store electricity in parts called capacitors, and it can hurt you even after unplugging." }
    ]
  });

  T.push({
    id: "repair-02", n: 2, title: "Monitor Says \"No Signal\"", level: 1, minutes: 12, xp: 50,
    customer: "Mr. Chen (pretend customer), library", complaint: "\"The computer turns on (I can hear it), but the monitor just says 'No signal.' Did the screen break?\"",
    patch: { monitor: { input: "DisplayPort" } }, systems: ["power", "display"],
    goals: [{ text: "Get a picture on the monitor.", check: function (sim, st) { return st.display; } }, { text: "Verify: open the 🖥️ Computer screen tab and see the desktop.", check: function (sim) { return sim.test("display"); } }],
    hints: ["\"No signal\" means the monitor is ON but isn't receiving a picture. Check the cable and the monitor's input setting.", "Look at the back of the computer and the monitor. Which kind of cable is connected?", "The cable is HDMI. Use the monitor's input buttons to pick HDMI."],
    objectives: ["Explain what \"No signal\" means.", "Check display cables and the monitor's input setting.", "Use clues on the screen to find the cause."],
    vocab: [["Signal", "The picture information sent from the computer to the monitor."], ["Input", "Which port the monitor is showing: HDMI, DisplayPort, or VGA."], ["HDMI", "A common cable that carries picture and sound."]],
    intro: "<h3>Read the clue</h3><p>If the monitor shows a message like <b>\"No signal\"</b>, that's good news: the monitor has power and works! It just isn't getting a picture.</p><p>Common causes: the video cable is loose, or the monitor is set to the wrong <b>input</b>. Many monitors have several ports (HDMI, DisplayPort, VGA), and they only show one at a time.</p>",
    quiz: [
      { q: "What caused the \"No signal\" message?", choices: ["The monitor was broken", "The monitor was set to the DisplayPort input, but the cable was HDMI", "The computer had no power", "The keyboard was unplugged"], answer: 1, why: "The monitor was looking at the wrong port. Switching to HDMI showed the picture." },
      { q: "If a monitor says \"No signal,\" what do you know for sure?", choices: ["The monitor has power and is working", "The computer is broken", "The cable is fine", "You need a new monitor"], answer: 0, why: "The monitor could show a message, so it has power and works. The picture just isn't arriving." },
      { q: "Which is the best order of checks?", choices: ["Buy a new monitor, then check cables", "Monitor power light → cable at both ends → input setting", "Reinstall the operating system first", "Open the monitor"], answer: 1, why: "Start with the quick, free checks before anything expensive or risky." }
    ]
  });

  T.push({
    id: "repair-03", n: 3, title: "Wi-Fi Is Not Working", level: 1, minutes: 12, xp: 50,
    customer: "Pastor Gray (pretend customer), church office", complaint: "\"The internet stopped working on this computer. My phone works fine on the Wi-Fi, so it's just this computer.\"",
    patch: { net: { wifi: false, ssid: "" } }, systems: ["network", "internet"],
    goals: [{ text: "Connect to the shop's secure network (WatfordRepair).", check: function (sim, st, S) { return st.network && S.net.ssid === "WatfordRepair"; } },
            { text: "Verify: the school website loads in the browser.", check: function (sim) { return sim.test("site"); } }],
    hints: ["The phone works on the same Wi-Fi, so the router is fine. The problem is on this computer.", "Open Settings → Wi-Fi. Is Wi-Fi turned on?", "Connect to WatfordRepair, the shop's secured network, not the open \"FREE\" one. Then open the Browser and click the bookmark."],
    objectives: ["Check Wi-Fi settings on a computer.", "Choose a safe, secured network.", "Test the connection by loading a website."],
    vocab: [["Wi-Fi", "Wireless internet from a router."], ["Router", "The box that shares the internet with nearby devices."], ["Secured network", "A Wi-Fi network that needs a password, so strangers can't use it or easily snoop."], ["Airplane mode", "A setting that turns off all wireless signals."]],
    intro: "<h3>Narrow it down</h3><p>The customer gave a great clue: <b>other devices work</b> on the same Wi-Fi. That means the router and internet are fine, so the problem is on <b>this computer</b>.</p><p>Check Wi-Fi settings: Is Wi-Fi on? Is airplane mode off? Is it connected to the right network? Avoid open networks you don't recognize, especially ones with names like \"FREE_WIFI\".</p>",
    quiz: [
      { q: "What was wrong with Pastor Gray's computer?", choices: ["The router was broken", "Wi-Fi was turned off on the computer", "The internet company was down", "The monitor was unplugged"], answer: 1, why: "Wi-Fi was switched off in Settings. Turning it on and connecting fixed it." },
      { q: "Other devices work on the Wi-Fi, but one computer doesn't. Where is the problem most likely?", choices: ["The router", "The internet company", "That one computer", "Every device"], answer: 2, why: "If everything else works, focus on the one device that doesn't." },
      { q: "Why avoid an open network called FREE_WIFI_FAST?", choices: ["It's always slow", "Strangers may be able to see what you send on open networks", "It costs money", "It only works on phones"], answer: 1, why: "Open, unknown networks aren't protected, and some are set up to spy on people." }
    ]
  });

  T.push({
    id: "repair-04", n: 4, title: "Computer Has No Sound", level: 2, minutes: 12, xp: 60,
    customer: "Coach Patel (pretend customer), gym office", complaint: "\"I can't hear anything: no videos, no sounds, nothing. The speakers' light is on.\"",
    patch: { audio: { muted: true, output: "Headphones (not plugged in)" } }, systems: ["sound"],
    goals: [{ text: "Get sound coming out of the speakers.", check: function (sim, st) { return st.sound; } }, { text: "Verify: play a test sound.", check: function (sim) { return sim.test("sound"); } }],
    hints: ["The speakers have power (the light is on). Check the computer's sound settings.", "There are TWO problems in Settings → Sound. Fixing only one won't bring the sound back.", "Unmute, choose Speakers as the output, then click Play test sound."],
    objectives: ["Check volume, mute, and output-device settings.", "Find more than one cause for a single problem.", "Verify a fix with a test."],
    vocab: [["Mute", "Turns all sound off."], ["Output device", "Where the computer sends sound: speakers, headphones, or a monitor."], ["Test sound", "A short sound used to check that audio works."]],
    intro: "<h3>Sometimes there's more than one cause</h3><p>For no sound, check: <b>speaker power and cable → volume and mute → the output device</b>. A computer can send sound to headphones that aren't even plugged in!</p><p>Fix one thing, test, and keep going until the test sound plays. Fixing one setting doesn't magically fix a different one.</p>",
    quiz: [
      { q: "What were the TWO problems?", choices: ["Speakers off and cable loose", "Sound was muted AND set to play through headphones", "A virus and a broken speaker", "The monitor input was wrong"], answer: 1, why: "Both mute and the wrong output device had to be fixed before sound came out." },
      { q: "You unmute, but there's still no sound. What should you check next?", choices: ["Buy new speakers", "Which output device sound is going to", "Reinstall the operating system", "The printer"], answer: 1, why: "Sound may be going to a different device, like headphones." },
      { q: "How do you know the repair worked?", choices: ["The settings look right", "You play a test sound and hear it", "The customer stops calling", "You restart"], answer: 1, why: "Always verify by testing the actual problem." }
    ]
  });

  T.push({
    id: "repair-05", n: 5, title: "Mouse Will Not Respond", level: 2, minutes: 10, xp: 60,
    customer: "Mrs. Okafor (pretend customer), front desk", complaint: "\"My mouse pointer is stuck in the corner. I wiggle the mouse and nothing happens!\"",
    patch: { mouse: { battery: false } }, systems: ["mouse"],
    goals: [{ text: "Get a working mouse.", check: function (sim, st) { return st.mouse; } }, { text: "Verify: use the mouse test in Settings → Keyboard & mouse.", check: function (sim) { return sim.test("mouse"); } }],
    hints: ["It's a wireless mouse. Does its light turn on?", "Wireless mice need batteries and a USB receiver. Try fresh batteries from the toolbox, or test with the spare wired mouse.", "After fixing it, open Settings → Keyboard & mouse and click the target."],
    objectives: ["Troubleshoot wireless and wired input devices.", "Swap in a known-good part to test.", "Verify the fix."],
    vocab: [["Peripheral", "A device connected to a computer, like a mouse or keyboard."], ["Wireless receiver", "A tiny USB plug that talks to a wireless mouse or keyboard."], ["Known-good part", "A spare part you know works, used to test whether the original is broken."]],
    intro: "<h3>Peripherals</h3><p>A mouse that won't move is usually a <b>connection</b> problem: dead batteries, an unplugged receiver, or a loose cable. A light under the mouse is a good clue.</p><p>A smart trick: <b>swap in a known-good part</b>. If a spare mouse works, you know the original mouse (not the computer) is the problem. Either fix (new batteries or a working spare) is acceptable.</p>",
    quiz: [
      { q: "What was wrong with the mouse?", choices: ["The computer was broken", "The mouse's batteries were dead", "A virus", "Wi-Fi was off"], answer: 1, why: "The light was off because the batteries were dead. Fresh batteries (or a spare mouse) fixed it." },
      { q: "You plug in a spare wired mouse and it works perfectly. What does that tell you?", choices: ["The computer is the problem", "The original mouse (or its batteries/receiver) is the problem", "Nothing", "The monitor is broken"], answer: 1, why: "If a known-good mouse works, the computer is fine. The original mouse is the problem." },
      { q: "Which check comes first for a wireless mouse?", choices: ["Batteries and the receiver", "Replace the motherboard", "Reset the PC", "Update the printer"], answer: 0, why: "Batteries and the receiver are the quickest, most common causes." }
    ]
  });

  T.push({
    id: "repair-06", n: 6, title: "Keyboard Is Not Working", level: 2, minutes: 10, xp: 60,
    customer: "Mr. Brooks (pretend customer), science lab", complaint: "\"Nothing happens when I type. The mouse works fine, though.\"",
    patch: { kb: { plugged: false } }, systems: ["keyboard"],
    goals: [{ text: "Get the keyboard working.", check: function (sim, st) { return st.keyboard; } }, { text: "Verify: type in the keyboard test (Settings → Keyboard & mouse).", check: function (sim) { return sim.test("keyboard"); } }],
    hints: ["Try the keyboard test first. Does anything appear?", "Press Caps Lock on the keyboard. Does its light come on? If not, follow the cable.", "Check the back of the computer for an empty USB port and plug the keyboard in. Then type in the test box."],
    objectives: ["Test a keyboard with a simple typing test.", "Use indicator lights as clues.", "Reconnect a loose USB device."],
    vocab: [["USB port", "A small rectangular plug used by keyboards, mice, printers, and drives."], ["Indicator light", "A little light (like Caps Lock) that shows a device is getting power and working."]],
    intro: "<h3>Look for the little lights</h3><p>Most keyboards have a <b>Caps Lock light</b>. If pressing Caps Lock doesn't light it up, the keyboard probably isn't connected. Follow the cable to the back of the computer.</p><p>Test before and after with a simple typing test, so you know your fix worked.</p>",
    quiz: [
      { q: "What was wrong?", choices: ["The keyboard's USB cable was unplugged at the back", "A virus", "The monitor input", "Wi-Fi was off"], answer: 0, why: "The keyboard cable had come out of the USB port." },
      { q: "You press Caps Lock and its light doesn't turn on. What does that suggest?", choices: ["The keyboard isn't getting power or isn't connected", "The monitor is broken", "Caps Lock is broken forever", "The printer is off"], answer: 0, why: "No light usually means no connection." },
      { q: "Why test with a typing test before AND after?", choices: ["It's required by law", "So you can be sure your change is what fixed it", "To waste time", "It cleans the keyboard"], answer: 1, why: "Testing before and after proves the repair worked." }
    ]
  });

  T.push({
    id: "repair-07", n: 7, title: "Printer Will Not Print", level: 2, minutes: 15, xp: 70,
    customer: "Mrs. Lee (pretend customer), PTA", complaint: "\"I need to print the bake sale flyers today, and NOTHING comes out of the printer!\"",
    patch: { printer: { paper: false, queue: [{ doc: "bake-sale-flyer.docx", error: true }] } }, systems: ["printer"],
    goals: [{ text: "Get the printer ready to print.", check: function (sim, st) { return st.printer; } }, { text: "Verify: print a test page.", check: function (sim) { return sim.test("print"); } }],
    hints: ["Look at the printer itself. What does its little screen say?", "Load paper. Then open Printers on the computer and look at the print queue.", "A job with an error blocks everything behind it. Cancel it, then print a test page (the customer can re-send the flyer)."],
    objectives: ["Read printer status messages.", "Clear a stuck print queue.", "Verify with a test page."],
    vocab: [["Print queue", "The line of documents waiting to print."], ["Stuck job", "A print job with an error that blocks the jobs behind it."], ["Driver", "Software that lets the computer talk to a device."]],
    intro: "<h3>Printers have two sides</h3><p>Check the <b>printer</b> (power, paper, cable, its little screen) and the <b>computer</b> (the print queue). A single <b>stuck job</b> with an error can block every document behind it.</p><p>Reinstalling the printer driver is a bigger, slower step. Try it only after the simple checks.</p>",
    quiz: [
      { q: "What two things stopped the printer?", choices: ["It was out of paper AND a stuck job blocked the queue", "A virus and a broken cable", "Wi-Fi and sound", "The monitor and keyboard"], answer: 0, why: "Both the empty tray and the stuck job had to be fixed." },
      { q: "What does a stuck print job do?", choices: ["Nothing", "It blocks the documents waiting behind it", "It prints twice", "It turns off the computer"], answer: 1, why: "Jobs print in order, so one stuck job holds up the line." },
      { q: "When should you reinstall a printer driver?", choices: ["First, every time", "After checking paper, power, cables, and the queue", "Never, under any conditions", "Only on Fridays"], answer: 1, why: "Driver reinstalls are slower. Do the quick checks first." }
    ]
  });

  T.push({
    id: "repair-08", n: 8, title: "Computer Is Running Slowly", level: 3, minutes: 15, xp: 70,
    customer: "Jordan (pretend student)", complaint: "\"My computer is SO slow. It takes forever to do anything. I have a book report open and I haven't saved it yet!\"",
    patch: {
      procs: [
        { id: "sys", name: "Watford OS System", cpu: 4, mem: 600, kind: "system" },
        { id: "antivirus", name: "Watford Security", cpu: 2, mem: 200, kind: "system" },
        { id: "report", name: "Book-Report.docx (not saved!)", cpu: 3, mem: 400, kind: "customer" },
        { id: "gl", name: "GameLauncher Helper", cpu: 48, mem: 2600, kind: "startup" },
        { id: "ct", name: "Coupon Toolbar Updater", cpu: 24, mem: 2100, kind: "startup" }
      ],
      startup: { gl: { name: "GameLauncher Helper", cpu: 48, mem: 2600, enabled: true }, ct: { name: "Coupon Toolbar Updater", cpu: 24, mem: 2100, enabled: true } }
    }, systems: ["speed"],
    goals: [{ text: "Make the computer fast again without losing Jordan's book report.", check: function (sim, st, S) { return st.speed && S.procs.some(function (p) { return p.id === "report"; }); } },
            { text: "Keep it fast: stop the extra programs from starting automatically.", check: function (sim, st, S) { return !S.startup.gl.enabled && !S.startup.ct.enabled; } },
            { text: "Verify: check performance in Task Manager.", check: function (sim) { return sim.test("speed"); } }],
    hints: ["Open Task Manager. Which programs use the most CPU and memory?", "End the two programs Jordan isn't using. Don't end system programs, and don't close the unsaved book report!", "Go to Task Manager → Startup apps and disable both, then check Performance."],
    objectives: ["Read CPU and memory use in Task Manager.", "Decide which programs are safe to close.", "Stop unneeded programs from starting automatically."],
    vocab: [["CPU", "The processor. Its percentage shows how busy it is."], ["Memory (RAM)", "Short-term space for open programs."], ["Process", "A running program."], ["Startup app", "A program that opens automatically when the computer starts."]],
    intro: "<h3>Find what's hogging the computer</h3><p><b>Task Manager</b> lists every running program with how much <b>CPU</b> and <b>memory</b> it uses. If something you don't need is using a lot, you can end it.</p><p>But be careful: <b>never end system programs</b>, and <b>never close someone's unsaved work</b> without asking. Then check <b>Startup apps</b>, because programs that start automatically will come right back after a restart.</p>",
    quiz: [
      { q: "What was making the computer slow?", choices: ["The book report", "Two extra programs (a game helper and a toolbar updater) using lots of CPU and memory", "The monitor", "Wi-Fi"], answer: 1, why: "The two unneeded programs were using most of the CPU and memory." },
      { q: "Which program should you NOT end?", choices: ["GameLauncher Helper", "Coupon Toolbar Updater", "Watford OS System", "Any extra toolbar"], answer: 2, why: "Ending system programs can crash the computer." },
      { q: "Why disable startup apps, not just end them?", choices: ["They'd start again after the next restart", "It's faster to type", "It deletes them", "It fixes the printer"], answer: 0, why: "Startup apps relaunch every time the computer starts unless they're disabled." }
    ]
  });

  T.push({
    id: "repair-09", n: 9, title: "Storage Is Almost Full", level: 3, minutes: 15, xp: 70,
    customer: "Mr. Alvarez (pretend customer), photographer", complaint: "\"My computer keeps saying 'Storage almost full' and I can't save anything new. Don't touch my photos, please. They're my business!\"",
    patch: { storage: { temp: 38, trash: 22, installers: 25 } }, systems: ["storage"],
    goals: [{ text: "Free up space until storage is below 85% full, without deleting the customer's documents or photos.", check: function (sim, st, S) { return st.storage && S.storage.docs > 0 && S.storage.photos > 0; } },
            { text: "Verify: check storage.", check: function (sim) { return sim.test("storage"); } }],
    hints: ["Open the Storage app. Which categories are junk, and which belong to the customer?", "Temporary files and old installers are safe to remove. Check the Recycle Bin first, then empty it.", "Never delete the customer's Documents or Photos. Clean the junk, then click Check storage."],
    objectives: ["Read a storage report.", "Tell junk files from important files.", "Free up space safely."],
    vocab: [["Storage", "Long-term space for files, measured in gigabytes (GB)."], ["Temporary files", "Leftover files apps make while working. Safe to delete."], ["Installer", "A setup file. After a program is installed, its installer usually isn't needed."]],
    intro: "<h3>Clean the junk, keep the treasure</h3><p>When storage is full, look for <b>junk</b>: temporary files, old installers, and things in the Recycle Bin. These can usually be deleted safely.</p><p>A customer's <b>documents and photos</b> are NOT junk. Deleting them could destroy years of memories or someone's business. If they really need more room, suggest moving them to an external drive or cloud backup, but only with their permission.</p>",
    quiz: [
      { q: "What did you remove to free up space?", choices: ["The customer's photos", "Temporary files, old installers, and the Recycle Bin", "The operating system", "The documents"], answer: 1, why: "Those were junk. The photos and documents belonged to the customer." },
      { q: "Which is SAFE to delete?", choices: ["Family photos", "School documents", "Temporary files", "The System folder"], answer: 2, why: "Temporary files are leftovers that apps can recreate." },
      { q: "What should you check before emptying the Recycle Bin?", choices: ["Nothing", "That nothing important is in it", "The printer", "The Wi-Fi"], answer: 1, why: "Emptying is permanent, so look first." }
    ]
  });

  T.push({
    id: "repair-10", n: 10, title: "Important Files Disappeared", level: 3, minutes: 15, xp: 80,
    customer: "Ms. Kim (pretend customer), small business owner", complaint: "\"My business plan, my budget, and my client list are GONE! I think I clicked something wrong yesterday.\"",
    patch: { files: { trash: [{ name: "business-plan.docx", from: "Documents › Business", customer: true }, { name: "budget-2026.xlsx", from: "Documents › Business", customer: true }, { name: "old-flyer-draft.docx", from: "Desktop", customer: false }], misplaced: [{ name: "client-list.xlsx", where: "Pictures › Old", home: "Documents › Business" }] } },
    systems: ["files"],
    goals: [{ text: "Recover the business plan, budget, and client list.", check: function (sim, st) { return st.files; } },
            { text: "Verify: open one of the recovered files.", check: function (sim) { return sim.test("files"); } }],
    hints: ["Open the Files app. Check the Recycle Bin first.", "Restore the two business files (the old flyer draft isn't needed). Don't empty the bin before restoring!", "The client list wasn't deleted, just moved. Search for \"client\" and move it back. Then open a recovered file."],
    objectives: ["Restore deleted files from the Recycle Bin.", "Use search to find misplaced files.", "Avoid making data loss worse."],
    vocab: [["Restore", "Put a deleted file back where it was."], ["Misplaced", "Not deleted, just saved or moved to the wrong folder."], ["Data loss", "When files are gone and can't be recovered."]],
    intro: "<h3>Missing doesn't always mean deleted</h3><p>Lost files are usually in one of two places: the <b>Recycle Bin</b> (deleted by accident) or <b>the wrong folder</b> (dragged or saved somewhere unexpected). Check the bin, then <b>search</b> by name.</p><p>Most important: <b>don't make it worse</b>. Never empty the Recycle Bin until the files you need are safely restored.</p>",
    quiz: [
      { q: "Where were Ms. Kim's files?", choices: ["Gone forever", "Two were in the Recycle Bin, and one had been moved to the wrong folder", "On the printer", "In the router"], answer: 1, why: "Restoring and searching found all three." },
      { q: "A file isn't in the Recycle Bin. What should you try next?", choices: ["Give up", "Search for it by name", "Reset the PC", "Empty the bin"], answer: 1, why: "Search finds files that were moved or saved in the wrong place." },
      { q: "What's the WORST thing to do when files are missing?", choices: ["Search", "Check the Recycle Bin", "Empty the Recycle Bin right away", "Ask the customer what happened"], answer: 2, why: "Emptying the bin could permanently erase the files you're trying to save." }
    ]
  });

  T.push({
    id: "repair-11", n: 11, title: "Website Will Not Load", level: 3, minutes: 15, xp: 80,
    customer: "Mr. Davis (pretend customer), school front office", complaint: "\"The school website won't open on any computer in the office this morning. And even yesterday, my bookmark never worked right.\"",
    patch: { net: { routerPower: false }, browser: { bookmark: "www.watfordschool.exmaple" } }, systems: ["network", "internet"],
    goals: [{ text: "Get the internet working again.", check: function (sim, st) { return st.internet; } },
            { text: "Fix the customer's broken bookmark.", check: function (sim, st, S) { return S.browser.bookmark === "www.watfordschool.example"; } },
            { text: "Verify: the school website loads.", check: function (sim) { return sim.test("site"); } }],
    hints: ["\"Not loading on ANY computer\" points to something everyone shares: the router.", "Inspect the router on the shelf. Are its lights on?", "After the internet is back, look very closely at the spelling in the bookmark: ex-m-a-p-l-e?"],
    objectives: ["Use clues to tell a network problem from a computer problem.", "Check router lights.", "Spot address typos."],
    vocab: [["Web address (URL)", "The address of a website, like www.example.org."], ["Bookmark", "A saved link to a website."], ["No internet", "Connected to Wi-Fi, but the router isn't reaching the internet."]],
    intro: "<h3>One computer or all of them?</h3><p>If a problem happens on <b>every</b> computer, look at what they share: the <b>router</b> or the internet connection. If it's just <b>one</b> computer, look at that computer.</p><p>Also check the address itself. One wrong letter (<i>exmaple</i> instead of <i>example</i>) sends you nowhere.</p>",
    quiz: [
      { q: "What two problems did you find?", choices: ["The router was unplugged, and the bookmark was misspelled", "A virus and a dead mouse", "The monitor and speakers", "A full hard drive"], answer: 0, why: "Plugging in the router fixed the internet. Correcting the spelling fixed the bookmark." },
      { q: "A website won't load on EVERY computer in an office. What do you check first?", choices: ["Each computer's keyboard", "The shared router or internet connection", "The printer", "Each monitor's input"], answer: 1, why: "A problem everywhere usually means something they all share." },
      { q: "Wi-Fi says \"Connected, no internet.\" What does that mean?", choices: ["The computer isn't connected to Wi-Fi", "The computer reaches the router, but the router can't reach the internet", "The website is spelled wrong", "The monitor is off"], answer: 1, why: "The link to the router works. The router's link to the internet doesn't." }
    ]
  });

  T.push({
    id: "repair-12", n: 12, title: "Suspicious Pop-Ups Appear", level: 3, minutes: 15, xp: 80,
    customer: "Mrs. Johnson (pretend customer), retiree", complaint: "\"A big warning keeps popping up saying I have viruses and must call a number right away. I almost called it! Is my computer infected?\"",
    patch: { browser: { extension: "coupon", popup: true } }, systems: ["security"],
    goals: [{ text: "Get rid of the pop-ups without clicking anything in them.", check: function (sim, st, S) { return !S.browser.popup && !S.browser.extension; } },
            { text: "Report the scam to the supervisor (a trusted adult).", check: function (sim) { return sim.test("reported"); } },
            { text: "Verify: run a security scan that comes back clean.", check: function (sim) { return sim.test("security"); } }],
    hints: ["Real security warnings never ask you to call a phone number. Don't click the big buttons!", "Close the tab with the small ✕, and tell the supervisor. Then look in Settings → Security for something added recently.", "Remove the \"Coupon Helper Plus\" extension, then run a scan."],
    objectives: ["Recognize fake virus warnings (scareware).", "Respond safely: don't call, click, or download.", "Remove the cause and report it."],
    vocab: [["Scareware", "Fake warnings that scare people into calling or paying."], ["Browser extension", "A small add-on to a web browser. Some show unwanted ads."], ["Report", "Tell a trusted adult or IT person about something suspicious."]],
    intro: "<h3>Don't take the bait</h3><p>Scary pop-ups that say <b>\"Your computer has viruses! Call now!\"</b> are almost always <b>scams</b>. Real companies don't put phone numbers in browser warnings.</p><p>Safe steps: <b>don't click</b> the buttons, <b>close the tab</b>, <b>tell a trusted adult</b>, then look for the cause (often a sneaky browser extension) and run a real security scan.</p>",
    quiz: [
      { q: "What was causing the pop-ups?", choices: ["A real virus in the monitor", "A browser extension called Coupon Helper Plus", "The printer", "A loose cable"], answer: 1, why: "The extension was showing the scary ads. Removing it stopped them." },
      { q: "A pop-up says to call a number to fix viruses. What should you do?", choices: ["Call quickly", "Close the tab without clicking and tell a trusted adult", "Download the cleaner it offers", "Type your password"], answer: 1, why: "Calling or downloading is what the scammers want." },
      { q: "Why is \"Download Virus Cleaner\" in a pop-up dangerous?", choices: ["It's too big", "The download itself could be harmful software", "It's slow", "It costs a dollar"], answer: 1, why: "Scam pop-ups often trick people into installing real malware." }
    ]
  });

  T.push({
    id: "repair-13", n: 13, title: "Computer Is Overheating", level: 4, minutes: 15, xp: 90,
    customer: "Mr. Ortiz (pretend customer), print shop", complaint: "\"The fans get really loud, the case feels hot, and sometimes it just shuts off by itself.\"",
    patch: { ventsBlocked: true, dust: true }, systems: ["temp"],
    goals: [{ text: "Bring the temperature back to normal (below 75°C).", check: function (sim, st, S) { return st.temp; } },
            { text: "Put it back together and running.", check: function (sim, st, S) { return st.running && !S.caseOpen; } },
            { text: "Verify: check the temperature in Task Manager → Performance.", check: function (sim) { return sim.test("temp"); } }],
    hints: ["Look around the computer first. Is anything blocking the air vents?", "Move the box. If it's still hot, the fan may be dusty. SHUT DOWN and UNPLUG before opening the case!", "Open the side panel, clean the fan with compressed air, close the case, plug in, power on, and check the temperature."],
    objectives: ["Explain why computers need airflow.", "Clean dust safely (powered off and unplugged).", "Verify temperature after a fix."],
    vocab: [["Overheating", "Getting too hot, which slows down or shuts off a computer to protect it."], ["Vents", "Openings that let hot air out and cool air in."], ["Compressed air", "A can of air used in short puffs to blow out dust."]],
    intro: "<h3>Computers need to breathe</h3><p>Parts make heat. Fans pull cool air in and push hot air out through the <b>vents</b>. If vents are <b>blocked</b> or fans are clogged with <b>dust</b>, the computer gets too hot and may shut itself off to protect its parts.</p><p>Check outside first (is something blocking the vents?). Before cleaning inside: <b>shut down and unplug</b>. Never use a vacuum inside a computer.</p>",
    quiz: [
      { q: "What made the computer overheat?", choices: ["A virus", "A box blocking the vents AND a dusty fan", "The monitor", "Too many bookmarks"], answer: 1, why: "Both problems trapped heat inside." },
      { q: "What must you do BEFORE opening a computer case?", choices: ["Nothing", "Shut it down and unplug it", "Turn up the volume", "Open the power supply"], answer: 1, why: "Working inside a powered computer is dangerous to you and the parts." },
      { q: "What's the first thing to check when a computer runs hot?", choices: ["Whether the vents are blocked", "Replace the CPU", "Reinstall the OS", "Delete photos"], answer: 0, why: "Blocked airflow is common and easy to fix." }
    ]
  });

  T.push({
    id: "repair-14", n: 14, title: "Applications Keep Freezing", level: 4, minutes: 15, xp: 90,
    customer: "Miss Taylor (pretend customer), science teacher", complaint: "\"Slides Maker freezes every time I open my science fair presentation. It says 'Not responding' and I have to wait forever.\"",
    patch: { app: { frozen: true, needsUpdate: true }, procs: [{ id: "sys", name: "Watford OS System", cpu: 4, mem: 600, kind: "system" }, { id: "antivirus", name: "Watford Security", cpu: 2, mem: 200, kind: "system" }, { id: "slides", name: "Slides Maker (Not responding)", cpu: 25, mem: 1800, kind: "user", frozen: true }] },
    systems: ["apps"],
    goals: [{ text: "Close the frozen app safely.", check: function (sim, st, S) { return !S.app.frozen; } },
            { text: "Fix the cause so it stops freezing.", check: function (sim, st, S) { return S.app.updated; } },
            { text: "Verify: open the presentation and make sure it works.", check: function (sim) { return sim.test("apps"); } }],
    hints: ["A \"Not responding\" app can be closed in Task Manager with End task.", "Freezing every time with the same file is often a bug. Check Settings → Updates.", "Install the Slides Maker update, then open the presentation again."],
    objectives: ["Close a frozen app with Task Manager.", "Use updates to fix software bugs.", "Avoid drastic fixes for app problems."],
    vocab: [["Not responding", "An app that has stopped reacting to clicks."], ["End task", "Force a program to close."], ["Update", "A new version that fixes bugs and security problems."], ["Bug", "A mistake in a program's code."]],
    intro: "<h3>Unfreeze, then fix the cause</h3><p>When an app says <b>Not responding</b>, you can force it closed with <b>Task Manager → End task</b>. But if it freezes <i>every</i> time, something is causing it. Often it's a <b>bug</b> that an <b>update</b> fixes.</p><p>Reinstalling the whole operating system for one app is like rebuilding a house to fix a squeaky door!</p>",
    quiz: [
      { q: "What caused Slides Maker to freeze?", choices: ["A bug fixed by the 4.3 update", "The monitor", "Dead mouse batteries", "The router"], answer: 0, why: "The update notes said it fixed freezing with large files." },
      { q: "How do you close an app that's \"Not responding\"?", choices: ["Unplug the computer", "Task Manager → End task", "Reset the PC", "Open the case"], answer: 1, why: "End task closes just that app." },
      { q: "Why install software updates?", choices: ["They fix bugs and security problems", "They make the screen bigger", "They delete files", "They're required to print"], answer: 0, why: "Updates fix known problems, including security holes." }
    ]
  });

  T.push({
    id: "repair-15", n: 15, title: "Multiple Problems", level: 5, minutes: 25, xp: 120,
    customer: "Watford Technology Corporation (pretend company), main office", complaint: "\"Everything is going wrong with this computer! No picture, no internet, no sound, and the printer won't print. The big meeting is in one hour!\"",
    patch: { monitor: { input: "VGA" }, net: { wifi: false, ssid: "" }, audio: { muted: true }, printer: { paper: false } },
    systems: ["display", "internet", "sound", "printer"],
    goals: [{ text: "Fix the display.", check: function (sim, st) { return st.display; } }, { text: "Fix the internet (shop network only).", check: function (sim, st) { return st.internet; } },
            { text: "Fix the sound.", check: function (sim, st) { return st.sound; } }, { text: "Fix the printer.", check: function (sim, st) { return st.printer; } },
            { text: "Verify all three: website loads, test sound plays, test page prints.", check: function (sim) { return sim.test("site") && sim.test("sound") && sim.test("print"); } }],
    hints: ["Work on one problem at a time, starting with the picture (you'll need the screen for the rest).", "Display: monitor input. Internet: Wi-Fi settings. Sound: Settings → Sound. Printer: look at the printer itself."],
    objectives: ["Diagnose several problems independently.", "Prioritize which problem to fix first.", "Verify each fix."],
    vocab: [["Prioritize", "Decide what to do first."], ["Independent troubleshooting", "Finding and fixing problems without step-by-step help."]],
    intro: "<h3>The Master Challenge</h3><p>Real repairs often have more than one problem. <b>Prioritize</b>: fix the problem that blocks the others first (you can't change settings without a picture!). Then work through each one, and <b>verify every fix</b>.</p><p>Use everything you've learned. Only two hints this time.</p>",
    quiz: [
      { q: "Why fix the display first?", choices: ["It's the most expensive part", "You need the screen to fix the other settings", "It's alphabetical", "Customers like pictures"], answer: 1, why: "Without a picture, you can't open Settings or the print queue." },
      { q: "You fixed three of four problems. What should you tell the customer?", choices: ["It's all fixed!", "Exactly what was fixed and what still needs work", "Nothing", "That it needs a new computer"], answer: 1, why: "Honest, clear reports build trust." },
      { q: "What's the best habit when fixing several problems?", choices: ["Change everything at once", "One change at a time, testing after each", "Restart after every click", "Reset the PC"], answer: 1, why: "Changing one thing at a time shows which fix solved which problem." }
    ]
  });

  var LABELS = { power: "Power", display: "Display", keyboard: "Keyboard", mouse: "Mouse", network: "Wi-Fi", internet: "Internet", sound: "Sound", printer: "Printer", speed: "Speed", storage: "Storage", files: "Files", temp: "Temperature", apps: "Apps", security: "Security" };
  window.RepairTickets = { list: T, LABELS: LABELS, get: function (n) { return T.filter(function (t) { return t.n === n; })[0] || null; } };
})();
