// Orbit / explore controls with terrain collision, smooth viewpoint moves and a scripted flyover.
import * as THREE from '../../lib/three.module.min.js';

const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class ExploreControls {
  constructor(camera, dom, ground, opts = {}) {
    Object.assign(this, { camera, dom, ground });
    this.target = new THREE.Vector3(); this.dist = 400; this.az = 0; this.el = 0.4; // az: radians, 0 = looking north
    this.goal = { target: new THREE.Vector3(), dist: 400, az: 0, el: 0.4 };
    this.minDist = opts.minDist || 12; this.maxDist = opts.maxDist || 7000; this.bounds = opts.bounds; this.clearance = opts.clearance || 4;
    this.enabled = true; this.anim = null; this.keys = new Set(); this.onInteract = null;
    this.pointers = new Map(); this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    dom.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e));
    addEventListener('pointerup', (e) => this.up(e)); addEventListener('pointercancel', (e) => this.up(e));
    dom.addEventListener('wheel', (e) => { if (!this.enabled) return; e.preventDefault(); this.interrupt(); this.goal.dist = THREE.MathUtils.clamp(this.goal.dist * Math.exp(e.deltaY * 0.0012), this.minDist, this.maxDist); }, { passive: false });
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
    dom.addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyQ', 'KeyE', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract', 'PageUp', 'PageDown'].includes(e.code)) { e.preventDefault(); this.keys.add(e.code); this.interrupt(); } });
    dom.addEventListener('keyup', (e) => this.keys.delete(e.code)); dom.addEventListener('blur', () => this.keys.clear());
  }
  interrupt() { if (this.anim && this.anim.skippable !== false) { this.anim = null; this.snapGoal(); } if (this.onInteract) this.onInteract(); }
  snapGoal() { this.goal.target.copy(this.target); this.goal.dist = this.dist; this.goal.az = this.az; this.goal.el = this.el; }
  down(e) {
    if (!this.enabled) return; this.dom.focus({ preventScroll: true }); this.dom.setPointerCapture?.(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, b: e.button, shift: e.shiftKey }); this.interrupt();
  }
  up(e) { this.pointers.delete(e.pointerId); this.pinch = null; }
  move(e) {
    const p = this.pointers.get(e.pointerId); if (!p || !this.enabled) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (this.pointers.size === 2) {
      const [a, b] = [...this.pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      if (this.pinch) { this.goal.dist = THREE.MathUtils.clamp(this.goal.dist * this.pinch.d / Math.max(d, 1), this.minDist, this.maxDist); this.pan((cx - this.pinch.cx) * 0.5, (cy - this.pinch.cy) * 0.5); }
      this.pinch = { d, cx, cy }; return;
    }
    if (p.b === 2 || p.b === 1 || p.shift) this.pan(dx, dy);
    else { this.goal.az -= dx * 0.0042; this.goal.el = THREE.MathUtils.clamp(this.goal.el + dy * 0.0035, -0.15, 1.45); }
  }
  pan(dx, dy) {
    const k = this.goal.dist * 0.0016; const s = Math.sin(this.goal.az), c = Math.cos(this.goal.az);
    // screen right = (cos az, -sin az) in xz when looking toward -z at az=0
    this.goal.target.x += (-dx * c - dy * s) * k; this.goal.target.z += (dx * s - dy * c) * k;
    this.clampTarget(this.goal.target);
  }
  clampTarget(t) {
    if (this.bounds) { t.x = THREE.MathUtils.clamp(t.x, this.bounds[0], this.bounds[2]); t.z = THREE.MathUtils.clamp(t.z, this.bounds[1], this.bounds[3]); }
    t.y = this.ground(t.x, t.z);
  }
  /** fly to a view: {target:[x,y?,z], dist, az (deg, 0=north looking), el (deg)} */
  flyTo(v, dur = 3.2, done) {
    const to = { target: new THREE.Vector3(v.target[0], 0, v.target[2]), dist: v.dist, az: THREE.MathUtils.degToRad(v.az), el: THREE.MathUtils.degToRad(v.el) };
    to.target.y = v.target[1] != null ? v.target[1] : this.ground(to.target.x, to.target.z);
    let daz = to.az - this.az; daz = Math.atan2(Math.sin(daz), Math.cos(daz)); to.az = this.az + daz;
    const from = { target: this.target.clone(), dist: this.dist, az: this.az, el: this.el };
    const span = from.target.distanceTo(to.target);
    if (this.reduced) dur = 0.01;
    this.anim = { t: 0, dur, from, to, lift: Math.min(span * 0.6, 900), done, kind: 'fly' };
  }
  /** scripted flyover: keys [{pos:[x,y,z], look:[x,y,z], t:seconds}] */
  flyover(keys, done) {
    const pc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k.pos)), false, 'centripetal');
    const lc = new THREE.CatmullRomCurve3(keys.map(k => new THREE.Vector3(...k.look)), false, 'centripetal');
    this.anim = { t: 0, dur: keys[keys.length - 1].t, pc, lc, keys, done, kind: 'path' };
  }
  setView(v) { this.flyTo(v, 0.0001); this.update(1); this.anim = null; }
  update(dt) {
    const g = this.goal;
    if (this.anim) {
      const a = this.anim; a.t += dt; const u = Math.min(1, a.t / a.dur);
      if (a.kind === 'fly') {
        const k = ease(u);
        g.target.lerpVectors(a.from.target, a.to.target, k);
        g.dist = Math.exp(THREE.MathUtils.lerp(Math.log(a.from.dist), Math.log(a.to.dist), k)) + Math.sin(Math.PI * k) * a.lift;
        g.az = THREE.MathUtils.lerp(a.from.az, a.to.az, k); g.el = THREE.MathUtils.lerp(a.from.el, a.to.el, k);
        this.target.copy(g.target); this.dist = g.dist; this.az = g.az; this.el = g.el;
      } else {
        // time -> curve parameter using key times
        const ks = a.keys; let i = 0; while (i < ks.length - 2 && a.t > ks[i + 1].t) i++;
        const lt = THREE.MathUtils.clamp((a.t - ks[i].t) / (ks[i + 1].t - ks[i].t), 0, 1); const s = (i + THREE.MathUtils.smoothstep(lt, 0, 1) * 0.0 + lt) / (ks.length - 1);
        const pos = a.pc.getPoint(s), look = a.lc.getPoint(s);
        const gy = this.ground(pos.x, pos.z) + 25; if (pos.y < gy) pos.y = gy;
        this.camera.position.copy(pos); this.camera.lookAt(look);
        // keep orbit state in sync so the hand-off at the end is seamless
        const off = pos.clone().sub(look); this.target.copy(look); this.dist = off.length(); this.el = Math.asin(THREE.MathUtils.clamp(off.y / this.dist, -1, 1)); this.az = Math.atan2(off.x, off.z); this.snapGoal();
        if (u >= 1) { this.anim = null; a.done && a.done(); }
        return;
      }
      if (u >= 1) { const d = a.done; this.anim = null; d && d(); }
    } else {
      // keyboard
      const K = this.keys, r = Math.min(dt, 0.05);
      if (K.has('ArrowLeft') || K.has('KeyQ')) g.az += 1.4 * r; if (K.has('ArrowRight') || K.has('KeyE')) g.az -= 1.4 * r;
      if (K.has('ArrowUp')) g.el = Math.min(1.45, g.el + 0.9 * r); if (K.has('ArrowDown')) g.el = Math.max(-0.15, g.el - 0.9 * r);
      if (K.has('KeyW')) this.pan(0, 700 * r); if (K.has('KeyS')) this.pan(0, -700 * r); if (K.has('KeyA')) this.pan(700 * r, 0); if (K.has('KeyD')) this.pan(-700 * r, 0);
      if (K.has('Equal') || K.has('NumpadAdd') || K.has('PageUp')) g.dist = Math.max(this.minDist, g.dist * (1 - 1.6 * r));
      if (K.has('Minus') || K.has('NumpadSubtract') || K.has('PageDown')) g.dist = Math.min(this.maxDist, g.dist * (1 + 1.6 * r));
      const f = 1 - Math.exp(-dt * 7);
      this.target.lerp(g.target, f); this.dist += (g.dist - this.dist) * f; this.az += (g.az - this.az) * f; this.el += (g.el - this.el) * f;
    }
    const ce = Math.cos(this.el);
    const pos = new THREE.Vector3(this.target.x + Math.sin(this.az) * ce * this.dist, this.target.y + Math.sin(this.el) * this.dist, this.target.z + Math.cos(this.az) * ce * this.dist);
    const gy = this.ground(pos.x, pos.z) + this.clearance;
    if (pos.y < gy) { pos.y = gy; }
    this.camera.position.copy(pos); this.camera.lookAt(this.target);
  }
}
