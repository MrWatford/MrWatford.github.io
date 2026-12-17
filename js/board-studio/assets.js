/* =========================================================
   Board Studio — asset registry
   Scientific illustrations (art-a/b/c.js, fixed colors) and
   decorations (decor.js, recolorable, any shape) are SVG.
   Each is turned into an <img> once per size and drawn on canvas.
   ========================================================= */

export const ART = [];        // { id, name, cat, tags, vb, svg }
export const DECOR = [];      // { id, name, cat, tags, ratio, colors, draw }
export const BY_ID = new Map();

export const ART_CATEGORIES = [
  ["volcano", "Volcanoes"], ["botany", "Plants"], ["electricity", "Electricity"], ["astronomy", "Space"],
  ["weather", "Weather"], ["chemistry", "Chemistry"], ["magnets", "Magnets"], ["sound", "Sound"],
  ["engineering", "Engineering"], ["ocean", "Ocean"], ["geology", "Rocks & Earth"], ["anatomy", "Human body"],
  ["animals", "Animals"], ["aircraft", "Flight"], ["ecology", "Ecology & energy"], ["physics", "Forces & motion"],
  ["light", "Light"], ["heat", "Heat"], ["water", "Water"], ["food", "Food & biology"], ["lab", "Lab tools"]
];
export const DECOR_CATEGORIES = [
  ["shapes", "Shapes"], ["arrows", "Arrows"], ["stars", "Stars & sparkles"], ["borders", "Borders"], ["corners", "Corners"],
  ["tape", "Tape"], ["cutouts", "Paper cutouts"], ["frames", "Frames"], ["labels", "Labels"], ["dividers", "Dividers"],
  ["banners", "Banners & ribbons"], ["paper", "Layered paper"], ["stickers", "Stickers"], ["equipment", "Craft table"]
];
/* Illustration ids that read as diagrams (shown first in the Diagrams drawer). */
export const DIAGRAM_IDS = ["volcano-cross-section", "magma-chamber", "plant-life-cycle", "flower-parts", "leaf-veins", "roots-soil",
  "circuit-diagram", "electromagnet", "moon-phases", "bar-magnet-field", "sound-waves", "ear-diagram", "string-vibration",
  "bridge-truss", "pulley", "lever", "ocean-currents", "rock-layers", "soil-layers", "heart", "lungs", "eye", "respiratory-system",
  "wing-airflow", "water-cycle", "projectile-path", "force-arrows", "pendulum", "ramp-incline", "prism-rainbow", "mirror-reflection",
  "convex-lens", "periscope", "spectrum-bands", "cell", "ph-scale", "molecule", "seismograph", "capillary-celery"];

let loaded = null;
export function loadAssets() {
  if (loaded) return loaded;
  const V = "?v=3";   // bump with the other ?v= tags when any Board Studio file changes
  const files = ["./art-a.js" + V, "./art-b.js" + V, "./art-c.js" + V];
  loaded = Promise.all([
    ...files.map(f => import(f).then(m => m.default || []).catch(() => [])),
    import("./decor.js?v=3").then(m => m.default || []).catch(() => [])
  ]).then(([a, b, c, d]) => {
    for (const item of [...a, ...b, ...c]) {
      if (!item || !item.id || BY_ID.has(item.id)) continue;
      const it = Object.assign({ kind: "art" }, item);
      const CAT_ALIAS = { "food-biology": "food", biology: "food", "lab-tools": "lab", tools: "lab", "lab-tool": "lab", plants: "botany", magnetism: "magnets", space: "astronomy" };
      if (CAT_ALIAS[it.cat]) it.cat = CAT_ALIAS[it.cat];
      ART.push(it); BY_ID.set(it.id, it);
    }
    for (const item of d) {
      if (!item || !item.id || BY_ID.has(item.id) || typeof item.draw !== "function") continue;
      const it = Object.assign({ kind: "decor", ratio: 1, colors: ["#2e7d4a", "#f5c431", "#2f6fc4"] }, item);
      DECOR.push(it); BY_ID.set(it.id, it);
    }
    return { art: ART.length, decor: DECOR.length };
  });
  return loaded;
}

export function assetRatio(a) {
  if (!a) return 1;
  if (a.kind === "art") return a.vb[0] / a.vb[1];
  return a.ratio || 1;
}

/* Build the full SVG text for one asset at one shape. */
export function assetSVG(a, w, h, colors) {
  if (a.kind === "art") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.vb[0]} ${a.vb[1]}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet">${a.svg}</svg>`;
  }
  const r = w / h, dw = r >= 1 ? 100 * r : 100, dh = r >= 1 ? 100 : 100 / r;
  const c = [0, 1, 2].map(i => (colors && colors[i]) || a.colors[i] || a.colors[0]);
  let inner = "";
  try { inner = a.draw(dw, dh, c); } catch (e) { inner = ""; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dw.toFixed(2)} ${dh.toFixed(2)}" width="${w}" height="${h}" preserveAspectRatio="none">${inner}</svg>`;
}

const imgCache = new Map();
let onReady = () => {};
export function setAssetReadyHandler(fn) { onReady = fn; }

function bucket(px) { return Math.max(32, Math.min(2400, Math.ceil(px / 48) * 48)); }

/* Returns a ready <img> or null (and starts loading). wIn/hIn = object size in inches, ppi = pixels per inch. */
export function assetImage(a, wIn, hIn, ppi, colors) {
  if (!a) return null;
  const pw = bucket(wIn * ppi), ph = a.kind === "art" ? bucket(hIn * ppi) : Math.max(8, Math.round(pw * hIn / wIn));
  const shapeKey = a.kind === "art" ? "" : (wIn / hIn).toFixed(2);
  const key = a.id + "|" + pw + "|" + ph + "|" + shapeKey + "|" + (colors ? colors.join(",") : "");
  let e = imgCache.get(key);
  if (!e) {
    const img = new Image();
    e = { img, ready: false, failed: false };
    img.onload = () => { e.ready = true; onReady(); };
    img.onerror = () => { e.failed = true; };
    img.decoding = "async";
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(assetSVG(a, pw, ph, colors));
    imgCache.set(key, e);
    if (imgCache.size > 900) imgCache.delete(imgCache.keys().next().value);
  }
  return e.ready ? e.img : null;
}

/* Waits until every asset image needed at this ppi is loaded (for export and print). */
export function whenImagesReady(timeout = 6000) {
  const t0 = performance.now();
  return new Promise(res => {
    const check = () => {
      const pending = [...imgCache.values()].some(e => !e.ready && !e.failed);
      if (!pending || performance.now() - t0 > timeout) res(); else setTimeout(check, 40);
    };
    check();
  });
}

/* Small preview image URL for drawers (plain <img> tags). */
const thumbCache = new Map();
export function assetThumbURL(a, size = 96, colors) {
  const key = a.id + size + (colors ? colors.join() : "");
  if (!thumbCache.has(key)) {
    const r = assetRatio(a);
    const w = r >= 1 ? size : Math.round(size * r), h = r >= 1 ? Math.round(size / r) : size;
    thumbCache.set(key, "data:image/svg+xml;charset=utf-8," + encodeURIComponent(assetSVG(a, w, h, colors)));
  }
  return thumbCache.get(key);
}

export function searchAssets(list, q) {
  q = (q || "").trim().toLowerCase();
  if (!q) return list;
  const words = q.split(/\s+/);
  return list.filter(a => {
    const t = (a.name + " " + a.id + " " + a.cat + " " + (a.tags || []).join(" ")).toLowerCase();
    return words.every(w => t.includes(w));
  });
}
