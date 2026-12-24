// Geography Academy — shared unlabeled map (equirectangular canvas) used by several games.
// Drag, pinch or wheel to move; on the keyboard arrows pan, + and − zoom, Enter drops a pin at the crosshair.
import { clamp, reducedMotion, asset } from './academy.js?v=3';
import { distanceKm, greatCircle, wrapLon } from '../js/geo.js';

export const VIEWS = { world: [-180, -58, 180, 84], Africa: [-20, -36, 54, 38], Europe: [-25, 34, 45, 71], Asia: [25, -11, 150, 56], 'North America': [-170, 6, -50, 75], 'South America': [-84, -56, -33, 13], Oceania: [110, -48, 200, 4] };

export class PinMap {
  constructor(host, geo, opts) {
    this.host = host; this.geo = geo; this.opts = opts; this.marks = {};
    host.innerHTML = `<canvas class="ac-map-canvas" tabindex="0" role="application" aria-label="World map without labels. Drag or use arrow keys to move, plus and minus to zoom, Enter to drop a pin at the crosshair."></canvas>
      <div class="ac-map-cross" aria-hidden="true"></div>
      <div class="ac-map-tools" role="group" aria-label="Map controls">
        <button type="button" data-z="in" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>
        <button type="button" data-z="out" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button>
        <button type="button" data-z="home" aria-label="Reset the map view"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l9-7 9 7M5 10v10h14V10"/></svg></button></div>`;
    this.cv = host.querySelector('canvas'); this.g = this.cv.getContext('2d');
    this.img = new Image(); this.img.onload = () => this.draw(); this.img.src = asset('assets/textures/earth-physical-2k.jpg');
    this.paths = geo.map(c => { const p = new Path2D(); c.p.forEach(poly => poly.forEach(r => { for (let i = 0; i < r.length; i += 2) i ? p.lineTo(r[i], -r[i + 1]) : p.moveTo(r[i], -r[i + 1]); p.closePath(); })); return p; });
    this.byId = Object.fromEntries(geo.map((c, i) => [c.id, i]));
    this.resize(); this.home();
    this.ro = new ResizeObserver(() => { this.resize(); this.draw(); }); this.ro.observe(host);
    this.bind();
  }
  destroy() { this.ro.disconnect(); }
  resize() { const r = this.host.getBoundingClientRect(); this.dpr = Math.min(2, window.devicePixelRatio || 1); this.w = Math.max(200, r.width); this.h = Math.max(200, r.height); this.cv.width = this.w * this.dpr; this.cv.height = this.h * this.dpr; }
  home() { const b = this.opts.box || VIEWS[this.opts.region] || VIEWS.world; this.c = { lon: (b[0] + b[2]) / 2, lat: (b[1] + b[3]) / 2 }; this.s = Math.min(this.w / (b[2] - b[0]), this.h / (b[3] - b[1])); this.minS = this.s * 0.75; this.clampView(); this.draw(); }
  clampView() { this.s = clamp(this.s, this.minS, 80); const half = this.h / 2 / this.s; this.c.lat = half >= 90 ? 0 : clamp(this.c.lat, -90 + half, 90 - half); if (this.c.lon > 360) this.c.lon -= 360; if (this.c.lon < -360) this.c.lon += 360; }
  toXY(lon, lat) { return [(lon - this.c.lon) * this.s + this.w / 2, (this.c.lat - lat) * this.s + this.h / 2]; }
  toLL(x, y) { return { lon: this.c.lon + (x - this.w / 2) / this.s, lat: this.c.lat - (y - this.h / 2) / this.s }; }
  zoomAt(f, x = this.w / 2, y = this.h / 2) { const a = this.toLL(x, y); this.s *= f; this.clampView(); const b = this.toLL(x, y); this.c.lon += a.lon - b.lon; this.c.lat += a.lat - b.lat; this.clampView(); this.draw(); }
  pan(dx, dy) { this.c.lon -= dx / this.s; this.c.lat += dy / this.s; this.clampView(); this.draw(); }
  copies() { const L = this.c.lon - this.w / 2 / this.s, R = this.c.lon + this.w / 2 / this.s, out = []; for (let k = -2; k <= 2; k++) if (-180 + k * 360 < R && 180 + k * 360 > L) out.push(k * 360); return out; }
  /** lon shifted by 360s so it is closest to ref */
  near(lon, ref) { while (lon - ref > 180) lon -= 360; while (ref - lon > 180) lon += 360; return lon; }
  draw() {
    const g = this.g, dpr = this.dpr, s = this.s, o = this.opts;
    if (this.s > 14 && !this.hi) { this.hi = new Image(); this.hi.onload = () => { this.img = this.hi; this.draw(); }; this.hi.src = asset('assets/textures/earth-physical-4k.jpg'); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bg = g.createLinearGradient(0, 0, 0, this.h); bg.addColorStop(0, '#0d2c40'); bg.addColorStop(1, '#081a28'); g.fillStyle = bg; g.fillRect(0, 0, this.w, this.h);
    const ox = this.w / 2 - this.c.lon * s, oy = this.h / 2 + this.c.lat * s;
    for (const k of this.copies()) {
      const [x0, y0] = this.toXY(-180 + k, 90);
      if (this.img.complete && this.img.naturalWidth) { g.globalAlpha = 0.92; g.drawImage(this.img, Math.floor(x0), y0, Math.ceil(360 * s) + 1, 180 * s); g.globalAlpha = 1; }
      g.setTransform(s * dpr, 0, 0, s * dpr, (ox + k * s) * dpr, oy * dpr);
      // dim land outside the chosen continent
      if (o.region && o.region !== 'world') { g.fillStyle = 'rgba(4,14,10,.55)'; this.geo.forEach((c, i) => { if (c.cont !== o.region && c.id !== o.keep) g.fill(this.paths[i], 'evenodd'); }); }
      (this.marks.lit || []).forEach(([i, col]) => { if (i == null) return; g.fillStyle = col || 'rgba(127,216,160,.45)'; g.fill(this.paths[i], 'evenodd'); });
      (this.marks.areas || []).forEach(([p, col]) => { g.fillStyle = col; g.fill(p); g.strokeStyle = '#fff3cf'; g.lineWidth = 1.4 / s; g.stroke(p); });
      if (this.marks.country != null) { g.fillStyle = 'rgba(246,206,110,.55)'; g.fill(this.paths[this.marks.country], 'evenodd'); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2.2 / s; g.stroke(this.paths[this.marks.country]); }
      g.strokeStyle = o.faint ? 'rgba(255,248,225,.16)' : 'rgba(255,248,225,.55)'; g.lineWidth = (o.faint ? 0.6 : 0.8) / s; g.lineJoin = 'round';
      this.paths.forEach(p => g.stroke(p));
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // vignette
    const v = g.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.35, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = v; g.fillRect(0, 0, this.w, this.h);
    const m = this.marks;
    this.extras(g, m);
    if (m.guess && m.truth) {
      const gl = m.guess.lon, pts = greatCircle({ lat: m.guess.lat, lon: wrapLon(gl) }, m.truth, 72);
      let prev = gl; g.beginPath();
      pts.forEach((p, i) => { const lon = this.near(p.lon, prev); prev = lon; const [x, y] = this.toXY(lon, p.lat); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.lineCap = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(20,12,0,.75)'; g.stroke(); g.setLineDash([10, 7]); g.lineWidth = 3.5; g.strokeStyle = '#ffe08a'; g.stroke(); g.setLineDash([]);
      const [tx, ty] = this.toXY(this.near(m.truth.lon, prev), m.truth.lat);
      g.fillStyle = '#ffe08a'; g.strokeStyle = '#3a2a08'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 13; g.lineTo(tx + r * Math.cos(a), ty + r * Math.sin(a)); } g.closePath(); g.fill(); g.stroke();
      if (m.label) { g.font = '700 14px "Nunito Sans",system-ui,sans-serif'; const w = g.measureText(m.label).width + 16, lx = clamp(tx - w / 2, 6, this.w - w - 6), ly = ty < 44 ? ty + 18 : ty - 42; g.fillStyle = 'rgba(8,20,14,.88)'; g.strokeStyle = 'rgba(233,196,111,.7)'; g.lineWidth = 1; g.beginPath(); g.roundRect(lx, ly, w, 26, 8); g.fill(); g.stroke(); g.fillStyle = '#fff3cf'; g.fillText(m.label, lx + 8, ly + 18); }
    }
    if (m.guess) {
      for (const k of [m.guess.lon]) {
        const [x, y] = this.toXY(k, m.guess.lat);
        g.save(); g.translate(x, y); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6;
        g.fillStyle = '#e2574c'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-11, -13, -13, -18, -13, -24); g.arc(0, -24, 13, Math.PI, 0); g.bezierCurveTo(13, -18, 11, -13, 0, 0); g.fill(); g.stroke();
        g.shadowBlur = 0; g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -24, 5, 0, 7); g.fill(); g.restore();
      }
    }
  }
  bind() {
    const cv = this.cv, ptrs = new Map(); let start = null, pinch = null;
    const local = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, local(e)); if (ptrs.size === 1) start = { p: local(e), t: performance.now(), moved: false }; if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; if (start) start.moved = true; } });
    cv.addEventListener('pointermove', e => {
      if (!ptrs.has(e.pointerId)) return; const prev = ptrs.get(e.pointerId), cur = local(e); ptrs.set(e.pointerId, cur);
      if (ptrs.size === 2 && pinch) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch.d > 0) this.zoomAt(d / pinch.d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch.d = d; return; }
      if (start && Math.hypot(cur[0] - start.p[0], cur[1] - start.p[1]) > 6) start.moved = true;
      if (start && start.moved) { this.pan(cur[0] - prev[0], cur[1] - prev[1]); cv.classList.add('is-grabbing'); }
    });
    const up = e => {
      if (!ptrs.has(e.pointerId)) return; const p = local(e); ptrs.delete(e.pointerId); cv.classList.remove('is-grabbing');
      if (ptrs.size < 2) pinch = null;
      if (ptrs.size === 0 && start && !start.moved && e.type === 'pointerup') this.opts.onPick && this.opts.onPick(this.toLL(p[0], p[1]));
      if (ptrs.size === 0) start = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = local(e); this.zoomAt(Math.exp(-e.deltaY * 0.0015), x, y); }, { passive: false });
    cv.addEventListener('keydown', e => {
      const st = 60;
      const k = { ArrowLeft: [st, 0], ArrowRight: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key];
      if (k) { e.preventDefault(); this.pan(...k); }
      else if (e.key === '+' || e.key === '=' || e.code === 'Equal' || e.code === 'NumpadAdd') { e.preventDefault(); this.zoomAt(1.4); }
      else if (e.key === '-' || e.key === '_' || e.code === 'Minus' || e.code === 'NumpadSubtract') { e.preventDefault(); this.zoomAt(1 / 1.4); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.opts.onPick && this.opts.onPick(this.toLL(this.w / 2, this.h / 2), true); }
    });
    cv.addEventListener('focus', () => this.host.classList.add('is-kbd')); cv.addEventListener('blur', () => this.host.classList.remove('is-kbd'));
    this.host.querySelector('.ac-map-tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const z = b.dataset.z; if (z === 'in') this.zoomAt(1.5); else if (z === 'out') this.zoomAt(1 / 1.5); else this.home(); });
  }
  /** Optional overlays: lat/lon grid, a search window, a route and labelled dots. */
  extras(g, m) {
    const W = this.w, H = this.h;
    if (m.window) { // dim everything outside [w,s,e,n]
      const [w, s, e, n] = m.window, [x0, y0] = this.toXY(this.near(w, this.c.lon), n), x1 = x0 + (e - w) * this.s, y1 = y0 + (n - s) * this.s;
      g.fillStyle = 'rgba(3,10,7,.62)'; g.beginPath(); g.rect(0, 0, W, H); g.rect(x1, y0, x0 - x1, y1 - y0); g.fill('evenodd');
      g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.setLineDash([8, 6]); g.strokeRect(x0, y0, x1 - x0, y1 - y0); g.setLineDash([]);
    }
    if (m.grid) {
      const step = this.s > 10 ? 5 : this.s > 4 ? 15 : 30;
      const L = this.c.lon - W / 2 / this.s, R = this.c.lon + W / 2 / this.s;
      g.font = '700 11px "Nunito Sans",system-ui,sans-serif'; g.textBaseline = 'middle';
      for (let lat = -90 + step; lat < 90; lat += step) {
        const [, y] = this.toXY(0, lat); if (y < 0 || y > H) continue;
        g.strokeStyle = lat === 0 ? 'rgba(240,112,96,.95)' : 'rgba(255,240,200,.32)'; g.lineWidth = lat === 0 ? 2 : 1; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
        g.fillStyle = 'rgba(8,20,14,.75)'; g.fillRect(2, y - 8, 40, 16); g.fillStyle = lat === 0 ? '#ffb3a6' : '#fff3cf'; g.fillText(lat === 0 ? '0° Eq.' : Math.abs(lat) + '°' + (lat > 0 ? 'N' : 'S'), 5, y);
      }
      for (let lon = Math.ceil(L / step) * step; lon <= R; lon += step) {
        const [x] = this.toXY(lon, 0), wl = wrapLon(lon), pm = Math.abs(wl) < 1e-9;
        g.strokeStyle = pm ? 'rgba(240,112,96,.95)' : 'rgba(255,240,200,.32)'; g.lineWidth = pm ? 2 : 1; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke();
        const t = pm ? '0°' : Math.abs(wl) === 180 ? '180°' : Math.abs(wl) + '°' + (wl > 0 ? 'E' : 'W'); const tw = g.measureText(t).width + 6;
        g.fillStyle = 'rgba(8,20,14,.75)'; g.fillRect(x - tw / 2, H - 18, tw, 16); g.fillStyle = pm ? '#ffb3a6' : '#fff3cf'; g.textAlign = 'center'; g.fillText(t, x, H - 10); g.textAlign = 'left';
      }
      g.textBaseline = 'alphabetic';
    }
    if (m.route && m.route.length) {
      let prev = this.c.lon; const pts = m.route.map(p => { const lon = this.near(p.lon, prev); prev = lon; return { ...p, ulon: lon }; });
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], seg = greatCircle({ lat: a.lat, lon: wrapLon(a.ulon) }, { lat: b.lat, lon: wrapLon(b.ulon) }, 48);
        let pv = a.ulon; g.beginPath(); seg.forEach((p, j) => { const lon = this.near(p.lon, pv); pv = lon; const [x, y] = this.toXY(lon, p.lat); j ? g.lineTo(x, y) : g.moveTo(x, y); });
        g.lineWidth = 5; g.strokeStyle = 'rgba(20,12,0,.6)'; g.stroke(); g.setLineDash(b.done || m.solid ? [] : [8, 6]); g.lineWidth = 2.6; g.strokeStyle = b.done || m.solid ? '#ffe08a' : 'rgba(255,224,138,.7)'; g.stroke(); g.setLineDash([]);
      }
      pts.forEach((p, i) => { const [x, y] = this.toXY(p.ulon, p.lat); g.beginPath(); g.arc(x, y, 11, 0, 7); g.fillStyle = p.done ? '#7fd8a0' : p.current ? '#ffe08a' : 'rgba(8,20,14,.9)'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff3cf'; g.stroke();
        g.fillStyle = p.done || p.current ? '#10241a' : '#fff3cf'; g.font = '800 11px "Nunito Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(p.mark || i + 1), x, y + 0.5); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
        if (p.label) { g.font = '700 12px "Nunito Sans",system-ui,sans-serif'; const tw = g.measureText(p.label).width + 12; g.fillStyle = 'rgba(8,20,14,.85)'; g.beginPath(); g.roundRect(x + 14, y - 10, tw, 20, 6); g.fill(); g.fillStyle = '#fff3cf'; g.fillText(p.label, x + 20, y + 4); } });
    }
    (m.dots || []).forEach(d => { const [x, y] = this.toXY(this.near(d.lon, this.c.lon), d.lat); g.beginPath(); g.arc(x, y, d.r || 7, 0, 7); g.fillStyle = d.color || '#e2574c'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke();
      if (d.label) { g.font = '700 12px "Nunito Sans",system-ui,sans-serif'; const tw = g.measureText(d.label).width + 12, lx = x + 10 + tw > W - 62 ? x - 10 - tw : x + 10; g.fillStyle = 'rgba(8,20,14,.85)'; g.beginPath(); g.roundRect(lx, y - 10, tw, 20, 6); g.fill(); g.fillStyle = '#fff3cf'; g.fillText(d.label, lx + 6, y + 4); } });
  }
  /** Move (smoothly unless reduced motion) so the box [w,s,e,n] fills the map. */
  focus(box, pad = 0.15) {
    const [w, s, e, n] = box, tl = (w + e) / 2, tt = (s + n) / 2;
    const ts = clamp(Math.min(this.w / ((e - w) * (1 + pad) || 1), this.h / ((n - s) * (1 + pad) || 1)), this.minS, 80);
    const from = { lon: this.c.lon, lat: this.c.lat, s: this.s };
    if (reducedMotion()) { this.c = { lon: tl, lat: tt }; this.s = ts; this.clampView(); this.draw(); return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 700), q = 1 - Math.pow(1 - k, 3); this.c.lon = from.lon + (tl - from.lon) * q; this.c.lat = from.lat + (tt - from.lat) * q; this.s = from.s + (ts - from.s) * q; this.clampView(); this.draw(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  /** Smoothly move so the guess and the truth are both visible. */
  frame(a, b) {
    const lonB = this.near(b.lon, a.lon), minLon = Math.min(a.lon, lonB), maxLon = Math.max(a.lon, lonB), minLat = Math.min(a.lat, b.lat), maxLat = Math.max(a.lat, b.lat);
    const pad = 0.35, tl = (minLon + maxLon) / 2, tt = (minLat + maxLat) / 2;
    const ts = clamp(Math.min(this.w / ((maxLon - minLon) * (1 + pad) + 4), this.h / ((maxLat - minLat) * (1 + pad) + 4), this.s), this.minS, 80);
    const from = { lon: this.c.lon, lat: this.c.lat, s: this.s };
    if (reducedMotion()) { this.c = { lon: tl, lat: tt }; this.s = ts; this.clampView(); this.draw(); return; }
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / 650), e = 1 - Math.pow(1 - k, 3); this.c.lon = from.lon + (tl - from.lon) * e; this.c.lat = from.lat + (tt - from.lat) * e; this.s = from.s + (ts - from.s) * e; this.clampView(); this.draw(); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
}

/** Nearest point on a country outline to lat/lon, in km. */
export function nearestOnShape(c, lat, lon) {
  let best = Infinity, bp = null;
  c.p.forEach(poly => { const r = poly[0], step = r.length > 4000 ? 6 : 2; for (let i = 0; i < r.length; i += step) { const d = distanceKm({ lat, lon }, { lat: r[i + 1], lon: r[i] }); if (d < best) { best = d; bp = { lat: r[i + 1], lon: r[i] }; } } });
  return { km: best, at: bp };
}
