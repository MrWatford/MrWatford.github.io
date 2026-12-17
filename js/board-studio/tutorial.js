/* =========================================================
   Board Studio — quick tour (spotlight steps)
   Skippable, can be restarted from Help or with F1.
   Remembers that it was seen in localStorage "board-studio-tour".
   ========================================================= */
const STEPS = [
  { sel: "#bs-stage", title: "This is your board", text: "It's a 48 × 36 inch trifold, just like the real one. The dashed lines show where it folds. Click anything to select it, and double-click to type." },
  { sel: "#bs-tab-sections", title: "The 13 required sections", text: "Every board needs these sections. Open this drawer to find each one and see tips for filling it in your own words." },
  { sel: "#bs-tab-templates", title: "Pick a look", text: "Templates change colors and decorations. Your words, photos, and data always stay." },
  { sel: "#bs-props", title: "Change the selected item", text: "Colors, fonts, sizes, and frames for whatever you've selected show up here." },
  { sel: "#bs-tab-photos", title: "Add your photos", text: "Upload pictures of your real setup and measurements. They stay on this device." },
  { sel: "#bs-tab-graphs", title: "Graphs and tables", text: "Type your own measurements and Board Studio draws the graph. It never makes up results." },
  { sel: ".bs-modes", title: "Three modes", text: "Guided keeps the official layout. Creative lets you move anything. Showcase shows your board in 3D." },
  { sel: "#bs-check", title: "Check My Board", text: "Finds missing sections, tiny letters, hard-to-read colors, and more. Click a problem to jump right to it." },
  { sel: "#bs-plan", title: "Build the real board", text: "The planner prints measurements, actual-size headings, and a supply checklist for your real trifold." },
  { sel: "#bs-save", title: "Your work saves itself", text: "Boards save on this device as you work. Press Save to make a restore point, or download a board file from the File menu." }
];

let cur = -1, layer = null, app = null;

function place() {
  const s = STEPS[cur];
  let el = document.querySelector(s.sel);
  if (el && el.getBoundingClientRect().width === 0) el = null;
  const spot = layer.querySelector(".bs-tour-spot"), card = layer.querySelector(".bs-tour-card");
  card.querySelector("h2").textContent = s.title;
  card.querySelector("p").textContent = s.text;
  card.querySelector(".bs-tour-count").textContent = `${cur + 1} of ${STEPS.length}`;
  card.querySelector("[data-t=back]").disabled = cur === 0;
  card.querySelector("[data-t=next]").textContent = cur === STEPS.length - 1 ? "Finish" : "Next";
  const pad = 6;
  let r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0, right: innerWidth / 2, bottom: innerHeight / 2 };
  spot.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
  const cw = Math.min(340, innerWidth - 24), ch = card.offsetHeight || 190;
  let x, y;
  if (r.width > innerWidth * 0.6 && r.height > innerHeight * 0.5) { x = (innerWidth - cw) / 2; y = innerHeight - ch - 24; }
  else if (r.right + cw + 20 < innerWidth) { x = r.right + 14; y = r.top; }
  else if (r.left - cw - 20 > 0) { x = r.left - cw - 14; y = r.top; }
  else { x = (innerWidth - cw) / 2; y = r.bottom + 14 + ch < innerHeight ? r.bottom + 14 : Math.max(12, r.top - ch - 14); }
  card.style.left = Math.max(12, Math.min(x, innerWidth - cw - 12)) + "px";
  card.style.top = Math.max(12, Math.min(y, innerHeight - ch - 12)) + "px";
  card.style.width = cw + "px";
  card.querySelector("[data-t=next]").focus();
}
function end() {
  try { localStorage.setItem("board-studio-tour", "done"); } catch (e) {}
  if (layer) layer.remove(); layer = null; cur = -1;
  removeEventListener("resize", place);
  const st = document.getElementById("bs-stage"); if (st) st.focus();
}
export function startTour(a) {
  app = a;
  if (layer) end();
  layer = document.createElement("div");
  layer.className = "bs-tour";
  layer.innerHTML = `<div class="bs-tour-spot"></div><div class="bs-tour-card" role="dialog" aria-modal="true" aria-labelledby="bs-tour-h"><span class="bs-tour-count"></span><h2 id="bs-tour-h"></h2><p></p><div class="bs-tour-btns"><button type="button" class="bs-btn ghost small" data-t="skip">Skip tour</button><button type="button" class="bs-btn ghost small" data-t="back">Back</button><button type="button" class="bs-btn primary small" data-t="next">Next</button></div></div>`;
  document.body.appendChild(layer);
  layer.addEventListener("click", (e) => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    if (b.dataset.t === "skip") end();
    if (b.dataset.t === "back" && cur > 0) { cur--; place(); }
    if (b.dataset.t === "next") { if (cur >= STEPS.length - 1) { end(); if (app) app.toast("You're ready! Have fun designing.", "ok"); } else { cur++; place(); } }
  });
  layer.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); end(); }
    if (e.key === "ArrowRight") layer.querySelector("[data-t=next]").click();
    if (e.key === "ArrowLeft") layer.querySelector("[data-t=back]").click();
    if (e.key === "Tab") { const bs = [...layer.querySelectorAll("button:not(:disabled)")]; const i = bs.indexOf(document.activeElement); e.preventDefault(); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
  });
  addEventListener("resize", place);
  cur = 0; place();
}
/* Hook for app events (kept for future "do it" steps). */
export function tourNotify() {}
