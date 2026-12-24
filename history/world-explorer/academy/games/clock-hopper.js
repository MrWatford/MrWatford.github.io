// Clock Hopper — hop across time zones and set the clock.
import { loadCountries, loadGeo, shuffle, pick, esc, asset, Sound, QUIT } from '../academy.js?v=3';
import { inPolygons } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';

const ROUNDS = 8, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const mod = (a, b) => ((a % b) + b) % b;
const time = m => { const t = mod(m, 1440), h = Math.floor(t / 60); return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const day = (d, m) => DAYS[mod(d + Math.floor(m / 1440), 7)];
const hrs = h => { const a = Math.abs(h); return `${a % 1 ? (Math.floor(a) ? Math.floor(a) + ' and a half' : 'half an') : a} hour${a === 1 || a === .5 ? '' : 's'}`; };
export function clockSVG(m) {
  const t = mod(m, 1440), night = t < 360 || t >= 1080, f = night ? '#1c2b57' : '#fff6dc', k = night ? '#f4e6b8' : '#3a2a12'; let ticks = '';
  for (let i = 0; i < 12; i++) ticks += `<text x="${(80 + 53 * Math.sin((i || 12) * Math.PI / 6)).toFixed(1)}" y="${(85.5 - 53 * Math.cos((i || 12) * Math.PI / 6)).toFixed(1)}">${i || 12}</text>`;
  return `<svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="76" fill="#b98a35"/><circle cx="80" cy="80" r="70" fill="#7d5a1e"/><circle cx="80" cy="80" r="67" fill="${f}"/>${night ? '<g fill="#fff" opacity=".7"><circle cx="52" cy="64" r="1.3"/><circle cx="104" cy="58" r="1.1"/><circle cx="60" cy="104" r="1.2"/><circle cx="110" cy="98" r="1.4"/></g><path d="M84 40a11 11 0 1 0 8 17 13 13 0 0 1-8-17z" fill="#f4e6b8"/>' : '<circle cx="80" cy="49" r="8" fill="#f5b63a"/><path d="M80 36v-3M93 49h3M64 49h3M89 40l2-2M71 40l-2-2" stroke="#f5b63a" stroke-width="2.4" stroke-linecap="round"/>'}
    <g font-family="Georgia,serif" font-weight="700" font-size="15" fill="${k}" text-anchor="middle">${ticks}</g><g stroke-linecap="round" class="ch-hands"><path d="M80 80V46" stroke="${k}" stroke-width="6" transform="rotate(${t / 2 % 360} 80 80)"/><path d="M80 80V28" stroke="${k}" stroke-width="3.6" transform="rotate(${t % 60 * 6} 80 80)"/></g><circle cx="80" cy="80" r="5" fill="#b3312c"/></svg>`;
}

export default {
  intro: 'It is lunchtime here and bedtime somewhere else! Earth turns, so the sun reaches each place at a different time. Hop from zone to zone and set the clock.',
  howTo: ['Look at the first clock.', 'Hop east to add an hour. Hop west to take one away.', 'Stop when you reach the second city, then press “Set the clock”.'],
  levels: { easy: 'Short hops. We tell you how many zones to go.', medium: 'Work out the hops from the zone numbers.', hard: 'Longer trips, half-hour zones, and new days.' },
  continent: false,
  passText: 'Set at least 6 of 8 clocks right on Medium or Hard.',
  async load() {
    const [countries, geo, tz] = await Promise.all([loadCountries(), loadGeo(), fetch(asset('data/geo/timezones.json?v=3')).then(r => r.json())]);
    const zones = tz.zones.slice().reverse().map(z => ({ z: z.z, p: z.r.map(r => [r]) })), cities = [];
    countries.forEach(c => { if (!c.cap || c.kind === 'territory' || !c.population || c.population.value < 1e6) return; const z = zones.find(q => inPolygons(q.p, c.cap.lon, c.cap.lat)); if (z) cities.push({ city: c.cap.name, country: c.display, lat: c.cap.lat, lon: c.cap.lon, z: z.z }); });
    const areas = {}; zones.forEach(q => { const p = areas[q.z] ||= new Path2D(); q.p.forEach(poly => poly.forEach(r => { for (let i = 0; i < r.length; i += 2) i ? p.lineTo(r[i], -r[i + 1]) : p.moveTo(r[i], -r[i + 1]); p.closePath(); })); });
    return { areas, cities, geo: geo.countries.filter(c => c.p && c.p.length && c.bb) };
  },
  async play(ctx) {
    const lvl = ctx.level, { cities, geo, areas } = ctx.data, utc = z => `UTC${z < 0 ? '−' : '+'}${Math.floor(Math.abs(z))}${Math.abs(z) % 1 ? ':' + String(Math.round(Math.abs(z) % 1 * 60)).padStart(2, '0') : ''}`;
    const ok = (a, b) => { const d = b.z - a.z, ad = Math.abs(d); if (a === b || !d || a.country === b.country) return false; if (lvl === 'easy') return !(d % 1) && ad >= 1 && ad <= 5; if (lvl === 'medium') return !(d % 1) && ad >= 3 && ad <= 9; return !(d * 2 % 1) && ad >= 4; };
    ctx.stage.innerHTML = `<div class="ch"><div class="ac-map ch-map" id="ch-map"></div><div class="ch-row"><div class="ac-panel ch-clock"><p class="ac-eyebrow">It is this time in</p><h2 id="ch-an"></h2><div id="ch-a"></div><b id="ch-at"></b><small id="ch-ad"></small></div>
      <div class="ch-mid"><p id="ch-hint" class="ac-panel"></p><div class="ch-btns" role="group" aria-label="Hop between zones"></div><p id="ch-count" aria-live="polite"></p><button type="button" class="ac-btn ac-btn-big" id="ch-set">Set the clock</button></div>
      <div class="ac-panel ch-clock is-goal"><p class="ac-eyebrow">What time is it in</p><h2 id="ch-bn"></h2><div id="ch-b"></div><b id="ch-bt"></b><small id="ch-bd"></small></div></div><div class="ac-fb-slot"></div></div>`;
    const $ = s => ctx.stage.querySelector(s), map = new PinMap($('#ch-map'), geo, { box: [-180, -50, 180, 76], faint: true }); ctx.onCleanup(() => map.destroy());
    const steps = lvl === 'hard' ? [-5, -1, -.5, .5, 1, 5] : [-1, 1];
    $('.ch-btns').innerHTML = steps.map(s => `<button type="button" data-s="${s}" aria-label="Hop ${s < 0 ? 'west, ' + hrs(s) + ' earlier' : 'east, ' + hrs(s) + ' later'}"><b>${s < 0 ? '←' : ''} ${s < 0 ? '−' : '+'}${Math.abs(s) === .5 ? '½' : Math.abs(s)} ${s > 0 ? '→' : ''}</b><small>${s < 0 ? 'West' : 'East'}</small></button>`).join('');
    let good = 0; const used = new Set();
    for (let i = 0; i < ROUNDS; i++) {
      let a, b, g = 0; do { a = pick(cities); b = pick(cities); if (lvl === 'hard' && i % 3 === 1 && g++ < 400 && !((b.z - a.z) % 1)) continue; } while (!ok(a, b) || used.has(b.city) || (lvl === 'hard' && i % 3 === 1 && g < 400 && !((b.z - a.z) % 1)));
      used.add(b.city); const d = b.z - a.z, m0 = 60 * (7 + Math.floor(Math.random() * 14)) + (lvl === 'easy' ? 0 : pick([0, 15, 30])), d0 = Math.floor(Math.random() * 7); let h = 0;
      ctx.progress(i, ROUNDS); $('#ch-an').textContent = a.city; $('#ch-bn').textContent = b.city; $('#ch-a').innerHTML = clockSVG(m0); $('#ch-at').textContent = time(m0); $('#ch-ad').textContent = day(d0, m0);
      $('#ch-hint').innerHTML = lvl === 'easy' ? `${esc(b.city)} is <b>${Math.abs(d)} zone${Math.abs(d) === 1 ? '' : 's'} ${d > 0 ? 'east' : 'west'}</b> of ${esc(a.city)}.` : `${esc(a.city)}: <b>${utc(a.z)}</b><br>${esc(b.city)}: <b>${utc(b.z)}</b>`;
      const paint = () => {
        $('#ch-b').innerHTML = clockSVG(m0 + h * 60); $('#ch-bt').textContent = time(m0 + h * 60); $('#ch-bd').textContent = day(d0, m0 + h * 60); $('#ch-count').textContent = h ? `${hrs(h)} ${h > 0 ? 'later' : 'earlier'}` : 'No hops yet';
        let z = a.z + h; if (z > 14) z -= 24; if (z < -12) z += 24; map.marks = { areas: [[areas[a.z], 'rgba(246,206,110,.4)'], ...(h && areas[z] ? [[areas[z], 'rgba(127,216,160,.5)']] : [])], dots: [{ lat: a.lat, lon: a.lon, label: a.city, color: '#ffc93c' }, { lat: b.lat, lon: b.lon, label: b.city, color: '#e2574c' }] }; map.draw();
      };
      paint(); ctx.say(`It is ${time(m0)} in ${a.city}. What time is it in ${b.city}?`); const btns = [...ctx.stage.querySelectorAll('[data-s]')], set = $('#ch-set'); btns.concat(set).forEach(x => { x.disabled = false; });
      await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); btns.forEach(x => { x.onclick = () => { h = Math.max(-24, Math.min(24, h + +x.dataset.s)); Sound.play('tap'); paint(); }; }); set.onclick = () => res(); });
      btns.concat(set).forEach(x => { x.disabled = true; }); const right = h === d, near = !right && mod(h - d, 24) === 0, mine = time(m0 + h * 60); h = d; paint();
      if (right) { good++; ctx.hit(100); } else ctx.miss(near ? 50 : 0, `When it is ${time(m0)} in <b>${esc(a.city)}</b>, it is ${time(m0 + d * 60)} in <b>${esc(b.city)}</b>.`);
      await ctx.feedback({ ok: right ? true : near ? null : false, title: right ? 'Right on time!' : near ? 'Right time, wrong day' : 'Clock is off', html: `<p>${right || near ? '' : `You set ${mine}. `}${esc(b.city)} is ${hrs(d)} ${d > 0 ? 'ahead of' : 'behind'} ${esc(a.city)}. It is ${time(m0 + d * 60)} on ${day(d0, m0 + d * 60)} there. ${d > 0 ? 'Places to the east see the sun first, so their clocks are later.' : 'Places to the west see the sun later, so their clocks are earlier.'}</p>`, next: i === ROUNDS - 1 ? 'See results' : 'Next city' });
    }
    ctx.progress(1, 1, 'Done');
    return { max: ctx.maxFor(ROUNDS), accuracy: good / ROUNDS, pass: good >= 6, summary: `${good} of ${ROUNDS} clocks right`, headline: good >= 6 ? 'World timekeeper!' : 'Time trip complete', tiles: [['Clocks set right', `${good} of ${ROUNDS}`]], note: 'This game uses standard time. Some places move their clocks for part of the year. Time zones: Natural Earth.' };
  }
};
