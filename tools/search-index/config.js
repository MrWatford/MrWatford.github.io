/* =========================================================
   Website search — settings for the index builder
   (tools/search-index/build.js reads this file.)

   You almost never need to touch this file: new pages are found
   automatically. Edit it only to
     • add a synonym ("fractions" should also find "rational numbers"),
     • add extra search words to one page or game,
     • keep a page OUT of search results,
     • name a new department.
   Every list below is plain text; keep the commas between entries.
   ========================================================= */
var SEARCH_CONFIG = {

  /* ---- Folders and pages that are never indexed ----
     (developer tools, tests, backups, drafts, admin pages, unpublished work) */
  exclude: [
    /^_backups\//, /^output\//, /^templates\//, /^ai-backend\//, /^blockhaven-relay\//,
    /^Teacher Resources/, /^tools\//, /^generated_images\//, /^videos\//, /^node_modules\//,
    /\/tools\//, /\/tests?\//, /(^|\/)test\.html$/, /\/(audio|career)-test\.html$/, /\/proof\//, /\/backups?\//,
    /^history\/(?!(?:index|atlas|timeline|reading-room|[a-z-]+\/index|(?:articles|time-machine|conflicts|figures|how-it-worked)\/[a-z0-9-]+|world-explorer\/(?:country|destinations\/[a-z-]+|academy\/index|usa\/(?:index|state|alabama|expedition|journey)))\.html$)/,
    /^science\/odyssey\//,                    // Project Odyssey: not published yet
    /^typing\/games\/hero-clash-hd-demo\//,   // Hero Clash HD pilot: not published
    /^typing\/games\/turbo-league\/garage-lab\.html$/,
    /^typing\/games\/blockhaven\/(early-access|furious-four|gus)\.html$/,
    /^holidays\.html$/,                       // teacher settings page
    /^search\.html$/                          // the search page itself
  ],

  /* ---- Pages that are only "shells" filled in from a catalog ----
     (their lessons are indexed from the catalog instead) */
  shellPages: [
    "typing/academy/coding/lesson.html", "typing/academy/repair/ticket.html",
    "typing/academy/keyboarding/exercise.html", "typing/academy/desktop/mission.html",
    "typing/academy/sheets/lesson.html", "typing/academy/slides/lesson.html",
    "typing/assignment.html",
    "history/world-explorer/country.html", "history/world-explorer/usa/state.html"
  ],

  /* ---- Full-screen games are not crawled (they are indexed from the
     Arcade and Typing Games pages instead) ---- */
  noCrawl: [/^typing\/games\//],

  /* ---- Departments: which label, filter, icon, and grade each folder gets ----
     First match wins. c = filters it appears under:
     science, math, english, history, technology, museum, movies, projects, games, assignments, guides */
  departments: [
    { match: /^history\/world-explorer\//, s: "World Explorer", c: ["history"], icon: "🌍" },
    { match: /^history\//, s: "History Explorer", c: ["history"], icon: "🧭" },
    { match: /^english-9(?:-chapter-review)?\.html$/, s: "English 9", c: ["english"], g: [9], icon: "📚" },
    { match: /^english-10(?:-semester-prep)?\.html$/, s: "English 10", c: ["english"], g: [10], icon: "📚" },
    { match: /^english\.html$/, s: "English Classroom", c: ["english"], icon: "📚" },
    { match: /^science\/grade-6\.html$/, s: "6th Grade Science", c: ["science"], g: [6], icon: "🔬" },
    { match: /^science\/grade-7\.html$/, s: "7th Grade Science", c: ["science"], g: [7], icon: "🦋" },
    { match: /^science\/grade-8\.html$/, s: "8th Grade Science", c: ["science"], g: [8], icon: "🌎" },
    { match: /^science\/museum\//, s: "Virtual Science Museum", c: ["museum", "science"], icon: "🏛️" },
    { match: /^science\/movie-theater\.html$/, s: "Science Movie Theater", c: ["movies", "science"], icon: "🎬" },
    { match: /^science\/project-center\.html$/, s: "Science Project Center", c: ["projects", "science"], icon: "🧪" },
    { match: /^science\/stem-projects\.html$/, s: "STEM Project Center", c: ["projects", "science"], icon: "🏗️" },
    { match: /^science\/kit-guide\.html$/, s: "Science Kit Guide", c: ["science"], icon: "🧰" },
    { match: /^science\/solar-system\.html$/, s: "Interactive Solar System", c: ["science"], icon: "🪐" },
    { match: /^science\/index\.html$/, s: "Science Lab", c: ["science"], icon: "🔬" },
    { match: /^science\//, s: "Science Lab", c: ["science", "projects"], icon: "🧪" },
    { match: /^math\//, s: "Pre-Algebra", c: ["math"], g: [8], icon: "➗" },
    { match: /^typing\/review\//, s: "Typing Classroom", c: ["guides", "technology"], icon: "📚" },
    { match: /^typing\/study-guides\.html$/, s: "Typing Classroom", c: ["guides", "technology"], icon: "📚" },
    { match: /^typing\/assignments\.html$/, s: "Typing Classroom", c: ["assignments", "technology"], icon: "📝" },
    { match: /^typing\/(sea-otter-formatting|cheeto-care-chart|dauphin-island|write-the-principal|science-fair-program|breaking-news)\.html$/,
      s: "Google Docs Academy", c: ["technology", "assignments"], icon: "📄" },
    { match: /^typing\/academy\//, s: "Technology Academy", c: ["technology"], icon: "💻" },
    { match: /^typing\/games\.html$/, s: "Typing Games", c: ["games", "technology"], icon: "⌨️" },
    { match: /^typing\/games\//, s: "Arcade", c: ["games"], icon: "🎮" },
    { match: /^typing\//, s: "Technology Academy", c: ["technology"], icon: "💻" },
    { match: /^arcade\//, s: "Arcade", c: ["games"], icon: "🕹️" },
    { match: /^cheeto\//, s: "Cheeto’s Corner", c: ["science"], icon: "🦎" },
    { match: /^ai-helper\.html$/, s: "AI Study Helper", c: [], icon: "🤖" },
    { match: /^index\.html$/, s: "Home", c: [], icon: "🏠" },
    { match: /./, s: "Mr. Watford’s Website", c: [], icon: "📄" }
  ],

  /* ---- Page names and extra words (by page address) ----
     title:    the name shown in results
     keywords: extra words that find it
     aliases:  "best bet" searches: typing exactly one of these puts this page first
     boost:    ranks it higher (1 = normal) */
  pages: {
    "history/world-explorer/index.html": { boost: 1.15, keywords: "3D globe earth world map countries geography" },
    "history/world-explorer/academy/index.html": { title: "World Explorer Academy", keywords: "geography games map skills capitals flags practice" },
    "history/world-explorer/usa/index.html": { title: "U.S. Explorer: the 50 states", keywords: "states capitals united states map" },
    "history/index.html": { title: "History Explorer", keywords: "history encyclopedia past civilizations field trails", aliases: ["history", "history explorer", "history room"], boost: 1.4 },
    "history/time-machine/index.html": { title: "Time Machine", keywords: "history explorer destinations guided walks field challenges", aliases: ["time machine", "history time machine"], boost: 1.3 },
    "history/time-machine/berlin-wall.html": { aliases: ["berlin wall", "fall of the berlin wall"] },
    "history/time-machine/first-flight.html": { title: "First Flights", keywords: "Wright brothers workshop logbook flying field", aliases: ["first flights", "first flight", "wright brothers time machine"] },
    "history/time-machine/panama-locks.html": { title: "Panama Locks", aliases: ["panama locks", "panama canal locks"] },
    "history/timeline.html": { title: "History Timeline", keywords: "world history chronology scriptural record compare BC AD", aliases: ["history timeline", "timeline"], boost: 1.2 },
    "history/reading-room.html": { title: "Primary Source Reading Room", keywords: "history documents manuscripts records original primary sources", aliases: ["primary sources", "history sources"], boost: 1.2 },
    "history/bookmarks/index.html": { aliases: ["my shelf", "my history shelf", "shelf", "history bookmarks", "bookmarks"] },
    "history/atlas.html": { aliases: ["historical atlas", "history atlas"] },
    "history/museum/index.html": { aliases: ["history museum"] },
    "history/theater/index.html": { aliases: ["history theater", "history films"] },
    "history/passport/index.html": { aliases: ["history passport", "explorer passport", "passport"] },
    "english.html": { title: "English Classroom", aliases: ["english", "english classroom"] },
    "english-9.html": { keywords: "ninth grade English 9th grade classroom", aliases: ["english 9", "grade 9 english"], boost: 1.3 },
    "english-10.html": { keywords: "tenth grade English 10th grade classroom", aliases: ["english 10", "grade 10 english"], boost: 1.3 },
    "index.html": { title: "Home: Mr. Watford’s Classroom", keywords: "homepage start main classroom", aliases: ["home", "homepage"], boost: 1.1 },
    "ai-helper.html": { title: "AI Study Helper", keywords: "Mr. Watford AI chatbot ask a question homework help tutor artificial intelligence", aliases: ["ai", "ai helper", "chatbot", "mr watford ai"], boost: 1.2 },
    "science/index.html": { title: "Science Lab", keywords: "science home labs experiments science class", aliases: ["science", "science lab", "science class"], boost: 1.3 },
    "science/museum/index.html": { title: "Virtual Science Museum", keywords: "museum lobby exhibits galleries wings natural history", aliases: ["museum", "science museum", "virtual museum"], boost: 1.3 },
    "science/museum/oceans.html": { keywords: "ocean sea marine underwater aquatic life deep sea dive" },
    "science/museum/space.html": { keywords: "space planetarium astronomy planets telescopes lander", aliases: ["planetarium"] },
    "science/museum/dinosaurs.html": { keywords: "dinosaur hall dinosaurs bones skeletons flashlight tour", aliases: ["dinosaurs", "dinosaur", "dinos"] },
    "science/museum/dig.html": { aliases: ["dig kit", "virtual dig", "dig"] },
    "science/solar-system.html": { keywords: "space planets planetarium astronomy orbits gravity sun moon nasa missions", aliases: ["solar system", "planets", "the planets"], boost: 1.3 },
    "science/movie-theater.html": { keywords: "movies films documentaries videos watch theater", aliases: ["movies", "movie theater", "films", "documentaries"], boost: 1.3 },
    "science/project-center.html": { title: "Science Project Center", keywords: "science fair project ideas experiments", aliases: ["science fair", "science projects", "science project", "project ideas"], boost: 1.3 },
    "science/stem-projects.html": { keywords: "stem engineering design challenge build", aliases: ["stem", "stem projects", "engineering"], boost: 1.3 },
    "science/kit-guide.html": { aliases: ["kits", "science kits"] },
    "math/index.html": { keywords: "math mathematics algebra pre algebra homework help", aliases: ["math", "pre algebra", "prealgebra", "algebra", "mathematics"], boost: 1.3 },
    "typing/index.html": { title: "Technology Academy", keywords: "typing class computer class technology tech keyboarding", aliases: ["technology academy", "technology", "tech", "typing class", "typing"], boost: 1.3 },
    "typing/study-guides.html": { title: "Typing Study Guides", keywords: "study guide review test quiz typing class" },
    "typing/assignments.html": { title: "Typing Assignments", keywords: "typing assignments homework classwork", aliases: ["assignments", "homework"], boost: 1.3 },
    "typing/speed-test.html": { title: "Typing Speed Test", keywords: "wpm words per minute typing test how fast", aliases: ["speed test", "typing test", "wpm", "typing speed"], boost: 1.2 },
    "typing/games.html": { title: "Typing Games", keywords: "typing practice games", aliases: ["typing games"], boost: 1.2 },
    "typing/academy/coding/index.html": { aliases: ["coding", "code", "programming"] },
    "typing/academy/repair/index.html": { aliases: ["computer repair", "tech repair", "repair"] },
    "typing/academy/video/index.html": { aliases: ["video editing", "video editor", "movie maker", "film making", "video editing studio"], keywords: "film timeline clips audio transitions movie making video production", boost: 1.3 },
    "typing/academy/video/editor.html": { aliases: ["free video editor", "film editor"], keywords: "timeline trim split audio titles export MP4 WebM local editing" },
    "typing/academy/video/lessons.html": { aliases: ["video editing lessons", "film editing lessons"] },
    "typing/academy/video/projects.html": { aliases: ["video assignments", "film projects"] },
    "typing/academy/video/templates.html": { aliases: ["video templates", "film templates"] },
    "typing/academy/video/media.html": { aliases: ["stock footage", "video media library", "stock music sound effects"] },

    "arcade/index.html": { keywords: "games free time fun play arcade lobby", aliases: ["arcade", "games", "free time games"], boost: 1.3 },
    "cheeto/index.html": { keywords: "Cheeto gecko leopard gecko reptile lizard class pet tank habitat", aliases: ["cheeto", "gecko", "leopard gecko"], boost: 1.4 },
    "typing/cheeto-care-chart.html": { keywords: "Cheeto gecko care chart" },
    "science/study-of-the-seas-matching.html": { title: "Study of the Seas — Section 6.4", keywords: "section 6.4 ocean equipment oceanography tools picture matching" }
  },

  /* ---- Games: extra words and a short "what is it" note ----
     note is shown under the game's name in results. */
  games: {
    "typing/games/blockhaven/index.html": { note: "An original block-building game inspired by Minecraft", keywords: "minecraft mine craft blocks sandbox survival crafting building", boost: 1.3 },
    "typing/games/roblux/index.html": { note: "An original 3D world-hopping game inspired by Roblox", keywords: "roblox obby parkour worlds avatar", boost: 1.3 },
    "typing/games/geometry-race/index.html": { note: "An original one-button rhythm runner inspired by Geometry Dash", keywords: "geometry dash rhythm music jump" },
    "typing/games/aegis-frontier/index.html": { note: "An original first-person sci-fi adventure", keywords: "ringfall aegis frontier sci-fi first person grapple rover" },
    "typing/games/hero-clash/index.html": { note: "An original superhero fighting game", keywords: "superhero fighting smash fight heroes villains" },
    "typing/games/turbo-league/index.html": { note: "An original car-soccer game inspired by Rocket League", keywords: "rocket league car soccer cars ball" },
    "typing/games/apex-kart/index.html": { note: "An original 3D kart racer inspired by Mario Kart", keywords: "mario kart racing kart race driving cars" },
    "typing/games/hoop-havoc/index.html": { note: "An original arcade basketball game", keywords: "basketball hoops dunk 1v1 2v2 sports ball" },
    "typing/games/soccer-showdown/index.html": { note: "An original big-head arcade soccer game", keywords: "soccer football big head heads goal penalty world cup sports ball 1v1 2 player" },
    "typing/games/army-overload/index.html": { note: "An original crowd-battle arcade game", keywords: "army soldiers battle crowd gates multiply multiplication troops war endless sandbox" },
    "typing/games/mach-velocity/index.html": { note: "An original jet-flying arcade game", keywords: "jet jets plane airplane fighter flying flight simulator sky race dogfight stunt mach sonic boom sr-71 blackbird f-22" },
    "typing/games/jetpack-breakout/index.html": { note: "An original jetpack flying game", keywords: "jetpack joyride flying" },
    "typing/games/word-rain.html": { note: "Typing practice game", keywords: "typing falling words" },
    "typing/games/keyboard-kart.html": { note: "Typing practice racing game", keywords: "typing race kart racing" },
    "typing/games/tower-typer.html": { note: "Typing practice tower-defense game", keywords: "typing tower defense" },
    "typing/games/jungle-dash.html": { note: "Typing practice runner inspired by Temple Run", keywords: "temple run runner typing jungle" },
    "typing/games/keyboard-kingdoms.html": { note: "Typing practice castle battle inspired by Clash Royale", keywords: "clash royale castle typing battle cards" }
  },

  /* ---- Synonyms: each line is a group of words that mean the same thing
     for searching. A search for any word in the group also finds the others
     (ranked a little lower than an exact match). ---- */
  synonyms: [
    ["fraction", "rational number", "rational", "numerator", "denominator"],
    ["coding", "code", "programming", "program", "computer science", "html", "css", "javascript"],
    ["space", "astronomy", "planet", "solar system", "planetarium", "outer space", "nasa"],
    ["ocean", "sea", "marine", "aquatic", "underwater", "seawater"],
    ["dinosaur", "dino"],
    ["tyrannosaurus", "t rex", "trex", "t-rex"],
    ["typing", "keyboarding", "keyboard"],
    ["test", "quiz", "exam", "study guide", "review"],
    ["video", "movie", "film", "documentary"],
    ["bug", "insect"],
    ["spider", "arachnid"],
    ["rock", "mineral", "geology", "stone"],
    ["math", "mathematics", "pre-algebra", "algebra"],
    ["science fair", "science project", "experiment"],
    ["percent", "percentage"],
    ["graph", "graphing", "chart", "coordinate plane"],
    ["multiply", "multiplication", "product", "times"],
    ["divide", "division", "quotient"],
    ["add", "addition", "sum", "adding"],
    ["subtract", "subtraction", "difference"],
    ["integer", "negative number", "positive and negative"],
    ["exponent", "power", "squared"],
    ["probability", "chance", "odds"],
    ["gecko", "cheeto", "leopard gecko", "lizard", "reptile"],
    ["volcano", "eruption", "lava", "magma"],
    ["earthquake", "seismic", "tectonic"],
    ["plant", "botany", "flower", "tree"],
    ["cell", "microscope"],
    ["google docs", "docs", "document", "word processing"],
    ["google sheets", "sheets", "spreadsheet", "excel"],
    ["google slides", "slides", "presentation", "powerpoint"],
    ["computer repair", "tech repair", "fix computer", "troubleshooting", "it technician"],
    ["won't", "will not", "doesn't", "does not", "not working", "broken"],
    ["turn on", "power", "start up", "boot"],
    ["internet", "wifi", "wi-fi", "network", "online"],
    ["files", "folders", "file explorer"],
    ["game", "play", "arcade"],
    ["weather", "storm", "atmosphere", "forecast"],
    ["fossil", "paleontology", "excavation", "dig"],
    ["whale", "dolphin", "marine mammal"],
    ["bird", "aviary"],
    ["animal", "creature", "wildlife"],
    ["star", "sun"],
    ["moon", "lunar"],
    ["astronaut", "space mission", "rocket"],
    ["wpm", "words per minute", "typing speed"],
    ["bible", "scripture", "creation", "god"]
  ],

  /* ---- Search suggestions shown before anyone types ----
     (each address must be a real page; missing ones are skipped) */
  suggestions: [
    { label: "World Explorer", url: "history/world-explorer/index.html", icon: "🌍" },
    { label: "Science Lab", url: "science/index.html", icon: "🔬" },
    { label: "History Explorer", url: "history/index.html", icon: "🧭" },
    { label: "English Classroom", url: "english.html", icon: "📚" },
    { label: "Typing assignments", url: "typing/assignments.html", icon: "📝" },
    { label: "Science projects", url: "science/project-center.html", icon: "🧪" },
    { label: "Virtual Science Museum", url: "science/museum/index.html", icon: "🏛️" },
    { label: "Cheeto’s Corner", url: "cheeto/index.html", icon: "🦎" },
    { label: "Solar System", url: "science/solar-system.html", icon: "🪐" },
    { label: "Science Movie Theater", url: "science/movie-theater.html", icon: "🎬" },
    { label: "Pre-Algebra", url: "math/index.html", icon: "➗" },
    { label: "Technology Academy", url: "typing/index.html", icon: "💻" },
    { label: "Arcade", url: "arcade/index.html", icon: "🕹️" }
  ],

  /* Headings that are just labels, never results on their own */
  genericHeadings: ["explore", "good to know", "what we'll explore", "what we’ll explore", "topics", "labs & projects",
    "lesson videos", "chapter tests", "exam review", "credits", "photo credits", "sources", "try a source check", "one question", "for parents",
    "picture credits", "more", "contents", "on this page", "what this page covers", "before & after", "get ready",
    "flashcards", "practice", "practice questions", "matching", "study sheet", "label it", "fix it", "press it!",
    "short answers", "word bank", "your results", "how these lessons work", "how the lab works", "how a repair works",
    "print, back up, or start over", "my typing history", "keys to practice", "this week", "achievements",
    "departments", "typing records", "excavation tray", "tool roll", "watch the video", "printables"],

  /* Hub pages: their cards point to other pages, so their sections are not separate results */
  noSections: ["history/world-explorer/index.html", "history/world-explorer/academy/index.html", "history/world-explorer/usa/index.html", "history/world-explorer/usa/expedition.html", "history/world-explorer/usa/journey.html",
    "index.html", "science/index.html", "science/museum/index.html", "typing/index.html", "arcade/index.html",
    "typing/games.html", "typing/academy/progress.html", "science/museum/dig.html",
    "history/figures/index.html", "history/conflicts/index.html"]
};
