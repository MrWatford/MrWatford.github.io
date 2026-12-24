// continent.html?id=<continent> — continent overview.  continent.html (no id) — all 7 continents + the 5 oceans.
import { esc, num, $, loadData, mapSVG, areaKm2, densityOf, flagImg, bigNum, yearSpan, crumbs, fail, CONTINENTS, contName, srcName, KM_PER_MI } from '../pages.js';
import { ICON, COMPASS } from './icons.js';
import { OCEANS, OCEAN_SOURCE } from './oceans-data.js';

const main = $('#wp-main');
const VIEWS = {
  africa: { lon0: -26, lon1: 60, lat0: -37, lat1: 39 },
  europe: { lon0: -26, lon1: 50, lat0: 34, lat1: 72 },
  asia: { lon0: 25, lon1: 150, lat0: -11, lat1: 56 },
  'north-america': { lon0: -170, lon1: -12, lat0: 6, lat1: 84 },
  'south-america': { lon0: -93, lon1: -28, lat0: -56, lat1: 13 },
  oceania: { lon0: 110, lon1: 212, lat0: -50, lat1: 22 },
  antarctica: { polar: 'south', rmax: 36 }
};
// Label points only (where the word sits on the world map), not measurements.
const LABEL_AT = { africa: [20, 5], asia: [92, 46], europe: [22, 53], 'north-america': [-102, 44], 'south-america': [-60, -14], oceania: [134, -25], antarctica: [40, -80] };
const BLURB = {
  africa: 'Deserts, rainforests, savannas and the Nile — the continent with the most countries.',
  asia: 'The largest continent, from the Arabian Peninsula to the islands of the Pacific.',
  europe: 'A peninsula of many peninsulas, crowded with countries, rivers and old cities.',
  'north-america': 'From the Arctic islands and Greenland down through Central America and the Caribbean.',
  'south-america': 'The Andes, the Amazon, and the long Pacific coast.',
  oceania: 'Australia, New Zealand and thousands of Pacific islands.',
  antarctica: 'The icy continent around the South Pole, kept for peace and science.'
};

function placesIn(data, name) {
  const profs = data.profiles.filter(c => c.cont === name);
  const ids = new Set(profs.map(c => c.id));
  data.areas.forEach(a => { if (a.cont === name && !data.profById.has(a.id)) ids.add(a.id); });
  return { profs, ids };
}
const card = (icon, title, body, cls = '', id = '') => `<section class="wp-card wp-section ${cls}"${id ? ` id="${id}"` : ''} aria-labelledby="h-${icon}"><div class="wp-card-head"><span class="wp-ico">${ICON[icon]}</span><h2 id="h-${icon}">${esc(title)}</h2></div>${body}</section>`;

function continentMap(data, cid, o = {}) {
  const name = contName(cid);
  const { ids } = placesIn(data, name);
  const feats = data.features.filter(f => (f.countries || []).some(id => ids.has(id)));
  let view = VIEWS[cid];
  if (o.banner && !view.polar) { const w = view.lon1 - view.lon0; view = { ...view, lon0: view.lon0 - w * 0.6 }; } // leave room for the title on the left
  return mapSVG(data, { view, focus: ids, aspect: o.aspect || 2.3, title: o.title || `Map of ${name}`, dim: 0.55,
    pins: o.pins === false ? [] : feats.map(f => ({ lat: f.lat, lon: f.lon, label: feats.length <= 10 || f.file === 'world' ? f.name : '' })), fontScale: o.fontScale, grid: o.grid, shiftX: o.banner && view.polar ? 0.22 : 0 });
}

function ccard(c) {
  const cap = (c.capitals || []).map(k => k.name).join(' / ');
  return `<li><a class="wp-ccard" href="country.html?id=${encodeURIComponent(c.id)}"><span class="fl">${flagImg(c, 'wp-flag', false) || '<span aria-hidden="true">🏳</span>'}</span>
    <span class="tx"><strong>${esc(c.name)}</strong>${cap ? `<span><em>Capital:</em> ${esc(cap)}</span>` : ''}${c.population ? `<span><em>People:</em> ${num(c.population.value)} <em>(${esc(c.population.year)})</em></span>` : ''}</span></a></li>`;
}

function renderContinent(data, cid) {
  const name = contName(cid);
  const { profs, ids } = placesIn(data, name);
  const countries = profs.filter(c => c.kind === 'country');
  const terrs = profs.filter(c => c.kind === 'territory' && c.id !== 'antarctica');
  const extra = data.areas.filter(a => a.cont === name && !data.profById.has(a.id)).sort((x, y) => x.name.localeCompare(y.name));
  const feats = data.features.filter(f => (f.countries || []).some(id => ids.has(id)));
  // totals: sums of the listed countries only
  const withPop = countries.filter(c => c.population), withArea = countries.filter(c => areaKm2(c) != null);
  const popSum = withPop.reduce((s, c) => s + c.population.value, 0), areaSum = withArea.reduce((s, c) => s + areaKm2(c), 0);
  const popYears = yearSpan(withPop.map(c => c.population.year)), areaYears = yearSpan(withArea.map(c => c.area.year));
  const noPop = countries.filter(c => !c.population).map(c => c.name), noArea = countries.filter(c => areaKm2(c) == null).map(c => c.name);
  const srcIds = [...new Set(countries.flatMap(c => (c.sources || []).filter(s => s === 'wb-wdi' || s === 'cia-wfb')))];
  const srcText = srcIds.map(s => srcName(data.sources, s)).join(' and ') || 'World Bank';

  const banner = `<section class="wp-banner" aria-labelledby="wp-name">${continentMap(data, cid, { title: `Map of ${name} with its landmarks marked`, aspect: 3.3, banner: true })}
    <div class="wp-banner-text"><p class="wp-eyebrow">Continent</p><h1 id="wp-name">${esc(name)}</h1><p>${esc(BLURB[cid])}</p>
    <p class="wp-small">${countries.length ? `${countries.length} countries` : 'No countries'}${terrs.length ? ` · ${terrs.length} territories` : ''} with full profiles · ${feats.length} landmarks marked</p></div></section>`;

  const actions = `<div class="wp-actions wp-noprint"><a class="wp-btn" href="index.html">${ICON.globe} Open the globe</a><a class="wp-btn ghost" href="continent.html">All continents &amp; oceans</a><button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button></div>`;

  let body = '';
  if (cid === 'antarctica') body += antarcticaCards(data);
  if (countries.length) {
    const total = (label, value, note) => `<div class="wp-total"><b>${label}</b><span>${value}</span><small>${note}</small></div>`;
    body += card('people', 'Totals for the countries listed here', `<div class="wp-totals">
      ${total('Countries', countries.length, `Independent countries with a profile in World Explorer${terrs.length ? `; ${terrs.length} territories are listed separately and not counted` : ''}.`)}
      ${withPop.length ? total('Total population', bigNum(popSum), `Sum of ${withPop.length} countries’ populations, ${popYears} values (${esc(srcText)}). Exactly ${num(popSum)}.${noPop.length ? ` No value for ${esc(noPop.join(', '))}.` : ''}`) : ''}
      ${withArea.length ? total('Total area', `${bigNum(Math.round(areaSum))} km²`, `Sum of ${withArea.length} countries’ areas, ${areaYears} values. About ${bigNum(Math.round(areaSum * 0.386102))} sq mi.${noArea.length ? ` No value for ${esc(noArea.join(', '))}.` : ''}`) : ''}
      ${withPop.length && withArea.length ? total('People per km²', num(Math.round(popSum / areaSum * 10) / 10), 'Worked out here: total population ÷ total area of the countries above.') : ''}
    </div><p class="wp-small">These are sums of the countries listed on this page, not official continent totals. Each country’s number has its own year, shown on its profile.</p>`);
    const rec = (label, c, val) => c ? `<a class="wp-record" href="country.html?id=${encodeURIComponent(c.id)}">${flagImg(c, '', false)}<span><b>${label}</b><strong>${esc(c.name)}</strong><small>${val}</small></span></a>` : '';
    const byArea = [...withArea].sort((a, b) => areaKm2(b) - areaKm2(a)), byPop = [...withPop].sort((a, b) => b.population.value - a.population.value);
    if (byArea.length > 1 || byPop.length > 1) body += card('star', 'Record holders', `<div class="wp-records">
      ${rec('Largest area', byArea[0], `${num(areaKm2(byArea[0]))} km² (${esc(byArea[0].area.year)})`)}
      ${rec('Smallest area', byArea[byArea.length - 1], `${num(areaKm2(byArea[byArea.length - 1]))} km² (${esc(byArea[byArea.length - 1].area.year)})`)}
      ${rec('Most people', byPop[0], `${num(byPop[0].population.value)} (${esc(byPop[0].population.year)})`)}
      ${rec('Fewest people', byPop[byPop.length - 1], `${num(byPop[byPop.length - 1].population.value)} (${esc(byPop[byPop.length - 1].population.year)})`)}</div>
      ${noArea.length ? `<p class="wp-small">Only countries with an area value are compared: ${esc(noArea.join(', '))} ${noArea.length > 1 ? 'have' : 'has'} none in our data.</p>` : ''}`);
    body += card('globe', `Countries of ${name}`, `<div class="wp-sortbar wp-noprint"><label for="wp-sort">Sort by</label><select id="wp-sort" class="wp-select"><option value="name">Name (A–Z)</option><option value="pop">Population (most first)</option><option value="area">Area (largest first)</option></select></div>
      <ul class="wp-cards" id="wp-cards">${countries.map(ccard).join('')}</ul>`);
  }
  if (terrs.length) body += card('pin', cid === 'antarctica' ? 'Territories in the Antarctic region' : 'Territories', `<p>These places are governed by another country, so they are not counted in the totals above.</p><ul class="wp-cards">${terrs.map(ccard).join('')}</ul>`);
  if (extra.length) body += card('pin', 'More places on the map', `<p>These areas are on the globe’s map of ${esc(name)} but do not have a full profile page in World Explorer. Each link shows the map facts we have.</p>
    <ul class="wp-chips">${extra.map(a => `<li><a class="wp-chip plain" href="country.html?id=${encodeURIComponent(a.id)}">${esc(a.name)}</a></li>`).join('')}</ul>`);
  if (feats.length) body += card('mountain', 'Landmarks', `<ul class="wp-landmarks">${feats.map(f => `<li><span class="t">${esc(f.type)}</span><b>${esc(f.name)}</b><p>${esc(f.text)}</p></li>`).join('')}</ul>
    <p class="wp-small">Landmark facts: ${esc(data.sources['cia-wfb'] ? data.sources['cia-wfb'].title : 'CIA World Factbook')} (CIA, public domain). Positions checked against Natural Earth.</p>`);
  body += heritageCard(data, name, profs);
  body += card('source', 'Sources', `<ul class="wp-src">${['wb-wdi', 'cia-wfb', 'unesco-whl', 'ne', 'nasa-bmng', 'flag-icons'].map(id => { const s = data.sources[id]; return s ? `<li><b>${esc(s.title)}</b> — ${esc(s.publisher)} <small>(${esc(s.license)})</small></li>` : ''; }).join('')}</ul><p class="wp-small">See <a href="sources.html">Sources &amp; credits</a> for links and how numbers are dated.</p>`);

  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Continents & oceans', 'continent.html'], [name]])}${banner}${actions}${body}</div>`;
  document.title = `${name} · World Explorer · History Explorer`;
  const sort = $('#wp-sort');
  if (sort) sort.addEventListener('change', () => {
    const v = sort.value, list = [...countries];
    if (v === 'pop') list.sort((a, b) => (b.population ? b.population.value : -1) - (a.population ? a.population.value : -1));
    else if (v === 'area') list.sort((a, b) => (areaKm2(b) ?? -1) - (areaKm2(a) ?? -1));
    $('#wp-cards').innerHTML = list.map(ccard).join('');
  });
  bindPrint();
}

function heritageCard(data, name, profs) {
  if (!data.heritage) return '';
  const isos = new Set(profs.map(c => c.iso2).filter(Boolean));
  const sites = data.heritage.sites.filter(s => s.iso.some(i => isos.has(i)));
  const cnt = t => sites.filter(s => s.c === t).length;
  const per = profs.map(c => ({ c, n: data.heritage.sites.filter(s => s.iso.includes(c.iso2)).length })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 5);
  if (!sites.length) return card('leaf', 'UNESCO World Heritage sites', `<p>None of the places listed for ${esc(name)} has a site on the UNESCO World Heritage List (2025 list).</p>`);
  return card('leaf', 'UNESCO World Heritage sites', `<div class="wp-hcount">
    <div><b>${sites.length}</b><span>Sites shown here</span></div><div><b>${cnt('C')}</b><span>Cultural</span></div><div><b>${cnt('N')}</b><span>Natural</span></div>
    <div><b>${cnt('C/N')}</b><span>Mixed</span></div><div><b>${sites.filter(s => s.d).length}</b><span>In danger</span></div></div>
    ${per.length ? `<h3>Most sites shown here</h3><ul class="wp-chips">${per.map(x => `<li><a class="wp-chip" href="country.html?id=${encodeURIComponent(x.c.id)}">${x.c.flag ? `<img src="assets/flags/${esc(x.c.flag)}" alt="">` : ''}${esc(x.c.name)} · ${x.n}</a></li>`).join('')}</ul>` : ''}
    <p class="wp-small">Counted from UNESCO’s World Heritage List data file (sites inscribed through the 2025 session). World Explorer shows most of the list but not every site, so UNESCO’s own totals can be a little higher. A site shared by several countries counts once in the total, but once for each country in “Most sites shown here.”</p>`);
}

function antarcticaCards(data) {
  const a = data.profById.get('antarctica'); if (!a) return '';
  const g = a.geography || {};
  const facts = [
    ['Area', 'about 14.2 million km² (about 5.5 million sq mi)', `CIA World Factbook, ${a.area && a.area.year ? a.area.year : 'final edition'}`],
    ['Coastline', g.coastKm ? `${num(g.coastKm)} km (${num(Math.round(g.coastKm / KM_PER_MI))} mi)` : '', 'CIA World Factbook'],
    ['Highest point', g.highest ? `${esc(g.highest[0])}, ${num(g.highest[1])} m` : '', 'CIA World Factbook'],
    ['Lowest point', g.lowest ? `${esc(g.lowest[0])} ${num(Math.abs(g.lowest[1]))} m below sea level` : '', 'CIA World Factbook'],
    ['People', 'No permanent population — only scientists and support staff at research stations', 'CIA World Factbook'],
    ['Government', 'The Antarctic Treaty (signed 1959, in force since 1961)', 'CIA World Factbook']].filter(f => f[1]);
  return card('mountain', 'About Antarctica', `<p class="wp-lead">${esc((a.summary && (a.summary.investigator || a.summary.explorer)) || '')}</p>
    <div class="wp-totals">${facts.map(([l, v, s]) => `<div class="wp-total"><b>${l}</b><span style="font-size:1.2rem">${v}</span><small>${s}</small></div>`).join('')}</div>
    ${g.terrain ? `<h3>The land</h3><p>${esc(g.terrain)}</p>` : ''}${g.water ? `<h3>Ice and water</h3><p>${esc(g.water)}</p>` : ''}${g.climate ? `<h3>Climate</h3><p>${esc(g.climate)}</p>` : ''}
    ${a.summary && a.summary.researcher ? `<h3>Who decides what happens there?</h3><p>${esc(a.summary.researcher)}</p>` : ''}
    <p>Antarctica has no countries, so there are no population totals. <a href="country.html?id=antarctica">Open the full Antarctica profile</a>.</p>`);
}

function bindPrint() { main.addEventListener('click', e => { const b = e.target.closest('[data-act=print]'); if (b) window.print(); }); }

function renderIndex(data) {
  const world = mapSVG(data, { view: { lon0: -170, lon1: 190, lat0: -85, lat1: 85 }, aspect: 2, focus: new Set(data.areas.map(a => a.id)), dim: 0.5, grid: true, fontScale: 70,
    title: 'World map with the seven continents and five oceans labeled. Continent names are links.',
    labels: [...CONTINENTS.map(c => ({ lon: LABEL_AT[c.id][0], lat: LABEL_AT[c.id][1], text: c.name, href: `continent.html?id=${c.id}`, size: 1.15, aria: `Open ${c.name}` })),
      ...OCEANS.map(o => ({ lon: o.labelAt ? o.labelAt[0] : o.lon, lat: o.labelAt ? o.labelAt[1] : o.lat, text: o.name.toUpperCase(), cls: 'ocean', size: 0.72 }))] });
  const tiles = CONTINENTS.map(c => {
    const { profs } = placesIn(data, c.name);
    const n = profs.filter(p => p.kind === 'country').length, t = profs.filter(p => p.kind === 'territory' && p.id !== 'antarctica').length;
    return `<li><a class="wp-tile" href="continent.html?id=${c.id}">${continentMap(data, c.id, { aspect: 1.6, pins: false, grid: false, title: `Map of ${c.name}` })}
      <span class="tx"><strong>${esc(c.name)}</strong><span>${n ? `${n} countries` : 'No countries'}${t ? ` · ${t} territories` : ''}</span></span></a></li>`;
  }).join('');
  const maxA = Math.max(...OCEANS.map(o => o.areaM));
  const oceans = OCEANS.map(o => `<article class="wp-card wp-ocean" id="${o.id}" aria-labelledby="h-${o.id}">
      <p class="wp-eyebrow">Ocean</p><h3 id="h-${o.id}" style="font-size:1.5rem;margin:0 0 .3rem">${esc(o.name)}</h3>
      <p>${esc(o.text)}</p><p class="wp-small"><strong>Where:</strong> ${esc(o.where)}</p>
      <div class="wp-ocean-bar" role="img" aria-label="Area compared with the Pacific: ${Math.round(o.areaM / maxA * 100)}%"><i style="width:${(o.areaM / maxA * 100).toFixed(1)}%"></i></div>
      <dl class="wp-facts">
        <div class="wp-fact"><dt>Area</dt><dd>${o.areaM.toLocaleString('en-US')} million km²</dd></div>
        <div class="wp-fact"><dt>Share of all ocean water</dt><dd>${o.volPct}%</dd></div>
        <div class="wp-fact"><dt>Average depth</dt><dd>${num(o.meanDepth)} m</dd></div>
        <div class="wp-fact"><dt>Coastline</dt><dd>${num(o.coastKm)} km</dd></div>
        <div class="wp-fact wide"><dt>Deepest point</dt><dd>${num(o.deep[1])} m below sea level — ${esc(o.deep[0])}</dd></div>
      </dl></article>`).join('');
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Continents & oceans']])}
    <section class="wp-banner" aria-labelledby="wp-name" style="min-height:0"><div class="wp-world">${world}</div></section>
    <div class="wp-card wp-section"><p class="wp-eyebrow">Continents &amp; oceans</p><h1 id="wp-name" style="font-size:clamp(2rem,5vw,3rem)">Seven continents, five oceans</h1>
      <p>Earth’s land is grouped into seven continents, and its connected salt water is divided into five oceans. Choose a continent to see its countries, landmarks and World Heritage sites, or read about each ocean below.</p>
      <div class="wp-actions"><a class="wp-btn" href="index.html">${ICON.globe} Open the globe</a><a class="wp-btn ghost" href="compare.html">${ICON.compare} Compare two countries</a><button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button></div></div>
    ${card('globe', 'The seven continents', `<ul class="wp-tiles">${tiles}</ul>`)}
    ${card('wave', 'The five oceans', `<p>The bars compare each ocean’s area with the Pacific, the largest. The Pacific alone holds about half of all the ocean water on Earth.</p><div class="wp-grid wp-cols-2">${oceans}</div>
      <p class="wp-small">Ocean facts: ${esc(OCEAN_SOURCE.title)}, ${esc(OCEAN_SOURCE.publisher)} (${esc(OCEAN_SOURCE.license)}). The Factbook gives no year for these measurements. Descriptions are written in our own words. See <a href="sources.html">Sources &amp; credits</a>.</p>`, '', 'oceans')}
  </div>`;
  document.title = 'Continents and oceans · World Explorer · History Explorer';
  bindPrint();
}

(async () => {
  let data;
  try { data = await loadData({ heritage: true }); } catch (e) { fail(main, 'The World Explorer data files could not be loaded. ' + e.message); return; }
  const id = (new URLSearchParams(location.search).get('id') || '').trim().toLowerCase();
  if (id && VIEWS[id]) renderContinent(data, id);
  else renderIndex(data);
  if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
