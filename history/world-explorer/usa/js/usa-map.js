// U.S. Explorer — shared map drawing (SVG). Natural Earth shapes, Albers equal-area projection.
// layout 'true'  : one projection for all 50 states, so Alaska and Hawaii sit where they really are.
// layout 'inset' : the lower 48 large, with Alaska and Hawaii moved into boxes (a common textbook layout).
const NS = 'http://www.w3.org/2000/svg';
const D2R = Math.PI / 180;
const DATA = new URL('../data/', import.meta.url);

const cache = {};
export function loadJSON(name) {
  if (!cache[name]) cache[name] = fetch(new URL(name, DATA)).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); });
  return cache[name];
}
export async function loadAll() {
  const [geo, facts, parks, flags] = await Promise.all([loadJSON('geo/usa.json'), loadJSON('states.json'), loadJSON('parks.json'), loadJSON('flags.json')]);
  const byId = {};
  facts.states.forEach(s => { byId[s.id] = s; });
  byId[facts.dc.id] = Object.assign({ isDC: true }, facts.dc);
  return { geo, facts, parks: parks.parks, flags, byId, states: facts.states };
}

export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => (n == null ? '—' : Number(n).toLocaleString('en-US'));
export function dateText(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] + ' ' + d + ', ' + y;
}
export const ordinal = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
export function reducedMotion() {
  try { if (window.ExplorerPassport && ExplorerPassport.reducedMotion) return ExplorerPassport.reducedMotion(); } catch (e) {}
  return matchMedia('(prefers-reduced-motion: reduce)').matches;
}
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- projection ----
export function albers(lon0, lat0, p1, p2) {
  const s1 = Math.sin(p1 * D2R), s2 = Math.sin(p2 * D2R), n = (s1 + s2) / 2;
  const C = Math.cos(p1 * D2R) ** 2 + 2 * n * s1;
  const r0 = Math.sqrt(C - 2 * n * Math.sin(lat0 * D2R)) / n;
  return (lon, lat) => {
    const r = Math.sqrt(C - 2 * n * Math.sin(lat * D2R)) / n, t = n * (lon - lon0) * D2R;
    return [r * Math.sin(t) * 1000, -(r0 - r * Math.cos(t)) * 1000];
  };
}
const MAIN = albers(-96, 37.5, 29.5, 45.5);
const AKP = albers(-154, 50, 55, 65);
const HIP = albers(-157, 3, 8, 18);
// inset placement: scale and offset (worked out once from the shapes' extents)
const INSET = {
  alaska: { p: AKP, k: 0.36, x: -320, y: 300 },
  hawaii: { p: HIP, k: 1.0, x: -150, y: 555 }
};
export function projector(layout) {
  const proj = (lon, lat, id) => {
    if (layout === 'inset' && INSET[id]) {
      const t = INSET[id], q = t.p(lon, lat);
      return [q[0] * t.k + t.x, q[1] * t.k + t.y];
    }
    return MAIN(lon, lat);
  };
  return proj;
}
// Which state an outside point belongs to in the inset layout (for park/capital pins)
export function pinProjector(layout, stateOf) {
  const p = projector(layout);
  return (lon, lat, id) => p(lon, lat, id || stateOf(lon, lat));
}

function ringPath(r, proj, id) {
  let d = '';
  for (let i = 0; i < r.length; i += 2) {
    const q = proj(r[i], r[i + 1], id);
    d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1);
  }
  return d + 'Z';
}
function linePath(l, proj) {
  let d = '';
  for (let i = 0; i < l.length; i += 2) { const q = proj(l[i], l[i + 1]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
  return d;
}
export function polyPath(p, proj, id) { return p.map(pl => pl.map(r => ringPath(r, proj, id)).join('')).join(''); }

// projected rings for hit tests / label placement
function projRings(st, proj) { return st.p.map(pl => pl.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(proj(r[i], r[i + 1], st.id)); return o; })); }
function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); }
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; }
function segDist(px, py, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy; let t = L ? ((px - a[0]) * dx + (py - a[1]) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy); }
// a good label spot: the point inside the biggest piece that is farthest from its edges
function labelPoint(rings) {
  let best = null, ba = -1;
  rings.forEach(pl => { const a = ringArea(pl[0]); if (a > ba) { ba = a; best = pl; } });
  const r = best[0];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  let pt = [(x0 + x1) / 2, (y0 + y1) / 2], bd = -1;
  const N = 24;
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
    const x = x0 + (x1 - x0) * i / N, y = y0 + (y1 - y0) * j / N;
    if (!inRing(x, y, r) || best.slice(1).some(h => inRing(x, y, h))) continue;
    let d = Infinity;
    best.forEach(h => { for (let k = 0, m = h.length - 1; k < h.length; m = k++) d = Math.min(d, segDist(x, y, h[m], h[k])); });
    if (d > bd) { bd = d; pt = [x, y]; }
  }
  return { x: pt[0], y: pt[1], r: bd, box: [x0, y0, x1, y1] };
}
function bboxOf(rings) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  rings.forEach(pl => pl.forEach(r => r.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); })));
  return [x0, y0, x1, y1];
}

// small eastern states get labels out in the ocean with a leader line
const CALLOUT = { VT: [-5, -26], NH: [24, -20], MA: [46, -6], RI: [44, 12], CT: [40, 28], NJ: [40, 14], DE: [46, 26], MD: [50, 42], DC: [44, 60] };

export function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}

let uid = 0;
/**
 * drawMap(container, data, opts) — draws the map and returns a controller.
 * opts: layout ('true'|'inset'), labels (bool), relief (bool), rivers (bool), context (bool), focusable (bool),
 *       onPick(id), onHover(id|null), title
 */
export function drawMap(container, data, opts = {}) {
  const layout = opts.layout || 'true';
  const proj = projector(layout);
  const id = 'um' + (++uid);
  const svg = el('svg', { class: 'um-svg', role: 'group', 'aria-label': opts.title || 'Map of the United States', 'data-layout': layout });
  const defs = el('defs', null, svg);
  defs.innerHTML = `
    <radialGradient id="${id}-sea" cx="45%" cy="38%" r="75%"><stop offset="0" stop-color="#173a4d"/><stop offset=".55" stop-color="#0d2533"/><stop offset="1" stop-color="#06121b"/></radialGradient>
    <linearGradient id="${id}-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5f7d4a"/><stop offset=".55" stop-color="#7a8a52"/><stop offset="1" stop-color="#a38f5a"/></linearGradient>
    <linearGradient id="${id}-ctx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3d33"/><stop offset="1" stop-color="#3a3a2c"/></linearGradient>
    <pattern id="${id}-mtn" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M0 6.5l2.6-4 2 3 1.4-2 3 3" fill="none" stroke="#f4e7c2" stroke-width=".7" stroke-opacity=".5"/></pattern>
    <filter id="${id}-shadow" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#000" flood-opacity=".55"/></filter>
    <filter id="${id}-soft"><feGaussianBlur stdDeviation="2.2"/></filter>
    <filter id="${id}-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <radialGradient id="${id}-vig" cx="50%" cy="45%" r="70%"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>`;
  const sea = el('rect', { class: 'um-sea', fill: `url(#${id}-sea)` }, svg);
  const gGrid = el('g', { class: 'um-grid', 'aria-hidden': 'true' }, svg);
  const gCtx = el('g', { class: 'um-ctx', 'aria-hidden': 'true' }, svg);
  const gShadow = el('g', { class: 'um-shadow', filter: `url(#${id}-shadow)`, 'aria-hidden': 'true' }, svg);
  const gStates = el('g', { class: 'um-states' }, svg);
  const gRelief = el('g', { class: 'um-relief', 'aria-hidden': 'true', 'clip-path': `url(#${id}-clip)` }, svg);
  const gWater = el('g', { class: 'um-water', 'aria-hidden': 'true' }, svg);
  const gBorders = el('g', { class: 'um-borders', 'aria-hidden': 'true' }, svg);
  const hiPath = el('path', { class: 'um-hi', 'aria-hidden': 'true', d: '' }, svg);
  const gInset = el('g', { class: 'um-insets', 'aria-hidden': 'true' }, svg);
  const gPins = el('g', { class: 'um-pins' }, svg);
  const gLabels = el('g', { class: 'um-labels', 'aria-hidden': 'true' }, svg);
  const vig = el('rect', { class: 'um-vig', fill: `url(#${id}-vig)`, 'pointer-events': 'none' }, svg);
  const clip = el('clipPath', { id: `${id}-clip` }, defs);

  const info = {};
  const nodes = {};
  // inset view: leave out the small far-northwest Hawaiian islands so the Hawaii box stays small
  const shapes = data.geo.states.filter(s => opts.include ? opts.include.includes(s.id) : true)
    .map(s => layout === 'inset' && s.id === 'hawaii' ? Object.assign({}, s, { p: s.p.filter(pl => pl[0][0] > -161) }) : s);
  let X0 = Infinity, Y0 = Infinity, X1 = -Infinity, Y1 = -Infinity;
  shapes.forEach(st => {
    const rings = projRings(st, proj);
    const box = bboxOf(rings);
    const lp = labelPoint(rings);
    info[st.id] = { rings, box, label: lp, postal: st.postal, name: st.name };
    if (!opts.include || opts.fitAll) { X0 = Math.min(X0, box[0]); Y0 = Math.min(Y0, box[1]); X1 = Math.max(X1, box[2]); Y1 = Math.max(Y1, box[3]); }
    const d = polyPath(st.p, proj, st.id);
    el('path', { d }, gShadow).setAttribute('fill', '#000');
    el('path', { d }, clip);
    const fact = data.byId[st.id] || {};
    const path = el('path', { d, class: 'um-state', 'data-id': st.id, fill: `url(#${id}-land)` }, gStates);
    if (opts.focusable !== false) {
      path.setAttribute('tabindex', '0'); path.setAttribute('role', 'button');
      path.setAttribute('aria-label', opts.ariaName ? opts.ariaName(st) : st.name + (fact.capital ? ', capital ' + fact.capital.name : ''));
    }
    nodes[st.id] = path;
    el('path', { d, class: 'um-border' }, gBorders);
  });
  if (opts.include && !opts.fitAll) shapes.forEach(st => { const b = info[st.id].box; X0 = Math.min(X0, b[0]); Y0 = Math.min(Y0, b[1]); X1 = Math.max(X1, b[2]); Y1 = Math.max(Y1, b[3]); });
  const padX = (X1 - X0) * (opts.pad != null ? opts.pad : 0.05), padY = (Y1 - Y0) * (opts.pad != null ? opts.pad : 0.07);
  const padL = opts.padLeft ? (X1 - X0) * opts.padLeft : 0, padR = opts.padRight ? (X1 - X0) * opts.padRight : 0;
  const VB = [X0 - padX - padL, Y0 - padY, X1 - X0 + 2 * padX + padL + padR, Y1 - Y0 + 2 * padY];
  if (layout === 'inset') { VB[0] -= 0; VB[3] += 10; }
  [sea, vig].forEach(r => { r.setAttribute('x', VB[0] - VB[2]); r.setAttribute('y', VB[1] - VB[3]); r.setAttribute('width', VB[2] * 3); r.setAttribute('height', VB[3] * 3); });

  // graticule
  const gp = layout === 'inset' ? MAIN : proj;
  let gd = '';
  for (let lat = 10; lat <= 80; lat += 10) { let s = ''; for (let lon = -200; lon <= -50; lon += 2) { const q = gp(lon, lat); s += (s ? 'L' : 'M') + q[0].toFixed(0) + ' ' + q[1].toFixed(0); } gd += s; }
  for (let lon = -190; lon <= -50; lon += 10) { let s = ''; for (let lat = 10; lat <= 80; lat += 2) { const q = gp(lon, lat); s += (s ? 'L' : 'M') + q[0].toFixed(0) + ' ' + q[1].toFixed(0); } gd += s; }
  el('path', { d: gd, class: 'um-graticule' }, gGrid);

  // neighbors (true layout only — insets would put Alaska over Mexico)
  if (opts.context !== false && layout === 'true') data.geo.context.forEach(c => el('path', { d: polyPath(c.p, MAIN), fill: `url(#${id}-ctx)`, class: 'um-country' }, gCtx));
  else if (opts.context !== false) data.geo.context.filter(c => c.name === 'Canada' || c.name === 'Mexico').forEach(c => {
    const keep = c.p.filter(pl => { const r = pl[0]; for (let i = 0; i < r.length; i += 2) if (r[i] > -125 && r[i + 1] < 55) return true; return false; });
    el('path', { d: polyPath(keep, MAIN), fill: `url(#${id}-ctx)`, class: 'um-country' }, gCtx);
  });
  // relief (mountain ranges, soft and hatched) and water
  if (opts.relief !== false) {
    data.geo.ranges.forEach(r => {
      const d = polyPath(r.p, (lon, lat) => proj(lon, lat, lon < -130 && lat > 51 ? 'alaska' : null));
      el('path', { d, class: 'um-range-soft', filter: `url(#${id}-soft)` }, gRelief);
      el('path', { d, class: 'um-range', fill: `url(#${id}-mtn)` }, gRelief).appendChild(el('title')).textContent = r.name;
    });
  }
  if (opts.rivers !== false) {
    data.geo.lakes.forEach(l => el('path', { d: polyPath(l.p, MAIN), class: 'um-lake' }, gWater));
    data.geo.rivers.forEach(r => r.l.forEach(l => {
      // in the boxed view a river that leaves Alaska is cut at the edge, so no line jumps between the box and the main map
      const inAK = i => l[i] < (layout === 'inset' ? -141 : -130) && l[i + 1] > 51;
      let part = [], was = null;
      const flush = () => { if (part.length > 2) { const ak = was; el('path', { d: linePath(part, (lon, lat) => proj(lon, lat, ak ? 'alaska' : null)), class: 'um-river' }, gWater); } part = []; };
      for (let i = 0; i < l.length; i += 2) { const a = inAK(i); if (was !== null && a !== was) flush(); was = a; part.push(l[i], l[i + 1]); }
      flush();
    }));
  }
  if (layout === 'inset') {
    const ak = info.alaska, hi = info.hawaii;
    [[ak, 'Alaska'], [hi, 'Hawaii']].forEach(([s, n]) => {
      if (!s) return;
      const b = s.box, m = 8;
      el('rect', { x: b[0] - m, y: b[1] - m, width: b[2] - b[0] + 2 * m, height: b[3] - b[1] + 2 * m, rx: 6, class: 'um-inset-box' }, gInset);
    });
  }
  // in the true layout Hawaii is tiny: ring the main islands so it can be found
  if (layout === 'true' && info.hawaii && opts.labels !== false) {
    const c = proj(-157.4, 20.6);
    el('circle', { cx: c[0], cy: c[1], r: 34, class: 'um-ring' }, gInset);
    el('text', { x: c[0], y: c[1] + 50, class: 'um-label' }, gLabels).textContent = 'HAWAII';
  }
  // labels
  if (opts.labels !== false) shapes.forEach(st => {
    if (layout === 'true' && st.id === 'hawaii') return; // the ring above already names it
    const L = info[st.id].label, co = CALLOUT[st.postal];
    if (co && !(layout === 'true' && opts.noCallouts)) {
      const tx = L.x + co[0], ty = L.y + co[1];
      el('line', { x1: L.x, y1: L.y, x2: tx - 4, y2: ty - 2, class: 'um-leader' }, gLabels);
      el('text', { x: tx, y: ty, class: 'um-label sm', 'data-id': st.id }, gLabels).textContent = st.postal;
    } else el('text', { x: L.x, y: L.y + 3, class: 'um-label', 'data-id': st.id }, gLabels).textContent = st.postal;
  });

  svg.setAttribute('viewBox', VB.join(' '));
  container.appendChild(svg);

  // ---- interaction ----
  let vb = VB.slice();
  const setVB = v => { vb = v; svg.setAttribute('viewBox', v.map(n => n.toFixed(1)).join(' ')); const z = VB[2] / v[2]; svg.style.setProperty('--z', z.toFixed(3)); const u = v[2] / (svg.clientWidth || 800); svg.style.setProperty('--u', u.toFixed(4)); const pt = svg.querySelector('pattern'); if (pt) pt.setAttribute('patternTransform', 'scale(' + u.toFixed(4) + ')'); };
  // home view: fit the map into the part of the screen not covered by panels (opts.safe in pixels)
  function homeVB() {
    const W = svg.clientWidth, H = svg.clientHeight, sf = typeof opts.safe === 'function' ? opts.safe() : opts.safe;
    if (!W || !H || !sf) return VB.slice();
    const aw = Math.max(80, W - sf.l - sf.r), ah = Math.max(80, H - sf.t - sf.b);
    const s = Math.min(aw / VB[2], ah / VB[3]);
    return [VB[0] - (sf.l + (aw - VB[2] * s) / 2) / s, VB[1] - (sf.t + (ah - VB[3] * s) / 2) / s, W / s, H / s];
  }
  setVB(homeVB());
  if (opts.safe) { let rt, lw = svg.clientWidth, lh = svg.clientHeight; new ResizeObserver(() => { if (svg.clientWidth === lw && svg.clientHeight === lh) return; lw = svg.clientWidth; lh = svg.clientHeight; clearTimeout(rt); rt = setTimeout(() => setVB(homeVB()), 120); }).observe(svg); }
  let anim = 0;
  function animateTo(t) {
    cancelAnimationFrame(anim);
    if (reducedMotion()) return setVB(t);
    const s = vb.slice(), t0 = performance.now(), dur = 650;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; setVB(s.map((v, i) => v + (t[i] - v) * e)); if (k < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  }
function fitBox(b, padK = 0.35) {
  const W = svg.clientWidth || 800, H = svg.clientHeight || 500;
  const sf0 = typeof opts.safe === 'function' ? opts.safe() : opts.safe, sf = Object.assign({ l: 0, r: 0, t: 0, b: 0 }, sf0 || {});
  if (opts.focusSafe) Object.assign(sf, opts.focusSafe());
  const aw = Math.max(80, W - sf.l - sf.r), ah = Math.max(80, H - sf.t - sf.b);
  const bw = Math.max(b[2] - b[0], VB[2] / 30) * (1 + padK * 2), bh = Math.max(b[3] - b[1], VB[3] / 30) * (1 + padK * 2);
  const s = Math.min(aw / bw, ah / bh);
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
  return [cx - (sf.l + aw / 2) / s, cy - (sf.t + ah / 2) / s, W / s, H / s];
}
  const toSvg = (cx, cy) => { const p = svg.createSVGPoint(); p.x = cx; p.y = cy; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  function zoomAt(k, cx, cy) {
    const p = cx == null ? { x: vb[0] + vb[2] / 2, y: vb[1] + vb[3] / 2 } : toSvg(cx, cy);
    const W = Math.min(VB[2] * 1.6, Math.max(VB[2] / 40, vb[2] / k)), H = W * vb[3] / vb[2];
    const nx = p.x - (p.x - vb[0]) * W / vb[2], ny = p.y - (p.y - vb[1]) * H / vb[3];
    setVB([nx, ny, W, H]);
  }
  if (opts.zoom !== false) {
    svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX, e.clientY); }, { passive: false });
    const pts = new Map(); let last = null, moved = 0, pinch = 0;
    svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 1) last = [e.clientX, e.clientY]; if (pts.size === 2) { const a = [...pts.values()]; pinch = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); } });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const a = [...pts.values()], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) zoomAt(d / pinch, (a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2); pinch = d; moved = 99; return; }
      if (!last) return;
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { if (!svg.hasPointerCapture(e.pointerId)) try { svg.setPointerCapture(e.pointerId); } catch (_) {} const k = vb[2] / svg.clientWidth; setVB([vb[0] - dx * k, vb[1] - dy * k, vb[2], vb[3]]); svg.classList.add('dragging'); }
      last = [e.clientX, e.clientY];
    });
    const up = e => { pts.delete(e.pointerId); if (!pts.size) { last = null; pinch = 0; setTimeout(() => svg.classList.remove('dragging'), 0); } };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  gStates.addEventListener('click', e => { const t = e.target.closest('.um-state'); if (t && opts.onPick) opts.onPick(t.dataset.id, e); });
  gStates.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('um-state')) { e.preventDefault(); opts.onPick && opts.onPick(e.target.dataset.id, e); } });
  let hov = null;
  const hover = idv => { if (hov === idv) return; if (hov && nodes[hov]) nodes[hov].classList.remove('hover'); hov = idv; if (idv && nodes[idv]) nodes[idv].classList.add('hover'); hiPath.setAttribute('d', idv && nodes[idv] ? nodes[idv].getAttribute('d') : ''); opts.onHover && opts.onHover(idv); };
  gStates.addEventListener('pointerover', e => { const t = e.target.closest('.um-state'); hover(t ? t.dataset.id : null); });
  gStates.addEventListener('pointerleave', () => hover(null));
  gStates.addEventListener('focusin', e => { const t = e.target.closest('.um-state'); if (t) hover(t.dataset.id); });
  gStates.addEventListener('focusout', () => hover(null));

  return {
    svg, nodes, info, layout, proj, VB, gPins, gLabels, gStates, defsId: id,
    home() { animateTo(homeVB()); },
    zoom(k) { const W = Math.min(VB[2] * 1.6, Math.max(VB[2] / 40, vb[2] / k)), H = W * vb[3] / vb[2]; animateTo([vb[0] + vb[2] / 2 - W / 2, vb[1] + vb[3] / 2 - H / 2, W, H]); },
    focus(sid, padK) { const s = info[sid]; if (s) animateTo(fitBox(s.box, padK)); },
    focusBox(b, padK) { animateTo(fitBox(b, padK)); },
    point(lon, lat, sid) { return proj(lon, lat, sid); },
    setFill(fn) { Object.keys(nodes).forEach(k => { const f = fn(k); nodes[k].style.fill = f || ''; }); },
    mark(sid, cls, on = true) { if (nodes[sid]) nodes[sid].classList.toggle(cls, on); },
    clearMarks(cls) { Object.values(nodes).forEach(n => n.classList.remove(cls)); },
    labels(on) { gLabels.style.display = on ? '' : 'none'; },
    hitState(cx, cy) { const p = toSvg(cx, cy); for (const k in info) if (info[k].rings.some(pl => inRing(p.x, p.y, pl[0]) && !pl.slice(1).some(h => inRing(p.x, p.y, h)))) return k; return null; },
    toSvg,
    destroy() { svg.remove(); }
  };
}

// which state a lon/lat point falls inside (raw geographic test on the stored shapes)
export function stateAt(geo, lon, lat) {
  for (const s of geo.states) for (const pl of s.p) {
    const r = pl[0]; let c = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
      if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c;
    }
    if (c) return s.id;
  }
  return null;
}

// Color scales for layers
export const REGION_COLORS = { Northeast: '#5b84c4', Midwest: '#d9a441', South: '#c0644a', West: '#5fa279' };
export function seqColor(t) { // 0..1 → deep green to gold to cream
  const stops = [[22, 59, 45], [58, 110, 74], [140, 150, 74], [214, 176, 88], [246, 222, 160]];
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)), f = x - i;
  const c = stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
export const ERAS = [
  { to: 1790, name: 'Original 13 (1787–1790)', color: '#2f5d8a' },
  { to: 1820, name: '1791–1820', color: '#3f8a7a' },
  { to: 1850, name: '1821–1850', color: '#8aa04a' },
  { to: 1870, name: '1851–1870', color: '#d0a640' },
  { to: 1900, name: '1871–1900', color: '#d0773e' },
  { to: 1960, name: '1901–1959', color: '#a6434a' }
];
export const eraOf = iso => ERAS.find(e => +iso.slice(0, 4) <= e.to);

// ---- raster layers (relief picture, climate map) re-projected onto the SVG map ----
function albersInv(lon0, lat0, p1, p2) {
  const s1 = Math.sin(p1 * D2R), s2 = Math.sin(p2 * D2R), n = (s1 + s2) / 2;
  const C = Math.cos(p1 * D2R) ** 2 + 2 * n * s1;
  const r0 = Math.sqrt(C - 2 * n * Math.sin(lat0 * D2R)) / n;
  return (X, Y) => {
    const x = X / 1000, y = r0 + Y / 1000, r = Math.hypot(x, y), t = Math.atan2(x, y);
    const s = (C - (r * n) ** 2) / (2 * n);
    if (s < -1 || s > 1) return null;
    return [lon0 + t / n / D2R, Math.asin(s) / D2R];
  };
}
const INV = { main: albersInv(-96, 37.5, 29.5, 45.5), alaska: albersInv(-154, 50, 55, 65), hawaii: albersInv(-157, 3, 8, 18) };
const imgCache = {};
function loadPixels(url) {
  if (!imgCache[url]) imgCache[url] = new Promise((res, rej) => {
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); res({ w: c.width, h: c.height, px: x.getImageData(0, 0, c.width, c.height).data }); };
    im.onerror = () => rej(new Error('image ' + url)); im.src = url;
  });
  return imgCache[url];
}
// Draws an equirectangular world picture under the state outlines. recolor(r,g,b) may return [r,g,b] or null (transparent).
export async function addRaster(map, url, { recolor = null, opacity = 1, before = map.gStates.nextSibling } = {}) {
  const src = await loadPixels(url);
  const g = el('g', { class: 'um-raster', 'clip-path': `url(#${map.defsId}-clip)`, 'pointer-events': 'none' });
  map.svg.insertBefore(g, before);
  const groups = map.layout === 'inset'
    ? [['main', Object.keys(map.info).filter(k => k !== 'alaska' && k !== 'hawaii')], ['alaska', ['alaska']], ['hawaii', ['hawaii']]]
    : [['main', Object.keys(map.info).filter(k => k !== 'alaska' && k !== 'hawaii')], ['main', ['alaska']], ['main', ['hawaii']]];
  for (const [kind, ids] of groups) {
    const have = ids.filter(k => map.info[k]); if (!have.length) continue;
    const b = have.map(k => map.info[k].box).reduce((a, c) => [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[2], c[2]), Math.max(a[3], c[3])]);
    const bw = b[2] - b[0], bh = b[3] - b[1], W = Math.min(1600, Math.max(200, Math.round(bw * 1.6))), H = Math.round(W * bh / bw);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const cx = cv.getContext('2d'), out = cx.createImageData(W, H), o = out.data;
    const t = kind === 'main' ? null : INSET[kind];
    const inv = INV[kind];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      let X = b[0] + (i + 0.5) / W * bw, Y = b[1] + (j + 0.5) / H * bh;
      if (t) { X = (X - t.x) / t.k; Y = (Y - t.y) / t.k; }
      const ll = inv(X, Y); if (!ll) continue;
      let lon = ll[0]; if (lon < -180) lon += 360;
      const sx = Math.min(src.w - 1, Math.max(0, Math.floor((lon + 180) / 360 * src.w))), sy = Math.min(src.h - 1, Math.max(0, Math.floor((90 - ll[1]) / 180 * src.h)));
      const p = (sy * src.w + sx) * 4, q = (j * W + i) * 4;
      let c = [src.px[p], src.px[p + 1], src.px[p + 2]];
      if (recolor) { c = recolor(c[0], c[1], c[2]); if (!c) continue; }
      o[q] = c[0]; o[q + 1] = c[1]; o[q + 2] = c[2]; o[q + 3] = 255;
    }
    cx.putImageData(out, 0, 0);
    el('image', { href: cv.toDataURL(), x: b[0], y: b[1], width: bw, height: bh, preserveAspectRatio: 'none', opacity, style: 'image-rendering:auto' }, g);
  }
  return g;
}
// Time-zone polygons (World Explorer's Natural Earth file), clipped to the states
export function addZones(map, zones, color) {
  const g = el('g', { class: 'um-zones', 'clip-path': `url(#${map.defsId}-clip)`, 'pointer-events': 'none' });
  map.svg.insertBefore(g, map.gStates.nextSibling);
  const proj = map.proj;
  const which = (lon, lat) => map.layout !== 'inset' ? null : (lat > 50 && lon < -129 ? 'alaska' : lat < 25 && lon < -150 ? 'hawaii' : null);
  zones.forEach(z => {
    let d = '';
    (z.r || []).forEach(r => {
      let inUS = false; for (let i = 0; i < r.length; i += 2) if (r[i] < -64 && r[i] > -180 && r[i + 1] > 17 && r[i + 1] < 72) { inUS = true; break; }
      if (!inUS) return;
      const id = which(r[0], r[1]);
      for (let i = 0; i < r.length; i += 2) { const q = proj(r[i], r[i + 1], id); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }
      d += 'Z';
    });
    if (d) el('path', { d, fill: color(z), 'fill-rule': 'evenodd', opacity: 0.85 }, g);
  });
  return g;
}
