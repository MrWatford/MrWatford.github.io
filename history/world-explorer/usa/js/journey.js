// U.S. Explorer — Journey Planner: straight-line (great-circle) distances between real places. Not driving directions.
import { loadAll, drawMap, esc, fmt, el } from './usa-map.js';

const $ = s => document.querySelector(s);
const D2R = Math.PI / 180, R_MI = 3958.8;
const miles = (a, b) => { const dLat = (b.lat - a.lat) * D2R, dLon = (b.lon - a.lon) * D2R; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * D2R) * Math.cos(b.lat * D2R) * Math.sin(dLon / 2) ** 2; return 2 * R_MI * Math.asin(Math.sqrt(h)); };

loadAll().then(data => {
  // places: capitals (Natural Earth coordinates), national parks (NPS), Mobile (our home city)
  const P = [];
  data.states.forEach(s => P.push({ key: `${s.capital.name}, ${s.name} (capital)`, lat: s.capital.lat, lon: s.capital.lon, sid: s.id, kind: 'capital', state: s.id }));
  data.parks.filter(p => p.states.length).forEach(p => P.push({ key: `${p.full} (${p.where})`, lat: p.lat, lon: p.lon, sid: p.states[0], kind: 'park' }));
  P.push({ key: 'Mobile, Alabama (our city)', lat: 30.694, lon: -88.043, sid: 'alabama', kind: 'city' });
  const dc = data.byId['district-of-columbia'];
  P.push({ key: 'Washington, D.C. (nation’s capital)', lat: dc.lat, lon: dc.lon, sid: null, kind: 'city' });
  $('#jp-places').innerHTML = P.map(p => `<option value="${esc(p.key)}"></option>`).join('');
  const find = k => P.find(p => p.key.toLowerCase() === k.trim().toLowerCase()) || P.find(p => p.key.toLowerCase().startsWith(k.trim().toLowerCase()));

  const map = drawMap($('#jp-map'), data, { layout: 'true', labels: true, focusable: false, title: 'Map of your journey' });
  const g = el('g', null, map.gPins);
  let route = [P.find(p => p.kind === 'city')];

  const CHAL = [
    { id: 'gulf', text: 'Start in Mobile and visit 3 other Gulf Coast state capitals (Texas, Louisiana, Mississippi or Florida) in under 1,200 miles.',
      check: r => r[0] && r[0].key.startsWith('Mobile') && r.filter(p => p.kind === 'capital' && ['texas', 'louisiana', 'mississippi', 'florida'].includes(p.state)).length >= 3 && total(r) < 1200 },
    { id: 'parks', text: 'Visit 4 national parks in a row with less than 1,000 miles of travel between them.',
      check: r => { for (let i = 0; i + 3 < r.length; i++) { const s = r.slice(i, i + 4); if (s.every(p => p.kind === 'park') && total(s) < 1000) return true; } return false; } },
    { id: 'coast', text: 'Make a route that touches both an Atlantic state capital and a Pacific state capital. How far is it straight across?',
      check: r => r.some(p => p.kind === 'capital' && ['maine', 'massachusetts', 'rhode-island', 'connecticut', 'new-york', 'new-jersey', 'delaware', 'maryland', 'virginia', 'north-carolina', 'south-carolina', 'georgia', 'florida', 'new-hampshire'].includes(p.state)) && r.some(p => p.kind === 'capital' && ['california', 'oregon', 'washington', 'alaska', 'hawaii'].includes(p.state)) }
  ];
  const total = r => r.slice(1).reduce((t, p, i) => t + miles(r[i], p), 0);

  function draw() {
    g.innerHTML = '';
    const pts = route.map(p => map.point(p.lon, p.lat));
    if (pts.length > 1) el('path', { d: 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L'), class: 'ut-route' }, g);
    pts.forEach((q, i) => { el('circle', { cx: q[0], cy: q[1], class: 'ut-stop' }, g); el('text', { x: q[0], y: q[1] + 3.5 * (map.svg.viewBox.baseVal.width / map.svg.clientWidth || 1), class: 'ut-stopn' }, g).textContent = i + 1; });
    $('#jp-legs').innerHTML = route.map((p, i) => `<li><b>${i + 1}. ${esc(p.key)}</b>${i ? `<span class="mi">${fmt(Math.round(miles(route[i - 1], p)))} mi · ${fmt(Math.round(miles(route[i - 1], p) * 1.609344))} km</span>` : '<span class="mi">start</span>'}<button type="button" class="ux-btn ghost" data-up="${i}" aria-label="Move ${esc(p.key)} up" ${i ? '' : 'disabled'}>↑</button><button type="button" class="ux-btn ghost" data-del="${i}" aria-label="Remove ${esc(p.key)}">✕</button></li>`).join('');
    const t = total(route);
    $('#jp-total').textContent = route.length > 1 ? `Total: about ${fmt(Math.round(t))} miles (${fmt(Math.round(t * 1.609344))} km) in straight lines, ${route.length - 1} leg${route.length > 2 ? 's' : ''}.` : 'Add a second stop to measure a distance.';
    $('#jp-chal').innerHTML = CHAL.map(c => `<div class="ex-stop"><p>${c.check(route) ? '✅' : '⬜'} ${esc(c.text)}</p></div>`).join('');
    if (route.length) { const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]); if (route.length > 1) map.focusBox([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 0.25); }
  }
  const add = () => { const p = find($('#jp-add').value); if (!p) { $('#jp-total').textContent = 'Choose a place from the list.'; return; } if (route.length >= 12) { $('#jp-total').textContent = 'Twelve stops is the most for one plan.'; return; } route.push(p); $('#jp-add').value = ''; draw(); };
  $('#jp-add-btn').addEventListener('click', add);
  $('#jp-add').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  $('#jp-legs').addEventListener('click', e => {
    const d = e.target.closest('[data-del]'), u = e.target.closest('[data-up]');
    if (d) { route.splice(+d.dataset.del, 1); draw(); }
    if (u) { const i = +u.dataset.up; [route[i - 1], route[i]] = [route[i], route[i - 1]]; draw(); }
  });
  $('#jp-clear').addEventListener('click', () => { route = []; draw(); map.home(); });
  $('#jp-print').addEventListener('click', () => print());
  draw();
}).catch(e => { console.error(e); $('#jp-total').textContent = 'Sorry — the planner could not load.'; });
