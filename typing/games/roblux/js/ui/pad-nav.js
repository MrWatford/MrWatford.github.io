// Roblux — lets a game controller drive every menu. The stick / d-pad moves a highlight to the nearest button in
// that direction, A presses it, B goes back, LB / RB switch wardrobe tabs, and left / right changes sliders and lists.
const PICK = "button, a[href], select, input:not([type=file])";
const centre = (r) => [r.left + r.width / 2, r.top + r.height / 2];

// Pure helper (unit-tested): index of the best rectangle to move to from `from` in direction (dx, dy), or -1.
export function nearestInDirection(from, rects, dx, dy) {
  const [fx, fy] = centre(from); let best = -1, bs = Infinity;
  rects.forEach((r, i) => {
    const [x, y] = centre(r), ax = x - fx, ay = y - fy, along = ax * dx + ay * dy;
    // it has to start past this button's edge, so "right" never jumps to something mostly above or below
    const past = dx > 0 ? r.left - (from.left + from.width) : dx < 0 ? from.left - (r.left + r.width) : dy > 0 ? r.top - (from.top + from.height) : from.top - (r.top + r.height); if (past < -6) return;
    // sideways gap is measured edge to edge, so wide buttons line up with everything above and below them
    const gap = dx ? Math.max(0, r.top - (from.top + from.height), from.top - (r.top + r.height)) : Math.max(0, r.left - (from.left + from.width), from.left - (r.left + r.width));
    const off = dx ? Math.abs(ay) : Math.abs(ax), score = along + gap * 3 + off * 0.35; if (score < bs) { bs = score; best = i; }
  });
  return best;
}

export class PadNav {
  constructor(back) { this.back = back; this.last = null; this.root = null; }
  items(root) { return [...root.querySelectorAll(PICK)].filter((e) => !e.disabled && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); }
  focus(e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: "nearest", inline: "nearest" }); this.last = e.getBoundingClientRect(); }
  // p = one frame of controller input from Input.uiPad()
  update(root, p) {
    if (!root || !(p.nx || p.ny || p.a || p.b || p.tab || p.scroll)) return;
    document.documentElement.classList.add("pad-nav");
    if (p.b) { this.back(); return; }
    if (p.tab) { const tabs = [...root.querySelectorAll("[role=tab]")]; if (tabs.length) { const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true"); const t = tabs[(i + p.tab + tabs.length) % tabs.length]; t.click(); t.scrollIntoView({ block: "nearest", inline: "nearest" }); } }
    if (p.scroll) { const box = root.querySelector(".cr-body") || root.querySelector(".panel") || root; box.scrollTop += p.scroll; }
    const list = this.items(root); if (!list.length) return;
    let cur = document.activeElement;
    if (!root.contains(cur) || !list.includes(cur)) { // the menu was redrawn: carry on from the same place on screen
      let pick = root.querySelector("[autofocus]"); if (!list.includes(pick)) pick = null;
      if (!pick && this.last && this.root === root) { const [lx, ly] = centre(this.last); pick = list.reduce((b, e) => { const [x, y] = centre(e.getBoundingClientRect()), d = Math.hypot(x - lx, y - ly); return d < b[1] ? [e, d] : b; }, [null, 1e9])[0]; }
      this.root = root; this.focus(pick || list[0]); if (!p.a) return; cur = document.activeElement;
    }
    this.root = root;
    if (p.a) { if (!/^(INPUT|SELECT)$/.test(cur.tagName)) { this.last = cur.getBoundingClientRect(); cur.click(); } return; }
    if (p.nx && cur.type === "range") { const st = Number(cur.step) || 0.05; cur.value = Number(cur.value) + p.nx * st; cur.dispatchEvent(new Event("input", { bubbles: true })); return; }
    if (p.nx && cur.tagName === "SELECT") { const i = Math.max(0, Math.min(cur.options.length - 1, cur.selectedIndex + p.nx)); if (i !== cur.selectedIndex) { cur.selectedIndex = i; cur.dispatchEvent(new Event("change", { bubbles: true })); } return; }
    if (p.nx || p.ny) { const i = nearestInDirection(cur.getBoundingClientRect(), list.map((e) => e.getBoundingClientRect()), p.nx, p.nx ? 0 : p.ny); if (i >= 0) this.focus(list[i]); }
  }
}
