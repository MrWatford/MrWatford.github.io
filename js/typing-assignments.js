/* Typing Classroom assignments — edit this list to add, change, or retire assignments.
   The Assignments page shows them all in ONE list, in the same order as below (no Current / Past areas).
   Mr. Watford tells the class which one to do.
   seconds: optional time limit; leave it out to type the whole passage
   goal:    optional targets shown on the results, e.g. { wpm: 25, accuracy: 90 }
   text:    the passage students type (one paragraph).
   link:    optional — the Open button goes to this page instead (for projects that aren't typed here)
   kind:    optional — words shown on the card instead of the timing, e.g. "Google Docs project" */
var TYPING_ASSIGNMENTS = [
  {
    id: "sea-otter-formatting",
    title: "Google Docs Lesson 1: Sea Otter Fact Sheet",
    kind: "Google Docs project • 10 steps with a walkthrough",
    link: "sea-otter-formatting.html"
  },
  {
    id: "cheeto-care-chart",
    title: "Google Docs Lesson 2: Cheeto’s Care Chart",
    kind: "Google Docs project • 10 steps with a walkthrough",
    link: "cheeto-care-chart.html"
  },
  {
    id: "dauphin-island",
    title: "Google Docs Lesson 3: Lost on Dauphin Island",
    kind: "Google Docs project • 10 steps with a walkthrough",
    link: "dauphin-island.html"
  },
  {
    id: "write-the-principal",
    title: "Google Docs Challenge 4: Write the Principal",
    kind: "Google Docs business letter • 10 steps with a walkthrough • turn in as a PDF",
    link: "write-the-principal.html"
  },
  {
    id: "science-fair-program",
    title: "Google Docs Challenge 5: Lighthouse Science Fair Program",
    kind: "Practice event • page breaks and page numbers • 10 steps with a walkthrough • turn in a two-page PDF",
    link: "science-fair-program.html"
  },
  {
    id: "breaking-news",
    title: "Google Docs Challenge 6: Breaking News!",
    kind: "Fix a practice school newspaper • find and replace, clear formatting, Paint format • turn in a one-page PDF",
    link: "breaking-news.html"
  },
  {
    "id": "mobile-museum-mystery",
    "title": "Google Docs Challenge 7: Mystery at the Mobile Museum",
    "kind": "Google Docs project • 10 steps and optional hints",
    "link": "mobile-museum-mystery.html"
  },
  {
    "id": "seventh-grade-survival-guide",
    "title": "Google Docs Challenge 8: Seventh-Grade Survival Guide",
    "kind": "Google Docs project • 10 steps and optional hints",
    "link": "seventh-grade-survival-guide.html"
  },
  {
    id: "home-row-warmup",
    title: "Home Row Warm-Up",
    directions: "Keep your fingers on A S D F and J K L ; the whole time. Go slowly and aim for accuracy first.",
    goal: { accuracy: 90 },
    text: "a sad lad; a sad dad; all fall; ask a lad; add a flask; dad asks all lads; a lass falls; flasks fall; a dad adds salsa; all lads ask dad; sad lads fall; a lass asks a lad"
  },
  {
    id: "sentence-warmup",
    title: "Sentence Warm-Up",
    directions: "Type the sentences with capital letters and periods. Use the Shift key with the opposite hand from the letter.",
    goal: { wpm: 20, accuracy: 90 },
    text: "The quick brown fox jumps over the lazy dog. Pack my box with five dozen jugs of juice. A good typist keeps eyes on the screen and fingers on the home row. Practice a little every day and your speed will grow."
  }
];
