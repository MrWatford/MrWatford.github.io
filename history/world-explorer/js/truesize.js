// True size: two country outlines drawn at the same scale on an equal-area map (Lambert azimuthal equal-area),
// each centered on the middle of its own land, so neither one is stretched.
import { esc } from './panel.js';
const D = Math.PI / 180, R = 6371.0088, KM2_MI2 = 0.386102;
const unit = (lon, lat) => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];
const lonlat = v => { const L = Math.hypot(...v); return [Math.atan2(v[1], v[0]) / D, Math.asin(v[2] / L) / D]; };
const center = ring => { const s = [0, 0, 0]; for (let i = 0; i < ring.length; i += 2) { const j = (i + 2) % ring.length, a = unit(ring[i], ring[i + 1]), b = unit(ring[j], ring[j + 1]), w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))); for (let k = 0; k < 3; k++) s[k] += (a[k] + b[k]) / 2 * w; } return lonlat(s); };
const laea = (lon, lat, lon0, lat0) => { const l = (lon - lon0) * D, p = lat * D, q = lat0 * D, c = Math.sin(q) * Math.sin(p) + Math.cos(q) * Math.cos(p) * Math.cos(l), k = Math.sqrt(2 / Math.max(1e-6, 1 + c)) * R; return [k * Math.cos(p) * Math.sin(l), -k * (Math.cos(q) * Math.sin(p) - Math.sin(q) * Math.cos(p) * Math.cos(l))]; };

/** Outline in kilometers around the country's own middle. Far-away islands are left out (reported in .left). */
export function trueShape(a) {
  let big = a.p[0]; a.p.forEach(q => { if (q[0].length > big[0].length) big = q; });
  const near = LINK_KM[a.id] || 850, vec = a.p.map(q => { const o = [], st = Math.max(2, 2 * Math.ceil(q[0].length / 160)); for (let i = 0; i < q[0].length; i += st) o.push(unit(q[0][i], q[0][i + 1])); return o; });
  const inn = new Set([a.p.indexOf(big)]), todo = [...inn];   // join islands that are close to land we already have
  while (todo.length) { const A = vec[todo.pop()]; vec.forEach((B, j) => { if (!inn.has(j) && A.some(u => B.some(v => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) * R < near))) { inn.add(j); todo.push(j); } }); }
  const [lon0, lat0] = center(big[0]);
  const proj = ring => { const o = []; for (let i = 0; i < ring.length; i += 2) o.push(laea(ring[i], ring[i + 1], lon0, lat0)); return o; };
  const polys = []; let left = 0;
  a.p.forEach((q, j) => { if (inn.has(j)) polys.push(q.map(proj)); else left++; });
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, area = 0;
  polys.forEach(q => { q[0].forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    q.forEach((ring, i) => { let s = 0; ring.forEach((p, k) => { const n = ring[(k + 1) % ring.length]; s += p[0] * n[1] - n[0] * p[1]; }); area += (i ? -1 : 1) * Math.abs(s) / 2; }); });
  return { polys, box: [x0, y0, x1, y1], area, left };
}
const LINK_KM = { norway: 400, 'united-states-of-america': 1100 };   // keeps Alaska in; Svalbard is not part of the country's listed area
const pathOf = (s, k, cx, cy) => s.polys.flatMap(q => q.map(r => 'M' + r.map(([x, y]) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`).join('L') + 'Z')).join('');
const nice = km => { const p = 10 ** Math.floor(Math.log10(km)); return [5, 2, 1].map(m => m * p).find(v => v <= km) || p; };

export class TrueSize {
  constructor(app) { this.app = app; this.a = 'united-states-of-america'; this.b = 'brazil'; this.mode = 'side'; this.drag = { x: 0, y: 0 }; this.shapes = new Map(); }
  shape(id) { if (!this.shapes.has(id)) this.shapes.set(id, trueShape(this.app.areaById.get(id))); return this.shapes.get(id); }
  area(id) { const c = this.app.profById.get(id); return c && c.area ? c.area.total : null; }
  open(a, b) {
    if (a) this.a = a; if (b) this.b = b; if (this.a === this.b) this.b = this.a === 'brazil' ? 'united-states-of-america' : 'brazil';
    if (!this.el) {
      const el = this.el = document.createElement('section'); el.className = 'we-size'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'we-size-h');
      const list = this.app.profiles.filter(c => this.app.areaById.has(c.id) && c.area && c.id !== 'antarctica').map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('');
      el.innerHTML = `<header><h2 id="we-size-h">True size</h2><button type="button" class="we-p-close" data-size="close" aria-label="Close true size">×</button></header>
        <div class="row"><label class="a"><span class="sr-only">First country</span><select data-size-sel="a">${list}</select></label><span>and</span><label class="b"><span class="sr-only">Second country</span><select data-size-sel="b">${list}</select></label>
        <div class="we-seg"><label><input type="radio" name="we-size-mode" value="side" checked><span>Side by side</span></label><label><input type="radio" name="we-size-mode" value="top"><span>On top</span></label></div></div>
        <div class="art"></div><p class="say" aria-live="polite"></p><p class="we-note"></p>`;
      this.app.el.stage.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-size=close]')) this.close(); });
      el.addEventListener('change', e => { const s = e.target.dataset.sizeSel; if (s) { const o = s === 'a' ? 'b' : 'a'; if (e.target.value === this[o]) this[o] = this[s]; this[s] = e.target.value; this.drag = { x: 0, y: 0 }; } else if (e.target.name === 'we-size-mode') this.mode = e.target.value; this.draw(); });
      const art = el.querySelector('.art'); let st = null;
      art.addEventListener('pointerdown', e => { if (this.mode !== 'top' || !e.target.closest('.shape-b')) return; st = { x: e.clientX - this.drag.x * this.px(), y: e.clientY - this.drag.y * this.px() }; art.setPointerCapture(e.pointerId); e.preventDefault(); });
      art.addEventListener('pointermove', e => { if (!st) return; this.drag = { x: (e.clientX - st.x) / this.px(), y: (e.clientY - st.y) / this.px() }; const g = art.querySelector('.shape-b'); g && g.setAttribute('transform', `translate(${this.drag.x} ${this.drag.y})`); });
      ['pointerup', 'pointercancel'].forEach(t => art.addEventListener(t, () => { st = null; }));
    }
    this.back = document.activeElement; this.el.hidden = false; this.draw(); this.el.querySelector('select').focus({ preventScroll: true });
  }
  px() { const s = this.el.querySelector('svg'); return s ? s.getBoundingClientRect().width / s.viewBox.baseVal.width : 1; }
  close() { if (!this.el || this.el.hidden) return false; this.el.hidden = true; if (this.back && this.back.isConnected) this.back.focus({ preventScroll: true }); return true; }
  draw() {
    const { el, app } = this, [sa, sb] = [this.shape(this.a), this.shape(this.b)], n = id => app.profById.get(id).name, units = app.settings().units;
    el.querySelector('[data-size-sel=a]').value = this.a; el.querySelector('[data-size-sel=b]').value = this.b;
    const w = s => s.box[2] - s.box[0], h = s => s.box[3] - s.box[1], phone = app.el.stage.clientWidth < 641, W = phone ? 460 : 900, H = phone ? 400 : 430, pad = 34;
    let k, ca, cb, oy = null; const mid = s => [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2];
    if (this.mode === 'side') { const gap = 40; k = Math.min((W - pad * 2 - gap) / (w(sa) + w(sb)), (H - 96) / Math.max(h(sa), h(sb))); const tot = (w(sa) + w(sb)) * k + gap, x = (W - tot) / 2; ca = x + w(sa) * k / 2; cb = x + w(sa) * k + gap + w(sb) * k / 2; }
    else { const X = Math.max(...[sa, sb].flatMap(s => [-s.box[0], s.box[2]])), Y = [0, 1].map(i => i ? Math.max(sa.box[3], sb.box[3]) : Math.max(-sa.box[1], -sb.box[1])); k = Math.min((W / 2 - pad) / X, (H - 96) / (Y[0] + Y[1])); ca = cb = W / 2; oy = 42 + Y[0] * k; }
    const cy = (H - 40) / 2 + 14, at = (s, x) => { const m = mid(s); return oy === null ? pathOf(s, k, x - m[0] * k, cy - m[1] * k) : pathOf(s, k, x, oy); };
    const small = s => Math.max(w(s), h(s)) * k < 9, ring = (s, x, c) => small(s) ? `<circle cx="${x}" cy="${cy}" r="15" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="4 4"/>` : '';
    const perU = units === 'mi' ? 1.609344 : 1, bar = nice(W * 0.22 / k / perU), bw = bar * perU * k;
    const lab = (id, x, y, cls) => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${esc(n(id))}</text>`, top = Math.min(cy - h(sa) * k / 2, cy - h(sb) * k / 2) - 12;
    el.querySelector('.art').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Outlines of ${esc(n(this.a))} and ${esc(n(this.b))} at the same scale">
      <defs><pattern id="we-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="rgba(110,196,255,.30)"/><path d="M0 0V9" stroke="rgba(190,230,255,.55)" stroke-width="2"/></pattern></defs>
      <g class="shape-a"><path d="${at(sa, ca)}" fill="rgba(243,207,115,.62)" stroke="#ffe7a6" stroke-width="1.4" fill-rule="evenodd"/>${ring(sa, ca, '#ffe7a6')}</g>
      <g class="shape-b" transform="translate(${this.mode === 'top' ? this.drag.x : 0} ${this.mode === 'top' ? this.drag.y : 0})" ${this.mode === 'top' ? 'style="cursor:grab;touch-action:none"' : ''}><path d="${at(sb, cb)}" fill="url(#we-hatch)" stroke="#c4e8ff" stroke-width="1.4" fill-rule="evenodd"/>${ring(sb, cb, '#c4e8ff')}</g>
      ${this.mode === 'side' ? lab(this.a, Math.max(80, ca), Math.max(18, top), 'ta') + lab(this.b, Math.min(W - 80, cb), Math.max(18, top), 'tb') : `<text x="${pad}" y="22" class="ta">${esc(n(this.a))}</text><text x="${W - pad}" y="22" class="tb" text-anchor="end">${esc(n(this.b))}</text>`}
      <g transform="translate(${pad} ${H - 16})"><path d="M0 -7V0H${bw.toFixed(1)}V-7" fill="none" stroke="#f4eedb" stroke-width="2"/><text x="${(bw + 9).toFixed(1)}" y="1" class="ts">${bar.toLocaleString('en-US')} ${units === 'mi' ? 'miles' : 'km'}</text></g></svg>`;
    const A = this.area(this.a), B = this.area(this.b), big = A >= B ? this.a : this.b, sm = big === this.a ? this.b : this.a, r = Math.max(A, B) / Math.min(A, B), f = v => units === 'mi' ? `${Math.round(v * KM2_MI2).toLocaleString('en-US')} square miles` : `${v.toLocaleString('en-US')} km²`;
    this.ratio = r; const off = (s, v) => !s.left && v > 20000 && Math.abs(s.area / v - 1) > 0.15;
    el.querySelector('.say').innerHTML = r < 1.05 ? `<b>${esc(n(this.a))}</b> and <b>${esc(n(this.b))}</b> are almost the same size.` : `<b>${esc(n(big))}</b> is about <b>${r < 10 ? (Math.round(r * 10) / 10) : Math.round(r).toLocaleString('en-US')} times</b> the size of <b>${esc(n(sm))}</b>.`;
    el.querySelector('.we-note').innerHTML = `${esc(n(this.a))}: ${f(A)}. ${esc(n(this.b))}: ${f(B)}.${sa.left || sb.left ? ' Islands and lands far from the main land are counted but not drawn.' : ''}${off(sa, A) || off(sb, B) ? ' The outline and the official number cover slightly different land.' : ''}${this.mode === 'top' ? ' Drag the blue shape to move it.' : ''} <a href="compare.html?a=${encodeURIComponent(this.a)}&amp;b=${encodeURIComponent(this.b)}">Compare people, languages and more</a>`;
  }
}
