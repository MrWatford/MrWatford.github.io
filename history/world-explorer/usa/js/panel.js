// U.S. Explorer — state profile pieces shared by the map panel and the printable profile page.
import { esc, fmt, dateText, ordinal } from './usa-map.js';

export function flagImg(s, base = '') {
  return s.flag
    ? `<img src="${base}assets/flags/${esc(s.flag)}" alt="Flag of ${esc(s.name)}" loading="lazy" decoding="async">`
    : `<span class="ux-flag-missing">${esc(s.name)}<br>(flag not shown)</span>`;
}

export function factsGrid(s) {
  if (s.isDC) return `<div class="ux-facts">
    <div class="ux-fact"><small>2020 Census</small><b>${fmt(s.pop2020)}</b></div>
    <div class="ux-fact"><small>2024 estimate</small><b>${fmt(s.pop2024)}</b></div>
    <div class="ux-fact"><small>Area</small><b>${fmt(s.area.totalSqMi)} sq mi</b><em>${fmt(s.area.totalKm2)} km²</em></div>
    <div class="ux-fact"><small>Highest point</small><b>${esc(s.highest.name)}</b><em>${fmt(s.highest.ft)} ft (${fmt(s.highest.m)} m)</em></div></div>`;
  return `<div class="ux-facts">
    <div class="ux-fact"><small>Capital</small><b>${esc(s.capital.name)}</b></div>
    <div class="ux-fact"><small>Largest city</small><b>${esc(s.largestCity.name)}</b><em>${fmt(s.largestCity.pop)} (2024 est.)</em></div>
    <div class="ux-fact"><small>Population, 2020 Census</small><b>${fmt(s.pop2020)}</b></div>
    <div class="ux-fact"><small>2024 estimate</small><b>${fmt(s.pop2024)}</b></div>
    <div class="ux-fact"><small>Total area</small><b>${fmt(s.area.totalSqMi)} sq mi</b><em>${fmt(s.area.totalKm2)} km²</em></div>
    <div class="ux-fact"><small>Land area</small><b>${fmt(s.area.landSqMi)} sq mi</b><em>${fmt(s.area.landKm2)} km²</em></div>
    <div class="ux-fact"><small>Statehood</small><b>${dateText(s.admitted)}</b><em>${ordinal(s.order)} state</em></div>
    <div class="ux-fact"><small>Census region</small><b>${esc(s.region)}</b><em>${esc(s.division)}</em></div>
    <div class="ux-fact" style="grid-column:1/-1"><small>Highest point</small><b>${esc(s.highest.name)}</b><em>${fmt(s.highest.ft)} ft (${fmt(s.highest.m)} m) above sea level</em></div>
  </div>`;
}

export function symbols(s) {
  return `<dl class="ux-sym">${s.nickname ? `<dt>Nickname</dt><dd>${esc(s.nickname)}</dd>` : ''}<dt>Bird</dt><dd>${esc(s.bird)}</dd><dt>Flower</dt><dd>${esc(s.flower)}</dd><dt>Tree</dt><dd>${esc(s.tree)}</dd></dl>`;
}

export function parksOf(s, parks) { return parks.filter(p => p.states.includes(s.id)); }

export function panelHTML(s, parks) {
  const ps = parksOf(s, parks);
  return `<button type="button" class="ux-close" data-close aria-label="Close">×</button>
  <div class="ux-p-head">${flagImg(s)}<div><h2 id="ux-p-name">${esc(s.name)}</h2><p>${s.isDC ? 'The nation’s capital (not a state)' : esc(s.nickname) + ' · ' + esc(s.postal)}</p></div></div>
  ${s.summary ? `<p>${esc(s.summary)}</p>` : ''}
  ${factsGrid(s)}
  <h3>State symbols</h3>${symbols(s)}
  ${s.curiosities && s.curiosities.length ? `<h3>Did you know?</h3><ul class="cur">${s.curiosities.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
  ${ps.length ? `<h3>National parks (${ps.length})</h3><ul class="cur">${ps.map(p => `<li>${esc(p.name)} <small>(${p.year})</small></li>`).join('')}</ul>` : (s.isDC ? '' : '<h3>National parks</h3><p class="ux-src" style="margin:0">No national park (the “National Park” kind) in this state yet. Many states have other National Park Service sites.</p>')}
  <div class="ux-p-actions">${s.isDC ? '' : `<a class="ux-btn" href="state.html?id=${esc(s.id)}">Full profile</a>`}${s.id === 'alabama' ? '<a class="ux-btn ghost" href="alabama.html">Alabama &amp; Mobile →</a>' : ''}</div>
  <p class="ux-src">Sources: U.S. Census Bureau (2020 Census, Vintage 2024 estimates, area), USGS (highest point), state symbol laws, National Park Service. See data/sources.json.</p>`;
}

// three quiz questions: one hand-written + two built from the facts
export function quizFor(s, all) {
  const others = all.filter(o => o.id !== s.id);
  const pick = (vals, right) => { const set = new Set([right]); const out = [right]; for (const v of vals) { if (out.length >= 4) break; if (!set.has(v)) { set.add(v); out.push(v); } } return out; };
  const mix = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (i * 7 + s.order) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const q = [];
  const near = others.slice().sort((a, b) => Math.abs(a.capital.lat - s.capital.lat) + Math.abs(a.capital.lon - s.capital.lon) - (Math.abs(b.capital.lat - s.capital.lat) + Math.abs(b.capital.lon - s.capital.lon)));
  const capC = mix(pick(near.map(o => o.capital.name), s.capital.name));
  q.push({ q: `What is the capital of ${s.name}?`, c: capC, a: capC.indexOf(s.capital.name), why: `${s.capital.name} is the capital of ${s.name}.` });
  const yr = s.admitted.slice(0, 4);
  const byYear = others.map(o => o.admitted.slice(0, 4)).filter(y => y !== yr).sort((a, b) => Math.abs(a - yr) - Math.abs(b - yr));
  const yC = mix(pick([...new Set(byYear)].filter(y => Math.abs(y - yr) >= 3), yr));
  q.push({ q: `In what year did ${s.name} become a state?`, c: yC, a: yC.indexOf(yr), why: `${s.name} became the ${ordinal(s.order)} state on ${dateText(s.admitted)}.` });
  const hiC = mix(pick(near.map(o => o.highest.name), s.highest.name));
  q.push({ q: `What is the highest point in ${s.name}?`, c: hiC, a: hiC.indexOf(s.highest.name), why: `${s.highest.name} rises ${s.highest.ft.toLocaleString("en-US")} feet above sea level (USGS).` });
  return (s.quiz || []).slice(0, 1).concat(q);
}
