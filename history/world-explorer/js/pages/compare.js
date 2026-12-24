// compare.html?a=<id>&b=<id> — two countries side by side. Every comparison below is computed from the data files.
import { esc, num, $, loadData, mapSVG, viewAround, isTiny, areaKm2, densityOf, flagImg, placeOptions, crumbs, fail, srcName, popSourceId, KM_PER_MI } from '../pages.js';
import { distanceKm, greatCircle, bearing, compassWord } from '../geo.js';
import { ICON, COMPASS } from './icons.js';

const main = $('#wp-main');
const DEF_A = 'peru', DEF_B = 'brazil';

function sideMap(data, c) {
  const a = data.areaById.get(c.id); if (!a) return '<p class="wp-small" style="padding:1rem">No map outline for this place.</p>';
  if (c.id === 'antarctica') return mapSVG(data, { view: { polar: 'south', rmax: 38 }, focus: new Set([a.id]), aspect: 1.6, title: 'Map of Antarctica' });
  return mapSVG(data, { view: viewAround([a], { pad: (a.main[2] - a.main[0]) > 40 ? 1.35 : 2.1, min: 16 }), aspect: 1.6, focus: new Set([a.id]), hi: new Set([a.id]),
    rings: isTiny(a) ? [{ lat: a.ly, lon: a.lx }] : [], pins: (c.capitals || []).filter(k => k.lat != null).slice(0, 1).map(k => ({ lat: k.lat, lon: k.lon, label: k.name })),
    title: `Locator map of ${c.name}` });
}

// how many times bigger, written for students
function times(x, y) {
  const r = x / y;
  if (r < 1.15) return null;
  if (r < 3) return (Math.round(r * 10) / 10).toLocaleString('en-US');
  return num(Math.round(r));
}

function rows(data, A, B) {
  const out = [];
  const sA = popSourceId(A), sB = popSourceId(B);
  const src = sA === sB ? srcName(data.sources, sA) : `${srcName(data.sources, sA)} / ${srcName(data.sources, sB)}`;
  const yrs = (ya, yb) => ya === yb ? String(ya) : `${ya} / ${yb}`;
  const add = (label, va, vb, fmt, year, source, unit = '') => out.push({ label, va, vb, fmt, year, source, unit });
  if (A.population || B.population) add('Population', A.population && A.population.value, B.population && B.population.value, v => num(v), yrs(A.population ? A.population.year : '—', B.population ? B.population.year : '—'), src, 'people');
  const aA = areaKm2(A), aB = areaKm2(B);
  if (aA != null || aB != null) add('Area', aA, aB, v => `${num(v)} km² <small>(${num(Math.round(v * 0.386102))} sq mi)</small>`, yrs(A.area ? A.area.year : '—', B.area ? B.area.year : '—'), [...new Set([A, B].filter(c => c.area).map(c => srcName(data.sources, c.area.year === 'Factbook' ? 'cia-wfb' : 'wb-wdi')))].join(' / '));
  const dA = densityOf(A), dB = densityOf(B);
  if (dA || dB) add('People per km²', dA && dA.value, dB && dB.value, v => num(v), yrs(dA ? dA.year : '—', dB ? dB.year : '—') + ((dA && dA.computed) || (dB && dB.computed) ? ' · some worked out as population ÷ area' : ''), src);
  if (A.urban || B.urban) add('Live in cities & towns', A.urban && A.urban.value, B.urban && B.urban.value, v => `${v}%`, yrs(A.urban ? A.urban.year : '—', B.urban ? B.urban.year : '—'), src, '', 100);
  const gA = A.geography || {}, gB = B.geography || {};
  if (gA.coastKm !== undefined || gB.coastKm !== undefined) add('Coastline', gA.coastKm, gB.coastKm, v => v ? `${num(v)} km <small>(${num(Math.round(v / KM_PER_MI))} mi)</small>` : 'None (landlocked)', 'Factbook, final edition', 'CIA World Factbook');
  if (gA.highest || gB.highest) add('Highest point', gA.highest && gA.highest[1], gB.highest && gB.highest[1], (v, c) => `${num(v)} m <small>${esc((c.geography.highest || [])[0] || '')}</small>`, 'Factbook, final edition', 'CIA World Factbook');
  return out;
}

function notices(data, A, B) {
  const list = [];
  const aA = areaKm2(A), aB = areaKm2(B);
  if (aA && aB) { const big = aA >= aB ? A : B, sm = big === A ? B : A, t = times(Math.max(aA, aB), Math.min(aA, aB));
    list.push(t ? `${big.name} has about ${t} times the area of ${sm.name}.` : `${A.name} and ${B.name} are about the same size.`); }
  if (A.population && B.population) { const pa = A.population.value, pb = B.population.value, big = pa >= pb ? A : B, sm = big === A ? B : A, t = times(Math.max(pa, pb), Math.min(pa, pb));
    list.push(t ? `${big.name} has about ${t} times as many people as ${sm.name}.` : `${A.name} and ${B.name} have about the same number of people.`); }
  const dA = densityOf(A), dB = densityOf(B);
  if (dA && dB && dA.value !== dB.value) { const more = dA.value > dB.value ? A : B, d1 = Math.max(dA.value, dB.value), d2 = Math.min(dA.value, dB.value);
    list.push(`${more.name} is more crowded: about ${num(d1)} people per km², compared with ${num(d2)}.`); }
  if (aA && aB && A.population && B.population) {
    const bigA = aA > aB, morePop = A.population.value > B.population.value;
    if (bigA !== morePop) { const larger = bigA ? A : B, other = larger === A ? B : A; list.push(`${larger.name} is larger, but ${other.name} has more people.`); }
  }
  const gA = A.geography || {}, gB = B.geography || {};
  if (gA.highest && gB.highest && gA.highest[1] !== gB.highest[1]) { const hi = gA.highest[1] > gB.highest[1] ? A : B, lo = hi === A ? B : A, hh = hi.geography.highest, lh = lo.geography.highest;
    list.push(`${hi.name}’s highest point (${hh[0]}, ${num(hh[1])} m) is ${num(hh[1] - lh[1])} m higher than ${lo.name}’s (${lh[0]}, ${num(lh[1])} m).`); }
  [A, B].forEach(c => { if (c.geography && c.geography.coastKm === 0) list.push(`${c.name} is landlocked — it has no coastline.`); });
  if ((gA.neighbors || []).includes(B.id) || (gB.neighbors || []).includes(A.id)) list.push(`${A.name} and ${B.name} share a land border.`);
  if (A.cont && B.cont) list.push(A.cont === B.cont ? `Both are in ${A.cont}.` : `${A.name} is in ${A.cont}; ${B.name} is in ${B.cont}.`);
  if (A.urban && B.urban && Math.abs(A.urban.value - B.urban.value) >= 10) { const u = A.urban.value > B.urban.value ? A : B, o = u === A ? B : A;
    list.push(`A bigger share of people live in cities and towns in ${u.name} (${u.urban.value}%) than in ${o.name} (${o.urban.value}%).`); }
  return list;
}

function render(data, a, b) {
  const A = data.profById.get(a), B = data.profById.get(b);
  const picker = `<section class="wp-card" aria-labelledby="wp-name"><p class="wp-eyebrow">Compare two places</p><h1 id="wp-name" style="font-size:clamp(1.9rem,4.5vw,2.8rem)">${A && B ? `${esc(A.name)} <span style="opacity:.7">and</span> ${esc(B.name)}` : 'Compare two countries'}</h1>
    <form class="wp-pickrow" id="wp-pick"><label class="sr-only" for="wp-a">First country</label><select class="wp-select" id="wp-a">${placeOptions(data, A ? a : '')}</select>
      <button type="button" class="wp-btn ghost wp-swap" id="wp-swap" aria-label="Swap the two countries" title="Swap">${ICON.swap}</button>
      <label class="sr-only" for="wp-b">Second country</label><select class="wp-select" id="wp-b">${placeOptions(data, B ? b : '')}</select>
      <button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button></form>
    ${!A || !B ? `<p class="wp-notice">${!A && a ? `We couldn’t find “${esc(a)}”. ` : ''}${!B && b ? `We couldn’t find “${esc(b)}”. ` : ''}Choose two places from the lists above.</p>` : ''}</section>`;
  if (!A || !B) {
    main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Compare']])}${picker}</div>`;
    bind(data); return;
  }
  const side = (c, cls) => `<section class="wp-card wp-side ${cls}" aria-label="${esc(c.name)}"><div class="wp-side-head">${flagImg(c)}<div><h2><a href="country.html?id=${encodeURIComponent(c.id)}" style="color:inherit;text-decoration:none">${esc(c.name)}</a></h2><p>${esc(c.kind === 'territory' ? 'Territory' : 'Country')}${c.cont ? ' · ' + esc(c.cont) : ''}${c.capitals && c.capitals.length ? ' · Capital: ' + esc(c.capitals[0].name) : ''}</p></div></div>
    <div class="wp-mapbox">${COMPASS}${sideMap(data, c)}</div></section>`;
  const R = rows(data, A, B);
  const table = `<section class="wp-card wp-section" aria-labelledby="h-facts"><div class="wp-card-head"><span class="wp-ico">${ICON.facts}</span><h2 id="h-facts">Side by side</h2></div>
    <div class="wp-legend"><span><i></i>${esc(A.name)}</span><span><i class="b"></i>${esc(B.name)}</span><span>Bars compare the two values in each row.</span></div>
    <table class="wp-ctable"><thead><tr><th scope="col"><span class="sr-only">Fact</span></th><th scope="col">${esc(A.name)}</th><th scope="col">${esc(B.name)}</th></tr></thead><tbody>
    ${R.map(r => { const max = r.unit === '' && r.label === 'Live in cities & towns' ? 100 : Math.max(r.va || 0, r.vb || 0) || 1;
      const cell = (v, c, cls, who) => `<td data-who="${esc(who)}">${v != null ? `<span class="wp-val">${r.fmt(v, c)}</span><div class="wp-bar ${cls}" aria-hidden="true"><i style="width:${Math.max(0, v / max * 100).toFixed(1)}%"></i></div>` : '<span class="wp-small">No value in our data</span>'}</td>`;
      return `<tr><th scope="row"><b>${esc(r.label)}</b><small>${esc(r.year)} · ${esc(r.source)}</small></th>${cell(r.va, A, 'a', A.name)}${cell(r.vb, B, 'b', B.name)}</tr>`; }).join('')}
    </tbody></table></section>`;
  const kA = A.capitals && A.capitals[0], kB = B.capitals && B.capitals[0];
  let dist = '';
  if (kA && kB && kA.lat != null && kB.lat != null) {
    const km = distanceKm(kA, kB), dir = compassWord(bearing(kA, kB));
    const arc = greatCircle(kA, kB, 96);
    // view that follows the arc (longitudes unwrapped so it can cross the 180° line)
    let prev = arc[0].lon, off = 0; const lons = arc.map(p => { let l = p.lon + off; while (l - prev > 180) { off -= 360; l -= 360; } while (l - prev < -180) { off += 360; l += 360; } prev = l; return l; });
    const lats = arc.map(p => p.lat);
    let lon0 = Math.min(...lons), lon1 = Math.max(...lons), lat0 = Math.min(...lats), lat1 = Math.max(...lats);
    const pw = Math.max(20, (lon1 - lon0) * 0.25), ph = Math.max(12, (lat1 - lat0) * 0.25);
    const view = { lon0: lon0 - pw, lon1: lon1 + pw, lat0: Math.max(-84, lat0 - ph), lat1: Math.min(86, lat1 + ph) };
    const svg = mapSVG(data, { view, aspect: 2, focus: new Set([A.id, B.id]), hi: new Set([A.id, B.id]), arc, pins: [{ lat: kA.lat, lon: kA.lon, label: kA.name }, { lat: kB.lat, lon: kB.lon, label: kB.name }], title: `Map showing the shortest path over Earth's surface from ${kA.name} to ${kB.name}` });
    dist = `<section class="wp-card wp-section" aria-labelledby="h-dist"><div class="wp-dist"><div class="wp-mapbox">${COMPASS}${svg}<span class="wp-mapcap">Dashed line: shortest path over the globe</span></div>
      <div><div class="wp-card-head"><span class="wp-ico">${ICON.ruler}</span><h2 id="h-dist">Distance between the capitals</h2></div>
      <p class="big">${num(Math.round(km / 10) * 10)} km</p><p class="wp-val" style="font-size:1.05rem">about ${num(Math.round(km / KM_PER_MI / 10) * 10)} miles</p>
      <p>From ${esc(kA.name)}, ${esc(kB.name)} is to the <strong>${dir}</strong> (starting direction). This is the great-circle distance: the shortest path over Earth’s curved surface, worked out from the capitals’ latitude and longitude. Real flights and roads are longer.</p></div></div></section>`;
  }
  const n = notices(data, A, B);
  const dyk = n.length ? `<section class="wp-card wp-section" aria-labelledby="h-dyk"><div class="wp-card-head"><span class="wp-ico">${ICON.star}</span><h2 id="h-dyk">Did you notice?</h2></div><ul class="wp-dyk">${n.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="wp-small">Each sentence is worked out from the numbers in the table above, rounded.</p></section>` : '';
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Compare']])}${picker}
    <div class="wp-vs wp-section">${side(A, 'a')}<div aria-hidden="true" style="align-self:center;font:600 1.6rem var(--serif);color:var(--g)">vs</div>${side(B, 'b')}</div>
    ${table}${dist}${dyk}
    <p class="wp-small wp-section">Numbers: ${esc(srcName(data.sources, 'wb-wdi'))} and CIA World Factbook. Years are shown on each row. <a href="sources.html">Sources &amp; credits</a>.</p></div>`;
  document.title = `${A.name} and ${B.name} · Compare · World Explorer`;
  bind(data);
}

function bind(data) {
  const go = () => { const a = $('#wp-a').value, b = $('#wp-b').value; const u = new URL(location.href); u.searchParams.set('a', a); u.searchParams.set('b', b); history.replaceState(null, '', u); render(data, a, b); };
  $('#wp-a').addEventListener('change', () => { go(); $('#wp-a').focus(); });
  $('#wp-b').addEventListener('change', () => { go(); $('#wp-b').focus(); });
  $('#wp-swap').addEventListener('click', () => { const a = $('#wp-a').value; $('#wp-a').value = $('#wp-b').value; $('#wp-b').value = a; go(); $('#wp-swap').focus(); });
  main.querySelector('[data-act=print]').addEventListener('click', () => window.print());
}

(async () => {
  let data;
  try { data = await loadData(); } catch (e) { fail(main, 'The World Explorer data files could not be loaded. ' + e.message); return; }
  const q = new URLSearchParams(location.search);
  const a = (q.get('a') || DEF_A).toLowerCase(), b = (q.get('b') || (a === DEF_B ? DEF_A : DEF_B)).toLowerCase();
  render(data, a, b);
})();
