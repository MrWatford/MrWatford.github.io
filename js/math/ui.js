/* Shared building blocks for the interactive math tools: elements, sliders, drawing stage, dragging, animation. */
import { rich } from "./core.js";
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "html") e.innerHTML = v;
    else if (k === "rich") e.innerHTML = rich(v);
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach((c) => { if (c !== null && c !== undefined && c !== false) e.append(c); });
  return e;
}
export const button = (label, fn, cls = "") => { const b = el("button", { type: "button", class: "ml-btn " + cls, onclick: fn }); b.innerHTML = rich(label); return b; };
let ids = 0;
export const uid = (p = "ml") => p + "-" + ++ids;

/* Saved on this device only: best scores and nothing else */
const KEY = "mathlab.v1";
export const best = (name, score) => { let all = {}; try { all = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* storage is off */ } if (score !== undefined && score > (all[name] || 0)) { all[name] = score; try { localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* storage is off */ } } return all[name] || 0; };

export function slider(label, min, max, value, step, onInput, show = String) {
  const out = el("output", {}), input = el("input", { type: "range", min, max, step, value, id: uid() });
  const paint = () => { out.innerHTML = rich(show(Number(input.value))); input.style.setProperty("--fill", ((input.value - min) / (max - min || 1)) * 100 + "%"); };
  input.addEventListener("input", () => { paint(); onInput(Number(input.value)); });
  const lab = el("label", { for: input.id }); lab.innerHTML = rich(label);
  const nudge = (d) => { input.value = Number(input.value) + d * step; input.dispatchEvent(new Event("input", { bubbles: true })); };
  const less = el("button", { type: "button", class: "ml-step", "aria-label": "Less", onclick: () => nudge(-1) }, "−"), more = el("button", { type: "button", class: "ml-step", "aria-label": "More", onclick: () => nudge(1) }, "+");
  const box = el("div", { class: "ml-slider" }, el("div", { class: "ml-slider-top" }, lab, out), el("div", { class: "ml-slider-row" }, less, input, more));
  paint();
  box.set = (v) => { input.value = v; paint(); };
  box.limit = (a, b) => { min = a; max = b; input.min = a; input.max = b; paint(); };
  return box;
}
export function choice(label, options, value, onPick) {
  const box = el("div", { class: "ml-choice", role: "group", "aria-label": label });
  const paint = (v) => [...box.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === String(v))));
  options.forEach(([v, t]) => { const b = button(t, () => { paint(v); onPick(v); }); b.dataset.v = v; box.append(b); });
  paint(value); box.set = paint;
  return box;
}

/* A demonstration: a drawing, controls, and a sentence that explains what is on the screen.
   build(d) adds controls and sets d.draw, which returns SVG (or HTML) for the stage. */
export function demo(host, def, opt = {}) {
  const stage = el("div", { class: "ml-stage" }), controls = el("div", { class: "ml-controls" }), says = el("p", { class: "ml-says" }), eqs = el("p", { class: "ml-eq" }), say = el("div", { class: "ml-say", "aria-live": "polite" }, says, eqs), whyText = el("p", {}), why = el("details", { class: "ml-why" }, el("summary", {}, "Why?"), whyText);
  const extraBox = el("div", { class: "ml-extra" }), extra = el("details", { class: "ml-more" }, el("summary", {}, def.more || "Change the numbers"), extraBox); let into = controls;
  const of = (v) => (typeof v === "function" ? v(opt) : v);
  const d = { host, stage, controls, s: {}, opt, W: 640, H: 260, handles: {}, cleanup: [], run: 0 };
  d.size = () => { const w = stage.clientWidth || 640; d.W = d.big ? 760 : Math.max(300, Math.min(720, w)); };
  /* One plain sentence, then the math on its own line. The longer reason waits behind "Why?" */
  const put = (box, t, host = box) => { const h = t ? t.split("\n").map(rich).join("<br>") : ""; if (box.innerHTML !== h) box.innerHTML = h; host.hidden = !t; };
  d.say = (t, eq, reason) => { put(says, t); put(eqs, eq); put(whyText, reason, why); };
  /* Controls added after d.more() are tucked away. d.main() goes back to the ones that always show. */
  d.more = () => { into = extraBox; }; d.main = () => { into = controls; };
  d.svg = (body, label, h = d.H, w = d.W) => '<svg viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + String(label || of(def.title)).replace(/"/g, "") + '">' + body + "</svg>";
  d.update = () => { const f = document.activeElement && stage.contains(document.activeElement) ? document.activeElement.getAttribute("data-h") : null; d.size(); const out = d.draw(); if (typeof out === "string") stage.innerHTML = out; fit(stage.querySelector(":scope > svg")); if (f) { const n = stage.querySelector('[data-h="' + f + '"]'); if (n) n.focus({ preventScroll: true }); } };
  d.slider = (name, label, min, max, value, step = 1, show) => { d.s[name] = value; const x = slider(label, min, max, value, step, (v) => { d.s[name] = v; d.stop(); if (d.changed) d.changed(name); d.update(); }, show); (d.s$ = d.s$ || {})[name] = x; into.append(x); return x; };
  d.set = (name, v) => { d.s[name] = v; if (d.s$ && d.s$[name]) d.s$[name].set(v); };
  d.choice = (name, label, options, value) => { d.s[name] = value; const c = choice(label, options, value, (v) => { d.s[name] = v; d.stop(); if (d.changed) d.changed(name); d.update(); }); (d.s$ = d.s$ || {})[name] = c; into.append(c); return c; };
  d.button = (label, fn, cls) => { const b = button(label, fn, cls); into.append(b); return b; };
  /* t runs from 0 to 1 */
  d.animate = (ms, fn, done) => { const id = ++d.run, t0 = performance.now(); if (calm()) { fn(1); if (done) done(); return; } const tick = (now) => { if (id !== d.run || !stage.isConnected) return; const t = Math.min(1, (now - t0) / ms); fn(t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); if (t < 1) requestAnimationFrame(tick); else if (done) done(); }; requestAnimationFrame(tick); };
  d.stop = () => { d.run++; };
  /* Anything drawn with data-h="name" can be dragged, or moved with the arrow keys. */
  d.handle = (name, move, nudge) => { d.handles[name] = { move, nudge }; };
  const at = (e) => { const svg = stage.querySelector("svg"), r = svg.getBoundingClientRect(), b = svg.viewBox.baseVal, k = Math.min(r.width / b.width, r.height / b.height); return [(e.clientX - r.left - (r.width - b.width * k) / 2) / k, (e.clientY - r.top - (r.height - b.height * k) / 2) / k]; };
  let held = null;
  stage.addEventListener("pointerdown", (e) => { const h = e.target.closest("[data-h]"); if (!h || !d.handles[h.getAttribute("data-h")]) return; held = h.getAttribute("data-h"); d.stop(); stage.setPointerCapture(e.pointerId); e.preventDefault(); h.focus({ preventScroll: true }); });
  stage.addEventListener("pointermove", (e) => { if (held) { d.handles[held].move(...at(e)); d.update(); } });
  const drop = () => { held = null; };
  stage.addEventListener("pointerup", drop); stage.addEventListener("pointercancel", drop);
  stage.addEventListener("keydown", (e) => { const h = e.target.getAttribute && e.target.getAttribute("data-h"), k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (h && k && d.handles[h] && d.handles[h].nudge) { e.preventDefault(); d.handles[h].nudge(...k); d.update(); } else if (e.target.getAttribute && e.target.getAttribute("data-tap") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); d.tap(e.target.getAttribute("data-tap")); } });
  stage.addEventListener("click", (e) => { const t = e.target.closest("[data-tap]"); if (t && d.tap) d.tap(t.getAttribute("data-tap"), t); });
  const full = el("button", { type: "button", class: "ml-full", "aria-label": "Show this activity full screen", title: "Full screen", html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' });
  const card = el("div", { class: "ml-demo" }, el("div", { class: "ml-head" }, el("h4", {}, of(def.title)), full), el("ol", { class: "ml-do" }, of(def.steps).map((t) => el("li", {}, el("span", { rich: t })))), stage, say, controls, extra, why);
  const wide = (on) => { d.big = on; card.classList.toggle("is-full", on); full.setAttribute("aria-label", on ? "Leave full screen" : "Show this activity full screen"); document.documentElement.classList.toggle("ml-lock", on); d.update(); };
  full.addEventListener("click", () => { if (d.big) { if (document.fullscreenElement) document.exitFullscreen(); wide(false); } else { wide(true); if (card.requestFullscreen) card.requestFullscreen().catch(() => {}); } });
  card.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && d.big) wide(false); else d.update(); });
  card.addEventListener("keydown", (e) => { if (e.key === "Escape" && d.big) wide(false); });
  host.append(card);
  def.build(d, opt); extra.hidden = !extraBox.children.length;
  let last = 0; new ResizeObserver(() => { const w = stage.clientWidth; if (w && Math.abs(w - last) > 3) { last = w; d.update(); } }).observe(stage);
  d.update();
  return d;
}

/* ---------- Drawing helpers (SVG strings) ---------- */
import { text, line, poly, dot } from "./figs.js";
export { text, line, poly, dot };
const r2 = (n) => Math.round(n * 100) / 100;
export const T = (x, y, s, c = "", a = "middle") => text(x, y, s, { c: "t " + c, a });
export const R = (x, y, w, h, c = "", rx = 4, more = "") => '<rect x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(Math.max(0, w)) + '" height="' + r2(Math.max(0, h)) + '" rx="' + rx + '" class="' + c + '" ' + more + "/>";
export const C = (x, y, r, c = "", more = "") => '<circle cx="' + r2(x) + '" cy="' + r2(y) + '" r="' + r2(r) + '" class="' + c + '" ' + more + "/>";
export const P = (d, c = "") => '<path d="' + d + '" class="' + c + '"/>';
/* A handle to drag: a big invisible target under a clear dot */
export const grip = (x, y, name, label, c = "g-a", r = 11) => '<g data-h="' + name + '" tabindex="0" role="slider" aria-label="' + label + '" class="grip">' + C(x, y, 24, "hit") + C(x, y, r, c + " knob") + "</g>";
export function arrow(x1, y1, x2, y2, c = "l-a") {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) return "";
  const h = Math.min(11, L), bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a);
  return line(x1, y1, bx, by, c) + poly([[x2, y2], [bx - 6 * Math.sin(a), by + 6 * Math.cos(a)], [bx + 6 * Math.sin(a), by - 6 * Math.cos(a)]], c.replace("l-", "f-"));
}
/* A hop from x1 to x2 above a number line */
export const hop = (x1, x2, y, h, c = "l-a") => { if (Math.abs(x2 - x1) < 2) return ""; const s = Math.sign(x2 - x1), k = c.replace("l-", "f-"); return P("M" + r2(x1) + " " + r2(y) + " Q" + r2((x1 + x2) / 2) + " " + r2(y - 2 * h) + " " + r2(x2) + " " + r2(y), c + " nofill") + poly([[x2, y + 1], [x2 - s * 9, y - 7], [x2 + s * 1, y - 11]], k); };
/* A number line. Returns the drawing and X(value). */
export function numberLine(W, y, lo, hi, step = 1, every = 1, pad = 22) {
  const X = (v) => pad + ((v - lo) / (hi - lo)) * (W - 2 * pad); let s = line(6, y, W - 6, y, "axis"), n = Math.round((hi - lo) / step); const room = (W - 2 * pad) / n; let gap = every; while (room * gap < 26) gap = gap === 1 ? 2 : gap === 2 ? 5 : gap * 2;
  for (let i = 0; i <= n; i++) { const v = lo + i * step, k = Math.round(v / step), big = k % gap === 0; s += line(X(v), y - (big ? 8 : 5), X(v), y + (big ? 8 : 5), v === 0 ? "axis0" : "tick"); if (big) s += T(X(v), y + 25, r2(v), v === 0 ? "num zero" : "num"); }
  return { X, svg: s, inv: (x) => lo + ((x - pad) / (W - 2 * pad)) * (hi - lo) };
}
/* A square coordinate plane, centered on the stage, with equal scales */
export function plane(d, max = 8, size) {
  const S = size || Math.min(d.W - 8, 420), ox = d.W / 2, oy = S / 2 + 4, u = (S - 16) / (2 * max); d.H = S + 8;
  const X = (x) => ox + x * u, Y = (y) => oy - y * u, L = max; let s = R(ox - S / 2, 4, S, S, "paper", 10);
  for (let i = -L; i <= L; i++) s += line(X(i), Y(-L), X(i), Y(L), i ? "grid" : "axis") + line(X(-L), Y(i), X(L), Y(i), i ? "grid" : "axis");
  const st = u < 16 ? (max > 10 ? 5 : 4) : 2; for (let i = st; i <= L; i += st) s += T(X(i), Y(0) + 15, i, "num s") + T(X(-i), Y(0) + 15, -i, "num s") + T(X(0) - 6, Y(i) + 4, i, "num s", "end") + T(X(0) - 6, Y(-i) + 4, -i, "num s", "end");
  const clip = (m, b) => { const e = []; for (const x of [-L, L]) { const y = m * x + b; if (Math.abs(y) <= L + 1e-9) e.push([x, y]); } if (m) for (const y of [-L, L]) { const x = (y - b) / m; if (Math.abs(x) < L) e.push([x, y]); } return e; };
  return { X, Y, u, max: L, svg: s, snap: (x, y, k = 1) => [Math.max(-L, Math.min(L, Math.round((x - ox) / u / k) * k)), Math.max(-L, Math.min(L, Math.round((oy - y) / u / k) * k))], line: (m, b, c = "l-a") => { const e = clip(m, b); return e.length < 2 ? "" : line(X(e[0][0]), Y(e[0][1]), X(e[e.length > 2 ? 2 : 1][0]), Y(e[e.length > 2 ? 2 : 1][1]), c + " thick"); }, vline: (x, c) => line(X(x), Y(-L), X(x), Y(L), c) };
}
export const sg = (n) => (n < 0 ? "(" + n + ")" : String(n));
export const nice = (n, p = 2) => String(Math.round(n * 10 ** p + (n < 0 ? -1e-7 : 1e-7)) / 10 ** p || 0);

/* A full-window layer for the Classroom Board and the games */
export function overlay(title, onClose) {
  const inner = el("div", { class: "ml-over-in" }), bar = el("div", { class: "ml-bar" }), body = el("div", { class: "ml-body" }), dlg = el("dialog", { class: "ml-over", "aria-label": title }, inner), back = document.activeElement;
  const close = () => { if (document.fullscreenElement) document.exitFullscreen(); if (onClose) onClose(); dlg.close(); dlg.remove(); document.documentElement.classList.remove("ml-lock"); if (back && back.focus) back.focus({ preventScroll: true }); };
  const full = button("Full screen", () => { if (document.fullscreenElement) document.exitFullscreen(); else if (inner.requestFullscreen) inner.requestFullscreen().catch(() => {}); }, "bar"), tools = el("div", { class: "ml-bar-tools" });
  inner.addEventListener("fullscreenchange", () => { full.textContent = document.fullscreenElement ? "Leave full screen" : "Full screen"; }); if (!inner.requestFullscreen) full.hidden = true;
  bar.append(el("h3", {}, title), tools, full, button("Close", close, "bar")); inner.append(bar, body); dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  document.body.append(dlg); document.documentElement.classList.add("ml-lock"); dlg.showModal();
  return { dlg, inner, body, tools, close, alive: () => dlg.isConnected };
}

/* Slide any label that would be cut off back inside the drawing */
function fit(svg) { if (!svg) return; const w = svg.viewBox.baseVal.width; svg.querySelectorAll("text").forEach((t) => { const b = t.getBBox(), move = b.x < 2 ? 2 - b.x : b.x + b.width > w - 2 ? w - 2 - b.x - b.width : 0; if (move) t.setAttribute("x", Number(t.getAttribute("x")) + move); }); }
