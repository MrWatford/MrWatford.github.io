// Apex Kart Racing — controls: keyboard (remappable), gamepad (Gamepad API) and touch buttons.
// read() returns { throttle, brake, steer, drift, boost, recover, pause, horn, camera } every frame.
// Keys are cleared when the tab loses focus, so nothing gets "stuck" down.

export const ACTIONS = [
  ["gas", "Accelerate"], ["brake", "Brake / reverse"], ["left", "Steer left"], ["right", "Steer right"],
  ["drift", "Drift"], ["boost", "Boost / use item"], ["recover", "Recover kart"], ["pause", "Pause"], ["camera", "Change camera"], ["horn", "Horn"],
];
export const DEFAULT_KEYS = {
  gas: ["KeyW", "ArrowUp"], brake: ["KeyS", "ArrowDown"], left: ["KeyA", "ArrowLeft"], right: ["KeyD", "ArrowRight"],
  drift: ["Space"], boost: ["KeyE", "ShiftLeft", "ShiftRight"], recover: ["KeyR"], pause: ["Escape", "KeyP"], camera: ["KeyC"], horn: ["KeyH"],
};
export const keyName = (code) => ({ Space: "Space", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", ShiftLeft: "Shift", ShiftRight: "R-Shift", Escape: "Esc" }[code] || code.replace(/^Key|^Digit/, ""));

export class Input {
  constructor(settings) {
    this.s = settings; this.down = new Set(); this.pressed = new Set();
    this.touch = { steer: 0, gas: false, brake: false, drift: false, boost: false, pause: false };
    this.padPrev = {}; this.steerKb = 0; this.active = "keyboard"; this.listening = null;
    this.onKey = (e) => {
      if (this.listening) { e.preventDefault(); const cb = this.listening; this.listening = null; cb(e.code); return; }
      const mine = this.isGameKey(e.code);
      if (mine && this.capture) e.preventDefault(); // stop page scrolling with arrows/space while racing
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code); this.active = "keyboard";
    };
    this.onUp = (e) => { this.down.delete(e.code); };
    this.clear = () => { this.down.clear(); this.pressed.clear(); this.touch.steer = 0; this.touch.gas = this.touch.brake = this.touch.drift = this.touch.boost = false; };
    addEventListener("keydown", this.onKey, { passive: false }); addEventListener("keyup", this.onUp);
    addEventListener("blur", this.clear); document.addEventListener("visibilitychange", () => { if (document.hidden) this.clear(); });
    this.capture = false;
  }
  keys() { return this.s.keys || DEFAULT_KEYS; }
  isGameKey(code) { const k = this.keys(); for (const a in k) if (k[a].includes(code)) return true; return false; }
  held(a) { for (const c of this.keys()[a] || []) if (this.down.has(c)) return true; return false; }
  tapped(a) { for (const c of this.keys()[a] || []) if (this.pressed.has(c)) return true; return false; }
  listen(cb) { this.listening = cb; }

  read(dt) {
    const out = { throttle: 0, brake: 0, steer: 0, drift: false, boost: false, recover: false, pause: false, camera: false, horn: false, menuUp: false, menuDown: false, ok: false, back: false };
    // keyboard: steering eases in/out a little so tapping feels smooth, holding gives full lock
    const L = this.held("left"), R = this.held("right");
    const target = (R ? 1 : 0) - (L ? 1 : 0);
    const rate = target === 0 ? 9 : Math.sign(target) !== Math.sign(this.steerKb) ? 12 : 6.5;
    this.steerKb += Math.max(-rate * dt, Math.min(rate * dt, target - this.steerKb));
    out.steer = this.steerKb;
    out.throttle = this.held("gas") ? 1 : 0; out.brake = this.held("brake") ? 1 : 0;
    out.drift = this.held("drift"); out.boost = this.tapped("boost"); out.recover = this.tapped("recover");
    out.pause = this.tapped("pause"); out.camera = this.tapped("camera"); out.horn = this.tapped("horn");
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const dz = this.s.deadzone ?? 0.15, sens = this.s.padSens ?? 1;
      let ax = p.axes[0] || 0; ax = Math.abs(ax) < dz ? 0 : Math.sign(ax) * (Math.abs(ax) - dz) / (1 - dz);
      ax = Math.sign(ax) * Math.pow(Math.abs(ax), 1.35) * sens;
      const b = (i) => p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5);
      const v = (i) => (p.buttons[i] ? p.buttons[i].value : 0);
      const prev = this.padPrev[p.index] || {};
      const now = { a: b(0), b: b(1), x: b(2), y: b(3), lb: b(4), rb: b(5), start: b(9), back: b(8), up: b(12), down: b(13), lt: v(6), rt: v(7) };
      const tap = (k) => now[k] && !prev[k];
      if (Math.abs(ax) > 0.01 || now.rt > 0.1 || now.lt > 0.1 || now.a) this.active = "gamepad";
      if (Math.abs(ax) > Math.abs(out.steer)) out.steer = Math.max(-1, Math.min(1, ax));
      out.throttle = Math.max(out.throttle, now.rt, now.a ? 1 : 0);
      out.brake = Math.max(out.brake, now.lt, now.x ? 1 : 0);
      out.drift = out.drift || now.rb || now.b;
      out.boost = out.boost || tap("lb") || tap("y");
      out.recover = out.recover || tap("back");
      out.pause = out.pause || tap("start");
      out.camera = out.camera || false;
      out.menuUp = tap("up") || ((p.axes[1] || 0) < -0.6 && !(prev.ay < -0.6));
      out.menuDown = tap("down") || ((p.axes[1] || 0) > 0.6 && !(prev.ay > 0.6));
      out.ok = tap("a"); out.back = tap("b");
      now.ay = p.axes[1] || 0;
      this.padPrev[p.index] = now;
    }
    // touch buttons
    const t = this.touch;
    if (t.steer) { out.steer = t.steer; this.active = "touch"; }
    if (t.gas) out.throttle = 1; if (t.brake) out.brake = 1; if (t.drift) out.drift = true;
    if (t.boost) { out.boost = true; t.boost = false; } if (t.pause) { out.pause = true; t.pause = false; }
    this.pressed.clear();
    return out;
  }

  // On-screen touch controls: two big steering pads on the left, gas/brake/drift/boost on the right.
  bindTouch(root) {
    const t = this.touch;
    const hold = (el, on, off) => {
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add("on"); on(e); });
      const end = (e) => { el.classList.remove("on"); off(e); };
      el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end); el.addEventListener("lostpointercapture", end);
    };
    const steer = root.querySelector("[data-t=steer]");
    if (steer) {
      const upd = (e) => { const r = steer.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width * 2 - 1; t.steer = Math.max(-1, Math.min(1, x * 1.6)); steer.style.setProperty("--k", t.steer.toFixed(2)); };
      hold(steer, upd, () => { t.steer = 0; steer.style.setProperty("--k", 0); });
      steer.addEventListener("pointermove", (e) => { if (steer.classList.contains("on")) upd(e); });
    }
    const btn = (name, key) => { const el = root.querySelector(`[data-t=${name}]`); if (el) hold(el, () => { t[key] = true; }, () => { if (key === "gas" || key === "brake" || key === "drift") t[key] = false; }); };
    btn("gas", "gas"); btn("brake", "brake"); btn("drift", "drift"); btn("boost", "boost"); btn("pause", "pause");
  }
}
