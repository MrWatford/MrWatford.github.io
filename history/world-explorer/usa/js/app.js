// U.S. Explorer — interactive map page.
import { loadAll, loadJSON, drawMap, esc, fmt, el, REGION_COLORS, seqColor, ERAS, eraOf, stateAt, reducedMotion, addRaster, addZones } from './usa-map.js';
import { panelHTML, parksOf } from './panel.js';
import { GAMES, cardHTML } from './games-meta.js';

const $ = s => document.querySelector(s);
const stage = $('#ux-stage'), box = $('#ux-map'), tip = $('#ux-tip'), panel = $('#ux-panel'), panelIn = $('#ux-panel-in');
const live = $('#ux-live'), toast = $('#ux-toast');
let data, map, layer = 'relief', layout = 'true', labelsOn = true, selected = null, lastFocus = null;
const params = new URLSearchParams(location.search);

function say(t) { live.textContent = t; toast.textContent = t; toast.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => toast.classList.remove('on'), 2200); }

function build() {
  if (map) map.destroy();
  if (typeof overlay !== 'undefined') { overlay = null; overlayFor = null; }
  map = drawMap(box, data, {
    layout, title: 'Map of the 50 United States. Choose a state to open its profile.', safe: () => innerWidth > 760 ? { l: 80, r: stage.classList.contains('spot-hidden') ? 80 : 310, t: 70, b: 20 } : { l: 6, r: 6, t: 110, b: 130 },
    onPick: id => { tip.hidden = true; openState(id, true); },
    focusSafe: () => innerWidth > 760 ? { r: 420 } : { b: Math.round(stage.clientHeight * 0.72), t: 60 },
    onHover: id => showTip(id)
  });
  if (!labelsOn) map.labels(false);
  map.mark('alabama', 'spot');
  drawDC();
  applyLayer();
  drawPins();
  $('#ux-water').checked || toggleWater(false);
  if (selected) map.mark(selected, 'sel');
}

function drawDC() {
  const dc = data.byId['district-of-columbia'];
  const p = map.point(dc.lon, dc.lat);
  const g = el('g', { class: 'um-pin ux-dc', tabindex: 0, role: 'button', 'aria-label': 'Washington, D.C., the nation’s capital' }, map.gPins);
  el('circle', { cx: p[0], cy: p[1], class: 'um-dot', fill: '#fff3c4', stroke: '#7b2d3b' }, g);
  el('title', null, g).textContent = 'Washington, D.C.';
  const open = () => openState('district-of-columbia', true);
  g.addEventListener('click', open); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
}

let pinG = null;
function drawPins() {
  if (pinG) pinG.remove();
  pinG = el('g', { class: 'ux-pins' }, map.gPins);
  if ($('#ux-caps').checked) data.states.forEach(s => {
    const p = map.point(s.capital.lon, s.capital.lat, s.id);
    const g = el('g', { class: 'um-pin' }, pinG);
    el('circle', { cx: p[0], cy: p[1], class: 'um-dot ux-cap' }, g);
    el('title', null, g).textContent = s.capital.name + ', capital of ' + s.name;
  });
  if (layer === 'parks') data.parks.forEach(pk => {
    const sid = pk.states[0] || null;
    if (!sid && layout === 'inset') return; // territories sit off the inset map
    const p = map.point(pk.lon, pk.lat, sid);
    const g = el('g', { class: 'um-pin', tabindex: 0, role: 'button', 'aria-label': pk.full + ', ' + pk.where + ', national park since ' + pk.year }, pinG);
    el('circle', { cx: p[0], cy: p[1], class: 'um-dot big ux-park' }, g);
    el('title', null, g).textContent = `${pk.full} · ${pk.where} · since ${pk.year}`;
    const go = () => { if (sid) openState(sid, false); say(`${pk.full}: ${pk.where}, national park since ${pk.year}`); };
    g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
}

function toggleWater(on) { map.svg.querySelector('.um-water').style.display = on ? '' : 'none'; }

// Extra map modes: physical picture, climate zones, time zones, rivers and coastlines
const TEX = n => new URL('../../assets/textures/' + n, import.meta.url).href;
const KG_GROUP = { A: ['Tropical', '#1f9d6b'], B: ['Dry', '#e3a33b'], C: ['Temperate', '#a6cf5b'], D: ['Continental (cold winter)', '#5b9fdc'], E: ['Polar', '#dfe7f0'] };
// main Köppen colors in the Beck et al. file, grouped by their first letter (same table as World Explorer)
const KG_RGB = [['A', [0, 0, 255]], ['A', [0, 120, 255]], ['A', [70, 170, 250]], ['B', [255, 0, 0]], ['B', [255, 150, 150]], ['B', [245, 165, 0]], ['B', [255, 220, 100]], ['C', [255, 255, 0]], ['C', [200, 200, 0]], ['C', [150, 150, 0]], ['C', [150, 255, 150]], ['C', [100, 200, 100]], ['C', [50, 150, 50]], ['C', [200, 255, 80]], ['C', [100, 255, 80]], ['C', [50, 200, 0]], ['D', [255, 0, 255]], ['D', [200, 0, 200]], ['D', [150, 50, 150]], ['D', [150, 100, 150]], ['D', [170, 175, 255]], ['D', [90, 120, 220]], ['D', [75, 80, 180]], ['D', [50, 0, 135]], ['D', [0, 255, 255]], ['D', [55, 200, 255]], ['D', [0, 125, 125]], ['D', [0, 70, 95]], ['E', [178, 178, 178]], ['E', [102, 102, 102]]];
const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
const kgMemo = new Map();
function kgRecolor(r, g, b) {
  if (r > 245 && g > 245 && b > 245) return null;
  const key = (r << 16) | (g << 8) | b; let v = kgMemo.get(key);
  if (v === undefined) { let best = 1e9; v = null; KG_RGB.forEach(([k, [R, G, B]]) => { const e = (R - r) ** 2 + (G - g) ** 2 + (B - b) ** 2; if (e < best) { best = e; v = k; } }); v = best < 300 ? hex(KG_GROUP[v][1]) : null; kgMemo.set(key, v); }
  return v;
}
const TZ = { '-5': ['Eastern', '#e8c37a'], '-6': ['Central', '#9fc98a'], '-7': ['Mountain', '#d494aa'], '-8': ['Pacific', '#8db6dc'], '-9': ['Alaska', '#b39fd6'], '-10': ['Hawaii–Aleutian', '#7fc3b0'] };
let overlay = null, overlayFor = null, tzData = null;
const inZone = (lon, lat) => { if (!tzData) return null; for (const z of tzData.zones) for (const r of z.r) { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const xi = r[i], yi = r[i + 1], xj = r[j], yj = r[j + 1]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } if (c) return z.z; } return null; };
async function setOverlay(kind) {
  if (overlay) { overlay.remove(); overlay = null; }
  map.svg.classList.toggle('ux-mode-water', kind === 'water');
  overlayFor = kind;
  if (kind === 'physical' || kind === 'climate' || kind === 'timezones') {
    say('Loading the map layer…');
    const m = map;
    let g;
    try {
      if (kind === 'physical') g = await addRaster(m, TEX('earth-physical-4k.jpg'));
      else if (kind === 'climate') g = await addRaster(m, TEX('climate-koppen-1991-2020.png'), { recolor: kgRecolor });
      else { tzData = tzData || await fetch(new URL('../../data/geo/timezones.json?v=2', import.meta.url)).then(r => r.json()); g = addZones(m, tzData.zones, z => (TZ[String(z.z)] || [0, '#555'])[1]); }
    } catch (e) { console.error(e); say('Sorry — that layer could not load.'); return; }
    if (m !== map || overlayFor !== kind) { g.remove(); return; }
    overlay = g; say('Layer ready.');
  }
}

function applyLayer() {
  const L = $('#ux-legend');
  const S = data.states;
  if (overlayFor !== layer || !overlay) setOverlay(['physical', 'climate', 'timezones', 'water'].includes(layer) ? layer : null);
  if (layer === 'physical') {
    map.setFill(() => 'transparent');
    L.innerHTML = `<h2>Physical map</h2><div class="ramp" style="background:linear-gradient(90deg,#6c9a6a,#b9b98a,#c9a27a,#a7846a,#f2f2f2)"></div><div class="ends"><span>Low</span><span>High</span></div><p>Shaded relief: green lowlands, tan and brown highlands, white for the highest peaks. Source: Natural Earth (public domain).</p>`;
  } else if (layer === 'climate') {
    map.setFill(() => 'transparent');
    L.innerHTML = `<h2>Climate zones</h2><ul>${Object.values(KG_GROUP).map(([n, c]) => `<li><i style="background:${c}"></i> ${n}</li>`).join('')}</ul><p>Köppen-Geiger zones, 1991–2020 (Beck et al., 2023, CC BY 4.0). Point at a state for its main zones.</p>`;
  } else if (layer === 'timezones') {
    map.setFill(() => 'transparent');
    L.innerHTML = `<h2>Time zones</h2><ul>${Object.values(TZ).map(([n, c]) => `<li><i style="background:${c}"></i> ${n}</li>`).join('')}</ul><p>Standard time. When it is noon Eastern, it is 9 a.m. Pacific. Daylight saving time is not shown. Source: Natural Earth.</p>`;
  } else if (layer === 'water') {
    map.setFill(() => '#3c4a3a');
    if (!$('#ux-water').checked) { $('#ux-water').checked = true; toggleWater(true); }
    L.innerHTML = `<h2>Rivers, lakes and coasts</h2><ul><li><i style="background:#7fe0ff"></i> Big rivers</li><li><i style="background:#2f7fa3"></i> Great Lakes and large lakes</li><li><i style="background:#bfefff"></i> Coastline</li></ul><p>The Mississippi, Missouri and Ohio rivers drain the middle of the country to the Gulf of Mexico. Source: Natural Earth.</p>`;
  } else
  if (layer === 'relief') {
    map.setFill(() => null);
    L.innerHTML = `<h2>Land and mountains</h2><ul><li><i style="background:linear-gradient(#5f7d4a,#a38f5a)"></i> Land (states)</li><li><i style="background:#fff6dc;opacity:.6"></i> Mountain ranges</li><li><i style="background:#7fc3e0"></i> Big rivers and lakes</li></ul><p>Drag to move, scroll or pinch to zoom. Choose a state for facts.</p>`;
  } else if (layer === 'regions') {
    map.setFill(id => REGION_COLORS[data.byId[id].region]);
    L.innerHTML = `<h2>Census regions</h2><ul>${Object.entries(REGION_COLORS).map(([k, c]) => `<li><i style="background:${c}"></i> ${k} (${S.filter(s => s.region === k).length} states)</li>`).join('')}</ul><p>The U.S. Census Bureau groups states into four regions.</p>`;
  } else if (layer === 'population') {
    const lg = v => Math.log10(v), lo = lg(Math.min(...S.map(s => s.pop2020))), hi = lg(Math.max(...S.map(s => s.pop2020)));
    map.setFill(id => seqColor((lg(data.byId[id].pop2020) - lo) / (hi - lo)));
    const ramp = [0, .25, .5, .75, 1].map(t => seqColor(t)).join(',');
    const most = S.slice().sort((a, b) => b.pop2020 - a.pop2020);
    L.innerHTML = `<h2>Population, 2020 Census</h2><div class="ramp" style="background:linear-gradient(90deg,${ramp})"></div><div class="ends"><span>${fmt(most.at(-1).pop2020)}</span><span>${fmt(most[0].pop2020)}</span></div><p>Most: ${esc(most[0].name)}. Fewest: ${esc(most.at(-1).name)}. (Log scale.) Source: U.S. Census Bureau.</p>`;
  } else if (layer === 'admission') {
    map.setFill(id => eraOf(data.byId[id].admitted).color);
    L.innerHTML = `<h2>Year of statehood</h2><ul>${ERAS.map(e => `<li><i style="background:${e.color}"></i> ${e.name}</li>`).join('')}</ul><p>First: Delaware (1787). Newest: Hawaii (1959).</p>`;
  } else if (layer === 'parks') {
    const n = id => parksOf(data.byId[id], data.parks).length;
    map.setFill(id => { const k = n(id); return k ? seqColor(.15 + Math.min(k, 9) / 9 * .85) : '#2a3a30'; });
    L.innerHTML = `<h2>National parks</h2><ul><li><i style="background:#7fd8a0;border-radius:50%"></i> A national park (63 in all)</li><li><i style="background:${seqColor(1)}"></i> Many parks (California has 9)</li><li><i style="background:#2a3a30"></i> No national park</li></ul><p>Two parks are in U.S. territories (American Samoa and the Virgin Islands)${layout === 'inset' ? ', not shown in the inset view' : ''}. Source: National Park Service.</p>`;
  }
  drawPins();
}

function showTip(id) {
  if (!id || matchMedia('(max-width:760px)').matches) { tip.hidden = true; return; }
  const s = data.byId[id], r = map.nodes[id].getBoundingClientRect(), sr = stage.getBoundingClientRect();
  let extra = '';
  if (layer === 'population') extra = `<br>${fmt(s.pop2020)} people (2020)`;
  else if (layer === 'admission') extra = `<br>${s.admitted.slice(0, 4)} · state #${s.order}`;
  else if (layer === 'regions') extra = `<br>${esc(s.region)} region`;
  else if (layer === 'parks') extra = `<br>${parksOf(s, data.parks).length} national park(s)`;
  else if (layer === 'climate') extra = s.climate ? '<br>' + s.climate.slice(0, 2).map(z => `${esc(z.name)} (${z.share}%)`).join('<br>') : '';
  else if (layer === 'timezones') { const z = inZone(s.capital.lon, s.capital.lat); extra = z != null ? `<br>Capital on ${TZ[String(z)] ? TZ[String(z)][0] + ' Time' : 'UTC' + z} (UTC${z})` : ''; }
  else if (layer === 'water') extra = s.rivers && s.rivers.length ? '<br>Rivers: ' + s.rivers.slice(0, 3).map(r => esc(r.name)).join(', ') : '';
  else extra = `<br>Capital: ${esc(s.capital.name)}`;
  tip.innerHTML = `${s.flag ? `<img src="assets/flags/${s.flag}" alt="">` : ''}<b>${esc(s.name)}</b>${extra}`;
  tip.style.left = (r.left + r.width / 2 - sr.left) + 'px';
  tip.style.top = Math.max(60, r.top - sr.top) + 'px';
  tip.hidden = false;
}

function openState(id, zoom) {
  const s = data.byId[id]; if (!s) return;
  if (selected) map.mark(selected, 'sel', false);
  selected = id; map.mark(id, 'sel');
  panelIn.innerHTML = panelHTML(s, data.parks);
  if (panel.hidden) lastFocus = document.activeElement;
  panel.hidden = false; stage.classList.add('panel-open');
  if (zoom && map.info[id]) map.focus(id, matchMedia('(max-width:760px)').matches ? 0.5 : 0.6);
  history.replaceState(null, '', '?state=' + id + location.hash);
  panelIn.querySelector('[data-close]').focus({ preventScroll: true });
  live.textContent = s.name + ' profile opened';
}
function closePanel() {
  panel.hidden = true; stage.classList.remove('panel-open');
  if (selected) map.mark(selected, 'sel', false);
  selected = null;
  history.replaceState(null, '', location.pathname + location.hash);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
panel.addEventListener('click', e => { if (e.target.closest('[data-close]')) closePanel(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#ux-layers').hidden) toggleLayers(false); else if (!panel.hidden) closePanel(); }
  if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#ux-q').focus(); }
});

// ---- search ----
let index = [], hits = [], cur = -1;
function makeIndex() {
  data.states.forEach(s => {
    index.push({ k: s.name, sub: 'State · ' + s.postal, id: s.id, flag: s.flag });
    index.push({ k: s.capital.name, sub: 'Capital of ' + s.name, id: s.id });
    if (s.largestCity.name !== s.capital.name) index.push({ k: s.largestCity.name, sub: 'Largest city in ' + s.name, id: s.id });
    index.push({ k: s.postal, sub: s.name, id: s.id, exact: true });
  });
  index.push({ k: 'Washington, D.C.', sub: 'Nation’s capital', id: 'district-of-columbia' });
  data.parks.forEach(p => index.push({ k: p.name + ' National Park', sub: p.where, id: p.states[0], park: p }));
}
const q = $('#ux-q'), res = $('#ux-results');
q.addEventListener('input', () => {
  const t = q.value.trim().toLowerCase();
  hits = !t ? [] : index.filter(x => x.exact ? x.k.toLowerCase() === t : x.k.toLowerCase().includes(t)).sort((a, b) => a.k.toLowerCase().indexOf(t) - b.k.toLowerCase().indexOf(t)).slice(0, 8);
  cur = hits.length ? 0 : -1;
  res.innerHTML = hits.map((h, i) => `<li role="option" id="ux-r${i}" aria-selected="${i === cur}" data-i="${i}">${h.flag ? `<img src="assets/flags/${h.flag}" alt="">` : ''}<span>${esc(h.k)}</span><small>${esc(h.sub)}</small></li>`).join('');
  res.hidden = !hits.length; q.setAttribute('aria-expanded', String(!!hits.length));
  q.setAttribute('aria-activedescendant', cur >= 0 ? 'ux-r0' : '');
});
q.addEventListener('keydown', e => {
  if (!hits.length) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
    [...res.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === cur)));
    q.setAttribute('aria-activedescendant', 'ux-r' + cur);
  }
});
$('#ux-search').addEventListener('submit', e => { e.preventDefault(); if (cur >= 0) choose(hits[cur]); });
res.addEventListener('click', e => { const li = e.target.closest('li'); if (li) choose(hits[+li.dataset.i]); });
function choose(h) {
  res.hidden = true; q.setAttribute('aria-expanded', 'false'); q.value = '';
  if (h.park) { if (layer !== 'parks') { document.querySelector('input[name=ux-layer][value=parks]').checked = true; layer = 'parks'; applyLayer(); } say(`${h.park.full}: ${h.park.where}, since ${h.park.year}`); }
  if (h.id) openState(h.id, true);
}
document.addEventListener('click', e => { if (!e.target.closest('#ux-search')) res.hidden = true; });

// ---- tools ----
function toggleLayers(on) { const p = $('#ux-layers'), b = $('#ux-layers-btn'); p.hidden = !on; b.setAttribute('aria-expanded', String(on)); if (on) p.querySelector('input:checked').focus(); }
$('#ux-layers-btn').addEventListener('click', () => toggleLayers($('#ux-layers').hidden));
document.querySelectorAll('input[name=ux-layer]').forEach(r => r.addEventListener('change', () => { layer = r.value; applyLayer(); say('Map colored by ' + r.parentElement.textContent.trim()); }));
$('#ux-caps').addEventListener('change', drawPins);
$('#ux-water').addEventListener('change', e => toggleWater(e.target.checked));
$('#ux-layout-btn').addEventListener('click', e => {
  layout = layout === 'true' ? 'inset' : 'true';
  e.currentTarget.setAttribute('aria-pressed', String(layout === 'inset'));
  build(); applyLayer();
  say(layout === 'inset' ? 'Inset view: Alaska and Hawaii moved into boxes (not their real places).' : 'True positions: Alaska and Hawaii are where they really are.');
});
$('#ux-labels-btn').addEventListener('click', e => { labelsOn = !labelsOn; e.currentTarget.setAttribute('aria-pressed', String(labelsOn)); map.labels(labelsOn); });
document.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
  const m = b.dataset.move;
  if (m === 'in') map.zoom(1.5); else if (m === 'out') map.zoom(1 / 1.5); else if (m === 'home') map.home();
  else if (m === 'lower48') { const ids = data.states.filter(s => s.id !== 'alaska' && s.id !== 'hawaii').map(s => s.id); const b2 = ids.reduce((a, id) => { const x = map.info[id].box; return [Math.min(a[0], x[0]), Math.min(a[1], x[1]), Math.max(a[2], x[2]), Math.max(a[3], x[3])]; }, [Infinity, Infinity, -Infinity, -Infinity]); map.focusBox(b2, 0.03); }
}));
$('#ux-spot-x').addEventListener('click', () => { stage.classList.add('spot-hidden'); map.home(); $('#ux-spot-min').focus(); });
$('#ux-spot-min').addEventListener('click', () => { if (matchMedia('(max-width:760px)').matches) { openState('alabama', true); return; } stage.classList.remove('spot-hidden'); map.home(); $('#ux-spot-go').focus(); });
$('#ux-spot-go').addEventListener('click', () => { openState('alabama', true); });

// ---- sections below the map ----
function sections() {
  const P = window.ExplorerPassport;
  $('#ux-game-cards').innerHTML = GAMES.map(g => cardHTML(g, 'games/' + g.id + '.html', P && P.hasAward(g.award))).join('');
  const has = k => { try { return !!(P && P.hasAward(k)); } catch (e) { return false; } };
  const gameN = GAMES.filter(g => has(g.award)).length + (has('usa.alabama-explorer') ? 1 : 0), stateN = data.states.filter(s => has('usa.state.' + s.id)).length;
  $('#ux-counts').innerHTML = `<span>Game stamps: <strong>${gameN} of ${GAMES.length + 1}</strong> (five games + Alabama Explorer)</span><span>State stamps: <strong>${stateN} of 50</strong></span>`;
  $('#ux-state-count').innerHTML = `You have <strong>${stateN} of 50</strong> state stamps.`;
  $('#ux-index').innerHTML = data.states.map(s => `<li><a href="state.html?id=${s.id}">${s.flag ? `<img src="assets/flags/${s.flag}" alt="" loading="lazy">` : ''}${esc(s.name)}${has('usa.state.' + s.id) ? ' <span class="ux-got" aria-label="stamp earned">★</span>' : ''}</a></li>`).join('');
  const dc = data.byId['district-of-columbia'];
  $('#ux-dc').innerHTML = `<strong>Washington, D.C.</strong> ${esc(dc.summary || '')} 2020 Census: ${fmt(dc.pop2020)} people.`;
  // little Alabama art for the banner: Alabama + neighbors, Mobile pin
  const art = $('#ux-al-art');
  const m = drawMap(art, data, { layout: 'true', include: ['alabama', 'mississippi', 'georgia', 'tennessee', 'florida'], labels: false, zoom: false, focusable: false, relief: true, context: false, pad: -0.05 });
  const al = m.info.alabama.box; m.svg.setAttribute('viewBox', [al[0] - 60, al[1] - 20, al[2] - al[0] + 120, al[3] - al[1] + 40].join(' '));
  m.mark('alabama', 'spot');
  const pm = m.point(-88.04, 30.69);
  el('circle', { cx: pm[0], cy: pm[1], r: 5, fill: '#f6dc9a', stroke: '#3a2a08', 'stroke-width': 1.5 }, m.gPins);
  const t = el('text', { x: pm[0] + 8, y: pm[1] + 4, class: 'um-label sm' }, m.gPins); t.textContent = 'Mobile';
  const pc = m.point(data.byId.alabama.capital.lon, data.byId.alabama.capital.lat);
  el('circle', { cx: pc[0], cy: pc[1], r: 3.5, fill: '#fff', stroke: '#3a2a08' }, m.gPins);
  const t2 = el('text', { x: pc[0] + 7, y: pc[1] + 4, class: 'um-label sm' }, m.gPins); t2.textContent = 'Montgomery';
}

loadAll().then(d => {
  data = d;
  makeIndex(); build(); sections();
  $('#ux-loading').remove();
  const want = params.get('state');
  if (want && data.byId[want]) openState(want, true);
  if (params.get('layer')) { const r = document.querySelector(`input[name=ux-layer][value=${CSS.escape(params.get('layer'))}]`); if (r) { r.checked = true; layer = r.value; applyLayer(); } }
}).catch(err => { $('#ux-loading').textContent = 'Sorry — the map could not load. (' + err.message + ')'; console.error(err); });
