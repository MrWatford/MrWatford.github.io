/* =========================================================
   Board Studio — 15 board templates
   A template only changes LOOKS: background, section styles,
   fonts, and template decorations. It never changes what a
   student typed, their photos, or their graph numbers.
   Every template keeps the official 13-section layout.
   ========================================================= */
import { SECTION_BY_KEY, defaultSectionStyle, makeAsset, uid } from "./model.js?v=3";
import { DECOR, BY_ID, assetRatio } from "./assets.js?v=3";
import { shade, mix, readableOn, contrast } from "./color.js?v=3";

const panelOf = (key) => (SECTION_BY_KEY[key] ? SECTION_BY_KEY[key].panel : "center");
const byPanel = (p, key) => ({ left: p.secondary, center: p.primary, right: p.accent }[panelOf(key)] || p.primary);

/* d = decoration placement: find a decoration by category (+ word), or a project illustration slot */
const D = (cat, match, x, y, w, h, extra = {}) => Object.assign({ cat, match, x, y, w, h }, extra);
const ART = (slot, x, y, w, h) => ({ art: slot, x, y, w, h });
const titleArt = [ART(0, 13.0, 1.4, 3.6, 3.6), ART(1, 31.4, 1.4, 3.6, 3.6)];

export const TEMPLATES = [
  { id: "classic", name: "Classic Science Fair", desc: "The layout from the Science Project Guide: blue, green, and orange panels on a white board.",
    pal: { primary: "#2e7d4a", secondary: "#2f6fc4", accent: "#a5521c", paper: "#ffffff", ink: "#1b2a20", board: "#ffffff" },
    build: (p) => ({
      background: { material: "white" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: readableOn(byPanel(p, key)), fill: mix(byPanel(p, key), "#ffffff", 0.93), border: byPanel(p, key), borderW: 0.05, radius: 0.3, headerStyle: "bar", headingFont: "Fredoka", bodyFont: "Nunito Sans", bodyColor: p.ink }),
      title: { fill: "#fff8e1", border: "#c99a12", borderW: 0.08, headingFont: "Fredoka", titleColor: "#163d24", titleInset: 4 },
      decor: [...titleArt, D("equipment", "pushpin", 5.6, 0.15, 0.9, 0.9), D("equipment", "pushpin", 41.6, 0.15, 0.9, 0.9)]
    }) },
  { id: "modern-research", name: "Modern Scientific Research", desc: "Clean, confident, and modern, like a research poster.",
    pal: { primary: "#1d3f6e", secondary: "#1d8f8a", accent: "#e0a400", paper: "#ffffff", ink: "#18222e", board: "#eef2f6" },
    build: (p) => ({
      background: { material: "gradient", color: "#f4f7fa", color2: "#dde5ee" },
      section: (key) => ({ headerFill: key === "graph" || key === "data" ? p.secondary : p.primary, headerColor: "#ffffff", fill: "#ffffff", border: "", borderW: 0, radius: 0.12, headerStyle: "underline", headingFont: "Montserrat", headingBold: true, bodyFont: "Atkinson Hyperlegible", bodyColor: p.ink, shadow: true }),
      title: { fill: p.primary, border: "", borderW: 0, headingFont: "Montserrat", titleColor: "#ffffff", bodyColor: "#dbe6f3", titleInset: 0, radius: 0.12 },
      decor: [D("dividers", "double", 13.2, 7.25, 21.6, 0.4), D("shapes", "pill", 0.6, 35.45, 10.8, 0.3)]
    }) },
  { id: "academic", name: "Professional Academic", desc: "Elegant serif lettering, cream cards, and a deep navy board.",
    pal: { primary: "#1d2f5e", secondary: "#7a2333", accent: "#b8892c", paper: "#fbf7ec", ink: "#1f2430", board: "#1d2f5e" },
    build: (p) => ({
      background: { material: "color", color: p.primary },
      section: (key) => ({ headerFill: key === "title" ? p.accent : p.secondary, headerColor: "#ffffff", fill: p.paper, paper: "cardstock", border: p.accent, borderW: 0.06, radius: 0.08, headerStyle: "tab", headingFont: "Merriweather", headingBold: true, bodyFont: "Lora", bodyColor: p.ink }),
      title: { fill: p.paper, border: p.accent, borderW: 0.14, headingFont: "Merriweather", titleColor: p.primary, titleInset: 0 },
      decor: [D("corners", "flourish", 12.75, 0.95, 22.5, 6.1, { colors: [p.accent, p.accent, p.accent] })]
    }) },
  { id: "lab-notebook", name: "Laboratory Notebook", desc: "Notebook paper, masking tape, and handwritten headings, like a real lab journal.",
    pal: { primary: "#2f6fc4", secondary: "#c6362c", accent: "#2e7d4a", paper: "#fffef8", ink: "#1f2a44", board: "#c49a6c" },
    build: (p) => ({
      background: { material: "kraft", color: "#c49a6c" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: byPanel(p, key), fill: p.paper, paper: "notebook", border: "", borderW: 0, radius: 0.04, headerStyle: "underline", headingFont: "Kalam", headingBold: true, bodyFont: "Patrick Hand", bodySize: 26, bodyColor: p.ink, shadow: true }),
      title: { fill: "#fffef8", paper: "graph", border: "", borderW: 0, headingFont: "Permanent Marker", titleColor: "#1f2a44", titleInset: 4, radius: 0.04 },
      decor: [...titleArt, D("tape", "masking", 15.5, 0.2, 3.2, 1.0, { rot: -8 }), D("tape", "masking", 29.4, 0.2, 3.2, 1.0, { rot: 7 }),
        D("tape", "masking", 8.3, 0.25, 3.0, 0.95, { rot: -4 }), D("tape", "masking", 44.1, 0.25, 3.0, 0.95, { rot: 5 })]
    }) },
  { id: "nature-botany", name: "Nature and Botany", desc: "Leafy greens, soft cream cards, and ribbon headings.",
    pal: { primary: "#2e7d4a", secondary: "#6a9a3a", accent: "#b4672a", paper: "#fffdf3", ink: "#1f2d1f", board: "#f3f8f4" },
    build: (p) => ({
      background: { material: "botanical", color: "#f1f7ee", color2: p.primary },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#ffffff", fill: p.paper, paper: "cardstock", border: shade(byPanel(p, key), 0.3), borderW: 0.05, radius: 0.45, headerStyle: "ribbon", headingFont: "Baloo 2", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink }),
      title: { fill: p.paper, border: p.primary, borderW: 0.1, headingFont: "Baloo 2", titleColor: shade(p.primary, -0.3), titleInset: 4, radius: 0.6 },
      decor: [...titleArt, D("borders", "vine", 12.7, 0.9, 22.6, 6.2, { colors: [p.primary, p.secondary, p.accent] })]
    }) },
  { id: "outer-space", name: "Outer Space", desc: "A starry night board with glowing headings.",
    pal: { primary: "#6c4bd1", secondary: "#1d8f8a", accent: "#e0a400", paper: "#1c2452", ink: "#f3f5ff", board: "#141a3a" },
    build: (p) => ({
      background: { material: "space", color: "#121838" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: readableOn(byPanel(p, key)), fill: p.paper, border: shade(byPanel(p, key), 0.2), borderW: 0.05, radius: 0.35, headerStyle: "bar", headingFont: "Oswald", headingBold: true, bodyFont: "Atkinson Hyperlegible", bodyColor: p.ink, shadow: true }),
      title: { fill: "#0f1430", border: p.accent, borderW: 0.08, headingFont: "Bebas Neue", titleColor: "#ffe38a", bodyColor: "#dfe3ff", titleShadow: true, titleInset: 4 },
      decor: [...titleArt, D("stars", "sparkle", 0.4, 0.1, 1.2, 1.2, { colors: ["#ffe38a", "#ffffff", "#ffffff"] }), D("stars", "shooting", 42.8, 0.05, 4.6, 0.8, { colors: ["#ffe38a", "#ffffff", "#ffffff"] })]
    }) },
  { id: "chemistry-lab", name: "Chemistry Laboratory", desc: "Molecule pattern, crisp white cards, teal and purple tabs.",
    pal: { primary: "#1d8f8a", secondary: "#7b4fb0", accent: "#2f6fc4", paper: "#ffffff", ink: "#1d2630", board: "#f4f7fb" },
    build: (p) => ({
      background: { material: "geometric", color: "#f4f7fb", color2: p.primary },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#ffffff", fill: "#ffffff", border: byPanel(p, key), borderW: 0.04, radius: 0.25, headerStyle: "tab", headingFont: "Roboto Slab", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink }),
      title: { fill: "#ffffff", border: p.primary, borderW: 0.1, headingFont: "Roboto Slab", titleColor: shade(p.primary, -0.35), titleInset: 4 },
      decor: [...titleArt]
    }) },
  { id: "engineering-blueprint", name: "Engineering Blueprint", desc: "Blueprint grid with technical lettering, like an engineer's plan.",
    pal: { primary: "#163a6b", secondary: "#2f6fc4", accent: "#e0a400", paper: "#f7fbff", ink: "#132235", board: "#1f4f8f" },
    build: (p) => ({
      background: { material: "blueprint", color: "#1f4f8f" },
      section: (key) => ({ headerFill: p.primary, headerColor: "#ffffff", fill: p.paper, border: "#9cc3ef", borderW: 0.05, radius: 0.04, headerStyle: "bar", headingFont: "Oswald", headingBold: true, bodyFont: "Atkinson Hyperlegible", bodyColor: p.ink }),
      title: { fill: "#163a6b", border: "#ffffff", borderW: 0.06, headingFont: "Bebas Neue", titleColor: "#ffffff", bodyColor: "#cfe2fb", titleInset: 4, radius: 0.04 },
      decor: [...titleArt, D("corners", "bracket", 12.2, 0.4, 23.6, 7.2, { colors: [p.accent, "#ffffff", "#ffffff"] })]
    }) },
  { id: "earth-geology", name: "Earth and Geology", desc: "Warm kraft paper, earthy colors, and sturdy lettering.",
    pal: { primary: "#8a4b22", secondary: "#5d6f3a", accent: "#b6862c", paper: "#fbf3e4", ink: "#2b2015", board: "#c49a6c" },
    build: (p) => ({
      background: { material: "kraft", color: "#b98d5f" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#ffffff", fill: p.paper, paper: "construction", border: shade(byPanel(p, key), -0.2), borderW: 0.05, radius: 0.15, headerStyle: "bar", headingFont: "Baloo 2", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink }),
      title: { fill: "#fbf3e4", paper: "construction", border: p.primary, borderW: 0.1, headingFont: "Baloo 2", titleColor: shade(p.primary, -0.25), titleInset: 4 },
      decor: [...titleArt]
    }) },
  { id: "ocean-explorer", name: "Ocean Explorer", desc: "Sea-blue fade with rounded cards and wave trim.",
    pal: { primary: "#0f6c8f", secondary: "#1d8f8a", accent: "#2f6fc4", paper: "#ffffff", ink: "#12303d", board: "#a9dcef" },
    build: (p) => ({
      background: { material: "gradient", color: "#cdeef8", color2: "#2a7fb0" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#ffffff", fill: "#ffffff", border: "", borderW: 0, radius: 0.55, headerStyle: "bar", headingFont: "Fredoka", bodyFont: "Nunito Sans", bodyColor: p.ink, shadow: true }),
      title: { fill: "#ffffff", border: p.primary, borderW: 0.1, headingFont: "Fredoka", titleColor: p.primary, titleInset: 4, radius: 0.7 },
      decor: [...titleArt, D("dividers", "wave", 12.6, 35.2, 22.8, 0.75, { colors: ["#ffffff", p.secondary, p.accent] })]
    }) },
  { id: "wildlife", name: "Wildlife Investigation", desc: "Field-journal look: wood background and olive tabs.",
    pal: { primary: "#4f6b2d", secondary: "#8a5a2b", accent: "#2e7d4a", paper: "#fbf6e8", ink: "#2a2a1c", board: "#d9b37c" },
    build: (p) => ({
      background: { material: "wood", color: "#d6ad74" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#ffffff", fill: p.paper, paper: "cardstock", border: "", borderW: 0, radius: 0.12, headerStyle: "tab", headingFont: "Kalam", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink, shadow: true }),
      title: { fill: p.paper, paper: "kraft", border: p.primary, borderW: 0.08, headingFont: "Kalam", titleColor: shade(p.primary, -0.35), titleInset: 4 },
      decor: [...titleArt, D("tape", "washi", 2.6, 0.35, 3.0, 0.9, { rot: -6, colors: [p.primary, p.paper, p.secondary] }), D("tape", "washi", 42.4, 0.35, 3.0, 0.9, { rot: 6, colors: [p.primary, p.paper, p.secondary] })]
    }) },
  { id: "electricity-energy", name: "Electricity and Energy", desc: "High-voltage yellow on black (low-voltage experiments only!).",
    pal: { primary: "#f5c431", secondary: "#ffd95a", accent: "#ffb000", paper: "#ffffff", ink: "#16181a", board: "#1e2220" },
    build: (p) => ({
      background: { material: "black" },
      section: (key) => ({ headerFill: byPanel(p, key), headerColor: "#16181a", fill: "#ffffff", border: p.primary, borderW: 0.06, radius: 0.18, headerStyle: "bar", headingFont: "Bebas Neue", headingBold: false, headingSize: 46, bodyFont: "Atkinson Hyperlegible", bodyColor: p.ink }),
      title: { fill: "#16181a", border: p.primary, borderW: 0.12, headingFont: "Bebas Neue", titleColor: p.primary, bodyColor: "#ffffff", titleInset: 4 },
      decor: [...titleArt]
    }) },
  { id: "bold-colorful", name: "Bold and Colorful", desc: "Bright construction paper, cut-out letters, and fun stickers.",
    pal: { primary: "#e94f37", secondary: "#2f6fc4", accent: "#2e9e4a", paper: "#ffffff", ink: "#1b1f1c", board: "#ffd23f" },
    build: (p) => {
      const rainbow = ["#e94f37", "#2f6fc4", "#2e9e4a", "#7b4fb0", "#ec8a2e", "#1d8f8a", "#d6336c"];
      const keys = ["question", "background", "hypothesis", "variables", "materials", "procedure", "data", "graph", "pictures", "conclusion", "sources", "student"];
      return {
        background: { material: "construction", color: "#ffcf3f" },
        section: (key) => { const c = rainbow[Math.max(0, keys.indexOf(key)) % rainbow.length]; return { headerFill: c, headerColor: "#ffffff", fill: "#ffffff", paper: "cardstock", border: c, borderW: 0.08, radius: 0.4, headerStyle: key === "student" || key === "sources" ? "bar" : "cutout", headingFont: "Fredoka", bodyFont: "Nunito Sans", bodyColor: p.ink }; },
        title: { fill: "#ffffff", border: "#e94f37", borderW: 0.12, headingFont: "Fredoka", titleColor: "#1b1f1c", titleCutout: rainbow, titleCutoutInk: "#ffffff", titleInset: 4 },
        decor: [...titleArt, D("stickers", "star", 0.2, 0.15, 1.5, 1.5), D("stickers", "idea", 46.2, 0.15, 1.5, 1.5)]
      };
    } },
  { id: "minimalist", name: "Minimalist Presentation", desc: "Lots of white space, thin lines, and simple type.",
    pal: { primary: "#1b1f1c", secondary: "#56625a", accent: "#2e7d4a", paper: "#ffffff", ink: "#1b1f1c", board: "#ffffff" },
    build: (p) => ({
      background: { material: "white" },
      section: () => ({ headerFill: p.ink, headerColor: p.ink, fill: "#ffffff", paper: "none", border: "#cfd5d1", borderW: 0.03, radius: 0, headerStyle: "underline", headingFont: "Montserrat", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink, shadow: false }),
      title: { fill: "#ffffff", paper: "none", border: "", borderW: 0, headingFont: "Montserrat", titleColor: p.ink, bodyColor: p.accent, titleInset: 0, shadow: false },
      decor: []
    }) },
  { id: "blank-canvas", name: "Blank Creative Canvas", desc: "Plain sections with no decorations. Start from scratch!",
    pal: { primary: "#56625a", secondary: "#56625a", accent: "#56625a", paper: "#ffffff", ink: "#1b1f1c", board: "#ffffff" },
    build: (p) => ({
      background: { material: "white" },
      section: () => ({ headerFill: "#e9ecea", headerColor: p.ink, fill: "#ffffff", border: "#cfd5d1", borderW: 0.04, radius: 0.15, headerStyle: "bar", headingFont: "Nunito Sans", headingBold: true, bodyFont: "Nunito Sans", bodyColor: p.ink, shadow: false }),
      title: { fill: "#ffffff", border: "#cfd5d1", borderW: 0.04, headingFont: "Nunito Sans", titleColor: p.ink, titleInset: 0, shadow: false },
      decor: []
    }) }
];
export const TEMPLATE_BY_ID = Object.fromEntries(TEMPLATES.map(t => [t.id, t]));

/* Find a decoration by category and a word in its id or name. */
export function findDecor(cat, match) {
  const inCat = DECOR.filter(d => d.cat === cat);
  if (!inCat.length) return null;
  if (match) { const m = inCat.find(d => (d.id + " " + d.name).toLowerCase().includes(match)); if (m) return m; }
  return inCat[0];
}

/* Make sure a palette from a project config is safe to use. */
export function usablePalette(tpl, palette) {
  if (!palette) return tpl.pal;
  const p = Object.assign({}, tpl.pal);
  ["primary", "secondary", "accent"].forEach(k => { if (/^#[0-9a-f]{6}$/i.test(palette[k] || "")) p[k] = palette[k]; });
  // keep the template's paper and ink when they are dark/light by design (space, black boards)
  if (/^#[0-9a-f]{6}$/i.test(palette.paper || "") && /^#[0-9a-f]{6}$/i.test(palette.ink || "") && contrast(palette.paper, palette.ink) >= 4.5 && contrast(tpl.pal.paper, "#ffffff") < 2) { p.paper = palette.paper; p.ink = palette.ink; }
  return p;
}

/* Nudge a color darker or lighter until it reads well on a background. */
function ensureContrast(fg, bg, min) {
  if (!/^#[0-9a-f]{6}$/i.test(fg || "") || !/^#[0-9a-f]{6}$/i.test(bg || "")) return fg;
  if (contrast(fg, bg) >= min) return fg;
  const toDark = contrast("#000000", bg) >= contrast("#ffffff", bg);
  for (let t = 0.1; t <= 1.001; t += 0.1) { const c = shade(fg, toDark ? -t : t); if (contrast(c, bg) >= min) return c; }
  return toDark ? "#000000" : "#ffffff";
}
/* Every template keeps headings, titles, and text easy to read (the checker looks for this too). */
function readable(st, key) {
  const fill = /^#[0-9a-f]{6}$/i.test(st.fill || "") ? st.fill : "#ffffff";
  st.bodyColor = ensureContrast(st.bodyColor, fill, 4.5);
  if (key === "title") { if (st.titleColor) st.titleColor = ensureContrast(st.titleColor, fill, 3); return st; }
  const onBar = st.headerStyle === "bar" || st.headerStyle === "tab" || st.headerStyle === "ribbon" || st.headerStyle === "cutout";
  if (st.headerStyle === "underline" && st.headerFill !== "#ffffff") st.headerFill = ensureContrast(st.headerFill, fill, 3);
  st.headerColor = ensureContrast(st.headerColor, onBar ? st.headerFill : fill, 3);
  return st;
}
/* Apply a template to a board (in place). Keeps all student words, photos, graph data, and positions. */
export function applyTemplate(board, tplId, opts = {}) {
  const tpl = TEMPLATE_BY_ID[tplId] || TEMPLATES[0];
  const pal = usablePalette(tpl, opts.palette);
  const b = tpl.build(pal);
  board.templateId = tpl.id;
  board.palette = pal;
  board.background = Object.assign({ material: "white", color: pal.board, color2: pal.primary }, b.background);
  for (const o of board.objects) {
    if (o.type !== "section") continue;
    const keepSizes = { headingSize: o.style.headingSize, bodySize: o.style.bodySize };
    const base = defaultSectionStyle();
    if (o.key === "title") {
      Object.assign(base, { headerStyle: "none", headingSize: 110, bodySize: 34, align: "center", bodyColor: pal.ink }, b.section("title"), b.title || {});
      base.headingSize = keepSizes.headingSize || 110; base.bodySize = keepSizes.bodySize || 34; base.headerStyle = "none"; base.align = "center";
      if (b.title && b.title.bodyColor) base.bodyColor = b.title.bodyColor;
    } else {
      Object.assign(base, b.section(o.key));
      if (o.key === "student") { base.headerStyle = "underline"; }
      base.headingSize = o.key === "student" ? Math.min(keepSizes.headingSize || 22, 24) : (b.section(o.key).headingSize || keepSizes.headingSize || 40);
      base.bodySize = o.key === "student" || o.key === "sources" ? (keepSizes.bodySize || 18) : (b.section(o.key).bodySize || keepSizes.bodySize || 22);
      if (o.key === "custom") Object.assign(base, b.section("pictures"));
    }
    o.style = readable(base, o.key);
  }
  // replace template decorations
  board.objects = board.objects.filter(o => o.role !== "template");
  const art = opts.art || [];
  const add = [];
  for (const d of b.decor || []) {
    let obj = null;
    if (d.art != null) {
      const id = art[d.art]; const a = id && BY_ID.get(id);
      if (!a) continue;
      const r = assetRatio(a); let w = d.w, h = d.h;
      if (r > 1) h = w / r; else w = h * r;
      obj = makeAsset(id, { x: d.x + (d.w - w) / 2, y: d.y + (d.h - h) / 2, w, h });
    } else {
      const a = findDecor(d.cat, d.match);
      if (!a) continue;
      obj = makeAsset(a.id, { x: d.x, y: d.y, w: d.w, h: d.h, rot: d.rot || 0, colors: d.colors || null });
    }
    obj.role = "template"; obj.locked = false;
    add.push(obj);
  }
  // template decorations go just above the sections they decorate
  const lastSection = board.objects.reduce((m, o, i) => o.type === "section" ? i : m, -1);
  board.objects.splice(lastSection + 1, 0, ...add);
  return board;
}

/* Recommend templates for a project (config first, then a theme match). */
const THEME_TPL = { plants: "nature-botany", motion: "engineering-blueprint", chemistry: "chemistry-lab", heat: "modern-research", electricity: "electricity-energy",
  engineering: "engineering-blueprint", earth: "earth-geology", water: "ocean-explorer", sound: "bold-colorful", materials: "lab-notebook", light: "outer-space", biology: "wildlife" };
export function recommendTemplates(project, config) {
  const list = [];
  if (config && config.template) list.push(config.template);
  if (config && config.altTemplates) list.push(...config.altTemplates);
  if (project) list.push(THEME_TPL[project.themes[0]]);
  list.push("classic");
  return [...new Set(list.filter(id => TEMPLATE_BY_ID[id]))];
}
export const newId = uid;
