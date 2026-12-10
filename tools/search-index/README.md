# Website search: how it works and how to add things

The search bar in the header (and the full page `search.html`) reads ONE file:
`search-index.json` in the site's main folder. That file is a list of every
public page, chapter, lab, study guide, video, museum specimen, Technology
Academy lesson, project, film and game, with the words people might type.

The search runs entirely in the student's browser. Nothing is sent anywhere,
there is no AI, and there are no accounts or paid services. Recent searches
are kept only on that computer (`mrw-search-recent` in browser storage) and
can be cleared from the search box.

## Files

| File | What it does |
|---|---|
| `search-index.json` | The list of searchable things (made by the builder, never edited by hand) |
| `js/search/search-engine.js` | Scores and ranks results, typo fixes, synonyms |
| `js/search/search-ui.js` | The header search bar and its dropdown |
| `js/search/search-page.js` | The full results page (`search.html`) |
| `css/search.css` | How search looks |
| `js/site.js` | Adds the search bar to every page that has the normal site header |
| `tools/search-index/build.js` | The builder that makes `search-index.json` |
| `tools/search-index/config.js` | Settings: synonyms, hidden pages, extra words, nicknames |
| `.github/workflows/build-search-index.yml` | Rebuilds the list on GitHub after every upload |

## Adding new things: usually nothing to do

After you upload changes to GitHub, the **Build search index** action runs by
itself (Actions tab). If the list changed, it saves a new `search-index.json`
("Update search index" commit). Within a minute or two the search knows about
the new things.

These are picked up automatically:

1. **New pages.** Any new `.html` page: its title (the `<h1>`), its
   description (`<meta name="description">` or first paragraph), headings and text.
2. **New sections.** Any part of a page with an `id` and an `<h2>`/`<h3>`
   heading becomes its own result that jumps right to it (`page.html#that-id`).
3. **Chapter links.** Labs, Quizlet study guides and lesson videos linked
   inside a grade page's `section id="chapter-N"` get that grade and chapter.
   The "current chapter" is the highest chapter button that is not marked
   `upcoming`.
4. **Cards** on the Arcade, Typing games and hub pages.
5. **Catalog lists**: Technology Academy lessons, typing assignments, science
   and STEM projects, kit guide, movie theater films, Solar System bodies and
   missions, museum wings and specimens, review-guide vocabulary.

## When you DO need to change `config.js`

- **Hide a page from search** (teacher tools, tests, unfinished work): add it
  to `exclude`. Folders like `tests/`, `tools/`, `_backups/`, `output/`,
  `templates/` and any `test.html` are already hidden.
- **A word should find something it doesn't mention** (for example
  "fractions" should find "rational numbers"): add a group to `synonyms`.
- **A nickname should go straight to one page** ("planets" → Solar System):
  add it to that page's `aliases` under `pages`.
- **A new game**: add a short note and keywords under `games` (for example
  "inspired by Minecraft"). Game files are never read, so secrets and cheat
  codes inside games stay out of search.
- **A brand-new kind of data list** (a new `js/...-data.js` catalog): it needs
  a small reader in `build.js`, section 7 "Catalogs". Copy one of the existing
  readers.

## Checking it on the Mac (no installs needed)

These use Apple's built-in JavaScript engine:

```bash
sh tools/search-index/build-local.sh
```

```bash
sh tools/search-index/test.sh
```

The first rebuilds `search-index.json`. The second runs 30 example searches
(ocean, shark, Cheeto, Minecraft, Roblox, fractions, coding,
"8th grade chapter 6", space, "computer won't turn on", dinosaurr, …) and
prints PASS or FAIL for each.

## When you change the search code itself

`js/site.js` loads the search files with `?v=1` at the end. After changing
`search-engine.js`, `search-ui.js` or `search.css`, raise that number (and
the ones in `search.html`) so Chromebooks don't keep an old copy.
`search-index.json` doesn't need this, because the browser always checks it
for a newer copy.
