/* =========================================================
   JOKE OF THE DAY (home page)
   ---------------------------------------------------------
   • One joke per day (classroom time, Chicago). Everyone sees the
     same joke on the same day, on any device.
   • Jokes take turns in the order of this list.
   • To hide a joke, change  approved: true  to  approved: false .
   • Add new jokes at the END of the list. (Adding or removing jokes
     in the middle shifts which joke shows on later days.)
   • Each joke needs a unique id (letters, numbers, dashes).
   • topic: science, math, animals, school, or wordplay.

   PICK A JOKE FOR A CERTAIN DAY (optional)
   Add a line to JOKE_OVERRIDES:  { date: "2026-12-18", joke: "j-wp-3" },
   ========================================================= */

window.JOKES = [
  { id: "j-sci-1",  topic: "science",  setup: "Why did the magnet get along with everyone in class?", punchline: "It had a really attractive personality.", approved: true },
  { id: "j-an-1",   topic: "animals",  setup: "Why is a leopard gecko bad at hide-and-seek?", punchline: "It always gets spotted.", approved: true },
  { id: "j-math-1", topic: "math",     setup: "Why was the equal sign so humble?", punchline: "It knew it wasn't greater than or less than anyone else.", approved: true },
  { id: "j-sch-1",  topic: "school",   setup: "Why did the clock get moved to the back of the room?", punchline: "It wouldn't stop tocking during class.", approved: true },
  { id: "j-wp-1",   topic: "wordplay", setup: "Why can't a bicycle stand up on its own?", punchline: "It's two-tired.", approved: true },
  { id: "j-sci-2",  topic: "science",  setup: "Why did the cloud stay home from school?", punchline: "It was feeling a little under the weather.", approved: true },
  { id: "j-an-2",   topic: "animals",  setup: "What do bees use to fix their hair?", punchline: "A honeycomb.", approved: true },
  { id: "j-math-2", topic: "math",     setup: "Why did the student bring a ladder to math class?", punchline: "She heard they were moving on to higher math.", approved: true },
  { id: "j-sch-2",  topic: "school",   setup: "Why was the keyboard always so tired?", punchline: "It worked two shifts.", approved: true },
  { id: "j-wp-2",   topic: "wordplay", setup: "What did the big flower say to the little flower?", punchline: "Hi, bud!", approved: true },
  { id: "j-sci-3",  topic: "science",  setup: "What did the rock say after going all the way around the rock cycle?", punchline: "\"I've been through a lot of changes.\"", approved: true },
  { id: "j-an-3",   topic: "animals",  setup: "Why don't fish play basketball?", punchline: "They're afraid of the net.", approved: true },
  { id: "j-math-3", topic: "math",     setup: "What did the zero say to the eight?", punchline: "\"Nice belt!\"", approved: true },
  { id: "j-sch-3",  topic: "school",   setup: "Why did the pencil walk in with so much confidence?", punchline: "It finally got to the point.", approved: true },
  { id: "j-wp-3",   topic: "wordplay", setup: "What do you call a sleeping bull?", punchline: "A bulldozer.", approved: true },
  { id: "j-sci-4",  topic: "science",  setup: "Why did the microscope get such a good report card?", punchline: "It always paid close attention to the details.", approved: true },
  { id: "j-an-4",   topic: "animals",  setup: "What do you call an owl that does magic tricks?", punchline: "Hoo-dini.", approved: true },
  { id: "j-math-4", topic: "math",     setup: "Why don't right angles ever argue?", punchline: "Because they're always right.", approved: true },
  { id: "j-sch-4",  topic: "school",   setup: "What's a computer's favorite snack?", punchline: "Microchips.", approved: true },
  { id: "j-wp-4",   topic: "wordplay", setup: "I'm reading a book about anti-gravity.", punchline: "It's impossible to put down.", approved: true },
  { id: "j-sci-5",  topic: "science",  setup: "How does the ocean say hello?", punchline: "It waves.", approved: true },
  { id: "j-an-5",   topic: "animals",  setup: "What do you call a bear with no teeth?", punchline: "A gummy bear.", approved: true },
  { id: "j-math-5", topic: "math",     setup: "What kind of tree does a math teacher plant?", punchline: "A geometree.", approved: true },
  { id: "j-sch-5",  topic: "school",   setup: "What did the glue stick say to the paper?", punchline: "\"I'm stuck on you.\"", approved: true },
  { id: "j-wp-5",   topic: "wordplay", setup: "What do you call a number that can't sit still?", punchline: "A roamin' numeral.", approved: true },
  { id: "j-sci-6",  topic: "science",  setup: "Why did the pea plant do so well on its science test?", punchline: "It showed a lot of growth.", approved: true },
  { id: "j-an-6",   topic: "animals",  setup: "Why did the spider get a job building websites?", punchline: "It already knew how to make a great web.", approved: true },
  { id: "j-math-6", topic: "math",     setup: "Why did the two 4s skip lunch?", punchline: "They already 8.", approved: true },
  { id: "j-sch-6",  topic: "school",   setup: "Why did the notebook feel so wise?", punchline: "It had a lot of pages of experience.", approved: true },
  { id: "j-wp-6",   topic: "wordplay", setup: "What did one wall say to the other wall?", punchline: "\"Meet you at the corner.\"", approved: true },
  { id: "j-sci-7",  topic: "science",  setup: "What does Saturn wear to dress up?", punchline: "Lots of rings.", approved: true },
  { id: "j-an-7",   topic: "animals",  setup: "What do you call a dinosaur that never gives up?", punchline: "A try-try-triceratops.", approved: true },
  { id: "j-math-7", topic: "math",     setup: "Why was the obtuse angle so relaxed?", punchline: "It was never acute about anything.", approved: true },
  { id: "j-wp-7",   topic: "wordplay", setup: "Why are mountains so funny?", punchline: "Because they're hill-arious.", approved: true }
];

window.JOKE_OVERRIDES = [
  // { date: "2026-12-18", joke: "j-wp-3" },
];
