# Virtual Science Museum

The museum lobby at `science/museum/index.html` uses the supplied 1672 × 941 image. Its HTML contains the percentage positions and optional polygon shapes for each link. Keep the original scene and its aspect ratio when adding or editing links. The directory provides equivalent text navigation.

| Piece | Location |
| --- | --- |
| Lobby preferences, exhibit visits and transitions | `js/museum/grand-museum.js` |
| Existing and added exhibit records | `js/museum/museum-data.js` and `expansion-data.js` |
| Search, cards, check questions and deep links | `js/museum/museum.js` |
| Existing and added museum activities | `js/museum/activities.js` and `expansion-activities.js` |
| Site briefings, field notes and practice discoveries | `science/museum/dig.html` and `js/museum/field-station.js` |
| Museum themes | `css/museum.css` and `css/grand-museum.css` |
| Master artwork, production images and credits | `images/science/museum/` |

To regenerate the twelve wing shells, run `ruby -Ku templates/make-museum-pages.rb` from the site root. The lobby and Dig Kit are maintained directly. To preview the site, serve the repository root using a static HTTP server and visit `/science/museum/index.html`.

Preserve published paths and IDs such as `dinosaurs.html#triceratops`, `animals.html#animal-garden-spider`, and `index.html?q=spider&wing=animals`. Add exhibit facts with a source listed in the museum data. Existing classroom content uses Answers in Genesis for its biblical perspective in the dinosaur and fossil exhibits. Label artistic extinct-animal reconstructions and keep instructional diagrams distinguishable from photographs.

Museum progress and observations use the local browser key `watford-grand-museum-v1`. The existing directory retains its tab-scoped `museum-lobby` key. The field station reuses the original three training grids.

## Dig Quest

`science/museum/dig.html` now opens the interactive excavation while retaining the original identification exercise under its practice disclosure. The directory and the original image hotspots keep their existing field-site URLs and anchors.

- `dig-catalog.js` defines the sites, placements, sediment difficulty, eight tools, clues, and sources.
- `dig-tray.js` composites the canvas and handles pointer and survey controls.
- `dig-state.js` saves the active survey per site, specimen records, and assembly state under `watford-dig-quest-v1`.
- `dig-workshop.js` renders the field log, preparation lab, reconstruction, and collection. Wing checks and microscope notes are read from the existing `watford-grand-museum-v1` record.
- Raster assets are in `images/science/museum/excavation/`. The supplied atrium artwork remains byte-identical.

## Revamped wings (December 2026)

Wings are being rebuilt one at a time as a big hands-on activity plus a real-photo gallery, with no quiz questions. Revamped wings are hand-built pages listed in `REVAMPED` in `templates/make-museum-pages.rb`, so the generator skips them.

- Shared: `css/museum-revamp.css`, `js/museum/revamp/wing-gallery.js` (photo cards, zoom view, credits).
- Aquatic Life (`oceans.html`): `js/museum/revamp/oceans-data.js` (zones, 21 dive creatures with facts/sources/photo credits, gallery list) and `js/museum/revamp/ocean-dive.js` (Deep Dive Expedition canvas game; test hook `window.__dive`). Dive progress is saved as `oceanDive` in `watford-grand-museum-v1`; finishing the dive log sets `wingChecks.oceans` for the Ocean Explorer award.
- Every other wing follows the same pattern: `science/museum/<wing>.html`, `js/museum/revamp/<wing>-data.js` (photos, sources, gallery), one activity file, and `css/revamp-<wing>.css`. Activities and test hooks:
  - Space: `space-lander.js` (`__space`)
  - Geology: `geology-rock-lab.js` (`__geology`)
  - Insects: `insects-bug-hunt.js` (`__bugs`)
  - Animals: `animals-trail-cam.js`; keeps `#gallery-discoveries`, `#group-*`, and `#animal-*` ids
  - Birds: `birds-beaks-wings.js` (`__birds`)
  - Plants: `plants-grow-lab.js` (`__plants`)
  - Microscope: `microscope-workbench.js` (`__microscope`); still writes `slideNotes` ids for the Microscope Master award
  - Dinosaurs: `dinosaurs-flashlight.js` (`__dinos`)
  - Fossils: `fossils-*.js` (`__fossils`)
  - Physical Science: `physical-science-*.js` (`__physics`)
- Each finished activity sets `wingChecks.<wing>`, and dig-workshop.js turns these into wing awards.
- Dig Kit: polished, not rebuilt. The quiz identification became a bench checklist (brush, ruler, field-guide card). The "From Real Digs" gallery is in `js/museum/revamp/dig-data.js`. `dig-ambience.js` also holds `window.DigFX` (co-pilot, toast, sound).
- Testing tip: the preview tab throttles `requestAnimationFrame`, so stub it and drive each activity through its test hook.
