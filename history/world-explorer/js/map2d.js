// World Explorer — 2D map fallback (no WebGL needed). Same public methods as Globe3D,
// so the rest of the app works the same: select, layers, measure, travel and challenges.
import { greatCircle, subsolarPoint, distanceKm } from './geo.js';

const D = Math.PI / 180;
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class Map2D {
  constructor(host, opts) {
    this.host = host; this.opts = opts; this.listeners = {}; this.arcs = new Map(); this.pins = new Map();
    this.c = { lat: -15, lon: -60, z: 4 }; this.layer = 'satellite'; this.night = 'real'; this.time = new Date();
    this.canvas = document.createElement('canvas'); this.canvas.className = 'we-canvas we-canvas-2d'; this.canvas.setAttribute('aria-hidden', 'true');
    host.prepend(this.canvas); this.ctx = this.canvas.getContext('2d');
    this.img = new Image(); this.img.onload = () => this.draw(); this.img.src = 'assets/textures/earth-day-4k.jpg';
    this.frameTimes = [];
    this.bind(); this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.tick = this.tick.bind(this); this.raf = requestAnimationFrame(this.tick);
  }
  on(t, fn) { (this.listeners[t] ||= []).push(fn); }
  emit(t, d) { (this.listeners[t] || []).forEach(f => f(d)); }
  get minZ() { return Math.max(this.w / 360, this.h / 170); }
  zFromDist(d) { return this.minZ * Math.max(1, (3.2 - 0.9) / Math.max(0.12, d - 0.9)); }
  distFromZ(z) { return 0.9 + (3.2 - 0.9) * this.minZ / z; }
  view() { return { lat: this.c.lat, lon: this.c.lon, dist: this.distFromZ(this.c.z) }; }
  clampView() {
    this.c.z = Math.max(this.minZ, Math.min(60, this.c.z));
    const half = this.h / 2 / this.c.z; this.c.lat = Math.max(-90 + half, Math.min(90 - half, this.c.lat));
    this.c.lon = ((this.c.lon + 540) % 360) - 180;
  }
  setView(lat, lon, dist) { this.c = { lat, lon, z: this.zFromDist(dist) }; this.clampView(); this.changed(); }
  changed() { this.dirty = true; this.emit('camera', this.view()); }
  zoomBy(f) { this.stopAnim(); this.c.z /= f; this.clampView(); this.changed(); }
  rotateBy(dLat, dLon) { this.stopAnim(); this.c.lat += dLat; this.c.lon += dLon; this.clampView(); this.changed(); }
  stopAnim() { if (this.anim) { const a = this.anim; this.anim = null; a.onCancel && a.onCancel(); } }
  xy(lat, lon) {
    let dl = lon - this.c.lon; dl = ((dl + 540) % 360) - 180;
    return { x: this.w / 2 - (this.ox || 0) + dl * this.c.z, y: this.h / 2 - (lat - this.c.lat) * this.c.z };
  }
  project(lat, lon) { const p = this.xy(lat, lon); return { ...p, facing: p.x > -50 && p.x < this.w + 50 && p.y > -50 && p.y < this.h + 50 ? 1 : -1 }; }
  rayLatLon(cx, cy) {
    const r = this.canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top;
    const lat = this.c.lat - (y - this.h / 2) / this.c.z; if (lat > 90 || lat < -90) return null;
    return { lat, lon: ((this.c.lon + (x - this.w / 2 + (this.ox || 0)) / this.c.z + 540) % 360) - 180 };
  }
  centerLatLon() { return { lat: this.c.lat, lon: this.c.lon }; }
  kmPerPixel() { return 111.2 / this.c.z * Math.cos(this.c.lat * D); }
  flyTo(lat, lon, dist, { duration, onDone, onProgress, instant } = {}) {
    this.stopAnim();
    const from = { ...this.c }, to = { lat, lon, z: this.zFromDist(dist ?? this.view().dist) };
    let dLon = ((to.lon - from.lon + 540) % 360) - 180;
    const dur = instant ? 0 : (duration ?? Math.min(3000, 700 + distanceKm(from, to) / 6));
    const h = { t0: performance.now(), done: false,
      step: now => {
        const t = dur ? Math.min(1, (now - h.t0) / dur) : 1, e = ease(t), out = Math.sin(Math.PI * e) * 0.45;
        this.c = { lat: from.lat + (to.lat - from.lat) * e, lon: from.lon + dLon * e, z: (from.z + (to.z - from.z) * e) * (1 - out * 0.6) };
        this.clampView(); this.changed(); onProgress && onProgress(t, e);
        if (t >= 1) { h.done = true; this.anim = null; onDone && onDone(); }
      },
      skip: () => { if (!h.done) { h.t0 = -1e9; h.step(performance.now()); } },
      cancel: () => { if (!h.done) { h.done = true; this.anim = null; h.onCancel && h.onCancel(); } } };
    this.anim = h; if (!dur) h.step(performance.now()); return h;
  }
  // ---- same API as the globe ----
  setBorders(countries) {
    this.countries = countries;
    const c = document.createElement('canvas'); c.width = 4096; c.height = 2048; const g = c.getContext('2d');
    g.strokeStyle = 'rgba(246,223,160,0.75)'; g.lineWidth = 1.1; g.lineJoin = 'round';
    g.beginPath();
    for (const k of countries) for (const poly of k.p) { const r = poly[0];
      for (let i = 0; i < r.length; i += 2) { const x = (r[i] + 180) / 360 * 4096, y = (90 - r[i + 1]) / 180 * 2048; i ? g.lineTo(x, y) : g.moveTo(x, y); } }
    g.stroke(); this.borderCanvas = c; this.dirty = true;
  }
  setBorderStyle() {}
  setOffset(x) { this.ox = x || 0; this.dirty = true; }
  setSelected(c) { this.sel = c; this.dirty = true; }
  setHover(c) { if (c !== this.hov) { this.hov = c; this.dirty = true; } }
  setLines(key, rings, color, opacity, visible = true) { this.lines = this.lines || {}; this.lines[key] = visible ? { rings, color, opacity } : null; this.dirty = true; }
  setLayer(l) { this.layer = l; this.dirty = true; }
  setStars() {} setClouds() {} setCloudsMove() {}
  overlayChanged() { this.dirty = true; }
  setNight(m) { this.night = m; this.shade = null; this.dirty = true; }
  setTime(d) { this.time = new Date(d); this.shade = null; this.dirty = true; }
  setArc(id, a, b, { color = 0xffd25a, dashed = false, progress = 1 } = {}) { this.arcs.set(id, { pts: greatCircle(a, b, 96), color, dashed, progress }); this.dirty = true; }
  removeArc(id) { this.arcs.delete(id); this.dirty = true; }
  clearArcs(p = '') { [...this.arcs.keys()].filter(k => k.startsWith(p)).forEach(k => this.arcs.delete(k)); this.dirty = true; }
  setPin(id, lat, lon) { this.pins.set(id, { lat, lon }); this.dirty = true; }
  removePin(id) { this.pins.delete(id); this.dirty = true; }
  fps() { const a = this.frameTimes; return a.length ? Math.round(1000 / (a.reduce((s, x) => s + x, 0) / a.length)) : 0; }

  nightShade() {
    if (this.shade) return this.shade;
    const c = document.createElement('canvas'); c.width = 360; c.height = 180; const g = c.getContext('2d'), im = g.createImageData(360, 180);
    const s = subsolarPoint(this.time), sx = Math.cos(s.lat * D) * Math.cos(s.lon * D), sy = Math.sin(s.lat * D), sz = -Math.cos(s.lat * D) * Math.sin(s.lon * D);
    for (let j = 0; j < 180; j++) for (let i = 0; i < 360; i++) {
      const lat = 89.5 - j, lon = i - 179.5, x = Math.cos(lat * D) * Math.cos(lon * D), y = Math.sin(lat * D), z = -Math.cos(lat * D) * Math.sin(lon * D);
      const ndl = x * sx + y * sy + z * sz, a = Math.max(0, Math.min(1, (0.1 - ndl) / 0.25)) * 0.62, k = (j * 360 + i) * 4;
      im.data[k] = 4; im.data[k + 1] = 10; im.data[k + 2] = 26; im.data[k + 3] = a * 255;
    }
    g.putImageData(im, 0, 0); this.shade = c; return c;
  }
  drawWorld(src, sw, sh) {
    const { ctx } = this, z = this.c.z, wpx = 360 * z, x0 = this.w / 2 - (this.ox || 0) - (this.c.lon + 180) * z, y0 = this.h / 2 - (90 - this.c.lat) * z;
    for (let k = -1; k <= 1; k++) ctx.drawImage(src, 0, 0, sw, sh, x0 + k * wpx, y0, wpx, 180 * z);
  }
  draw() {
    const { ctx } = this; ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#071526'; ctx.fillRect(0, 0, this.w, this.h);
    if (this.img.complete && this.img.naturalWidth) {
      ctx.globalAlpha = this.layer === 'political' ? 0.55 : 1; this.drawWorld(this.img, this.img.naturalWidth, this.img.naturalHeight); ctx.globalAlpha = 1;
    }
    if (this.night === 'real') this.drawWorld(this.nightShade(), 360, 180);
    const ov = this.opts.overlayCanvas; this.drawWorld(ov, ov.width, ov.height);
    if (this.borderCanvas && this.showBorders !== false) this.drawWorld(this.borderCanvas, 4096, 2048);
    const poly = (rings, stroke, lw) => {
      ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath();
      for (const r of rings) { let last = null;
        for (let i = 0; i < r.length; i += 2) { const p = this.xy(r[i + 1], r[i]);
          if (last && Math.abs(p.x - last.x) > this.w / 2) ctx.moveTo(p.x, p.y); else if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); last = p; } }
      ctx.stroke();
    };
    if (this.lines) for (const l of Object.values(this.lines)) if (l) poly(l.rings, '#' + l.color.toString(16).padStart(6, '0'), 1.4);
    if (this.hov) poly(this.hov.p.map(p => p[0]), 'rgba(255,255,255,0.85)', 1.5);
    if (this.sel) poly(this.sel.p.map(p => p[0]), '#ffd25a', 2.5);
    for (const a of this.arcs.values()) {
      ctx.setLineDash(a.dashed ? [7, 5] : []); ctx.strokeStyle = '#' + a.color.toString(16).padStart(6, '0'); ctx.lineWidth = 2.2; ctx.beginPath();
      const n = Math.max(1, Math.round(a.pts.length * a.progress)); let last = null;
      a.pts.slice(0, n).forEach((p, i) => { const q = this.xy(p.lat, p.lon); if (!i || (last && Math.abs(q.x - last.x) > this.w / 2)) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y); last = q; });
      ctx.stroke(); ctx.setLineDash([]);
    }
    for (const p of this.pins.values()) { const q = this.xy(p.lat, p.lon); ctx.fillStyle = '#ffd25a'; ctx.beginPath(); ctx.arc(q.x, q.y, 5, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
    this.dirty = false;
  }
  tick(now) {
    this.raf = requestAnimationFrame(this.tick);
    const dt = now - (this.last || now); this.last = now; this.frameTimes.push(dt || 16); if (this.frameTimes.length > 60) this.frameTimes.shift();
    if (this.anim) this.anim.step(now);
    else if (this.vel && Math.abs(this.vel.x) + Math.abs(this.vel.y) > 0.05) {
      this.c.lon -= this.vel.x / this.c.z; this.c.lat += this.vel.y / this.c.z; this.vel.x *= 0.9; this.vel.y *= 0.9; this.clampView(); this.changed();
    }
    if (this.dirty) this.draw();
    this.emit('frame', dt);
  }
  bind() {
    const el = this.canvas, pts = new Map(); let drag = null, pinch = null, moved = 0, t0 = 0;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); this.stopAnim(); this.emit('interact'); this.vel = null;
      if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY }; moved = 0; t0 = performance.now(); }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: this.c.z }; drag = null; } });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') this.emit('hover', { x: e.clientX, y: e.clientY, ll: this.rayLatLon(e.clientX, e.clientY) }); return; }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; this.c.z = pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d; this.clampView(); this.changed(); moved = 99; return; }
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; moved += Math.abs(dx) + Math.abs(dy);
      this.c.lon -= dx / this.c.z; this.c.lat += dy / this.c.z; this.clampView(); this.changed(); this.vel = this.opts.inertia() ? { x: dx, y: dy } : null; drag = { x: e.clientX, y: e.clientY };
    });
    const up = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (!pts.size) { if (moved < 7 && performance.now() - t0 < 600) { this.vel = null; this.emit('pick', { x: e.clientX, y: e.clientY, ll: this.rayLatLon(e.clientX, e.clientY), pointer: e.pointerType }); } drag = null; } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', () => this.emit('hover', null));
    el.addEventListener('wheel', e => { e.preventDefault(); this.emit('interact'); this.zoomBy(Math.exp(e.deltaY * 0.0015)); }, { passive: false });
  }
  resize() {
    const r = this.host.getBoundingClientRect(); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height); this.dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = this.w * this.dpr; this.canvas.height = this.h * this.dpr; this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
    this.clampView(); this.changed();
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.canvas.remove(); }
}
