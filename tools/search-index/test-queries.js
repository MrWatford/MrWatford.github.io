/* Checks the search engine against real student searches.
   Run: sh tools/search-index/test.sh   (prints PASS/FAIL for each) */
var window = globalThis; var document = { currentScript: null }; var localStorage = { getItem: function () { return null; }, setItem: function () {} };
load(arguments[0] + "/js/search/search-engine.js");
var S = window.SiteSearch;
S._useData(JSON.parse(readFile(arguments[0] + "/search-index.json")));
// [query, words that must appear in the top N titles/urls, N]
var CASES = [
  ["ocean", ["Survey of the Seas", "Aquatic Life", "Coastal Seas"], 10],
  ["shark", ["White shark"], 5],
  ["Cheeto", ["Cheeto’s Corner", "Care Chart"], 6],
  ["Minecraft", ["Blockhaven"], 1],
  ["Roblox", ["Roblux"], 1],
  ["fractions", ["Factors, Fractions, and Rational Numbers"], 5],
  ["coding", ["Coding Academy"], 3],
  ["html", ["Introduction to HTML"], 5],
  ["8th grade chapter 6", ["A Survey of the Seas"], 1],
  ["space", ["Interactive Solar System"], 6],
  ["computer won't turn on", ["Computer Will Not Turn On"], 1],
  ["dinosaurr", ["Dinosaur"], 5],
  ["volcano", ["Volcano Eruption"], 3],
  ["section 6.4", ["Study of the Seas"], 1],
  ["typing assignments", ["Typing Assignments"], 2],
  ["speed test", ["Typing Speed Test"], 2],
  ["percent", ["Percents"], 3],
  ["solar system", ["Interactive Solar System"], 1],
  ["sea otter", ["Sea Otter"], 2],
  ["museum", ["Virtual Science Museum"], 1],
  ["time machine", ["history/time-machine/index.html"], 1],
  ["history time machine", ["history/time-machine/index.html"], 1],
  ["my shelf", ["history/bookmarks/index.html"], 1],
  ["historical atlas", ["history/atlas.html"], 1],
  ["history museum", ["history/museum/index.html"], 1],
  ["history theater", ["history/theater/index.html"], 1],
  ["history passport", ["history/passport/index.html"], 1],
  ["berlin wall", ["history/time-machine/berlin-wall.html"], 1],
  ["first flights", ["history/time-machine/first-flight.html"], 1],
  ["civil war", ["history/conflicts/american-civil-war.html"], 1, { cat: "history" }],
  ["ada lovelace", ["history/figures/ada-lovelace.html"], 1, { cat: "history" }],
  ["ada lovelace note g", ["history/articles/ada-lovelace-note-g-1843.html"], 1, { cat: "history" }],
  ["english", ["english.html"], 1],
  ["9th grade english", ["english-9.html"], 1],
  ["10th grade english", ["english-10.html"], 1],
  ["grade nine english", ["english-9.html"], 1],
  ["tenth grade english", ["english-10.html"], 1],
  ["english", ["english-9.html"], 1, { cat: "english", grade: "9" }],
  ["english", ["english-10.html"], 1, { cat: "english", grade: "10" }],
  ["wifi not working", ["Wi-Fi Is Not Working"], 1],
  ["spreadsheet", ["Google Sheets Academy"], 4],
  ["planetarium", ["Space"], 5],
  ["mars", ["Mars"], 1],
  ["trex", ["Tyrannosaurus"], 5],
  ["quizlet chapter 5", ["Ch. 5", "Chapter 5"], 6],
  ["mario kart", ["Apex Kart"], 1],
  ["word rain", ["Word Rain <typing/games/word-rain.html>"], 1],
  ["keyboard kart", ["Keyboard Kart <typing/games/keyboard-kart.html>"], 1],
  ["tower typer", ["Tower Typer <typing/games/tower-typer.html>"], 1],
  ["jungle dash", ["Jungle Dash <typing/games/jungle-dash.html>"], 1],
  ["keyboard kingdoms", ["Keyboard Kingdoms <typing/games/keyboard-kingdoms.html>"], 1],
  ["creative studio", ["Creative Studio <typing/index.html#ac-dept-studio>"], 1],
  ["pc building lab", ["PC Building Lab <typing/index.html#ac-dept-hardware>"], 1],
  ["rational numbers", ["Rational"], 3],
  ["integers", ["Operations with Integers"], 3],
  ["gecko", ["Cheeto"], 3]
];
var pass = 0;
CASES.forEach(function (c) {
  var r = S.search(c[0], c[3]);
  var top = r.results.slice(0, c[2]).map(function (h) { return h.it.t + " <" + h.it.u + ">"; });
  var ok = c[1].some(function (w) { return top.join("\n").toLowerCase().indexOf(w.toLowerCase()) > -1; });
  if (ok) pass++;
  print((ok ? "PASS " : "FAIL ") + JSON.stringify(c[0]) + " → " + r.total + " results" + (Object.keys(r.fixes).length ? " (fixed: " + JSON.stringify(r.fixes) + ")" : ""));
  r.results.slice(0, Math.max(3, c[2])).forEach(function (h, i) { print("     " + (i + 1) + ". " + h.it.t + "  [" + (h.it.s || "") + "]  " + Math.round(h.score)); });
});
print(pass + " of " + CASES.length + " passed");
if (pass !== CASES.length) throw new Error("Some search queries failed.");
if (S.parse("Ten Commandments").terms[0] !== "ten") throw new Error("Number words outside grade phrases must remain searchable.");
