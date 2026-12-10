/* =========================================================
   Museum activities ("Try it") and checks, one set per wing.
   Every activity uses real buttons, selects, and text, so it works
   with a keyboard, a mouse, or a touchscreen. Wrong answers get an
   explanation and another try; nothing is scored or saved.
   ========================================================= */
(function () {
  "use strict";
  function UI() { return window.MuseumUI; }
  function el(tag, cls, text) { return UI().el(tag, cls, text); }
  function heading(box, title, intro) {
    box.append(el("h3", "mu-act-title", title));
    if (intro) box.append(el("p", "mu-act-intro", intro));
  }
  function feedback() { const p = el("p", "mu-feedback"); p.setAttribute("aria-live", "polite"); return p; }
  function say(p, ok, text) { p.className = "mu-feedback " + (ok === true ? "is-right" : ok === false ? "is-wrong" : ""); p.textContent = text; }

  const A = {};

  /* ================= DINOSAURS: virtual dig ================= */
  A.dinosaurs = function (box) {
    heading(box, "Virtual fossil dig", "Choose a dig site. Brush away the dirt one square at a time. When you've found some clues, decide which dinosaur you uncovered.");
    const SITES = [
      { name: "Site A: Riverbank", answer: "tyrannosaurus", finds: { 1: "tooth", 4: "skull", 6: "leg", 8: "arm" } },
      { name: "Site B: Hillside", answer: "triceratops", finds: { 0: "horn", 2: "frill", 4: "beak", 7: "jaw" } },
      { name: "Site C: Canyon", answer: "stegosaurus", finds: { 1: "plate", 3: "tail spike", 5: "neck plate", 7: "tail spike" } }
    ];
    const CLUE = {
      "tooth": "A long tooth with saw-like edges, like a steak knife.",
      "skull": "A very large skull with strong jaws.",
      "leg": "A huge back-leg bone, built for walking on two legs.",
      "arm": "A tiny arm bone with two fingers.",
      "horn": "A long, pointed horn from above an eye.",
      "frill": "A wide, flat piece of bone from the back of the skull.",
      "beak": "A bony beak, like a giant parrot's.",
      "jaw": "A strong jaw bone built for shearing through tough plants.",
      "plate": "A tall, flat, bony plate.",
      "tail spike": "A long, sharp spike from the end of a tail.",
      "neck plate": "A smaller bony plate from near the neck."
    };
    const NAMES = { tyrannosaurus: "Tyrannosaurus rex", triceratops: "Triceratops", stegosaurus: "Stegosaurus" };
    const pick = el("div", "mu-btn-row");
    pick.setAttribute("role", "group");
    pick.setAttribute("aria-label", "Choose a dig site");
    const area = el("div", "mu-dig");
    box.append(pick, area);

    function start(site) {
      pick.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.site === site.name ? "true" : "false"); });
      area.textContent = "";
      area.append(el("h4", "", site.name));
      const grid = el("div", "mu-dig-grid");
      const log = el("ul", "mu-dig-log");
      const status = feedback();
      let found = 0;
      const got = [];
      for (let i = 0; i < 9; i++) {
        const b = el("button", "mu-dig-cell", "Brush square " + (i + 1));
        b.type = "button";
        b.addEventListener("click", function () {
          if (b.disabled) return;
          b.disabled = true;
          const f = site.finds[i];
          if (f) {
            found++;
            got.push(f);
            b.classList.add("has-find");
            b.textContent = "🦴 " + f;
            log.append(el("li", "", CLUE[f]));
            say(status, null, "Found a clue: " + CLUE[f]);
          } else {
            b.classList.add("is-empty");
            b.textContent = "Just rock";
            say(status, null, "Square " + (i + 1) + ": just rock. Keep brushing!");
          }
          if (found >= 2) guess.hidden = false;
        });
        grid.append(b);
      }
      area.append(grid, status, el("h4", "", "Your clues"), log);
      const guess = el("fieldset", "mu-q");
      guess.hidden = true;
      guess.append(el("legend", "", "Which dinosaur do your clues point to?"));
      const gfb = feedback();
      Object.keys(NAMES).forEach(function (id) {
        const b = el("button", "btn small ghost", NAMES[id]);
        b.type = "button";
        b.addEventListener("click", function () {
          if (id === site.answer) {
            say(gfb, true, "✓ Yes! Your clues match " + NAMES[id] + ". " + (id === "tyrannosaurus" ? "Saw-edged teeth are evidence it ate meat." : id === "triceratops" ? "A beak and shearing jaws are evidence it ate plants." : "No slicing teeth turned up here. Stegosaurus ate plants.") + " Try another dig site!");
            box.dispatchEvent(new CustomEvent("museum-discovery", { detail: { name: NAMES[id] } }));
          } else {
            say(gfb, false, "✗ Not quite. Look at your clues again: which dinosaur had a " + got.filter(function (v, i, a) { return a.indexOf(v) === i; }).join(" and a ") + "? Brush more squares if you need more evidence.");
          }
        });
        guess.append(b);
      });
      guess.append(gfb);
      area.append(guess);
      UI().announce(site.name + " is ready. Nine squares to brush.");
    }
    SITES.forEach(function (s) {
      const b = el("button", "btn small", s.name);
      b.type = "button";
      b.dataset.site = s.name;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { start(s); });
      pick.append(b);
    });
    box.append(el("p", "mu-note", "This is a pretend dig. Real fossil digs are done by trained teams with permission, and fossils on public land are protected."));
  };

  /* ================= SPACE: match the mission ================= */
  A.space = function (box) {
    heading(box, "Pick the right mission", "Scientists choose a kind of spacecraft to fit their question. Pick the best mission type for each question, then check your answers.");
    const TYPES = ["Flyby", "Orbiter", "Lander", "Rover", "Crewed"];
    const Q = [
      { q: "We want to study Jupiter's clouds and moons for years.", a: "Orbiter", why: "An orbiter stays in orbit, so it can watch a planet for a long time. Juno is an orbiter at Jupiter." },
      { q: "We want to drive across Mars and study many different rocks.", a: "Rover", why: "A rover can move from place to place. Perseverance is a rover on Mars." },
      { q: "We want close-up pictures of Pluto, which is very far away.", a: "Flyby", why: "Stopping at Pluto would take huge amounts of fuel, so New Horizons zoomed past it." },
      { q: "We want people to see the Moon up close and test a new spacecraft.", a: "Crewed", why: "Crewed missions carry astronauts. Artemis II flew four astronauts around the Moon." },
      { q: "We want to measure quakes and heat under one spot on the ground.", a: "Lander", why: "A lander stays in one place, which is perfect for instruments that need to sit still." }
    ];
    const form = el("div", "mu-match");
    Q.forEach(function (item, i) {
      const row = el("div", "mu-match-row");
      const id = "mm-" + i;
      const lab = el("label", "", item.q);
      lab.htmlFor = id;
      const sel = el("select");
      sel.id = id;
      sel.append(new Option("Choose a mission type…", ""));
      TYPES.forEach(function (t) { sel.append(new Option(t, t)); });
      const fb = feedback();
      row.append(lab, sel, fb);
      row._check = function () {
        if (!sel.value) { say(fb, null, "Choose a mission type."); return false; }
        const ok = sel.value === item.a;
        say(fb, ok, ok ? "✓ " + item.why : "✗ Think again: what does a " + sel.value.toLowerCase() + " do? Try another type.");
        return ok;
      };
      form.append(row);
    });
    const btn = el("button", "btn", "Check my answers");
    btn.type = "button";
    const total = feedback();
    btn.addEventListener("click", function () {
      let right = 0;
      form.querySelectorAll(".mu-match-row").forEach(function (r) { if (r._check()) right++; });
      say(total, right === Q.length ? true : null, right === Q.length ? "🎉 All five match. You think like a mission planner!" : right + " of " + Q.length + " match so far. Read the hints and change any you want.");
    });
    box.append(form, btn, total);
    const p = el("p", "mu-note");
    const a = el("a", "", "Read about real missions in the Interactive Solar System");
    a.href = "../solar-system.html#missions";
    p.append(a);
    box.append(p);
  };

  /* ================= ANIMALS: collection, sort, browse, compare ================= */
  A.animals = function (box) {
    const ANIMALS = window.MUSEUM_ANIMALS || [], GROUPS = window.MUSEUM_GROUPS || {};
    const byId = {};
    ANIMALS.forEach(function (a) { byId[a.id] = a; });

    // 1. The collection, with filters
    heading(box, "Browse the animal collection", "Filter by habitat or adaptation. Many animals fit more than one!");
    const filt = el("div", "mu-btn-row");
    filt.setAttribute("role", "group");
    filt.setAttribute("aria-label", "Filter animals");
    const tags = { "All animals": null };
    ANIMALS.forEach(function (a) { (a.habitats || []).concat(a.adaptations || []).forEach(function (t) { tags[t] = t; }); });
    const shown = el("p", "mu-count");
    shown.setAttribute("aria-live", "polite");
    const grid = el("div", "mu-animal-grid");
    ANIMALS.forEach(function (a) {
      const c = el("article", "mu-animal");
      c.id = "animal-" + a.id;
      c.tabIndex = -1;
      const pic = el("div", "mu-animal-art");
      const photo = UI().photos[a.id];
      if (photo) {
        pic.classList.add("mu-specimen-photo");
        pic.append(UI().photoImage(photo));
        const caption = el("p", "mu-art-label");
        caption.append(photo.name + " · ", UI().photoCredit(photo));
        c.append(pic, caption);
      } else {
        pic.innerHTML = UI().art.svg(a.art, 120);
        c.append(pic);
      }
      c.append(el("h4", "", a.name), el("p", "mu-sci", a.sciName));
      c.append(el("p", "mu-group-tag", GROUPS[a.group] + (a.groupDetail ? " (" + a.groupDetail + ")" : "")));
      c.append(el("p", "", a.fact));
      const dl = el("dl", "mu-mini");
      [["Backbone", a.backbone ? "Yes" : "No"], ["Body covering", a.covering], ["Breathes with", a.breathing], ["Young", a.young], ["Food", a.food], ["Lives in", (a.habitats || []).join(", ")]].forEach(function (r) {
        dl.append(el("dt", "", r[0]), el("dd", "", r[1]));
      });
      c.append(dl);
      if (a.id === "leopard-gecko") c.append(el("p", "mu-note", "Our class has a living leopard gecko named Cheeto! This card describes the species in general, not Cheeto himself."));
      c.append(UI().sourceLinks(a.sources || []));
      c.dataset.tags = (a.habitats || []).concat(a.adaptations || []).join("|");
      grid.append(c);
    });
    Object.keys(tags).forEach(function (label) {
      const b = el("button", "mu-chip", label);
      b.type = "button";
      b.setAttribute("aria-pressed", label === "All animals" ? "true" : "false");
      b.addEventListener("click", function () {
        filt.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        let n = 0;
        grid.querySelectorAll(".mu-animal").forEach(function (c) {
          const on = !tags[label] || c.dataset.tags.split("|").indexOf(tags[label]) > -1;
          c.hidden = !on;
          if (on) n++;
        });
        shown.textContent = "Showing " + n + " of " + ANIMALS.length + " animals" + (tags[label] ? " tagged \"" + label + "\"." : ".");
      });
      filt.append(b);
    });
    shown.textContent = "Showing all " + ANIMALS.length + " animals.";
    box.append(filt, shown, grid);

    // 2. Sort each animal into its group
    heading(box, "Sort the animals", "Choose the group for each animal. If you miss one, read the clue and try again.");
    const sortBox = el("div", "mu-sort");
    const WHY = {
      mammal: "Look for hair and milk for babies.", bird: "Look for feathers.", reptile: "Look for dry scales and lungs.",
      amphibian: "Look for moist skin and young that start in water.", fish: "Look for gills and fins.",
      arthropod: "Look for an exoskeleton and jointed legs.", invertebrate: "No backbone, and not an arthropod."
    };
    ANIMALS.forEach(function (a, i) {
      const row = el("div", "mu-match-row");
      const id = "sort-" + i;
      const lab = el("label", "", a.name);
      lab.htmlFor = id;
      const sel = el("select");
      sel.id = id;
      sel.append(new Option("Choose a group…", ""));
      Object.keys(GROUPS).forEach(function (g) { sel.append(new Option(GROUPS[g], g)); });
      const fb = feedback();
      sel.addEventListener("change", function () {
        if (!sel.value) return;
        const ok = sel.value === a.group;
        say(fb, ok, ok ? "✓ Right! Evidence: " + a.covering.toLowerCase() + "; breathes with " + a.breathing.toLowerCase() + "." :
          "✗ Not quite. Clue: " + a.name + " has " + a.covering.toLowerCase() + " and " + (a.backbone ? "a backbone" : "no backbone") + ". " + WHY[a.group] + " Try again.");
      });
      row.append(lab, sel, fb);
      sortBox.append(row);
    });
    box.append(sortBox);

    // 3. Compare two animals
    heading(box, "Compare two animals", "Pick any two animals, even from different groups. What's the same? What's different?");
    const pickRow = el("div", "mu-btn-row");
    const selA = el("select"), selB = el("select");
    selA.id = "cmp-a"; selB.id = "cmp-b";
    ANIMALS.forEach(function (a) { selA.append(new Option(a.name, a.id)); selB.append(new Option(a.name, a.id)); });
    selA.value = "honey-bee"; selB.value = "garden-spider";
    const la = el("label", "mu-field", "First animal"); la.append(selA);
    const lb = el("label", "mu-field", "Second animal"); lb.append(selB);
    pickRow.append(la, lb);
    const tableWrap = el("div", "mu-table-wrap");
    const summary = el("div", "mu-cmp-summary");
    summary.setAttribute("aria-live", "polite");
    function compare() {
      const a = byId[selA.value], b = byId[selB.value];
      tableWrap.textContent = "";
      const t = el("table", "mu-table");
      t.append(el("caption", "", a.name + " compared with " + b.name));
      const head = el("tr");
      ["Evidence", a.name, b.name].forEach(function (h) { const th = el("th", "", h); th.scope = "col"; head.append(th); });
      const thead = el("thead"); thead.append(head);
      const tb = el("tbody");
      [["Group", function (x) { return GROUPS[x.group] + (x.groupDetail ? " (" + x.groupDetail + ")" : ""); }],
       ["Backbone", function (x) { return x.backbone ? "Yes" : "No"; }],
       ["Body covering", function (x) { return x.covering; }], ["Breathes with", function (x) { return x.breathing; }],
       ["Young", function (x) { return x.young; }], ["Food", function (x) { return x.food; }],
       ["Lives in", function (x) { return (x.habitats || []).join(", "); }]].forEach(function (r) {
        const tr = el("tr"), th = el("th", "", r[0]);
        th.scope = "row";
        tr.append(th, el("td", "", r[1](a)), el("td", "", r[1](b)));
        tb.append(tr);
      });
      t.append(thead, tb);
      tableWrap.append(t);
      summary.textContent = "";
      if (a.id === b.id) { summary.append(el("p", "", "Pick two different animals to compare.")); return; }
      const same = [], diff = [];
      (a.backbone === b.backbone ? same : diff).push(a.backbone === b.backbone ? (a.backbone ? "both have a backbone" : "neither has a backbone") : a.name + (a.backbone ? " has" : " has no") + " backbone, but " + b.name + (b.backbone ? " has one" : " doesn't"));
      (a.group === b.group ? same : diff).push(a.group === b.group ? "both are in the same group (" + GROUPS[a.group].toLowerCase() + ")" : "they're in different groups (" + GROUPS[a.group].toLowerCase() + " and " + GROUPS[b.group].toLowerCase() + ")");
      if (a.group === b.group && a.groupDetail && b.groupDetail && a.groupDetail !== b.groupDetail) {
        const LEGS = { insect: " (6 legs, 3 body parts)", arachnid: " (8 legs, no antennae)" };
        diff.push("the " + a.name.toLowerCase() + " is " + (/^[aeiou]/.test(a.groupDetail) ? "an " : "a ") + a.groupDetail + (LEGS[a.groupDetail] || "") +
          ", but the " + b.name.toLowerCase() + " is " + (/^[aeiou]/.test(b.groupDetail) ? "an " : "a ") + b.groupDetail + (LEGS[b.groupDetail] || ""));
      }
      if (a.breathing !== b.breathing) diff.push("they breathe differently (" + a.breathing.toLowerCase() + " vs. " + b.breathing.toLowerCase() + ")");
      if (a.covering !== b.covering) diff.push("their body coverings differ (" + a.covering.toLowerCase() + " vs. " + b.covering.toLowerCase() + ")");
      const shared = (a.habitats || []).filter(function (h) { return (b.habitats || []).indexOf(h) > -1; });
      if (shared.length) same.push("both can live in the " + shared.join(" and "));
      summary.append(el("p", "", "Same: " + (same.length ? same.join("; ") : "not much!") + "."), el("p", "", "Different: " + (diff.length ? diff.join("; ") : "they're in the same group, so look at size, food, and habitat") + "."));
    }
    selA.addEventListener("change", compare);
    selB.addEventListener("change", compare);
    box.append(pickRow, tableWrap, summary);
    compare();
  };

  /* ================= GEOLOGY: rock cycle, hardness, plates ================= */
  A.geology = function (box, src) {
    ["nps-rocks", "usgs-plates", "nps-mohs"].forEach(function (s) { src[s] = true; });
    heading(box, "Rock cycle story", "Start with a rock, then choose what happens to it. Rocks can take many different paths through the rock cycle.");
    const TYPES = {
      igneous: { name: "igneous rock", ex: "like granite or basalt" },
      sedimentary: { name: "sedimentary rock", ex: "like sandstone or limestone" },
      metamorphic: { name: "metamorphic rock", ex: "like marble or slate" }
    };
    const PROC = [
      { id: "melt", label: "Melting, then cooling", to: "igneous", why: "Heat melts the rock completely. When the melted rock cools and hardens, minerals form new crystals." },
      { id: "weather", label: "Weathering, then compaction and cementation", to: "sedimentary", why: "Wind, water, and ice break the rock into small pieces. The pieces settle in layers, get pressed together, and are cemented into new rock." },
      { id: "pressure", label: "Heat and pressure (without melting)", to: "metamorphic", why: "Deep underground, heat and pressure change the minerals and texture of the rock without melting it." }
    ];
    let current = "igneous";
    const now = el("p", "mu-rock-now");
    now.setAttribute("aria-live", "polite");
    const btns = el("div", "mu-btn-row");
    btns.setAttribute("role", "group");
    btns.setAttribute("aria-label", "What happens next?");
    const history = el("ol", "mu-history");
    function show(msg) {
      now.textContent = "";
      now.append(el("strong", "", "Now: " + TYPES[current].name + " "), document.createTextNode("(" + TYPES[current].ex + "). " + (msg || "")));
    }
    PROC.forEach(function (p) {
      const b = el("button", "btn small ghost", p.label);
      b.type = "button";
      b.addEventListener("click", function () {
        const from = current;
        current = p.to;
        history.append(el("li", "", TYPES[from].name + " → " + p.label.toLowerCase() + " → " + TYPES[current].name));
        show("What changed: " + p.why);
      });
      btns.append(b);
    });
    const restart = el("button", "btn small", "Start over with igneous rock");
    restart.type = "button";
    restart.addEventListener("click", function () { current = "igneous"; history.textContent = ""; show("Pick a process to see what happens."); });
    show("Pick a process to see what happens.");
    box.append(now, btns, el("h4", "", "Your rock's path"), history, restart,
      el("p", "mu-note", "This is a simple model. Real changes depend on where a rock is and what's around it, and the picture isn't to scale."));

    heading(box, "Hardness test", "A harder mineral scratches a softer one. Pick two minerals to see which would leave a scratch.");
    const MOHS = [["Talc", 1], ["Gypsum", 2], ["Calcite", 3], ["Fluorite", 4], ["Apatite", 5], ["Feldspar", 6], ["Quartz", 7], ["Topaz", 8], ["Corundum", 9], ["Diamond", 10]];
    const r = el("div", "mu-btn-row");
    const s1 = el("select"), s2 = el("select");
    s1.id = "mohs-a"; s2.id = "mohs-b";
    MOHS.forEach(function (m, i) { s1.append(new Option(m[0] + " (" + m[1] + ")", i)); s2.append(new Option(m[0] + " (" + m[1] + ")", i)); });
    s1.value = "6"; s2.value = "2";
    const l1 = el("label", "mu-field", "Mineral 1"); l1.append(s1);
    const l2 = el("label", "mu-field", "Mineral 2"); l2.append(s2);
    r.append(l1, l2);
    const out = feedback();
    function hard() {
      const a = MOHS[s1.value], b = MOHS[s2.value];
      if (a[1] === b[1]) say(out, null, "Same mineral, same hardness: neither scratches the other.");
      else { const hi = a[1] > b[1] ? a : b, lo = a[1] > b[1] ? b : a; say(out, null, hi[0] + " (" + hi[1] + ") scratches " + lo[0] + " (" + lo[1] + "). " + lo[0] + " can't scratch " + hi[0] + "."); }
    }
    s1.addEventListener("change", hard); s2.addEventListener("change", hard);
    box.append(r, out);
    hard();

    heading(box, "Where plates meet", "Earth's outer layer is broken into huge pieces called plates. Pick a kind of boundary.");
    const PLATES = [
      { id: "apart", label: "Moving apart", art: "p-apart", text: "At a divergent boundary, plates move away from each other. Melted rock rises to fill the gap and makes new crust, as at mid-ocean ridges." },
      { id: "together", label: "Moving together", art: "p-together", text: "At a convergent boundary, plates push toward each other. This can build mountains, make deep ocean trenches, and form volcanoes." },
      { id: "past", label: "Sliding past", art: "p-past", text: "At a transform boundary, plates grind sideways past each other. The rocks lock, then slip, causing earthquakes. California's San Andreas Fault is an example." }
    ];
    const pr = el("div", "mu-btn-row");
    pr.setAttribute("role", "group");
    pr.setAttribute("aria-label", "Kind of plate boundary");
    const pic = el("div", "mu-plate-art");
    const txt = el("p", "mu-plate-text");
    txt.setAttribute("aria-live", "polite");
    function plate(p) {
      pr.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.id === p.id ? "true" : "false"); });
      pic.innerHTML = UI().art.svg(p.art, 360);
      txt.textContent = p.text;
    }
    PLATES.forEach(function (p) {
      const b = el("button", "mu-chip", p.label);
      b.type = "button"; b.dataset.id = p.id;
      b.addEventListener("click", function () { plate(p); });
      pr.append(b);
    });
    box.append(pr, pic, txt, el("p", "mu-note", "Diagrams are simplified side views and not to scale."));
    plate(PLATES[0]);
  };

  /* ================= OCEANS: depth explorer ================= */
  A.oceans = function (box, src) {
    ["noaa-zones", "noaa-light", "noaa-pressure", "noaa-deep"].forEach(function (s) { src[s] = true; });
    heading(box, "Depth explorer", "Use the slider or the zone buttons to dive. Watch how light, pressure, and life change as you go deeper.");
    const ZONES = [
      { id: "sunlight", name: "Sunlight zone", top: 0, bottom: 200, light: "Bright near the top, fading with depth. Enough light for algae to make food.", temp: "Warmest layer; changes with weather and seasons.", life: "Coral reefs, kelp forests, sea turtles, and most fish we know.", links: ["coral-reef", "kelp-forest"] },
      { id: "twilight", name: "Twilight zone", top: 200, bottom: 1000, light: "Dim blue light. Too dark for algae to make food.", temp: "Colder as you go down.", life: "Many animals here make their own light.", links: ["anglerfish"] },
      { id: "midnight", name: "Midnight zone", top: 1000, bottom: 4000, light: "No sunlight at all. The only light comes from living things (bioluminescence).", temp: "Very cold: about 4 °C (39 °F).", life: "Anglerfish and other glowing animals.", links: ["anglerfish"] },
      { id: "abyssal", name: "Abyssal zone", top: 4000, bottom: 6000, light: "Completely dark.", temp: "Near freezing.", life: "Animals on the muddy sea floor, and life around some deep-sea vents.", links: ["hydrothermal-vent"] },
      { id: "hadal", name: "Hadal zone (trenches)", top: 6000, bottom: 10935, light: "Completely dark.", temp: "Just above freezing.", life: "Hardy animals that can live under crushing pressure.", links: [] }
    ];
    const wrap = el("div", "mu-depth");
    const col = el("div", "mu-depth-col");
    col.setAttribute("aria-hidden", "true");
    ZONES.forEach(function (z) {
      const band = el("div", "mu-band mu-band-" + z.id);
      band.style.flexGrow = String(Math.sqrt(z.bottom - z.top));
      band.append(el("span", "", z.name));
      col.append(band);
    });
    const sub = el("div", "mu-sub", "🛸");
    col.append(sub);
    const ctl = el("div", "mu-depth-ctl");
    const lab = el("label", "mu-field", "Depth (meters)");
    const range = el("input");
    range.type = "range"; range.min = "0"; range.max = "10900"; range.step = "50"; range.value = "0"; range.id = "depth";
    range.setAttribute("aria-valuetext", "0 meters, Sunlight zone");
    lab.append(range);
    const zb = el("div", "mu-btn-row");
    zb.setAttribute("role", "group");
    zb.setAttribute("aria-label", "Dive to a zone");
    ZONES.forEach(function (z) {
      const b = el("button", "mu-chip", z.name.replace(" (trenches)", ""));
      b.type = "button";
      b.addEventListener("click", function () { range.value = String(Math.round((z.top + Math.min(z.bottom, 10900)) / 2 / 50) * 50); update(true); });
      zb.append(b);
    });
    const read = el("div", "mu-readout");
    const live = el("p", "sr-only");
    live.setAttribute("aria-live", "polite");
    ctl.append(lab, zb, read, live);
    wrap.append(col, ctl);
    box.append(wrap);
    let lastZone = "";
    function update(announceIt) {
      const d = Number(range.value);
      const z = ZONES.find(function (x) { return d < x.bottom || x.id === "hadal"; });
      // position: same square-root stretch as the bands
      let acc = 0, tot = 0;
      ZONES.forEach(function (x) { tot += Math.sqrt(x.bottom - x.top); });
      for (let i = 0; i < ZONES.length; i++) {
        const x = ZONES[i], h = Math.sqrt(x.bottom - x.top);
        if (d >= x.bottom && x.id !== "hadal") { acc += h; continue; }
        acc += h * Math.min(1, (d - x.top) / (x.bottom - x.top));
        break;
      }
      sub.style.top = (acc / tot * 100).toFixed(2) + "%";
      const pressure = Math.round(1 + d / 10);
      read.textContent = "";
      const dl = el("dl", "mu-mini");
      [["Depth", d.toLocaleString("en-US") + " m (" + Math.round(d * 3.281).toLocaleString("en-US") + " ft)"],
       ["Zone", z.name + " (about " + z.top.toLocaleString("en-US") + "–" + z.bottom.toLocaleString("en-US") + " m)"],
       ["Light", z.light], ["Pressure", "About " + pressure.toLocaleString("en-US") + " times the air pressure at sea level"],
       ["Temperature", z.temp], ["Life", z.life]].forEach(function (r) { dl.append(el("dt", "", r[0]), el("dd", "", r[1])); });
      read.append(dl);
      if (z.links.length) {
        const p = el("p", "mu-related");
        z.links.forEach(function (id) {
          const ex = (window.MUSEUM_EXHIBITS || []).find(function (e) { return e.id === id; });
          if (!ex) return;
          const a = el("a", "btn small ghost", "See: " + ex.title);
          a.href = "#" + id;
          p.append(a);
        });
        read.append(p);
      }
      range.setAttribute("aria-valuetext", d.toLocaleString("en-US") + " meters, " + z.name);
      if (announceIt || z.id !== lastZone) live.textContent = "Entering the " + z.name + " at " + d.toLocaleString("en-US") + " meters.";
      lastZone = z.id;
    }
    range.addEventListener("change", function () { update(true); });
    range.addEventListener("input", function () { update(false); });
    update(false);
    box.append(el("p", "mu-note", "Zone depths are approximate. Pressure is estimated as one extra \"sea-level air pressure\" for every 10 meters of water. Local conditions vary."));

    const t = el("table", "mu-table");
    t.innerHTML = "<caption>Ocean zones (approximate)</caption><thead><tr><th scope=\"col\">Zone</th><th scope=\"col\">Depth</th><th scope=\"col\">Light</th></tr></thead><tbody></tbody>";
    ZONES.forEach(function (z) {
      const tr = el("tr"), th = el("th", "", z.name);
      th.scope = "row";
      tr.append(th, el("td", "", z.top.toLocaleString("en-US") + "–" + z.bottom.toLocaleString("en-US") + " m"), el("td", "", z.light));
      t.tBodies[0].append(tr);
    });
    const tw = el("div", "mu-table-wrap");
    tw.append(t);
    box.append(tw);
  };

  /* ================= PLANTS: label + sequence ================= */
  A.plants = function (box) {
    heading(box, "Label the pea plant", "Each number points to a part of the plant. Choose a name for each number, then check.");
    const PARTS = [["1", "flower"], ["2", "leaf"], ["3", "tendril"], ["4", "pod"], ["5", "stem"], ["6", "root"]];
    const NAMES = ["flower", "leaf", "tendril", "pod", "stem", "root"];
    const HELP = { flower: "where pollen is made and received", leaf: "makes food using light", tendril: "a thin curl that grabs supports", pod: "the fruit that holds the peas (seeds)", stem: "holds the plant up and carries water", root: "anchors the plant and takes in water" };
    const lw = el("div", "mu-label-wrap");
    const pic = el("div", "mu-label-art");
    pic.innerHTML = UI().art.svg("pea-label", 320);
    const rows = el("div", "mu-label-rows");
    PARTS.forEach(function (p) {
      const row = el("div", "mu-match-row");
      const id = "part-" + p[0];
      const l = el("label", "", "Part " + p[0]);
      l.htmlFor = id;
      const s = el("select");
      s.id = id;
      s.append(new Option("Choose…", ""));
      NAMES.forEach(function (n) { s.append(new Option(n, n)); });
      const fb = feedback();
      row._check = function () {
        if (!s.value) { say(fb, null, "Choose a name."); return false; }
        const ok = s.value === p[1];
        say(fb, ok, ok ? "✓ The " + p[1] + ": " + HELP[p[1]] + "." : "✗ Not part " + p[0] + ". A " + s.value + " is " + HELP[s.value] + ". Look again.");
        return ok;
      };
      row.append(l, s, fb);
      rows.append(row);
    });
    const chk = el("button", "btn", "Check labels");
    chk.type = "button";
    const tot = feedback();
    chk.addEventListener("click", function () {
      let n = 0;
      rows.querySelectorAll(".mu-match-row").forEach(function (r) { if (r._check()) n++; });
      say(tot, n === PARTS.length ? true : null, n === PARTS.length ? "🎉 All six parts labeled!" : n + " of 6 correct. Fix the others and check again.");
    });
    lw.append(pic, rows);
    box.append(lw, chk, tot);
    const pp = el("p", "mu-note");
    const pa = el("a", "", "Plant & Tree Poster Project");
    pa.href = "../plant-poster-project.html";
    pp.append(document.createTextNode("Related: "), pa);
    box.append(pp);

    heading(box, "From flower to seed", "Put these steps in order. Use the Up and Down buttons, then check.");
    const STEPS = ["Pollen reaches the flower", "Pollen joins with the flower's egg cell (fertilization)", "Seeds begin to form", "The pod (fruit) grows around the seeds", "A seed is planted and sprouts"];
    let order = [2, 4, 0, 3, 1];
    const ol = el("ol", "mu-seq");
    const sfb = feedback();
    function draw(focusIdx, dir) {
      ol.textContent = "";
      order.forEach(function (si, i) {
        const li = el("li");
        li.append(el("span", "mu-seq-text", STEPS[si]));
        const up = el("button", "mu-chip", "↑ Up");
        up.type = "button"; up.disabled = i === 0;
        up.setAttribute("aria-label", "Move up: " + STEPS[si]);
        const dn = el("button", "mu-chip", "↓ Down");
        dn.type = "button"; dn.disabled = i === order.length - 1;
        dn.setAttribute("aria-label", "Move down: " + STEPS[si]);
        up.addEventListener("click", function () { const t = order[i - 1]; order[i - 1] = order[i]; order[i] = t; draw(i - 1, "up"); });
        dn.addEventListener("click", function () { const t = order[i + 1]; order[i + 1] = order[i]; order[i] = t; draw(i + 1, "down"); });
        li.append(up, dn);
        ol.append(li);
      });
      if (focusIdx != null) {
        const li = ol.children[focusIdx];
        const b = li.querySelector(dir === "up" ? "button:first-of-type" : "button:last-of-type");
        (b && !b.disabled ? b : li.querySelector("button:not([disabled])")).focus();
        UI().announce(STEPS[order[focusIdx]] + " moved to step " + (focusIdx + 1) + ".");
      }
    }
    draw();
    const sc = el("button", "btn", "Check order");
    sc.type = "button";
    sc.addEventListener("click", function () {
      const firstWrong = order.findIndex(function (v, i) { return v !== i; });
      if (firstWrong < 0) say(sfb, true, "✓ That's the order! The pea pod is a fruit, and each pea inside is a seed that can grow into a new plant.");
      else say(sfb, false, "✗ Not yet. Step " + (firstWrong + 1) + " isn't right. Hint: seeds can't form until pollen has done its job.");
    });
    box.append(ol, sc, sfb);
  };

  window.MuseumActivities = A;

  /* ================= CHECKS (3 questions per wing) ================= */
  window.MuseumChecks = {
    dinosaurs: [
      { q: "Which clue best shows that an animal ate meat?", choices: ["A bony, parrot-like beak", "Saw-edged, knife-like teeth", "Large, flat plates on its back"], answer: 1, why: "Sharp, saw-edged teeth slice meat.", hint: "A beak is for snipping plants, and back plates aren't used for eating." },
      { q: "Which of these is NOT a dinosaur?", choices: ["Stegosaurus", "Triceratops", "Pteranodon"], answer: 2, why: "Pteranodon was a flying reptile (a pterosaur), not a dinosaur.", hint: "One of these flew on wings of skin." },
      { q: "What does a fossil footprint (trace fossil) show best?", choices: ["How an animal moved", "The color of its skin", "What sound it made"], answer: 0, why: "Trace fossils record behavior, like walking.", hint: "Think about what feet leave behind." }
    ],
    space: [
      { q: "Which kind of planet has no solid surface to stand on?", choices: ["Rocky planets", "Giant planets", "Both"], answer: 1, why: "Jupiter, Saturn, Uranus, and Neptune have no solid surface.", hint: "Rovers can drive on one kind." },
      { q: "Why do space telescopes see more clearly than many telescopes on the ground?", choices: ["They are closer to the stars", "Earth's air doesn't blur their view", "They use bigger batteries"], answer: 1, why: "Earth's air blurs and blocks some light.", hint: "Think about what's between a ground telescope and space." },
      { q: "Which moon is bigger than the planet Mercury?", choices: ["Earth's Moon", "Ganymede", "Europa"], answer: 1, why: "Ganymede, Jupiter's largest moon, is the largest moon in our solar system.", hint: "It's Jupiter's largest moon." }
    ],
    animals: [
      { q: "A spider has 8 legs and 2 body parts. Is it an insect?", choices: ["Yes", "No, it's an arachnid"], answer: 1, why: "Insects have 6 legs and 3 body parts.", hint: "Count the legs an insect has." },
      { q: "Which clue proves a whale is a mammal, not a fish?", choices: ["It lives in the ocean", "It feeds its babies milk", "It has fins"], answer: 1, why: "Mammals make milk for their young.", hint: "Fish live in the ocean and have fins too." },
      { q: "What does \"invertebrate\" mean?", choices: ["An animal with no backbone", "An animal that lives in water", "An animal with an exoskeleton"], answer: 0, why: "Invertebrates have no backbone. Only some have exoskeletons.", hint: "\"Vertebra\" means a bone of the backbone." }
    ],
    geology: [
      { q: "Granite has large crystals. What does that tell you?", choices: ["It cooled slowly underground", "It cooled quickly in the air", "It formed from sand"], answer: 0, why: "Slow cooling gives crystals time to grow.", hint: "Fast cooling makes tiny crystals." },
      { q: "Limestone is changed by heat and pressure. What rock forms?", choices: ["Basalt", "Marble", "Sandstone"], answer: 1, why: "Marble is metamorphic rock that forms from limestone.", hint: "Look at the metamorphic rocks." },
      { q: "Quartz is 7 and calcite is 3 on the Mohs scale. Which scratches which?", choices: ["Calcite scratches quartz", "Quartz scratches calcite", "Neither"], answer: 1, why: "The harder mineral scratches the softer one.", hint: "Higher number means harder." }
    ],
    oceans: [
      { q: "In which zone is there enough sunlight for algae to make food?", choices: ["Sunlight zone", "Midnight zone", "Hadal zone"], answer: 0, why: "Only the top layer, about 200 meters, gets enough light.", hint: "The name is a clue!" },
      { q: "Deep-sea anglerfish glow. Where does the light come from?", choices: ["Sunlight bouncing off them", "A chemical reaction in their bodies", "Volcanoes"], answer: 1, why: "That's bioluminescence: light made by living things.", hint: "No sunlight reaches that deep." },
      { q: "Kelp looks like a plant. What is it really?", choices: ["A kind of coral", "A large brown algae", "A sea animal"], answer: 1, why: "Kelp is a large brown algae.", hint: "It needs sunlight, like plants, but isn't one." }
    ],
    plants: [
      { q: "Which plant makes spores instead of seeds?", choices: ["Pine", "Fern", "Garden pea"], answer: 1, why: "Ferns reproduce with spores.", hint: "Pines have cones; peas have pods." },
      { q: "Where are a pine tree's seeds?", choices: ["Inside fruits", "On cones", "In the roots"], answer: 1, why: "Conifers make seeds on cones, not inside fruits.", hint: "Think of a pinecone." },
      { q: "In a pea plant, what are the peas?", choices: ["Seeds", "Leaves", "Flowers"], answer: 0, why: "Each pea is a seed inside the pod (fruit).", hint: "What could you plant to grow a new pea plant?" }
    ]
  };
})();
