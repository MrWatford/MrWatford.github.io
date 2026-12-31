/* Mr. Watford's Technology Academy — department + lesson catalog.
   One list used by the Academy homepage, the Progress Center, and "recommended next".

   To add a finished lesson: add { id, title, url, level, minutes } to that department's
   `lessons` list (url is relative to the typing/ folder). When a department's lessons work,
   change its status from "soon" to "open" and give it a `url`.
   Levels: 1 Beginner, 2 Apprentice, 3 Intermediate, 4 Advanced, 5 Master Challenge. */
(function () {
  "use strict";

  // Simple line icons (24x24, drawn with stroke="currentColor").
  var ICONS = {
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>',
    wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.3L3 18l3 3 6.4-6.3a4 4 0 0 0 5.3-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
    sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    slides: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M12 17v4M8 21h8M7 13l3-3 2 2 4-4"/>',
    desktop: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M6 7h3v3H6zM6 12h3"/>',
    video: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 4l4 5M14 4l4 5M10 12l5 3-5 3z"/>',
    brush: '<path d="M18.4 2.6a2 2 0 0 1 2.9 2.9L11 15.8l-2.8-2.8z"/><path d="M8.2 13c-2 0-3.2 1.5-3.2 3.5 0 1.3-.8 2.3-2 2.5 1 1.4 2.8 2 4.5 2 2.5 0 4.3-1.9 4.3-4.2"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.4 9.2-8 11-4.6-1.8-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
    mail: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    building: '<path d="M4 21V5l8-3v19M12 8l8 3v10M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 3.5-2 6 2.5 0 4.7-.5 6-2M9 15l-3-3c1-4 4.5-8.5 12-9 0 7.5-5 11-9 12z"/><circle cx="14.5" cy="9.5" r="1.5"/>'
  };

  var DEPARTMENTS = [
    { id: "start", name: "Start Here", icon: "rocket", color: "#2f6fc4", status: "open",
      url: "academy/start/parts-of-a-computer.html", levels: [1, 1], minutes: 15, hidden: true,
      blurb: "Your first Academy lesson: the parts of a computer and what each one does.",
      lessons: [
        { id: "start-01", title: "Parts of a Computer", url: "academy/start/parts-of-a-computer.html", level: 1, minutes: 15 }
      ] },

    { id: "keyboarding", name: "Keyboarding Center", icon: "keyboard", color: "#1e7a4a", status: "open",
      url: "academy/keyboarding/index.html", levels: [1, 4], minutes: 10,
      blurb: "Real-world typing practice, your typing stats and key heatmap, plus the typing games and speed test.",
      links: [
        { label: "Exercises", url: "academy/keyboarding/index.html" },
        { label: "Typing games", url: "games.html" },
        { label: "Speed test", url: "speed-test.html" },
        { label: "How to type", url: "how-to-type.html" },
        { label: "Assignments", url: "assignments.html" }
      ],
      lessons: [
        { id: "key-01", title: "Accuracy Training", url: "academy/keyboarding/exercise.html?e=key-01", level: 1, minutes: 10 },
        { id: "key-02", title: "Numerical Entry", url: "academy/keyboarding/exercise.html?e=key-02", level: 2, minutes: 10 },
        { id: "key-03", title: "Coding Symbols", url: "academy/keyboarding/exercise.html?e=key-03", level: 3, minutes: 12 },
        { id: "key-04", title: "Business Letter Typing", url: "academy/keyboarding/exercise.html?e=key-04", level: 3, minutes: 15 },
        { id: "key-05", title: "Audio Dictation", url: "academy/keyboarding/exercise.html?e=key-05", level: 3, minutes: 12 },
        { id: "key-06", title: "Timed Transcription", url: "academy/keyboarding/exercise.html?e=key-06", level: 3, minutes: 5 },
        { id: "key-07", title: "Copy Editing", url: "academy/keyboarding/exercise.html?e=key-07", level: 3, minutes: 15 },
        { id: "key-08", title: "Scripture Typing", url: "academy/keyboarding/exercise.html?e=key-08", level: 2, minutes: 12 },
        { id: "key-09", title: "Keyboard Shortcuts", url: "academy/keyboarding/exercise.html?e=key-09", level: 2, minutes: 8 },
        { id: "key-10", title: "Data Entry Challenge", url: "academy/keyboarding/exercise.html?e=key-10", level: 3, minutes: 15 },
        { id: "key-11", title: "Customer Service Typing", url: "academy/keyboarding/exercise.html?e=key-11", level: 4, minutes: 20 },
        { id: "key-12", title: "Typing Championship", url: "academy/keyboarding/exercise.html?e=key-12", level: 4, minutes: 6 }
      ] },

    { id: "docs", name: "Google Docs Academy", icon: "doc", color: "#2f6fc4", status: "open",
      url: "google-docs.html", levels: [1, 3], minutes: 40,
      blurb: "Step-by-step formatting challenges with a live Before & After for each one.",
      lessons: [
        { id: "docs-01", title: "Sea Otter Formatting Challenge", url: "sea-otter-formatting.html", level: 1, minutes: 40, legacy: "dc-sea-otter-formatting" },
        { id: "docs-02", title: "Cheeto's Care Chart", url: "cheeto-care-chart.html", level: 2, minutes: 40, legacy: "dc-cheeto-care-chart" },
        { id: "docs-03", title: "Lost on Dauphin Island", url: "dauphin-island.html", level: 2, minutes: 45, legacy: "dc-dauphin-island" },
        { id: "docs-04", title: "Write the Principal", url: "write-the-principal.html", level: 2, minutes: 45, legacy: "dc-write-the-principal" },
        { id: "docs-05", title: "Lighthouse Science Fair Program", url: "science-fair-program.html", level: 3, minutes: 50, legacy: "dc-science-fair-program" },
        { id: "docs-06", title: "Breaking News!", url: "breaking-news.html", level: 3, minutes: 45, legacy: "dc-breaking-news" },
        { id: "docs-07", title: "Mystery at the Mobile Museum", url: "mobile-museum-mystery.html", level: 3, minutes: 45, legacy: "dc-mobile-museum-mystery" },
        { id: "docs-08", title: "Seventh-Grade Survival Guide", url: "seventh-grade-survival-guide.html", level: 4, minutes: 50, legacy: "dc-seventh-grade-survival-guide" }
      ] },

    { id: "coding", name: "Coding Academy", icon: "code", color: "#6b3fd6", status: "open",
      url: "academy/coding/index.html", levels: [1, 5], minutes: 25,
      blurb: "Program a robot with blocks, then build real web pages with HTML, CSS, and JavaScript.",
      links: [{ label: "Lessons", url: "academy/coding/index.html" }, { label: "Free studio", url: "academy/coding/studio.html" }],
      lessons: [
        { id: "coding-01", title: "What Is Coding?", url: "academy/coding/lesson.html?l=coding-01", level: 1, minutes: 15 },
        { id: "coding-02", title: "Algorithms", url: "academy/coding/lesson.html?l=coding-02", level: 1, minutes: 15 },
        { id: "coding-03", title: "Block Programming", url: "academy/coding/lesson.html?l=coding-03", level: 2, minutes: 20 },
        { id: "coding-04", title: "Loops", url: "academy/coding/lesson.html?l=coding-04", level: 2, minutes: 20 },
        { id: "coding-05", title: "Conditional Statements", url: "academy/coding/lesson.html?l=coding-05", level: 3, minutes: 25 },
        { id: "coding-06", title: "Variables", url: "academy/coding/lesson.html?l=coding-06", level: 3, minutes: 25 },
        { id: "coding-07", title: "Introduction to HTML", url: "academy/coding/lesson.html?l=coding-07", level: 2, minutes: 25 },
        { id: "coding-08", title: "HTML Text Formatting", url: "academy/coding/lesson.html?l=coding-08", level: 2, minutes: 25 },
        { id: "coding-09", title: "Images and Hyperlinks", url: "academy/coding/lesson.html?l=coding-09", level: 2, minutes: 25 },
        { id: "coding-10", title: "Introduction to CSS", url: "academy/coding/lesson.html?l=coding-10", level: 3, minutes: 25 },
        { id: "coding-11", title: "Webpage Layouts", url: "academy/coding/lesson.html?l=coding-11", level: 3, minutes: 30 },
        { id: "coding-12", title: "Debugging", url: "academy/coding/lesson.html?l=coding-12", level: 3, minutes: 25 },
        { id: "coding-13", title: "JavaScript Basics", url: "academy/coding/lesson.html?l=coding-13", level: 4, minutes: 30 },
        { id: "coding-14", title: "Interactive Programming", url: "academy/coding/lesson.html?l=coding-14", level: 4, minutes: 30 },
        { id: "coding-15", title: "Final Project: Your Own Educational Website", url: "academy/coding/lesson.html?l=coding-15", level: 5, minutes: 60 },
        { id: "coding-bug1", title: "Bug Hunt 1: Missing Closing Tags", url: "academy/coding/lesson.html?l=coding-bug1", level: 3, minutes: 10, extra: true },
        { id: "coding-bug2", title: "Bug Hunt 2: Broken List Structure", url: "academy/coding/lesson.html?l=coding-bug2", level: 3, minutes: 10, extra: true },
        { id: "coding-bug3", title: "Bug Hunt 3: Misspelled CSS Property", url: "academy/coding/lesson.html?l=coding-bug3", level: 3, minutes: 10, extra: true },
        { id: "coding-bug4", title: "Bug Hunt 4: Broken Selector", url: "academy/coding/lesson.html?l=coding-bug4", level: 3, minutes: 10, extra: true },
        { id: "coding-bug5", title: "Bug Hunt 5: Commands in the Wrong Order", url: "academy/coding/lesson.html?l=coding-bug5", level: 3, minutes: 10, extra: true },
        { id: "coding-bug6", title: "Bug Hunt 6: Loop Counts Wrong", url: "academy/coding/lesson.html?l=coding-bug6", level: 3, minutes: 10, extra: true },
        { id: "coding-bug7", title: "Bug Hunt 7: JavaScript Syntax Error", url: "academy/coding/lesson.html?l=coding-bug7", level: 3, minutes: 10, extra: true },
        { id: "coding-bug8", title: "Bug Hunt 8: Button Does Nothing", url: "academy/coding/lesson.html?l=coding-bug8", level: 3, minutes: 10, extra: true }
      ] },
    { id: "repair", name: "Watford Tech Repair", icon: "wrench", color: "#c25e12", status: "open",
      url: "academy/repair/index.html", levels: [1, 5], minutes: 15,
      blurb: "Be a junior IT technician: read service tickets, inspect the hardware, and fix pretend computers.",
      lessons: [
        { id: "repair-01", title: "Computer Will Not Turn On", url: "academy/repair/ticket.html?t=1", level: 1, minutes: 12 },
        { id: "repair-02", title: "Monitor Says \"No Signal\"", url: "academy/repair/ticket.html?t=2", level: 1, minutes: 12 },
        { id: "repair-03", title: "Wi-Fi Is Not Working", url: "academy/repair/ticket.html?t=3", level: 1, minutes: 12 },
        { id: "repair-04", title: "Computer Has No Sound", url: "academy/repair/ticket.html?t=4", level: 2, minutes: 12 },
        { id: "repair-05", title: "Mouse Will Not Respond", url: "academy/repair/ticket.html?t=5", level: 2, minutes: 10 },
        { id: "repair-06", title: "Keyboard Is Not Working", url: "academy/repair/ticket.html?t=6", level: 2, minutes: 10 },
        { id: "repair-07", title: "Printer Will Not Print", url: "academy/repair/ticket.html?t=7", level: 2, minutes: 15 },
        { id: "repair-08", title: "Computer Is Running Slowly", url: "academy/repair/ticket.html?t=8", level: 3, minutes: 15 },
        { id: "repair-09", title: "Storage Is Almost Full", url: "academy/repair/ticket.html?t=9", level: 3, minutes: 15 },
        { id: "repair-10", title: "Important Files Disappeared", url: "academy/repair/ticket.html?t=10", level: 3, minutes: 15 },
        { id: "repair-11", title: "Website Will Not Load", url: "academy/repair/ticket.html?t=11", level: 3, minutes: 15 },
        { id: "repair-12", title: "Suspicious Pop-Ups Appear", url: "academy/repair/ticket.html?t=12", level: 3, minutes: 15 },
        { id: "repair-13", title: "Computer Is Overheating", url: "academy/repair/ticket.html?t=13", level: 4, minutes: 15 },
        { id: "repair-14", title: "Applications Keep Freezing", url: "academy/repair/ticket.html?t=14", level: 4, minutes: 15 },
        { id: "repair-15", title: "Multiple Problems", url: "academy/repair/ticket.html?t=15", level: 5, minutes: 25 }
      ] },
    { id: "sheets", name: "Google Sheets Academy", icon: "sheet", color: "#1e8e3e", status: "open",
      url: "academy/sheets/index.html", levels: [1, 5], minutes: 40,
      blurb: "Budgets, inventories, formulas, and charts with real starter spreadsheets.",
      links: [{ label: "Lessons", url: "academy/sheets/index.html" }, { label: "Practice spreadsheet", url: "academy/sheets/practice.html" }],
      lessons: [
        { id: "sheets-00", title: "Spreadsheet Skills Practice", url: "academy/sheets/practice.html", level: 1, minutes: 25 },
        { id: "sheets-01", title: "Classroom Supply Inventory", url: "academy/sheets/lesson.html?l=sheets-01", level: 1, minutes: 30 },
        { id: "sheets-02", title: "Weekly School Schedule", url: "academy/sheets/lesson.html?l=sheets-02", level: 1, minutes: 30 },
        { id: "sheets-03", title: "Grocery Store Shopping List", url: "academy/sheets/lesson.html?l=sheets-03", level: 2, minutes: 35 },
        { id: "sheets-04", title: "Fictional Student Grade Calculator", url: "academy/sheets/lesson.html?l=sheets-04", level: 2, minutes: 35 },
        { id: "sheets-05", title: "Zoo Animal Database", url: "academy/sheets/lesson.html?l=sheets-05", level: 2, minutes: 35 },
        { id: "sheets-06", title: "Science Experiment Data", url: "academy/sheets/lesson.html?l=sheets-06", level: 3, minutes: 40 },
        { id: "sheets-07", title: "Personal Budget (Fictional)", url: "academy/sheets/lesson.html?l=sheets-07", level: 3, minutes: 40 },
        { id: "sheets-08", title: "Vacation Planning Budget", url: "academy/sheets/lesson.html?l=sheets-08", level: 3, minutes: 40 },
        { id: "sheets-09", title: "Lemonade Stand Business", url: "academy/sheets/lesson.html?l=sheets-09", level: 4, minutes: 45 },
        { id: "sheets-10", title: "School Store Inventory", url: "academy/sheets/lesson.html?l=sheets-10", level: 4, minutes: 45 },
        { id: "sheets-11", title: "Conditional Formatting Challenge", url: "academy/sheets/lesson.html?l=sheets-11", level: 4, minutes: 40 },
        { id: "sheets-12", title: "Final Project: Small Business Spreadsheet", url: "academy/sheets/lesson.html?l=sheets-12", level: 5, minutes: 90 }
      ] },
    { id: "slides", name: "Google Slides Academy", icon: "slides", color: "#d9a90f", ink: "#3d2e00", status: "open",
      url: "academy/slides/index.html", levels: [1, 5], minutes: 40,
      blurb: "Design clear, good-looking presentations, from first slide to final project.",
      lessons: [
        { id: "slides-01", title: "Introduction to Slides", url: "academy/slides/lesson.html?l=slides-01", level: 1, minutes: 30 },
        { id: "slides-02", title: "My Favorite Animal Presentation", url: "academy/slides/lesson.html?l=slides-02", level: 1, minutes: 40 },
        { id: "slides-03", title: "Themes and Backgrounds", url: "academy/slides/lesson.html?l=slides-03", level: 2, minutes: 30 },
        { id: "slides-04", title: "Images and Text", url: "academy/slides/lesson.html?l=slides-04", level: 2, minutes: 35 },
        { id: "slides-05", title: "Shapes and Diagrams", url: "academy/slides/lesson.html?l=slides-05", level: 2, minutes: 35 },
        { id: "slides-06", title: "Solar System Presentation", url: "academy/slides/lesson.html?l=slides-06", level: 3, minutes: 45 },
        { id: "slides-07", title: "Transitions and Animations", url: "academy/slides/lesson.html?l=slides-07", level: 3, minutes: 30 },
        { id: "slides-08", title: "Interactive Hyperlink Presentation", url: "academy/slides/lesson.html?l=slides-08", level: 3, minutes: 45 },
        { id: "slides-09", title: "Repair an Ugly Presentation", url: "academy/slides/lesson.html?l=slides-09", level: 3, minutes: 35 },
        { id: "slides-10", title: "Fictional Business Pitch", url: "academy/slides/lesson.html?l=slides-10", level: 4, minutes: 50 },
        { id: "slides-11", title: "Science Research Presentation", url: "academy/slides/lesson.html?l=slides-11", level: 4, minutes: 60 },
        { id: "slides-12", title: "Final Project: Your Original Presentation", url: "academy/slides/lesson.html?l=slides-12", level: 5, minutes: 90 }
      ] },
    { id: "desktop", name: "Watford OS Learning Lab", icon: "desktop", color: "#0f6c8c", status: "open",
      url: "academy/desktop/index.html", levels: [1, 5], minutes: 15,
      blurb: "A pretend computer for practicing folders, files, the Recycle Bin, ZIP folders, and shortcuts.",
      links: [{ label: "Missions", url: "academy/desktop/index.html" }, { label: "Free-play sandbox", url: "academy/desktop/sandbox.html" }],
      lessons: [
        { id: "desktop-01", title: "Meet Your Computer", url: "academy/desktop/mission.html?m=1", level: 1, minutes: 10 },
        { id: "desktop-02", title: "Desktop Cleanup", url: "academy/desktop/mission.html?m=2", level: 1, minutes: 15 },
        { id: "desktop-03", title: "School Folder System", url: "academy/desktop/mission.html?m=3", level: 1, minutes: 15 },
        { id: "desktop-04", title: "Missing Homework", url: "academy/desktop/mission.html?m=4", level: 2, minutes: 15 },
        { id: "desktop-05", title: "File Naming Challenge", url: "academy/desktop/mission.html?m=5", level: 2, minutes: 15 },
        { id: "desktop-06", title: "Copy vs. Move", url: "academy/desktop/mission.html?m=6", level: 2, minutes: 15 },
        { id: "desktop-07", title: "File Type Detective", url: "academy/desktop/mission.html?m=7", level: 2, minutes: 20 },
        { id: "desktop-08", title: "Recycle Bin Rescue", url: "academy/desktop/mission.html?m=8", level: 1, minutes: 10 },
        { id: "desktop-09", title: "Downloads Cleanup", url: "academy/desktop/mission.html?m=9", level: 2, minutes: 20 },
        { id: "desktop-10", title: "ZIP Archive Challenge", url: "academy/desktop/mission.html?m=10", level: 3, minutes: 15 },
        { id: "desktop-11", title: "Keyboard Shortcuts", url: "academy/desktop/mission.html?m=11", level: 3, minutes: 15 },
        { id: "desktop-12", title: "Office Organization Challenge", url: "academy/desktop/mission.html?m=12", level: 5, minutes: 30 }
      ] },
    { id: "studio", name: "Creative Studio", icon: "brush", color: "#c2185b", status: "open",
      url: "academy/creative/index.html", levels: [1, 5], minutes: 30,
      blurb: "Edit photos and design posters, flyers, and magazine covers in a real picture editor.",
      lessons: [
        { id: "studio-01", title: "Meet the Editing Studio", url: "academy/creative/lesson.html?l=studio-01", level: 1, minutes: 20 },
        { id: "studio-02", title: "Crop the Photograph", url: "academy/creative/lesson.html?l=studio-02", level: 1, minutes: 20 },
        { id: "studio-03", title: "Fix the Orientation", url: "academy/creative/lesson.html?l=studio-03", level: 1, minutes: 20 },
        { id: "studio-04", title: "Improve a Dark Photograph", url: "academy/creative/lesson.html?l=studio-04", level: 2, minutes: 25 },
        { id: "studio-05", title: "Enhance a Nature Photograph", url: "academy/creative/lesson.html?l=studio-05", level: 2, minutes: 25 },
        { id: "studio-06", title: "Restore an Old Photograph", url: "academy/creative/lesson.html?l=studio-06", level: 3, minutes: 30 },
        { id: "studio-07", title: "Black and White Photography", url: "academy/creative/lesson.html?l=studio-07", level: 2, minutes: 25 },
        { id: "studio-08", title: "Background Removal", url: "academy/creative/lesson.html?l=studio-08", level: 3, minutes: 30 },
        { id: "studio-09", title: "Understanding Layers", url: "academy/creative/lesson.html?l=studio-09", level: 3, minutes: 25 },
        { id: "studio-10", title: "Movie Poster Challenge", url: "academy/creative/lesson.html?l=studio-10", level: 3, minutes: 40 },
        { id: "studio-11", title: "School Event Flyer", url: "academy/creative/lesson.html?l=studio-11", level: 3, minutes: 40 },
        { id: "studio-12", title: "Science Video Thumbnail", url: "academy/creative/lesson.html?l=studio-12", level: 4, minutes: 35 },
        { id: "studio-13", title: "Fictional Business Advertisement", url: "academy/creative/lesson.html?l=studio-13", level: 4, minutes: 45 },
        { id: "studio-14", title: "Magazine Cover", url: "academy/creative/lesson.html?l=studio-14", level: 4, minutes: 45 },
        { id: "studio-15", title: "Final Creative Portfolio", url: "academy/creative/lesson.html?l=studio-15", level: 5, minutes: 50 }
      ] },
    { id: "hardware", name: "PC Building Lab", icon: "chip", color: "#455a64", status: "open",
      url: "academy/hardware/index.html", levels: [1, 5], minutes: 30,
      blurb: "Choose parts, build a computer on the workbench, wire it up, and see if it starts.",
      lessons: [
        { id: "hardware-01", title: "Identify the Computer Components", url: "academy/hardware/lesson.html?l=hardware-01", level: 1, minutes: 20 },
        { id: "hardware-02", title: "CPU and Motherboard Compatibility", url: "academy/hardware/lesson.html?l=hardware-02", level: 2, minutes: 20 },
        { id: "hardware-03", title: "RAM and Storage", url: "academy/hardware/lesson.html?l=hardware-03", level: 2, minutes: 20 },
        { id: "hardware-04", title: "Graphics and Display Connections", url: "academy/hardware/lesson.html?l=hardware-04", level: 2, minutes: 20 },
        { id: "hardware-05", title: "Power Supplies and Cooling", url: "academy/hardware/lesson.html?l=hardware-05", level: 3, minutes: 25 },
        { id: "hardware-06", title: "Build a Basic Office Computer", url: "academy/hardware/lesson.html?l=hardware-06", level: 3, minutes: 35 },
        { id: "hardware-07", title: "Build a School Computer", url: "academy/hardware/lesson.html?l=hardware-07", level: 3, minutes: 35 },
        { id: "hardware-08", title: "Build a Budget Gaming Computer", url: "academy/hardware/lesson.html?l=hardware-08", level: 4, minutes: 40 },
        { id: "hardware-09", title: "Build a Creative Editing Workstation", url: "academy/hardware/lesson.html?l=hardware-09", level: 4, minutes: 40 },
        { id: "hardware-10", title: "Upgrade an Existing Computer", url: "academy/hardware/lesson.html?l=hardware-10", level: 4, minutes: 30 },
        { id: "hardware-11", title: "Diagnose a Computer That Will Not Start", url: "academy/hardware/lesson.html?l=hardware-11", level: 4, minutes: 35 },
        { id: "hardware-12", title: "Final Custom Computer Build", url: "academy/hardware/lesson.html?l=hardware-12", level: 5, minutes: 50 }
      ] },
    { id: "cyber", name: "Cybersecurity Academy", icon: "shield", color: "#00796b", status: "open",
      url: "academy/cyber/index.html", levels: [1, 4], minutes: 20,
      blurb: "Investigate fake emails, tricky websites, weak passwords, and online scams in safe practice cases.",
      lessons: [
        { id: "cyber-01", title: "Introduction to Digital Security", url: "academy/cyber/lesson.html?l=cyber-01", level: 1, minutes: 15 },
        { id: "cyber-02", title: "Recognize a Phishing Email", url: "academy/cyber/lesson.html?l=cyber-02", level: 1, minutes: 20 },
        { id: "cyber-03", title: "Suspicious Website Detective", url: "academy/cyber/lesson.html?l=cyber-03", level: 2, minutes: 20 },
        { id: "cyber-04", title: "Password Strength Laboratory", url: "academy/cyber/lesson.html?l=cyber-04", level: 2, minutes: 25 },
        { id: "cyber-05", title: "Multifactor Authentication", url: "academy/cyber/lesson.html?l=cyber-05", level: 2, minutes: 20 },
        { id: "cyber-06", title: "Suspicious Attachments", url: "academy/cyber/lesson.html?l=cyber-06", level: 2, minutes: 20 },
        { id: "cyber-07", title: "Fake Download Buttons", url: "academy/cyber/lesson.html?l=cyber-07", level: 2, minutes: 20 },
        { id: "cyber-08", title: "Online Scam Investigation", url: "academy/cyber/lesson.html?l=cyber-08", level: 3, minutes: 25 },
        { id: "cyber-09", title: "Personal Information and Privacy", url: "academy/cyber/lesson.html?l=cyber-09", level: 2, minutes: 20 },
        { id: "cyber-10", title: "Digital Footprints", url: "academy/cyber/lesson.html?l=cyber-10", level: 2, minutes: 20 },
        { id: "cyber-11", title: "Cyberbullying and Reporting", url: "academy/cyber/lesson.html?l=cyber-11", level: 2, minutes: 20 },
        { id: "cyber-12", title: "Device Updates and Backups", url: "academy/cyber/lesson.html?l=cyber-12", level: 2, minutes: 20 },
        { id: "cyber-13", title: "Responsible Account Security", url: "academy/cyber/lesson.html?l=cyber-13", level: 3, minutes: 25 },
        { id: "cyber-14", title: "Final Cybersecurity Investigation", url: "academy/cyber/lesson.html?l=cyber-14", level: 4, minutes: 40 }
      ] },
    { id: "mail", name: "Email & Communication", icon: "mail", color: "#3949ab", status: "open",
      url: "academy/mail/index.html", levels: [1, 3], minutes: 20,
      blurb: "Write professional emails in Watford Mail, a pretend mail program. Nothing is really sent.",
      links: [{ label: "Lessons", url: "academy/mail/index.html" }, { label: "Practice mailbox", url: "academy/mail/mailbox.html" }],
      lessons: [
        { id: "mail-01", title: "Understanding the Inbox", url: "academy/mail/lesson.html?l=mail-01", level: 1, minutes: 15 },
        { id: "mail-02", title: "Write Your First Professional Email", url: "academy/mail/lesson.html?l=mail-02", level: 1, minutes: 25 },
        { id: "mail-03", title: "Subject Lines and Greetings", url: "academy/mail/lesson.html?l=mail-03", level: 1, minutes: 20 },
        { id: "mail-04", title: "Attach a Homework Assignment", url: "academy/mail/lesson.html?l=mail-04", level: 2, minutes: 20 },
        { id: "mail-05", title: "Reply vs. Reply All", url: "academy/mail/lesson.html?l=mail-05", level: 2, minutes: 20 },
        { id: "mail-06", title: "Understanding CC and BCC", url: "academy/mail/lesson.html?l=mail-06", level: 2, minutes: 20 },
        { id: "mail-07", title: "Organize an Inbox", url: "academy/mail/lesson.html?l=mail-07", level: 2, minutes: 25 },
        { id: "mail-08", title: "Respond to a Fictional Customer", url: "academy/mail/lesson.html?l=mail-08", level: 3, minutes: 25 },
        { id: "mail-09", title: "Request Assistance Professionally", url: "academy/mail/lesson.html?l=mail-09", level: 3, minutes: 20 },
        { id: "mail-10", title: "Final Office Communication Challenge", url: "academy/mail/lesson.html?l=mail-10", level: 3, minutes: 35 }
      ] },
    { id: "research", name: "Digital Research Lab", icon: "search", color: "#5d4037", status: "open",
      url: "academy/research/index.html", levels: [1, 4], minutes: 25,
      blurb: "Search smart, check sources, cite your work, and fact-check AI answers.",
      links: [{ label: "Lessons", url: "academy/research/index.html" }, { label: "Open lab", url: "academy/research/lab.html" }],
      lessons: [
        { id: "research-01", title: "Search Engine Basics", url: "academy/research/lesson.html?l=research-01", level: 1, minutes: 15 },
        { id: "research-02", title: "Find the Correct Fact", url: "academy/research/lesson.html?l=research-02", level: 1, minutes: 20 },
        { id: "research-03", title: "Reliable vs. Unreliable Sources", url: "academy/research/lesson.html?l=research-03", level: 2, minutes: 25 },
        { id: "research-04", title: "Fact or Opinion", url: "academy/research/lesson.html?l=research-04", level: 1, minutes: 20 },
        { id: "research-05", title: "Compare Conflicting Information", url: "academy/research/lesson.html?l=research-05", level: 3, minutes: 25 },
        { id: "research-06", title: "Image Copyright and Attribution", url: "academy/research/lesson.html?l=research-06", level: 2, minutes: 20 },
        { id: "research-07", title: "Paraphrasing Challenge", url: "academy/research/lesson.html?l=research-07", level: 3, minutes: 25 },
        { id: "research-08", title: "Citation Challenge", url: "academy/research/lesson.html?l=research-08", level: 3, minutes: 25 },
        { id: "research-09", title: "AI Fact-Checking Challenge", url: "academy/research/lesson.html?l=research-09", level: 3, minutes: 25 },
        { id: "research-10", title: "Final Independent Research Project", url: "academy/research/lesson.html?l=research-10", level: 4, minutes: 45 }
      ] },
    { id: "career", name: "Technology Career Simulator", icon: "building", color: "#22303f", status: "open",
      url: "academy/career/index.html", levels: [1, 3], minutes: 20,
      blurb: "Work at Watford Technology Corporation. Help clients, earn pretend pay, and move up in rank.",
      links: [{ label: "Company", url: "academy/career/index.html" }, { label: "Mission board", url: "academy/career/board.html" }],
      lessons: [
        { id: "career-it-1", title: "Twenty Minutes Until the Presentation", url: "academy/career/job.html?j=it-1", level: 1, minutes: 15 },
        { id: "career-it-2", title: "The Bakery Can't Print Orders", url: "academy/career/job.html?j=it-2", level: 2, minutes: 20 },
        { id: "career-it-3", title: "One Busy Afternoon", url: "academy/career/job.html?j=it-3", level: 3, minutes: 25 },
        { id: "career-sec-1", title: "Four Strange Emails", url: "academy/career/job.html?j=sec-1", level: 1, minutes: 15 },
        { id: "career-sec-2", title: "Who Got In to the Account?", url: "academy/career/job.html?j=sec-2", level: 2, minutes: 20 },
        { id: "career-sec-3", title: "The Copycat Store", url: "academy/career/job.html?j=sec-3", level: 3, minutes: 25 },
        { id: "career-data-1", title: "What Sells Best?", url: "academy/career/job.html?j=data-1", level: 1, minutes: 20 },
        { id: "career-data-2", title: "Did the Bake Sale Make Money?", url: "academy/career/job.html?j=data-2", level: 2, minutes: 20 },
        { id: "career-data-3", title: "The Library's Big Decision", url: "academy/career/job.html?j=data-3", level: 3, minutes: 25 },
        { id: "career-adm-1", title: "Clean Up the Shared Drive", url: "academy/career/job.html?j=adm-1", level: 1, minutes: 20 },
        { id: "career-adm-2", title: "Plan the Team Meeting", url: "academy/career/job.html?j=adm-2", level: 2, minutes: 20 },
        { id: "career-adm-3", title: "Open House Day", url: "academy/career/job.html?j=adm-3", level: 3, minutes: 30 },
        { id: "career-web-1", title: "The Flower Shop's Wrong Hours", url: "academy/career/job.html?j=web-1", level: 1, minutes: 15 },
        { id: "career-web-2", title: "The Page Nobody Can Read", url: "academy/career/job.html?j=web-2", level: 2, minutes: 20 },
        { id: "career-web-3", title: "Bike Ride Sign-Up Page", url: "academy/career/job.html?j=web-3", level: 3, minutes: 30 },
        { id: "career-art-1", title: "The Story Night Poster", url: "academy/career/job.html?j=art-1", level: 1, minutes: 25 },
        { id: "career-art-2", title: "A Logo for Green Leaf", url: "academy/career/job.html?j=art-2", level: 2, minutes: 25 },
        { id: "career-art-3", title: "One Train, One Great Ad", url: "academy/career/job.html?j=art-3", level: 3, minutes: 30 },
        { id: "career-pc-1", title: "A Computer for the Animal Clinic", url: "academy/career/job.html?j=pc-1", level: 1, minutes: 25 },
        { id: "career-pc-2", title: "It Won't Start After the Move", url: "academy/career/job.html?j=pc-2", level: 2, minutes: 20 },
        { id: "career-pc-3", title: "The Flight School's Simulator", url: "academy/career/job.html?j=pc-3", level: 3, minutes: 35 },
        { id: "career-game-1", title: "The Museum Tour Robot", url: "academy/career/job.html?j=game-1", level: 1, minutes: 15 },
        { id: "career-game-2", title: "The Robot That Keeps Crashing", url: "academy/career/job.html?j=game-2", level: 2, minutes: 20 },
        { id: "career-game-3", title: "Launch Comet Catcher", url: "academy/career/job.html?j=game-3", level: 3, minutes: 35 },
        { id: "career-final-1", title: "Final Project: Open a Learning Center", url: "academy/career/job.html?j=final-1", level: 4, minutes: 220 }
      ] },

    { id: "ai", name: "AI Innovation Lab", icon: "chip", color: "#2e7d4a", status: "open",
      url: "academy/ai/index.html", levels: [1, 5], minutes: 18,
      blurb: "Practice prompts, compare model simulations, build projects, and learn responsible AI use. Everything stays on your device.",
      links: [{ label: "Missions", url: "academy/ai/index.html#missions" }, { label: "Command Center", url: "academy/ai/index.html#workspace" }],
      lessons: [
        { id: "ai-01", title: "Meet Your AI Assistants", url: "academy/ai/index.html?mission=1", level: 1, minutes: 15 },
        { id: "ai-02", title: "Understanding AI Models", url: "academy/ai/index.html?mission=2", level: 1, minutes: 15 },
        { id: "ai-03", title: "Your First Conversation", url: "academy/ai/index.html?mission=3", level: 1, minutes: 18 },
        { id: "ai-04", title: "Choosing the Right Model", url: "academy/ai/index.html?mission=4", level: 1, minutes: 18 },
        { id: "ai-05", title: "AI Safety and Privacy", url: "academy/ai/index.html?mission=5", level: 1, minutes: 15 },
        { id: "ai-06", title: "Anatomy of a Great Prompt", url: "academy/ai/index.html?mission=6", level: 2, minutes: 15 },
        { id: "ai-07", title: "The Prompt Improvement Challenge", url: "academy/ai/index.html?mission=7", level: 2, minutes: 15 },
        { id: "ai-08", title: "Providing Context and Constraints", url: "academy/ai/index.html?mission=8", level: 2, minutes: 18 },
        { id: "ai-09", title: "Giving Effective Follow-Up Instructions", url: "academy/ai/index.html?mission=9", level: 2, minutes: 18 },
        { id: "ai-10", title: "Comparing AI Responses", url: "academy/ai/index.html?mission=10", level: 2, minutes: 20 },
        { id: "ai-11", title: "Build Your First Website", url: "academy/ai/index.html?mission=11", level: 3, minutes: 20 },
        { id: "ai-12", title: "Design a Digital Poster", url: "academy/ai/index.html?mission=12", level: 3, minutes: 20 },
        { id: "ai-13", title: "Create an Interactive Game", url: "academy/ai/index.html?mission=13", level: 3, minutes: 22 },
        { id: "ai-14", title: "Analyze Data with AI", url: "academy/ai/index.html?mission=14", level: 3, minutes: 20 },
        { id: "ai-15", title: "Debug a Broken Project", url: "academy/ai/index.html?mission=15", level: 3, minutes: 20 },
        { id: "ai-16", title: "Understanding Reasoning Levels", url: "academy/ai/index.html?mission=16", level: 4, minutes: 16 },
        { id: "ai-17", title: "Switching Models Mid-Project", url: "academy/ai/index.html?mission=17", level: 4, minutes: 20 },
        { id: "ai-18", title: "Working with Files and Documents", url: "academy/ai/index.html?mission=18", level: 4, minutes: 20 },
        { id: "ai-19", title: "Managing AI Agents", url: "academy/ai/index.html?mission=19", level: 4, minutes: 22 },
        { id: "ai-20", title: "Completing an Efficient Project", url: "academy/ai/index.html?mission=20", level: 4, minutes: 18 },
        { id: "ai-21", title: "AI Fact-Checking Investigation", url: "academy/ai/index.html?mission=21", level: 5, minutes: 20 },
        { id: "ai-22", title: "Multi-Agent Website Development", url: "academy/ai/index.html?mission=22", level: 5, minutes: 25 },
        { id: "ai-23", title: "The Client Project Challenge", url: "academy/ai/index.html?mission=23", level: 5, minutes: 25 },
        { id: "ai-24", title: "AI Quality Control and Testing", url: "academy/ai/index.html?mission=24", level: 5, minutes: 22 },
        { id: "ai-25", title: "Independent Capstone Project", url: "academy/ai/index.html?mission=25", level: 5, minutes: 40 }
      ] },

    { id: "video-studio", name: "Video Editing Studio", icon: "video", color: "#274b62", status: "open",
      url: "academy/video/index.html", levels: [1, 5], minutes: 15,
      blurb: "25 classroom lessons: learn the basics, create short films, and repair broken projects, then export and email your teacher.",
      links: [
        { label: "Start the 25 classroom lessons", url: "academy/video/classroom.html" },
        { label: "Free Edit Studio", url: "academy/video/editor.html" },
        { label: "Extra Skill Library", url: "academy/video/lessons.html" },
        { label: "Extra Video Project Library", url: "academy/video/projects.html" },
        { label: "Video Template Gallery", url: "academy/video/templates.html" },
        { label: "Video Media Library", url: "academy/video/media.html" }
      ],
      lessons: [
        { id: "video-l01", title: "Lesson 1 · Meet the Editor", url: "academy/video/classroom.html?lesson=01", level: 1, minutes: 15 },
        { id: "video-l02", title: "Lesson 2 · Import Media", url: "academy/video/classroom.html?lesson=02", level: 1, minutes: 15 },
        { id: "video-l04", title: "Lesson 3 · Trim & Arrange", url: "academy/video/classroom.html?lesson=03", level: 1, minutes: 15 },
        { id: "video-l06", title: "Lesson 4 · Titles & Transitions", url: "academy/video/classroom.html?lesson=04", level: 1, minutes: 15 },
        { id: "video-l08", title: "Lesson 5 · Audio & Export", url: "academy/video/classroom.html?lesson=05", level: 1, minutes: 15 },
        { id: "video-class-06", title: "Lesson 6 · Photo Slideshow", url: "academy/video/classroom.html?lesson=06", level: 2, minutes: 25 },
        { id: "video-class-07", title: "Lesson 7 · Nature Montage", url: "academy/video/classroom.html?lesson=07", level: 2, minutes: 25 },
        { id: "video-class-08", title: "Lesson 8 · Animal Showcase", url: "academy/video/classroom.html?lesson=08", level: 2, minutes: 25 },
        { id: "video-class-09", title: "Lesson 9 · School Announcement", url: "academy/video/classroom.html?lesson=09", level: 2, minutes: 25 },
        { id: "video-class-10", title: "Lesson 10 · Weather Report", url: "academy/video/classroom.html?lesson=10", level: 2, minutes: 25 },
        { id: "video-class-11", title: "Lesson 11 · Vacation Recap", url: "academy/video/classroom.html?lesson=11", level: 2, minutes: 25 },
        { id: "video-class-12", title: "Lesson 12 · Movie Opening", url: "academy/video/classroom.html?lesson=12", level: 2, minutes: 25 },
        { id: "video-class-13", title: "Lesson 13 · Before & After", url: "academy/video/classroom.html?lesson=13", level: 3, minutes: 25 },
        { id: "video-class-14", title: "Lesson 14 · Science Fact", url: "academy/video/classroom.html?lesson=14", level: 3, minutes: 25 },
        { id: "video-class-15", title: "Lesson 15 · Birthday Greeting", url: "academy/video/classroom.html?lesson=15", level: 3, minutes: 25 },
        { id: "video-class-16", title: "Lesson 16 · Music & Motion", url: "academy/video/classroom.html?lesson=16", level: 3, minutes: 25 },
        { id: "video-class-17", title: "Lesson 17 · Silent Story", url: "academy/video/classroom.html?lesson=17", level: 3, minutes: 25 },
        { id: "video-class-18", title: "Lesson 18 · How-To Video", url: "academy/video/classroom.html?lesson=18", level: 3, minutes: 25 },
        { id: "video-class-19", title: "Lesson 19 · Sports Highlights", url: "academy/video/classroom.html?lesson=19", level: 3, minutes: 25 },
        { id: "video-class-20", title: "Lesson 20 · Vertical Short", url: "academy/video/classroom.html?lesson=20", level: 3, minutes: 25 },
        { id: "video-l21", title: "Lesson 21 · Broken Timeline", url: "academy/video/classroom.html?lesson=21", level: 4, minutes: 20 },
        { id: "video-l22", title: "Lesson 22 · Bad Audio Mix", url: "academy/video/classroom.html?lesson=22", level: 4, minutes: 20 },
        { id: "video-l23", title: "Lesson 23 · Unreadable Titles", url: "academy/video/classroom.html?lesson=23", level: 4, minutes: 20 },
        { id: "video-l24", title: "Lesson 24 · Poor Framing", url: "academy/video/classroom.html?lesson=24", level: 4, minutes: 20 },
        { id: "video-l25", title: "Lesson 25 · Complete Film Rescue", url: "academy/video/classroom.html?lesson=25", level: 4, minutes: 20 }
      ] },

    { id: "progress", name: "Progress & Achievements", icon: "trophy", color: "#b8860b", status: "open",
      url: "academy/progress.html", levels: null, minutes: null,
      blurb: "Your lessons, XP, typing records, badges, and printable certificates.",
      lessons: [] }
  ];

  var LEVEL_NAMES = ["", "Beginner", "Apprentice", "Intermediate", "Advanced", "Master Challenge"];

  // Every finished lesson in suggested order (used for "recommended next").
  function allLessons() {
    var out = [];
    DEPARTMENTS.forEach(function (d) {
      (d.lessons || []).forEach(function (l) { out.push(Object.assign({ dept: d.id, deptName: d.name }, l)); });
    });
    return out;
  }
  function find(id) {
    return allLessons().filter(function (l) { return l.id === id; })[0] || null;
  }
  function icon(name, cls) {
    return '<svg class="' + (cls || "ac-icon") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  window.AcademyCatalog = { DEPARTMENTS: DEPARTMENTS, LEVEL_NAMES: LEVEL_NAMES, allLessons: allLessons, find: find, icon: icon };
})();

