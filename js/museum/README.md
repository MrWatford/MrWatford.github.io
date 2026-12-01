# Virtual Science Museum

Phase 3 of the Discovery & Exploration expansion (built December 1, 2026).

| Piece | File |
| --- | --- |
| Lobby (wing list + searchable directory) | `science/museum/index.html` |
| Wing pages | `science/museum/dinosaurs.html`, `space.html`, `animals.html`, `geology.html`, `oceans.html`, `plants.html` |
| All words, facts, and sources | `js/museum/museum-data.js` |
| Drawings (SVG, made for this site) | `js/museum/museum-art.js` |
| Hands-on activities + quick checks | `js/museum/activities.js` |
| Page logic (cards, search, links) | `js/museum/museum.js` |
| Styles (museum pages only) | `css/museum.css` |

## Links that stay the same
- A wing: `science/museum/geology.html`
- An exhibit: `science/museum/dinosaurs.html#triceratops` (the exhibit's `id`)
- An animal: `science/museum/animals.html#animal-garden-spider`
- A lobby search: `science/museum/index.html?q=spider&wing=animals`
Never change an `id` after it's published, or old links will stop pointing at it.

## Adding an exhibit
Copy an exhibit in `MUSEUM_EXHIBITS`, give it a new `id`, set its `wing`, and list at
least one source id from `MUSEUM_SOURCES`. If you need a new picture, add a drawing to
`museum-art.js` (or reuse an existing `art` name). Then bump `?v=` on the museum pages.

## Adding a wing
Add it to `MUSEUM_WINGS`, add its activity and three check questions to `activities.js`,
then rebuild the wing pages with the page maker (it writes the HTML files):

    ruby -Ku templates/make-museum-pages.rb

(Add the new wing's title, question, and glossary to the list at the top of that file first.)

## School rules
No "evolution," "millions/billions of years," big bang, or asteroid-extinction ideas.
Dinosaurs and fossils use a biblical view with Answers in Genesis as a source. Pictures that
show a guess about how an extinct animal looked are labeled "Reconstruction."

## Testing
Run `ruby -run -e httpd . -p 8000` in the website folder, then open
`http://localhost:8000/science/museum/index.html`. In the browser console,
`__museum.searchItems()` lists everything the search can find.
