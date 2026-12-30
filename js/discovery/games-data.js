/* =========================================================
   GAME OF THE WEEK (home page)
   ---------------------------------------------------------
   HOW IT WORKS
   • A new game is featured every Monday (classroom time, Chicago).
   • Games take turns in the order of the GAMES list below.
     Week 1 (the week of Monday, November 30, 2026) is the first game,
     the next week is the second game, and so on, then it starts over.
   • To skip a game, change  enabled: true  to  enabled: false .
   • Adding a game to the END of the list is safest. Adding one in the
     middle (or removing one) shifts which game shows on later weeks.

   PICK A GAME FOR A CERTAIN WEEK (optional)
   Add a line to GAME_OVERRIDES like this:
     { start: "2026-12-14", game: "blockhaven", enabled: true },
   "start" must be a Monday, and that game shows Monday through Sunday.
   For a different length, add an end date:
     { start: "2026-12-14", end: "2026-12-23", game: "turbo-league", enabled: true },
   If two overrides cover the same day, the one higher in the list wins.
   A misspelled game id or a bad date is ignored (the normal rotation shows).

   Each game:
     id      – short name, letters/numbers/dashes only (never change it)
     title   – the game's name exactly as it appears in the game
     path    – the game's page, starting from the website's main folder
     teaser  – one or two sentences about the game
     category– kind of game
     thumb   – small picture, starting from the main folder ("" for none)
     alt     – what the picture shows
     input   – what you need to play (keyboard, touch…)
     enabled – true = in the rotation, false = skipped
   ========================================================= */

window.GAMES = [
  {
    id: "apex-kart",
    title: "Apex Kart Racing",
    path: "typing/games/apex-kart/index.html",
    teaser: "Drift through 7 tracks, from a packed stadium to a volcano, with power-ups, weather, and 12 drivers. Beginner mode drives forward for you so you only steer.",
    category: "Racing",
    thumb: "images/games/thumbs/apex-kart.jpg",
    alt: "Cartoon racers in colorful karts speeding past a grandstand.",
    input: "Keyboard, gamepad, or touch. Chromebooks: pick Low graphics if it runs slowly.",
    enabled: true
  },
  {
    id: "blockhaven",
    title: "Blockhaven",
    path: "typing/games/blockhaven/index.html",
    teaser: "Build, explore, and survive in a blocky world of caves, villages, temples, and bosses. Play alone or together with classmates.",
    category: "Building & adventure",
    thumb: "images/games/thumbs/blockhaven.jpg",
    alt: "Blockhaven cover art with blocky adventurers in front of temples and monsters.",
    input: "Keyboard and mouse. Worlds save on your device.",
    enabled: true
  },
  {
    id: "geometry-race",
    title: "Geometry Race",
    path: "typing/games/geometry-race/index.html",
    teaser: "Jump, fly, and flip to the beat with one button. Twelve levels go from Beginner to Expert, with practice checkpoints along the way.",
    category: "Rhythm runner",
    thumb: "images/games/thumbs/geometry-race.jpg",
    alt: "A neon cube jumping over spikes.",
    input: "One button: works on any device.",
    enabled: true
  },
  {
    id: "turbo-league",
    title: "Turbo League",
    path: "typing/games/turbo-league/index.html",
    teaser: "Drive a rocket-powered car and knock a giant ball into the goal. Train in Coach Watford's Academy, then play the computer or a friend.",
    category: "Sports",
    thumb: "images/games/thumbs/turbo-league.jpg",
    alt: "A blue rocket car leaping toward a giant soccer ball in a stadium.",
    input: "Keyboard, gamepad, or touch. Chromebooks: pick Low graphics if it runs slowly.",
    enabled: true
  },
  {
    id: "hero-clash",
    title: "Hero Clash",
    path: "typing/games/hero-clash/index.html",
    teaser: "Pick from 16 original heroes and villains and battle with combos, special powers, and Ultimate Moves. No blood or graphic content.",
    category: "Fighting",
    thumb: "images/games/thumbs/hero-clash.jpg",
    alt: "Two original superheroes trading punches on a city rooftop at night.",
    input: "Best with a keyboard or gamepad. Touch buttons on tablets.",
    enabled: true
  },
  {
    id: "ringfall",
    title: "Ringfall: Infinite Frontier",
    path: "typing/games/aegis-frontier/index.html",
    teaser: "Explore a ring-shaped science frontier in first person. Grapple up cliffs, drive rovers, and rescue research teams across twelve story missions.",
    category: "Sci-fi adventure",
    thumb: "images/games/thumbs/ringfall.jpg",
    alt: "A grassy valley seen through a broken stone arch with a glowing teal seam.",
    input: "Needs a keyboard and mouse. Not for phones or tablets.",
    enabled: true
  },
  {
    id: "hoop-havoc",
    title: "Hoop Havoc",
    path: "typing/games/hoop-havoc/index.html",
    teaser: "Dunk, block, and unleash wild powers in fast 1v1 and 2v2 basketball. Pick from 24 athletes or create your own.",
    category: "Sports",
    thumb: "images/games/thumbs/hoop-havoc.jpg",
    alt: "A player in green leaps over a defender to dunk in a packed arena.",
    input: "Keyboard, touch, or a game controller.",
    enabled: true
  },
  {
    id: "soccer-showdown",
    title: "Soccer Showdown",
    path: "typing/games/soccer-showdown/index.html",
    teaser: "Big heads, wild powers, and flaming bicycle kicks. Pick from 64 players or create your own, then play for the cup.",
    category: "Sports",
    thumb: "images/games/thumbs/soccer-showdown.jpg",
    alt: "A big-headed player in blue fires a flaming bicycle kick at a surprised player near the goal.",
    input: "Keyboard, touch, or a game controller.",
    enabled: true
  },
  {
    id: "mach-velocity",
    title: "Mach Velocity",
    path: "typing/games/mach-velocity/index.html",
    teaser: "Fly ten famous jets faster than sound in races, drone dogfights, stunts, and endless flights across six worlds.",
    category: "Action",
    thumb: "images/games/thumbs/mach-velocity.jpg",
    alt: "A fighter jet with both engines blazing races low over a river between tall cliffs.",
    input: "Mouse, keyboard, or touch.",
    enabled: true
  },
  {
    id: "army-overload",
    title: "Army Overload",
    path: "typing/games/army-overload/index.html",
    teaser: "Steer squads through number gates, turn a few soldiers into thousands, and beat the bigger army in 100 levels.",
    category: "Strategy",
    thumb: "images/games/thumbs/army-overload.jpg",
    alt: "Thousands of small blue soldiers pour through glowing number gates toward a red army.",
    input: "Mouse, touch, or keyboard.",
    enabled: true
  }
];

window.GAME_OVERRIDES = [
  // { start: "2026-12-14", game: "blockhaven", enabled: true },
];
