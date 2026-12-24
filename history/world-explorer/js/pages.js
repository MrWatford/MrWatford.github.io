// Shared helpers for the printable World Explorer pages (country, continent, compare, sources).
// Everything is read from the local data files; nothing is fetched from the internet.
import { esc } from './panel.js';
export { esc };

export const num = n => Number(n).toLocaleString('en-US');
export const KM2_TO_MI2 = 0.386102;
export const KM_PER_MI = 1.609344;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const CONTINENTS = [
  { id: 'africa', name: 'Africa' }, { id: 'asia', name: 'Asia' }, { id: 'europe', name: 'Europe' },
  { id: 'north-america', name: 'North America' }, { id: 'south-america', name: 'South America' },
  { id: 'oceania', name: 'Oceania' }, { id: 'antarctica', name: 'Antarctica' }];
export const contId = name => (CONTINENTS.find(c => c.name === name) || {}).id;
export const contName = id => (CONTINENTS.find(c => c.id === id) || {}).name;

const PROFILE_FILES = ['africa', 'asia', 'europe', 'north-america', 'oceania', 'south-america', 'territories'];
const FEATURE_FILES = ['world', 'south-america'];

const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error('Could not load ' + u); return r.json(); });
const optJSON = u => getJSON(u).catch(e => { console.warn(e.message); return null; });

/** Loads the data the pages need. */
export async function loadData({ heritage = false } = {}) {
  const [world, src, profs, feats, her] = await Promise.all([
    getJSON('data/geo/world.json'), getJSON('data/sources.json'),
    Promise.all(PROFILE_FILES.map(n => optJSON(`data/countries/${n}.json`))),
    Promise.all(FEATURE_FILES.map(n => optJSON(`data/features/${n}.json`))),
    heritage ? optJSON('data/heritage.json') : Promise.resolve(null)]);
  const areas = world.countries;
  areas.forEach(a => {
    let x0 = 999, y0 = 90, x1 = -999, y1 = -90, best = null, bestLen = -1;
    a.p.forEach(pl => {
      const r = pl[0]; if (r.length > bestLen) { bestLen = r.length; best = r; }
      pl.forEach(ring => { for (let i = 0; i < ring.length; i += 2) { const x = ring[i], y = ring[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } });
    });
    if (x1 - x0 > 300) { // crosses the 180° line: measure with west longitudes moved past 180°
      x0 = 999; x1 = -999;
      a.p.forEach(pl => pl.forEach(ring => { for (let i = 0; i < ring.length; i += 2) { const x = ring[i] < 0 ? ring[i] + 360 : ring[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; } }));
    }
    a.bb = [x0, y0, x1, y1];
    let m0 = 999, n0 = 90, m1 = -999, n1 = -90;
    for (let i = 0; i < best.length; i += 2) { m0 = Math.min(m0, best[i]); m1 = Math.max(m1, best[i]); } const shift = m1 - m0 > 300; m0 = 999; m1 = -999;
    for (let i = 0; i < best.length; i += 2) { const bx = shift && best[i] < 0 ? best[i] + 360 : best[i]; m0 = Math.min(m0, bx); m1 = Math.max(m1, bx); n0 = Math.min(n0, best[i + 1]); n1 = Math.max(n1, best[i + 1]); }
    a.main = [m0, n0, m1, n1];
  });
  const areaById = new Map(areas.map(a => [a.id, a]));
  areas.forEach(a => { if (a.sov && a.sov !== a.admin) { const o = areas.find(x => x.admin === a.sov && x.id !== a.id); if (o) a.sovId = o.id; } });
  const profiles = profs.filter(Boolean).flatMap(f => f.countries || []).sort((x, y) => x.name.localeCompare(y.name));
  const profById = new Map(profiles.map(c => [c.id, c]));
  const features = [];
  feats.filter(Boolean).forEach(f => (f.features || []).forEach(x => features.push({ ...x, src: x.src || 'cia-wfb', file: f.continent })));
  return { world, areas, areaById, profiles, profById, sources: src.sources, sourcesChecked: src.checked, features, heritage: her };
}

// ---------- formatting ----------
/** Antarctica's profile stores its area in millions of km² (CIA Factbook: 14.2 million sq km). */
export function areaKm2(c) {
  if (!c || !c.area || c.area.total == null) return null;
  if (c.id === 'antarctica' && c.area.total < 100) return c.area.total * 1e6;
  return c.area.total;
}
export function areaHTML(c) {
  const v = areaKm2(c); if (v == null) return '';
  const big = v >= 1e7 ? `about ${(v / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })} million km² <small>(about ${(v * KM2_TO_MI2 / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })} million sq mi)</small>`
    : `${num(v)} km² <small>(${num(Math.round(v * KM2_TO_MI2))} sq mi)</small>`;
  return big;
}
export const yr = y => y ? ` <span class="wp-yr">${esc(y)}</span>` : '';
export function bigNum(n) {
  if (n >= 1e9) return (n / 1e9).toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' billion';
  if (n >= 1e6) return (n / 1e6).toLocaleString('en-US', { maximumFractionDigits: n >= 1e8 ? 0 : 1 }) + ' million';
  return num(n);
}
export function yearSpan(list) {
  const ys = [...new Set(list.filter(y => Number.isFinite(+y) && y))].sort();
  if (!ys.length) return '';
  return ys.length === 1 ? String(ys[0]) : `${ys[0]}–${ys[ys.length - 1]}`;
}
export function densityOf(c) {
  if (c.density && c.density.value != null) return { value: c.density.value, year: c.density.year, computed: false };
  const a = areaKm2(c);
  if (c.population && a) return { value: Math.round(c.population.value / a * 10) / 10, year: c.population.year, computed: true };
  return null;
}
export function flagImg(c, cls = 'wp-flag', alt = true) {
  if (!c || !c.flag) return '';
  return `<img class="${cls}" src="assets/flags/${esc(c.flag)}" alt="${alt ? `Flag of ${esc(c.name)}. ${esc(c.flagAlt || '')}` : ''}" loading="lazy">`;
}
export function units() {
  try { return (window.ExplorerPassport && window.ExplorerPassport.getSettings().units) || 'km'; } catch { return 'km'; }
}
export function popSourceId(c) { return (c.sources || []).includes('wb-wdi') ? 'wb-wdi' : 'cia-wfb'; }
export function srcName(sources, id) { const s = sources[id]; return s ? `${s.publisher === 'World Bank' ? 'World Bank' : s.publisher.replace('U.S. Central Intelligence Agency', 'CIA World Factbook')}` : id; }

// ---------- maps (SVG drawn from Natural Earth outlines + NASA Blue Marble) ----------
let mapSeq = 0;
const D = Math.PI / 180;
const TEX = 'assets/textures/earth-day-4k.jpg';

function lonOverlap(bb, lonC, span) {
  // does [bb0,bb2] (raw lon) overlap [lonC - span/2, lonC + span/2] allowing wrap
  if (bb[2] - bb[0] > 180) return true;
  const a0 = lonC - span / 2, a1 = lonC + span / 2;
  return [-360, 0, 360].some(s => bb[2] + s >= a0 && bb[0] + s <= a1);
}

/**
 * Draws a map as an SVG string.
 * view: {lon0,lat0,lon1,lat1} (equirectangular, NASA texture) or {polar:'south', rmax}.
 * focus: Set of ids drawn in full color; hi: Set of ids outlined with a glow; pins/labels/arc optional.
 */
export function mapSVG(data, o) {
  const id = 'wpm' + (++mapSeq);
  const polar = !!(o.view && o.view.polar);
  let P, vb, lonC = 0, k = 1, span;
  if (polar) {
    const rmax = o.view.rmax || 35;
    P = (lon, lat) => { const r = 90 + lat; return [r * Math.sin(lon * D), r * Math.cos(lon * D)]; };
    vb = [-rmax, -rmax, rmax * 2, rmax * 2];
    if (o.aspect && o.aspect > 1) { const w = rmax * 2 * o.aspect; vb = [-w / 2, -rmax, w, rmax * 2]; }
    if (o.shiftX) vb[0] -= o.shiftX * vb[2];
    span = 360;
  } else {
    let { lon0, lat0, lon1, lat1 } = o.view;
    if (lon1 < lon0) lon1 += 360;
    lonC = (lon0 + lon1) / 2; const latC = (lat0 + lat1) / 2;
    k = Math.max(0.42, Math.cos(latC * D));
    let w = (lon1 - lon0) * k, h = lat1 - lat0;
    if (o.aspect) { if (w / h < o.aspect) w = h * o.aspect; else h = w / o.aspect; }
    w = Math.min(w, 360 * k); h = Math.min(h, 180);
    let top = latC + h / 2; if (top > 90) top = 90; if (top - h < -90) top = -90 + h;
    vb = [-w / 2, -top, w, h];
    span = w / k;
    const wrap = d => ((d + 540) % 360) - 180;
    P = (lon, lat) => [wrap(lon - lonC) * k, -lat];
  }
  const W = vb[2], tol = W / 900, small = W / 700;
  const latMin = polar ? -91 : -vb[1] - vb[3] - 2, latMax = polar ? (-90 + (o.view.rmax || 35) * 1.5) : -vb[1] + 2;
  // unwrapped projection for rings: the first point picks the copy of the world nearest the center, the rest follow it
  let ringBase = 0;
  const Pu = (lon, lat, first) => { if (first) ringBase = (((lon - lonC) + 540) % 360) - 180 - (lon - lonC); return [(lon - lonC + ringBase) * k, -lat]; };
  const pathOf = (a, force) => {
    let d = '';
    a.p.forEach(pl => pl.forEach(ring => {
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, pts = [], px = 1e9, py = 1e9, n = 0, off = 0, plon = 0;
      for (let i = 0; i < ring.length; i += 2) {
        let lon = ring[i];
        if (!polar) { if (i === 0) { off = 0; plon = lon; } else { while (lon + off - plon > 180) off -= 360; while (lon + off - plon < -180) off += 360; plon = lon + off; } }
        const [x, y] = polar ? P(lon, ring[i + 1]) : Pu(lon + off, ring[i + 1], i === 0);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (Math.abs(x - px) + Math.abs(y - py) < tol && i < ring.length - 2) continue;
        pts.push([x, y]); px = x; py = y; n++;
      }
      if (n < 3) return;
      if (!polar && off !== 0) { // a ring that wraps all the way around a pole: close it along the pole edge
        const pole = y0 > -1 ? -90 : 90, endLon = ring[ring.length - 2] + off;
        const [ex, ey] = Pu(endLon, pole, false), [sx] = Pu(ring[0], pole, false);
        pts.push([ex, ey], [sx, ey]);
      }
      if (!force && x1 - x0 < small && y1 - y0 < small) return;
      if (x1 < vb[0] || x0 > vb[0] + W || y1 < vb[1] || y0 > vb[1] + vb[3]) return;
      const str = dx => pts.map((p, i) => (i ? 'L' : 'M') + (p[0] + dx).toFixed(2) + ' ' + p[1].toFixed(2)).join('') + 'Z';
      d += str(0);
      if (!polar && off !== 0) d += str(-360 * k) + str(360 * k); // pole rings also cover the other side of the map
    }));
    return d;
  };
  const focus = o.focus || new Set(), hi = o.hi || new Set();
  const shown = data.areas.filter(a => a.bb[3] >= latMin && a.bb[1] <= latMax && (polar || lonOverlap(a.bb, lonC, span + 20)));
  const pickIds = new Set((o.picks || []).map(p => p.id));
  const paths = shown.map(a => ({ a, d: pathOf(a, focus.has(a.id) || hi.has(a.id) || pickIds.has(a.id)) })).filter(x => x.d);
  const sw = W / 900;
  const texImgs = polar ? '' : [-360, 0, 360].map(s => `<image href="${TEX}" x="${((-180 - lonC + s) * k).toFixed(3)}" y="-90" width="${(360 * k).toFixed(3)}" height="180" preserveAspectRatio="none"/>`).join('');
  let svg = `<svg class="wp-map ${o.cls || ''}" viewBox="${vb.map(v => v.toFixed(3)).join(' ')}" role="img" aria-label="${esc(o.title || 'Map')}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="${id}-sea" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#14344a"/><stop offset=".6" stop-color="#0a1c2b"/><stop offset="1" stop-color="#040b12"/></radialGradient>
    <linearGradient id="${id}-ice" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4fbff"/><stop offset=".55" stop-color="#cfe3f1"/><stop offset="1" stop-color="#9dbdd6"/></linearGradient>
    <filter id="${id}-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${(W / 260).toFixed(3)}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <clipPath id="${id}-f">${paths.filter(x => focus.has(x.a.id)).map(x => `<path clip-rule="evenodd" d="${x.d}"/>`).join('')}</clipPath>
  </defs>
  <rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#${id}-sea)"/>`;
  if (polar) {
    // graticule rings every 10° of latitude, the 60°S line is the Southern Ocean's northern edge
    [-80, -70, -60].forEach(lat => { const r = 90 + lat; svg += `<circle cx="0" cy="0" r="${r}" fill="none" stroke="${lat === -60 ? 'rgba(233,196,111,.55)' : 'rgba(255,255,255,.12)'}" stroke-width="${sw * (lat === -60 ? 1.4 : 0.8)}" ${lat === -60 ? `stroke-dasharray="${sw * 5} ${sw * 4}"` : ''}/>`; });
    for (let lon = 0; lon < 360; lon += 30) { const [x, y] = P(lon, -55); svg += `<line x1="0" y1="0" x2="${x}" y2="${y}" stroke="rgba(255,255,255,.08)" stroke-width="${sw * 0.7}"/>`; }
    svg += `<g fill="rgba(70,96,84,.9)" stroke="rgba(233,196,111,.35)" stroke-width="${sw}">${paths.filter(x => !focus.has(x.a.id)).map(x => `<path fill-rule="evenodd" d="${x.d}"/>`).join('')}</g>`;
    svg += `<g fill="url(#${id}-ice)" stroke="#e9c46f" stroke-width="${sw * 1.6}" filter="url(#${id}-glow)">${paths.filter(x => focus.has(x.a.id)).map(x => `<path fill-rule="evenodd" d="${x.d}"/>`).join('')}</g>`;
  } else {
    svg += `<g class="wp-map-dim">${texImgs}</g><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="rgba(4,12,9,${o.dim ?? 0.42})"/>`;
    if (focus.size) svg += `<g clip-path="url(#${id}-f)" class="wp-map-focus">${texImgs}</g>`;
    svg += `<g fill="none" stroke="rgba(244,226,170,.38)" stroke-width="${sw}" stroke-linejoin="round">${paths.map(x => `<path d="${x.d}"/>`).join('')}</g>`;
  }
  // gentle graticule for equirectangular maps
  if (!polar && o.grid !== false) {
    const step = span > 120 ? 30 : span > 50 ? 10 : 5; let g = '';
    const top = -vb[1], bot = -vb[1] - vb[3];
    for (let la = Math.ceil(bot / step) * step; la <= top; la += step) g += `M${vb[0]} ${-la}H${vb[0] + vb[2]}`;
    for (let lo = Math.ceil((lonC - span / 2) / step) * step; lo <= lonC + span / 2; lo += step) { const x = (lo - lonC) * k; g += `M${x.toFixed(2)} ${vb[1]}V${vb[1] + vb[3]}`; }
    svg += `<path d="${g}" stroke="rgba(233,196,111,.10)" stroke-width="${sw * 0.8}" fill="none"/>`;
  }
  // highlighted country outlines
  paths.filter(x => hi.has(x.a.id)).forEach(x => {
    svg += `<path d="${x.d}" fill="rgba(233,196,111,.16)" stroke="#f6dc9a" stroke-width="${sw * 2.4}" stroke-linejoin="round" filter="url(#${id}-glow)"/>`;
  });
  // numbered places to choose from (the "find it on the map" step); clicks are handled by the page
  (o.picks || []).forEach(pk => {
    const x = paths.find(p => p.a.id === pk.id), a = data.areaById.get(pk.id); if (!a) return;
    const [cx, cy] = P(a.lx, a.ly), r = W / 34;
    svg += `<g class="wp-pick" data-pick="${esc(pk.id)}">${x ? `<path d="${x.d}" fill="rgba(233,196,111,.12)" stroke="#f6dc9a" stroke-width="${sw * 1.6}" stroke-linejoin="round"/>` : ''}`
      + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0b1a12" stroke="#f6dc9a" stroke-width="${sw * 1.8}"/><text x="${cx}" y="${cy}" font-size="${(r * 1.25).toFixed(3)}" fill="#fff3cf" text-anchor="middle" dominant-baseline="central" font-weight="800" font-family="Nunito Sans,system-ui,sans-serif">${pk.n}</text></g>`;
  });
  // tiny highlighted places get a ring so they can be seen
  (o.rings || []).forEach(r => {
    const [x, y] = P(r.lon, r.lat);
    svg += `<circle cx="${x}" cy="${y}" r="${W / 45}" fill="none" stroke="#f6dc9a" stroke-width="${sw * 2.2}" filter="url(#${id}-glow)"/><circle cx="${x}" cy="${y}" r="${W / 22}" fill="none" stroke="rgba(246,220,154,.45)" stroke-width="${sw * 1.2}" stroke-dasharray="${sw * 4} ${sw * 3}"/>`;
  });
  if (o.arc && o.arc.length > 1) {
    let d = '', prev = null;
    o.arc.forEach(p => { const [x, y] = P(p.lon, p.lat); d += (prev && Math.abs(x - prev) < W * 0.5 ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); prev = x; });
    svg += `<path d="${d}" fill="none" stroke="#fff3cf" stroke-width="${sw * 2.2}" stroke-dasharray="${sw * 6} ${sw * 4}" filter="url(#${id}-glow)"/>`;
  }
  const fs = o.fontScale ? W / o.fontScale : W / 48;
  (o.labels || []).forEach(l => {
    const [x, y] = P(l.lon, l.lat);
    const t = `<text x="${x}" y="${y}" class="wp-map-label ${l.cls || ''}" font-size="${(fs * (l.size || 1)).toFixed(3)}" text-anchor="middle" dominant-baseline="middle">${esc(l.text)}</text>`;
    svg += l.href ? `<a href="${esc(l.href)}" aria-label="${esc(l.aria || l.text)}">${t}</a>` : t;
  });
  (o.pins || []).forEach(p => {
    const [x, y] = P(p.lon, p.lat); const r = W / 150;
    svg += `<g class="wp-pin"><circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="rgba(233,196,111,.22)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#f6dc9a" stroke="#3b2a0b" stroke-width="${sw * 0.9}"/>`
      + (p.label ? `<text x="${x + r * 1.8}" y="${y}" font-size="${(fs * 0.62).toFixed(3)}" class="wp-pin-label" dominant-baseline="middle">${esc(p.label)}</text>` : '') + '</g>';
  });
  svg += `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="none" stroke="rgba(233,196,111,.35)" stroke-width="${sw * 1.5}"/></svg>`;
  return svg;
}

/** A sensible view box around one country (or several), padded to show the region around it. */
export function viewAround(list, { pad = 1.6, min = 14 } = {}) {
  // unwrap the main boxes around the first one's center
  const c0 = (list[0].main[0] + list[0].main[2]) / 2;
  let x0 = 1e9, x1 = -1e9, y0 = 90, y1 = -90;
  list.forEach(a => {
    let [m0, n0, m1, n1] = a.main;
    const mid = (m0 + m1) / 2, s = Math.round((c0 - mid) / 360) * 360;
    m0 += s; m1 += s;
    x0 = Math.min(x0, m0); x1 = Math.max(x1, m1); y0 = Math.min(y0, n0); y1 = Math.max(y1, n1);
  });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const w = Math.max(min, (x1 - x0) * pad), h = Math.max(min * 0.6, (y1 - y0) * pad);
  return { lon0: cx - w / 2, lon1: cx + w / 2, lat0: Math.max(-85, cy - h / 2), lat1: Math.min(88, cy + h / 2) };
}

/** Is this place too small to see on a regional map? */
export function isTiny(a) { return (a.main[2] - a.main[0]) < 1.2 && (a.main[3] - a.main[1]) < 1.2; }

/** Search box: a text input with a datalist of every place; Enter/choose goes to country.html?id= */
export function placeSearchHTML(data, idp = 'wp-q') {
  const opts = new Map();
  data.profiles.forEach(c => opts.set(c.name, c.id));
  data.areas.forEach(a => { if (!opts.has(a.name)) opts.set(a.name, a.id); });
  return `<form class="wp-search" role="search" data-search>
    <label for="${idp}" class="sr-only">Find a country or territory</label>
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5 21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <input id="${idp}" list="${idp}-list" autocomplete="off" placeholder="Type a country, like Peru or Kenya">
    <datalist id="${idp}-list">${[...opts.keys()].sort().map(n => `<option value="${esc(n)}"></option>`).join('')}</datalist>
    <button type="submit" class="wp-btn">Go</button></form>`;
}
export function bindSearch(root, data, go = id => { location.href = 'country.html?id=' + encodeURIComponent(id); }) {
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const find = q => {
    q = norm(q); if (!q) return null;
    const p = data.profiles.find(c => norm(c.name) === q || norm(c.official || '') === q || (c.alt || []).some(x => norm(x) === q))
      || data.areas.find(a => norm(a.name) === q || norm(a.long || '') === q);
    if (p) return p.id;
    const s = data.profiles.find(c => norm(c.name).startsWith(q)) || data.areas.find(a => norm(a.name).startsWith(q));
    return s ? s.id : null;
  };
  root.querySelectorAll('[data-search]').forEach(f => {
    const inp = f.querySelector('input');
    f.addEventListener('submit', e => {
      e.preventDefault(); const id = find(inp.value);
      if (id) go(id); else { inp.setCustomValidity('No place with that name — try another spelling.'); inp.reportValidity(); }
    });
    inp.addEventListener('input', () => inp.setCustomValidity(''));
  });
}

/** <select> of every profiled place, grouped by continent. */
export function placeOptions(data, selected, { countriesOnly = false } = {}) {
  const groups = new Map();
  data.profiles.filter(c => !countriesOnly || c.kind === 'country').forEach(c => {
    const g = c.kind === 'territory' ? 'Territories' : c.cont || 'Other';
    if (!groups.has(g)) groups.set(g, []); groups.get(g).push(c);
  });
  const order = [...CONTINENTS.map(c => c.name), 'Territories', 'Other'];
  return order.filter(g => groups.has(g)).map(g => `<optgroup label="${esc(g)}">${groups.get(g).map(c =>
    `<option value="${esc(c.id)}"${c.id === selected ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>`).join('');
}

export function crumbs(items) {
  return `<nav class="wp-crumbs" aria-label="Breadcrumb"><ol>${items.map(([t, h]) => `<li>${h ? `<a href="${esc(h)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}</li>`).join('')}</ol></nav>`;
}

export function fail(main, msg) {
  main.innerHTML = `<div class="wp-wrap"><section class="wp-card wp-empty"><h1>Something went wrong</h1><p>${esc(msg)}</p><p><a class="wp-btn" href="index.html">Back to the globe</a></p></section></div>`;
}
