// Builds the country panel HTML. All text comes from the checked data files.
import { destinationsFor } from './destinations.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n).toLocaleString('en-US');
const KM2_TO_MI2 = 0.386102;
const LEVEL_NAME = { explorer: 'Explorer', investigator: 'Investigator', researcher: 'Researcher' };

function fact(label, value, cls = '') { return value ? `<div class="we-fact ${cls}"><b>${esc(label)}</b><span>${value}</span></div>` : ''; }
function area(a, units) {
  if (!a) return '';
  return units === 'mi' ? `${num(Math.round(a.total * KM2_TO_MI2))} sq mi` : `${num(a.total)} km²`;
}

export const TABS = [['overview', 'Overview'], ['geography', 'Land & Water'], ['history', 'History & Culture'], ['nature', 'Nature & Heritage'], ['learn', 'Words & Quiz'], ['sources', 'Sources']];

/** Panel for a country or territory that has a full profile. */
export function countryPanel(c, { level, units, tab, sources, byId }) {
  const flag = c.flag ? `<img class="we-p-flag" src="assets/flags/${esc(c.flag)}" alt="Flag of ${esc(c.name)}. ${esc(c.flagAlt || '')}">` : '';
  const kindLine = c.kind === 'territory' ? esc(c.status || (c.sovereign ? 'Governed by ' + c.sovereign : 'Territory')) : esc(c.official || '');
  const tabs = TABS.filter(([id]) => id !== 'learn' || (c.vocab || c.quiz)).filter(([id]) => id !== 'nature' || c.nature || c.heritage)
    .filter(([id]) => id !== 'history' || c.history || c.culture);
  const cur = tabs.some(t => t[0] === tab) ? tab : 'overview';
  const head = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close country panel">×</button>
    <p class="we-eyebrow">${c.kind === 'territory' ? 'Territory' : 'Country'}${c.cont ? ' · ' + esc(c.cont) : ''}</p>
    <div class="we-p-title">${flag}<div><h2 id="we-p-name" tabindex="-1">${esc(c.name)}</h2><p>${kindLine}</p></div></div>
    <div class="we-tabs" role="tablist" aria-label="${esc(c.name)} topics">${tabs.map(([id, t]) =>
      `<button type="button" role="tab" id="we-tab-${id}" aria-controls="we-p-body" aria-selected="${id === cur}" tabindex="${id === cur ? 0 : -1}" data-tab="${id}">${t}</button>`).join('')}</div></div>`;
  return head + `<div class="we-p-body" id="we-p-body" role="tabpanel" aria-labelledby="we-tab-${cur}">${body(c, cur, { level, units, sources, byId })}</div>`;
}

function capitalsText(c) {
  return (c.capitals || []).map(k => `${esc(k.name)}${c.capitals.length > 1 ? ` <small>(${esc(k.role)})</small>` : ''}`).join('<br>');
}
function body(c, tab, { level, units, sources, byId }) {
  const g = c.geography || {};
  if (tab === 'overview') {
    const sum = c.summary ? (c.summary[level] || c.summary.investigator) : '';
    const pop = c.population ? `${num(c.population.value)} <sup>(${c.population.year}${c.population.note ? ', ' + esc(c.population.note) : ''})</sup>` : '';
    let h = `<p class="we-eyebrow">${LEVEL_NAME[level]} level</p><p class="we-lead">${esc(sum)}</p>`;
    if (c.disputeNote) h += `<p class="notice"><strong>Disputed land.</strong> ${esc(c.disputeNote)}</p>`;
    if (c.capitalNote) h += `<p class="notice">${esc(c.capitalNote)}</p>`;
    h += `<div class="we-facts">${fact(c.capitals && c.capitals.length > 1 ? 'Capitals' : 'Capital', capitalsText(c), 'wide')}
      ${fact('Population', pop)}${fact('Area', c.area ? `${area(c.area, units)}${c.area.year ? ` <sup>(${c.area.year})</sup>` : ''}` : '')}
      ${fact('Language', esc((c.languages || '').split('.')[0]), 'wide')}
      ${fact('Money', (c.currencies || (c.currency ? [c.currency] : [])).map(x => `${esc(x.name)} (${esc(x.code)})`).join('<br>'))}
      ${c.sovereign ? fact('Governed by', esc(c.sovereign), 'wide') : ''}
      ${fact('Government', esc(c.government))}
      ${level !== 'explorer' ? fact('Independence', esc(c.independence), 'wide') : ''}
      ${level === 'researcher' ? fact('People per km²', c.density ? `${c.density.value} <sup>(${c.density.year})</sup>` : '') + fact('Time zones', esc(c.timezones)) : ''}
      </div>`;
    if (level === 'researcher' && c.cities) h += `<h3>Largest urban areas <small>(${c.citiesYear})</small></h3><ul>${c.cities.map(([n, p]) => `<li>${esc(n)} — about ${num(p)}</li>`).join('')}</ul>`;
    if (level !== 'explorer' && c.languages) h += `<h3>Languages</h3><p>${esc(c.languages)}</p>`;
    if (c.curiosities) h += `<h3>Did you know?</h3><ul>${c.curiosities.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    h += destinationsFor(c.id).map(x => `<a class="we-dest" href="${esc(x.href)}"><b>3D</b><span><strong>${esc(x.name)}</strong>${esc(x.line)}</span></a>`).join('');
    h += `<div class="we-p-actions"><button type="button" class="we-btn" data-act="fly">Fly closer</button><button type="button" class="we-btn ghost" data-act="measure-from">Measure from here</button><button type="button" class="we-btn ghost" data-act="travel-from">Travel from here</button><a class="we-btn ghost" href="country.html?id=${esc(c.id)}">Full profile page</a><a class="we-btn ghost" href="compare.html?a=${esc(c.id)}">Compare</a></div>`;
    return h;
  }
  if (tab === 'geography') {
    let h = '';
    if (g.terrain) h += `<h3>The land</h3><p>${esc(g.terrain)}</p>`;
    h += `<div class="we-facts">${g.highest ? fact('Highest point', `${esc(g.highest[0])}, ${num(g.highest[1])} m`, 'wide') : ''}
      ${g.lowest ? fact('Lowest point', `${esc(g.lowest[0])}, ${num(g.lowest[1])} m`, 'wide') : ''}
      ${g.coastKm !== undefined ? fact('Coastline', g.coastKm ? (units === 'mi' ? `${num(Math.round(g.coastKm / 1.609344))} mi` : `${num(g.coastKm)} km`) : 'None (landlocked)') : ''}
      ${c.area && c.area.land && level !== 'explorer' ? fact('Land area', units === 'mi' ? `${num(Math.round(c.area.land * KM2_TO_MI2))} sq mi` : `${num(c.area.land)} km²`) : ''}</div>`;
    if (g.climate) h += `<h3>Climate</h3><p>${esc(g.climate)}</p>`;
    if (g.water) h += `<h3>Rivers and lakes</h3><p>${esc(g.water)}</p>`;
    if (g.resources && level !== 'explorer') h += `<h3>Natural resources</h3><p>${esc(g.resources)}</p>`;
    if (g.neighbors && g.neighbors.length) {
      h += `<h3>Neighbors</h3><div class="we-neighbors">${g.neighbors.map(id => {
        const n = byId.get(id); const name = n ? n.name : id;
        const flag = n && n.flag ? `<img src="assets/flags/${esc(n.flag)}" alt="">` : '';
        return `<button type="button" data-goto="${esc(id)}">${flag}${esc(name)}</button>`;
      }).join('')}</div>`;
    }
    return h || '<p>No land facts recorded yet.</p>';
  }
  if (tab === 'history') {
    let h = '';
    if (c.history) {
      h += `<h3>History</h3><p>${esc(c.history.text)}</p>`;
      if (c.history.links && c.history.links.length) h += `<h3>Read more in History Explorer</h3><ul>${c.history.links.map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>`;
    }
    if (c.culture) h += `<h3>Culture</h3><p>${esc(c.culture)}</p>`;
    h += `<div class="we-facts">${fact('National holiday', esc(c.holiday), 'wide')}${fact('National symbol', esc(c.symbols), 'wide')}</div>`;
    return h;
  }
  if (tab === 'nature') {
    let h = '';
    if (c.nature) h += `<h3>Wildlife and wild places</h3><p>${esc(c.nature)}</p>`;
    if (c.heritage) h += c.heritage.length ? `<h3>UNESCO World Heritage sites</h3><ul>${c.heritage.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
      : `<h3>UNESCO World Heritage sites</h3><p>${esc(c.name)} has no sites on the World Heritage List yet.</p>`;
    return h;
  }
  if (tab === 'learn') {
    let h = '';
    if (c.vocab) h += `<h3>Words to know</h3><dl class="we-vocab">${c.vocab.map(([w, d]) => `<dt>${esc(w)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`;
    if (c.quiz) h += `<h3>Quick check</h3><p class="we-note" style="color:inherit">Practice only — this does not change your passport.</p><form class="we-quiz">${c.quiz.map((q, i) =>
      `<fieldset data-q="${i}"><legend>${esc(q.q)}</legend>${q.c.map((ch, j) => `<label><input type="radio" name="q${i}" value="${j}"> ${esc(ch)}</label>`).join('')}<p class="why" hidden></p></fieldset>`).join('')}</form>`;
    return h;
  }
  if (tab === 'sources') {
    const ids = c.sources || [];
    return `<p>Where these facts come from. Numbers can change when new counts come out.</p><ul class="we-src">${ids.map(id => {
      const s = sources[id]; if (!s) return '';
      return `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a> — ${esc(s.publisher)} <small>(${esc(s.license)})</small>${s.note ? `<br>${esc(s.note)}` : ''}</li>`;
    }).join('')}</ul><p class="we-note" style="color:inherit">Checked ${esc(c.checked || '2026-12-20')}.</p>`;
  }
  return '';
}

/** Small panel for places outside the finished region: only what the border data itself says. */
export function basicPanel(a, { regionReady }) {
  const status = a.type && a.type !== 'Sovereign country' && a.type !== 'Country' ? a.type : 'Country';
  const gov = a.sov && a.sov !== a.admin ? `<div class="we-fact wide"><b>Governed by</b><span>${esc(a.sov)}</span></div>` : '';
  return `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
    <p class="we-eyebrow">${esc(a.cont)}</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(a.name)}</h2><p>${esc(a.long !== a.name ? a.long : '')}</p></div></div></div>
    <div class="we-p-body"><div class="we-facts"><div class="we-fact"><b>Region</b><span>${esc(a.sub)}</span></div><div class="we-fact"><b>Status</b><span>${esc(status)}</span></div>${gov}</div>
    ${a.note ? `<p class="notice">${esc(a.note)}</p>` : ''}
    <p>This area does not have its own profile here${a.sov && a.sov !== a.admin ? `; it is covered as part of ${esc(a.sov)}` : ''}. The facts above come from the map data.</p>
    ${a.sovId ? `<p><button type="button" class="we-btn ghost" data-goto="${esc(a.sovId)}">Open ${esc(a.sov)} →</button></p>` : ''}
    ${a.relId ? `<p>Its status is disputed. You can read more in a nearby country’s profile.</p><p><button type="button" class="we-btn ghost" data-goto="${esc(a.relId)}">Open ${esc(a.relId[0].toUpperCase() + a.relId.slice(1))} →</button></p>` : ''}
    <div class="we-p-actions"><button type="button" class="we-btn" data-act="fly">Fly closer</button><button type="button" class="we-btn ghost" data-act="measure-from">Measure from here</button></div>
    <p class="we-note">Name and borders: Natural Earth (public domain).</p></div>`;
}
