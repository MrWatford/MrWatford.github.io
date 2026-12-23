// Roblux — input. Keyboard (WASD/arrows, Space, Shift, E, Esc, M, R, C), mouse drag to orbit the camera
// (no forced pointer lock), wheel zoom, and touch: left virtual joystick, right-side drag camera,
// Jump / Interact / Sprint buttons. Everything resets when the window loses focus so keys never stick.

export class Input {
  constructor(canvas, touchRoot) {
    this.canvas = canvas; this.keys = new Set(); this.pressed = new Set();
    this.camDX = 0; this.camDY = 0; this.zoom = 0; this.enabled = true;
    this.touch = { active: false, jx: 0, jy: 0, jump: false, jumpPressed: false, sprint: false, interact: false };
    this.handlers = {}; this.dragging = false;
    // "touch" | "keys" | "pad": whatever the player used last. Touch-screen laptops start on keys and switch if tapped.
    this.device = matchMedia("(pointer: coarse)").matches ? "touch" : "keys";
    this._bind(); this._buildTouch(touchRoot);
  }
  get isTouch() { return this.device === "touch"; }
  setDevice(d) { if (d === this.device) return; this.device = d; this._emit("device", d); }
  on(name, fn) { this.handlers[name] = fn; }
  _emit(name, e) { const f = this.handlers[name]; if (f) f(e); }
  _bind() {
    const kd = (e) => {
      const k = e.code;
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(k) && this.enabled) e.preventDefault();
      this.setDevice("keys"); document.documentElement.classList.remove("pad-nav");
      if (!this.keys.has(k)) this.pressed.add(k);
      this.keys.add(k); this._emit("key", e);
    };
    const ku = (e) => { this.keys.delete(e.code); };
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    window.addEventListener("pointerdown", (e) => { document.documentElement.classList.remove("pad-nav"); this.setDevice(e.pointerType === "touch" ? "touch" : "keys"); }, true);
    window.addEventListener("blur", () => this.reset());
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.reset(); });
    // mouse drag orbit (left or right button) on the game canvas
    let lx = 0, ly = 0;
    this.canvas.addEventListener("pointerdown", (e) => { if (e.pointerType === "touch") return; this.dragging = true; lx = e.clientX; ly = e.clientY; this.canvas.setPointerCapture(e.pointerId); });
    this.canvas.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; if (document.pointerLockElement === this.canvas) { this.camDX += e.movementX; this.camDY += e.movementY; return; } if (!this.dragging) return; this.camDX += e.clientX - lx; this.camDY += e.clientY - ly; lx = e.clientX; ly = e.clientY; });
    const up = (e) => { if (e.pointerType === "touch") return; this.dragging = false; };
    this.canvas.addEventListener("pointerup", up); this.canvas.addEventListener("pointercancel", up);
    this.canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    this.canvas.addEventListener("wheel", (e) => { e.preventDefault(); this.zoom += Math.sign(e.deltaY); }, { passive: false });
  }
  _buildTouch(root) {
    if (!root) return; this.touchRoot = root;
    const stick = root.querySelector(".tc-stick"), knob = root.querySelector(".tc-knob"), look = root.querySelector(".tc-look");
    let sid = null, sx = 0, sy = 0, radius = 56, lid = null, llx = 0, lly = 0;
    const releases = [];
    const clearStick = () => {
      sid = null; knob.style.transform = ""; this.touch.jx = this.touch.jy = 0; this.touch.sprint = false;
    };
    const move = (e) => {
      if (e.pointerId !== sid) return;
      let dx = e.clientX - sx, dy = e.clientY - sy; const len = Math.hypot(dx, dy);
      if (len > radius) { dx *= radius / len; dy *= radius / len; }
      knob.style.transform = `translate(${dx}px, ${dy}px)`;
      this.touch.jx = dx / radius; this.touch.jy = -dy / radius; this.touch.sprint = len > radius * 0.92;
    };
    stick.addEventListener("pointerdown", (e) => {
      if (sid !== null) return;
      sid = e.pointerId; const b = stick.getBoundingClientRect();
      sx = b.left + b.width / 2; sy = b.top + b.height / 2; radius = Math.min(b.width, b.height) * .37;
      stick.setPointerCapture(sid); move(e); this.touch.active = true;
    });
    stick.addEventListener("pointermove", move);
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
      stick.addEventListener(name, (e) => { if (e.pointerId === sid) clearStick(); });
    look.addEventListener("pointerdown", (e) => {
      if (lid !== null) return;
      lid = e.pointerId; llx = e.clientX; lly = e.clientY; look.setPointerCapture(lid); this.touch.active = true;
    });
    look.addEventListener("pointermove", (e) => { if (e.pointerId !== lid) return; this.camDX += (e.clientX - llx) * 1.3; this.camDY += (e.clientY - lly) * 1.3; llx = e.clientX; lly = e.clientY; });
    for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
      look.addEventListener(name, (e) => { if (e.pointerId === lid) lid = null; });
    const btn = (sel, down, upFn) => {
      const b = root.querySelector(sel); if (!b) return;
      let id = null;
      const clear = () => { id = null; b.classList.remove("on"); if (upFn) upFn(); };
      releases.push(() => { const held = id; clear(); if (held !== null && b.hasPointerCapture(held)) b.releasePointerCapture(held); });
      b.addEventListener("touchstart", (e) => e.preventDefault(), { passive: false }); // otherwise the same tap also clicks a menu that opens under the finger
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (id !== null) return;
        id = e.pointerId; b.setPointerCapture(id); b.classList.add("on"); down(); this.touch.active = true;
      });
      for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
        b.addEventListener(name, (e) => { if (e.pointerId === id) clear(); });
    };
    btn(".tc-jump", () => { this.touch.jump = true; this.touch.jumpPressed = true; }, () => { this.touch.jump = false; });
    btn(".tc-act", () => { this.touch.interact = true; });
    btn(".tc-reset", () => { this.touch.reset = true; });
    this.clearTouchPointers = () => {
      const a = sid, b = lid; clearStick(); lid = null;
      if (a !== null && stick.hasPointerCapture(a)) stick.releasePointerCapture(a);
      if (b !== null && look.hasPointerCapture(b)) look.releasePointerCapture(b);
      for (const release of releases) release();
    };
  }
  // Controller input for menus (called once per frame while a menu is showing): one-shot A / B / tabs, and a
  // repeating direction while the stick or d-pad is held.
  uiPad(dt) {
    const P = this.pollPad(), o = { nx: 0, ny: 0, a: P.jumpPressed, b: P.back, x: P.x2, y: P.reset, tab: P.tab, scroll: 0, ax: P.x, ay: P.y };
    P.jumpPressed = P.interact = P.back = P.x2 = P.reset = false; P.tab = 0;
    const sx = P.dx || (Math.abs(P.x) > 0.55 && Math.abs(P.x) >= Math.abs(P.y) ? Math.sign(P.x) : 0), sy = P.dy || (Math.abs(P.y) > 0.55 && Math.abs(P.y) > Math.abs(P.x) ? -Math.sign(P.y) : 0), dir = sx + "," + sy;
    if (!sx && !sy) { P.navT = 0; P.navDir = dir; } else { P.navT = (P.navDir === dir ? P.navT || 0 : 0) - dt; if (P.navDir !== dir || P.navT <= 0) { o.nx = sx; o.ny = sx ? 0 : sy; P.navT = P.navDir === dir ? 0.13 : 0.38; } P.navDir = dir; }
    if (P.camY) { o.scroll = P.camY * 1.4; this.camDY -= P.camY; } // right stick scrolls long menus
    return o;
  }
  // Called once per fixed step: returns movement intent and consumes one-shot presses.
  // Gamepad (standard mapping): left stick move, right stick camera, A jump, B/X interact, RT/LB run,
  // Start pause, Back map. Polled each step; button presses become one-shot "pressed" events.
  pollPad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : []; let p = null;
    for (const g of pads) if (g && g.connected && g.mapping === "standard") { p = g; break; }
    const P = this.pad || (this.pad = { x: 0, y: 0, dx: 0, dy: 0, gas: 0, brake: 0, tab: 0, jump: false, run: false, prev: [] });
    if (!p) { P.x = P.y = P.camY = P.dx = P.dy = P.gas = P.brake = P.tab = 0; P.jump = P.run = P.jumpPressed = P.interact = P.back = P.x2 = P.reset = false; P.prev = []; return P; }
    const dz = (v) => (Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82);
    const b = (i) => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
    P.x = dz(p.axes[0] || 0); P.y = -dz(p.axes[1] || 0); P.dx = (b(15) ? 1 : 0) - (b(14) ? 1 : 0); P.dy = (b(13) ? 1 : 0) - (b(12) ? 1 : 0);
    P.gas = p.buttons[7] ? p.buttons[7].value : 0; P.brake = p.buttons[6] ? p.buttons[6].value : 0;
    const cx = dz(p.axes[2] || 0), cy = dz(p.axes[3] || 0); this.camDX += cx * 14; this.camDY += cy * 10; P.camY = cy * 10;
    P.jump = b(0); P.run = b(7) || b(4) || Math.hypot(P.x, P.y) > 0.95;
    const edge = (i) => b(i) && !P.prev[i];
    P.jumpPressed = edge(0); P.interact = edge(1) || edge(2); P.back = edge(1); P.x2 = edge(2); P.reset = edge(3); P.tab = (edge(5) ? 1 : 0) - (edge(4) ? 1 : 0);
    const start = edge(9), sel = edge(8); P.prev = p.buttons.map((q) => q.pressed || q.value > 0.5);
    if (Math.abs(P.x) + Math.abs(P.y) + Math.abs(cx) + Math.abs(cy) > 0.05 || P.prev.some(Boolean)) this.setDevice("pad");
    if (start) this._emit("pad", "pause"); if (sel) this._emit("pad", "map");
    return P;
  }
  bound(settings, action, fallback) { const k = settings && settings.keys && settings.keys[action]; return k || fallback; }
  sample(settings) {
    const k = this.keys, T = this.touch, P = this.pollPad();
    const J = this.bound(settings, "jump", "Space"), R = this.bound(settings, "run", "ShiftLeft"), I = this.bound(settings, "interact", "KeyE");
    let x = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0);
    let y = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
    if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
    if (Math.abs(T.jx) + Math.abs(T.jy) > 0.05) { x = T.jx; y = T.jy; }
    if (Math.abs(P.x) + Math.abs(P.y) > 0.05) { x = P.x; y = P.y; }
    const s = {
      x: this.enabled ? x : 0, y: this.enabled ? y : 0,
      jump: this.enabled && (k.has(J) || T.jump || P.jump),
      jumpPressed: this.enabled && (this.pressed.has(J) || T.jumpPressed || P.jumpPressed),
      sprint: this.enabled && (k.has(R) || (R === "ShiftLeft" && k.has("ShiftRight")) || T.sprint || P.run || (settings && settings.autoRun && (Math.abs(x) + Math.abs(y) > 0))),
      interact: this.enabled && (this.pressed.has(I) || this.pressed.has("Enter") || T.interact || P.interact),
      reset: this.enabled && (this.pressed.has("KeyR") || !!T.reset || !!P.reset),
      gas: this.enabled ? P.gas : 0, brake: this.enabled ? P.brake : 0, // controller triggers (racing)
    };
    this.pressed.clear(); T.jumpPressed = false; T.interact = false; T.reset = false; P.jumpPressed = false; P.interact = false; P.reset = false;
    return s;
  }
  takeCamera() { const d = { dx: this.camDX, dy: this.camDY, zoom: this.zoom }; this.camDX = this.camDY = 0; this.zoom = 0; return d; }
  reset() { this.keys.clear(); this.pressed.clear(); this.dragging = false; Object.assign(this.touch, { jx: 0, jy: 0, jump: false, jumpPressed: false, sprint: false, interact: false, reset: false }); this.camDX = this.camDY = 0; if (this.clearTouchPointers) this.clearTouchPointers(); this._emit("reset"); }
}
