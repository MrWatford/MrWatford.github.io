// Map Pin Drop — click where a country, capital or landmark is on an unlabeled map.
import { loadCountries, loadGeo, loadFeatures, shuffle, sample, esc, clamp, CONTINENTS, reducedMotion, Sound, QUIT, asset } from '../academy.js?v=3';
import { distanceKm, formatDistance, inPolygons, wrapLon } from '../../js/geo.js';
import { PinMap, nearestOnShape } from '../map.js?v=3';

const ROUNDS = 8;
const SCALE = { easy: 1500, medium: 1000, hard: 700 };          // km where points fall to about 37%
const FREE = { Mountain: 40, Lake: 120, Island: 150, Desert: 500, 'Mountain range': 400, River: 300, 'Ice sheet': 500 }; // landmark size allowance
const KIND = { country: 'Country', capital: 'Capital city', landmark: 'Landmark' };


export default {
  intro: 'No names, no labels: just you and the map. Find the place and drop a pin. The closer you land, the more points you earn.',
  howTo: ['Read the place to find, then drag and zoom the map to explore.', 'Click or tap to drop your pin, then press “Lock in”.', 'Keyboard: arrow keys move the map, + and − zoom, Enter drops a pin at the crosshair.'],
  levels: { easy: 'Large countries. Landing inside the country scores full points.', medium: 'Countries of any size plus capital cities.', hard: 'Capitals, landmarks and small countries. Faint borders and stricter scoring.' },
  continentNote: 'Play on the whole world map or zoom into one continent.',
  passText: 'Score at least 60% of the possible points on Medium or Hard.',
  async load() {
    const [countries, geo, features] = await Promise.all([loadCountries(), loadGeo(), loadFeatures()]);
    return { countries, geo: geo.countries.filter(c => c.p && c.p.length && c.bb), features };
  },
  async play(ctx) {
    const lvl = ctx.level, region = ctx.continent;
    const { countries, geo, features } = ctx.data;
    const geoById = Object.fromEntries(geo.map(c => [c.id, c]));
    const profById = Object.fromEntries(countries.map(c => [c.id, c]));
    const inReg = c => region === 'world' ? CONTINENTS.includes(c.cont) : c.cont === region;
    const sov = countries.filter(c => inReg(c) && geoById[c.id] && (lvl === 'hard' || c.kind !== 'territory'));
    const area = c => (c.area && +(c.area.total ?? c.area.km2)) || 0;
    const T = [];
    const asCountry = c => ({ kind: 'country', name: c.display, c, geo: geoById[c.id] });
    const asCap = c => ({ kind: 'capital', name: c.cap.name, sub: `capital of ${c.display}`, lat: c.cap.lat, lon: c.cap.lon, c });
    const lms = features.filter(f => typeof f.lat === 'number' && FREE[f.type] !== undefined && (f.countries || []).some(id => profById[id] && inReg(profById[id]))).map(f => ({ kind: 'landmark', name: f.name, sub: f.type.toLowerCase(), lat: f.lat, lon: f.lon, f }));
    if (lvl === 'easy') { const big = sov.filter(c => c.kind !== 'territory').sort((a, b) => area(b) - area(a)); const top = big.filter(c => area(c) >= 300000); T.push(...sample(top.length >= ROUNDS ? top : big.slice(0, Math.max(ROUNDS, 12)), ROUNDS).map(asCountry)); }
    else if (lvl === 'medium') { const cs = sample(sov.filter(c => c.kind !== 'territory' && area(c) >= 20000), 5).map(asCountry); const used = new Set(cs.map(t => t.c.id)); T.push(...cs, ...sample(sov.filter(c => c.cap && !used.has(c.id)), ROUNDS - cs.length).map(asCap)); }
    else { const l = sample(lms, 3), sm = sample(sov.filter(c => area(c) < 60000), 2).map(asCountry); const used = new Set(sm.map(t => t.c.id)); T.push(...l, ...sm, ...sample(sov.filter(c => c.cap && !used.has(c.id)), ROUNDS - l.length - sm.length).map(asCap)); }
    const targets = shuffle(T).slice(0, ROUNDS), n = targets.length;
    const scale = SCALE[lvl] * (region === 'world' ? 1 : 0.6);

    ctx.stage.innerHTML = `<div class="ac-pin"><div class="ac-pin-bar ac-panel"><div class="ac-pin-target" aria-live="polite"></div>
        <div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="pd-center">Drop pin at crosshair</button><button type="button" class="ac-btn" id="pd-lock" disabled>Lock in<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg></button></div></div>
      <div class="ac-map" id="pd-map"></div><div class="ac-fb-slot"></div></div>`;
    const tgtEl = ctx.stage.querySelector('.ac-pin-target'), lock = ctx.stage.querySelector('#pd-lock'), centerBtn = ctx.stage.querySelector('#pd-center');
    let waiting = null, guess = null;
    const map = new PinMap(ctx.stage.querySelector('#pd-map'), geo, { region, faint: lvl === 'hard', onPick: (ll, kbd) => {
      if (!waiting) return; guess = ll; map.marks.guess = ll; map.draw(); lock.disabled = false; Sound.play('tap');
      ctx.say(`Pin dropped. ${kbd ? 'Press Tab to reach Lock in, or move the map and press Enter again.' : 'Press Lock in when you are ready.'}`);
    } });
    ctx.onCleanup(() => map.destroy());
    centerBtn.addEventListener('click', () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2), true));
    let good = 0; const dists = [];
    for (let i = 0; i < n; i++) {
      const t = targets[i];
      ctx.progress(i, n);
      tgtEl.innerHTML = `<span class="ac-chip ac-chip-${t.kind}">${KIND[t.kind]}</span><b>${esc(t.name)}</b>${t.sub && t.kind !== 'landmark' && lvl !== 'hard' ? `<small>${esc(t.sub)}</small>` : t.kind === 'landmark' ? `<small>${esc(t.f.type)}</small>` : ''}`;
      map.marks = {}; map.opts.keep = t.kind === 'country' ? t.c.id : null; guess = null; lock.disabled = true; map.home();
      ctx.say(`Find ${t.name}${t.sub ? ', ' + t.sub : ''}.`);
      await new Promise((res, rej) => { waiting = res; ctx.onQuit(() => rej(QUIT)); lock.onclick = () => { if (guess) res(); }; });
      waiting = null; lock.disabled = true;
      const gl = { lat: clamp(guess.lat, -90, 90), lon: wrapLon(guess.lon) };
      let km, truth, inside = false;
      if (t.kind === 'country') {
        inside = inPolygons(t.geo.p, gl.lon, gl.lat);
        if (inside) { km = 0; truth = { lat: t.geo.ly, lon: t.geo.lx }; }
        else { const r = nearestOnShape(t.geo, gl.lat, gl.lon); km = r.km; truth = r.at; }
        map.marks.country = map.byId[t.geo.id];
      } else { truth = { lat: t.lat, lon: t.lon }; km = distanceKm(gl, truth); }
      const eff = Math.max(0, km - (t.kind === 'landmark' ? FREE[t.f.type] : t.kind === 'capital' ? 15 : 0));
      const pts = Math.round(1000 * Math.exp(-eff / scale));
      dists.push(km);
      map.marks.guess = guess; map.marks.truth = truth; map.marks.label = inside ? 'Inside!' : formatDistance(km);
      map.frame(guess, truth);
      const ok = pts >= 600;
      if (ok) { good++; ctx.hit(pts, { bonus: false }); } else ctx.miss(pts, `<b>${esc(t.name)}</b> (${esc(KIND[t.kind].toLowerCase())}): your pin was ${esc(formatDistance(km))} away`);
      const about = t.kind === 'landmark' ? esc(t.f.text) : t.kind === 'capital' ? `${esc(t.name)} is the ${esc((t.c.cap.role || 'capital').toLowerCase())} of ${esc(t.c.display)}, in ${esc(t.c.cont)}.` : `${esc(t.c.display)} is in ${esc(t.c.cont)}${t.c.capitals && t.c.cap ? `. Its capital is ${esc(t.c.cap.name)}` : ''}.`;
      const title = inside ? 'Bullseye! You landed inside it.' : km < 25 ? `Right on target! Only ${formatDistance(km)} away.` : km < 150 ? `So close! ${formatDistance(km)} away.` : `${formatDistance(km)} away.`;
      await ctx.feedback({ ok: ok ? true : pts >= 250 ? null : false, title, html: `<p>${about}</p><p class="ac-fb-meta">${pts.toLocaleString('en-US')} of 1,000 points.</p>`, points: pts, next: i === n - 1 ? 'See results' : 'Next place' });
      map.marks = {}; map.draw();
    }
    ctx.progress(n, n, 'Done');
    const max = n * 1000, score = ctx.stats.score, ratio = score / max;
    const avg = dists.length ? dists.reduce((a, b) => a + b, 0) / dists.length : 0;
    return { max, accuracy: good / n, pass: ratio >= 0.6, tone: ratio >= 0.85 ? 'gold' : ratio >= 0.7 ? 'silver' : ratio >= 0.5 ? 'bronze' : 'locked', summary: `${score} of ${max} points`, headline: ratio >= 0.6 ? 'Sharp-eyed navigator!' : 'Map run complete', tiles: [['Close pins', `${good} of ${n}`], ['Average distance', formatDistance(avg)], ['Score', Math.round(ratio * 100) + '%']] };
  }
};
