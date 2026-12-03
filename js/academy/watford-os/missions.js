/* Watford OS Learning Lab — the 12 missions.
   Each mission:
     id, n, title, level (1–5), minutes, xp, client (the story), task (one-line job),
     objectives / vocab / intro  -> the lesson's Learn page
     spec       -> the pretend computer at the start (see fs.js for the format)
     showExt    -> start with file extensions shown? (default true)
     keep       -> names of files that must never be deleted forever (doing so counts as a mistake)
     goals      -> [{ text, check(fs, H) }]  checked live after every action
     hints      -> shown one at a time (each hint used lowers the score a little)
     quiz       -> 3 skills-check questions
   H = helper functions (see helpers() below). All names, people, and businesses are made up. */
(function () {
  "use strict";

  function helpers(fs) {
    function low(s) { return String(s).toLowerCase(); }
    var H = {
      at: function (p) { return fs.find(p); },
      names: function (p) { var n = fs.find(p); return n ? fs.list(n.id).map(function (c) { return low(c.name); }) : []; },
      // every live (not deleted) item with this exact name
      live: function (name) { return fs.allFiles().filter(function (n) { return low(n.name) === low(name); }); },
      // is a file with this name somewhere inside folder path p (any depth)?
      within: function (name, p) {
        var f = fs.find(p); if (!f) return false;
        return fs.allFiles(f.id).some(function (n) { return low(n.name) === low(name); });
      },
      directlyIn: function (name, p) { return H.names(p).indexOf(low(name)) !== -1; },
      trashed: function (name) { return fs.trashList().some(function (n) { return low(n.name) === low(name); }); },
      gone: function (name) { return !H.live(name).length && !H.trashed(name); },
      did: function (op, test) { return fs.log.some(function (e) { return e.op === op && (!test || test(e)); }); },
      looseFiles: function (p) { var n = fs.find(p); return n ? fs.list(n.id).filter(function (c) { return c.type !== "folder"; }) : []; },
      folderWith: function (p, subs) { return subs.every(function (s) { return !!fs.find(p + "/" + s); }); },
      countIn: function (p, test) { var f = fs.find(p); return f ? fs.allFiles(f.id).filter(test).length : 0; }
    };
    return H;
  }

  var M = [];

  /* ---------- 1. Meet Your Computer ---------- */
  M.push({
    id: "desktop-01", n: 1, title: "Meet Your Computer", level: 1, minutes: 10, xp: 40,
    client: "Welcome to your new practice computer! Mr. Watford wants you to take a quick tour before you start organizing files.",
    task: "Try out the main parts of the desktop: the Start menu, windows, and the Recycle Bin.",
    objectives: ["Name the main parts of a computer desktop.", "Open, minimize, maximize, and close a window.", "Use the Start menu and the taskbar."],
    vocab: [["Desktop", "The main screen you see after the computer starts."], ["Icon", "A small picture that stands for a file, folder, or app."],
            ["Taskbar", "The bar along the bottom that shows the Start button and open windows."], ["Window", "A box on the screen where an app or folder is open."],
            ["Minimize", "Hide a window down to the taskbar without closing it."], ["Maximize", "Make a window fill the whole screen."]],
    intro: "<h3>Your computer's desktop</h3><p>The <b>desktop</b> is like the top of a real desk. <b>Icons</b> stand for files and folders. The <b>taskbar</b> at the bottom has the <b>Start button</b> (a menu of apps), a search box, and a button for every open window.</p>" +
           "<p>Each <b>window</b> has three buttons in its top-right corner: <b>minimize</b> (hide it to the taskbar), <b>maximize</b> (fill the screen), and <b>close</b> (✕). Minimizing keeps your work open. Closing puts it away.</p>",
    spec: { Desktop: { "Welcome.txt": "Welcome to Watford OS!\n\nThis is a practice computer. Nothing you do here can hurt a real computer, so explore and try things.\n\n- Double-click an icon to open it.\n- Right-click anything to see what you can do with it.\n- The Recycle Bin keeps deleted files until you empty it.", "Class Notes": { "monday-notes.txt": "Bring your typing folder on Monday." } },
            Documents: { "reading-list.docx": "Reading list\n1. Hatchet\n2. Where the Red Fern Grows\n3. Number the Stars" }, Pictures: { "class-garden.jpg": "Our class garden in the spring." } },
    goals: [
      { text: "Open the Start menu (the W button, bottom left).", check: function (fs, H) { return H.did("start-menu"); } },
      { text: "Open File Explorer.", check: function (fs, H) { return H.did("open-window", function (e) { return e.app === "explorer"; }); } },
      { text: "Maximize a window, so it fills the screen.", check: function (fs, H) { return H.did("maximize"); } },
      { text: "Minimize a window, then bring it back from the taskbar.", check: function (fs, H) { return H.did("minimize"); } },
      { text: "Open the Recycle Bin.", check: function (fs, H) { return H.did("open-window", function (e) { return e.app === "trash"; }) || H.did("navigate", function (e) { return e.ids[0] === fs.TRASH; }); } },
      { text: "Open the file Welcome.txt and read it.", check: function (fs, H) { return H.did("open", function (e) { return e.names[0] === "Welcome.txt"; }); } },
      { text: "Close a window with the ✕ button.", check: function (fs, H) { return H.did("close"); } }
    ],
    hints: ["The Start button is the blue W in the bottom-left corner. File Explorer is in the Start menu, and it's also the folder button on the taskbar.",
            "The three buttons in a window's top-right corner are minimize (–), maximize (□), and close (✕). After you minimize, click the window's button on the taskbar to bring it back.",
            "Double-click the Recycle Bin and Welcome.txt icons on the desktop to open them."],
    quiz: [
      { q: "You're writing an essay but need to look at the desktop for a minute. Which button hides the window without closing your work?", choices: ["Close (✕)", "Minimize (–)", "Maximize (□)", "Delete"], answer: 1, why: "Minimize hides the window on the taskbar. Your work stays open." },
      { q: "What is the taskbar?", choices: ["A folder for deleted files", "The bar at the bottom with the Start button and your open windows", "A kind of document", "The title at the top of a window"], answer: 1, why: "The taskbar runs along the bottom of the screen. It shows the Start button and every open window." },
      { q: "What does an icon on the desktop stand for?", choices: ["Only pictures", "A file, folder, or app", "The computer's password", "A website"], answer: 1, why: "Icons are small pictures for files, folders, and apps. Double-click one to open it." }
    ]
  });

  /* ---------- 2. Desktop Cleanup ---------- */
  M.push({
    id: "desktop-02", n: 2, title: "Desktop Cleanup", level: 1, minutes: 15, xp: 50,
    client: "Ticket from Sam (pretend student): \"My desktop is so messy I can't find anything! Can you clean it up?\"",
    task: "Move every file into the right folder and delete the junk.",
    keep: ["science-notes.docx", "book-report.docx", "math-homework.pdf", "field-trip.jpg", "puppy.png", "piano-practice.mp3"],
    objectives: ["Move files into folders.", "Choose the right folder for each kind of file.", "Delete files you don't need."],
    vocab: [["File", "One saved item, like a document, picture, or song."], ["Folder", "A container that holds files (and other folders)."],
            ["Move", "Take a file out of one place and put it in another."], ["Recycle Bin", "Where deleted files wait until you empty it."]],
    intro: "<h3>A clean desktop is a fast desktop</h3><p>Saving everything to the desktop feels quick, but soon you can't find anything. Computers come with folders for each kind of file:</p>" +
           "<ul><li><b>Documents</b>: papers, reports, and worksheets</li><li><b>Pictures</b>: photos and images</li><li><b>Music</b>: songs and audio</li><li><b>Videos</b>: movies and clips</li></ul>" +
           "<p>Ways to move a file: <b>drag it</b> onto a folder, <b>right-click → Move to…</b>, or <b>Cut</b> it and <b>Paste</b> it in the new folder.</p>",
    spec: { Desktop: { "science-notes.docx": "Science notes: The water cycle has four steps: evaporation, condensation, precipitation, and collection.",
                       "book-report.docx": "Book report on Hatchet by a pretend student.", "math-homework.pdf": "Math homework: page 112, problems 1–20.",
                       "field-trip.jpg": "Our class at the aquarium.", "puppy.png": "A pretend puppy picture.", "piano-practice.mp3": "Piano practice recording.",
                       "Copy of Copy of notes (old).txt": "old old notes, not needed", "untitled.txt": "" },
            Documents: {}, Pictures: {}, Music: {} },
    goals: [
      { text: "Move the 3 documents (.docx and .pdf) into Documents.", check: function (fs, H) { return ["science-notes.docx", "book-report.docx", "math-homework.pdf"].every(function (f) { return H.within(f, "Documents"); }); } },
      { text: "Move the 2 pictures into Pictures.", check: function (fs, H) { return ["field-trip.jpg", "puppy.png"].every(function (f) { return H.within(f, "Pictures"); }); } },
      { text: "Move the song into Music.", check: function (fs, H) { return H.within("piano-practice.mp3", "Music"); } },
      { text: "Delete the 2 junk files (the old copy and the empty untitled file).", check: function (fs, H) { return ["Copy of Copy of notes (old).txt", "untitled.txt"].every(function (f) { return !H.live(f).length; }); } },
      { text: "Leave no loose files on the desktop.", check: function (fs, H) { return H.looseFiles("Desktop").filter(function (n) { return n.type === "file"; }).length === 0; } }
    ],
    hints: ["Try dragging a file icon from the desktop onto the File Explorer sidebar (Documents, Pictures, Music).",
            "Or right-click a file and choose Move to…, then pick the folder.",
            "To delete, click the file once and press Delete, or right-click → Delete. Files with .docx and .pdf are documents; .jpg and .png are pictures; .mp3 is music."],
    quiz: [
      { q: "Where should a file named vacation.jpg go?", choices: ["Music", "Pictures", "Videos", "Documents"], answer: 1, why: ".jpg is a picture file, so it belongs in Pictures." },
      { q: "What happens to a file when you delete it?", choices: ["It's gone forever right away", "It goes to the Recycle Bin until the bin is emptied", "It moves to Documents", "It becomes a ZIP file"], answer: 1, why: "Deleted files wait in the Recycle Bin, so you can still restore them until the bin is emptied." },
      { q: "Which is NOT a way to move a file into a folder?", choices: ["Drag it onto the folder", "Cut it, open the folder, and Paste", "Right-click → Move to…", "Double-click the file"], answer: 3, why: "Double-clicking opens a file. It doesn't move it." }
    ]
  });

  /* ---------- 3. School Folder System ---------- */
  var SUBJECTS = ["Bible", "English", "History", "Math", "Science"];
  M.push({
    id: "desktop-03", n: 3, title: "School Folder System", level: 1, minutes: 15, xp: 50,
    client: "A new school year is starting. Set up a folder for every class so homework never gets lost.",
    task: "Build a School folder with a folder for each subject, file three assignments, and make a desktop shortcut.",
    keep: ["science-lab.docx", "math-practice.pdf", "memory-verse.txt"],
    objectives: ["Create folders and folders inside folders (subfolders).", "Name folders clearly.", "Make a shortcut to a folder you use a lot."],
    vocab: [["Subfolder", "A folder inside another folder."], ["File path", "The list of folders that leads to a file, like Documents › School › Math."],
            ["Shortcut", "An icon that opens something stored somewhere else. Deleting a shortcut doesn't delete the real item."]],
    intro: "<h3>Folders inside folders</h3><p>Good organizers build a <b>tree</b>: one big folder with smaller folders inside. For school, that might look like this:</p>" +
           "<p><code>Documents › School › Math</code></p><p>That list is called a <b>file path</b>. To make a folder, open the place you want it, then click <b>New folder</b> (or right-click → New folder, or press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd>), type the name, and press Enter.</p>" +
           "<p>A <b>shortcut</b> on the desktop lets you jump straight into a folder you use every day.</p>",
    spec: { Desktop: { "science-lab.docx": "Science lab: Which paper towel absorbs the most water?", "math-practice.pdf": "Math practice: fractions and decimals.", "memory-verse.txt": "Memory verse: \"Thy word is a lamp unto my feet, and a light unto my path.\" Psalm 119:105" },
            Documents: {} },
    goals: [
      { text: "Create a folder named School inside Documents.", check: function (fs, H) { var n = H.at("Documents/School"); return !!(n && n.type === "folder"); } },
      { text: "Inside School, create 5 folders: " + SUBJECTS.join(", ") + ".", check: function (fs, H) { return H.folderWith("Documents/School", SUBJECTS); } },
      { text: "Put science-lab.docx in Science, math-practice.pdf in Math, and memory-verse.txt in Bible.", check: function (fs, H) { return H.directlyIn("science-lab.docx", "Documents/School/Science") && H.directlyIn("math-practice.pdf", "Documents/School/Math") && H.directlyIn("memory-verse.txt", "Documents/School/Bible"); } },
      { text: "Make a desktop shortcut to the School folder.", check: function (fs, H) { var s = H.at("Documents/School"); return !!s && fs.list(H.at("Desktop").id).some(function (n) { return n.type === "shortcut" && n.target === s.id; }); } }
    ],
    hints: ["Open File Explorer, click Documents, then click New folder. Type School and press Enter.",
            "Double-click School to go inside it, then make the five subject folders. Spelling counts! (Capital letters don't matter.)",
            "For the shortcut: right-click the School folder and choose Create desktop shortcut."],
    quiz: [
      { q: "What is a subfolder?", choices: ["A deleted folder", "A folder inside another folder", "A folder with no name", "A kind of picture"], answer: 1, why: "A subfolder is simply a folder stored inside another folder, like Math inside School." },
      { q: "You delete a desktop shortcut to your School folder. What happens to the School folder?", choices: ["It's deleted too", "Nothing. Only the shortcut is removed.", "It moves to the desktop", "It turns into a ZIP file"], answer: 1, why: "A shortcut only points to the real folder. Removing the shortcut leaves the folder safe." },
      { q: "Which file path is the best place for your history essay?", choices: ["Desktop", "Pictures", "Documents › School › History", "Music"], answer: 2, why: "Documents › School › History keeps the essay with your other history work, where you'll look for it." }
    ]
  });

  /* ---------- 4. Missing Homework ---------- */
  M.push({
    id: "desktop-04", n: 4, title: "Missing Homework", level: 2, minutes: 15, xp: 60,
    client: "Ticket from Avery (pretend student): \"I saved my volcano report AND my spelling list somewhere, and now I can't find either one. Both are due tomorrow!\"",
    task: "Use search to find two lost files and put them where they belong.",
    keep: ["volcano-report.docx", "spelling-list.pdf"],
    objectives: ["Search for files by name.", "Open a file to check that it's the right one.", "Move found files to the correct folder."],
    vocab: [["Search", "Typing part of a file's name to find it, no matter which folder it's in."], ["Search results", "The list of files that match what you typed."],
            ["Location", "The folder where a file is stored."]],
    intro: "<h3>Let the computer do the looking</h3><p>Clicking through every folder takes forever. Instead, type part of the file's name into the <b>search box</b> on the taskbar or at the top-right of File Explorer. You don't need the whole name: <i>volc</i> finds <i>volcano-report.docx</i>.</p>" +
           "<p>Search results show each file's <b>location</b>. Always <b>open the file to check</b> it's the right one before you move it. Sometimes there are files with similar names!</p>",
    spec: { Documents: { School: { Science: {}, English: {}, Math: { "fractions-quiz.pdf": "Fractions quiz review." } } },
            Downloads: { "old stuff": { misc: { "volcano-report.docx": "My Volcano Report\n\nVolcanoes form when melted rock called magma pushes up through the earth's crust...\n\n(by a pretend student)" }, "volcano-pictures-for-fun.txt": "Just a list of volcano pictures I liked. Not the report." } },
            Pictures: { Vacation: { "beach.jpg": "Beach day.", "spelling-list.pdf": "Spelling list, week 12: necessary, separate, rhythm, library, government" } } },
    goals: [
      { text: "Use a search box to look for the volcano report.", check: function (fs, H) { return H.did("search", function (e) { return /volc/i.test(e.q); }) || H.did("search-open"); } },
      { text: "Open volcano-report.docx to make sure it's the report.", check: function (fs, H) { return H.did("open", function (e) { return e.names[0] === "volcano-report.docx"; }); } },
      { text: "Move volcano-report.docx into Documents › School › Science.", check: function (fs, H) { return H.directlyIn("volcano-report.docx", "Documents/School/Science"); } },
      { text: "Find spelling-list.pdf and move it into Documents › School › English.", check: function (fs, H) { return H.directlyIn("spelling-list.pdf", "Documents/School/English"); } }
    ],
    hints: ["Click the search box on the taskbar and type volc. Click the result to open the folder it's in.",
            "There are two files with \"volcano\" in the name. The report is the .docx one. Double-click it to read it.",
            "After you find a file, Cut it (Ctrl+X), go to Documents › School › Science, and Paste (Ctrl+V). Search for spell to find the spelling list."],
    quiz: [
      { q: "You remember your file has \"budget\" in its name, but not where you saved it. What's fastest?", choices: ["Open every folder one by one", "Type budget in the search box", "Restart the computer", "Make a new file"], answer: 1, why: "Search looks through every folder at once, and you only need part of the name." },
      { q: "Search shows two files with similar names. What should you do before moving one?", choices: ["Delete them both", "Open it to check it's the right one", "Rename them both", "Pick one at random"], answer: 1, why: "Opening the file lets you check what's inside before you move it." },
      { q: "In search results, what does the location tell you?", choices: ["Who made the file", "Which folder the file is stored in", "How fast the computer is", "The file's password"], answer: 1, why: "The location is the folder where the file is saved." }
    ]
  });

  /* ---------- 5. File Naming Challenge ---------- */
  var NAMING = [
    { from: "document1.docx", words: ["plant", "bean", "growth", "lab"] },
    { from: "scan0042.pdf", words: ["permission", "field", "trip", "slip"] },
    { from: "IMG_2231.jpg", words: ["volcano", "model"] },
    { from: "asdfgh.txt", words: ["solar", "planet", "test", "study"] }
  ];
  function renamedWell(fs, item) {
    // Find the file by its original contents marker (the id never changes when renamed).
    var n = fs.allFiles().filter(function (x) { return x.orig === item.from; })[0];
    if (!n) return false;
    var base = fs.baseOf(n.name).toLowerCase();
    if (fs.extOf(n.name) !== fs.extOf(item.from)) return false;
    if (n.name === item.from || /^(document|scan|img|image|untitled|new|file|asdf|copy)/.test(base) || base.replace(/[^a-z]/g, "").length < 5) return false;
    return item.words.some(function (w) { return base.indexOf(w) !== -1; });
  }
  M.push({
    id: "desktop-05", n: 5, title: "File Naming Challenge", level: 2, minutes: 15, xp: 60,
    client: "Mr. Watford's scanner and camera gave these files useless names. Open each one, see what it is, and give it a clear name.",
    task: "Rename four badly named files so anyone can tell what they are without opening them.",
    keep: NAMING.map(function (x) { return x.from; }),
    objectives: ["Open a file to see what's inside.", "Rename files with clear, descriptive names.", "Keep the file extension the same when renaming."],
    vocab: [["Rename", "Change a file's name without changing what's inside."], ["Descriptive name", "A name that tells what the file is, like bean-plant-lab-report.docx."],
            ["File extension", "The letters after the last dot (.docx, .pdf, .jpg) that tell the computer what kind of file it is."]],
    intro: "<h3>Names that make sense</h3><p>Compare <b>document1.docx</b> with <b>bean-plant-lab-report.docx</b>. The second one tells you exactly what it is!</p>" +
           "<p>Good file names:</p><ul><li>describe what's inside (subject + what it is)</li><li>use words, not random letters or numbers</li><li>use dashes or spaces between words</li><li><b>keep the same extension</b> (.docx stays .docx)</li></ul>" +
           "<p>To rename: click the file once and press <kbd>F2</kbd>, or right-click → Rename. Type the new name and press Enter.</p>",
    spec: { Documents: { "To Rename": {
      "document1.docx": "Lab Report: How Fast Do Bean Plants Grow?\nWe measured three bean plants every day for two weeks...",
      "scan0042.pdf": "FIELD TRIP PERMISSION SLIP\nThe 7th grade will visit the science center on Friday. Parent signature: ________",
      "IMG_2231.jpg": "A photo of our class's baking-soda volcano model.",
      "asdfgh.txt": "Study notes for the solar system test: Mercury is closest to the Sun. Jupiter is the largest planet." } } },
    goals: NAMING.map(function (item) {
      return { text: "Give " + item.from + " a clear name that says what's inside (keep ." + WatfordFS.extOf(item.from) + ").", check: function (fs) { return renamedWell(fs, item); } };
    }),
    hints: ["Double-click each file first to see what's inside. The first one is a lab report about bean plants.",
            "Click a file once, then press F2. Only the name part is highlighted, so the extension stays the same.",
            "Examples of good names: bean-plant-lab-report.docx, field-trip-permission-slip.pdf, volcano-model-photo.jpg, solar-system-test-notes.txt."],
    quiz: [
      { q: "Which is the best file name?", choices: ["document7.docx", "asdf.docx", "history-essay-civil-war.docx", "final final 2.docx"], answer: 2, why: "It tells the subject and what the file is, so you'll recognize it later." },
      { q: "When renaming report.docx, what should you leave the same?", choices: ["The word report", "The .docx extension", "Nothing at all", "The first letter"], answer: 1, why: "The extension tells the computer which app opens the file, so keep it." },
      { q: "Which key renames a selected file?", choices: ["F2", "Delete", "Enter", "Tab"], answer: 0, why: "F2 starts renaming the selected file. Enter saves the new name." }
    ]
  });

  /* ---------- 6. Copy vs. Move ---------- */
  M.push({
    id: "desktop-06", n: 6, title: "Copy vs. Move", level: 2, minutes: 15, xp: 60,
    client: "Jordan (pretend student) needs to take some files to school on a USB drive, but also keep them on this computer.",
    task: "Copy files to the USB drive (so both places have them) and move one file (so only one place has it).",
    keep: ["class-schedule.pdf", "draft-essay.docx"],
    objectives: ["Explain the difference between copying and moving.", "Copy files and folders to another drive.", "Move a file to a new folder."],
    vocab: [["Copy", "Make a second, identical file. The original stays where it was."], ["Move", "Put the file in a new place. Nothing is left behind."],
            ["USB drive", "A small plug-in drive for carrying files to another computer."], ["Clipboard", "Where the computer holds what you copied or cut until you paste."]],
    intro: "<h3>Two places, or one?</h3><p><b>Copy</b> (<kbd>Ctrl</kbd>+<kbd>C</kbd>, then <kbd>Ctrl</kbd>+<kbd>V</kbd>) makes a duplicate. Now the file is in <b>two</b> places.</p>" +
           "<p><b>Move</b> (<b>Cut</b> with <kbd>Ctrl</kbd>+<kbd>X</kbd>, then <kbd>Ctrl</kbd>+<kbd>V</kbd>) picks the file up and puts it down somewhere else. It's in <b>one</b> place.</p>" +
           "<p>Taking a file to another computer? Copy it, so a copy stays home. Organizing your own computer? Move it, so you don't end up with confusing duplicates.</p>",
    spec: { Desktop: { "class-schedule.pdf": "Class schedule: 1st Bible, 2nd Math, 3rd Typing...", "draft-essay.docx": "Draft essay: My Favorite Place" },
            Documents: { School: {}, "Science Fair": { "hypothesis.docx": "If plants get more light, then they will grow taller.", "data-table.xlsx": "Day, Plant A, Plant B", "board-photo.jpg": "Our trifold board." } },
            "USB Drive": {} },
    goals: [
      { text: "Copy class-schedule.pdf to the USB Drive (it must stay on the Desktop too).", check: function (fs, H) { return H.directlyIn("class-schedule.pdf", "USB Drive") && H.directlyIn("class-schedule.pdf", "Desktop"); } },
      { text: "Move draft-essay.docx into Documents › School (it should leave the Desktop).", check: function (fs, H) { return H.directlyIn("draft-essay.docx", "Documents/School") && !H.directlyIn("draft-essay.docx", "Desktop") && H.live("draft-essay.docx").length === 1; } },
      { text: "Copy the whole Science Fair folder to the USB Drive (keep the original in Documents).", check: function (fs, H) { var u = H.at("USB Drive/Science Fair"); return !!u && fs.list(u.id).length >= 3 && !!H.at("Documents/Science Fair") && fs.list(H.at("Documents/Science Fair").id).length >= 3; } }
    ],
    hints: ["Select class-schedule.pdf, choose Copy, open the USB Drive in File Explorer, and choose Paste.",
            "For the essay, use Cut instead of Copy. Cut + Paste = move.",
            "You can copy a whole folder the same way: select the Science Fair folder, Copy, open USB Drive, Paste."],
    quiz: [
      { q: "You copy photo.jpg from Pictures to a USB drive. How many copies of photo.jpg are there now?", choices: ["One", "Two", "None", "Three"], answer: 1, why: "Copying leaves the original in Pictures and adds a second copy on the USB drive." },
      { q: "Which shortcuts MOVE a file?", choices: ["Ctrl+C then Ctrl+V", "Ctrl+X then Ctrl+V", "Ctrl+Z", "Ctrl+A"], answer: 1, why: "Ctrl+X cuts the file. Pasting with Ctrl+V finishes the move." },
      { q: "Why might you NOT want to copy files all over your own computer?", choices: ["Copies are illegal", "You end up with confusing duplicates and don't know which one is newest", "Copying deletes files", "Copies can't be opened"], answer: 1, why: "Extra copies get out of date. When organizing your own files, moving keeps one up-to-date version." }
    ]
  });

  /* ---------- 7. File Type Detective ---------- */
  var SORTS = [
    { folder: "Pictures", files: ["cheeto-basking.png", "science-center.jpg"], label: "pictures (.png, .jpg)" },
    { folder: "Music", files: ["choir-warmup.mp3"], label: "audio (.mp3)" },
    { folder: "Videos", files: ["cheeto-eating.mp4"], label: "video (.mp4)" },
    { folder: "Documents", files: ["cheeto-care-guide.docx", "lizard-facts.pdf", "feeding-log.xlsx", "reptile-talk.pptx", "shopping-list.txt"], label: "documents (.docx, .pdf, .xlsx, .pptx, .txt)" },
    { folder: "Documents/Website", files: ["index.html", "style.css", "script.js"], label: "website files (.html, .css, .js)" }
  ];
  M.push({
    id: "desktop-07", n: 7, title: "File Type Detective", level: 2, minutes: 20, xp: 70,
    client: "The Downloads folder is full of files about Cheeto, our class leopard gecko, and the extensions are hidden! Turn on extensions and sort every file by type.",
    task: "Show file extensions, then sort 12 files into the right folders by type.",
    showExt: false,
    keep: [].concat.apply([], SORTS.map(function (s) { return s.files; })),
    objectives: ["Show hidden file extensions.", "Recognize common file types by their extension.", "Explain why renaming an extension doesn't convert a file."],
    vocab: [["Extension", "The letters after the last dot in a file name."], [".docx / .pdf / .txt", "Documents: Word, PDF, and plain text."],
            [".png / .jpg", "Pictures."], [".mp3 / .mp4", "Audio (sound) and video."], [".xlsx / .pptx", "Spreadsheet and presentation."], [".html / .css / .js", "Files that make a website."], [".zip", "A compressed folder holding other files."]],
    intro: "<h3>The clue is after the dot</h3><p>A file's <b>extension</b> tells the computer what kind of file it is and which app opens it. <code>cheeto.png</code> is a picture, <code>cheeto.mp4</code> is a video, and <code>cheeto.docx</code> is a document.</p>" +
           "<p>Many computers <b>hide extensions</b> at first, which makes files with similar names confusing. You can turn them on in <b>Settings</b>.</p>" +
           "<p><b>Important:</b> changing the extension does <b>not</b> change the file. Renaming <code>photo.png</code> to <code>photo.mp3</code> won't turn a picture into a song. It just confuses the computer, and the file may not open.</p>",
    spec: { Downloads: (function () { var o = {}; SORTS.forEach(function (s) { s.files.forEach(function (f) { o[f] = "A practice " + WatfordFS.extOf(f) + " file about " + f.replace(/\.[a-z]+$/, "").replace(/-/g, " ") + "."; }); }); return o; })(),
            Documents: {}, Pictures: {}, Music: {}, Videos: {} },
    goals: [{ text: "Turn on \"Show file extensions\" in Settings (Start menu → Settings).", check: function (fs, H) { return H.did("setting", function (e) { return e.showExt === true; }); } }]
      .concat(SORTS.map(function (s) {
        return { text: "Put the " + s.label + " in " + s.folder.replace("/", " › ") + (s.folder === "Documents/Website" ? " (make the Website folder)" : "") + ".", check: function (fs, H) { return s.files.every(function (f) { return H.directlyIn(f, s.folder); }); } };
      })),
    hints: ["Open the Start menu, choose Settings, and check \"Show file extensions\". Now every file shows its extension.",
            "Select several files at once with Ctrl+click, then drag them all to a folder in the sidebar.",
            "Make a folder named Website inside Documents for the .html, .css, and .js files. .xlsx (spreadsheet), .pptx (slides), and .txt all go in Documents."],
    quiz: [
      { q: "Which file is a video?", choices: ["trip.mp3", "trip.mp4", "trip.png", "trip.pdf"], answer: 1, why: ".mp4 is a video. .mp3 is audio only." },
      { q: "You rename song.mp3 to song.docx. What happens?", choices: ["It becomes a document with the song's lyrics", "It's still a sound file inside, but now it may not open correctly", "It plays louder", "It turns into a picture"], answer: 1, why: "Renaming changes only the label, not what's inside, so the computer gets confused about how to open it." },
      { q: "Which three extensions are used to build a website?", choices: [".html, .css, .js", ".mp3, .mp4, .png", ".docx, .pdf, .txt", ".zip, .xlsx, .pptx"], answer: 0, why: "HTML holds the content, CSS holds the styles, and JavaScript adds actions." }
    ]
  });

  /* ---------- 8. Recycle Bin Rescue ---------- */
  var IMPORTANT = ["science-project.pptx", "bible-memory-verses.docx", "family-reunion.jpg"];
  var JUNK = ["old-draft-3.txt", "blurry-photo.jpg", "Copy of grocery list.txt"];
  M.push({
    id: "desktop-08", n: 8, title: "Recycle Bin Rescue", level: 1, minutes: 10, xp: 50,
    client: "Ticket from Morgan (pretend student): \"I deleted some files by accident while cleaning up! Please get my science project back!\"",
    task: "Restore three important files from the Recycle Bin, then empty the junk.",
    keep: IMPORTANT,
    objectives: ["Look inside the Recycle Bin.", "Restore deleted files to where they came from.", "Empty the Recycle Bin safely."],
    vocab: [["Restore", "Put a deleted file back in its original folder."], ["Empty the Recycle Bin", "Permanently delete everything in it."],
            ["Original location", "The folder a file was in before it was deleted."]],
    intro: "<h3>A second chance</h3><p>When you delete a file, it goes to the <b>Recycle Bin</b>, not straight into the void. Until the bin is emptied, you can <b>restore</b> the file and it goes right back to its <b>original location</b>.</p>" +
           "<p><b>Emptying</b> the Recycle Bin deletes everything in it <b>for good</b>. Always look inside before you empty it!</p>",
    spec: { Documents: { School: { Science: {}, Bible: {} } }, Pictures: {},
            Desktop: { "old-draft-3.txt": "old draft", "blurry-photo.jpg": "Too blurry to see anything.", "Copy of grocery list.txt": "milk, eggs" },
            _trash: [] },
    goals: [
      { text: "Restore science-project.pptx (it goes back to School › Science).", check: function (fs, H) { return H.directlyIn("science-project.pptx", "Documents/School/Science"); } },
      { text: "Restore bible-memory-verses.docx.", check: function (fs, H) { return H.directlyIn("bible-memory-verses.docx", "Documents/School/Bible"); } },
      { text: "Restore family-reunion.jpg.", check: function (fs, H) { return H.directlyIn("family-reunion.jpg", "Pictures"); } },
      { text: "Leave the 3 junk files in the bin, then empty the Recycle Bin.", check: function (fs, H) { return JUNK.every(function (f) { return H.gone(f); }) && IMPORTANT.every(function (f) { return H.live(f).length > 0; }); } }
    ],
    hints: ["Double-click the Recycle Bin on the desktop. The Original location column shows where each file came from.",
            "Click a file, then click Restore at the top. Ctrl+click to pick several at once.",
            "When only the three junk files are left, click Empty Recycle Bin."],
    quiz: [
      { q: "Where does a restored file go?", choices: ["The desktop", "Its original location", "The Downloads folder", "A ZIP file"], answer: 1, why: "Restore puts the file back in the folder it was deleted from." },
      { q: "What should you do BEFORE emptying the Recycle Bin?", choices: ["Nothing", "Look inside to make sure nothing important is there", "Restart the computer", "Rename everything"], answer: 1, why: "Emptying is permanent, so check first." },
      { q: "Can you get a file back after the Recycle Bin is emptied (on this practice computer)?", choices: ["Yes, always", "No, it's gone for good", "Only on Fridays", "Only if it's a picture"], answer: 1, why: "Emptying permanently deletes the files. That's why backups matter!" }
    ],
    setup: function (fs) {
      // Put the important files in place, then delete them along with the junk.
      var sci = fs.find("Documents/School/Science").id, bib = fs.find("Documents/School/Bible").id, pic = fs.find("Pictures").id;
      var a = fs.newFile(sci, "science-project.pptx", "Science project slides: Do Plants Need Light?").node;
      var b = fs.newFile(bib, "bible-memory-verses.docx", "Memory verses for the quarter, King James Version.").node;
      var c = fs.newFile(pic, "family-reunion.jpg", "Family reunion at the lake.").node;
      var junk = JUNK.map(function (j) { return fs.find("Desktop/" + j).id; });
      fs.trash([a.id, b.id, c.id].concat(junk), "setup");
    }
  });

  /* ---------- 9. Downloads Cleanup ---------- */
  M.push({
    id: "desktop-09", n: 9, title: "Downloads Cleanup", level: 2, minutes: 20, xp: 70,
    client: "The Downloads folder on this computer is a mess: duplicate downloads, an installer nobody asked for, and files that belong somewhere else.",
    task: "Delete duplicates and the installer, then move every keeper to its proper folder until Downloads is empty.",
    keep: ["worksheet.pdf", "zoo-trip-photo.jpg", "lemonade-budget.xlsx", "volcano-diagram.png", "hymn-practice.mp3", "class-video.mp4"],
    objectives: ["Spot duplicate downloads like file (1).pdf.", "Recognize program installers you shouldn't keep or run.", "Empty the Downloads folder by filing everything."],
    vocab: [["Downloads folder", "Where files from the internet are saved at first."], ["Duplicate", "An extra copy, often named like worksheet (1).pdf."],
            ["Installer (.exe)", "A file that installs a program. Only run one when a trusted adult says it's OK."]],
    intro: "<h3>Downloads isn't a storage closet</h3><p>Everything you download lands in <b>Downloads</b>. Click a download link twice and you get <code>worksheet (1).pdf</code>, a <b>duplicate</b>.</p>" +
           "<p>Clean up by deleting duplicates (keep the original without the number), deleting things you don't need, and moving the rest into Documents, Pictures, Music, and Videos.</p>" +
           "<p><b>Installers</b> (.exe files) set up programs. Don't run or keep them unless a parent, teacher, or IT person says it's OK.</p>",
    spec: { Downloads: { "worksheet.pdf": "Worksheet: parts of speech.", "worksheet (1).pdf": "Worksheet: parts of speech.", "worksheet (2).pdf": "Worksheet: parts of speech.",
                         "zoo-trip-photo.jpg": "Giraffes at the zoo.", "zoo-trip-photo (1).jpg": "Giraffes at the zoo.", "free-game-setup.exe": "Installs \"Super Free Game\". Nobody asked for this.",
                         "lemonade-budget.xlsx": "Lemonade stand budget (pretend money).", "volcano-diagram.png": "Labeled diagram of a volcano.", "hymn-practice.mp3": "Hymn practice for choir.", "class-video.mp4": "Class video about the water cycle." },
            Documents: {}, Pictures: {}, Music: {}, Videos: {} },
    goals: [
      { text: "Delete the 3 duplicate files (the ones with (1) or (2) in the name).", check: function (fs, H) { return ["worksheet (1).pdf", "worksheet (2).pdf", "zoo-trip-photo (1).jpg"].every(function (f) { return !H.live(f).length; }); } },
      { text: "Delete the program installer (.exe).", check: function (fs, H) { return !H.live("free-game-setup.exe").length; } },
      { text: "Move worksheet.pdf and lemonade-budget.xlsx into Documents.", check: function (fs, H) { return H.within("worksheet.pdf", "Documents") && H.within("lemonade-budget.xlsx", "Documents"); } },
      { text: "Move the pictures, the song, and the video to Pictures, Music, and Videos.", check: function (fs, H) { return H.within("zoo-trip-photo.jpg", "Pictures") && H.within("volcano-diagram.png", "Pictures") && H.within("hymn-practice.mp3", "Music") && H.within("class-video.mp4", "Videos"); } },
      { text: "Finish with an empty Downloads folder.", check: function (fs, H) { return H.names("Downloads").length === 0; } }
    ],
    hints: ["Sort by name so duplicates sit next to each other. Ctrl+click the ones with (1) and (2), then press Delete.",
            "The .exe file is an installer. Delete it. (On a real computer, ask an adult before running any installer.)",
            "Select files of one type with Ctrl+click and drag them onto a folder in the sidebar."],
    quiz: [
      { q: "You see report.pdf and report (1).pdf. What is report (1).pdf most likely?", choices: ["A virus", "A duplicate from downloading twice", "A newer school year", "A picture"], answer: 1, why: "Computers add (1), (2), and so on when a file with the same name already exists." },
      { q: "You find an .exe installer in Downloads that you don't recognize. What should you do?", choices: ["Run it to see what it does", "Don't run it; ask a trusted adult or delete it", "Email it to friends", "Rename it to .docx"], answer: 1, why: "Installers change your computer. Only run one when a trusted adult says it's safe." },
      { q: "Why clean out Downloads?", choices: ["Files there are illegal", "So files are easy to find and space isn't wasted", "It makes the internet faster", "Teachers can't see it"], answer: 1, why: "Filing downloads keeps things findable and frees up storage space." }
    ]
  });

  /* ---------- 10. ZIP Archive Challenge ---------- */
  var PROJECT = ["planets-report.docx", "solar-system-slides.pptx", "saturn.png", "orbit-data.xlsx"];
  function zipNamed(fs, name) {
    return fs.allFiles().filter(function (n) { return n.zip && n.name.toLowerCase() === name; })[0] || null;
  }
  function zipNames(z) { var out = []; (function f(a) { a.forEach(function (c) { if (c.folder) f(c.folder); else out.push(c.name.toLowerCase()); }); })(z.zip || []); return out; }
  M.push({
    id: "desktop-10", n: 10, title: "ZIP Archive Challenge", level: 3, minutes: 15, xp: 80,
    client: "Your solar system project is done! Package the four project files into one ZIP folder to turn in, and open the feedback ZIP your teacher sent back.",
    task: "Create a ZIP with exactly the right files, copy it to the USB drive, and extract a ZIP you received.",
    keep: PROJECT.concat(["teacher-feedback.zip"]),
    objectives: ["Compress several files into one ZIP folder.", "Choose which files go into the ZIP.", "Extract files from a ZIP you received."],
    vocab: [["ZIP folder (.zip)", "One compressed file that holds other files inside."], ["Compress", "Pack files into a ZIP so they're smaller and travel together."],
            ["Extract", "Unpack the files from a ZIP into a normal folder."]],
    intro: "<h3>One neat package</h3><p>Emailing or uploading ten separate files is a pain. A <b>ZIP folder</b> packs them into <b>one file</b>, usually smaller, too.</p>" +
           "<p>To make one, <b>select</b> the files (Ctrl+click), then choose <b>ZIP</b> (or right-click → Compress to ZIP folder) and name it. Only include what you mean to send!</p>" +
           "<p>When you <b>receive</b> a ZIP, you can peek inside, but choose <b>Extract all</b> to get normal files you can work with.</p>",
    spec: { Documents: { "Solar System Project": { "planets-report.docx": "The Planets: a report.", "solar-system-slides.pptx": "Slides about the planets.", "saturn.png": "Drawing of Saturn and its rings.", "orbit-data.xlsx": "Orbit data table.", "notes-to-self.txt": "Remember: finish slide 6! (Private notes, don't turn in.)" } },
            Downloads: { "teacher-feedback.zip": { _zip: [{ name: "feedback-letter.pdf", size: 120, text: "Great job on your project! Nice work on the orbit data." }, { name: "rubric-scores.xlsx", size: 20, text: "Rubric scores." }], size: 90 } },
            "USB Drive": {} },
    goals: [
      { text: "Create a ZIP folder named solar-system-project.zip.", check: function (fs) { return !!zipNamed(fs, "solar-system-project.zip"); } },
      { text: "It must contain all 4 project files…", check: function (fs) { var z = zipNamed(fs, "solar-system-project.zip"); return !!z && PROJECT.every(function (p) { return zipNames(z).indexOf(p) !== -1; }); } },
      { text: "…and NOT your private notes-to-self.txt.", check: function (fs) { var z = zipNamed(fs, "solar-system-project.zip"); return !!z && zipNames(z).indexOf("notes-to-self.txt") === -1 && PROJECT.every(function (p) { return zipNames(z).indexOf(p) !== -1; }); } },
      { text: "Copy the ZIP to the USB Drive to turn it in.", check: function (fs, H) { var u = H.at("USB Drive"); return !!u && fs.list(u.id).some(function (n) { return n.zip && n.name.toLowerCase() === "solar-system-project.zip"; }); } },
      { text: "Extract all files from teacher-feedback.zip (in Downloads).", check: function (fs, H) { return H.did("unzip") && fs.allFiles().some(function (n) { return n.name === "feedback-letter.pdf" && !n.zip; }); } }
    ],
    hints: ["Open Documents › Solar System Project. Ctrl+click the four project files (skip notes-to-self.txt).",
            "With the four selected, click ZIP in the toolbar and type solar-system-project as the name.",
            "Copy the new ZIP and paste it in USB Drive. Then open Downloads, click teacher-feedback.zip, and choose Extract all."],
    quiz: [
      { q: "Why put project files in a ZIP before turning them in?", choices: ["ZIP files can't be opened by teachers", "It packs them into one smaller file that's easy to send", "It makes them private forever", "It changes them into pictures"], answer: 1, why: "A ZIP keeps the files together in one smaller package." },
      { q: "You get a ZIP from a teacher. How do you get normal files you can edit?", choices: ["Rename it to .docx", "Extract all", "Delete it", "Empty the Recycle Bin"], answer: 1, why: "Extract all unpacks the files into a regular folder." },
      { q: "What should you check before zipping and sending files?", choices: ["That only the files you mean to share are selected", "That the computer is plugged in", "That the files have no extension", "Nothing"], answer: 0, why: "It's easy to include private or unfinished files by accident, so check the selection." }
    ]
  });

  /* ---------- 11. Keyboard Shortcuts ---------- */
  function byKey(op) { return function (fs, H) { return H.did(op, function (e) { return e.via === "keyboard"; }); }; }
  M.push({
    id: "desktop-11", n: 11, title: "Keyboard Shortcuts", level: 3, minutes: 15, xp: 80,
    client: "Pros keep their hands on the keyboard. This time, every task must be done with a keyboard shortcut. The mouse is only for clicking a file to select it.",
    task: "Use seven keyboard shortcuts in the Practice folder.",
    objectives: ["Use the most common file shortcuts.", "Work faster with fewer mouse clicks.", "Undo a mistake with Ctrl+Z."],
    vocab: [["Ctrl+C / Ctrl+X / Ctrl+V", "Copy / Cut / Paste."], ["Ctrl+A", "Select all."], ["Ctrl+Z", "Undo the last change."], ["F2", "Rename."], ["Delete", "Move to the Recycle Bin."], ["Ctrl+Shift+N", "New folder."]],
    intro: "<h3>Faster with the keyboard</h3><p>Hold <kbd>Ctrl</kbd> (or <kbd>Cmd</kbd> on a Mac) and tap a letter:</p>" +
           "<ul><li><kbd>Ctrl</kbd>+<kbd>C</kbd> copy, <kbd>Ctrl</kbd>+<kbd>X</kbd> cut, <kbd>Ctrl</kbd>+<kbd>V</kbd> paste</li><li><kbd>Ctrl</kbd>+<kbd>A</kbd> select all</li><li><kbd>Ctrl</kbd>+<kbd>Z</kbd> undo (your best friend!)</li><li><kbd>F2</kbd> rename, <kbd>Delete</kbd> delete, <kbd>Enter</kbd> open</li><li><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> new folder</li></ul>" +
           "<p>These same shortcuts work in Google Docs, email, and most apps too. The <b>Watford OS Guide</b> in the Start menu lists them all.</p>",
    spec: { Documents: { Practice: { "spelling-words.txt": "rhythm, separate, necessary", "map-quiz.pdf": "Map quiz: the 50 states.", "garden-photo.jpg": "Tomatoes in the class garden.", "practice-delete-me.txt": "You can delete this one.", Finished: {} } } },
    goals: [
      { text: "Select every file in Practice with Ctrl+A.", check: byKey("select-all") },
      { text: "Copy a file with Ctrl+C and paste a copy with Ctrl+V.", check: byKey("copy") },
      { text: "Move a file into Finished with Ctrl+X, then Ctrl+V.", check: function (fs, H) { return H.did("move", function (e) { return e.via === "keyboard"; }); } },
      { text: "Rename a file with F2.", check: byKey("rename") },
      { text: "Delete practice-delete-me.txt with the Delete key.", check: function (fs, H) { return H.did("trash", function (e) { return e.via === "keyboard" && e.names.indexOf("practice-delete-me.txt") !== -1; }); } },
      { text: "Undo something with Ctrl+Z.", check: byKey("undo") },
      { text: "Make a new folder with Ctrl+Shift+N.", check: byKey("mkdir") }
    ],
    hints: ["Click once inside the file list first so the keyboard works there, then press Ctrl+A.",
            "Click one file, press Ctrl+C, then Ctrl+V. A copy appears with (2) in its name.",
            "To move: click a file, Ctrl+X, double-click Finished (or select it and press Enter), then Ctrl+V."],
    quiz: [
      { q: "Which shortcut undoes your last change?", choices: ["Ctrl+U", "Ctrl+Z", "Ctrl+X", "F2"], answer: 1, why: "Ctrl+Z is undo in almost every app." },
      { q: "Which shortcut selects everything in a folder?", choices: ["Ctrl+A", "Ctrl+S", "Ctrl+E", "Alt+A"], answer: 0, why: "Ctrl+A means \"select all.\"" },
      { q: "On a Mac keyboard, which key usually takes the place of Ctrl in these shortcuts?", choices: ["Option", "Shift", "Cmd (Command)", "Fn"], answer: 2, why: "Macs use the Command (Cmd) key for copy, paste, undo, and the rest." }
    ]
  });

  /* ---------- 12. Office Organization Challenge ---------- */
  var INVOICES = ["invoice-flour-supplier.pdf", "invoice-oven-repair.pdf", "invoice-boxes.pdf", "invoice-sugar.pdf"];
  var RECIPES = ["recipe-cinnamon-rolls.docx", "recipe-banana-bread.docx", "recipe-sourdough.docx"];
  var MARKETING = ["grand-opening-flyer.png", "bakery-logo.png", "spring-menu.pptx"];
  M.push({
    id: "desktop-12", n: 12, title: "Office Organization Challenge", level: 5, minutes: 30, xp: 120,
    client: "Riley owns Brightside Bakery (a pretend business). Riley's work computer is a disaster, and the accountant needs the invoices TODAY. You're the organizer. Fewer hints this time!",
    task: "Organize a whole office computer: build folders, file everything, remove duplicates, rescue a deleted file, and send the invoices.",
    keep: INVOICES.concat(RECIPES, MARKETING, ["employee-schedule.xlsx"]),
    objectives: ["Plan a folder system for a business.", "Use every skill from Missions 1–11 without step-by-step help.", "Check your own work against a list of requirements."],
    vocab: [["Requirements", "The list of things a job must do to be finished."], ["Invoice", "A bill a business receives or sends."], ["Archive", "A packaged copy kept or sent for records."]],
    intro: "<h3>Your Master Challenge</h3><p>Real jobs don't come with step-by-step directions. You get a <b>list of requirements</b> and figure out the steps yourself.</p>" +
           "<p>Plan first: What folders will you need? Which files are duplicates? Is anything important hiding in the Recycle Bin? Then work through the list. Remember <kbd>Ctrl</kbd>+<kbd>Z</kbd> if you make a mistake.</p>",
    spec: { Desktop: { "invoice-flour-supplier.pdf": "INVOICE: Golden Mill Flour, 10 bags (pretend amounts).", "invoice-oven-repair.pdf": "INVOICE: oven repair.", "recipe-cinnamon-rolls.docx": "Cinnamon rolls recipe.", "grand-opening-flyer.png": "Grand opening flyer!", "grand-opening-flyer (1).png": "Grand opening flyer!", "lunch-order.txt": "Riley: turkey sandwich", "bakery-logo.png": "Bakery logo." },
            Downloads: { "invoice-boxes.pdf": "INVOICE: pastry boxes.", "invoice-sugar.pdf": "INVOICE: sugar.", "invoice-sugar (1).pdf": "INVOICE: sugar.", "recipe-banana-bread.docx": "Banana bread recipe.", "recipe-sourdough.docx": "Sourdough recipe.", "recipe-sourdough (1).docx": "Sourdough recipe.", "spring-menu.pptx": "Spring menu slides." },
            Documents: { "employee-schedule.xlsx": "Who works which shift." }, "USB Drive": {},
            _trash: ["Documents/employee-schedule.xlsx"] },
    goals: [
      { text: "Create Documents › Brightside with folders Invoices, Recipes, and Marketing.", check: function (fs, H) { return H.folderWith("Documents/Brightside", ["Invoices", "Recipes", "Marketing"]); } },
      { text: "All 4 invoices are in Invoices.", check: function (fs, H) { return INVOICES.every(function (f) { return H.directlyIn(f, "Documents/Brightside/Invoices"); }); } },
      { text: "All 3 recipes are in Recipes.", check: function (fs, H) { return RECIPES.every(function (f) { return H.directlyIn(f, "Documents/Brightside/Recipes"); }); } },
      { text: "The flyer, logo, and menu are in Marketing.", check: function (fs, H) { return MARKETING.every(function (f) { return H.directlyIn(f, "Documents/Brightside/Marketing"); }); } },
      { text: "No duplicate files are left (names ending in (1)).", check: function (fs) { return !fs.allFiles().some(function (n) { return / \(\d+\)\.[a-z]+$/i.test(n.name) && n.type === "file"; }); } },
      { text: "Rescue employee-schedule.xlsx from the Recycle Bin.", check: function (fs, H) { return H.live("employee-schedule.xlsx").length > 0; } },
      { text: "Make invoices.zip containing the 4 invoices and put a copy on the USB Drive for the accountant.", check: function (fs, H) { var u = H.at("USB Drive"); if (!u) return false; var z = fs.list(u.id).filter(function (n) { return n.zip && n.name.toLowerCase() === "invoices.zip"; })[0]; return !!z && INVOICES.every(function (i) { return zipNames(z).indexOf(i) !== -1; }); } },
      { text: "Leave the desktop tidy: 2 items or fewer.", check: function (fs, H) { return fs.list(H.at("Desktop").id).length <= 2; } }
    ],
    hints: ["Start by building the folders, then use the search box (try invoice and recipe) to find files in both Desktop and Downloads.",
            "Duplicates have (1) before the extension. The Recycle Bin has one file that isn't junk."],
    quiz: [
      { q: "An office has hundreds of invoices. What's the BEST way to keep them findable?", choices: ["Leave them on the desktop", "One Invoices folder with clear file names", "Rename them all invoice.pdf", "Put them in the Recycle Bin"], answer: 1, why: "A dedicated folder with descriptive names makes any invoice quick to find." },
      { q: "Before a big cleanup, what is a smart first step?", choices: ["Empty the Recycle Bin", "Plan which folders you need", "Delete everything on the desktop", "Turn off the computer"], answer: 1, why: "Planning the folder system first means each file has a home." },
      { q: "You accidentally moved 20 files into the wrong folder. What's the quickest fix?", choices: ["Ctrl+Z (undo)", "Delete them", "Restart", "Rename the folder"], answer: 0, why: "Undo reverses your last action right away." }
    ]
  });

  // Mark each starting file with its original name (so renamed files can still be found by missions).
  function markOriginals(fs) { fs.allFiles().concat(fs.trashList()).forEach(function (n) { if (!n.orig) n.orig = n.name; }); }

  /* Free-play sandbox: a full computer with nothing to check. */
  var SANDBOX = {
    Desktop: { "Read me first.txt": "This is the Watford OS sandbox. Practice anything you like: make folders, rename, copy, move, delete, restore, and ZIP. Nothing is graded here.", "My Projects": { "science-fair-idea.docx": "Does music help plants grow?" } },
    Documents: { School: { Math: { "fractions.pdf": "Fractions practice." }, Science: { "cell-diagram.png": "Plant cell diagram." }, English: { "poem-draft.docx": "A poem about autumn." } }, "reading-log.xlsx": "Books I've read this year." },
    Downloads: { "permission-slip.pdf": "Field trip permission slip.", "permission-slip (1).pdf": "Field trip permission slip.", "website-project.zip": { _zip: [{ name: "index.html", size: 4, text: "<h1>My site</h1>" }, { name: "style.css", size: 2, text: "h1 { color: navy; }" }], size: 4 } },
    Pictures: { "sunset.jpg": "Sunset over the gulf.", "cheeto.png": "Cheeto the leopard gecko." }, Music: { "choir-song.mp3": "Choir practice." }, Videos: { "volcano-demo.mp4": "Baking-soda volcano demo." },
    "USB Drive": {}
  };

  window.WatfordMissions = { list: M, helpers: helpers, markOriginals: markOriginals, SANDBOX: SANDBOX,
    get: function (n) { return M.filter(function (m) { return m.n === n; })[0] || null; } };
})();
