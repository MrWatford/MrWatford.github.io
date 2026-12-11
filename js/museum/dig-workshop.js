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

  const mounts = {
    tyrannosaurus: {
      name: "Tyrannosaurus", image: "../../images/science/museum/environments/dinosaurs.jpg", mirror: true,
      pieces: [
        ["skull", "Upper skull", "The skull sits at the front, above the jaw.", 0, 12, 14],
        ["jaw", "Lower jaw", "The toothed edge joins the underside of the skull.", 0, 13, 42],
        ["vertebra", "Spine", "The cord opening belongs along the back.", 90, 54, 25],
        ["femur", "Hindlimb", "The femur connects to the hip.", 90, 56, 61]
      ]
    },
    triceratops: {
      name: "Triceratops", image: "../../images/science/museum/extension/mount-triceratops.jpg", site: "horned-ridge",
      pieces: [
        ["tri-frill", "Skull frill", "The broad shield sits behind the brow horns.", 0, 35, 14],
        ["tri-horn", "Brow horn", "The long horn sits above the eye, ahead of the frill.", 90, 10, 14],
        ["tri-beak", "Beak bone", "The beak belongs at the tip of the face.", 0, 4, 55],
        ["tri-jaw", "Cheek-tooth jaw", "The chewing teeth sit farther back than the beak.", 0, 29, 65]
      ]
    },
    stegosaurus: {
      name: "Stegosaurus", image: "../../images/science/museum/extension/mount-stegosaurus.jpg", site: "plate-quarry",
      pieces: [
        ["stego-skull", "Skull", "The narrow skull sits at the front, low to the ground.", 0, 6, 64],
        ["stego-plate", "Back plate", "The plate stands above the spine.", 90, 39, 16],
        ["stego-tail", "Tail vertebra", "The tail vertebra belongs along the tail behind the hips.", 0, 52, 51],
        ["stego-spike", "Tail spike", "The spike projects near the tail tip.", 90, 73, 30]
      ]
    }
  };
  /* where each gallery discovery lives now on the rebuilt wing pages (gallery card ids) */
  const galleryLinks = {
    "frog-webbing": "animals.html#animal-frog",
    "gecko-eye": "animals.html#animal-leopard-gecko",
    "pea-dispersal": "plants.html#garden-pea",
    "fern-sori": "plants.html#fern",
    "pumice-bubbles": "geology.html#pumice",
    "granite-grains": "geology.html#granite",
    "whale-breathing": "oceans.html#whale-exhibit",
    "octopus-arms": "oceans.html#octopus-exhibit"
  };
  const wingTitles = {
    oceans: "Aquatic Life", animals: "Animal Kingdom", insects: "Insects", plants: "Plants", geology: "Geology",
    space: "Space", microscope: "Microscope", birds: "Birds", dinosaurs: "Dinosaurs", fossils: "Fossils",
    "physical-science": "Physical Science"
  };
  let selectedMount = "tyrannosaurus";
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

  function renderLab(key, feedback = "") {
    const lab = document.getElementById("dig-lab");
    const fx = window.DigFX;
    const entries = Object.entries(state.read().records).filter(([, record]) => record.collected);
    if (!entries.length) {
      lab.replaceChildren(note("Collect a specimen at a field site to unlock work at this bench. Dig until a find glows gold, then lift it with the collection tool."));
      return;
    }
    if (!entries.some(([id]) => id === selectedLab)) {
      const unfinished = entries.find(([, r]) => !r.prepared);
      selectedLab = (unfinished || entries[0])[0];
    }
    const recordId = selectedLab;
    let record = state.read().records[recordId];
    const fossil = specimens[record.specimen];

    /* specimen tray: every collected find, tap to put it on the bench */
    const tray = el("div", "dig-lab-tray");
    tray.setAttribute("role", "group");
    tray.setAttribute("aria-label", "Specimens waiting at the bench");
    tray.id = "dig-lab-pick";
    entries.forEach(([id, r]) => {
      const b = el("button", "dig-lab-slot");
      b.type = "button";
      b.setAttribute("aria-pressed", String(id === recordId));
      const im = el("img"); im.src = specimens[r.specimen].image; im.alt = ""; im.loading = "lazy";
      const label = el("span", "", r.identified ? specimens[r.specimen].name : r.number);
      const badge = el("em", "", r.prepared ? "On display" : r.identified ? "Matched" : (r.labDust ?? 100) === 0 ? "Clean" : "Dusty");
      b.dataset.state = r.prepared ? "done" : "work";
      b.append(im, label, badge);
      b.addEventListener("click", () => {
        selectedLab = id;
        renderLab(key);
        document.querySelector('#dig-lab-pick [aria-pressed="true"]')?.focus();
      });
      tray.append(b);
    });

    const bench = el("figure", "dig-specimen-bench");
    const specimenStage = el("div", "dig-specimen-stage");
    const picture = fossilImage(fossil, record.identified);
    const dust = el("div", "dig-lab-dust");
    dust.setAttribute("aria-hidden", "true");
    const rulerPlaced = el("div", "dig-ruler-placed");
    rulerPlaced.setAttribute("aria-hidden", "true");
    for (let i = 0; i <= 10; i++) rulerPlaced.append(el("i"));
    const rulerLabel = el("b", "", fossil.cm + " cm");
    rulerPlaced.append(rulerLabel);
    const cardPlaced = el("div", "dig-card-placed");
    specimenStage.append(picture, dust, rulerPlaced, cardPlaced);
    const caption = el("figcaption");
    bench.append(specimenStage, caption);

    const dustMeter = el("div", "dig-meter");
    const dustFill = el("span");
    dustMeter.append(dustFill);
    dustMeter.setAttribute("role", "progressbar");
    dustMeter.setAttribute("aria-label", "Cleaning progress");
    dustMeter.setAttribute("aria-valuemin", "0");
    dustMeter.setAttribute("aria-valuemax", "100");

    /* hands-on tools: brush (drag on the specimen), ruler and field-guide card (drag onto the specimen) */
    const toolRow = el("div", "dig-lab-tools");
    const brush = el("button", "dig-tool-chip", "🖌️ Brush");
    brush.type = "button";
    brush.title = "Drag across the specimen to brush it, or press to brush once.";
    const ruler = el("button", "dig-tool-chip dig-drag", "📏 Ruler");
    ruler.type = "button";
    ruler.title = "Drag the ruler onto the specimen (or press it) to measure.";
    const card = el("button", "dig-tool-chip dig-drag dig-guide-card");
    card.type = "button";
    const cardImg = el("img"); cardImg.src = fossil.image; cardImg.alt = "";
    card.append(cardImg, el("span", "", "🗂️ Field guide card"));
    card.title = "Drag the reference card beside the specimen (or press it) to compare.";
    const magnify = el("button", "dig-tool-chip", "🔍 Magnify");
    magnify.type = "button";
    magnify.setAttribute("aria-pressed", "false");
    toolRow.append(brush, ruler, card, magnify);

    const steps = el("ol", "dive-goals dig-steps");
    const stepItems = [
      ["clean", "Brush away the lab dust"],
      ["measure", "Lay the ruler along the specimen"],
      ["match", "Line it up with the field guide card"],
      ["display", "Put it on display"]
    ].map(([id, text]) => {
      const li = el("li");
      li.dataset.step = id;
      li.append(el("span", "dive-goal-mark"), el("span", "", text));
      steps.append(li);
      return li;
    });
    const clue = el("p", "dig-clue");
    clue.append(el("strong", "", "Look for: "), fossil.clue);
    const result = el("p", "dig-significance");
    const message = status();
    message.textContent = feedback;
    const resetPrep = action("Reset this preparation", () => {
      if (!window.confirm("Prepare this specimen again? Cleaning, measuring, matching, and display will start over. Your notes and mounted pieces are kept.")) return;
      save({ labDust: 100, measurement: null, identified: false, prepared: false });
      renderLab(key, "Preparation reset. Start by brushing away the dust.");
      document.getElementById("dig-prep-reset").focus();
    });
    resetPrep.id = "dig-prep-reset";
    const display = action("🏛️ Put it on display", () => {
      if (record.prepared) return;
      if ((record.labDust ?? 100) > 0 || !record.identified || !record.measurement) {
        fx.say(specimenStage, "Almost! Finish cleaning, measuring, and matching first.", 3000);
        return;
      }
      save({ prepared: true });
      fx.flash(specimenStage);
      fx.beep("finish");
      fx.toast(specimenStage, { image: fossil.image, kicker: "New display", title: fossil.name, text: "Labeled and placed in My Museum Collection.", stamp: true }, 4200);
      fx.say(specimenStage, nextLine(), 5200);
      message.textContent = fossil.name + " is on display in My Museum Collection.";
      setTimeout(() => renderLab(key), 1800);
    });
    display.classList.add("dig-display-btn");
    const observation = el("textarea", "museum-input");
    observation.rows = 2;
    observation.maxLength = 500;
    observation.value = record.observation || "";
    const saveNote = action("Save my notes", () => {
      save({ observation: observation.value.trim() });
      message.textContent = state.usesTemporaryStorage() ? "Notes kept for this visit." : "Notes saved with the specimen.";
    });
    saveNote.classList.add("dig-small");

    function nextLine() {
      const left = Object.values(state.read().records).filter((r) => r.collected && !r.prepared).length;
      return left ? "Beautiful work! " + left + " more specimen" + (left > 1 ? "s are" : " is") + " waiting in the tray." :
        "Every specimen is on display! Check the teaching mounts and your collection below.";
    }
    function save(changes) {
      record = state.setRecord(recordId, changes);
      paint();
      renderJournal(key);
      renderAssembly();
      renderCollection();
    }
    function clean(amount, at) {
      const before = record.labDust ?? 100;
      const remaining = Math.max(0, before - amount);
      if (remaining === before) return;
      if (at) fx.puff(specimenStage, at.x, at.y, "#d8b98a", 4);
      fx.scrape(900, "brush");
      save({ labDust: remaining });
      if (!remaining) {
        fx.beep("ready");
        specimenStage.classList.remove("is-shine"); void specimenStage.offsetWidth; specimenStage.classList.add("is-shine");
        fx.say(specimenStage, "Squeaky clean! Now lay the ruler along it.", 3600);
        message.textContent = "The specimen is clean.";
      } else if (before > 50 && remaining <= 50) {
        fx.say(specimenStage, "Halfway there. I can see the surface texture now!", 2600);
      }
    }
    function measure() {
      if (record.measurement) { fx.say(specimenStage, "Already measured: " + fossil.cm + " cm.", 2200); return; }
      if ((record.labDust ?? 100) > 50) { fx.beep("nope"); fx.say(specimenStage, "Too much dust to see both ends. Brush some more first.", 3000); return; }
      save({ measurement: fossil.cm });
      fx.beep("measure");
      rulerPlaced.classList.add("is-new");
      message.textContent = "Measured " + fossil.cm + " cm from end to end (a simulated measurement).";
      fx.say(specimenStage, fossil.cm + " centimeters long! Write that on the label. Next, line it up with the field guide card.", 4200);
    }
    function match() {
      if (record.identified) { fx.say(specimenStage, "This one is already matched: " + fossil.name + ".", 2200); return; }
      if ((record.labDust ?? 100) > 50) { fx.beep("nope"); fx.say(specimenStage, "Clean off more dust so you can compare the shapes.", 3000); return; }
      save({ identified: true });
      fx.beep("match");
      fx.flash(specimenStage);
      cardPlaced.classList.add("is-new");
      message.textContent = "It's a match. This is a " + fossil.name.toLowerCase() + ".";
      fx.toast(specimenStage, { image: fossil.image, kicker: "It's a match", title: fossil.name, text: fossil.type + "." }, 3600);
      fx.say(specimenStage, "The shapes line up! " + fossil.significance, 6000);
    }

    /* brushing by dragging across the specimen */
    let last = null;
    function local(e) { const r = specimenStage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    specimenStage.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      last = { x: event.clientX, y: event.clientY };
      specimenStage.setPointerCapture(event.pointerId);
      clean(4, local(event));
    });
    specimenStage.addEventListener("pointermove", (event) => {
      if (!last || Math.hypot(event.clientX - last.x, event.clientY - last.y) < 12) return;
      last = { x: event.clientX, y: event.clientY };
      clean(5, local(event));
    });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((type) => specimenStage.addEventListener(type, () => { last = null; }));
    brush.addEventListener("click", () => {
      const r = specimenStage.getBoundingClientRect();
      clean(20, { x: r.width * (.35 + Math.random() * .3), y: r.height * (.35 + Math.random() * .3) });
    });
    function overStage(rect) {
      const s = specimenStage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      return cx > s.left && cx < s.right && cy > s.top && cy < s.bottom;
    }
    function dropTool(node, run, missText) {
      fx.draggable(node, (rect) => {
        node.dataset.dragged = "1";
        if (overStage(rect)) run();
        else fx.say(specimenStage, missText, 2400);
      });
      node.addEventListener("click", () => {
        if (node.dataset.dragged) { delete node.dataset.dragged; return; }
        run();
      });
    }
    dropTool(ruler, measure, "Drop the ruler right on the specimen.");
    dropTool(card, match, "Drop the card on the specimen to compare them side by side.");
    let inspecting = false;
    magnify.addEventListener("click", () => {
      inspecting = !inspecting;
      specimenStage.classList.toggle("is-magnified", inspecting);
      magnify.setAttribute("aria-pressed", String(inspecting));
      message.textContent = inspecting ? "Magnified view. " + fossil.clue : "Full specimen view.";
    });

    function paint() {
      const remaining = record.labDust ?? 100;
      dust.style.opacity = String(remaining / 100 * .86);
      dustFill.style.width = (100 - remaining) + "%";
      dustMeter.setAttribute("aria-valuenow", String(100 - remaining));
      specimenStage.classList.toggle("is-clean", remaining === 0);
      brush.disabled = remaining === 0;
      rulerPlaced.hidden = !record.measurement;
      cardPlaced.hidden = !record.identified;
      cardPlaced.textContent = record.identified ? "✓ " + fossil.name : "";
      ruler.classList.toggle("is-used", Boolean(record.measurement));
      card.classList.toggle("is-used", Boolean(record.identified));
      display.disabled = Boolean(record.prepared);
      display.textContent = record.prepared ? "✓ On display" : "🏛️ Put it on display";
      const done = { clean: remaining === 0, measure: Boolean(record.measurement), match: Boolean(record.identified), display: Boolean(record.prepared) };
      stepItems.forEach((li) => {
        const ok = done[li.dataset.step];
        li.classList.toggle("is-done", ok);
        li.querySelector(".dive-goal-mark").textContent = ok ? "✓" : "";
      });
      display.classList.toggle("is-ready", done.clean && done.measure && done.match && !done.display);
      result.textContent = record.identified ? fossil.name + ". " + fossil.significance : "";
      picture.alt = record.identified ? "Teaching illustration of " + fossil.name.toLowerCase() : "Teaching illustration of the specimen on the bench";
      caption.textContent = record.number + " · " + record.grid + " · " + sites[record.site].name + " · " +
        (record.measurement ? record.measurement + " cm (simulated)" : "not measured yet");
    }
    const method = el("a", "", "How museums prepare fossils (Smithsonian)");
    method.href = "https://naturalhistory.si.edu/education/teaching-resources/paleontology/fossil-preparation-field-museum";
    const refs = el("p", "dig-refs");
    refs.append(reference(fossil), " · ", method);
    const notes = labeled("My notes (optional)", observation);
    const left = el("div", "dig-lab-left");
    left.append(tray, bench, dustMeter, toolRow);
    const controls = el("div", "dig-lab-controls");
    controls.append(el("h3", "", "Bench checklist"), resetPrep, steps, clue, result, display, message, notes, saveNote, refs);
    lab.replaceChildren(left, controls);
    paint();
    window.__digLab = { measure, match, clean: (n) => clean(n || 100), display: () => display.click(), record: () => state.read().records[recordId] };
  }

  function renderAssembly(feedback = "", focusSelector) {
    const root = document.getElementById("dig-assembly");
    const saved = state.read();
    const mount = mounts[selectedMount];
    const mountId = selectedMount;
    const placed = saved.assembly[mountId] || {};
    const selector = el("select", "museum-input");
    selector.id = "dig-mount-select";
    Object.entries(mounts).forEach(([id, item]) => {
      const complete = item.pieces.every(([part]) => saved.assembly[id]?.[part]);
      selector.append(new Option(item.name + (complete ? " · complete" : ""), id));
    });
    selector.value = mountId;
    const labeledSelector = labeled("Teaching mount", selector);
    selector.addEventListener("change", () => {
      selectedMount = selector.value;
      selectedPiece = undefined;
      angle = 0;
      renderAssembly("", "#dig-mount-select");
    });
    const resetMount = action("Reset this reconstruction", () => {
      if (!window.confirm("Rebuild the " + mount.name + " mount? Its pieces will come off, and the prepared fossils will stay available.")) return;
      state.update((data) => { delete data.assembly[mountId]; });
      selectedPiece = undefined;
      angle = 0;
      renderAssembly("The pieces are ready to place again.", "#dig-mount-reset");
      renderCollection();
    });
    resetMount.id = "dig-mount-reset";
    const prepared = new Set(Object.values(saved.records).filter((r) => r.prepared).map((r) => r.specimen));
    const finished = mount.pieces.every(([id]) => placed[id]);
    const arranged = mount.pieces.filter(([id]) => placed[id]).length;
    if (finished) {
      const done = el("figure", "dig-mounted");
      const picture = el("img");
      picture.src = mount.image;
      picture.alt = "Illustrated " + mount.name + " teaching mount";
      picture.loading = "lazy";
      done.append(picture, el("figcaption", "", mount.name + " teaching mount complete. The display illustrates the anatomy represented by the four reference pieces."));
      root.replaceChildren(labeledSelector, resetMount, done);
      if (focusSelector) root.querySelector(focusSelector)?.focus();
      return;
    }
    const available = mount.pieces.filter(([id]) => prepared.has(id) && !placed[id]);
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
    selectionStatus.textContent = feedback || (selectedPiece ? specimens[selectedPiece].name + " · " + angle + "°" : "Prepare the matching fossils in the lab to unlock pieces for this mount.");
    wrapper.append(el("p", "", arranged + " of 4 pieces mounted."), choices, rotate);
    if (selectedPiece) {
      const preview = el("div", "dig-piece-preview");
      const picture = fossilImage(specimens[selectedPiece], true);
      const baseAngle = -mount.pieces.find(([id]) => id === selectedPiece)[3];
      picture.style.transform = "rotate(" + (angle + baseAngle) + "deg)";
      preview.append(picture);
      wrapper.append(preview);
    }
    wrapper.append(selectionStatus);
    if (mount.site) {
      const link = el("a", "", "Excavate at " + sites[mount.site].name);
      link.href = "?site=" + mount.site + "#site-briefing";
      wrapper.append(link);
    }
    const mapping = el("div", "dig-assembly-map");
    const silhouette = el("img", "dig-reference-skeleton");
    silhouette.src = mount.image;
    silhouette.alt = "";
    silhouette.toggleAttribute("data-mirror", Boolean(mount.mirror));
    silhouette.loading = "lazy";
    mapping.append(silhouette);
    mount.pieces.forEach(([id, name, clue, rotation, x, y]) => {
      function place() {
        if (placed[id]) return;
        if (selectedPiece !== id) { selectionStatus.textContent = "That spot is for the " + name.toLowerCase() + ". " + clue; window.DigFX.beep("nope"); return; }
        if (angle !== rotation) { selectionStatus.textContent = "Turn the piece to " + rotation + "° to fit. " + clue; window.DigFX.beep("nope"); return; }
        state.update((data) => { data.assembly[mountId] = { ...data.assembly[mountId], [id]: true }; });
        renderAssembly(name + " mounted.", "[data-slot]:not([disabled])");
        renderCollection();
        const fx = window.DigFX;
        const doneFigure = root.querySelector(".dig-mounted");
        if (doneFigure) {
          fx.beep("finish");
          fx.flash(doneFigure);
          fx.toast(doneFigure, { kicker: "Teaching mount complete", title: mount.name, text: "All four pieces are in place.", stamp: true }, 4600);
          fx.say(doneFigure, "Look at that! Our " + mount.name + " teaching mount is standing tall in the museum.", 5600);
        } else {
          fx.beep("place");
          fx.say(root.querySelector(".dig-assembly-map"), name + " is in place! " + (3 - arranged) + " more to go.", 3000);
        }
      }
      const slot = action(placed[id] ? name + " mounted" : "Place at " + name.toLowerCase(), place);
      slot.dataset.slot = id;
      slot.style.setProperty("--slot-x", x + "%");
      slot.style.setProperty("--slot-y", y + "%");
      slot.disabled = Boolean(placed[id]);
      if (placed[id]) slot.prepend(fossilImage(specimens[id], true));
      slot.addEventListener("dragover", (event) => event.preventDefault());
      slot.addEventListener("drop", (event) => {
        event.preventDefault();
        if (prepared.has(event.dataTransfer.getData("text/plain"))) place();
      });
      mapping.append(slot);
    });
    root.replaceChildren(labeledSelector, resetMount, wrapper, mapping);
    if (focusSelector) root.querySelector(focusSelector)?.focus();
  }

  function renderCollection() {
    const area = document.getElementById("dig-collection");
    const progress = window.MuseumProgress.read();
    const data = state.read();
    const records = Object.values(data.records);
    const prepared = records.filter((record) => record.prepared);
    const distinct = new Set(prepared.map((record) => record.specimen));
    const visitedSites = new Set(prepared.map((entry) => entry.site));
    const completed = Object.entries(mounts).filter(([id, mount]) => mount.pieces.every(([part]) => data.assembly[id]?.[part]));
    const exhibition = el("div", "dig-display-cases");
    
    prepared.forEach((record) => {
      const fossil = specimens[record.specimen];
      const card = el("article", "dig-display");
      card.append(fossilImage(fossil, true), el("h3", "", fossil.name),
        el("p", "", record.number + " · " + sites[record.site].name),
        el("p", "", fossil.type + " · " + record.measurement + " cm simulated"));
      if (record.observation) card.append(el("p", "", record.observation));
      exhibition.append(card);
    });
    completed.forEach(([id, data]) => {
      const mount = el("article", "dig-display");
      const photo = el("img");
      photo.src = data.image;
      photo.alt = "Illustrated " + data.name + " gallery mount";
      photo.loading = "lazy";
      const link = el("a", "", data.name + " teaching mount");
      link.href = "#reconstruction";
      link.addEventListener("click", () => { selectedMount = id; renderAssembly(); });
      const title = el("h3");
      title.append(link);
      mount.append(photo, title, el("p", "", "Four reference pieces assembled"));
      exhibition.append(mount);
    });
    Object.entries(progress.galleryFinds || {}).forEach(([id, entry]) => {
      const discovery = window.MuseumExtension?.specimens[id];
      if (!discovery) return;
      const card = el("article", "dig-display");
      const art = el("img", "dig-gallery-art");
      art.src = discovery.image;
      art.alt = "";
      art.loading = "lazy";
      const link = el("a", "", discovery.name);
      link.href = galleryLinks[id] || discovery.wing + ".html#gallery";
      const title = el("h3");
      title.append(link);
      card.append(art);
      if (discovery.photo) {
        const caption = el("p", "mu-art-label");
        caption.append(window.MuseumUI.photoCredit(discovery.photo));
        card.append(caption);
      }
      card.append(title, el("p", "", discovery.group), el("p", "", discovery.explanation));
      if (entry.note) card.append(el("p", "", entry.note));
      exhibition.append(card);
    });
    if (!exhibition.children.length) exhibition.append(note("Prepare a fossil in the lab, or finish an activity in another museum wing, to start filling your collection."));
    const notes = Object.entries(progress.slideNotes || {}).filter(([, text]) => text);
    const observed = el("details", "dig-collection-notes");
    observed.append(el("summary", "", "Microscope observations (" + notes.length + ")"));
    const labels = { "onion-40": "Onion bulb epidermis · 40×", "onion-100": "Onion scale crystals · 100×", "onion-400": "Onion root tip · 400×", onion: "Onion epidermis", leaf: "Elodea leaf", pollen: "Lily pollen", hair: "Human hair", fiber: "Cotton fiber", wing: "Honey bee wing", pond: "Pond water", blood: "Prepared blood film", salt: "Table salt crystals", sugar: "Sugar crystals" };
    notes.forEach(([id,text]) => observed.append(el("p", "", (labels[id] || id) + " · " + text)));
    const checks = progress.wingChecks || {};
    const awardWings = [
      ["Ocean Explorer", "oceans"], ["Wildlife Researcher", "animals"], ["Insect Investigator", "insects"],
      ["Junior Botanist", "plants"], ["Geology Specialist", "geology"], ["Space Explorer", "space"],
      ["Microscope Specialist", "microscope"], ["Master Birder", "birds"], ["Dinosaur Tour Guide", "dinosaurs"],
      ["Fossil Maker", "fossils"], ["Physics Engineer", "physical-science"]
    ];
    const wingName = (wing) => (window.MUSEUM_WINGS || []).find((item) => item.id === wing)?.title || wingTitles[wing] || wing;
    const galleryWing = (wing) => Boolean(checks[wing]) || Object.keys(progress.galleryFinds || {}).some((id) => window.MuseumExtension?.specimens[id]?.wing === wing);

    const achievementList = [
      ["First Fossil Discovery", records.some((entry) => entry.collected), "Lift and catalog your first specimen."],
      ["Careful Excavator", prepared.length > 0, "Clean, measure, and match one fossil, then put it on display."],
      ["Fossil Investigator", distinct.size >= 5, "Prepare five different kinds of specimen."],
      ["Master Excavator", ["badlands","tundra","desert","riverbank","caves","seabed","forest","mountain"].every(site => visitedSites.has(site)), "Prepare specimens from the original eight field sites."],
      ["Field Expedition Curator", Object.keys(sites).every(site => visitedSites.has(site)), "Prepare specimens from all ten field sites."],
      ["Skeleton Architect", completed.length > 0, "Assemble a complete dinosaur teaching mount."],
      ["Mount Curator", completed.length === Object.keys(mounts).length, "Assemble all three teaching mounts."],
      ["Gallery Naturalist", ["animals","plants","geology"].every(galleryWing), "Finish the activities in the Animals, Plants, and Geology wings."],
      ["Microscope Master", notes.length >= 3, "Capture observations on three different microscope slides."],
      ...awardWings.map(([title, wing]) => [title, Boolean(checks[wing]), "Finish the " + wingName(wing) + " activity."])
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
