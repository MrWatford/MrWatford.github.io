// Thematic map layers: climate zones, ocean depth, population density, time zones, physical relief, World Heritage sites.
// Each loads its data only when first turned on.
import { esc } from './panel.js';
import { greatCircle } from './geo.js';

const KG = [ // Beck et al. (2023) Köppen-Geiger classes 1–30: [code, name, [r,g,b] as drawn in their file]
  ['Af', 'Tropical rainforest', [0, 0, 255]], ['Am', 'Tropical monsoon', [0, 120, 255]], ['Aw', 'Tropical savanna', [70, 170, 250]],
  ['BWh', 'Hot desert', [255, 0, 0]], ['BWk', 'Cold desert', [255, 150, 150]], ['BSh', 'Hot steppe (semi-dry grassland)', [245, 165, 0]], ['BSk', 'Cold steppe (semi-dry grassland)', [255, 220, 100]],
  ['Csa', 'Mediterranean, hot summer', [255, 255, 0]], ['Csb', 'Mediterranean, warm summer', [200, 200, 0]], ['Csc', 'Mediterranean, cool summer', [150, 150, 0]],
  ['Cwa', 'Mild with dry winter, hot summer', [150, 255, 150]], ['Cwb', 'Mild with dry winter, warm summer', [100, 200, 100]], ['Cwc', 'Mild with dry winter, cool summer', [50, 150, 50]],
  ['Cfa', 'Humid subtropical (like Mobile, Alabama)', [200, 255, 80]], ['Cfb', 'Mild ocean climate', [100, 255, 80]], ['Cfc', 'Cool ocean climate', [50, 200, 0]],
  ['Dsa', 'Cold winter, dry hot summer', [255, 0, 255]], ['Dsb', 'Cold winter, dry warm summer', [200, 0, 200]], ['Dsc', 'Cold winter, dry cool summer', [150, 50, 150]], ['Dsd', 'Very cold winter, dry summer', [150, 100, 150]],
  ['Dwa', 'Cold dry winter, hot summer', [170, 175, 255]], ['Dwb', 'Cold dry winter, warm summer', [90, 120, 220]], ['Dwc', 'Cold dry winter, cool summer', [75, 80, 180]], ['Dwd', 'Very cold dry winter', [50, 0, 135]],
  ['Dfa', 'Cold winter, hot summer', [0, 255, 255]], ['Dfb', 'Cold winter, warm summer', [55, 200, 255]], ['Dfc', 'Subarctic (long cold winter)', [0, 125, 125]], ['Dfd', 'Subarctic, very cold winter', [0, 70, 95]],
  ['ET', 'Tundra', [178, 178, 178]], ['EF', 'Ice cap', [102, 102, 102]]
];
const KG_GROUPS = { A: ['Tropical', '#1f9d6b', 'Hot and wet or hot with a rainy season'], B: ['Dry', '#e3a33b', 'Deserts and semi-dry grasslands'],
  C: ['Temperate', '#a6cf5b', 'Mild winters, warm or hot summers'], D: ['Continental (cold winter)', '#5b9fdc', 'Cold, snowy winters'], E: ['Polar', '#dfe7f0', 'Cold all year: tundra and ice'] };
const DENSITY = [[0, 10, '#f4ecd2'], [10, 50, '#f2cf84'], [50, 100, '#e9a44f'], [100, 300, '#d4683a'], [300, Infinity, '#9c2f2a']];
const TZ_COLORS = ['#e8c37a', '#9fc98a', '#8db6dc', '#d494aa', '#b39fd6', '#7fc3b0'];

// Ocean depth bands (Natural Earth bathymetry): [shallowest metres, deepest metres, color]
const DEPTH = [[0, 200, '#a5e3dc'], [200, 1000, '#6cc6d6'], [1000, 2000, '#46a5cd'], [2000, 3000, '#2f84bd'], [3000, 4000, '#2467a8'], [4000, 5000, '#1c4d90'], [5000, 6000, '#163875'], [6000, 7000, '#3b2a78'], [7000, 8000, '#5a2c84'], [8000, 9000, '#7f3190'], [9000, 10000, '#a93a94'], [10000, 11000, '#d84a8e']];
const DEPTH_KEY = [[0, 'Continental shelf', 'sunlit, shallow edge of the land'], [1, 'Upper slope', ''], [3, 'Lower slope and mid-ocean ridges', ''], [5, 'Deep ocean floor', ''], [8, 'Trenches', 'the deepest cracks in the sea floor']];
const SEA_NAMES = { 'The North Western Passages': 'Northwest Passage', 'Golfo de California': 'Gulf of California', 'Bahía de Campeche': 'Bay of Campeche', 'Golfo de Panamá': 'Gulf of Panama', 'Golfe du Lion': 'Gulf of Lion', 'Golfo San Jorge': 'San Jorge Gulf', 'Inner Seas': 'Seas off western Scotland', 'Inner Sea': 'Seto Inland Sea', 'Gulf of Mexico': 'Gulf of Mexico (U.S. name: Gulf of America)' };
// RESOLVE Ecoregions 2017 biome numbers, with easy names: [name, color, short clue]
const BIOMES = [['Tropical rainforest', '#0f7a45', 'warm and wet, tall trees'], ['Tropical dry forest', '#9aa83a', 'warm, with a long dry season'], ['Tropical pine forest', '#5f8f5a', 'warm, with cone trees'],
  ['Temperate forest', '#6fbf4b', 'many trees drop leaves in fall'], ['Mountain evergreen forest', '#2f9c93', 'pines, firs and other cone trees'], ['Northern evergreen forest', '#2c6b8f', 'long, cold winters'],
  ['Savanna', '#f0b83c', 'tall grass, few trees'], ['Grassland', '#e6dc72', 'mostly grass, sometimes with scattered trees'], ['Flooded grassland', '#58c8d8', 'grass that is often under water'], ['Mountain grassland', '#c58f5c', 'grass above the trees'],
  ['Tundra', '#b9a7d6', 'cold, no tall trees'], ['Dry-summer shrubland', '#d9534a', 'shrubs, hot dry summers'], ['Desert', '#f4d9a8', 'very dry'], ['Mangroves', '#d63f9a', 'trees in salty shore water'], ['Rock and ice', '#eef4f8', 'almost nothing grows']];
export class Themes {
  constructor(app) { this.app = app; this.cache = {}; }
  async load(kind) {
    if (this.cache[kind]) return this.cache[kind];
    const img = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
    let out;
    if (kind === 'climate') {
      const im = await img('assets/textures/climate-koppen-1991-2020.png');
      const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0);
      const d = ctx.getImageData(0, 0, w, h), px = d.data, cls = new Uint8Array(w * h), memo = new Map();
      const group = i => KG_GROUPS[KG[i][0][0]][1], rgb = hex => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));
      const gcol = KG.map((_, i) => rgb(group(i)));
      for (let p = 0, q = 0; p < px.length; p += 4, q++) {
        const r = px[p], g = px[p + 1], b = px[p + 2], a = px[p + 3];
        if (a < 128 || (r > 245 && g > 245 && b > 245)) { px[p + 3] = 0; continue; }   // ocean / no data
        const key = (r << 16) | (g << 8) | b; let k = memo.get(key);
        if (k === undefined) { let best = 1e9; k = 0; KG.forEach(([, , [R, G, B]], i) => { const e = (R - r) ** 2 + (G - g) ** 2 + (B - b) ** 2; if (e < best) { best = e; k = i; } }); memo.set(key, k); }
        cls[q] = k + 1; const [R, G, B] = gcol[k]; px[p] = R; px[p + 1] = G; px[p + 2] = B; px[p + 3] = 255;
      }
      ctx.putImageData(d, 0, 0);
      out = { kind, image: c, alpha: 0.78, cls, w, h };
    } else if (kind === 'biomes') {
      const im = await img('assets/textures/biomes.png'), c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, ctx = c.getContext('2d', { willReadFrequently: true }); ctx.drawImage(im, 0, 0);
      const d = ctx.getImageData(0, 0, w, h), px = d.data, cls = new Uint8Array(w * h), rgb = BIOMES.map(b => [1, 3, 5].map(k => parseInt(b[1].slice(k, k + 2), 16)));
      for (let p = 0, q = 0; p < px.length; p += 4, q++) { const k = px[p]; if (!k || k > 15) { px[p + 3] = 0; continue; } cls[q] = k; [px[p], px[p + 1], px[p + 2]] = rgb[k - 1]; px[p + 3] = 255; }
      ctx.putImageData(d, 0, 0); out = { kind, image: c, alpha: 0.82, cls, w, h };
    } else if (kind === 'ocean') {
      const [dep, nam, j] = await Promise.all([img('assets/textures/ocean-depth.png'), img('assets/textures/ocean-names.png'), fetch('data/geo/ocean-names.json').then(r => r.json())]);
      const gray = im => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return [c, x, x.getImageData(0, 0, c.width, c.height)]; };
      const [c, ctx, d] = gray(dep), [, , nd] = gray(nam), px = d.data, w = c.width, h = c.height, cls = new Uint8Array(w * h), seas = new Uint8Array(nd.width * nd.height);
      const rgb = DEPTH.map(([, , hex]) => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)));
      for (let p = 0, q = 0; p < px.length; p += 4, q++) { const k = px[p]; cls[q] = k; if (!k || k > 12) { px[p + 3] = 0; continue; } const o = rgb[k - 1]; px[p] = o[0]; px[p + 1] = o[1]; px[p + 2] = o[2]; px[p + 3] = 255; }
      for (let q = 0; q < seas.length; q++) seas[q] = nd.data[q * 4];
      ctx.putImageData(d, 0, 0);
      out = { kind, image: c, alpha: 0.9, smooth: true, cls, w, h, seas, sw: nd.width, sh: nd.height, names: j.names.map(n => SEA_NAMES[n] || n) };    } else if (kind === 'density') {
      const fills = new Map();
      for (const p of this.app.profiles) if (p.density) fills.set(p.id, DENSITY.find(([a, b]) => p.density.value >= a && p.density.value < b)[2]);
      out = { kind, fills, alpha: 0.85 };
    } else if (kind === 'timezones') {
      const j = await fetch('data/geo/timezones.json?v=2').then(r => r.json());
      out = { kind, zones: j.zones.map(z => ({ ...z, color: TZ_COLORS[(z.c || 1) % TZ_COLORS.length] })), alpha: 0.5 };
    } else if (kind === 'physical') {
      out = { kind, image: await img(this.app.presetName === 'low' ? 'assets/textures/earth-physical-2k.jpg' : 'assets/textures/earth-physical-4k.jpg') };
    } else if (kind === 'heritage') {
      const j = await fetch('data/heritage.json').then(r => r.json());
      out = { kind, sites: j.sites };
    }
    else if (kind === 'expeditions') {
      const j = await fetch('data/expeditions.json').then(r => r.json());
      for (const x of j.expeditions) { x.path = []; x.stops.forEach((p, i) => { if (i) { const seg = greatCircle(x.stops[i - 1], p, 24); x.path.push(...(i > 1 ? seg.slice(1) : seg)); } }); }
      out = { kind, ...j, focus: null };
    }
    else if (kind === 'history') out = { kind, ...(await fetch('data/history-places.json').then(r => r.json())) };
    this.cache[kind] = out; return out;
  }
  expLegend() {
    const t = this.cache.expeditions; if (!t) return '';
    return `<h3>Explorer routes</h3><ul>${t.expeditions.map(x => `<li><button type="button" class="we-exp${t.focus === x.id ? ' on' : ''}" data-exp="${x.id}"><i style="background:${x.color}"></i><b>${esc(x.name)}</b> <small>${esc(x.years)}</small></button></li>`).join('')}</ul><p class="we-note">Simplified routes between well-documented stops. Choose one to follow it.</p>`;
  }
  /** Nearest named expedition stop to a screen point. */
  stopNear(x, y, px = 11) {
    const t = this.cache.expeditions; if (!t) return null;
    const r = this.app.el.stage.getBoundingClientRect(); let best = null, bd = px * px;
    for (const e of t.expeditions) { if (t.focus && t.focus !== e.id) continue; e.stops.forEach((s, i) => { if (s.via) return;
      const p = this.app.view.project(s.lat, s.lon); if (!p || p.facing < 0) return;
      const dx = p.x - (x - r.left), dy = p.y - (y - r.top), d = dx * dx + dy * dy; if (d < bd) { bd = d; best = { e, s, i }; } }); }
    return best;
  }
  oceanAt(ll) {
    const t = this.cache.ocean; if (!t || !ll) return null;
    const at = (a, w, h) => a[Math.min(h - 1, Math.floor((90 - ll.lat) / 180 * h)) * w + Math.min(w - 1, Math.floor((ll.lon + 180) / 360 * w))];
    const k = at(t.cls, t.w, t.h); if (!k || k > 12) return null; const [a, b] = DEPTH[k - 1], n = x => x.toLocaleString('en-US');
    return { name: t.names[at(t.seas, t.sw, t.sh)] || 'Ocean', depth: k === 1 ? 'less than 200 m deep' : k === 12 ? 'more than 10,000 m deep' : `${n(a)}–${n(b)} m deep` };
  }
  oceanText(ll) { const o = this.oceanAt(ll); return o ? `${o.name} · ${o.depth}` : ''; }
  legend(kind) {
    if (kind === 'ocean') return `<h3>Ocean depth</h3><ul class="we-depth">${DEPTH.map(([a, b, c], i) => { const k = DEPTH_KEY.find(x => x[0] === i); return `<li><i style="background:${c}"></i><span>${i === 11 ? 'over 10,000 m' : `${a.toLocaleString('en-US')}–${b.toLocaleString('en-US')} m`}</span>${k ? ` <small>${k[1]}${k[2] ? ': ' + k[2] : ''}</small>` : ''}</li>`; }).join('')}</ul><p class="we-note">Point at the water to read a sea’s name and depth. Depth bands and sea names: Natural Earth (public domain).</p>`;
    if (kind === 'climate') return `<h3>Climate zones</h3><ul>${Object.values(KG_GROUPS).map(([n, c, d]) => `<li><i style="background:${c}"></i><b>${n}</b> <small>${d}</small></li>`).join('')}</ul><p class="we-note">Köppen-Geiger zones for 1991–2020 (Beck et al., 2023, CC BY 4.0). Point at the map for the exact zone.</p>`;
    if (kind === 'biomes') return `<h3>Biomes</h3><p>A biome is a kind of place with its own weather, plants and animals. Point at the map to learn more.</p><ul class="we-tight">${BIOMES.map(([n, c]) => `<li><i style="background:${c}"></i><b>${n}</b></li>`).join('')}</ul><p class="we-note">Shows what would grow without farms and cities. Map: RESOLVE Ecoregions 2017 (CC BY 4.0), simplified.</p>`;
    if (kind === 'density') return `<h3>People per km²</h3><ul>${DENSITY.map(([a, b, c]) => `<li><i style="background:${c}"></i>${b === Infinity ? `${a} or more` : `${a}–${b}`}</li>`).join('')}<li><i style="background:transparent;border:1px dashed #aaa"></i>No data</li></ul><p class="we-note">Whole-country averages. World Bank, most recent year.</p>`;
    if (kind === 'timezones') return `<h3>Time zones</h3><p>Each color band keeps one clock time. Point at the map to read its offset from UTC (world time).</p><p class="we-note">Natural Earth (public domain), updated for countries that changed their clocks through 2026. A few small areas inside countries may differ. Daylight saving time is not shown.</p>`;
    return '';
  }
  /** Short text describing the theme value at a point (for the hover tip). */
  valueAt(kind, ll, area) {
    const t = this.cache[kind]; if (!t || !ll) return '';
    if (kind === 'ocean') { const o = area ? null : this.oceanAt(ll); return o ? `<strong>${esc(o.name)}</strong> <small>· ${esc(o.depth)}</small>` : ''; }
    if (kind === 'climate') {
      const x = Math.min(t.w - 1, Math.floor((ll.lon + 180) / 360 * t.w)), y = Math.min(t.h - 1, Math.floor((90 - ll.lat) / 180 * t.h)), k = t.cls[y * t.w + x];
      return k ? `${esc(KG[k - 1][1])} <small>(${KG[k - 1][0]})</small>` : '';
    }
    if (kind === 'biomes') {
      const X = Math.floor((ll.lon + 180) / 360 * t.w), Y = Math.floor((90 - ll.lat) / 180 * t.h), at = (x, y) => y < 0 || y >= t.h ? 0 : t.cls[y * t.w + (x + t.w) % t.w]; let k = at(X, Y);
      for (let r = 1; area && !k && r < 4; r++) for (let y = -r; y <= r && !k; y++) for (let x = -r; x <= r && !k; x++) k = at(X + x, Y + y);   // coast: use the nearest land
      const b = BIOMES[k - 1]; return b ? `<strong>${esc(b[0])}</strong> <small>· ${esc(b[2])}</small>` : '';
    }
    if (kind === 'density') { const p = area && this.app.profById.get(area.id); return p && p.density ? `${p.density.value.toLocaleString('en-US')} people per km² <small>(${p.density.year})</small>` : ''; }
    if (kind === 'timezones') {
      for (let k = t.zones.length - 1; k >= 0; k--) for (const r of t.zones[k].r) if (inRing(r, ll.lon, ll.lat)) return `${fmtZone(t.zones[k].z)}`;   // newest shapes are last
      return '';
    }
    return '';
  }
  placeNear(x, y) { const t = this.cache.history; return t ? this.siteNear(x, y, 13, t.places) : null; }
  /** Nearest heritage site to a screen point, within px pixels. */
  siteNear(x, y, px = 12, sites) {
    const t = sites ? { sites } : this.cache.heritage; if (!t) return null;
    const r = this.app.el.stage.getBoundingClientRect(); let best = null, bd = px * px;
    for (const s of t.sites) {
      const p = this.app.view.project(s.lat, s.lon); if (!p || p.facing < 0) continue;
      const dx = p.x - (x - r.left), dy = p.y - (y - r.top), d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }
}
function inRing(r, x, y) {
  let ins = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
export function fmtZone(z) {
  if (!z) return 'UTC (world time)';
  const s = z < 0 ? '−' : '+', a = Math.abs(z), h = Math.floor(a), m = Math.round((a - h) * 60);
  return `UTC${s}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}
