// country.html?id=<id> — full printable profile of one country or territory.
import { esc, num, $, $$, loadData, mapSVG, viewAround, isTiny, areaHTML, areaKm2, yr, densityOf, flagImg, placeSearchHTML, bindSearch,
  placeOptions, crumbs, fail, contId, CONTINENTS, KM_PER_MI } from '../pages.js';
import { ICON, COMPASS } from './icons.js';
import { checkHTML, bindCheck } from './country-check.js';
import { HISTORY_LINKS } from './history-links.js';
import { SCIENCE_LINKS } from './science-links.js';
import { COUNTRY_PHOTOS } from './country-photos.js';
import { destinationsFor } from '../destinations.js';

const main = $('#wp-main');
const LEVELS = [['explorer', 'Explorer'], ['investigator', 'Investigator'], ['researcher', 'Researcher']];
const HER_TYPE = { C: 'Cultural site', N: 'Natural site', 'C/N': 'Mixed cultural and natural site' };

function level() {
  try { const d = window.ExplorerPassport && window.ExplorerPassport.getSettings().difficulty; if (LEVELS.some(l => l[0] === d)) return d; } catch {}
  return 'investigator';
}
const card = (icon, title, body, cls = '', study = false) => `<section class="wp-card ${cls}"${study ? ' data-study' : ''} aria-labelledby="h-${icon}-${title.length}"><div class="wp-card-head"><span class="wp-ico">${ICON[icon]}</span><h2 id="h-${icon}-${title.length}">${esc(title)}</h2></div>${body}</section>`;
const fact = (label, value, wide) => value ? `<div class="wp-fact${wide ? ' wide' : ''}"><dt>${esc(label)}</dt><dd>${value}</dd></div>` : '';
const stat = (label, value, small = '') => value ? `<div class="wp-stat"><b>${esc(label)}</b><span>${value}</span>${small ? `<small>${small}</small>` : ''}</div>` : '';

function countryMap(data, c, a) {
  if (!a) return '';
  if (c && c.id === 'antarctica' || a.cont === 'Antarctica' && a.main[1] < -60) {
    return mapSVG(data, { view: { polar: 'south', rmax: 38 }, focus: new Set([a.id]), hi: new Set(), title: `Map of ${a.name} around the South Pole`, aspect: 1.25 });
  }
  const view = viewAround([a], { pad: (a.main[2] - a.main[0]) > 40 ? 1.35 : 2.1, min: 16 });
  const nb = (c && c.geography && c.geography.neighbors) || [];
  const labels = nb.map(id => data.areaById.get(id)).filter(Boolean).filter(n => !isTiny(n))
    .map(n => ({ lon: n.lx, lat: n.ly, text: n.name, size: 0.8 }));
  const pins = c && c.capitals ? c.capitals.filter(k => k.lat != null).map(k => ({ lat: k.lat, lon: k.lon, label: k.name })) : [];
  return mapSVG(data, {
    view, aspect: 1.35, focus: new Set([a.id]), hi: new Set([a.id]), labels, pins,
    rings: isTiny(a) ? [{ lat: a.ly, lon: a.lx }] : [], title: `Locator map: ${a.name} highlighted on a map of the region around it`
  });
}

function heritageMeta(data, name, iso2) {
  if (!data.heritage) return null;
  const n = name.toLowerCase();
  return data.heritage.sites.find(s => s.n.toLowerCase() === n && (!iso2 || s.iso.includes(iso2))) || data.heritage.sites.find(s => s.n.toLowerCase() === n);
}

function render(data, c) {
  const a = data.areaById.get(c.id);
  const g = c.geography || {};
  const lv = level();
  const cid = contId(c.cont);
  const caps = c.capitals || [];
  const pop = c.population;
  const dens = densityOf(c);
  const money = (c.currencies && c.currencies.length ? c.currencies : (c.currency ? [c.currency] : [])).filter(x => x && x.name);
  // stat tiles
  const capTile = caps.length ? caps.map(k => esc(k.name)).join(' · ') : '';
  const stats = stat(caps.length > 1 ? 'Capitals' : 'Capital', capTile, caps.length > 1 ? caps.map(k => esc(k.role)).join(' · ') : '')
    + stat('Population', pop ? num(pop.value) : '', pop ? `${esc(pop.year)} estimate${pop.note ? ' · ' + esc(pop.note) : ''}` : '')
    + stat('Area', areaKm2(c) != null ? (areaKm2(c) >= 1e7 ? `${(areaKm2(c) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 1 })} million km²` : `${num(areaKm2(c))} km²`) : '', c.area && c.area.year ? (/^\d{4}$/.test(String(c.area.year)) ? `${esc(c.area.year)} value` : 'CIA World Factbook') : '')
    + stat('People per km²', dens ? num(dens.value) : '', dens ? (dens.computed ? `worked out from ${esc(dens.year)} population ÷ area` : `${esc(dens.year)} value`) : '')
    + stat('Live in cities & towns', c.urban ? `${c.urban.value}%` : '', c.urban ? `${esc(c.urban.year)} value` : '');
  const none = c.sovereign && /^None \((.+)\)$/.exec(c.sovereign);
  const kindLine = c.kind === 'territory' ? esc(c.status || (none ? 'Governed under the ' + none[1] : c.sovereign ? 'Governed by ' + c.sovereign : 'Territory')) : esc(c.official || '');
  const notices = (c.disputeNote ? `<p class="wp-notice"><strong>Disputed land.</strong> ${esc(c.disputeNote)}</p>` : '')
    + (c.capitalNote ? `<p class="wp-notice">${esc(c.capitalNote)}</p>` : '') + (c.currencyNote ? `<p class="wp-notice">${esc(c.currencyNote)}</p>` : '');

  const hero = `<div class="wp-hero">
    <section class="wp-card" aria-labelledby="wp-name">
      <p class="wp-eyebrow">${c.kind === 'territory' ? 'Territory' : 'Country'}${c.cont ? ' · ' + esc(c.cont) : ''}</p>
      <div class="wp-title">${flagImg(c, 'wp-flag-big')}<div><h1 id="wp-name">${esc(c.name)}</h1><p>${kindLine}</p></div></div>
      ${notices}
      <div class="wp-stats">${stats}</div>
      <div class="wp-actions">
        <a class="wp-btn" href="index.html?place=${encodeURIComponent(c.id)}">${ICON.globe} Open on the globe</a>
        ${destinationsFor(c.id).map(x => `<a class="wp-btn" href="${esc(x.href)}">${ICON.pin} Explore ${esc(x.name)} in 3D</a>`).join('')}
        <button type="button" class="wp-btn ghost" data-act="compare" aria-expanded="false" aria-controls="wp-cmp">${ICON.compare} Compare with…</button>
        <button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button>
        <button type="button" class="wp-btn ghost" data-act="study" aria-pressed="false">${ICON.book} Study view</button>
        <button type="button" class="wp-btn ghost" data-act="copy">${ICON.source} Copy link</button>
        ${window.ExplorerPassport && typeof window.ExplorerPassport.addJournal === 'function' ? `<button type="button" class="wp-btn ghost" data-act="journal">${ICON.scroll} Save to my journal</button>` : ''}
      </div>
      <p class="wp-small wp-copied" role="status" aria-live="polite"></p>
      <form class="wp-picker" id="wp-cmp" action="compare.html">
        <input type="hidden" name="a" value="${esc(c.id)}">
        <label for="wp-cmp-b" class="sr-only">Country to compare with ${esc(c.name)}</label>
        <select class="wp-select" id="wp-cmp-b" name="b">${placeOptions(data, c.id === 'peru' ? 'brazil' : 'peru')}</select>
        <button class="wp-btn" type="submit">Compare</button>
      </form>
    </section>
    <section class="wp-card wp-hero-map" aria-label="Locator map"><div class="wp-mapbox">${COMPASS}${countryMap(data, c, a)}
      <span class="wp-mapcap">${!a ? 'No map outline for this place' : c.id === 'antarctica' ? 'Borders: Natural Earth · South Pole view · dashed ring: 60° S' : 'Borders: Natural Earth · Image: NASA Blue Marble'}</span></div></section>
  </div>`;

  // one real photo with its credit
  const ph = COUNTRY_PHOTOS[c.id];
  const photo = ph ? `<figure class="wp-card wp-photo wp-section"><img src="assets/photos/${esc(c.id)}.jpg" width="${ph.w}" height="${ph.h}" alt="${esc(ph.alt)}"${ph.pos ? ` style="object-position:${esc(ph.pos)}"` : ''}>
    <figcaption><b>${esc(ph.cap)}</b><small>Photo: ${esc(ph.by)} · ${ph.licUrl ? `<a href="${esc(ph.licUrl)}" target="_blank" rel="noopener license">${esc(ph.lic)}<span class="sr-only"> license (opens a new tab)</span></a>` : esc(ph.lic)} · <a href="${esc(ph.page)}" target="_blank" rel="noopener">Wikimedia Commons<span class="sr-only"> (opens a new tab)</span></a> · resized</small></figcaption></figure>` : '';

  // overview + facts
  const sum = c.summary || {};
  const levelsBtns = LEVELS.filter(([k]) => sum[k]).map(([k, t]) => `<button type="button" data-level="${k}" aria-pressed="${k === lv}">${t}</button>`).join('');
  const overview = card('book', 'Overview', `${levelsBtns ? `<div class="wp-levels" role="group" aria-label="Reading level">${levelsBtns}</div>` : ''}
    ${LEVELS.filter(([k]) => sum[k]).map(([k]) => `<p class="wp-lead" data-sum="${k}"${k === lv ? '' : ' hidden'}>${esc(sum[k])}</p>`).join('')}`, 'wp-span-2', true);

  const capsFull = caps.map(k => `${esc(k.name)}${caps.length > 1 ? ` <small>(${esc(k.role)})</small>` : ''}`).join('<br>');
  const cities = c.cities && c.cities.length ? c.cities.map(([n, p]) => `${esc(n)} — about ${num(p)}`).join('<br>') + (c.citiesYear ? ` <span class="wp-yr">${esc(c.citiesYear)}</span>` : '') : '';
  const facts = card('facts', 'Fast facts', `<dl class="wp-facts">
    ${fact(caps.length > 1 ? 'Capitals' : 'Capital', capsFull)}
    ${fact('Population', pop ? `${num(pop.value)}${yr(pop.year)}${pop.note ? ` <small>${esc(pop.note)}</small>` : ''}` : '')}
    ${fact('Total area', areaHTML(c) ? areaHTML(c) + yr(c.area.year) : '')}
    ${fact('Land area', c.area && c.area.land ? `${num(c.area.land)} km²${yr(c.area.year)}` : '')}
    ${fact('People per km²', dens ? `${num(dens.value)}${yr(dens.year)}${dens.computed ? ' <small>(worked out: population ÷ area)</small>' : ''}` : '')}
    ${fact('Urban population', c.urban ? `${c.urban.value}% of people${yr(c.urban.year)}` : '')}
    ${fact('Money', money.map(x => `${esc(x.name)} <small>(${esc(x.code)})</small>`).join('<br>'))}
    ${fact('Government', esc(c.government))}
    ${c.sovereign ? fact('Governed by', esc(c.sovereign)) : ''}
    ${fact('Independence', esc(c.independence))}
    ${fact('National holiday', esc(c.holiday))}
    ${fact('National symbol', esc(c.symbols))}
    ${fact('Time zones', esc(c.timezones))}
    ${fact('Largest urban areas', cities)}
    ${fact('Languages', esc(c.languages), true)}
  </dl>`, 'wp-span-2');

  // land & water
  const coast = g.coastKm === undefined ? '' : g.coastKm ? `${num(g.coastKm)} km <small>(${num(Math.round(g.coastKm / KM_PER_MI))} mi)</small>` : 'None — landlocked';
  const nb = (g.neighbors || []).map(id => {
    const n = data.profById.get(id) || data.areaById.get(id); const name = n ? n.name : id;
    return `<li><a class="wp-chip${n && n.flag ? '' : ' plain'}" href="country.html?id=${encodeURIComponent(id)}">${n && n.flag ? `<img src="assets/flags/${esc(n.flag)}" alt="">` : ''}${esc(name)}</a></li>`;
  }).join('');
  const land = card('mountain', 'Land & water', `${g.terrain ? `<h3>The land</h3><p>${esc(g.terrain)}</p>` : ''}
    <dl class="wp-facts">${g.highest ? fact('Highest point', `${esc(g.highest[0])}, ${num(g.highest[1])} m <small>(${num(Math.round(g.highest[1] * 3.28084))} ft)</small>`, true) : ''}
    ${g.lowest ? fact('Lowest point', `${esc(g.lowest[0])}, ${num(g.lowest[1])} m`, true) : ''}${fact('Coastline', coast, true)}</dl>
    ${g.climate ? `<h3>Climate</h3><p>${esc(g.climate)}</p>` : ''}${g.water ? `<h3>Rivers and lakes</h3><p>${esc(g.water)}</p>` : ''}
    ${g.resources ? `<h3>Natural resources</h3><p>${esc(g.resources)}</p>` : ''}
    ${nb ? `<h3>Neighbors</h3><ul class="wp-chips">${nb}</ul>` : (g.neighbors && !g.neighbors.length ? `<h3>Neighbors</h3><p>${esc(c.name)} has no land borders with other countries.</p>` : '')}`);

  const hist = c.history || c.culture ? card('scroll', 'History & culture', `${c.history ? `<h3>History</h3><p>${esc(c.history.text)}</p>` : ''}
    ${c.history && c.history.links && c.history.links.length ? `<h3>Read more in History Explorer</h3><ul class="wp-list">${c.history.links.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>` : ''}
    ${c.culture ? `<h3>Culture</h3><p>${esc(c.culture)}</p>` : ''}`) : '';

  const her = (c.heritage || []).map(n => {
    const m = heritageMeta(data, n, c.iso2);
    const meta = m ? `${HER_TYPE[m.c] || 'World Heritage site'} · listed ${m.y}${m.iso.length > 1 ? ' · shared with other countries' : ''}${m.d ? ' · on the “in danger” list' : ''}` : 'World Heritage site';
    return `<li><span class="wp-hico" aria-hidden="true">${m && m.c === 'N' ? '❦' : m && m.c === 'C/N' ? '✧' : '◆'}</span><span>${esc(n)}<small>${meta}</small></span></li>`;
  }).join('');
  const nature = c.nature || c.heritage ? card('leaf', 'Nature & heritage', `${c.nature ? `<h3>Wildlife and wild places</h3><p>${esc(c.nature)}</p>` : ''}
    <h3>UNESCO World Heritage sites${c.heritage && c.heritage.length ? ` <small class="wp-small">(${c.heritage.length})</small>` : ''}</h3>
    ${her ? `<ul class="wp-heritage">${her}</ul>` : `<p>${esc(c.name)} has no sites on the World Heritage List.</p>`}`) : '';

  const dyk = c.curiosities && c.curiosities.length ? card('star', 'Did you know?', `<ul class="wp-dyk">${c.curiosities.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`) : '';
  const feats = data.features.filter(f => (f.countries || []).includes(c.id));
  const marks = feats.length ? card('pin', 'Landmarks on the globe', `<ul class="wp-landmarks">${feats.map(f => `<li><span class="t">${esc(f.type)}</span><b>${esc(f.name)}</b><p>${esc(f.text)}</p></li>`).join('')}</ul>`, 'wp-span-2') : '';
  const vocab = c.vocab && c.vocab.length ? card('words', 'Words to know', `<dl class="wp-vocab">${c.vocab.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`, 'wp-span-2', true) : '';
  const chk = checkHTML(data, c);
  const quiz = chk.html;
  const own = new Set(((c.history && c.history.links) || []).map(l => l[0]));
  const more = (HISTORY_LINKS[c.id] || []).filter(l => !own.has(l[0]));
  const explore = more.length ? card('scroll', 'Explore more in History Explorer', `<p>Pages elsewhere in History Explorer about ${esc(c.name)}.</p><ul class="wp-more">${more.map(([u, t, k]) => `<li><a href="${esc(u)}"><span class="k">${esc(k)}</span><b>${esc(t)}</b></a></li>`).join('')}</ul>`, 'wp-span-2') : '';
  const sci = SCIENCE_LINKS[c.id] || [];
  const science = sci.length ? card('leaf', 'Explore more in Science', `<p>${esc(c.name)} connects to these Science pages.</p><ul class="wp-more wp-sci">${sci.map(([u, t, k, why]) => `<li><a href="${esc(u)}"><span class="k">${esc(k)}</span><b>${esc(t)}</b><small>${esc(why)}</small></a></li>`).join('')}</ul>`, 'wp-span-2') : '';
  const srcs = card('source', 'Sources', `<p>Where these facts come from. Each number shows the year it describes; numbers can change when new counts come out. <a href="sources.html">How numbers are dated</a>.</p>
    <ul class="wp-src">${(c.sources || []).map(id => { const s = data.sources[id]; if (!s) return ''; return `<li><b>${esc(s.title)}</b> — ${esc(s.publisher)} <small>(${esc(s.license)})</small><br><small>${esc(s.note || '')}</small> <a href="${esc(s.url)}" target="_blank" rel="noopener">Visit source<span class="sr-only"> (opens a new tab)</span></a></li>`; }).join('')}</ul>
    <p class="wp-small">Facts checked ${esc(c.checked || data.sourcesChecked)}.</p>`, 'wp-span-2');

  const ans = c.quiz && c.quiz.length ? `<section class="wp-print-only wp-card"><h2>Answer key</h2><p>${c.quiz.map((q, i) => `${i + 1}. ${'ABCD'[q.a]}`).join(' · ')}</p></section>` : '';
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ...(cid ? [[c.cont, 'continent.html?id=' + cid]] : []), [c.name]])}
    ${hero}
    ${photo}
    <div class="wp-grid wp-cols-2 wp-section">${overview}${facts}${land}${hist}${nature}${dyk || ''}${marks}${explore}${science}${vocab}${quiz}${srcs}${ans}</div></div>`;
  document.title = `${c.name} · World Explorer · History Explorer`;
  bind(c);
  bindCheck(data, c, chk.picks);
  if (new URLSearchParams(location.search).get('view') === 'study') setStudy(true);
}

function setStudy(on) {
  main.classList.toggle('wp-study', on);
  const b = main.querySelector('[data-act=study]'); if (b) { b.setAttribute('aria-pressed', on); b.innerHTML = `${ICON.book} ${on ? 'Full profile' : 'Study view'}`; }
  const u = new URL(location.href); if (on) u.searchParams.set('view', 'study'); else u.searchParams.delete('view'); history.replaceState(null, '', u);
}

async function copyLink(btn) {
  const url = location.href, note = main.querySelector('.wp-copied');
  let ok = false;
  try { await navigator.clipboard.writeText(url); ok = true; } catch {}
  if (note) note.innerHTML = ok ? `Link copied${main.classList.contains('wp-study') ? ' (opens in study view)' : ''}. Paste it into your assignment.` : `Copy this link: <input class="wp-select" style="max-width:100%" readonly value="${esc(url)}" aria-label="Link to this page">`;
  if (!ok && note) { const i = note.querySelector('input'); i.focus(); i.select(); }
}

function bind(c) {
  main.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.act === 'print') window.print();
    if (b.dataset.act === 'study') setStudy(!main.classList.contains('wp-study'));
    if (b.dataset.act === 'copy') copyLink(b);
    if (b.dataset.act === 'journal' && c.id) {
      const ok = window.ExplorerPassport.addJournal({ id: 'world:country-page:' + c.id, title: c.name, place: (c.capitals && c.capitals[0] && c.capitals[0].name) || c.cont || '', dept: 'world' });
      const note = main.querySelector('.wp-copied'); if (note) note.textContent = ok ? `${c.name} was saved to your journal.` : 'This page is already in your journal.';
    }
    if (b.dataset.act === 'compare') {
      const p = $('#wp-cmp'); const open = !p.classList.contains('open');
      p.classList.toggle('open', open); b.setAttribute('aria-expanded', open); if (open) $('#wp-cmp-b').focus();
    }
    if (b.dataset.level) {
      $$('[data-level]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $$('[data-sum]').forEach(p => { p.hidden = p.dataset.sum !== b.dataset.level; });
    }
  });
}

/** A place on the map without a full profile (for example Japan before its profile is added, or Palestine). */
function renderBasic(data, a) {
  const status = a.type && a.type !== 'Sovereign country' && a.type !== 'Country' ? a.type : 'Country';
  const cid = contId(a.cont);
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ...(cid ? [[a.cont, 'continent.html?id=' + cid]] : []), [a.name]])}
  <div class="wp-hero">
    <section class="wp-card" aria-labelledby="wp-name">
      <p class="wp-eyebrow">${esc(a.cont)}${a.sub ? ' · ' + esc(a.sub) : ''}</p>
      <div class="wp-title"><div><h1 id="wp-name">${esc(a.name)}</h1>${a.long && a.long !== a.name ? `<p>${esc(a.long)}</p>` : ''}</div></div>
      <div class="wp-stats">${stat('Region', esc(a.sub || a.cont))}${stat('Status on the map', esc(status))}${a.sov && a.sov !== a.admin ? stat('Governed by', esc(a.sov)) : ''}</div>
      ${a.note ? `<p class="wp-notice">${esc(a.note)}</p>` : ''}
      <p>World Explorer does not have a full profile page for ${esc(a.name)}${a.sov && a.sov !== a.admin ? `; it is covered as part of ${esc(a.sov)}` : ''}. The facts above come from the map data (Natural Earth, public domain). You can still find it on the globe, or open another country below.</p>
      <div class="wp-actions"><a class="wp-btn" href="index.html?place=${encodeURIComponent(a.id)}">${ICON.globe} Open on the globe</a>
      ${a.sovId && data.profById.get(a.sovId) ? `<a class="wp-btn ghost" href="country.html?id=${encodeURIComponent(a.sovId)}">Open ${esc(a.sov)} →</a>` : ''}
      <button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button></div>
    </section>
    <section class="wp-card wp-hero-map" aria-label="Locator map"><div class="wp-mapbox">${COMPASS}${countryMap(data, null, a)}<span class="wp-mapcap">Borders: Natural Earth · Image: NASA Blue Marble</span></div></section>
  </div>
  <section class="wp-card wp-section"><h2>Find another place</h2>${placeSearchHTML(data)}</section></div>`;
  document.title = `${a.name} · World Explorer · History Explorer`;
  bindSearch(main, data); bind({});
}

function renderUnknown(data, id) {
  const groups = CONTINENTS.map(ct => ({ ct, list: data.profiles.filter(c => c.cont === ct.name) })).filter(g => g.list.length);
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Find a country']])}
  <section class="wp-card wp-empty" aria-labelledby="wp-name">
    <p class="wp-eyebrow">Country profiles</p>
    <h1 id="wp-name" style="font-size:clamp(1.8rem,4vw,2.6rem)">${id ? 'We couldn’t find that place' : 'Choose a country'}</h1>
    <p>${id ? `There is no country or territory called “${esc(id)}” in World Explorer. Check the spelling, or search below.` : 'Type a name below, or pick from the list.'}</p>
    ${placeSearchHTML(data)}
    <ul class="wp-az">${groups.map(g => `<li><h3><a href="continent.html?id=${g.ct.id}">${esc(g.ct.name)}</a></h3><ul class="wp-list">${g.list.map(c => `<li><a href="country.html?id=${encodeURIComponent(c.id)}">${esc(c.name)}</a></li>`).join('')}</ul></li>`).join('')}</ul>
  </section></div>`;
  document.title = 'Find a country · World Explorer · History Explorer';
  bindSearch(main, data);
}

(async () => {
  let data;
  try { data = await loadData({ heritage: true }); } catch (e) { fail(main, 'The World Explorer data files could not be loaded. ' + e.message); return; }
  const id = (new URLSearchParams(location.search).get('id') || '').trim().toLowerCase();
  const c = data.profById.get(id);
  if (c) render(data, c);
  else if (id && data.areaById.get(id)) renderBasic(data, data.areaById.get(id));
  else renderUnknown(data, id);
})();
