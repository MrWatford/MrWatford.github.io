(() => {
  "use strict";

  const terms = {
    A: "Conductivity, temperature, and depth sensor (CTD)",
    B: "Drift bottle",
    C: "Expendable bathythermograph",
    D: "Gravity corer",
    E: "Niskin bottle",
    F: "Oceanographic buoy",
    G: "Piston corer",
    H: "Profiling float",
    I: "Rosette",
    J: "Scuba",
    K: "Sonar"
  };

  // Keep this order and the word bank aligned with the printed Section 6.4 activity.
  const pictures = [
    {
      answer: "K",
      description: "Sound waves travel down from a ship and a returning echo travels back up from the seafloor.",
      explanation: "Sonar sends out a sound pulse and detects the echo reflected by the seafloor or objects in the water."
    },
    {
      answer: "F",
      description: "A floating platform with a mast sends readings from the sea surface. An anchor line reaches the seafloor.",
      explanation: "An oceanographic buoy is a floating observation station. The anchored buoy in this picture measures conditions and sends readings."
    },
    {
      answer: "E",
      description: "A single tube hangs on a weighted line. Its two end caps are shown open, then sealed.",
      explanation: "A Niskin bottle closes at both ends to trap a sample of seawater at a chosen depth."
    },
    {
      answer: "J",
      description: "A diver wearing fins carries an air cylinder on their back. A hose runs to the diver’s mouthpiece.",
      explanation: "Scuba lets a diver breathe underwater from a portable air supply connected to a regulator and mouthpiece."
    },
    {
      answer: "A",
      description: "A cabled instrument has three readouts: electrical reading, water temperature, and water pressure.",
      explanation: "A CTD measures conductivity, temperature, and pressure. Conductivity helps determine salinity, and pressure gives depth."
    },
    {
      answer: "B",
      description: "A sealed glass bottle containing a note and a small weight moves with a surface current.",
      explanation: "Oceanographers used weighted drift bottles with return notes. A bottle’s recovery location and date helped them study surface currents."
    },
    {
      answer: "D",
      description: "A weight sits above an open tube. A downward arrow shows the tube dropping into layers of sediment.",
      explanation: "A gravity corer uses its own weight to drive an open tube into the seafloor and collect a column of sediment."
    },
    {
      answer: "H",
      description: "A slender instrument drifts underwater, then rises and sends a signal to a satellite.",
      explanation: "A profiling float drifts below the surface, then rises and reports its location and water measurements by satellite."
    },
    {
      answer: "I",
      description: "A circular frame hanging from a cable holds a ring of sampling tubes.",
      explanation: "A rosette holds several Niskin bottles. Different bottles can close at different depths during the same trip."
    },
    {
      answer: "C",
      description: "A pointed probe sinks beneath a ship. A thin wire connects it to the ship, and a display shows temperature readings.",
      explanation: "An expendable bathythermograph sends water temperature readings to the ship through a thin wire as the single-use probe sinks."
    }
  ];

  const activity = document.querySelector(".ocean-activity");
  const results = document.querySelector(".ocean-results");
  const questionNav = document.querySelector(".ocean-jump");
  const choices = document.querySelector(".ocean-choices");
  const review = document.querySelector(".ocean-review");
  const get = (name) => document.getElementById(`ocean-${name}`);
  const heading = get("picture-number");
  const image = get("image");
  const previous = get("previous");
  const next = get("next");
  const clear = get("clear");
  const check = get("check");
  const announcement = get("announcement");
  const answers = Array(pictures.length).fill(null);
  let current = 0;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, action) {
    const control = element("button", text);
    control.type = "button";
    control.addEventListener("click", action);
    return control;
  }

  const questionButtons = pictures.map((_, index) => {
    const control = button(String(index + 1), () => goTo(index));
    questionNav.append(control);
    return control;
  });

  const termButtons = Object.entries(terms).map(([letter, term]) => {
    const control = button("", () => choose(letter));
    control.className = "ocean-choice";
    const badge = element("span", letter, "ocean-letter");
    const label = element("span", term);
    const placement = element("small", "");
    label.append(placement);
    control.append(badge, label);
    choices.append(control);
    return { letter, control, placement };
  });

  function displayPicture(target, index) {
    target.src = `../images/science/ocean-matching.svg#picture-${index + 1}`;
    target.alt = pictures[index].description;
  }

  function updateControls() {
    const matched = answers.filter(Boolean).length;
    get("progress-label").textContent = `${matched} of ${pictures.length} matched`;
    get("meter").value = matched;
    previous.disabled = current === 0;
    next.disabled = current === pictures.length - 1;
    clear.disabled = !answers[current];
    check.disabled = matched !== pictures.length;
    get("submit-help").textContent = check.disabled
      ? `Match all ${pictures.length} pictures to check your answers.`
      : "All pictures matched. Check your score and review your answers.";

    const selection = get("selection");
    selection.textContent = answers[current] ? "Your match: " : "Choose a term from the word bank.";
    if (answers[current]) selection.append(element("strong", terms[answers[current]]));

    questionButtons.forEach((control, index) => {
      control.setAttribute("aria-current", String(index === current));
      control.toggleAttribute("data-matched", Boolean(answers[index]));
      const status = answers[index] ? "matched" : "unmatched";
      control.setAttribute("aria-label", `Picture ${index + 1}, ${status}`);
    });

    termButtons.forEach(({ letter, control, placement }) => {
      const assigned = answers.indexOf(letter);
      control.setAttribute("aria-pressed", String(assigned === current));
      placement.hidden = assigned === -1;
      placement.textContent = assigned === current ? "Selected" : `Picture ${assigned + 1}`;
    });
  }

  function goTo(index, focus = true) {
    if (index < 0 || index >= pictures.length) return;
    current = index;
    heading.textContent = `Picture ${index + 1} of ${pictures.length}`;
    displayPicture(image, index);
    announcement.textContent = "";
    updateControls();
    if (focus) heading.focus();
  }

  function choose(letter) {
    const assigned = answers.indexOf(letter);
    if (assigned === current) return;

    const previousAnswer = answers[current];
    if (assigned !== -1) answers[assigned] = previousAnswer;
    answers[current] = letter;
    updateControls();

    const match = `Picture ${current + 1} matched to ${terms[letter]}.`;
    if (assigned === -1) {
      announcement.textContent = match;
      return;
    }
    const change = previousAnswer ? `now matched to ${terms[previousAnswer]}` : "now unmatched";
    announcement.textContent = `${match} Picture ${assigned + 1} is ${change}.`;
  }

  function showResults() {
    if (answers.includes(null)) return;

    let correctCount = 0;
    const items = pictures.map((picture, index) => {
      const correct = answers[index] === picture.answer;
      if (correct) correctCount += 1;
      const item = element("li", "");
      const verdict = element("p", `Picture ${index + 1} · ${correct ? "Correct" : "Incorrect"}`, "ocean-verdict");
      verdict.toggleAttribute("data-incorrect", !correct);
      const illustration = document.createElement("img");
      illustration.width = 310;
      illustration.height = 103;
      illustration.loading = "lazy";
      displayPicture(illustration, index);
      item.append(verdict, illustration, element("h3", terms[picture.answer]));
      if (!correct) item.append(element("p", `Your match: ${terms[answers[index]]}`, "ocean-reviewed-choice"));
      item.append(element("p", picture.explanation));
      return item;
    });
    review.replaceChildren(...items);
    get("score").textContent = `${correctCount * 10} / 100 points · ${correctCount} of ${pictures.length} correct`;
    const unused = Object.keys(terms).find((letter) => !pictures.some((picture) => picture.answer === letter));
    get("unused").textContent = `The extra term was ${terms[unused]}.`;
    activity.hidden = true;
    results.hidden = false;
    get("results-title").focus();
  }

  previous.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));
  clear.addEventListener("click", () => {
    answers[current] = null;
    updateControls();
    heading.focus({ preventScroll: true });
    announcement.textContent = `Picture ${current + 1} is now unmatched.`;
  });
  check.addEventListener("click", showResults);
  get("retry").addEventListener("click", () => {
    answers.fill(null);
    results.hidden = true;
    activity.hidden = false;
    goTo(0);
  });

  goTo(0, false);
  activity.hidden = false;
})();
