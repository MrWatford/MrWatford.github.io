/* =========================================================
   Board Studio — Showcase mode (3D folded board)
   Real CSS 3D: the side panels fold on their hinges, the whole
   board turns with drag, arrow keys, or the angle buttons.
   ========================================================= */
import { renderReady } from "./export.js?v=3";

const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

export async function openShowcase(board, { onClose } = {}) {
  const ppi = 30;
  const flat = await renderReady(board, ppi);
  const slice = (x, w) => { const c = document.createElement("canvas"); c.width = w * ppi; c.height = flat.height; c.getContext("2d").drawImage(flat, x * ppi, 0, w * ppi, flat.height, 0, 0, c.width, c.height); c.className = "bs3-face"; return c; };

  const el = document.createElement("div");
  el.className = "bs3"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "3D preview of your board");
  el.innerHTML = `
    <div class="bs3-bar">
      <strong class="bs3-title">Showcase</strong>
      <div class="bs3-views" role="group" aria-label="Viewing angle">
        <button type="button" data-v="front">Front</button><button type="button" data-v="left">From left</button>
        <button type="button" data-v="right">From right</button><button type="button" data-v="above">From above</button>
        <button type="button" data-v="flat">Flat (unfolded)</button>
      </div>
      <label class="bs3-range">Fold <input type="range" min="0" max="75" value="32" data-k="fold" aria-label="How far the side panels fold in"></label>
      <label class="bs3-range">Zoom <input type="range" min="50" max="160" value="100" data-k="zoom" aria-label="Zoom"></label>
      <button type="button" class="bs3-spin" aria-pressed="false">Turn slowly</button>
      <button type="button" class="bs3-close">Back to editing</button>
    </div>
    <div class="bs3-stage" tabindex="0" aria-label="Drag or use the arrow keys to turn the board">
      <div class="bs3-room"><div class="bs3-wall"></div><div class="bs3-floor"></div></div>
      <div class="bs3-scene">
        <div class="bs3-shadow"></div>
        <div class="bs3-board">
          <div class="bs3-panel bs3-left"><div class="bs3-light"></div><div class="bs3-back"></div></div>
          <div class="bs3-panel bs3-center"><div class="bs3-light"></div><div class="bs3-back"></div></div>
          <div class="bs3-panel bs3-right"><div class="bs3-light"></div><div class="bs3-back"></div></div>
        </div>
      </div>
      <p class="bs3-hint">Drag to turn · scroll or pinch to zoom · arrow keys work too</p>
    </div>`;
  el.querySelector(".bs3-left").prepend(slice(0, 12));
  el.querySelector(".bs3-center").prepend(slice(12, 24));
  el.querySelector(".bs3-right").prepend(slice(36, 12));
  document.body.appendChild(el);
  document.body.classList.add("bs3-open");

  const st = { yaw: -14, pitch: -6, fold: 32, zoom: 1, spin: false };
  const target = Object.assign({}, st);
  const scene = el.querySelector(".bs3-scene"), left = el.querySelector(".bs3-left"), right = el.querySelector(".bs3-right");
  const lights = [...el.querySelectorAll(".bs3-light")];
  const fold = el.querySelector('[data-k="fold"]'), zoom = el.querySelector('[data-k="zoom"]');

  function apply() {
    scene.style.transform = `scale(${st.zoom}) rotateX(${st.pitch}deg) rotateY(${st.yaw}deg)`;
    left.style.transform = `rotateY(${st.fold}deg)`;
    right.style.transform = `rotateY(${-st.fold}deg)`;
    // simple lighting: light comes from the front-left
    const light = (deg) => Math.max(0, Math.min(0.42, (1 - Math.cos((deg + 18) * Math.PI / 180)) * 0.9));
    lights[0].style.opacity = light(st.yaw + st.fold).toFixed(3);
    lights[1].style.opacity = light(st.yaw).toFixed(3);
    lights[2].style.opacity = light(st.yaw - st.fold).toFixed(3);
  }
  let raf = 0, last = performance.now();
  function tick(now) {
    const dt = Math.min(64, now - last); last = now;
    if (st.spin) target.yaw += dt * 0.012;
    const ease = reduce() ? 1 : 1 - Math.pow(0.001, dt / 450);
    let moving = st.spin;
    for (const k of ["yaw", "pitch", "fold", "zoom"]) {
      const d = target[k] - st[k];
      if (Math.abs(d) > 0.01) { st[k] += d * ease; moving = true; } else st[k] = target[k];
    }
    apply();
    raf = moving ? requestAnimationFrame(tick) : 0;
  }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const VIEWS = { front: { yaw: 0, pitch: -4, fold: 32 }, left: { yaw: 32, pitch: -8, fold: 34 }, right: { yaw: -32, pitch: -8, fold: 34 }, above: { yaw: -10, pitch: -38, fold: 30 }, flat: { yaw: 0, pitch: 0, fold: 0 } };
  el.querySelector(".bs3-views").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    Object.assign(target, VIEWS[b.dataset.v]); target.spin = false; st.spin = false;
    el.querySelector(".bs3-spin").setAttribute("aria-pressed", "false");
    fold.value = target.fold; go();
  });
  fold.addEventListener("input", () => { target.fold = +fold.value; go(); });
  zoom.addEventListener("input", () => { target.zoom = zoom.value / 100; go(); });
  el.querySelector(".bs3-spin").addEventListener("click", e => {
    st.spin = !st.spin; e.currentTarget.setAttribute("aria-pressed", String(st.spin)); go();
  });

  // drag / pinch / wheel
  const stage = el.querySelector(".bs3-stage");
  const pts = new Map(); let pinch0 = 0, zoom0 = 1;
  stage.addEventListener("pointerdown", e => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); zoom0 = target.zoom; } st.spin = false; });
  stage.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1];
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); target.zoom = Math.max(0.5, Math.min(1.6, zoom0 * d / (pinch0 || d))); zoom.value = Math.round(target.zoom * 100); }
    else { target.yaw += dx * 0.35; target.pitch = Math.max(-60, Math.min(20, target.pitch - dy * 0.25)); }
    go();
  });
  const up = e => pts.delete(e.pointerId);
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.addEventListener("wheel", e => { e.preventDefault(); target.zoom = Math.max(0.5, Math.min(1.6, target.zoom * (e.deltaY > 0 ? 0.92 : 1.08))); zoom.value = Math.round(target.zoom * 100); go(); }, { passive: false });
  stage.addEventListener("keydown", e => {
    const m = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key];
    if (m) { e.preventDefault(); target.yaw += m[0]; target.pitch = Math.max(-60, Math.min(20, target.pitch + m[1])); go(); }
  });

  function close() {
    cancelAnimationFrame(raf);
    document.removeEventListener("keydown", esc, true);
    el.classList.add("bs3-leaving");
    setTimeout(() => { el.remove(); document.body.classList.remove("bs3-open"); }, reduce() ? 0 : 220);
    if (onClose) onClose();
  }
  const esc = (e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); } };
  document.addEventListener("keydown", esc, true);
  el.querySelector(".bs3-close").addEventListener("click", close);

  // opening animation: start flat, then fold in
  if (!reduce()) { st.fold = 0; st.yaw = 0; st.pitch = 0; st.zoom = 0.9; }
  apply();
  requestAnimationFrame(() => { el.classList.add("bs3-in"); go(); });
  el.querySelector(".bs3-close").focus();
  return { close };
}
