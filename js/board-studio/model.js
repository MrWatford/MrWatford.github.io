/* =========================================================
   Science Fair Board Studio — board model
   The 13 required sections, the official layout, fonts,
   and helpers that create and clean up board data.

   OFFICIAL SOURCES (do not change without Mr. Watford):
   - science/project-center.html #board "Required board sections" (13 names)
   - science/handouts/science-project-guide-grades-6-8.pdf, back page
     "Build Your Trifold" (36 in. tall × 48 in. wide, layout map)
   Known wording differences between those sources (we use the web page names):
   - Web list "Data and Results"  · PDF "Data & Results" · web diagram "Data Table"
   - Web list "Pictures or Diagrams" · PDF and web diagram "Pictures"
   - Web list "Question and Purpose" · PDF "Question & Purpose"
   ========================================================= */

export const BOARD = { w: 48, h: 36 };            // inches, opened flat (official)
export const PANELS = [                            // a standard trifold: 12 + 24 + 12 in.
  { key: "left",   name: "Left panel",   x: 0,  w: 12 },
  { key: "center", name: "Center panel", x: 12, w: 24 },
  { key: "right",  name: "Right panel",  x: 36, w: 12 }
];
export const FOLDS = [12, 36];
export const SAFE_MARGIN = 0.5;                    // suggested, not official
export const DATA_VERSION = 1;

/* The 13 required sections, in the order the website lists them. */
export const SECTIONS = [
  { key: "title",      name: "Project Title",        panel: "center", rect: [12.6, 0.8, 22.8, 6.4] },
  { key: "question",   name: "Question and Purpose", panel: "left",   rect: [0.6, 0.8, 10.8, 6.6] },
  { key: "background", name: "Background Research",  panel: "left",   rect: [0.6, 7.8, 10.8, 10.4] },
  { key: "hypothesis", name: "Hypothesis",           panel: "left",   rect: [0.6, 18.6, 10.8, 7.2] },
  { key: "variables",  name: "Variables",            panel: "left",   rect: [0.6, 26.2, 10.8, 9.0] },
  { key: "materials",  name: "Materials",            panel: "center", rect: [12.6, 7.8, 11.0, 14.8] },
  { key: "procedure",  name: "Procedure",            panel: "center", rect: [24.4, 7.8, 11.0, 14.8] },
  { key: "data",       name: "Data and Results",     panel: "right",  rect: [36.6, 0.8, 10.8, 8.8] },
  { key: "graph",      name: "Graph",                panel: "right",  rect: [36.6, 10.0, 10.8, 9.4] },
  { key: "pictures",   name: "Pictures or Diagrams", panel: "center", rect: [12.6, 23.2, 22.8, 12.0] },
  { key: "conclusion", name: "Conclusion",           panel: "right",  rect: [36.6, 19.8, 10.8, 9.4] },
  { key: "sources",    name: "Sources",              panel: "right",  rect: [36.6, 29.6, 10.8, 3.2] },
  { key: "student",    name: "Student Information",  panel: "right",  rect: [40.2, 33.2, 7.2, 2.2] }
];
export const SECTION_BY_KEY = Object.fromEntries(SECTIONS.map(s => [s.key, s]));

/* Research-and-model projects (no experiment) use these swaps — from the website and the PDF. */
export const RESEARCH_SWAPS = {
  hypothesis: "Research Questions",
  variables: "Labeled Diagrams",
  data: "Key Facts and How My Model Works"
};

/* Short placeholder hints shown in the editor only (never printed or exported). */
export const SECTION_HINTS = {
  title: "Your project title",
  question: "What are you trying to find out? Why?",
  background: "Explain the science in 1–2 short paragraphs. Define key words.",
  hypothesis: "If …, then …, because …",
  variables: "What do you change, measure, and keep the same?",
  materials: "List what you used and how much of each item.",
  procedure: "Number your steps. Include measurements, repeats, and safety precautions.",
  data: "Show all trials in a table with units.",
  graph: "Add a title, axis labels, and units.",
  pictures: "Add photos or labeled drawings with a short caption on each.",
  conclusion: "Answer your question with data. Did it support your prediction? Name an error or limit and one improvement.",
  sources: "Books, articles, and links",
  student: "Name • Grade • Class • Date"
};

/* Educational help for each section (original wording; based on the website's board guide). */
export const SECTION_HELP = {
  title: {
    belongs: "A short, catchy title and (if you like) a subtitle that says exactly what you tested.",
    why: "It is the first thing judges and visitors read. It should make them want to walk over.",
    collect: "Your project question and the one thing you changed.",
    mistakes: ["Letters too small to read across the room", "A title that doesn't match the project", "Too many words"],
    format: "Biggest lettering on the board — about 2 to 3 inches tall. Center it at the top of the middle panel.",
    questions: ["Could someone guess your topic from the title alone?", "Is it readable from 10 feet away?"]
  },
  question: {
    belongs: "The question you investigated and why it matters to you or to everyday life.",
    why: "Everything else on the board answers this question.",
    collect: "Your exact testable question from your plan.",
    mistakes: ["A yes/no question that can't be measured", "Testing more than one thing at a time"],
    format: "One question in bold, then 1–3 sentences of purpose.",
    questions: ["What one thing do you change?", "What do you measure?", "Why would someone care about the answer?"]
  },
  background: {
    belongs: "The science behind your project in your own words, plus key vocabulary.",
    why: "It shows you understand the topic before you test it.",
    collect: "Notes from at least two good sources, written in your own words.",
    mistakes: ["Copying sentences from a website", "Facts that don't connect to your experiment"],
    format: "1–2 short paragraphs. Bold your vocabulary words.",
    questions: ["What science idea explains what might happen?", "Which words would a visitor need defined?"]
  },
  hypothesis: {
    belongs: "Your prediction, written before you tested.",
    why: "Scientists predict first, then test. A hypothesis can be supported or not — both are good science.",
    collect: "The prediction from your logbook (dated before your first trial).",
    mistakes: ["Changing your hypothesis to match your results", "Leaving out the 'because' reason"],
    format: "Use the frame: “If ___, then ___, because ___.”",
    questions: ["What do you think will happen?", "What science reason supports your guess?"]
  },
  variables: {
    belongs: "What you change (independent), what you measure (dependent), and what you keep the same (controlled).",
    why: "A fair test changes only one thing, so you can trust your results.",
    collect: "Your variable list from your plan, with units for what you measure.",
    mistakes: ["Changing two things at once", "Forgetting units on the measured variable"],
    format: "Three short labeled lists or a small table.",
    questions: ["What is your control or comparison group?", "What could accidentally change between trials?"]
  },
  materials: {
    belongs: "Every supply you used and how much of each.",
    why: "Another student should be able to repeat your experiment.",
    collect: "Amounts, sizes, and brands or types where it matters.",
    mistakes: ["Leaving out amounts", "Listing things you didn't use"],
    format: "A bulleted list. Include safety gear.",
    questions: ["Could someone gather these supplies from your list alone?"]
  },
  procedure: {
    belongs: "Numbered steps telling exactly how you did the experiment.",
    why: "Good steps make your results believable and repeatable.",
    collect: "What you actually did (from your logbook), including measurements and number of trials.",
    mistakes: ["Steps that are too vague", "Forgetting repeated trials", "Skipping safety steps"],
    format: "Numbered list, one action per step. Photos can show key steps.",
    questions: ["How many trials did you run?", "How did you keep things fair?"]
  },
  data: {
    belongs: "A neat table of your real measurements from every trial, with units.",
    why: "Data is your evidence. Never make it up.",
    collect: "Every measurement from your logbook, including surprising ones.",
    mistakes: ["Missing units", "Only showing averages", "Rounding inconsistently"],
    format: "A table with labeled columns. Averages can be an extra column.",
    questions: ["Did you include every trial?", "Are your units in the column headings?"]
  },
  graph: {
    belongs: "A graph that fits your data, with a title, labeled axes, and units.",
    why: "A graph shows patterns faster than a table.",
    collect: "Your data table — the graph must match it exactly.",
    mistakes: ["No title or axis labels", "Wrong graph type", "Uneven scale"],
    format: "Bar graph for categories, line graph for change over time or amounts, scatter plot for two measurements.",
    questions: ["What pattern does your graph show?", "Is the scale even and easy to read?"]
  },
  pictures: {
    belongs: "Clear photos of your setup and process, or labeled drawings showing how it works.",
    why: "Pictures let visitors see what you did.",
    collect: "Photos of materials, setup, key steps, and measurements (no faces needed).",
    mistakes: ["Blurry photos", "No captions", "Photos that show people's faces without permission"],
    format: "2–4 photos, each with a short caption underneath.",
    questions: ["Does each picture have a caption?", "Do the pictures follow your procedure order?"]
  },
  conclusion: {
    belongs: "The answer to your question, using evidence from your data.",
    why: "This is where you explain what you learned.",
    collect: "Your data, your hypothesis, and notes about anything that went wrong.",
    mistakes: ["Saying the hypothesis was 'wrong' as if that were bad", "No numbers from your data", "No improvement idea"],
    format: "Short paragraph: answer, evidence, supported or not, one error or limit, one improvement.",
    questions: ["Did your results support your hypothesis?", "What would you change next time?"]
  },
  sources: {
    belongs: "The books, articles, and websites you used.",
    why: "It gives credit and lets others learn more.",
    collect: "Title, author (when you can find it), and link for each source.",
    mistakes: ["Only listing 'Google'", "Missing titles"],
    format: "Short list, smaller text is fine.",
    questions: ["Did you list every source you used for research?"]
  },
  student: {
    belongs: "Your name, grade, class, and the project date.",
    why: "Your teacher needs to know whose project it is.",
    collect: "Your teacher may ask you to add this on the real board only.",
    mistakes: ["Putting it in the middle of the board"],
    format: "Small card in the bottom corner of the right panel.",
    questions: []
  }
};

/* Readable, openly licensed (SIL Open Font License) Google Fonts, loaded only on the Studio page. */
export const FONTS = [
  { family: "Fredoka", label: "Fredoka (rounded)", kind: "display" },
  { family: "Nunito Sans", label: "Nunito Sans (clean)", kind: "body" },
  { family: "Atkinson Hyperlegible", label: "Atkinson (extra readable)", kind: "body" },
  { family: "Montserrat", label: "Montserrat (modern)", kind: "body" },
  { family: "Merriweather", label: "Merriweather (book)", kind: "serif" },
  { family: "Lora", label: "Lora (elegant)", kind: "serif" },
  { family: "Roboto Slab", label: "Roboto Slab (lab)", kind: "serif" },
  { family: "Baloo 2", label: "Baloo 2 (friendly)", kind: "display" },
  { family: "Comfortaa", label: "Comfortaa (soft)", kind: "display" },
  { family: "Oswald", label: "Oswald (tall)", kind: "display" },
  { family: "Bebas Neue", label: "Bebas Neue (poster caps)", kind: "display" },
  { family: "Patrick Hand", label: "Patrick Hand (handwritten)", kind: "hand" },
  { family: "Kalam", label: "Kalam (marker)", kind: "hand" },
  { family: "Caveat", label: "Caveat (notebook)", kind: "hand" },
  { family: "Permanent Marker", label: "Permanent Marker (bold)", kind: "hand" }
];
export const FONT_FAMILIES = FONTS.map(f => f.family);

let idCounter = 0;
export function uid(prefix = "o") {
  idCounter += 1;
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + idCounter.toString(36);
}

export const clone = (o) => JSON.parse(JSON.stringify(o));

/* ---------- Default object styles ---------- */
export function defaultSectionStyle() {
  return {
    fill: "#ffffff", paper: "solid", headerFill: "#2e7d4a", headerColor: "#ffffff",
    headerStyle: "bar", headingFont: "Fredoka", headingSize: 40, headingBold: true,
    bodyFont: "Nunito Sans", bodySize: 22, bodyColor: "#222a24", align: "left",
    radius: 0.35, border: "#163d24", borderW: 0.06, shadow: true
  };
}

export function makeSection(key, opts = {}) {
  const def = SECTION_BY_KEY[key];
  const [x, y, w, h] = opts.rect || def.rect;
  const obj = {
    id: uid("s"), type: "section", key, role: "required",
    heading: opts.heading || def.name, body: opts.body || "",
    x, y, w, h, rot: 0, opacity: 1, locked: false, hidden: false,
    style: Object.assign(defaultSectionStyle(), opts.style || {})
  };
  if (key === "title") {
    obj.heading = opts.heading || "";               // the title text itself
    obj.body = opts.body || "";                     // optional subtitle
    obj.style = Object.assign(obj.style, {
      headerStyle: "none", headingFont: "Fredoka", headingSize: 110, bodySize: 34,
      align: "center", fill: "#fff8e1", border: "#c99a12"
    }, opts.style || {});
    obj.autoFit = true;
  }
  if (key === "student") {
    obj.style = Object.assign(obj.style, { headingSize: 22, bodySize: 18, headerStyle: "underline" }, opts.style || {});
  }
  if (key === "sources") {
    obj.style = Object.assign(obj.style, { bodySize: 18 }, opts.style || {});
  }
  return obj;
}

export function makeText(text, opts = {}) {
  return Object.assign({
    id: uid("t"), type: "text", role: "user", text,
    x: 18, y: 16, w: 12, h: 3, rot: 0, opacity: 1, locked: false, hidden: false,
    font: "Fredoka", size: 48, bold: true, italic: false, textCase: "none", align: "center",
    color: "#163d24", bg: "", letterSpacing: 0, lineHeight: 1.15,
    outline: "", outlineW: 0, shadow: false, cutout: false, cutoutColors: ["#f5c431", "#2e7d4a", "#2f6fc4", "#c6362c"],
    padding: 0.15, border: "", borderW: 0, radius: 0.2
  }, opts);
}

export function makeAsset(assetId, opts = {}) {
  return Object.assign({
    id: uid("a"), type: "asset", role: "user", assetId,
    x: 20, y: 14, w: 5, h: 5, rot: 0, opacity: 1, locked: false, hidden: false,
    colors: null, flipX: false
  }, opts);
}

export function makePhoto(photoId, opts = {}) {
  return Object.assign({
    id: uid("p"), type: "photo", role: "user", photoId: photoId || null,
    x: 14, y: 24.6, w: 9, h: 8, rot: 0, opacity: 1, locked: false, hidden: false,
    crop: { x: 0, y: 0, w: 1, h: 1 }, brightness: 0, contrast: 0,
    frame: "white", borderColor: "#ffffff", caption: "", captionFont: "Patrick Hand", captionSize: 22,
    hint: ""
  }, opts);
}

export function makeChart(chart, opts = {}) {
  return Object.assign({
    id: uid("c"), type: "chart", role: "user", chart,
    x: 37, y: 12, w: 10, h: 7, rot: 0, opacity: 1, locked: false, hidden: false
  }, opts);
}

/* Starting chart data. Sample values are clearly flagged and stamped "SAMPLE DATA". */
export function blankChart(kind, project) {
  const t = project && project.tables && project.tables[0];
  const cols = t ? t.cols : ["Group", "Measurement"];
  const rows = t ? t.rows.slice(0, 6).map(r => ({ label: String(r || ""), values: cols.slice(1).map(() => "") })) : [];
  return {
    kind: kind || "bar", title: "", xLabel: cols[0] || "", yLabel: cols[cols.length - 1] || "", unit: "",
    series: cols.slice(1).map((name, i) => ({ name, color: SERIES_COLORS[i % SERIES_COLORS.length] })),
    rows: rows.length ? rows : [{ label: "", values: cols.slice(1).map(() => "") }],
    sample: false, legend: cols.length > 2, showValues: false, font: "Nunito Sans", bg: "#ffffff"
  };
}
export const SERIES_COLORS = ["#2e7d4a", "#2f6fc4", "#e0a400", "#c6362c", "#7b4fb0", "#1d8f8a"];

export function sampleChart(kind) {
  const base = {
    kind, title: "Sample: How Ramp Height Affects Distance", xLabel: "Ramp height", yLabel: "Distance traveled", unit: "cm",
    series: [{ name: "Average distance (cm)", color: SERIES_COLORS[0] }],
    rows: [
      { label: "10 cm", values: ["62"] }, { label: "20 cm", values: ["118"] },
      { label: "30 cm", values: ["171"] }, { label: "40 cm", values: ["208"] }
    ],
    sample: true, legend: false, showValues: true, font: "Nunito Sans", bg: "#ffffff"
  };
  if (kind === "pie") Object.assign(base, {
    title: "Sample: Parts of a Soil Sample", xLabel: "Part", yLabel: "Percent", unit: "%",
    series: [{ name: "Percent of sample", color: SERIES_COLORS[0] }],
    rows: [{ label: "Sand", values: ["45"] }, { label: "Silt", values: ["30"] }, { label: "Clay", values: ["15"] }, { label: "Organic matter", values: ["10"] }]
  });
  if (kind === "scatter") Object.assign(base, {
    title: "Sample: Pendulum Length vs. Swing Time", xLabel: "Length (cm)", yLabel: "Time for 10 swings", unit: "s",
    series: [{ name: "Trial results", color: SERIES_COLORS[1] }],
    rows: [{ label: "20", values: ["9.0"] }, { label: "30", values: ["11.0"] }, { label: "40", values: ["12.7"] }, { label: "50", values: ["14.2"] }, { label: "60", values: ["15.6"] }]
  });
  if (kind === "comparison") Object.assign(base, {
    title: "Sample: Water Held by Paper Towel Type", xLabel: "Towel type", yLabel: "Water held", unit: "g", legend: true,
    series: [{ name: "Trial 1", color: SERIES_COLORS[0] }, { name: "Trial 2", color: SERIES_COLORS[1] }, { name: "Trial 3", color: SERIES_COLORS[2] }],
    rows: [{ label: "Brand A", values: ["21", "23", "22"] }, { label: "Brand B", values: ["17", "16", "18"] }, { label: "Store brand", values: ["12", "13", "12"] }]
  });
  if (kind === "table") Object.assign(base, {
    title: "Sample data table", series: [{ name: "Trial 1 (cm)", color: SERIES_COLORS[0] }, { name: "Trial 2 (cm)", color: SERIES_COLORS[1] }, { name: "Trial 3 (cm)", color: SERIES_COLORS[2] }],
    rows: [{ label: "10 cm", values: ["60", "63", "62"] }, { label: "20 cm", values: ["116", "120", "118"] }, { label: "30 cm", values: ["170", "173", "169"] }]
  });
  return base;
}

/* ---------- Text cleaning and import validation ---------- */
// Canvas never interprets HTML, but text also appears in lists and print pages,
// so we strip control characters and cap the length.
export function cleanText(s, max = 4000) {
  if (s == null) return "";
  return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max);
}
const HEX = /^#[0-9a-fA-F]{6}$/;
export const cleanColor = (c, fallback = "#000000") => (typeof c === "string" && (HEX.test(c) || c === "")) ? c : fallback;
const num = (v, lo, hi, d) => { const n = Number(v); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };
const bool = (v) => v === true;
const oneOf = (v, list, d) => list.includes(v) ? v : d;

const PAPERS = ["solid", "construction", "cardstock", "notebook", "graph", "kraft", "metallic", "none"];
const HEADER_STYLES = ["bar", "tab", "underline", "none", "cutout", "ribbon"];
const FRAMES = ["none", "white", "polaroid", "tape", "paper", "rounded"];
const CHART_KINDS = ["bar", "line", "pie", "scatter", "table", "comparison"];
const TYPES = ["section", "text", "asset", "photo", "chart"];

function cleanStyle(st = {}) {
  const d = defaultSectionStyle();
  return {
    fill: cleanColor(st.fill, d.fill), paper: oneOf(st.paper, PAPERS, "solid"),
    headerFill: cleanColor(st.headerFill, d.headerFill), headerColor: cleanColor(st.headerColor, d.headerColor),
    headerStyle: oneOf(st.headerStyle, HEADER_STYLES, "bar"),
    headingFont: oneOf(st.headingFont, FONT_FAMILIES, "Fredoka"), headingSize: num(st.headingSize, 8, 300, 40),
    headingBold: st.headingBold !== false,
    bodyFont: oneOf(st.bodyFont, FONT_FAMILIES, "Nunito Sans"), bodySize: num(st.bodySize, 6, 200, 22),
    bodyColor: cleanColor(st.bodyColor, d.bodyColor), align: oneOf(st.align, ["left", "center", "right"], "left"),
    radius: num(st.radius, 0, 3, 0.35), border: cleanColor(st.border, ""), borderW: num(st.borderW, 0, 1, 0.06),
    shadow: st.shadow !== false,
    titleColor: cleanColor(st.titleColor, ""), titleInset: num(st.titleInset, 0, 8, 0), titleShadow: bool(st.titleShadow),
    titleCutout: Array.isArray(st.titleCutout) ? st.titleCutout.slice(0, 8).map(c => cleanColor(c, "#f5c431")) : null,
    titleCutoutInk: cleanColor(st.titleCutoutInk, ""), titleOutline: cleanColor(st.titleOutline, "")
  };
}

function cleanChart(c = {}) {
  const series = Array.isArray(c.series) ? c.series.slice(0, 8).map((s, i) => ({
    name: cleanText(s && s.name, 80), color: cleanColor(s && s.color, SERIES_COLORS[i % 6])
  })) : [];
  if (!series.length) series.push({ name: "Measurement", color: SERIES_COLORS[0] });
  const rows = Array.isArray(c.rows) ? c.rows.slice(0, 40).map(r => ({
    label: cleanText(r && r.label, 60),
    values: series.map((_, i) => cleanText(r && Array.isArray(r.values) ? r.values[i] : "", 24))
  })) : [];
  return {
    kind: oneOf(c.kind, CHART_KINDS, "bar"), title: cleanText(c.title, 120), xLabel: cleanText(c.xLabel, 80),
    yLabel: cleanText(c.yLabel, 80), unit: cleanText(c.unit, 24), series, rows,
    sample: bool(c.sample), legend: bool(c.legend), showValues: bool(c.showValues),
    font: oneOf(c.font, FONT_FAMILIES, "Nunito Sans"), bg: cleanColor(c.bg, "#ffffff")
  };
}

function cleanObject(o) {
  if (!o || typeof o !== "object" || !TYPES.includes(o.type)) return null;
  const base = {
    id: typeof o.id === "string" && /^[\w-]{1,40}$/.test(o.id) ? o.id : uid(),
    type: o.type, role: oneOf(o.role, ["required", "user", "template"], "user"),
    x: num(o.x, -48, 96, 10), y: num(o.y, -36, 72, 10), w: num(o.w, 0.2, 96, 4), h: num(o.h, 0.2, 72, 3),
    rot: num(o.rot, -360, 360, 0), opacity: num(o.opacity, 0.05, 1, 1),
    locked: bool(o.locked), hidden: bool(o.hidden)
  };
  if (typeof o.groupId === "string" && /^[\w-]{1,40}$/.test(o.groupId)) base.groupId = o.groupId;
  if (o.type === "section") {
    if (!SECTION_BY_KEY[o.key] && o.key !== "custom") return null;
    return Object.assign(base, { key: o.key, heading: cleanText(o.heading, 200), body: cleanText(o.body, 6000),
      style: cleanStyle(o.style), autoFit: bool(o.autoFit), role: o.key === "custom" ? "user" : "required" });
  }
  if (o.type === "text") {
    return Object.assign(base, {
      text: cleanText(o.text, 3000), font: oneOf(o.font, FONT_FAMILIES, "Fredoka"), size: num(o.size, 6, 400, 48),
      bold: bool(o.bold), italic: bool(o.italic), textCase: oneOf(o.textCase, ["none", "upper", "lower", "title"], "none"),
      align: oneOf(o.align, ["left", "center", "right"], "center"), color: cleanColor(o.color, "#163d24"),
      bg: cleanColor(o.bg, ""), letterSpacing: num(o.letterSpacing, -0.1, 1, 0), lineHeight: num(o.lineHeight, 0.8, 3, 1.15),
      outline: cleanColor(o.outline, ""), outlineW: num(o.outlineW, 0, 0.5, 0), shadow: bool(o.shadow),
      cutout: bool(o.cutout), cutoutColors: Array.isArray(o.cutoutColors) ? o.cutoutColors.slice(0, 6).map(c => cleanColor(c, "#f5c431")) : ["#f5c431"],
      padding: num(o.padding, 0, 3, 0.15), border: cleanColor(o.border, ""), borderW: num(o.borderW, 0, 1, 0), radius: num(o.radius, 0, 3, 0.2),
      autoFit: bool(o.autoFit)
    });
  }
  if (o.type === "asset") {
    if (typeof o.assetId !== "string" || !/^[\w-]{1,60}$/.test(o.assetId)) return null;
    return Object.assign(base, { assetId: o.assetId, flipX: bool(o.flipX),
      colors: Array.isArray(o.colors) ? o.colors.slice(0, 3).map(c => cleanColor(c, "#2e7d4a")) : null });
  }
  if (o.type === "photo") {
    const cr = o.crop || {};
    return Object.assign(base, {
      photoId: typeof o.photoId === "string" && /^[\w-]{1,40}$/.test(o.photoId) ? o.photoId : null,
      crop: { x: num(cr.x, 0, 0.95, 0), y: num(cr.y, 0, 0.95, 0), w: num(cr.w, 0.05, 1, 1), h: num(cr.h, 0.05, 1, 1) },
      brightness: num(o.brightness, -1, 1, 0), contrast: num(o.contrast, -1, 1, 0),
      frame: oneOf(o.frame, FRAMES, "white"), borderColor: cleanColor(o.borderColor, "#ffffff"),
      caption: cleanText(o.caption, 300), captionFont: oneOf(o.captionFont, FONT_FAMILIES, "Patrick Hand"),
      captionSize: num(o.captionSize, 8, 80, 22), hint: cleanText(o.hint, 200)
    });
  }
  if (o.type === "chart") return Object.assign(base, { chart: cleanChart(o.chart) });
  return null;
}

const PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
export const MAX_PHOTO_CHARS = 6 * 1024 * 1024;

/* Validates a whole board (from an imported file or storage). Throws on anything unsafe. */
export function validateBoard(raw) {
  if (!raw || typeof raw !== "object") throw new Error("This file is not a Board Studio design.");
  if (raw.app !== "board-studio") throw new Error("This file is not a Board Studio design.");
  if (typeof raw.v !== "number" || raw.v > DATA_VERSION) throw new Error("This design was made with a newer version of Board Studio.");
  if (!Array.isArray(raw.objects)) throw new Error("This design file is damaged (no board items).");
  if (raw.objects.length > 600) throw new Error("This design has too many items to open safely.");
  const photos = {};
  if (raw.photos && typeof raw.photos === "object") {
    for (const [k, v] of Object.entries(raw.photos).slice(0, 60)) {
      if (!/^[\w-]{1,40}$/.test(k)) continue;
      if (typeof v !== "string" || v.length > MAX_PHOTO_CHARS || !PHOTO_RE.test(v)) throw new Error("A photo in this file isn't a safe JPEG, PNG, or WebP image.");
      photos[k] = v;
    }
  }
  const bg = raw.background || {};
  const board = {
    app: "board-studio", v: DATA_VERSION,
    id: typeof raw.id === "string" && /^[\w-]{1,40}$/.test(raw.id) ? raw.id : uid("b"),
    name: cleanText(raw.name, 80) || "My Science Fair Board",
    projectId: typeof raw.projectId === "string" && /^[\w-]{1,80}$/.test(raw.projectId) ? raw.projectId : "",
    customTitle: cleanText(raw.customTitle, 120),
    mode: oneOf(raw.mode, ["guided", "creative"], "guided"),
    templateId: typeof raw.templateId === "string" && /^[\w-]{1,40}$/.test(raw.templateId) ? raw.templateId : "classic",
    research: bool(raw.research),
    background: { material: typeof bg.material === "string" && /^[\w-]{1,30}$/.test(bg.material) ? bg.material : "white",
      color: cleanColor(bg.color, "#ffffff"), color2: cleanColor(bg.color2, "#2e7d4a") },
    objects: raw.objects.map(cleanObject).filter(Boolean),
    photos,
    checklist: Array.isArray(raw.checklist) ? raw.checklist.slice(0, 80).map(i => ({ text: cleanText(i && i.text, 120), done: bool(i && i.done) })).filter(i => i.text) : null,
    palette: raw.palette && typeof raw.palette === "object" ? Object.fromEntries(["primary", "secondary", "accent", "paper", "ink", "board"].map(k => [k, cleanColor(raw.palette[k], "#2e7d4a")])) : null,
    created: num(raw.created, 0, 4e12, Date.now()), updated: num(raw.updated, 0, 4e12, Date.now())
  };
  // object ids must be unique
  const seen = new Set();
  board.objects.forEach(o => { if (seen.has(o.id)) o.id = uid(); seen.add(o.id); });
  return board;
}

/* Object helpers */
export function objName(o) {
  if (o.type === "section") return o.key === "title" ? "Project Title" : (o.key === "custom" ? (o.heading || "Custom section") : (SECTION_BY_KEY[o.key] ? SECTION_BY_KEY[o.key].name : o.heading));
  if (o.type === "text") return "Text: " + (o.text || "").split("\n")[0].slice(0, 24);
  if (o.type === "photo") return o.photoId ? ("Photo" + (o.caption ? ": " + o.caption.slice(0, 20) : "")) : "Photo spot (empty)";
  if (o.type === "chart") return (o.chart.kind === "table" ? "Table" : "Graph") + (o.chart.title ? ": " + o.chart.title.slice(0, 20) : "");
  if (o.type === "asset") return o._assetName || o.assetId;
  return o.type;
}
