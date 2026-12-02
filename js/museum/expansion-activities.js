(function () {
  "use strict";
  const activities = window.MuseumActivities;
  const checks = window.MuseumChecks;
  const specimens = "../../images/science/museum/specimens/";
  const el = (tag, className, text) => window.MuseumUI.el(tag, className, text);

  function intro(box, title, prompt) {
    box.append(el("h3", "", title), el("p", "mu-act-intro", prompt));
  }
  function button(text, action) {
    const control = el("button", "btn", text);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }
  function field(text, input, controls) {
    const label = el("label");
    label.append(el("span", "", text), input);
    controls.append(label);
    return input;
  }
  function select(text, options, controls) {
    const input = el("select", "museum-input");
    options.forEach(([key, label]) => input.append(new Option(label, key)));
    return field(text, input, controls);
  }
  function range(text, min, max, value, controls) {
    const input = el("input");
    input.type = "range";
    Object.assign(input, { min, max, value });
    return field(text, input, controls);
  }
  function output(box, className = "museum-observation") {
    const message = el("p", className);
    message.setAttribute("role", "status");
    box.append(message);
    return message;
  }
  function source(box, id) { box.append(window.MuseumUI.sourceLinks([id])); }

  activities.insects = (box) => {
    intro(box, "Examine a honey bee wing", "Find the veins in a micrograph, then use legs and antennae to classify a specimen.");
    const selectRow = el("div", "museum-activity-controls");
    const image = el("img", "museum-swatch");
    image.alt = "Honey bee wing with a network of dark veins crossing the clear membrane";
    image.src = specimens + "slide-wing.jpg";
    image.loading = "lazy";
    const view = el("div", "museum-magnifier");
    view.append(image);
    const caption = el("a", "", "Wing micrograph by Josef Reischig, CC BY-SA 3.0");
    caption.href = "https://commons.wikimedia.org/wiki/File:Insect_wing_(250_06)_Honeybee_(Apis_mellifera)_wing.jpg";
    const inspect = select("Wing view", [["1", "Whole wing"], ["1.8", "Vein detail"]], selectRow);
    inspect.addEventListener("change", () => { image.style.transform = "scale(" + inspect.value + ")"; });
    box.append(view, caption, selectRow);
    const id = select("Classify a specimen with eight walking legs and no antennae", [["", "Choose a group"], ["insect", "Insect"], ["arachnid", "Arachnid"]], selectRow);
    const message = output(box);
    id.addEventListener("change", () => {
      message.textContent = { insect: "Check the leg count. An adult insect has six legs.", arachnid: "Arachnid. Eight walking legs and no antennae fit this group." }[id.value] || "";
    });
  };

  activities.birds = (box) => {
    intro(box, "Compare two wingspans", "Compare estimated adult measurements. A species can have a range of sizes.");
    const birds = {
      eagle: [203, "Bald eagle"], owl: [140, "Snowy owl"], hummingbird: [10, "Ruby-throated hummingbird"]
    };
    const options = Object.entries(birds).map(([id, item]) => [id, item[1]]);
    const controls = el("div", "museum-workbench museum-activity-controls");
    const first = select("First bird", options, controls);
    const second = select("Second bird", options, controls);
    second.value = "hummingbird";
    box.append(controls);
    const chart = el("div", "museum-bar-chart");
    box.append(chart);
    const result = output(box);
    function compare() {
      chart.replaceChildren();
      [first, second].forEach(({ value }) => {
        const [size, name] = birds[value];
        const meter = el("meter");
        meter.min = 0; meter.max = 210; meter.value = size;
        const label = el("p", "", name + " · about " + size + " cm");
        meter.setAttribute("aria-label", label.textContent);
        chart.append(label, meter);
      });
      const difference = Math.abs(birds[first.value][0] - birds[second.value][0]);
      result.textContent = "Difference in this comparison: " + difference + " cm.";
    }
    controls.addEventListener("change", compare);
    compare();
  };

  activities.fossils = (box) => {
    intro(box, "Examine evidence in the fossil case", "Switch specimens, magnify the illustration, and describe an identifying feature.");
    const records = {
      ammonite: ["Ammonite", "Look for a spiral shell with successive chambers."],
      trilobite: ["Trilobite", "Look for a head shield and repeated body segments."]
    };
    const controls = el("div", "museum-workbench museum-activity-controls");
    const selector = select("Specimen", Object.entries(records).map(([key, item]) => [key, item[0]]), controls);
    const zoom = select("View", [["1", "Full image"], ["1.7", "Magnified"]], controls);
    const photo = el("img", "museum-swatch");
    photo.loading = "lazy";
    const caseView = el("div", "museum-magnifier");
    caseView.append(photo);
    box.append(controls, caseView);
    const cue = output(box);
    function inspect() {
      const record = records[selector.value];
      photo.src = specimens + selector.value + ".jpg";
      photo.alt = "Gallery illustration of a " + record[0].toLowerCase();
      photo.style.transform = "scale(" + zoom.value + ")";
      cue.textContent = record[1];
    }
    controls.addEventListener("change", inspect);
    inspect();
    const link = el("a", "btn", "Visit the Virtual Dig Kit");
    link.href = "dig.html";
    box.append(link);
  };

  const slides = {
    onion: ["Onion epidermis", "Find the dividing lines between neighboring cells.", "Onion_epidermis.jpg", "SaraKasa · CC BY 4.0"],
    leaf: ["Elodea leaf", "Look for green chloroplasts inside the cell boundaries.", "Chloroplasts_-_Microscopic_view_of_Elodea_canadensis.jpg", "Juan Carlos Fonseca Mata · CC BY-SA 4.0"],
    pollen: ["Lily pollen", "Compare the outlines of several grains.", "Flower_pollen_02.jpg", "Elatadi · CC BY-SA 4.0"],
    hair: ["Human hair", "Follow the edges of the hair shaft.", "Человеческий_волос_под_микроскопом.jpg", "Чуликова · CC BY 4.0"],
    fiber: ["Cotton fiber", "Look for twists in this scanning electron micrograph.", "CSIRO_ScienceImage_8114_Cotton_fibre.jpg", "CSIRO · CC BY 3.0"],
    wing: ["Honey bee wing", "Follow a vein until it meets another vein.", "Insect_wing_(250_06)_Honeybee_(Apis_mellifera)_wing.jpg", "Josef Reischig · CC BY-SA 3.0"],
    pond: ["Pond-water paramecium", "Look for the outline of one whole organism.", "Paramecium_Bursaria.jpg", "Cucumberkvp · Public domain"],
    blood: ["Prepared blood film", "Find the many pale pink red blood cells. Compare their size with any dark-stained cells you can find."],
    salt: ["Table salt crystals", "Look for straight edges and corners.", "Table_salt_under_a_microscope.jpg", "Gustamons · CC0"],
    sugar: ["Sugar crystals", "Compare the edges and shapes with the table salt sample.", "Sugar_crystals_under_a_microscope_1.jpg", "Gustamons · CC0"]
  };
  activities.microscope = (box) => {
    intro(box, "Prepared slide workbench", "Choose and place a slide. Focus, light, and digital crops simulate microscope controls. The original photographs come from different instruments and scales.");
    const bench = el("div", "museum-workbench");
    const controls = el("div", "museum-activity-controls");
    const choice = select("Prepared slide", Object.entries(slides).map(([id, slide]) => [id, slide[0]]), controls);
    const lens = select("Magnification view", [["1", "Overview"], ["1.45", "Medium crop"], ["2.1", "Detail crop"]], controls);
    const focus = range("Focus", 0, 100, 25, controls);
    const light = range("Illumination", 10, 100, 68, controls);
    const note = el("textarea", "museum-input");
    note.rows = 3; note.maxLength = 700;
    const figure = el("figure");
    const scope = el("div", "museum-scope");
    const image = el("img");
    image.hidden = true;
    scope.append(image);
    const credit = el("a");
    const caption = el("figcaption");
    figure.append(scope, caption);
    bench.append(controls, figure);
    box.append(bench);
    const cue = output(box);
    let loaded = "";
    function display() {
      if (!loaded) return;
      image.style.filter = "brightness(" + Number(light.value) / 70 + ") blur(" + Math.abs(Number(focus.value) - 62) / 10 + "px)";
      image.style.transform = "scale(" + Math.min(Number(lens.value), loaded === "pond" ? 1.7 : 2.1) + ")";
    }
    controls.append(button("Place slide", () => {
      loaded = choice.value;
      const [name, hint, file, author] = slides[loaded];
      const blood = loaded === "blood" && window.MuseumUI.photos["blood-cells"];
      if (blood) {
        const photograph = window.MuseumUI.photoImage(blood);
        image.alt = photograph.alt;
        image.src = photograph.src;
        caption.replaceChildren(window.MuseumUI.photoCredit(blood));
      } else {
        image.alt = "Micrograph of " + name.toLowerCase();
        image.src = specimens + "slide-" + loaded + ".jpg";
        credit.href = "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(file);
        credit.textContent = "Image credit: " + author;
        caption.replaceChildren(credit);
      }
      image.hidden = false;
      cue.textContent = name + " — " + hint;
      note.value = (window.MuseumProgress?.read().slideNotes || {})[loaded] || "";
      display();
    }));
    controls.addEventListener("input", display);
    field("Observation for the slide on the stage", note, controls);
    const status = output(box);
    controls.append(button("Save observation", () => {
      if (!loaded) { status.textContent = "Place a slide first."; return; }
      const notes = window.MuseumProgress?.read().slideNotes || {};
      status.textContent = window.MuseumProgress?.save({ slideNotes: { ...notes, [loaded]: note.value.trim() } }) ?
        "Observation saved on this browser." : "Browser storage is unavailable.";
    }));
  };

  const originalDig = activities.dinosaurs;
  activities.dinosaurs = (box) => {
    intro(box, "Compare dinosaur lengths", "Compare approximate nose-to-tail lengths from the Natural History Museum’s dinosaur directory.");
    const choices = [
      ["1.8", "Velociraptor"], ["8", "Ankylosaurus"], ["14", "Spinosaurus"], ["22", "Brachiosaurus"]
    ];
    const controls = el("div", "museum-workbench museum-activity-controls");
    const first = select("First dinosaur", choices, controls);
    const second = select("Second dinosaur", choices, controls);
    second.value = "22";
    box.append(controls);
    const chart = el("div", "museum-bar-chart");
    box.append(chart);
    const message = output(box);
    function compare() {
      chart.replaceChildren();
      [first, second].forEach((entry) => {
        const label = el("p", "", entry.selectedOptions[0].label + " · about " + entry.value + " m");
        const meter = el("meter");
        meter.min = 0; meter.max = 22; meter.value = Number(entry.value);
        meter.setAttribute("aria-label", label.textContent);
        chart.append(label, meter);
      });
      message.textContent = "Difference in this comparison: " + Number(Math.abs(Number(first.value) - Number(second.value)).toFixed(1)) + " m.";
    }
    controls.addEventListener("change", compare);
    compare();

    intro(box, "Inspect a skull illustration", "Look at the teeth and the openings in the skull in the approved excavation artwork.");
    const inspect = el("div", "museum-activity-controls");
    const zoom = select("Skull view", [["1", "Whole fragment"], ["1.8", "Tooth detail"]], inspect);
    const image = el("img", "museum-swatch");
    image.loading = "lazy";
    image.src = specimens + "dig-skull.jpg";
    image.alt = "Illustration of a partially exposed skull with a row of pointed teeth";
    const viewer = el("div", "museum-magnifier");
    viewer.append(image);
    inspect.addEventListener("change", () => { image.style.transform = "scale(" + zoom.value + ")"; });
    box.append(inspect, viewer);
    originalDig(box);
  };

  const labelPlant = activities.plants;
  activities.plants = (box, sources) => {
    intro(box, "Pea growth station", "Test how water and light affect an illustrated classroom model. Days and measurements are simulated.");
    const controls = el("div", "museum-workbench museum-activity-controls");
    const water = select("Soil moisture", [["dry", "Dry"], ["moist", "Moist"], ["soaked", "Waterlogged"]], controls);
    const light = select("Light after germination", [["low", "Low light"], ["adequate", "Plenty of light"]], controls);
    water.value = "moist"; light.value = "adequate";
    box.append(controls);
    const view = el("div", "museum-pea-model");
    view.setAttribute("role", "img");
    view.append(el("div", "museum-pea-stem"), el("div", "museum-pea-root"));
    box.append(view);
    const log = el("ol", "museum-plant-log");
    const message = output(box);
    let day = 0, height = 0, roots = 0, planted = false;
    const tools = el("div", "mu-btn-row");
    const advance = button("Advance one day", () => {
      day++;
      if (water.value === "moist") roots = Math.min(8, roots + 1);
      if (roots >= 3) {
        if (water.value === "moist") height += light.value === "adequate" ? 1.6 : 0.6;
        if (water.value === "soaked") height = Math.max(0, height - 0.3);
      }
      const note = water.value === "dry" ? " Dry soil slows growth." : water.value === "soaked" ? " Saturated soil limits oxygen around the roots." : height > 0 && light.value === "low" ? " Light is limited." : "";
      message.textContent = "Day " + day + " · " + (roots ? "Root length " + roots + " cm · " : "No visible roots · ") + "Shoot height " + height.toFixed(1) + " cm." + note;
      updatePicture();
      if (day >= 14) advance.disabled = true;
    });
    function updatePicture() {
      view.setAttribute("aria-label", planted ? "Illustrated soil cross-section. " + message.textContent : "Illustrated soil cross-section ready for planting.");
      view.style.setProperty("--root-length", roots * 5 + "px");
      view.style.setProperty("--stem-length", Math.min(98, height * 4) + "px");
    }
    tools.append(button("Plant a seed", () => {
      day = 0; height = 0; roots = 0; planted = true;
      log.replaceChildren();
      message.textContent = "Day 0 · Seed planted. Choose conditions and advance a day.";
      advance.disabled = false; record.disabled = false; updatePicture();
    }), advance);
    const record = button("Record height", () => { log.append(el("li", "", "Day " + day + " · " + height.toFixed(1) + " cm")); });
    tools.append(record);
    advance.disabled = true; record.disabled = true;
    box.append(tools, log);
    updatePicture();
    labelPlant(box, sources);
  };

  activities["physical-science"] = (box) => {
    intro(box, "Test a pendulum", "Change one variable and compare the time for one full swing. The model assumes a small release angle and negligible friction.");
    const controls = el("div", "museum-workbench museum-activity-controls");
    const lengths = select("String length", [["0.25", "0.25 m"], ["0.5", "0.50 m"], ["1", "1.00 m"], ["1.5", "1.50 m"]], controls);
    const mass = select("Bob mass", [["100", "100 g"], ["250", "250 g"], ["400", "400 g"]], controls);
    box.append(controls);
    const message = output(box);
    const stage = el("div", "museum-pendulum");
    const rod = el("div");
    stage.setAttribute("aria-hidden", "true");
    stage.append(rod); box.append(stage);
    let animation;
    const tools = el("div", "mu-btn-row");
    tools.append(button("Release pendulum", () => {
      const period = 2 * Math.PI * Math.sqrt(Number(lengths.value) / 9.81);
      message.textContent = "Period: " + period.toFixed(2) + " seconds. String: " + Number(lengths.value).toFixed(2) + " m. Bob: " + mass.value + " g.";
      rod.style.height = (34 + Number(lengths.value) * 54) + "px";
      animation?.cancel();
      if (!document.documentElement.hasAttribute("data-museum-static") && rod.animate) {
        animation = rod.animate([{ transform: "rotate(12deg)" }, { transform: "rotate(-12deg)" }, { transform: "rotate(12deg)" }],
          { duration: period * 1000, iterations: 3, easing: "ease-in-out" });
      }
    }), button("Stop motion", () => animation?.cancel()));
    box.append(tools);
    source(box, "openstax-pendulum");
  };

  activities.cheeto = (box) => {
    intro(box, "Habitat observation", "Explore how a classroom habitat gives a leopard gecko choices. An adult manages care and feeding.");
    const options = {
      hide: ["Shelter", "A gecko can move into a hide when it needs cover."],
      warm: ["Warm and cool areas", "Access to different temperatures lets a gecko move to an area that suits it."],
      water: ["Water dish", "Water is a habitat resource to check during classroom care observations."],
      food: ["Feeding observation", "Leopard geckos are insect eaters. Observe feeding from outside the enclosure when the adult caretaker leads the activity."]
    };
    const row = el("div", "mu-btn-row");
    box.append(row);
    const message = output(box);
    Object.values(options).forEach(([label, description]) => row.append(button(label, () => { message.textContent = description; })));
    source(box, "sdz-leopard-gecko");
  };

  Object.assign(checks, {
    insects: [{ q: "Which feature belongs to an adult insect?", choices: ["Eight walking legs", "Six legs attached to the thorax"], answer: 1, why: "The three pairs of legs attach to the thorax.", hint: "Think of the middle body region." }],
    birds: [{ q: "Which bird uses its wings as flippers while swimming?", choices: ["Emperor penguin", "Bald eagle"], answer: 0, why: "Penguin flippers propel the bird under water.", hint: "Look for a bird adapted to diving." }],
    fossils: [{ q: "Which item records an activity?", choices: ["A fossil shell", "A fossil footprint"], answer: 1, why: "A footprint records movement and is a trace fossil.", hint: "Think about evidence of movement." }],
    microscope: [{ q: "Which adjustment helps when a bright image is blurry?", choices: ["Focus", "Illumination"], answer: 0, why: "Focus changes the sharpness of the view.", hint: "The image already has enough light." }],
    "physical-science": [{ q: "What happens to the period when the pendulum string is made longer?", choices: ["It increases", "It decreases"], answer: 0, why: "A longer string produces a slower swing.", hint: "Test two lengths with the same mass." }],
    cheeto: [{ q: "Which habitat feature gives a gecko somewhere to retreat?", choices: ["A hide", "An open viewing window"], answer: 0, why: "A hide gives the gecko cover.", hint: "Look for shelter." }]
  });
})();
