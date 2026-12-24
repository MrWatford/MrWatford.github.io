// U.S. Explorer — compare two states (compare.html?a=alabama&b=georgia). Printable.
import { loadAll, loadJSON, esc, fmt, el, albers, dateText } from './usa-map.js';

const $ = s => document.querySelector(s);
const D2R = Math.PI / 180;
export const miles = (a, b) => { const dLat = (b[1] - a[1]) * D2R, dLon = (b[0] - a[0]) * D2R; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * D2R) * Math.cos(b[1] * D2R) * Math.sin(dLon / 2) ** 2; return 2 * 3958.8 * Math.asin(Math.sqrt(h)); };

loadAll().then(async data => {
  const sources = await loadJSON('sources.json');
  const q = new URLSearchParams(location.search);
  let A = data.byId[q.get('a')] && !data.byId[q.get('a')].isDC ? q.get('a') : 'alabama';
  let B = data.byId[q.get('b')] && !data.byId[q.get('b')].isDC ? q.get('b') : (A === 'georgia' ? 'alabama' : 'georgia');
  const opts = sel => data.states.map(s => `<option value="${s.id}"${s.id === sel ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  const go = () => { history.replaceState(null, '', `compare.html?a=${A}&b=${B}`); draw(); };
  $('#cp-a').addEventListener('change', e => { A = e.target.value; go(); });
  $('#cp-b').addEventListener('change', e => { B = e.target.value; go(); });
  $('#cp-swap').addEventListener('click', () => { [A, B] = [B, A]; go(); });
  $('#cp-print').addEventListener('click', () => print());
  const parksOf = s => data.parks.filter(p => p.states.includes(s.id)).length;
  const dens = s => s.pop2020 / s.area.landSqMi;

  function shapes(a, b) {
    // Each state on its own Albers equal-area projection, all at one scale: equal areas look equal.
    const host = $('#cp-shapes'); host.innerHTML = '';
    const geo = id => data.geo.states.find(s => s.id === id);
    const proj = st => {
      let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
      st.p.forEach(pl => { const r = pl[0]; for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } });
      if (st.id === 'alaska') { x0 = -170; x1 = -130; }
      const cy = (y0 + y1) / 2, P = albers((x0 + x1) / 2, cy, cy - 3, cy + 3);
      return st.p.map(pl => pl.map(r => { const o = []; for (let i = 0; i < r.length; i += 2) o.push(P(r[i], r[i + 1])); return o; }));
    };
    const sets = [a, b].map(s => ({ s, rings: proj(geo(s.id)) }));
    sets.forEach(o => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; o.rings.forEach(pl => pl[0].forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); })); o.box = [x0, y0, x1, y1]; });
    const W = sets.reduce((m, o) => m + (o.box[2] - o.box[0]), 0) * 1.12, H = Math.max(...sets.map(o => o.box[3] - o.box[1])) * 1.1, TOP = H / 7; // TOP = room for the names
    const svg = el('svg', { viewBox: `0 0 ${W} ${H + TOP}`, role: 'img', 'aria-label': `${a.name} and ${b.name} drawn at the same scale` }, host);
    let x = W * 0.03;
    sets.forEach((o, i) => {
      const dx = x - o.box[0], dy = H - (H - (o.box[3] - o.box[1])) / 2 - o.box[3] + TOP;
      const d = o.rings.map(pl => pl.map(r => 'M' + r.map(([px, py]) => (px + dx).toFixed(2) + ' ' + (py + dy).toFixed(2)).join('L') + 'Z').join('')).join('');
      el('path', { d, fill: i ? '#5b84c4' : '#c9a24f', stroke: '#2a1c04', 'stroke-width': W / 600, 'fill-rule': 'evenodd' }, svg);
      const t = el('text', { x: x + (o.box[2] - o.box[0]) / 2, y: H / 12, 'text-anchor': 'middle', 'font-size': H / 14, 'font-weight': 800, fill: 'currentColor' }, svg); t.textContent = o.s.name;
      x += (o.box[2] - o.box[0]) + W * 0.06;
    });
    const big = a.area.totalSqMi >= b.area.totalSqMi ? a : b, small = big === a ? b : a, r = big.area.totalSqMi / small.area.totalSqMi;
    $('#cp-ratio').textContent = r < 1.05 ? `${a.name} and ${b.name} are almost the same size.` : `${big.name} is about ${r < 10 ? r.toFixed(1) : Math.round(r)} times as big as ${small.name} in total area (Census Bureau, 2010 measurements).`;
  }

  function draw() {
    const a = data.byId[A], b = data.byId[B];
    $('#cp-a').innerHTML = opts(A); $('#cp-b').innerHTML = opts(B);
    $('#cp-title').textContent = `${a.name} and ${b.name}`;
    document.title = `${a.name} vs. ${b.name} · Compare · U.S. Explorer`;
    shapes(a, b);
    const rows = [
      ['Capital', s => esc(s.capital.name), 'ne-places'],
      ['Largest city (2024 est.)', s => `${esc(s.largestCity.name)} <small>${fmt(s.largestCity.pop)}</small>`, 'census-v2024-cities'],
      ['Population, 2020 Census', s => fmt(s.pop2020), 'census-2020'],
      ['Population, July 2024 estimate', s => fmt(s.pop2024), 'census-v2024'],
      ['Total area', s => `${fmt(s.area.totalSqMi)} sq mi <small>${fmt(s.area.totalKm2)} km²</small>`, 'census-area-2010'],
      ['Water area', s => `${fmt(s.area.waterSqMi)} sq mi`, 'census-area-2010'],
      ['People per square mile of land (2020)', s => fmt(Math.round(dens(s))), 'census-2020'],
      ['Became a state', s => `${dateText(s.admitted)} <small>${s.order}${['th', 'st', 'nd', 'rd'][s.order % 10 > 3 || [11, 12, 13].includes(s.order % 100) ? 0 : s.order % 10]} state</small>`, 'nara-admission'],
      ['Census region', s => `${esc(s.region)} <small>${esc(s.division)}</small>`, 'census-v2024'],
      ['Highest point', s => `${esc(s.highest.name)} <small>${fmt(s.highest.ft)} ft</small>`, 'usgs-high'],
      ['Main climate zone', s => s.climate && s.climate[0] ? `${esc(s.climate[0].name)} <small>${s.climate[0].code}, about ${s.climate[0].share}% of the land</small>` : '—', 'koppen-beck-2023'],
      ['National parks', s => String(parksOf(s)), 'nps-parks'],
      ['State bird', s => esc(s.bird), 'state-symbols']
    ];
    const src = k => (sources.sources[k] || {}).publisher || k;
    $('#cp-table').innerHTML = `<caption class="sr-only">${esc(a.name)} compared with ${esc(b.name)}</caption><thead><tr><th scope="col">Fact</th><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th><th scope="col" class="cp-s">Source</th></tr></thead><tbody>` +
      rows.map(([h, f, k]) => `<tr><th scope="row">${h}</th><td>${f(a)}</td><td>${f(b)}</td><td class="cp-s">${esc(src(k))}</td></tr>`).join('') +
      `<tr><th scope="row">Distance between capitals</th><td colspan="2">About ${fmt(Math.round(miles([a.capital.lon, a.capital.lat], [b.capital.lon, b.capital.lat])))} miles in a straight line (great-circle distance, not driving distance)</td><td class="cp-s">Calculated from capital coordinates (Natural Earth)</td></tr></tbody>`;
    const bar = (label, va, vb, unit, note) => {
      const m = Math.max(va, vb) || 1;
      return `<div class="cp-bar"><h3>${label}</h3>${[[a, va, '#c9a24f'], [b, vb, '#5b84c4']].map(([s, v, c]) => `<div class="row"><span class="n">${esc(s.name)}</span><span class="track"><i style="width:${(v / m * 100).toFixed(1)}%;background:${c}"></i></span><span class="v">${fmt(Math.round(v))} ${unit}</span></div>`).join('')}<p class="sp-note">${note}</p></div>`;
    };
    $('#cp-bars').innerHTML = bar('Population (2020 Census)', a.pop2020, b.pop2020, 'people', 'Both bars start at zero and share one scale.') +
      bar('Total area', a.area.totalSqMi, b.area.totalSqMi, 'sq mi', 'Land plus water, Census Bureau 2010 measurements.') +
      bar('People per square mile of land', dens(a), dens(b), 'per sq mi', '2020 population divided by land area — an average for the whole state.') +
      bar('Highest point', a.highest.ft, b.highest.ft, 'ft', 'Feet above sea level (USGS).');
    $('#cp-links').innerHTML = `<a href="state.html?id=${a.id}">${esc(a.name)}</a> and <a href="state.html?id=${b.id}">${esc(b.name)}</a>`;
    const keys = ['census-2020', 'census-v2024', 'census-v2024-cities', 'census-area-2010', 'usgs-high', 'nara-admission', 'koppen-beck-2023', 'nps-parks', 'state-symbols', 'ne-places', 'ne-usa'];
    $('#cp-src').innerHTML = keys.map(k => sources.sources[k]).filter(Boolean).map(x => `<li><a href="${esc(x.url)}">${esc(x.title)}</a> — ${esc(x.publisher)}.</li>`).join('');
  }
  draw();
}).catch(e => { console.error(e); $('#cp-title').textContent = 'Sorry — the comparison could not load.'; });
