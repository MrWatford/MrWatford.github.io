# Museum artwork and image credits

- `original/grand-museum.png` is the byte-for-byte supplied **Mr. Watford’s Science Museum Dig Quest.png**. The two full-composition JPEGs and the excavation and site crops derive from that master.
- The original gallery backgrounds depict illustrated museum spaces. The Animal Kingdom, Birds & Aviary, Insects & Arachnids, and Aquatic Life headers now use credited photographs.
- The files in `photos/` are resized reference media for the galleries and collection. [The exhibit media catalog](../../../js/museum/museum-photos.js) records the subject, photographer or institution, original file, and license for each image. The anglerfish lure drawing is a historical illustration. Photographs of fossil casts and reconstructed mounts are identified on their exhibit cards.
- The microscope controls use resized versions and digital crops of the images below. These are original micrographs made with different instruments. The simulation does not assign a particular optical magnification to an image.
- The expansion’s separate recorded optical views, Saturn photograph, sound recordings, and artwork have [their own credits](extension/README.md).

| File | Photographer or institution | Source and license |
| --- | --- | --- |
| slide-onion.jpg | SaraKasa | [Onion epidermis](https://commons.wikimedia.org/wiki/File:Onion_epidermis.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| slide-leaf.jpg | Juan Carlos Fonseca Mata | [Elodea chloroplasts](https://commons.wikimedia.org/wiki/File:Chloroplasts_-_Microscopic_view_of_Elodea_canadensis.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| slide-pollen.jpg | Elatadi | [Lily pollen](https://commons.wikimedia.org/wiki/File:Flower_pollen_02.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) |
| slide-hair.jpg | Чуликова | [Human hair](https://commons.wikimedia.org/wiki/File:Человеческий_волос_под_микроскопом.jpg), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| slide-fiber.jpg | CSIRO | [Cotton fibre](https://commons.wikimedia.org/wiki/File:CSIRO_ScienceImage_8114_Cotton_fibre.jpg), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| slide-wing.jpg | Josef Reischig | [Honey bee wing](https://commons.wikimedia.org/wiki/File:Insect_wing_(250_06)_Honeybee_(Apis_mellifera)_wing.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| slide-pond.jpg | Cucumberkvp | [Paramecium bursaria](https://commons.wikimedia.org/wiki/File:Paramecium_Bursaria.jpg), public domain |
| photos/blood-cells.jpg | Keith Chambers | [Normal adult blood smear](https://commons.wikimedia.org/wiki/File:Normal_Adult_Blood_Smear.JPG), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| slide-salt.jpg | Gustamons | [Table salt](https://commons.wikimedia.org/wiki/File:Table_salt_under_a_microscope.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| slide-sugar.jpg | Gustamons | [Sugar crystals](https://commons.wikimedia.org/wiki/File:Sugar_crystals_under_a_microscope_1.jpg), [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |

## ImageGen prompts

Used the built-in ImageGen tool to make three sheets. Production assets were cropped into individual JPEGs in `environments/` and `specimens/`.

**Animal Kingdom, Botanical Garden, Insects & Arachnids, Birds & Aviary**

> Create one production raster artwork used as a sheet of FOUR separate equal wide panels (strict 2-by-2 grid, no gaps, no frames, quadrants fill exactly equal halves; overall landscape aspect ratio). Use the two attached museum images solely for art direction: photorealistic cinematic architectural game-render quality, stone, brushed bronze, textured glass, rich warm amber highlights, strong realistic materials. The original artwork is already being used and will not be edited. Four entirely different interiors of the same natural-history museum, with no text, no people, no UI, no symbols. Top-left: beautiful zoology museum with lifelike natural habitat dioramas behind glass, forest lush greens, distant desert and arctic dioramas. Top-right: elegant botanical conservatory with tropical ferns, orchid flowers, young plants, glass dome and golden sunlight. Bottom-left: world-class entomology hall with striking genuine-looking preserved butterfly and beetle specimens in gently illuminated glass cases, rich dark wood and bronze. Bottom-right: bright elegant natural history aviary with indoor forest, a great pond, realistic perched birds, branches and sunlight through a glass roof. Each of the four images should have its own independent clean composition and be suitable as a wide museum wing header.

**Fossil Gallery, Geology, Microscope Lab, Physical Science Laboratory**

> Create ONE production raster artwork sheet of four equal wide panels in strict 2-by-2 exact quadrants, no gaps or borders, overall landscape. Attached museum images are purely art direction, original is already used unchanged. Photoreal cinematic museum interior architectural render, stone, bronze, real glass, tactile finishes and amber accents. Four separate interiors of the same natural-history museum, independently composed, no lettering, no people, no GUI. Top-left: elegant fossils gallery, softly lit ammonite, trilobite and trace fossil display cases, amber stone and glass. Top-right: geology hall, large amethyst geode and dark volcanic rock, mineral drawers, subtle warm spotlights. Bottom-left: credible beautiful science laboratory workbench, substantive optical compound microscope, clean glass slide cases, warm sidelighting and dark organic finishes. Bottom-right: a bright upscale physics experiment gallery, beautiful giant pendulum, a glass prism and an optical bench as furnishings, mixed celestial indigo and bronze light. No descriptions or decorative plaque lettering. Architectural interiors for gallery header backgrounds, realistic visual quality; each quadrant is one coherent complete frame.

**Dinosaur Hall, Aquatic Life, Planetarium, Cheeto’s Reptile Habitat**

> Create one wide production artwork sheet with four independent equal cells in an exact 2-by-2 grid and no borders. For an immersive science museum website. Photorealistic cinematic rendering. Top-left: amber-lit expansive stone dinosaur hall with mounted anatomically plausible Tyrannosaurus rex skeleton in profile and warm vitrines, skeleton centered-right. Top-right: viewing interior of a panoramic blue-lit natural history aquarium with whale, schools of fish, natural underwater light, dark bronze observation area. Bottom-left: dark museum planetarium with an enormous projected deep-blue star field and carefully rendered Saturn and a spiral galaxy across the curved projection ceiling, deep wood and brass rails. Bottom-right: close-up of a biologically plausible naturalistic leopard gecko habitat with rock substrate, dry and shaded hides, a small water dish, and no animal. Warm amber museum lighting and neutral background. These are closed separate compositions, with each cell a complete landscape image that can be cut from the sheet. No visitors, lettering, UI, or logos.
