# Discovery & Exploration: daily cards

Phase 1 of the Discovery & Exploration expansion (built December 1, 2026).

| Card | Where it shows | Words live in |
| --- | --- | --- |
| Game of the Week | Home page, under "Pick a subject" | `games-data.js` |
| Joke of the Day | Home page, next to the game | `jokes-data.js` |
| Science Fact of the Day | Science page, under the grade buttons | `science-facts-data.js` |

`calendar.js` works out the classroom date (Chicago time). `daily-cards.js` builds the cards.
Their styles are the `df-` rules at the end of `css/style.css`.

## How the rotation works

- Everything counts from **Monday, November 30, 2026** (`ANCHOR` in `calendar.js`).
- **Game:** changes every Monday at midnight Chicago time, in list order.
- **Joke and fact:** change every day at midnight Chicago time, in list order.
- Everyone sees the same thing on the same day, on any device, in any time zone.
- If a page stays open past midnight (or a Chromebook wakes up), the cards update by themselves.

## Editing

- **Add** a game, joke, or fact at the **end** of its list. Adding or removing items in the middle
  shifts what shows on later days. That's harmless, but the schedule moves.
- **Hide** something: games use `enabled: false`, jokes use `approved: false`, facts use `enabled: false`.
- **Pick a game for a certain week:** add `{ start: "2026-12-14", game: "blockhaven" }` to
  `GAME_OVERRIDES` (`start` must be a Monday). For other lengths, add `end: "2026-12-23"`.
- **Pick a joke or fact for a certain day:** `JOKE_OVERRIDES` / `FACT_OVERRIDES`, for example
  `{ date: "2026-12-18", fact: "space-moonlight" }`.
- Every fact needs at least one source in `FACT_SOURCES`. A fact whose source is missing is skipped.
  Re-check sources each school year and update `reviewed`.
- School rule for facts: no "evolution," "millions/billions of years," big bang, or asteroid-extinction ideas.
  Fossil facts use Answers in Genesis or plain descriptions with no ages.
- After changing a data file, bump its `?v=` number in `index.html` or `science/index.html`
  so browsers load the new copy.

## Previewing another date

Add `?date=YYYY-MM-DD` to the address, for example `index.html?date=2026-12-07`,
to see what shows on that day. This only changes your own screen.

## Checking it works

1. In Terminal, from the website folder: `ruby -run -e httpd . -p 8000`
2. Open `http://localhost:8000/index.html` and `http://localhost:8000/science/index.html`.
3. In the browser console, `__daily.gameFor("2026-12-07")`, `__daily.jokeFor(...)`, and
   `__daily.factFor(...)` show what any date would pick.

If a data file is missing or broken, the game card shows a plain "Browse the Arcade" link,
the joke card keeps its built-in backup joke, and the fact card hides. Nothing breaks.

## Publishing

Upload these to GitHub (MrWatford/MrWatford.github.io, branch `main`):
`index.html`, `science/index.html`, `css/style.css`, all of `js/discovery/`, and `images/games/thumbs/`.
