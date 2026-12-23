// Roblux — DOM UI helpers: screens, the shared panel (pause, settings, help, achievements, saves, map,
// portal cards, results, confirm dialogs), HUD, toasts and banners. Buttons only call functions given
// to them by main.js — no reward or save logic lives in the UI.
import { ACHIEVEMENTS, levelInfo } from "../game/state.js";
import { cleanKeys, keyLabel, DEFAULT_KEYS } from "../game/save.js";

export const $ = (s, r = document) => r.querySelector(s);
export const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === "class") e.className = v; else if (k === "html") e.innerHTML = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v); }
  for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
  return e;
};
export const fmtTime = (t) => { if (t == null) return "—"; const m = Math.floor(t / 60), s = t - m * 60; return `${m}:${s < 10 ? "0" : ""}${s.toFixed(1)}`; };

export class UI {
  constructor(sfx) {
    this.sfx = sfx || (() => {}); this.panelStack = []; this.onPanelClose = null;
    $("#panelClose").addEventListener("click", () => this.closePanel());
    document.addEventListener("click", (e) => { const b = e.target.closest("button, a.mbtn"); if (b && !b.disabled) this.sfx(b.classList.contains("primary") ? "ui-confirm" : "ui-click"); }, true);
    document.addEventListener("pointerover", (e) => { const b = e.target.closest && e.target.closest(".mbtn, .btn"); if (b && b !== this._hov) { this._hov = b; this.sfx("ui-hover"); } });
  }
  show(id, on = true) { const e = $("#" + id); if (e) e.hidden = !on; }
  isOpen() { return !$("#panel").hidden; }
  // ---- panel
  openPanel(title, body, opts = {}) {
    const p = $("#panel"), box = p.querySelector(".panel");
    box.classList.toggle("narrow", !!opts.narrow); box.className = "panel" + (opts.narrow ? " narrow" : "") + (opts.cls ? " " + opts.cls : "");
    $("#panelTitle").textContent = title; const b = $("#panelBody"); b.innerHTML = ""; b.append(body); box.scrollTop = 0;
    $("#panelClose").hidden = opts.closable === false;
    p.hidden = false; this.onPanelClose = opts.onClose || null; this.panelEsc = opts.closable !== false;
    requestAnimationFrame(() => { const f = b.querySelector("[autofocus]") || b.querySelector("button, input, select") || $("#panelClose"); f && f.focus({ preventScroll: true }); });
  }
  closePanel(silent) { const p = $("#panel"); if (p.hidden) return; p.hidden = true; const f = this.onPanelClose; this.onPanelClose = null; if (!silent && f) f(); }
  confirm(title, text, yes = "Yes", no = "Cancel") {
    return new Promise((res) => {
      const body = el("div", {}, el("p", {}, text), el("div", { class: "row end" }, el("button", { class: "btn ghost", onclick: () => { this.closePanel(true); res(false); } }, no), el("button", { class: "btn warm", autofocus: true, onclick: () => { this.closePanel(true); res(true); } }, yes)));
      this.openPanel(title, body, { narrow: true, onClose: () => res(false) });
    });
  }
  // ---- HUD
  hud(state) {
    const li = levelInfo(state.p.xp.total);
    $("#hudLevel").textContent = li.level; $("#hudXp").style.width = (li.into / li.need * 100).toFixed(1) + "%";
    $("#hudName").textContent = state.p.nickname; $("#hudTokens").textContent = "◆ " + state.p.wallet.tokens;
  }
  objective(text) { const o = $("#hudObj"); o.textContent = text || ""; o.classList.toggle("multi", /\n/.test(text || "")); }
  clearBanner() { clearTimeout(this._bt); $("#banner").hidden = true; const s = $("#say"); if (s) s.hidden = true; }
  prompt(text, key = "E") { const p = $("#prompt"); if (!text) { p.hidden = true; return; } $("#promptText").textContent = text; $("#promptKey").textContent = key; p.hidden = false; }
  banner(text, sub, ms = 1800) { const b = $("#banner"); b.innerHTML = ""; b.append(text); if (sub) b.append(el("small", {}, sub)); b.hidden = false; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; clearTimeout(this._bt); this._bt = setTimeout(() => (b.hidden = true), ms); }
  say(name, text, ms = 4200) {
    let b = $("#say"); if (!b) { b = el("div", { class: "say", id: "say", role: "status", "aria-live": "polite" }); document.body.append(b); }
    b.innerHTML = ""; b.append(el("b", {}, name), text); b.hidden = false; b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
    clearTimeout(this._st); this._st = setTimeout(() => (b.hidden = true), ms);
  }
  toast(icon, title, sub, cls = "") {
    const t = el("div", { class: "toast " + cls }, el("span", { class: "ti" }, icon), el("div", {}, el("b", {}, title), sub ? el("small", {}, sub) : null));
    const box = $("#toasts"); box.append(t); while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => { t.classList.add("out"); setTimeout(() => t.remove(), 350); }, 3200);
  }
  // ---- standard panels
  settingsBody(s, apply) {
    const body = el("div", {});
    const rng = (key, label, min = 0, max = 1, step = 0.05) => { const i = el("input", { type: "range", min, max, step, value: s[key], id: "set-" + key, "aria-label": label }); i.addEventListener("input", () => { s[key] = Number(i.value); apply(key); }); return el("div", { class: "set-row" }, el("label", { for: "set-" + key }, label), i); };
    const tog = (key, label) => { const b = el("button", { class: "toggle", role: "switch", "aria-checked": String(!!s[key]), "aria-label": label }); b.addEventListener("click", () => { s[key] = !s[key]; b.setAttribute("aria-checked", String(s[key])); apply(key); }); return el("div", { class: "set-row" }, el("label", {}, label), b); };
    const sel = (key, label, opts) => { const x = el("select", { id: "set-" + key }, opts.map(([v, t]) => el("option", { value: v, selected: s[key] === v }, t))); x.addEventListener("change", () => { s[key] = x.value; apply(key); }); return el("div", { class: "set-row" }, el("label", { for: "set-" + key }, label), x); };
    body.append(el("h3", {}, "Sound"), rng("master", "Master volume"), rng("music", "Music"), rng("sfx", "Sound effects"), tog("muted", "Mute everything"),
      el("h3", {}, "Graphics"), sel("quality", "Graphics quality", [["auto", "Auto (recommended)"], ["low", "Low — fastest, for older laptops"], ["medium", "Medium"], ["high", "High — best looking"]]), tog("showFps", "Show frame rate"),
      el("h3", {}, "Controls & comfort"), rng("sensitivity", "Camera sensitivity", 0.3, 2.5, 0.1), tog("invertY", "Invert camera up/down"), tog("autoCamera", "Camera follows behind you"), tog("autoRun", "Always run (no Shift needed)"), tog("reducedMotion", "Reduced motion (calmer camera, fewer particles)"), tog("bigText", "Larger text"));
    // key remapping
    const names = { jump: "Jump", run: "Run", interact: "Interact", map: "Map" };
    body.append(el("h3", {}, "Keys (click, then press the new key)"));
    for (const a of Object.keys(DEFAULT_KEYS)) {
      const b = el("button", { class: "btn", style: "justify-self:end;min-width:120px" }, keyLabel(s.keys[a]));
      b.addEventListener("click", () => {
        b.textContent = "Press a key…";
        const grab = (e) => {
          e.preventDefault(); e.stopImmediatePropagation(); window.removeEventListener("keydown", grab, true);
          if (e.code === "Escape") { b.textContent = keyLabel(s.keys[a]); return; }
          const want = Object.assign({}, s.keys, { [a]: e.code }), clean = cleanKeys(want);
          if (clean[a] !== e.code) { this.toast("⌨️", "Can't use that key", "It's already used or reserved (movement keys and Esc can't be changed)."); b.textContent = keyLabel(s.keys[a]); return; }
          s.keys = clean; b.textContent = keyLabel(e.code); apply("keys");
        };
        window.addEventListener("keydown", grab, true);
      });
      body.append(el("div", { class: "set-row" }, el("label", {}, names[a]), b));
    }
    body.append(el("div", { class: "row end" }, el("button", { class: "btn ghost", onclick: () => { s.keys = Object.assign({}, DEFAULT_KEYS); apply("keys"); [...body.querySelectorAll(".set-row .btn")].forEach((bb, i) => (bb.textContent = keyLabel(Object.values(DEFAULT_KEYS)[i]))); } }, "Reset keys")));
    body.append(el("p", {}, "Gamepads work too: left stick moves, right stick turns the camera, A jumps, B interacts, RT runs, Start pauses. In menus, move with the stick or d-pad, A picks and B goes back. In races, RT is gas, LT is brake, A drifts and Y puts the car back."));
    return body;
  }
  helpBody(isTouch, keys = DEFAULT_KEYS) {
    const k = (keys, what) => [el("div", {}, ...keys.map((x) => el("kbd", {}, x)).flatMap((n, i) => (i ? [" ", n] : [n]))), el("div", {}, what)];
    const body = el("div", {},
      el("p", {}, "Explore Aurora Junction, step up to a glowing portal and press Interact to travel. Earn Lux Tokens by finishing courses and finding hidden shards, then spend them on new looks at the Wardrobe Pavilion."),
      el("h3", {}, isTouch ? "Touch" : "Keyboard and mouse"),
      isTouch ? el("div", { class: "keys" }, ...k(["Left stick"], "Move (push all the way to run)"), ...k(["Drag right side"], "Turn the camera"), ...k(["⤒"], "Jump"), ...k(["↺"], "Back to last checkpoint (courses)"), ...k(["Use"], "Interact / use a portal"))
        : el("div", { class: "keys" }, ...k(["W", "A", "S", "D"], "Move (arrow keys work too)"), ...k([keyLabel(keys.jump)], "Jump — hold for a higher jump"), ...k([keyLabel(keys.run)], "Run"), ...k(["Drag mouse"], "Turn the camera (scroll wheel zooms)"), ...k([keyLabel(keys.interact)], "Interact / use a portal"), ...k(["R"], "Back to last checkpoint (courses)"), ...k([keyLabel(keys.map)], "Map"), ...k(["Esc"], "Pause menu")),
      isTouch ? null : el("p", {}, "Gamepad: left stick move · right stick camera · A jump · B interact · RT run · Y back to checkpoint, or the button at the top right · Start pause · Back map. In menus: stick or d-pad to move, A to pick, B to go back."),
      el("h3", {}, "Volt Circuit racing"),
      isTouch ? el("div", { class: "keys" }, ...k(["Left stick"], "Steer (the gas is automatic; pull down to brake)"), ...k(["Drift"], "Hold while turning"), ...k(["↺"], "Put the car back on the road"))
        : el("div", { class: "keys" }, ...k(["W", "S"], "Gas and brake / reverse (arrow keys work too)"), ...k(["A", "D"], "Steer"), ...k([keyLabel(keys.jump)], "Hold while turning to drift"), ...k(["R"], "Put the car back on the road")),
      el("p", {}, "Drift around corners to fill the boost bar, then let go for a burst of speed. Glowing arrow pads on the road give a free boost."),
      el("h3", {}, "Cove Life"),
      el("p", {}, `Walk up to anyone with a ! above their head and press ${isTouch ? "Use" : keyLabel(keys.interact)} to talk. Pick a job: deliver parcels, tidy the park or stock the café. Your to-do list shows at the top of the screen and glowing markers point the way. One job at a time; leaving Cove Life cancels an unfinished job. Shells, favours and the decor shop are there too.`),
      el("p", {}, `The teal town cart is parked on the north street. ${isTouch ? "Tap Use to get in, drive with the stick, and tap Use again to get out" : `Press ${keyLabel(keys.interact)} to get in or out, drive with W A S D, and ring the bell with ${keyLabel(keys.jump)}`}. If you leave it somewhere, the pause menu can call it back.`),
      el("h3", {}, "Notice Board (Aurora Junction)"),
      el("p", {}, "Three short errands with Milo, Pria and Juniper, and three challenge cards with ideas for what to play next. Nothing is timed. Cards wait as long as you like, and you can swap any card for free. The board is left of the stairs, and also in the pause menu."),
      el("h3", {}, "Creator Lab"),
      el("p", {}, "Pick a part from the tray and click (or tap) where it should go. Turn, Move, Erase and Undo fix mistakes, and the floor arrows let you build higher. Press Play to run your level. A running jump clears 2 empty squares, or 1 if you are also going up a step. Levels save by themselves on this device; Share turns one into a code or a file."),
      el("h3", {}, "Discovery District"),
      el("p", {}, "Four labs charge the rocket, in any order. Dig Site: each number counts the fossils touching that square. Star Terrace: carry the loose planets to their orbits. Circuit Works: stand on a tile and turn it until all 3 lamps glow. Animal Sanctuary: study the tracks, take the right food and follow the footprints. Then press the big red button!"),
      el("h3", {}, "Crownvale Expedition"),
      el("p", {}, "Talk to Captain Elowen, then win three Crown Gems in any order and answer the riddles at the old keep. The Quest log button at the top right explains every puzzle. Nothing there can hurt you, and each new expedition mixes up the puzzles."),
      el("h3", {}, "Tips"), el("p", {}, "Jumping is forgiving: you can still jump a moment after running off an edge, and a jump pressed just before landing still counts. Fall off a course? You pop back at the last checkpoint — no long restart."),
      el("h3", {}, "Your progress"), el("p", {}, "Roblux saves automatically in this browser on this device only. Clearing site data or using another computer starts fresh, so use Save Backup in the pause menu to download a copy you can load later."));
    return body;
  }
  achievementsBody(state) {
    const got = ACHIEVEMENTS.filter((a) => state.p.achievements[a.id]).length;
    return el("div", {}, el("p", {}, `${got} of ${ACHIEVEMENTS.length} earned. Each one shows how to unlock it.`),
      ...ACHIEVEMENTS.map((a) => { const has = !!state.p.achievements[a.id]; return el("div", { class: "ach" + (has ? " got" : "") }, el("div", { class: "ai" }, a.icon), el("div", {}, el("b", {}, a.name), el("small", {}, a.desc)), el("div", { class: "st" }, has ? "Earned ✓" : (a.tokens ? `◆ ${a.tokens}` : "Locked"))); }));
  }
}
