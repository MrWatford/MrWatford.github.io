// Flatten the Globe — map projections and map scale.
import { loadCountries, loadGeo, askChoice, shuffle, pick, esc, reducedMotion, Sound, QUIT } from '../academy.js?v=3';
import { distanceKm, greatCircle } from '../../js/geo.js';

const ROUNDS = 8, D = Math.PI / 180, nf = n => Math.round(n).toLocaleString('en-US');
// Equal Earth projection (Šavrič, Patterson and Jenny, 2018) and Mercator, both scaled to a width of 2.
const A1 = 1.340264, A2 = -.081106, A3 = .000893, A4 = .003796, R3 = Math.sqrt(3);
export function equalEarth(lon, lat) { const t = Math.asin(R3 / 2 * Math.sin(lat * D)), t2 = t * t, t6 = t2 * t2 * t2; return [2 * R3 * lon * D * Math.cos(t) / (3 * (9 * A4 * t6 * t2 + 7 * A3 * t6 + 3 * A2 * t2 + A1)), t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2))]; }
const EE = equalEarth(180, 0)[0];
const ee = (lon, lat) => { const [x, y] = equalEarth(lon, lat); return [x / EE, y / EE]; };
const mc = (lon, lat) => { const p = Math.max(-80, Math.min(83.5, lat)) * D; return [lon / 180, Math.log(Math.tan(Math.PI / 4 + p / 2)) / Math.PI]; };

function prep(geo) { return geo.map(c => ({ id: c.id, rings: c.p.flatMap(poly => poly.map(r => { const n = r.length / 2, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const m = mc(r[2 * i], r[2 * i + 1]), e = ee(r[2 * i], r[2 * i + 1]); a.set([m[0], m[1], e[0], e[1]], i * 4); } return a; })) })); }
function world(cv, shapes, k, lit = {}, outline = true) {
  const dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = Math.max(80, r.width), h = Math.max(50, r.height), g = cv.getContext('2d'); if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); const mix = (a, b) => a + (b - a) * k, top = mix(mc(0, 83.5)[1], ee(0, 90)[1]), bot = mix(mc(0, -62)[1], ee(0, -90)[1]), s = Math.min(w / 2, h / (top - bot)) * .97, ox = w / 2, oy = h / 2 + (top + bot) / 2 * s;
  const P = (lon, lat) => { const m = mc(lon, lat), e = ee(lon, lat); return [ox + mix(m[0], e[0]) * s, oy - mix(m[1], e[1]) * s]; };
  const edge = () => { g.beginPath(); for (let a = -90; a <= 90; a += 3) { const p = P(-180, a); a > -90 ? g.lineTo(...p) : g.moveTo(...p); } for (let a = 90; a >= -90; a -= 3) g.lineTo(...P(180, a)); g.closePath(); };
  g.save(); edge(); const sea = g.createLinearGradient(0, 0, 0, h); sea.addColorStop(0, '#2e6f93'); sea.addColorStop(1, '#17455f'); g.fillStyle = sea; g.fill(); g.clip();
  g.strokeStyle = 'rgba(255,248,225,.2)'; g.lineWidth = 1; for (let lat = -60; lat <= 75; lat += 15) { g.beginPath(); for (let lon = -180; lon <= 180; lon += 6) { const p = P(lon, lat); lon > -180 ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); } for (let lon = -180; lon <= 180; lon += 30) { g.beginPath(); for (let lat = -90; lat <= 90; lat += 5) { const p = P(lon, lat); lat > -90 ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
  const trace = c => { g.beginPath(); c.rings.forEach(a => { for (let i = 0; i < a.length; i += 4) { const x = ox + mix(a[i], a[i + 2]) * s, y = oy - mix(a[i + 1], a[i + 3]) * s; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }); };
  shapes.forEach(c => { if (lit[c.id]) return; trace(c); g.fillStyle = '#a9b98a'; g.fill('evenodd'); g.strokeStyle = 'rgba(40,60,40,.5)'; g.lineWidth = .5; g.stroke(); });
  shapes.forEach(c => { if (!lit[c.id]) return; trace(c); g.fillStyle = lit[c.id]; g.fill('evenodd'); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); }); g.restore();
  if (outline) { edge(); g.strokeStyle = '#e9c46f'; g.lineWidth = 2; g.stroke(); }
}
function globe(cv, geo) {
  const dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = Math.max(80, r.width), h = Math.max(50, r.height), g = cv.getContext('2d'); cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); const q = Math.min(w, h) * .47, cx = w / 2, cy = h / 2, a0 = 18 * D, l0 = -40;
  const P = (lon, lat) => { const l = (lon - l0) * D, a = lat * D, z = Math.sin(a0) * Math.sin(a) + Math.cos(a0) * Math.cos(a) * Math.cos(l), x = Math.cos(a) * Math.sin(l), y = Math.cos(a0) * Math.sin(a) - Math.sin(a0) * Math.cos(a) * Math.cos(l), k = z < 0 ? 1 / Math.hypot(x, y) : 1; return [cx + x * k * q, cy - y * k * q, z]; };
  const gr = g.createRadialGradient(cx - q * .4, cy - q * .4, q * .1, cx, cy, q); gr.addColorStop(0, '#4b9cc6'); gr.addColorStop(1, '#123a55'); g.beginPath(); g.arc(cx, cy, q, 0, 7); g.fillStyle = gr; g.fill(); g.save(); g.clip();
  geo.forEach(c => c.p.forEach(poly => { const R = poly[0]; let vis = false; g.beginPath(); for (let i = 0; i < R.length; i += 2) { const p = P(R[i], R[i + 1]); if (p[2] > 0) vis = true; i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } if (vis) { g.closePath(); g.fillStyle = '#a9b98a'; g.fill(); g.strokeStyle = 'rgba(40,60,40,.5)'; g.lineWidth = .5; g.stroke(); } }));
  const sh = g.createRadialGradient(cx - q * .35, cy - q * .4, q * .3, cx, cy, q * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = sh; g.fillRect(0, 0, w, h); g.restore(); g.beginPath(); g.arc(cx, cy, q, 0, 7); g.strokeStyle = '#e9c46f'; g.lineWidth = 2; g.stroke();
}
/** Small-area map (distances from its center are true), two cities, a scale bar, and bars laid between the cities. */
function local(cv, geo, a, b, bar, laid) {
  const dpr = Math.min(2, devicePixelRatio || 1), r = cv.getBoundingClientRect(), w = Math.max(100, r.width), h = Math.max(80, r.height), g = cv.getContext('2d'); cv.width = w * dpr; cv.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); const m = greatCircle(a, b, 2)[1], dist = distanceKm(a, b), s = Math.min(w * .72, h * .62) / dist, sa = Math.sin(m.lat * D), ca = Math.cos(m.lat * D);
  const P = (lon, lat) => { const l = (lon - m.lon) * D, p = lat * D, c = Math.acos(Math.max(-1, Math.min(1, sa * Math.sin(p) + ca * Math.cos(p) * Math.cos(l)))), k = (c ? c / Math.sin(c) : 1) * 6371 * s; return [w / 2 + k * Math.cos(p) * Math.sin(l), h / 2 - k * (ca * Math.sin(p) - sa * Math.cos(p) * Math.cos(l)), c]; };
  const sea = g.createLinearGradient(0, 0, 0, h); sea.addColorStop(0, '#4f9cc0'); sea.addColorStop(1, '#2f7598'); g.fillStyle = sea; g.fillRect(0, 0, w, h); const tint = ['#dcd9a4', '#c6d39b', '#e4cf9d', '#cfdcb0', '#dccfae'];
  geo.forEach((c, i) => { let L = c.bb[0], Rr = c.bb[2]; const near = Math.abs(((c.lx - m.lon + 540) % 360) - 180) < 75 && Math.abs(c.ly - m.lat) < 65; if (!near && c.id !== 'russia') return; g.beginPath(); c.p.forEach(poly => poly.forEach(q => { let on = false; for (let j = 0; j < q.length; j += 2) { const p = P(q[j], q[j + 1]); if (p[2] > 1.9) continue; on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } if (on) g.closePath(); })); g.fillStyle = tint[i % 5]; g.fill('evenodd'); g.strokeStyle = '#8a7a4e'; g.lineWidth = 1; g.stroke(); });
  const A = P(a.lon, a.lat), B = P(b.lon, b.lat), ux = (B[0] - A[0]) / Math.hypot(B[0] - A[0], B[1] - A[1]), uy = (B[1] - A[1]) / Math.hypot(B[0] - A[0], B[1] - A[1]), len = bar * s; g.setLineDash([6, 6]); g.strokeStyle = '#7a2d1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < laid; i++) { g.strokeStyle = i % 2 ? '#fffdf4' : '#1f2937'; g.lineWidth = 11; g.lineCap = 'butt'; g.beginPath(); g.moveTo(A[0] + ux * len * i, A[1] + uy * len * i); g.lineTo(A[0] + ux * len * (i + 1), A[1] + uy * len * (i + 1)); g.stroke(); g.strokeStyle = '#1f2937'; g.lineWidth = 1; }
  [[A, a.name], [B, b.name]].forEach(([p, n]) => { g.beginPath(); g.arc(p[0], p[1], 8, 0, 7); g.fillStyle = '#d9402f'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(); g.font = '800 15px "Nunito Sans",system-ui,sans-serif'; const tw = g.measureText(n).width + 14, x = Math.max(4, Math.min(w - tw - 4, p[0] - tw / 2)), y = p[1] > h / 2 ? p[1] + 14 : p[1] - 40; g.fillStyle = 'rgba(255,252,240,.94)'; g.beginPath(); g.roundRect(x, y, tw, 25, 7); g.fill(); g.fillStyle = '#2b2110'; g.fillText(n, x + 7, y + 18); });
  g.fillStyle = 'rgba(255,252,240,.95)'; g.beginPath(); g.roundRect(12, h - 58, len + 36, 46, 9); g.fill(); g.strokeStyle = '#1f2937'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, h - 32); g.lineTo(30, h - 24); g.lineTo(30 + len, h - 24); g.lineTo(30 + len, h - 32); g.stroke(); g.fillStyle = '#1f2937'; g.font = '800 14px "Nunito Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.fillText(`${nf(bar)} km`, 30 + len / 2, h - 37); g.textAlign = 'left';
}
const JOBS = [
  ['You are a sailor. You want one straight line that keeps the same compass direction.', 'merc', 'On a Mercator map, a straight line keeps one compass direction. That is why sailors used it.'],
  ['You want to compare the true sizes of countries.', 'equal', 'The Equal Earth map shows land areas at their true relative size.'],
  ['You want to see Earth with its real shape, with nothing stretched.', 'globe', 'Only a globe shows the round Earth without stretching it.'],
  ['You are making a map that shows how much land is forest. Sizes must be fair.', 'equal', 'Use an equal-area map. It keeps sizes fair.'],
  ['You want to show a class how places near the North Pole fit together.', 'globe', 'A flat world map pulls the pole apart. A globe keeps it together.']
];
const SCALES = [['You are hiking and need every trail and stream.', 'big'], ['You want to see all the continents at once.', 'small'], ['You want to walk from the library to the park.', 'big'], ['You want to follow a flight across the ocean.', 'small']];

export default {
  intro: 'Try to flatten an orange peel. It tears or stretches! Flat maps have the same problem. Find out what each map stretches, and how to measure with a map scale.',
  howTo: ['Look closely at the map.', 'Think: is something stretched? What does the scale bar say?', 'Answer, then watch the map change.'],
  levels: { easy: 'Which country is really bigger? Which map is best?', medium: 'Add measuring with a scale bar.', hard: 'Trickier sizes, longer trips, and large or small scale.' },
  continent: false,
  passText: 'Get at least 6 of 8 right on Medium or Hard.',
  async load() { const [countries, geo] = await Promise.all([loadCountries(), loadGeo()]), g = geo.countries.filter(c => c.p && c.p.length && c.bb); return { countries, geo: g, shapes: prep(g.filter(c => c.id !== 'antarctica')) }; },
  async play(ctx) {
    const lvl = ctx.level, { countries, geo, shapes } = ctx.data, G = Object.fromEntries(geo.map(c => [c.id, c])), C1 = '#f2b632', C2 = '#e2574c';
    ctx.stage.innerHTML = `<div class="fg"><div class="ac-panel fg-ask"><p class="ac-q-prompt" aria-live="polite"></p></div><div class="fg-view"></div><div id="fg-q"></div><div class="ac-fb-slot"></div></div>`;
    const $ = s => ctx.stage.querySelector(s), ask = $('.ac-q-prompt'), view = $('.fg-view'), q = $('#fg-q'); let good = 0, repaint = null;
    const ro = new ResizeObserver(() => repaint && repaint()); ro.observe(view); ctx.onCleanup(() => ro.disconnect());
    const app = c => { const k = 1 / Math.cos(Math.min(80, Math.abs(G[c.id].ly)) * D) ** 2; return c.area.total * k; };
    const bigs = countries.filter(c => G[c.id] && c.area && c.area.total > (lvl === 'hard' ? 150000 : 350000) && c.id !== 'antarctica' && Math.abs(G[c.id].ly) < 78);
    const cities = countries.filter(c => c.cap && c.kind !== 'territory' && Math.abs(c.cap.lat) < 62).map(c => ({ name: c.cap.name, lat: c.cap.lat, lon: c.cap.lon, cont: c.cont }));
    const plan = { easy: ['size', 'job', 'size', 'job', 'size', 'job', 'size', 'size'], medium: ['size', 'scale', 'job', 'scale', 'size', 'scale', 'job', 'size'], hard: ['size', 'scale', 'which', 'scale', 'job', 'scale', 'size', 'which'] }[lvl], jobs = shuffle(JOBS), sc = shuffle(SCALES), seen = new Set();
    for (let i = 0; i < ROUNDS; i++) {
      const type = plan[i]; ctx.progress(i, ROUNDS); q.innerHTML = ''; view.className = 'fg-view is-' + type; let ok, title = '', why = '', miss = '';
      if (type === 'size') {
        let a, b, g = 0; do { a = pick(bigs); b = pick(bigs); g++; } while (a === b || seen.has(a.id) || seen.has(b.id) || (g < 1500 && (a.area.total / b.area.total < 1.25 || a.area.total / b.area.total > (lvl === 'hard' ? 2.5 : 5) || (i % 4 !== 3 && app(b) < app(a) * 1.05)))); if (a.area.total < b.area.total) [a, b] = [b, a]; seen.add(a.id); seen.add(b.id);
        const [L, R] = shuffle([a, b]), lit = { [L.id]: C1, [R.id]: C2 }; ask.textContent = `Which is really bigger: ${L.display} or ${R.display}?`; ctx.say(ask.textContent); view.innerHTML = '<canvas class="fg-cv" role="img" aria-label="World map, Mercator projection, with two countries colored"></canvas><p class="fg-cap">Mercator map</p>'; const cv = $('.fg-cv'), cap = $('.fg-cap'); let k = 0; repaint = () => world(cv, shapes, k, lit); repaint();
        ok = (await askChoice(ctx, q, [[L, C1], [R, C2]].map(([c, col]) => ({ value: c.id, html: `<i class="fg-sw" style="background:${col}"></i>${esc(c.display)}` })), a.id)).ok;
        cap.textContent = 'Equal Earth map: true sizes'; if (reducedMotion()) { k = 1; repaint(); } else { const t0 = performance.now(); (function f(t) { if (!ctx.alive || !cv.isConnected) return; const u = Math.min(1, Math.max(0, (t - t0) / 1500)); k = u * u * (3 - 2 * u); repaint(); if (u < 1) requestAnimationFrame(f); })(t0); }
        const r = a.area.total / b.area.total; title = ok ? 'You were not fooled!' : 'The map fooled you!'; why = `<b>${esc(a.display)}</b> has ${nf(a.area.total)} km². ${esc(b.display)} has ${nf(b.area.total)} km². ${app(b) > app(a) ? `The Mercator map stretches places far from the Equator, so ${esc(b.display)} looked too big.` : `${esc(a.display)} is about ${r.toFixed(1)} times as big.`}`; miss = `<b>${esc(a.display)}</b> is bigger than ${esc(b.display)}`;
      } else if (type === 'job') {
        const j = jobs.pop() || pick(JOBS); ask.textContent = j[0]; ctx.say(j[0] + ' Which map is best?'); view.innerHTML = ''; repaint = null; const o = [['merc', 'Mercator map'], ['equal', 'Equal Earth map'], ['globe', 'Globe']]; const p = askChoice(ctx, q, o.map(x => ({ value: x[0], html: `<canvas class="fg-mini" data-m="${x[0]}"></canvas>${x[1]}` })), j[1], { cls: 'fg-jobs' });
        const pm = () => q.querySelectorAll('.fg-mini').forEach(c => c.dataset.m === 'globe' ? globe(c, geo) : world(c, shapes, c.dataset.m === 'equal' ? 1 : 0)); pm(); ok = (await p).ok; title = ok ? 'Best map for the job!' : 'Try another map'; why = j[2]; miss = `<b>${esc(j[0])}</b> ${esc(j[2])}`;
      } else if (type === 'which') {
        const s = sc.pop(), A = 'Large scale: 1 to 24,000', B = 'Small scale: 1 to 50,000,000'; ask.textContent = s[0] + ' Which map do you need?'; ctx.say(ask.textContent); repaint = null;
        view.innerHTML = ''; ok = (await askChoice(ctx, q, [['big', A, 'A small area with many details'], ['small', B, 'A huge area with few details']].map(x => ({ value: x[0], html: `<b>${x[1]}</b><br><small>${x[2]}</small>` })), s[1])).ok; title = ok ? 'Good choice!' : 'Not quite'; why = `A large-scale map zooms in on a small area. On a 1 to 24,000 map, 1 inch stands for 24,000 inches (2,000 feet). A small-scale map shows a huge area.`; miss = `<b>${esc(s[0])}</b> Use a ${s[1] === 'big' ? 'large' : 'small'}-scale map.`;
      } else {
        let a, b, d, g = 0; do { a = pick(cities); b = pick(cities); d = distanceKm(a, b); g++; } while (a === b || a.cont !== b.cont || seen.has(a.name + b.name) || d < 350 || d > (lvl === 'hard' ? 3000 : 1600)); seen.add(a.name + b.name);
        const bar = [50, 100, 200, 250, 500, 1000].find(v => d / v <= 7.2 && d / v >= 2.5) || Math.round(d / 4 / 50) * 50; let laid = 0; const n = Math.round(d / bar), ans = n * bar; ask.textContent = `About how far is it from ${a.name} to ${b.name}?`; ctx.say(ask.textContent);
        view.innerHTML = `<canvas class="fg-cv" role="img" aria-label="Map with a scale bar of ${bar} kilometers"></canvas><div class="fg-lay"><button type="button" class="ac-btn ac-btn-ghost" id="fg-m" disabled>Take one off</button><b id="fg-n" aria-live="polite">0 bars</b><button type="button" class="ac-btn" id="fg-p">Lay down a scale bar</button></div>`; const cv = $('.fg-cv'), max = Math.ceil(d / bar) + 1; repaint = () => local(cv, geo, a, b, bar, laid); repaint();
        const set = v => { laid = Math.max(0, Math.min(max, laid + v)); $('#fg-m').disabled = !laid; $('#fg-p').disabled = laid >= max; $('#fg-n').textContent = `${laid} bar${laid === 1 ? '' : 's'}`; Sound.play('tap'); repaint(); }; $('#fg-m').onclick = () => set(-1); $('#fg-p').onclick = () => set(1);
        const op = new Set([ans]); for (const m of shuffle([n - 2, n + 2, n * 2, n + 4, n * 3])) if (op.size < 4 && m > 0) op.add(m * bar); ok = (await askChoice(ctx, q, [...op].sort((x, y) => x - y).map(v => ({ value: v, html: `About ${nf(v)} km` })), ans)).ok; laid = n; repaint(); view.querySelectorAll('button').forEach(x => { x.disabled = true; }); $('#fg-n').textContent = `${n} bars`;
        title = ok ? 'Well measured!' : 'Measure again'; why = `About ${n} scale bars fit between the cities. ${n} × ${nf(bar)} km is ${nf(ans)} km. The distance is really about ${nf(Math.round(d / 10) * 10)} km.`; miss = `<b>${esc(a.name)} to ${esc(b.name)}</b>: about ${nf(ans)} km`;
      }
      if (ok) { good++; ctx.hit(100); } else ctx.miss(0, miss);
      await ctx.feedback({ ok, title, html: `<p>${why}</p>`, next: i === ROUNDS - 1 ? 'See results' : 'Next' });
    }
    ctx.progress(1, 1, 'Done');
    return { max: ctx.maxFor(ROUNDS), accuracy: good / ROUNDS, pass: good >= 6, summary: `${good} of ${ROUNDS} right`, headline: good >= 6 ? 'Map maker!' : 'Mapping complete', note: 'Maps drawn from Natural Earth data. Equal Earth projection by Bojan Šavrič, Tom Patterson and Bernhard Jenny (2018). Areas and city positions come from the World Explorer country pages.' };
  }
};
