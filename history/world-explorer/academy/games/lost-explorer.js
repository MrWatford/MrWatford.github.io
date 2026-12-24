// Lost Explorer — a teammate radios their coordinates. Read latitude and longitude, use the clues,
// and drop a pin where they are. Each radio clue narrows the search box on the map.
import { loadCountries, loadGeo, loadFeatures, loadHeritage, sample, shuffle, esc, clamp, CONTINENTS, Sound, QUIT } from '../academy.js?v=3';
import { distanceKm, formatDistance, wrapLon, countryAt } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';
import { loadClimate, climateAt, CLIMATE_SOURCE } from '../climate.js?v=3';

const ROUNDS = 6;
const SCALE = { easy: 900, medium: 550, hard: 320 };      // km where points fall to about 37%
const FREE = { easy: 2, medium: 0, hard: 0 };              // clues given for free at the start
const COST = { easy: 0.1, medium: 0.12, hard: 0.15 };      // share of the round's points each extra clue costs
const nf = n => Math.round(n).toLocaleString('en-US');
const deg = (v, p, n) => `${Math.abs(v)}°${v >= 0 ? p : n}`;
const dm = (v, p, n) => { const a = Math.abs(v), d = Math.floor(a), m = Math.round((a - d) * 60); return m === 60 ? `${d + 1}°00′${v >= 0 ? p : n}` : `${d}°${String(m).padStart(2, '0')}′${v >= 0 ? p : n}`; };
const latL = v => v === 0 ? '0° (the Equator)' : `${Math.abs(v)}°${v > 0 ? 'N' : 'S'}`;
const lonL = v => v === 0 ? '0° (the Prime Meridian)' : Math.abs(v) === 180 ? '180°' : `${Math.abs(v)}°${v > 0 ? 'E' : 'W'}`;
const band = (v, size) => { const lo = Math.floor(v / size) * size; return [lo, lo + size]; };
const zoneName = lat => Math.abs(lat) < 23.44 ? 'the tropics (between the Tropic of Cancer and the Tropic of Capricorn)' : Math.abs(lat) < 66.56 ? 'the middle latitudes (between the tropics and the polar circles)' : 'the polar region (beyond the Arctic or Antarctic Circle)';
const kmPerDegLon = lat => 111.32 * Math.cos(lat * Math.PI / 180);

const LESSON = `<svg viewBox="0 0 320 180" role="img" aria-label="A globe with latitude lines running east to west and longitude lines running north to south">
  <defs><radialGradient id="le-g" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#3f8fbf"/><stop offset="1" stop-color="#123a55"/></radialGradient></defs>
  <circle cx="90" cy="90" r="74" fill="url(#le-g)" stroke="#f3d58a" stroke-width="2"/>
  <g fill="none" stroke="rgba(255,240,200,.5)"><ellipse cx="90" cy="90" rx="74" ry="10" transform="translate(0 -40) scale(1 1)"/><ellipse cx="90" cy="130" rx="60" ry="8"/><ellipse cx="90" cy="50" rx="60" ry="8"/></g>
  <path d="M16 90h148" stroke="#f07060" stroke-width="2.5"/><path d="M90 16v148" stroke="#f07060" stroke-width="2.5"/>
  <g fill="none" stroke="rgba(255,240,200,.5)"><ellipse cx="90" cy="90" rx="30" ry="74"/><ellipse cx="90" cy="90" rx="58" ry="74"/></g>
  <text x="172" y="94" fill="#ffb3a6" font-size="12" font-weight="700">Equator 0°</text><text x="96" y="12" fill="#ffb3a6" font-size="12" font-weight="700">Prime Meridian 0°</text>
  <g font-size="11" fill="#fff3cf"><text x="172" y="40">Latitude: how far north</text><text x="172" y="54">or south of the Equator</text><text x="172" y="126">Longitude: how far east</text><text x="172" y="140">or west of the Prime Meridian</text></g>
  <path d="M168 47l-24 6M168 133l-40-12" stroke="#ffe08a" stroke-width="1.5" fill="none"/></svg>`;

export default {
  intro: 'A teammate is lost and has radioed their position. Read the coordinates, use the clues, and drop a pin to find them before night falls.',
  howTo: ['Read the coordinates: latitude (N or S) first, then longitude (E or W).', 'Use the grid lines on the map. Radio for a clue to shrink the search box (it costs a few points).', 'Click or tap to drop your pin, then press “Lock in”. Keyboard: arrows move, + and − zoom, Enter drops a pin.'],
  levels: { easy: 'Whole degrees. The first two clues are free, so the search box starts small.', medium: 'Whole degrees. Every clue costs points.', hard: 'Degrees and minutes (60 minutes = 1 degree), stricter scoring, clues cost more.' },
  continent: false,
  passText: 'Score at least 60% of the possible points on Medium or Hard.',
  async load() {
    const [countries, geo, features, heritage, climate] = await Promise.all([loadCountries(), loadGeo(), loadFeatures(), loadHeritage().catch(() => []), loadClimate().catch(() => null)]);
    return { countries, geo: geo.countries.filter(c => c.p && c.p.length && c.bb), features, heritage, climate };
  },
  async play(ctx) {
    const { countries, geo, features, heritage, climate } = ctx.data, lvl = ctx.level;
    const prof = Object.fromEntries(countries.map(c => [c.id, c]));
    const sov = countries.filter(c => c.kind === 'country' && c.cap && CONTINENTS.includes(c.cont));
    const caps = (lvl === 'easy' ? sov.filter(c => c.population.value >= 20e6) : sov).map(c => ({ name: c.cap.name, lat: c.cap.lat, lon: c.cap.lon, what: `the capital of ${c.display}`, about: `${c.cap.name} is the ${String(c.cap.role || 'capital').toLowerCase()} of ${c.display}, in ${c.cont}.` }));
    const feats = features.filter(f => typeof f.lat === 'number' && !['Volcano belt', 'Ice sheet'].includes(f.type)).map(f => ({ name: f.name, lat: f.lat, lon: f.lon, what: f.type.toLowerCase(), about: f.text }));
    const sites = heritage.filter(s => typeof s.lat === 'number').map(s => { const c = prof[(s.iso || [])[0]] || countries.find(x => x.iso2 === (s.iso || [])[0] || x.iso3 === (s.iso || [])[0]); return { name: s.n, lat: s.lat, lon: s.lon, what: 'a World Heritage site', about: `${s.n} is on the UNESCO World Heritage List${c ? ` (${c.display})` : ''}.` }; });
    const mix = lvl === 'easy' ? [...sample(caps, 4), ...sample(feats, 2)] : lvl === 'medium' ? [...sample(caps, 3), ...sample(feats, 2), ...sample(sites, 1)] : [...sample(caps, 2), ...sample(feats, 1), ...sample(sites, 3)];
    const targets = shuffle(mix).slice(0, ROUNDS), n = targets.length;
    const fmt = t => lvl === 'hard' ? `${dm(t.lat, 'N', 'S')}, ${dm(t.lon, 'E', 'W')}` : `${deg(Math.round(t.lat), 'N', 'S')}, ${deg(Math.round(wrapLon(Math.round(t.lon))), 'E', 'W')}`;

    // ---- coordinates lesson (first screen)
    const af = countries.filter(c => c.cont === 'Africa' && c.kind === 'country'), afArea = af.reduce((a, c) => a + (c.area.total || 0), 0), gl = prof.greenland;
    ctx.stage.innerHTML = `<div class="ac-stack"><section class="ac-panel ac-mini-lesson le-lesson"><p class="ac-eyebrow">Quick lesson · Reading coordinates</p><h3>Every place on Earth has an address made of two numbers.</h3>
      <div class="le-lesson-in">${LESSON}<ul>
        <li><b>Latitude</b> tells how far north (N) or south (S) of the <b>Equator</b> a place is, from 0° to 90°.</li>
        <li><b>Longitude</b> tells how far east (E) or west (W) of the <b>Prime Meridian</b> a place is, from 0° to 180°. The Prime Meridian runs through Greenwich, England.</li>
        <li>Always read <b>latitude first</b>: 30°N, 90°W means 30 degrees north, 90 degrees west.</li>
        <li>The Equator splits Earth into the <b>Northern</b> and <b>Southern Hemispheres</b>. The Prime Meridian and the 180° line split it into the <b>Eastern</b> and <b>Western Hemispheres</b>.</li>
        ${lvl === 'hard' ? '<li>Each degree splits into <b>60 minutes</b> (′). So 27°30′N is twenty-seven and a half degrees north.</li>' : ''}</ul></div>
      <details class="le-proj"><summary>Map projection and scale: why the map stretches near the poles</summary>
        <p>A globe is round, but this map is flat. It uses a simple projection that gives every degree the same space on the screen. Near the Equator, 1° of longitude is about ${nf(kmPerDegLon(0))} km wide, but at 60°N it is only about ${nf(kmPerDegLon(60))} km, so lands far north and far south look stretched.</p>
        ${gl ? `<p>That is why Greenland looks huge. Its area is about ${nf(gl.area.total)} km², while Africa’s ${af.length} countries cover about ${nf(afArea)} km² together: Africa is roughly ${Math.round(afArea / gl.area.total)} times bigger. (Areas: CIA World Factbook and World Bank.)</p>` : ''}
        <p>A map’s <b>scale</b> tells how much real distance a length on the map stands for. On a flat world map the scale changes from place to place, so geographers measure true distances along the curved Earth, like this game does.</p></details>
      <button type="button" class="ac-btn ac-btn-big" id="le-go">Start the search<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button></section></div>`;
    await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); const b = ctx.stage.querySelector('#le-go'); b.onclick = res; setTimeout(() => b.focus({ preventScroll: true }), 60); });

    ctx.stage.innerHTML = `<div class="ac-pin le"><div class="ac-pin-bar ac-panel le-bar"><div class="le-radio" aria-live="polite"></div>
        <div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="le-clue">Radio for a clue</button><button type="button" class="ac-btn ac-btn-ghost" id="le-center">Drop pin at crosshair</button><button type="button" class="ac-btn" id="le-lock" disabled>Lock in</button></div>
        <ol class="le-clues" aria-label="Radio clues"></ol></div>
      <div class="ac-map" id="le-map"></div><div class="ac-fb-slot"></div></div>`;
    const radio = ctx.stage.querySelector('.le-radio'), clueBtn = ctx.stage.querySelector('#le-clue'), lock = ctx.stage.querySelector('#le-lock'), list = ctx.stage.querySelector('.le-clues');
    let waiting = false, guess = null;
    const map = new PinMap(ctx.stage.querySelector('#le-map'), geo, { region: 'world', onPick: (ll, kbd) => {
      if (!waiting) return; guess = ll; map.marks.guess = ll; map.draw(); lock.disabled = false; Sound.play('tap');
      ctx.say(`Pin dropped. ${kbd ? 'Press Tab to reach Lock in.' : 'Press Lock in when you are ready.'}`);
    } });
    map.marks.grid = true; map.draw();
    ctx.onCleanup(() => map.destroy());
    ctx.stage.querySelector('#le-center').onclick = () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2), true);
    let good = 0; const dists = [];
    for (let i = 0; i < n; i++) {
      const t = targets[i], lon = wrapLon(t.lon);
      ctx.progress(i, n, `Search ${i + 1} of ${n}`);
      const [la0, la1] = band(t.lat, 10), [lo0, lo1] = band(lon, 10);
      const ctry = countryAt(geo, t.lat, lon), cp = ctry && prof[ctry.id];
      const cl = climate ? climateAt(climate, t.lat, lon, 3) : null;
      const clues = [
        { text: `I am in the <b>${t.lat >= 0 ? 'Northern' : 'Southern'}</b> and <b>${lon >= 0 ? 'Eastern' : 'Western'}</b> Hemispheres.`, win: [lon >= 0 ? 0 : -180, t.lat >= 0 ? 0 : -90, lon >= 0 ? 180 : 0, t.lat >= 0 ? 90 : 0] },
        { text: `My latitude is between <b>${latL(la0)}</b> and <b>${latL(la1)}</b>. That puts me in ${zoneName(t.lat)}.`, win: [lon >= 0 ? 0 : -180, la0, lon >= 0 ? 180 : 0, la1] },
        { text: `My longitude is between <b>${lonL(lo0)}</b> and <b>${lonL(lo1)}</b>.`, win: [lo0, la0, lo1, la1] },
        { text: `${cp ? `The land around me belongs to <b>${esc(cp.display)}</b>.` : 'I can see water or land that is not a country in this atlas.'}${cl ? ` The climate here is <b>${esc(cl.name.toLowerCase())}</b>, one of the ${esc(cl.groupName.toLowerCase())} climates.` : ''}`, tight: true }
      ];
      let used = 0;
      const show = () => { const k = clues[used++]; const li = document.createElement('li'); li.innerHTML = k.text; list.appendChild(li); map.marks.window = k.tight ? clues[2].win : k.win; map.focus(map.marks.window, 0.6); clueBtn.disabled = used >= clues.length; clueBtn.textContent = used >= clues.length ? 'No more clues' : `Radio for clue ${used + 1}${used + 1 > FREE[lvl] ? ` (−${Math.round(COST[lvl] * 100)}%)` : ''}`; ctx.say(`Clue: ${li.textContent}`); };
      list.innerHTML = ''; map.marks = { grid: true }; map.home(); guess = null; lock.disabled = true;
      radio.innerHTML = `<span class="le-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 19a10 10 0 0 1 0-14M8 16a6 6 0 0 1 0-8M19 5a10 10 0 0 1 0 14M16 8a6 6 0 0 1 0 8"/><circle cx="12" cy="12" r="2"/></svg></span><span><small>Lost teammate’s GPS reads</small><b>${fmt(t)}</b></span>`;
      clueBtn.textContent = `Radio for clue 1${FREE[lvl] ? '' : ` (−${Math.round(COST[lvl] * 100)}%)`}`; clueBtn.disabled = false;
      for (let k = 0; k < FREE[lvl]; k++) show();
      ctx.say(`Your teammate radios: ${fmt(t)}.`);
      waiting = true;
      await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); clueBtn.onclick = () => { if (used < clues.length) { show(); Sound.play('tap'); } }; lock.onclick = () => { if (guess) res(); }; });
      waiting = false; lock.disabled = true; clueBtn.disabled = true;
      const gl2 = { lat: clamp(guess.lat, -90, 90), lon: wrapLon(guess.lon) }, truth = { lat: t.lat, lon };
      const km = distanceKm(gl2, truth), paid = Math.max(0, used - FREE[lvl]);
      const pts = Math.round(1000 * Math.exp(-Math.max(0, km - 25) / SCALE[lvl]) * (1 - COST[lvl] * paid));
      dists.push(km);
      map.marks.window = null; map.marks.guess = guess; map.marks.truth = truth; map.marks.label = formatDistance(km); map.frame(guess, truth);
      const ok = pts >= 600;
      if (ok) { good++; ctx.hit(pts, { bonus: false }); } else ctx.miss(pts, `<b>${esc(t.name)}</b> at ${esc(fmt(t))}: your pin was ${esc(formatDistance(km))} away`);
      const gfmt = `${deg(Math.round(gl2.lat), 'N', 'S')}, ${deg(Math.round(gl2.lon), 'E', 'W')}`;
      const title = km < 60 ? `Found them! Only ${formatDistance(km)} away.` : km < 300 ? `Close! ${formatDistance(km)} away.` : `${formatDistance(km)} away.`;
      await ctx.feedback({ ok: ok ? true : pts >= 250 ? null : false, title, points: pts, next: i === n - 1 ? 'See results' : 'Next search',
        html: `<p>Your teammate was at <b>${esc(t.name)}</b>, ${esc(t.what)}. ${esc(t.about)}</p>
          <p class="ac-fb-meta">Their position: ${esc(fmt(t))}. Your pin: about ${esc(gfmt)}.${Math.abs(Math.round(gl2.lat) - Math.round(t.lat)) > 5 ? ' Check the latitude: count the lines north or south of the red Equator line.' : Math.abs(Math.round(gl2.lon) - Math.round(lon)) > 5 ? ' Check the longitude: count the lines east or west of the red Prime Meridian.' : ''}</p>
          <p class="ac-fb-meta">${pts.toLocaleString('en-US')} of 1,000 points${paid ? ` (${paid} paid ${paid === 1 ? 'clue' : 'clues'})` : ''}.${cl ? ` Climate: ${esc(CLIMATE_SOURCE)}.` : ''}</p>` });
      map.marks = { grid: true }; map.draw();
    }
    ctx.progress(n, n, 'Done');
    const max = n * 1000, score = ctx.stats.score, ratio = score / max;
    const avg = dists.reduce((a, b) => a + b, 0) / (dists.length || 1);
    return { max, accuracy: good / n, pass: ratio >= 0.6, tone: ratio >= 0.85 ? 'gold' : ratio >= 0.7 ? 'silver' : ratio >= 0.5 ? 'bronze' : 'locked', summary: `${score} of ${max} points`,
      headline: ratio >= 0.6 ? 'Rescue team hero!' : 'Search complete', tiles: [['Teammates found', `${good} of ${n}`], ['Average distance', formatDistance(avg)], ['Score', Math.round(ratio * 100) + '%']] };
  }
};
