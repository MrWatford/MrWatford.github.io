/* Virtual Dig Kit: "From real digs" photo gallery.
   Real photographs of digs, field jackets, and prep labs, with short facts written
   in our own words from the listed sources (checked December 9, 2026). */
(function () {
  "use strict";
  const P = window.MUSEUM_PHOTOS = window.MUSEUM_PHOTOS || {};
  const S = window.MUSEUM_SOURCES = window.MUSEUM_SOURCES || {};

  /* ---- photos (all real photographs from Wikimedia Commons) ---- */
  const photos = {
    "digkit-bone-in-rock": ["Dinosaur bone in sandstone", "A long, dark brown fossil bone lying in tan sandstone at Dinosaur Ridge, Colorado", "James St. John", "https://commons.wikimedia.org/wiki/File:Dinosaur_bone_in_sandstone_(Morrison_Formation,_Upper_Jurassic;_western_side_of_Dinosaur_Ridge,_Colorado,_USA)_9.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0"],
    "digkit-wall-of-bones": ["The Wall of Bones", "A tall slanted rock wall packed with dinosaur bones inside the Quarry Exhibit Hall", "NPS Photo", "https://commons.wikimedia.org/wiki/File:Quarry_Exhibit_Hall_-_Wall_of_Bones_from_the_Lower_Floor_(a11f4a50-2bee-4fdc-aaa3-a3d666d9fe75).jpg", "Public domain", null, "cropped and resized"],
    "digkit-mammoth-site": ["Mammoth bones under excavation", "Many mammoth tusks and bones exposed on dirt platforms at an indoor dig, with buckets and small marker flags", "Jllm06", "https://commons.wikimedia.org/wiki/File:Mammoth_Site,_Hot_Springs_4_-_mammoth_bones.jpg", "CC BY-SA 4.0", "https://creativecommons.org/licenses/by-sa/4.0"],
    "digkit-mammoth-skeleton": ["Mammoth skeleton left in place", "A mammoth's curved tusk, ribs, and leg bones lying in the dirt where they were found", "Jeff the quiet", "https://commons.wikimedia.org/wiki/File:Mammoth_Site_Hot_Springs.jpg", "CC0 1.0", "https://creativecommons.org/publicdomain/zero/1.0/"],
    "digkit-field-jackets": ["Plaster field jackets in a prep lab", "Large white plaster jackets, partly opened to show rock and fossil inside, on a lab bench beside a microscope and a brush", "BLMUtah", "https://commons.wikimedia.org/wiki/File:Plaster_Dinosaur_Jackets_to_protect_the_fossils_for_transport_(48405254252).jpg", "Public domain", null],
    "digkit-air-scribe": ["Air scribe at work", "A hand holding a pen-shaped air scribe with a blue air hose, chipping gray rock away from a fossil", "BLMUtah", "https://commons.wikimedia.org/wiki/File:Grand_Staircase-Escalante_National_Monument-_Paleo_Lab_(48405290762).jpg", "Public domain", null],
    "digkit-prep-microscope": ["Preparing a jacketed fossil under a microscope", "A hand working on a rock block in a white plaster jacket under a lab microscope on a swinging arm", "John Day Fossil Beds National Monument staff (NPS)", "https://commons.wikimedia.org/wiki/File:Fossil_preparation_at_the_Condon_Center_lab.jpg", "Public domain", null, "cropped and resized"]
  };
  Object.keys(photos).forEach(function (id) {
    const p = photos[id];
    P[id] = { file: id + ".jpg", name: p[0], alt: p[1], author: p[2], source: p[3], license: p[4], licenseUrl: p[5], changes: p[6] || "resized" };
  });

  /* ---- sources ---- */
  const sources = {
    "dk-nps-body": ["Body Fossils", "National Park Service", "https://www.nps.gov/subjects/fossils/body-fossils.htm"],
    "dk-nps-lnt": ["Leave No Trace: Protect Fossils", "National Park Service", "https://www.nps.gov/subjects/fossils/leave-no-trace-fossil-conservation.htm"],
    "dk-nps-quarry": ["Quarry Exhibit Hall, Dinosaur National Monument", "National Park Service", "https://www.nps.gov/dino/planyourvisit/quarry-exhibit-hall.htm"],
    "dk-mammoth-about": ["About The Mammoth Site", "The Mammoth Site of Hot Springs, SD", "https://mammothsite.org/what-is-mammoth-site-hot-springs/"],
    "dk-mammoth-history": ["History", "The Mammoth Site of Hot Springs, SD", "https://mammothsite.org/history/"],
    "dk-nhm-prep": ["Fossil preparation: how do we get specimens ready for display?", "Natural History Museum, London", "https://www.nhm.ac.uk/discover/fossil-preparation.html"],
    "dk-nps-joda-lab": ["Fossil Preparation Laboratory, John Day Fossil Beds", "National Park Service", "https://www.nps.gov/joda/learn/nature/fossil-preparation-laboratory.htm"]
  };
  Object.keys(sources).forEach(function (id) {
    const s = sources[id];
    S[id] = { title: s[0], publisher: s[1], url: s[2] };
  });

  /* ---- gallery cards ---- */
  const gallery = [
    { id: "real-bone-in-rock", title: "Bone still in the rock", tag: "In the field · Dinosaur Ridge, Colorado", tagColor: "#9a5b2c",
      photo: "digkit-bone-in-rock",
      facts: ["Most fossils people find are hard parts like bones, teeth, and shells. Hard parts hold up much better than soft ones.",
        "In many fossil bones, minerals carried by water filled the tiny holes inside the bone. Scientists call this permineralization.",
        "Spot a fossil in a national park? Take a photo, note exactly where it is, leave it there, and tell a ranger."],
      sources: ["dk-nps-body", "dk-nps-lnt"] },
    { id: "real-wall-of-bones", title: "The Wall of Bones", tag: "Left in place · Dinosaur National Monument, Utah", tagColor: "#455b70",
      photo: "digkit-wall-of-bones",
      facts: ["A rock wall inside the Quarry Exhibit Hall shows about 1,500 dinosaur bones.",
        "Bones from Allosaurus, Apatosaurus, Camarasaurus, Diplodocus, and Stegosaurus are all in the wall.",
        "A few skeletons are still joined together, but most of the bones lie loose and jumbled.",
        "In several places, visitors are allowed to touch real fossil bone."],
      sources: ["dk-nps-quarry"] },
    { id: "real-mammoth-site", title: "An indoor mammoth dig", tag: "Active dig · Hot Springs, South Dakota", tagColor: "#7a5a2f",
      photo: "digkit-mammoth-site", extra: "digkit-mammoth-skeleton",
      facts: ["In 1974 a heavy-equipment operator grading land for new houses uncovered bones that turned out to be mammoths.",
        "More than 60 mammoths have been found here. Most are Columbian mammoths, and at least two are woolly mammoths.",
        "The animals were trapped in a sinkhole that filled with warm spring water.",
        "The bones stay right where they were found, inside a building, and digging and research still go on."],
      sources: ["dk-mammoth-history", "dk-mammoth-about"] },
    { id: "real-field-jackets", title: "Plaster field jackets", tag: "From the field to the lab", tagColor: "#2e7d4a",
      photo: "digkit-field-jackets",
      facts: ["Diggers often lift a fossil still inside its block of rock, then wrap the block in a plaster jacket so it won't break on the trip to the lab.",
        "At the lab, a preparator opens the jacket and removes the rock around the fossil. That rock is called the matrix.",
        "Cracked or crumbly fossils are strengthened with special glues that can be dissolved later if the pieces ever need to come apart."],
      sources: ["dk-nhm-prep", "dk-nps-joda-lab"] },
    { id: "real-air-scribe", title: "The air scribe", tag: "Prep lab tool", tagColor: "#a8432c",
      photo: "digkit-air-scribe",
      facts: ["An air scribe is a pen-sized tool powered by compressed air. It works like a tiny jackhammer.",
        "Its hard metal tip shakes thousands of times every second to chip rock away from the fossil.",
        "For the most delicate spots, preparators switch to dental picks and very fine needles.",
        "Preparators wear eye protection, dust masks, and ear protection while they work."],
      sources: ["dk-nhm-prep", "dk-nps-joda-lab"] },
    { id: "real-prep-microscope", title: "Prep under the microscope", tag: "Prep lab · John Day Fossil Beds, Oregon", tagColor: "#2a5d9c",
      photo: "digkit-prep-microscope",
      facts: ["For tiny or fragile fossils, preparators look through a microscope and take the rock off grain by grain.",
        "A preparator can spend hundreds of hours on just one fossil.",
        "Every step gets written down: the tools used, the hours spent, and any damage that was already there."],
      sources: ["dk-nps-joda-lab", "dk-nhm-prep"] }
  ];

  window.DIG_GALLERY = { gallery, heroPhoto: null };
}());
