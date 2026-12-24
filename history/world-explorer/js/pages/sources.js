// sources.html — every source and credit used by World Explorer, read from the data files.
import { esc, $, crumbs, fail } from '../pages.js';
import { ICON } from './icons.js';
import { OCEAN_SOURCE } from './oceans-data.js';

const main = $('#wp-main');
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });

// Credits for things that are not in data/sources.json
const EXTRA = [
  { id: 'resolve', title: 'Ecoregions 2017', publisher: 'RESOLVE; Dinerstein, E., et al. (2017), “An Ecoregion-Based Approach to Protecting Half the Terrestrial Realm,” BioScience 67(6), 534–545',
    url: 'https://ecoregions.appspot.com/', license: 'CC BY 4.0', note: 'Used for the biome map layer on the globe (file assets/textures/biomes.png). Changed from the original: drawn as a small picture, with easier biome names and our own colors.' },
  { id: 'koppen', title: 'Köppen-Geiger climate classification maps (1991–2020)', publisher: 'Beck, H. E., et al. (2023), “High-resolution (1 km) Köppen-Geiger maps for 1901–2099 based on constrained CMIP6 projections,” Scientific Data 10, 724',
    url: 'https://www.gloh2o.org/koppen/', license: 'CC BY 4.0', note: 'Used for the climate-zone map layer on the globe (file assets/textures/climate-koppen-1991-2020.png), showing the 1991–2020 period.' },
  { ...OCEAN_SOURCE }
];
const GROUPS = [
  ['Destination scenes', ['polyhaven', 'tilezen-terrain', 'osm-destinations']],
  ['Numbers about countries', ['wb-wdi', 'cia-wfb', 'cia-wfb-oceans', 'iso-4217']],
  ['Maps and pictures of Earth', ['ne', 'ne-hypso', 'ne-bathy', 'nasa-bmng', 'nasa-black-marble', 'nasa-bm-clouds', 'koppen', 'wiki-coords']],
  ['Heritage, history and borders', ['unesco-whl', 'icj-171']],
  ['Drawings and code', ['flag-icons', 'threejs']]
];
const FILES = { 'flag-icons': ['assets/flags/LICENSE-flag-icons.txt', 'flag-icons license file'], threejs: ['lib/THREE-LICENSE.txt', 'three.js license file'] };

function item(s) {
  const f = FILES[s.id];
  return `<li><b>${esc(s.title)}</b><span class="pub">${esc(s.publisher || '')}</span><span class="wp-lic">${esc(s.license || 'See source')}</span>
    ${s.note ? `<p>${esc(s.note)}</p>` : ''}<p>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}<span class="sr-only"> (opens a new tab)</span></a>` : ''}${f ? ` · <a href="${f[0]}">${f[1]}</a>` : ''}</p></li>`;
}

(async () => {
  let src, exp = null;
  try { src = await getJSON('data/sources.json'); } catch (e) { fail(main, 'The sources file could not be loaded.'); return; }
  try { exp = await getJSON('data/expeditions.json'); } catch { exp = null; }
  const all = { ...src.sources }; EXTRA.forEach(x => { all[x.id] = x; });
  Object.keys(src.sources).forEach(id => { all[id] = { id, ...src.sources[id] }; });
  const used = new Set(GROUPS.flatMap(g => g[1]));
  const others = Object.keys(all).filter(id => !used.has(id));
  const groups = [...GROUPS, ...(others.length ? [['Other sources', others]] : [])];
  const expSrc = exp && exp.sources ? Object.entries(exp.sources) : [];

  const card = (icon, title, body, id = '') => `<section class="wp-card wp-section"${id ? ` id="${id}"` : ''} aria-labelledby="h-${title.toLowerCase().replace(/[^a-z]+/g, '-')}"><div class="wp-card-head"><span class="wp-ico">${ICON[icon]}</span><h2 id="h-${title.toLowerCase().replace(/[^a-z]+/g, '-')}">${esc(title)}</h2></div>${body}</section>`;
  main.innerHTML = `<div class="wp-wrap">${crumbs([['World Explorer', 'index.html'], ['Sources & credits']])}
    <section class="wp-card" aria-labelledby="wp-name"><p class="wp-eyebrow">World Explorer</p><h1 id="wp-name" style="font-size:clamp(2rem,5vw,3rem)">Sources &amp; credits</h1>
      <p class="wp-lead">Every fact, map and picture in World Explorer comes from a source you can check. This page lists them all, with the license that lets us use each one.</p>
      <p class="wp-small">Source list last checked ${esc(src.checked)}.</p>
      <div class="wp-actions"><a class="wp-btn" href="index.html">${ICON.globe} Back to the globe</a><a class="wp-btn ghost" href="#dating">How numbers are dated</a><button type="button" class="wp-btn ghost" data-act="print">${ICON.print} Print</button></div></section>
    ${card('scroll', 'How numbers are dated', `<ol class="wp-steps">
      <li><strong>Every number has a year.</strong> When you see <span class="wp-example">34,576,665 <span class="wp-yr">2025</span></span>, the gold tag tells you the year that number describes — not the day we copied it.</li>
      <li><strong>Different numbers can have different years.</strong> A country’s population might be a 2025 estimate while its area is a 2024 value. Each source publishes on its own schedule.</li>
      <li><strong>Recent numbers are estimates.</strong> Nobody counts every person every year. The World Bank and other groups make careful estimates, and they sometimes change them later when better counts arrive.</li>
      <li><strong>Totals are sums we work out.</strong> On continent pages, totals add up the countries listed there, and we say which years went into the sum. “People per km²” is sometimes worked out by dividing population by area; the page says so when it is.</li>
      <li><strong>Some facts have no year.</strong> Mountain heights, coastline lengths and ocean depths come from the final edition of the CIA World Factbook, which retired in 2026. We label these “Factbook, final edition.”</li>
      <li><strong>“Checked” dates</strong> at the bottom of each country tell you the day we last compared our facts with the sources.</li></ol>`, 'dating')}
    ${groups.map(([t, ids]) => card(t.startsWith('Numbers') ? 'facts' : t.startsWith('Maps') ? 'globe' : t.startsWith('Heritage') ? 'leaf' : 'source', t,
      `<ul class="wp-srcgrid">${ids.filter(id => all[id]).map(id => item({ id, ...all[id] })).join('')}</ul>`)).join('')}
    ${expSrc.length ? card('book', 'Expedition routes', `<p>The explorers’ routes on the globe are drawn from these sources.${exp.note ? ' ' + esc(exp.note) : ''}</p>
      <ul class="wp-srcgrid">${expSrc.map(([id, s]) => item({ id, title: s.name || s.title || id, publisher: s.publisher || '', license: s.license || 'Facts only (retold in our own words)', note: s.note || '', url: s.url })).join('')}</ul>`) : ''}
    ${card('star', 'Thank you', `<p>World Explorer is a free classroom tool. Thank you to NASA, Natural Earth, the World Bank, UNESCO, the CIA World Factbook team, the authors of flag-icons and three.js, and the climate scientists who share their maps. All descriptions in World Explorer are written in our own words for students.</p>`)}
  </div>`;
  main.querySelector('[data-act=print]').addEventListener('click', () => window.print());
})();
