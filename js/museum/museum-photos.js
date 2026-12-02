/* Reference media for exhibits, the animal collection, and discovery stations. */
(function () {
  "use strict";
  const photos = {
    "ammonite": {
      "file": "ammonite.jpg",
      "name": "Ammonite fossil cross-section",
      "alt": "A cut and polished ammonite showing its spiral chambers beside a ruler",
      "author": "Tomomarusan",
      "source": "https://commons.wikimedia.org/wiki/File:Ammonite_section.JPG",
      "license": "CC BY 2.5",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
      "changes": "resized"
    },
    "anglerfish": {
      "file": "anglerfish.jpg",
      "name": "Humpback anglerfish specimen",
      "alt": "A dark female humpback anglerfish among specimens collected by a NOAA research ship",
      "author": "Personnel of NOAA Ship DELAWARE II",
      "source": "https://commons.wikimedia.org/wiki/File:Melanocetus_johnsonii_by_NOAA.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "anglerfish-lure": {
      "file": "anglerfish-lure.jpg",
      "name": "Historical illustration of the lure",
      "alt": "Historical profile drawing of an anglerfish with its lure projecting above its mouth",
      "author": "Carl Chun",
      "source": "https://commons.wikimedia.org/wiki/File:Melanocetus_johnsonii2.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "ankylosaurus": {
      "file": "ankylosaurus.jpg",
      "name": "Ankylosaurus skull cast",
      "alt": "A wide, low Ankylosaurus skull cast displayed at the Museum of the Rockies",
      "author": "Tim Evanson",
      "source": "https://commons.wikimedia.org/wiki/File:Ankylosaur_head_-_cast_-_Custer_County_Montana_-_Museum_of_the_Rockies_-_2013-07-08.jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
      "changes": "resized"
    },
    "bald-eagle": {
      "file": "bald-eagle.jpg",
      "name": "Bald eagle",
      "alt": "A bald eagle spreading its wings on a branch in Alaska",
      "author": "Andy Morffew",
      "source": "https://commons.wikimedia.org/wiki/File:Bald_eagle_about_to_fly_in_Alaska_(2016).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "basalt": {
      "file": "basalt.jpg",
      "name": "Basalt",
      "alt": "A specimen of dark basalt",
      "author": "James St. John",
      "source": "https://commons.wikimedia.org/wiki/File:Basalt_12_(48674276333).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "bat": {
      "file": "bat.jpg",
      "name": "Big brown bat",
      "alt": "A brown bat on a rough rock with its folded wings and pointed ears visible",
      "author": "John MacGregor (Land Between the Lakes KY/TN)",
      "source": "https://commons.wikimedia.org/wiki/File:Big_brown_bat_crawl.png",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "blood-cells": {
      "file": "blood-cells.jpg",
      "name": "Normal adult blood smear",
      "alt": "Pink red blood cells around a few larger purple-stained white blood cells",
      "author": "Keith Chambers",
      "source": "https://commons.wikimedia.org/wiki/File:Normal_Adult_Blood_Smear.JPG",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "blue-whale": {
      "file": "blue-whale.jpg",
      "name": "Blue whale",
      "alt": "An aerial view of a blue whale exhaling as it surfaces",
      "author": "NOAA Photo Library",
      "source": "https://commons.wikimedia.org/wiki/File:Anim1754_-_Flickr_-_NOAA_Photo_Library.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "brachiosaurus": {
      "file": "brachiosaurus.jpg",
      "name": "Brachiosaurus reconstructed mount",
      "alt": "A mounted Brachiosaurus reconstruction with long forelimbs and a high neck outside the Field Museum",
      "author": "Matt Wedel",
      "source": "https://commons.wikimedia.org/wiki/File:Brachiosaurus_mount.jpg",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "changes": "resized"
    },
    "conifer": {
      "file": "conifer.jpg",
      "name": "Scots pine",
      "alt": "Pine needles and cones on a Scots pine branch",
      "author": "USDA-NRCS PLANTS Database / North Dakota Tree Handbook",
      "source": "https://commons.wikimedia.org/wiki/File:Pinus_sylvestris_branch.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "coral-reef": {
      "file": "coral-reef.jpg",
      "name": "Ribbon Reefs, Great Barrier Reef",
      "alt": "Small fish and a bright blue sea star among several kinds of hard coral",
      "author": "Richard Ling",
      "source": "https://commons.wikimedia.org/wiki/File:Blue_Linckia_Starfish.JPG",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
      "changes": "resized"
    },
    "dinosaur-tracks": {
      "file": "dinosaur-tracks.jpg",
      "name": "Dinosaur track in Texas",
      "alt": "A three-toed dinosaur footprint just below the water at Dinosaur Valley State Park",
      "author": "Clinton and Charles Robertson",
      "source": "https://commons.wikimedia.org/wiki/File:Dinosaur_Valley_State_Park_-_Track.jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
      "changes": "resized"
    },
    "earth": {
      "file": "earth.jpg",
      "name": "Earth",
      "alt": "Earth photographed from Apollo 17 with Africa, Antarctica, and cloud bands visible",
      "author": "NASA / Apollo 17 crew",
      "source": "https://commons.wikimedia.org/wiki/File:The_Blue_Marble_(remastered).jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "europa": {
      "file": "europa.jpg",
      "name": "Europa",
      "alt": "Bright Europa with dark intersecting surface lines photographed by Juno",
      "author": "NASA / JPL-Caltech / SwRI / MSSS / Kevin M. Gill",
      "source": "https://commons.wikimedia.org/wiki/File:Europa_-_Perijove_45_(cropped).png",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "fern-sori": {
      "file": "fern-sori.jpg",
      "name": "Common polypody",
      "alt": "Brown spore clusters arranged in rows on the underside of a fern frond",
      "author": "Dietzel",
      "source": "https://commons.wikimedia.org/wiki/File:Polypodium_vulgare_sori.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "flower": {
      "file": "flower.jpg",
      "name": "Sunflower",
      "alt": "A sunflower head with yellow ray florets around a dark central disk",
      "author": "Pudelek (Edit by Yzmo )",
      "source": "https://commons.wikimedia.org/wiki/File:Sunflower_from_Silesia2.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "frog": {
      "file": "frog.jpg",
      "name": "American bullfrog",
      "alt": "A bullfrog sitting in grass with its large eardrum visible behind the eye",
      "author": "Carl D. Howe",
      "source": "https://commons.wikimedia.org/wiki/File:North-American-bullfrog1.jpg",
      "license": "CC BY-SA 2.5",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
      "changes": "resized"
    },
    "frog-webbing": {
      "file": "frog-webbing.jpg",
      "name": "American bullfrog",
      "alt": "Side view of a bullfrog with its front and long hind toes visible",
      "author": "Sam Stukel / U.S. Fish and Wildlife Service",
      "source": "https://commons.wikimedia.org/wiki/File:American_bullfrog_(51239614029).jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "ganymede": {
      "file": "ganymede.jpg",
      "name": "Ganymede",
      "alt": "A cratered and grooved Ganymede in a Juno image",
      "author": "NASA / JPL-Caltech / SwRI / MSSS / Kevin M. Gill",
      "source": "https://commons.wikimedia.org/wiki/File:Ganymede_-_Perijove_34_Composite.png",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "garden-spider": {
      "file": "garden-spider.jpg",
      "name": "Black-and-yellow garden spider",
      "alt": "A garden spider with eight long legs spread across its web",
      "author": "Judy Gallagher",
      "source": "https://commons.wikimedia.org/wiki/File:Black_and_Yellow_Argiope_-_Argiope_aurantia_-_Merritt_Island_National_Wildlife_Refuge,_Florida.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "gecko-eye": {
      "file": "gecko-eye.jpg",
      "name": "Leopard gecko at the Pacific Science Center",
      "alt": "A leopard gecko in profile with the edges of its eyelids visible",
      "author": "Ryan Somma",
      "source": "https://commons.wikimedia.org/wiki/File:Leopard_Gecko,_Eublepharis_macularius.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "granite": {
      "file": "granite.jpg",
      "name": "Polished granite",
      "alt": "Pale, gray, and black mineral grains fitted together in a polished granite surface",
      "author": "The stone gate",
      "source": "https://commons.wikimedia.org/wiki/File:Bianco_Sardo_Granit_mit_polierter_Oberfl%C3%A4che.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "changes": "resized"
    },
    "honey-bee": {
      "file": "honey-bee.jpg",
      "name": "Western honey bee",
      "alt": "A western honey bee with antennae, thin wings, and a striped abdomen",
      "author": "Andreas Trepte",
      "source": "https://commons.wikimedia.org/wiki/File:Apis_mellifera_Western_honey_bee.jpg",
      "license": "CC BY-SA 2.5",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
      "changes": "resized"
    },
    "hubble": {
      "file": "hubble.jpg",
      "name": "Hubble in orbit",
      "alt": "The Hubble Space Telescope in orbit with both solar panels deployed",
      "author": "NASA",
      "source": "https://commons.wikimedia.org/wiki/File:Hubble_2009_close-up_2.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "hummingbird": {
      "file": "hummingbird.jpg",
      "name": "Ruby-throated hummingbird",
      "alt": "A male ruby-throated hummingbird in flight with its long bill visible",
      "author": "jeffreyw",
      "source": "https://commons.wikimedia.org/wiki/File:Archilochus_colubris_-flying_-male-8.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "hydrothermal-vent": {
      "file": "hydrothermal-vent.jpg",
      "name": "Atlantic Ocean black smoker",
      "alt": "Dark mineral-rich fluid rising from a hydrothermal chimney",
      "author": "P. Rona / OAR / NURP / NOAA",
      "source": "https://commons.wikimedia.org/wiki/File:Blacksmoker_in_Atlantic_Ocean.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "jupiter": {
      "file": "jupiter.jpg",
      "name": "Jupiter",
      "alt": "Jupiter with alternating cloud bands in a Hubble image",
      "author": "NASA / STScI",
      "source": "https://commons.wikimedia.org/wiki/File:Jupiter_OPAL_2024.png",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "kelp-forest": {
      "file": "kelp-forest.jpg",
      "name": "Monterey Bay kelp forest",
      "alt": "Underwater view of giant kelp blades with slender fish swimming nearby",
      "author": "Kip Evans / NOAA",
      "source": "https://commons.wikimedia.org/wiki/File:Kelp_forest.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "leopard-gecko": {
      "file": "leopard-gecko.jpg",
      "name": "Leopard gecko",
      "alt": "A spotted leopard gecko with a thick tail and four clawed feet",
      "author": "George Chernilevsky",
      "source": "https://commons.wikimedia.org/wiki/File:Eublepharis_macularius_2009_G6.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "limestone": {
      "file": "limestone.jpg",
      "name": "Fossil-bearing limestone",
      "alt": "A limestone sample and an etched section showing shell fragments",
      "author": "Jim Stuby",
      "source": "https://commons.wikimedia.org/wiki/File:Limestone_etched_section_KopeFm_new.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "marble": {
      "file": "marble.jpg",
      "name": "Marble",
      "alt": "A close view of the patterns and veins in marble",
      "author": "Zyance",
      "source": "https://commons.wikimedia.org/wiki/File:Marmo_z17.JPG",
      "license": "CC BY-SA 2.5",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5",
      "changes": "resized"
    },
    "mars": {
      "file": "mars.jpg",
      "name": "Mars",
      "alt": "Rust-colored Mars photographed by the Rosetta spacecraft",
      "author": "ESA & MPS for the OSIRIS Team MPS/UPD/LAM/IAA/RSSD/INTA/UPM/DASP/IDA",
      "source": "https://commons.wikimedia.org/wiki/File:OSIRIS_Mars_true_color.jpg",
      "license": "CC BY-SA 3.0 igo",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/igo/deed.en",
      "changes": "resized"
    },
    "mercury": {
      "file": "mercury.jpg",
      "name": "Mercury",
      "alt": "A cratered gray Mercury imaged by MESSENGER",
      "author": "NASA / JHU APL / ASU / Carnegie Institution",
      "source": "https://commons.wikimedia.org/wiki/File:Mercury_in_true_color.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "mineral-set": {
      "file": "mineral-set.jpg",
      "name": "Mohs hardness set",
      "alt": "A tray of mineral specimens arranged by hardness",
      "author": "Hannes Grobe",
      "source": "https://commons.wikimedia.org/wiki/File:Mohssche-haerteskala_hg.jpg",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "changes": "resized"
    },
    "neptune": {
      "file": "neptune.jpg",
      "name": "Neptune",
      "alt": "Neptune with visible clouds in a color-calibrated Voyager 2 image",
      "author": "NASA / Voyager 2 / PDS / OPUS / Ardenau4",
      "source": "https://commons.wikimedia.org/wiki/File:Neptune_Voyager2_color_calibrated.png",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "changes": "resized"
    },
    "ocean-header": {
      "file": "ocean-header.jpg",
      "name": "Osprey Reef, Coral Sea",
      "alt": "Branching corals and a giant clam at Osprey Reef",
      "author": "Richard Ling",
      "source": "https://commons.wikimedia.org/wiki/File:Coral_Garden.jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
      "changes": "resized"
    },
    "octopus": {
      "file": "octopus.jpg",
      "name": "Common octopus",
      "alt": "A common octopus spreading its arms among rocks under water",
      "author": "Albert Kok",
      "source": "https://commons.wikimedia.org/wiki/File:Octopus2.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "octopus-arms": {
      "file": "octopus-arms.jpg",
      "name": "Octopus suckers",
      "alt": "Rows of round suckers on the underside of an octopus arm in an aquarium",
      "author": "Betty Wills (Atsme)",
      "source": "https://commons.wikimedia.org/wiki/File:Octopus_arm_showing_suckers_0451.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "changes": "resized"
    },
    "pea-dispersal": {
      "file": "pea-dispersal.jpg",
      "name": "Pea seeds inside a pod",
      "alt": "An open pea pod with round green seeds inside",
      "author": "Isabel Eyre",
      "source": "https://commons.wikimedia.org/wiki/File:Pea_seeds_in_pod_(5087112309).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "pea-flower": {
      "file": "pea-flower.jpg",
      "name": "Pea flower and tendrils",
      "alt": "White pea flowers and several curling tendrils on a green stem",
      "author": "Evelyn Simak",
      "source": "https://commons.wikimedia.org/wiki/File:Field_peas_(Pisum_sativum)_-_flower_-_geograph.org.uk_-_5438545.jpg",
      "license": "CC BY-SA 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0",
      "changes": "resized"
    },
    "pea-plant": {
      "file": "pea-plant.jpg",
      "name": "Pea pod on the vine",
      "alt": "A green pod hanging from a pea vine beside its leaves",
      "author": "USDA NRCS",
      "source": "https://commons.wikimedia.org/wiki/File:Crops01.tif_(24967121408).jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "penguin": {
      "file": "penguin.jpg",
      "name": "Emperor penguins",
      "alt": "Two adult emperor penguins standing beside a downy chick in Antarctica",
      "author": "Ian Duffy",
      "source": "https://commons.wikimedia.org/wiki/File:Aptenodytes_forsteri_-Snow_Hill_Island,_Antarctica_-adults_and_juvenile-8.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "petrified-wood": {
      "file": "petrified-wood.jpg",
      "name": "Polished Arizona petrified wood",
      "alt": "Growth rings and wood texture preserved in a polished slice of petrified wood",
      "author": "Michael Gäbler",
      "source": "https://commons.wikimedia.org/wiki/File:Polished_slice_of_petrified_wood.jpg",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "changes": "resized"
    },
    "plesiosaur": {
      "file": "plesiosaur.jpg",
      "name": "Mary Anning’s plesiosaur fossil",
      "alt": "A plesiosaur fossil with a long neck and four flippers set into a slab",
      "author": "the paleobear",
      "source": "https://commons.wikimedia.org/wiki/File:Plesiosaurus_dolichodeirus_NHM.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "pteranodon": {
      "file": "pteranodon.jpg",
      "name": "Pteranodon mounted cast",
      "alt": "A Pteranodon cast suspended with its wings spread and its long, crested skull visible",
      "author": "Matt Martyniuk",
      "source": "https://commons.wikimedia.org/wiki/File:Pteranodon_amnh_martyniuk.jpg",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "changes": "resized"
    },
    "pumice": {
      "file": "pumice.jpg",
      "name": "Pumice from Teide",
      "alt": "Light volcanic pumice with many holes, beside a centimeter scale",
      "author": "MPF",
      "source": "https://commons.wikimedia.org/wiki/File:Teidepumice.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "http://creativecommons.org/licenses/by-sa/3.0/",
      "changes": "resized"
    },
    "sandstone": {
      "file": "sandstone.jpg",
      "name": "Sandstone",
      "alt": "A sandstone sample with a visible grainy texture",
      "author": "USDA",
      "source": "https://commons.wikimedia.org/wiki/File:USDA_Mineral_Sandstone_93c3955.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "saturn": {
      "file": "saturn.jpg",
      "name": "Saturn",
      "alt": "Saturn and its broad ring system in a Cassini image",
      "author": "NASA / JPL-Caltech / SSI / Gordan Ugarkovic",
      "source": "https://commons.wikimedia.org/wiki/File:Saturn_global_view_from_Cassini,_rings_open_Better_Colour.png",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "sea-star": {
      "file": "sea-star.jpg",
      "name": "Ochre sea star",
      "alt": "A five-armed ochre sea star on a rocky shore",
      "author": "D. Gordon E. Robertson",
      "source": "https://commons.wikimedia.org/wiki/File:Ochre_sea_star.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "slate": {
      "file": "slate.jpg",
      "name": "Slate outcrop in Minnesota",
      "alt": "An outcrop of gray slate with flat surfaces",
      "author": "James St. John",
      "source": "https://commons.wikimedia.org/wiki/File:Slate_(Knife_Lake_Formation,_metamorphism_at_2.7_Ga,_Neoarchean;_Rt._135_roadcut,_Gilbert,_Minnesota,_USA)_3_(23140002749).jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "snowy-owl": {
      "file": "snowy-owl.jpg",
      "name": "Snowy owl",
      "alt": "A female snowy owl with dark markings in her white plumage",
      "author": "H. Zell",
      "source": "https://commons.wikimedia.org/wiki/File:Bubo_scandiacus_-_Karlsruhe_Zoo.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "spinosaurus": {
      "file": "spinosaurus.jpg",
      "name": "Spinosaurus reconstructed cast",
      "alt": "A side view of a Spinosaurus cast with a narrow snout, long back spines, and a deep tail",
      "author": "3blindMies",
      "source": "https://commons.wikimedia.org/wiki/File:FSAC-KK-11888.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "changes": "resized"
    },
    "stegosaurus": {
      "file": "stegosaurus.jpg",
      "name": "Sophie, a Stegosaurus museum mount",
      "alt": "A mounted Stegosaurus skeleton with plates along the back and spikes on the tail",
      "author": "APK",
      "source": "https://commons.wikimedia.org/wiki/File:Sophie_the_Stegosaurus_stenops_of_the_Natural_History_Museum,_London.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "changes": "resized"
    },
    "titan": {
      "file": "titan.jpg",
      "name": "Titan",
      "alt": "Titan’s golden haze in a Cassini image",
      "author": "NASA / JPL-Caltech / SSI / Kevin M. Gill",
      "source": "https://commons.wikimedia.org/wiki/File:Titan_in_true_color_by_Kevin_M._Gill.jpg",
      "license": "CC BY 2.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.0",
      "changes": "resized"
    },
    "triceratops": {
      "file": "triceratops.jpg",
      "name": "Triceratops museum mount",
      "alt": "Mounted Triceratops showing its three horns, beak, and broad frill",
      "author": "Gareth Milner / MathKnight",
      "source": "https://commons.wikimedia.org/wiki/File:Triceratops_Skeleton_-_National_Museum_of_Natural_History_(14611729991)a.jpg",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0",
      "changes": "resized"
    },
    "trilobite": {
      "file": "trilobite.jpg",
      "name": "Trilobite fossil",
      "alt": "A trilobite fossil with a rounded head shield, repeated body segments, and tail shield",
      "author": "Didier Descouens",
      "source": "https://commons.wikimedia.org/wiki/File:Phacops_rana.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0",
      "changes": "resized"
    },
    "tyrannosaurus": {
      "file": "tyrannosaurus.jpg",
      "name": "Tyrannosaurus rex museum mount",
      "alt": "A mounted Tyrannosaurus rex skeleton at the Carnegie Museum of Natural History",
      "author": "ScottRobertAnselmo",
      "source": "https://commons.wikimedia.org/wiki/File:Tyrannosaurus_Rex_Holotype.jpg",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0",
      "changes": "resized"
    },
    "uranus": {
      "file": "uranus.jpg",
      "name": "Uranus",
      "alt": "Pale blue-green Uranus photographed by Voyager 2",
      "author": "NASA / Voyager 2 / Ardenau4",
      "source": "https://commons.wikimedia.org/wiki/File:Uranus_Voyager2_color_calibrated.png",
      "license": "CC0",
      "licenseUrl": "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
      "changes": "resized"
    },
    "velociraptor": {
      "file": "velociraptor.jpg",
      "name": "Velociraptor skeleton",
      "alt": "A mounted Velociraptor skeleton with curved claws visible",
      "author": "Eduard Solà Vázquez",
      "source": "https://commons.wikimedia.org/wiki/File:Velociraptor_skeleton_white_background.jpg",
      "license": "CC BY 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/3.0",
      "changes": "resized"
    },
    "venus": {
      "file": "venus.jpg",
      "name": "Venus",
      "alt": "Venus with a pale, continuous cloud cover in a Mariner 10 image",
      "author": "NASA/JPL-Caltech",
      "source": "https://commons.wikimedia.org/wiki/File:Venus_from_Mariner_10.jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "webb": {
      "file": "webb.jpg",
      "name": "Webb before launch",
      "alt": "The James Webb Space Telescope with its gold mirror segments in a cleanroom",
      "author": "Chris Gunn / NASA",
      "source": "https://commons.wikimedia.org/wiki/File:The_James_Webb_Space_Telescope_in_the_Cleanroom_at_the_Launch_Site_(51602734722).jpg",
      "license": "Public domain",
      "licenseUrl": null,
      "changes": "resized"
    },
    "white-shark": {
      "file": "white-shark.jpg",
      "name": "White shark",
      "alt": "A white shark swimming in profile with its gill openings, fins, and tail visible",
      "author": "Terry Goss",
      "source": "https://commons.wikimedia.org/wiki/File:White_shark.jpg",
      "license": "CC BY 2.5",
      "licenseUrl": "https://creativecommons.org/licenses/by/2.5",
      "changes": "resized"
    }
  };

  photos["granite-grains"] = photos["granite"];
  photos["pumice-bubbles"] = photos["pumice"];
  photos["whale-breathing"] = photos["blue-whale"];
  window.MUSEUM_PHOTOS = photos;

  window.MUSEUM_EXHIBIT_PHOTOS = {
    "tyrannosaurus": ["tyrannosaurus"],
    "triceratops": ["triceratops"],
    "stegosaurus": ["stegosaurus"],
    "dinosaur-tracks": ["dinosaur-tracks"],
    "not-dinosaurs": ["pteranodon", "plesiosaur"],
    "brachiosaurus": ["brachiosaurus"],
    "spinosaurus": ["spinosaurus"],
    "ankylosaurus": ["ankylosaurus"],
    "velociraptor": ["velociraptor"],
    "rocky-planets": ["mercury", "venus", "earth", "mars"],
    "giant-planets": ["jupiter", "saturn", "uranus", "neptune"],
    "moons": ["ganymede", "titan", "europa"],
    "space-telescopes": ["hubble", "webb"],
    "group-mammals": ["bat"],
    "group-birds": ["penguin"],
    "group-reptiles": ["leopard-gecko"],
    "group-amphibians": ["frog"],
    "group-fish": ["white-shark"],
    "group-arthropods": ["honey-bee"],
    "group-other-invertebrates": ["octopus"],
    "granite": ["granite"],
    "basalt": ["basalt"],
    "pumice": ["pumice"],
    "sandstone": ["sandstone"],
    "limestone": ["limestone"],
    "marble": ["marble"],
    "slate": ["slate"],
    "mineral-set": ["mineral-set"],
    "coral-reef": ["coral-reef"],
    "kelp-forest": ["kelp-forest"],
    "hydrothermal-vent": ["hydrothermal-vent"],
    "anglerfish": ["anglerfish", "anglerfish-lure"],
    "whale-exhibit": ["blue-whale"],
    "shark-exhibit": ["white-shark"],
    "octopus-exhibit": ["octopus"],
    "garden-pea": ["pea-flower", "pea-plant"],
    "fern": ["fern-sori"],
    "conifer": ["conifer"],
    "flowering-plants": ["flower"],
    "insect-body": ["honey-bee"],
    "spider-body": ["garden-spider"],
    "honeybee-features": ["honey-bee"],
    "eagle-features": ["bald-eagle"],
    "snowy-owl": ["snowy-owl"],
    "hummingbird": ["hummingbird"],
    "emperor-flight": ["penguin"],
    "ammonite": ["ammonite"],
    "trilobite": ["trilobite"],
    "petrified-wood": ["petrified-wood"],
    "habitat-needs": ["leopard-gecko"],
    "gecko-eyelids": ["gecko-eye"]
  };
}());
