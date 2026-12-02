(function () {
  "use strict";
  const { specimens, sites } = window.DigCatalog;
  const state = window.DigState;
  const el = (tag, className, text) => window.MuseumUI.el(tag, className, text);
  const note = (text) => el("p", "dig-empty", text);

  function action(text, callback) {
    const button = el("button", "dig-action", text);
    button.type = "button";
    button.addEventListener("click", callback);
    return button;
  }
  function labeled(label, control) {
    const field = el("label", "dig-field");
    field.append(el("span", "", label), control);
    return field;
  }
  function fossilImage(specimen, identified) {
    const img = el("img");
    img.src = specimen.image;
    img.alt = identified ? "Teaching illustration of " + specimen.name.toLowerCase() : "Teaching illustration of the unidentified specimen";
    img.loading = "lazy";
    return img;
  }
  function reference(specimen) {
    const a = el("a", "", specimen.source[0]);
    a.href = specimen.source[1];
    return a;
  }
  function status() {
    const p = el("p", "dig-status");
    p.setAttribute("role", "status");
    return p;
  }

  const mounts = [
    ["skull", "Upper skull", "The skull sits at the front, above the jaw.", 0],
    ["jaw", "Lower jaw", "The toothed edge joins the underside of the skull.", 0],
    ["vertebra", "Spine", "The cord opening belongs along the back. Turn the piece a quarter turn.", 90],
    ["femur", "Hindlimb", "The femur connects to the hip. Turn the shaft down toward the foot.", 90]
  ];
  let selectedLab;
  let selectedPiece;
  let angle = 0;

  function renderJournal(key) {
    const log = document.getElementById("dig-find-log");
    const records = Object.entries(state.read().records).filter(([, entry]) => entry.site === key);
    if (!records.length) {
      log.replaceChildren(note("Your survey records appear here as specimens emerge."));
      return;
    }
    log.replaceChildren(...records.map(([id, record]) => {
      const specimen = specimens[record.specimen];
      const row = el("article", "dig-record");
      row.append(fossilImage(specimen, record.identified));
      const text = el("div");
      text.append(el("strong", "", record.identified ? specimen.name : "Unidentified specimen " + record.number));
      text.append(el("p", "", record.grid + " · " + (record.prepared ? "On display" : record.collected ? "In preparation" : (record.exposure || 0) + "% exposed in the tray") +
        (record.measurement ? " · " + record.measurement + " cm simulated" : "")));
      text.append(el("p", "", specimen.clue));
      if (record.collected) {
        const link = el("a", "", "Open at the preparation bench");
        link.href = "#preparation";
        link.addEventListener("click", () => {
          selectedLab = id;
          renderLab(key);
        });
        text.append(link);
      }
      row.append(text);
      return row;
    }));
  }

  function renderLab(key) {
    const lab = document.getElementById("dig-lab");
    const entries = Object.entries(state.read().records).filter(([, record]) => record.collected);
    if (!entries.length) {
      lab.replaceChildren(note("Collect a specimen at a field site to unlock work at this bench."));
      return;
    }
    if (!entries.some(([id]) => id === selectedLab)) selectedLab = entries[0][0];
    const options = el("select", "museum-input");
    entries.forEach(([id, record]) => options.append(new Option(record.number + " · " +
      (record.identified ? specimens[record.specimen].name : sites[record.site].name), id)));
    options.value = selectedLab;
    options.addEventListener("change", () => {
      selectedLab = options.value;
      renderLab(key);
      document.getElementById("dig-lab-pick").focus();
    });
    options.id = "dig-lab-pick";
    const recordId = selectedLab;
    let record = state.read().records[recordId];
    const fossil = specimens[record.specimen];
    const controls = el("div", "dig-lab-controls");
    controls.append(labeled("Specimen on the bench", options));
    const tools = el("div", "dig-lab-tools");
    const bench = el("figure", "dig-specimen-bench");
    const picture = fossilImage(fossil, record.identified);
    const caption = el("figcaption");
    const dust = el("div", "dig-lab-dust");
    dust.setAttribute("aria-hidden", "true");
    const specimenStage = el("div", "dig-specimen-stage");
    specimenStage.append(picture, dust);
    bench.append(specimenStage, caption);
    const message = status();
    const clue = el("p", "dig-clue", fossil.clue);
    const result = el("p", "dig-significance");
    const dustMeter = el("progress", "dig-lab-progress");
    dustMeter.max = 100;
    dustMeter.setAttribute("aria-label", "Lab cleaning progress");

    function save(changes) {
      record = state.setRecord(recordId, changes);
      paint();
      renderJournal(key);
      renderAssembly();
      renderCollection();
    }
    let inspecting = false;
    const brush = action("Brush the specimen", () => clean(25));
    const magnify = action("Magnify specimen", () => {
      inspecting = !inspecting;
      specImageZoom();
      message.textContent = inspecting ? "Magnified view. " + fossil.clue : "Full specimen view.";
    });
    magnify.setAttribute("aria-pressed", "false");
    function specImageZoom() {
      specimenStage.classList.toggle("is-magnified", inspecting);
      magnify.setAttribute("aria-pressed", String(inspecting));
    }
    const ruler = action("Measure specimen", () => {
      if (record.labDust > 50) { message.textContent = "Clean more dust so you can see both ends."; return; }
      save({ measurement: fossil.cm });
      message.textContent = "Recorded " + fossil.cm + " cm. This measurement belongs to the simulation.";
    });
    tools.append(brush, magnify, ruler);
    const identify = el("select", "museum-input");
    identify.append(new Option("Choose an identification", ""), ...fossil.choices.map((choice) => new Option(choice)));
    identify.value = record.identified ? fossil.name : "";
    const check = action("Check identification", () => {
      if (record.labDust > 50) { message.textContent = "Clear more dust, then compare with the reference."; return; }
      if (!identify.value) { message.textContent = "Choose the identification that best fits the evidence."; return; }
      if (identify.value !== fossil.name) { message.textContent = "Look again at this clue. " + fossil.clue; return; }
      save({ identified: true });
      message.textContent = "Identification confirmed. " + fossil.significance;
    });
    const display = action("Add to My Museum Collection", () => {
      if (record.labDust > 0 || !record.identified || !record.measurement) {
        message.textContent = "Finish cleaning, record a measurement, and confirm the identification first.";
        return;
      }
      save({ prepared: true });
      message.textContent = fossil.name + " is on display in My Museum Collection.";
    });
    const observation = el("textarea", "museum-input");
    observation.rows = 2;
    observation.maxLength = 500;
    observation.value = record.observation || "";
    const saveNote = action("Save specimen observation", () => {
      save({ observation: observation.value.trim() });
      message.textContent = state.usesTemporaryStorage() ? "Note recorded for this visit." : "Specimen observation saved.";
    });

    function clean(amount) {
      const remaining = Math.max(0, (record.labDust ?? 100) - amount);
      if (remaining === record.labDust) return;
      save({ labDust: remaining });
      message.textContent = remaining ? remaining + "% lab dust remains." : "The specimen is clean and ready for measurement and identification.";
    }
    let lastX;
    specimenStage.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      lastX = event.clientX;
      specimenStage.setPointerCapture(event.pointerId);
      clean(10);
    });
    specimenStage.addEventListener("pointermove", (event) => {
      if (lastX === undefined || Math.abs(event.clientX-lastX) < 22) return;
      lastX = event.clientX;
      clean(10);
    });
    ["pointerup","pointercancel","lostpointercapture"].forEach((type) => specimenStage.addEventListener(type, () => { lastX = undefined; }));

    function paint() {
      const remaining = record.labDust ?? 100;
      dust.style.opacity = String(remaining/100*.83);
      brush.disabled = remaining === 0;
      check.disabled = Boolean(record.identified);
      display.disabled = Boolean(record.prepared);
      dustMeter.value = 100-remaining;
      result.textContent = record.identified ? fossil.significance : "";
      picture.alt = record.identified ? "Teaching illustration of " + fossil.name.toLowerCase() : "Teaching illustration of the unidentified specimen";
      caption.textContent = record.number + " · " + record.grid + " · " +
        (record.measurement ? record.measurement + " cm simulated" : "Measurement pending");
    }
    const method = el("a", "", "How museums prepare fossils");
    method.href = "https://naturalhistory.si.edu/education/teaching-resources/paleontology/fossil-preparation-field-museum";
    controls.append(tools, dustMeter, clue, reference(fossil), method, labeled("Identification", identify), check, result,
      labeled("Specimen observation", observation), saveNote, display, message);
    lab.replaceChildren(bench, controls);
    paint();
  }

  function renderAssembly(feedback = "", focusSelector) {
    const root = document.getElementById("dig-assembly");
    const saved = state.read();
    const placed = saved.assembly.tyrannosaurus || {};
    const prepared = new Set(Object.values(saved.records).filter((r) => r.prepared).map((r) => r.specimen));
    const finished = mounts.every(([id]) => placed[id]);
    const arranged = mounts.filter(([id]) => placed[id]).length;
    if (finished) {
      const done = el("figure", "dig-mounted");
      const picture = el("img");
      picture.src = "../../images/science/museum/environments/dinosaurs.jpg";
      picture.alt = "Illustration of a mounted Tyrannosaurus skeleton in the museum’s dinosaur gallery";
      picture.loading = "lazy";
      done.append(picture, el("figcaption", "", "Tyrannosaurus teaching mount complete. The display illustrates the anatomy represented by the four reference pieces."));
      root.replaceChildren(done);
      return;
    }
    const available = mounts.filter(([id]) => prepared.has(id) && !placed[id]);
    if (!available.some(([id]) => id === selectedPiece)) { selectedPiece = available[0]?.[0]; angle = 0; }
    const wrapper = el("div", "dig-assembly-tools");
    const choices = el("div", "dig-assembly-pieces");
    const selectionStatus = status();
    function select(id) {
      selectedPiece = id;
      angle = 0;
      renderAssembly("", '[data-piece="' + id + '"]');
    }
    available.forEach(([id, name]) => {
      const button = action(name, () => select(id));
      button.dataset.piece = id;
      button.draggable = true;
      button.setAttribute("aria-pressed", String(id === selectedPiece));
      button.addEventListener("dragstart", (event) => {
        if (selectedPiece !== id) { selectedPiece = id; angle = 0; }
        event.dataTransfer.setData("text/plain", id);
        event.dataTransfer.effectAllowed = "move";
      });
      choices.append(button);
    });
    const rotate = action("Rotate piece 90°", () => {
      angle = (angle+90)%360;
      renderAssembly("", "[data-rotate]");
    });
    rotate.dataset.rotate = "";
    rotate.disabled = !selectedPiece;
    selectionStatus.textContent = feedback || (selectedPiece ? specimens[selectedPiece].name + " · " + angle + "°" : "Prepare a skull, lower jaw, vertebra, and femur to unlock the matching pieces.");
    wrapper.append(el("p", "", arranged + " of 4 pieces mounted."), choices, rotate);
    if (selectedPiece) {
      const preview = el("div", "dig-piece-preview");
      const picture = fossilImage(specimens[selectedPiece], true);
      const baseAngle = ["vertebra", "femur"].includes(selectedPiece) ? -90 : 0;
      picture.style.transform = "rotate(" + (angle + baseAngle) + "deg)";
      preview.append(picture);
      wrapper.append(preview);
    }
    wrapper.append(selectionStatus);
    const mapping = el("div", "dig-assembly-map");
    const silhouette = el("img", "dig-reference-skeleton");
    silhouette.src = "../../images/science/museum/environments/dinosaurs.jpg";
    silhouette.alt = "";
    silhouette.loading = "lazy";
    mapping.append(silhouette);
    mounts.forEach(([id, name, clue, rotation]) => {
      function place() {
        if (placed[id]) return;
        if (selectedPiece !== id) { selectionStatus.textContent = "Choose the piece that matches " + name.toLowerCase() + ". " + clue; return; }
        if (angle !== rotation) { selectionStatus.textContent = "Adjust the angle to " + rotation + "°. " + clue; return; }
        state.update((data) => { data.assembly.tyrannosaurus = { ...data.assembly.tyrannosaurus, [id]: true }; });
        renderAssembly(name + " mounted.", "[data-slot]:not([disabled])");
        renderCollection();
      }
      const slot = action(placed[id] ? name + " mounted" : "Place at " + name.toLowerCase(), place);
      slot.dataset.slot = id;
      slot.disabled = Boolean(placed[id]);
      if (placed[id]) slot.prepend(fossilImage(specimens[id], true));
      slot.addEventListener("dragover", (event) => event.preventDefault());
      slot.addEventListener("drop", (event) => {
        event.preventDefault();
        if (prepared.has(event.dataTransfer.getData("text/plain"))) place();
      });
      mapping.append(slot);
    });
    root.replaceChildren(wrapper, mapping);
    if (focusSelector) root.querySelector(focusSelector)?.focus();
  }

  function renderCollection() {
    const area = document.getElementById("dig-collection");
    const progress = window.MuseumProgress.read();
    const data = state.read();
    const records = Object.values(data.records);
    const prepared = records.filter((record) => record.prepared);
    const distinct = new Set(prepared.map((record) => record.specimen));
    const finished = mounts.every(([id]) => data.assembly.tyrannosaurus?.[id]);
    const exhibition = el("div", "dig-display-cases");
    if (!prepared.length) exhibition.append(note("Your prepared specimens will fill the display cases."));
    prepared.forEach((record) => {
      const fossil = specimens[record.specimen];
      const card = el("article", "dig-display");
      card.append(fossilImage(fossil, true), el("h3", "", fossil.name),
        el("p", "", record.number + " · " + sites[record.site].name),
        el("p", "", fossil.type + " · " + record.measurement + " cm simulated"));
      if (record.observation) card.append(el("p", "", record.observation));
      exhibition.append(card);
    });
    if (finished) {
      const mount = el("article", "dig-display");
      const photo = el("img");
      photo.src = "../../images/science/museum/environments/dinosaurs.jpg";
      photo.alt = "Illustrated Tyrannosaurus gallery mount";
      photo.loading = "lazy";
      const link = el("a", "", "Tyrannosaurus teaching mount");
      link.href = "#reconstruction";
      const title = el("h3");
      title.append(link);
      mount.append(photo, title, el("p", "", "Four reference pieces assembled"));
      exhibition.append(mount);
    }
    const notes = Object.entries(progress.slideNotes || {}).filter(([, text]) => text);
    const observed = el("details", "dig-collection-notes");
    observed.append(el("summary", "", "Microscope observations (" + notes.length + ")"));
    const labels = { onion: "Onion epidermis", leaf: "Elodea leaf", pollen: "Lily pollen", hair: "Human hair", fiber: "Cotton fiber", wing: "Honey bee wing", pond: "Pond water", blood: "Prepared blood film", salt: "Table salt crystals", sugar: "Sugar crystals" };
    notes.forEach(([id,text]) => observed.append(el("p", "", (labels[id] || id) + " · " + text)));
    const checks = progress.wingChecks || {};
    const awardWings = [
      ["Ocean Explorer", "oceans"], ["Wildlife Researcher", "animals"], ["Insect Investigator", "insects"],
      ["Junior Botanist", "plants"], ["Geology Specialist", "geology"], ["Space Explorer", "space"]
    ];
    const achievementList = [
      ["First Fossil Discovery", records.some((entry) => entry.collected), "Lift and catalog your first specimen."],
      ["Careful Excavator", prepared.length > 0, "Clean, measure, and identify one fossil."],
      ["Fossil Investigator", distinct.size >= 5, "Prepare five different kinds of specimen."],
      ["Master Excavator", new Set(prepared.map((entry) => entry.site)).size >= 8, "Prepare specimens from all eight field sites."],
      ["Skeleton Architect", finished, "Assemble the Tyrannosaurus teaching mount."],
      ["Microscope Master", notes.length >= 3, "Record observations on three different slides."],
      ...awardWings.map(([title, wing]) => [title, Boolean(checks[wing]), "Complete the " + window.MUSEUM_WINGS.find((item) => item.id === wing).title + " check."])
    ];
    const achievements = el("ul", "dig-achievements");
    achievementList.forEach(([title, earned, description]) => {
      const award = el("li", earned ? "is-earned" : "");
      award.append(el("strong", "", title), el("span", "", (earned ? "Earned · " : "") + description));
      achievements.append(award);
    });
    area.replaceChildren(exhibition, observed, el("h3", "dig-award-heading", "Achievements"), achievements);
  }

  window.DigWorkshop = {
    render(key) {
      renderJournal(key);
      renderLab(key);
      renderAssembly();
      renderCollection();
    }
  };
})();
