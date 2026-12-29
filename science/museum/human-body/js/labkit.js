// Shared pieces for the drawn labs: a picture on one side, short steps on the other, two questions, then a stamp.
export function lab(A, title, picture, buttons = '') {
  const { ui, el, $ } = A, w = el('bx-route bx-drawn', `<div class="bx-pic">${picture}</div><div class="bx-side"><h2 tabindex="-1">${title}</h2><p class="r-ask"></p><div class="r-mid"></div><p class="bx-say" role="status"></p><p class="bx-small2" hidden></p><div class="bx-row2">${buttons}<button type="button" class="we-btn ghost" data-x>Stop</button></div></div>`); ui.append(w); if (A.stage) A.stage.locked = true;
  $('[data-x]', w).onclick = () => A.go('explore'); $('h2', w).focus({ preventScroll: true });
  return { w, mid: $('.r-mid', w), note: (t) => { const s = $('.bx-small2', w); s.hidden = false; s.textContent = t; }, row: $('.bx-row2', w), pic: $('.bx-pic', w),
    ask: (h) => { $('.r-ask', w).innerHTML = h; }, say: (t, good) => { const s = $('.bx-say', w); s.className = 'bx-say' + (good ? ' good' : ''); s.innerHTML = t; },
    main(label, fn) { const b = el('we-btn', label, 'button'); b.type = 'button'; $('.bx-row2', w).prepend(b); b.onclick = () => { b.remove(); fn(); }; b.focus({ preventScroll: true }); return b; },
    quiz(qs, done) { w.remove(); const c = el('bx-card'); ui.append(c); const one = (i) => { if (i === qs.length) { c.remove(); done(); return; } const q = qs[i]; A.ask(c, q.q, q.a, q.right, q.why, q.wrong, () => one(i + 1)); }; one(0); } };
}
/** A canvas that fills its box and draws a W by H world. frame(ctx, t, dt) runs until stop(). */
export function screen(box, W, H, label, frame) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.className = 'bx-canvas2'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); box.append(c); let raf = 0, last = performance.now(), t = 0;
  const loop = (n) => { const dt = Math.min(.05, (n - last) / 1000), pad = 2 * (parseFloat(getComputedStyle(box).paddingLeft) || 0), cw = Math.floor(Math.min(box.clientWidth - pad, innerWidth <= 640 ? 1e9 : (box.clientHeight - pad) * W / H)), q = Math.min(2, devicePixelRatio || 1), w = Math.round(cw * q), h = Math.round(cw * H / W * q); last = n; t += dt; if (w > 4 && h > 4) { if (c.width !== w || c.height !== h) { c.width = w; c.height = h; c.style.width = cw + 'px'; c.style.height = Math.round(cw * H / W) + 'px'; } const s = Math.max(w / W, h / H); x.setTransform(s, 0, 0, s, (w - W * s) / 2, h - H * s); frame(x, t, dt); } raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  return { c, stop() { cancelAnimationFrame(raf); } };
}
