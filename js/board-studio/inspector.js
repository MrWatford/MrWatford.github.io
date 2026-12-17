/* =========================================================
   Board Studio — "Check My Board" inspector
   Rule-based design readiness only. The percent is the share
   of design checks that pass (weighted). It is NOT a grade and
   it never checks whether the science is correct.
   ========================================================= */
import { BOARD, FOLDS, SECTIONS, SECTION_BY_KEY, SAFE_MARGIN, RESEARCH_SWAPS } from "./model.js?v=3";
import { aabb } from "./render.js?v=3";
import { contrast } from "./color.js?v=3";
import { MATERIAL_BY_ID } from "./materials.js?v=3";
import { chartStats } from "./charts.js?v=3";

export const LEVELS = {
  required: { label: "Required corrections", weight: 3, note: "Fix these so your board shows every required part clearly." },
  recommended: { label: "Recommended improvements", weight: 2, note: "These make your board easier to read and look more professional." },
  optional: { label: "Optional suggestions", weight: 1, note: "Nice extras if you have time." }
};

/* The documented rule list (shown in the Inspector's "How this check works"). */
export const RULES = [
  ["required", "All 13 required sections are on the board"],
  ["required", "The project title is filled in"],
  ["required", "Every section has content (text, a photo, a table, or a graph)"],
  ["required", "No unfinished placeholders (blanks like ___ or empty photo spots)"],
  ["required", "Nothing hangs off the edge of the board"],
  ["required", "No sample data is left on graphs or tables"],
  ["required", "No text is cut off because its box is too small"],
  ["recommended", "Nothing important crosses a fold"],
  ["recommended", "Lettering is big enough to read standing up (body 18 pt+, headings 28 pt+, title 72 pt+)"],
  ["recommended", "Text has enough contrast with its background"],
  ["recommended", "Sections don't overlap, and decorations don't cover sections"],
  ["recommended", "Graphs have a title, axis labels, and units"],
  ["recommended", "Every photo has a caption"],
  ["optional", "The board isn't cluttered with decorations"],
  ["optional", "Left and right panels feel balanced"],
  ["optional", "Items stay inside the safe margin"],
  ["optional", "The pictures section has 2–4 photos or drawings"]
];

const center = (o) => [o.x + o.w / 2, o.y + o.h / 2];
const inside = (o, s) => { const [cx, cy] = center(o); return cx >= s.x && cx <= s.x + s.w && cy >= s.y && cy <= s.y + s.h; };
function overlapArea(a, b) {
  const A = aabb(a), B = aabb(b);
  const w = Math.min(A.x2, B.x2) - Math.max(A.x, B.x), h = Math.min(A.y2, B.y2) - Math.max(A.y, B.y);
  return w > 0 && h > 0 ? w * h : 0;
}
const PLACEHOLDER = /_{3,}|\[\s*[^\]]*\s*\]|\bIf\s*…|…\s*,?\s*then\s*…|type here|your title here|lorem ipsum/i;

function boardColor(board) {
  const m = MATERIAL_BY_ID[board.background.material];
  if (!m) return "#ffffff";
  if (m.fixed) return m.colors[0];
  return board.background.color || m.colors[0];
}

export function inspect(board, opt = {}) {
  const issues = [];
  const checks = [];          // { level, pass } for the score
  const add = (level, pass, msg, ids = [], extra = {}) => { checks.push({ level, pass }); if (!pass) issues.push(Object.assign({ level, msg, ids }, extra)); };
  const objs = board.objects.filter(o => !o.hidden);
  const sections = objs.filter(o => o.type === "section");
  const byKey = {}; sections.forEach(s => { if (s.key !== "custom") byKey[s.key] = s; });
  const names = (k) => board.research && RESEARCH_SWAPS[k] ? RESEARCH_SWAPS[k] : SECTION_BY_KEY[k].name;

  // R1 sections present
  SECTIONS.forEach(s => add("required", !!byKey[s.key], `The “${names(s.key)}” section is missing.`, [], { fix: "restore", key: s.key }));

  // R2 title
  const title = byKey.title;
  if (title) add("required", !!(title.heading || "").trim(), "Type your project title.", [title.id]);

  // R3 content
  SECTIONS.filter(s => s.key !== "title").forEach(s => {
    const sec = byKey[s.key]; if (!sec) return;
    const has = (sec.body || "").trim().length > 0 ||
      objs.some(o => o !== sec && (o.type === "chart" || (o.type === "photo" && o.photoId) || (o.type === "text" && (o.text || "").trim()) || (o.type === "asset" && o.role !== "template" && (s.key === "pictures" || s.key === "variables"))) && inside(o, sec));
    add("required", has, `“${names(s.key)}” is still empty.`, [sec.id]);
  });

  // R4 placeholders
  const ph = objs.filter(o => (o.type === "section" && PLACEHOLDER.test(o.body || "")) || (o.type === "text" && (!(o.text || "").trim() || PLACEHOLDER.test(o.text))) || (o.type === "photo" && !o.photoId));
  add("required", ph.length === 0, ph.length === 1 ? "1 unfinished placeholder (an empty photo spot, empty text box, or a blank like ___)." : `${ph.length} unfinished placeholders (empty photo spots, empty text boxes, or blanks like ___).`, ph.map(o => o.id));

  // R5 out of bounds
  const oob = objs.filter(o => { const b = aabb(o); return b.x < -0.1 || b.y < -0.1 || b.x2 > BOARD.w + 0.1 || b.y2 > BOARD.h + 0.1; });
  add("required", oob.length === 0, `${oob.length} item${oob.length === 1 ? " hangs" : "s hang"} off the edge of the board.`, oob.map(o => o.id));

  // R6 sample data
  const samples = objs.filter(o => o.type === "chart" && o.chart.sample);
  add("required", samples.length === 0, "Sample data is still on a graph or table. Replace it with your own measurements.", samples.map(o => o.id));

  // R7 overflow
  const over = objs.filter(o => o._overflow);
  add("required", over.length === 0, `${over.length} text box${over.length === 1 ? " is" : "es are"} too small, so some words are cut off. Make the box bigger or the letters smaller.`, over.map(o => o.id));

  // M1 folds
  const crossing = objs.filter(o => {
    if (o.role === "template" && o.w > 30) return false;
    const b = aabb(o);
    return FOLDS.some(f => b.x < f - 0.25 && b.x2 > f + 0.25);
  });
  add("recommended", crossing.length === 0, `${crossing.length} item${crossing.length === 1 ? " crosses" : "s cross"} a fold. Things that cross a fold bend when the board stands up.`, crossing.map(o => o.id));

  // M2 lettering size
  const small = [];
  sections.forEach(s => {
    const minBody = s.key === "student" || s.key === "sources" ? 14 : 18;
    if (s.key === "title") { if ((s._fitPt || s.style.headingSize) < 72 && (s.heading || "").trim()) small.push(s); return; }
    if (s.style.bodySize < minBody && (s.body || "").trim()) small.push(s);
    else if (s.style.headerStyle !== "none" && s.style.headingSize < (s.key === "student" ? 18 : 28)) small.push(s);
  });
  objs.filter(o => o.type === "text" && (o.text || "").trim() && o.size < 16).forEach(o => small.push(o));
  objs.filter(o => o.type === "photo" && o.caption && o.captionSize < 14).forEach(o => small.push(o));
  add("recommended", small.length === 0, `${small.length} place${small.length === 1 ? " has" : "s have"} lettering that may be too small to read standing up.`, small.map(o => o.id));

  // M3 contrast
  const bc = boardColor(board);
  const low = [];
  sections.forEach(s => {
    const st = s.style, fill = st.paper === "none" ? bc : st.fill;
    if (s.key === "title") { const c = st.titleColor || st.bodyColor; if (!st.titleCutout && contrast(c, fill) < 3) low.push(s); return; }
    if ((s.body || "").trim() && contrast(st.bodyColor, fill) < 4.5) low.push(s);
    else if ((st.headerStyle === "bar" || st.headerStyle === "tab" || st.headerStyle === "ribbon") && contrast(st.headerColor, st.headerFill) < 3) low.push(s);
  });
  objs.filter(o => o.type === "text" && (o.text || "").trim() && !o.cutout).forEach(o => { if (contrast(o.color, o.bg || bc) < 3 && !(o.outline && o.outlineW > 0.02)) low.push(o); });
  add("recommended", low.length === 0, `${low.length} place${low.length === 1 ? " has" : "s have"} text that is hard to see against its background.`, low.map(o => o.id));

  // M4 overlaps and obstructions
  const ov = [];
  for (let i = 0; i < sections.length; i++) for (let j = i + 1; j < sections.length; j++) if (overlapArea(sections[i], sections[j]) > 0.3) ov.push(sections[i].id, sections[j].id);
  objs.filter(o => o.type === "asset").forEach(a => {
    sections.forEach(s => { const area = overlapArea(a, s); if (area > s.w * s.h * 0.12) ov.push(a.id); });
  });
  objs.filter(o => o.type === "text" || o.type === "photo" || o.type === "chart").forEach(o => {
    // something sitting on top of a section's heading band
    sections.forEach(s => {
      if (s.key === "title" || board.objects.indexOf(o) < board.objects.indexOf(s)) return;
      const band = { x: s.x, y: s.y, w: s.w, h: Math.min(s.h, s.style.headingSize / 72 * 1.6), rot: 0 };
      if (overlapArea(o, band) > band.w * band.h * 0.25) ov.push(o.id);
    });
  });
  const ovIds = [...new Set(ov)];
  add("recommended", ovIds.length === 0, `${ovIds.length} item${ovIds.length === 1 ? " overlaps or covers" : "s overlap or cover"} part of a section.`, ovIds);

  // M5 graph labels
  const unl = objs.filter(o => o.type === "chart" && o.chart.kind !== "table" && (!o.chart.title || (o.chart.kind !== "pie" && (!o.chart.xLabel || !o.chart.yLabel)) || (!o.chart.unit && !/\(.+\)/.test(o.chart.yLabel || ""))));
  add("recommended", unl.length === 0, `${unl.length} graph${unl.length === 1 ? " is" : "s are"} missing a title, axis label, or units.`, unl.map(o => o.id));
  const emptyCharts = objs.filter(o => o.type === "chart" && !o.chart.sample && chartStats(o.chart).numeric === 0);
  if (emptyCharts.length) add("required", false, emptyCharts.length === 1 ? "1 graph or table has no measurements typed in yet." : `${emptyCharts.length} graphs or tables have no measurements typed in yet.`, emptyCharts.map(o => o.id));

  // M6 captions
  const nocap = objs.filter(o => o.type === "photo" && o.photoId && !(o.caption || "").trim());
  add("recommended", nocap.length === 0, `${nocap.length} photo${nocap.length === 1 ? " needs" : "s need"} a caption.`, nocap.map(o => o.id));

  // O1 clutter
  const decor = objs.filter(o => o.type === "asset");
  add("optional", decor.length <= 18, `There are ${decor.length} decorations. A few well-placed ones look more professional than many.`, decor.slice(18).map(o => o.id));

  // O2 balance
  const fill = (x0, x1) => objs.filter(o => o.type !== "asset" || o.role !== "template").reduce((a, o) => { const b = aabb(o); const w = Math.max(0, Math.min(b.x2, x1) - Math.max(b.x, x0)); return a + w * (b.y2 - b.y); }, 0);
  const L = fill(0, 12), R = fill(36, 48);
  add("optional", !(L && R) || Math.max(L, R) / Math.min(L, R) < 1.6, "The left and right panels look uneven. Try spreading things out so both sides feel full.", []);

  // O3 safe margin
  const edge = objs.filter(o => { if (o.role === "template") return false; const b = aabb(o); return b.x < SAFE_MARGIN - 0.25 || b.y < SAFE_MARGIN - 0.25 || b.x2 > BOARD.w - SAFE_MARGIN + 0.25 || b.y2 > BOARD.h - SAFE_MARGIN + 0.25; });
  add("optional", edge.length === 0, `${edge.length} item${edge.length === 1 ? " is" : "s are"} very close to the edge, which can get bent or torn.`, edge.map(o => o.id));

  // O4 pictures
  const pics = byKey.pictures;
  if (pics) { const n = objs.filter(o => (o.type === "photo" && o.photoId) || (o.type === "asset" && o.role !== "template")).filter(o => inside(o, pics)).length; add("optional", n >= 2 && n <= 5, n < 2 ? "Add 2–4 photos or labeled drawings to the Pictures section." : "The Pictures section has a lot of items. Choose your best 2–4.", [pics.id]); }

  // score
  let total = 0, earned = 0;
  checks.forEach(c => { const w = LEVELS[c.level].weight; total += w; if (c.pass) earned += w; });
  const score = total ? Math.round(earned / total * 100) : 0;
  const order = { required: 0, recommended: 1, optional: 2 };
  issues.sort((a, b) => order[a.level] - order[b.level]);
  return { score, issues, passed: checks.filter(c => c.pass).length, total: checks.length };
}
