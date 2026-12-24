// Build a Journey — choose stops that fit a distance limit or a time-zone rule.
// Distances are great-circle distances (the shortest path over Earth's curved surface), not real flights.
import { loadCountries, loadGeo, asset, shuffle, sample, pick, esc, flagImg, CONTINENTS, Sound, QUIT } from '../academy.js?v=3';
import { distanceKm, formatDistance, inPolygons } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';

const CANDS = { easy: 6, medium: 8, hard: 10 };
const STOPS = { easy: 2, medium: 3, hard: 3 };
const SLACK = { easy: 0.6, medium: 0.3, hard: 0.12 };
const TYPES = ['budget', 'tz-ahead', 'hops', 'loop', 'tz-window'];
const nf = n => Math.round(n).toLocaleString('en-US');
const offTxt = z => { const s = z < 0 ? '−' : '+', a = Math.abs(z), h = Math.floor(a), m = Math.round((a - h) * 60); return `UTC${s}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`; };
const clock = mins => { const m = ((Math.round(mins) % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const NOTE = 'Distances are great-circle distances: the shortest path over Earth’s curved surface. They are not real flight routes or travel times.';

/** Every ordered choice of k items from arr (k ≤ 4, arr ≤ 10: at most 5,040). */
function* orders(arr, k, pre = []) { if (pre.length === k) { yield pre; return; } for (const x of arr) if (!pre.includes(x)) yield* orders(arr, k, [...pre, x]); }
const legs = (route) => route.slice(1).map((p, i) => distanceKm(route[i], p));
const sum = a => a.reduce((x, y) => x + y, 0);

function makeChallenge(type, lvl, cities, used) {
  const k = STOPS[lvl], nc = CANDS[lvl];
  for (let tries = 0; tries < 80; tries++) {
    const start = pick(cities.filter(c => !used.has(c.id)));
    const near = cities.filter(c => c.id !== start.id).map(c => ({ c, d: distanceKm(start, c) })).sort((a, b) => a.d - b.d);
    let cands, goal = null;
    if (type === 'tz-ahead' || type === 'tz-window') cands = sample(near.slice(0, 45).map(x => x.c), nc);
    else cands = sample(near.slice(0, Math.max(nc + 6, 16)).map(x => x.c), nc);
    const ch = { type, start, cands, k };
    if (type === 'budget' || type === 'loop') {
      let best = Infinity, bestR = null;
      for (const o of orders(cands, k)) { const r = [start, ...o, ...(type === 'loop' ? [start] : [])], t = sum(legs(r)); if (t < best) { best = t; bestR = o; } }
      ch.limit = Math.ceil(best * (1 + SLACK[lvl]) / 100) * 100; ch.example = bestR;
      ch.rule = type === 'loop' ? `Start in <b>${esc(start.city)}</b>, visit <b>${k}</b> stops, and come back to ${esc(start.city)}. The whole loop must be <b>${nf(ch.limit)} km or less</b>.`
        : `Start in <b>${esc(start.city)}</b> and visit <b>${k}</b> stops in any order. The whole journey must be <b>${nf(ch.limit)} km or less</b>.`;
      ch.check = r => { const t = sum(legs([start, ...r, ...(type === 'loop' ? [start] : [])])); return { ok: t <= ch.limit, why: t <= ch.limit ? `Your journey is ${formatDistance(t)}: inside the ${nf(ch.limit)} km limit.` : `Your journey is ${formatDistance(t)}, which is ${formatDistance(t - ch.limit)} over the limit. Try stops closer together, or change the order so you do not zigzag.`, used: t / ch.limit }; };
      return ch;
    }
    if (type === 'hops') {
      const far = near.filter(x => !cands.includes(x.c)).slice(Math.floor(near.length * 0.04), Math.floor(near.length * 0.12));
      if (!far.length) continue;
      goal = pick(far).c; ch.goal = goal;
      let best = Infinity, bestR = null;
      for (const o of orders(cands, 2)) { const m = Math.max(...legs([start, ...o, goal])); if (m < best) { best = m; bestR = o; } }
      if (best > distanceKm(start, goal) * 0.9) continue;            // stops must actually help
      ch.limit = Math.ceil(best * (1 + SLACK[lvl]) / 50) * 50; ch.example = bestR; ch.k = 2;
      ch.rule = `Get from <b>${esc(start.city)}</b> to <b>${esc(goal.city)}</b> with exactly <b>2</b> stops on the way. No single hop may be longer than <b>${nf(ch.limit)} km</b>.`;
      ch.check = r => { const L = legs([start, ...r, goal]), m = Math.max(...L), bad = L.findIndex(x => x > ch.limit); return { ok: bad < 0, why: bad < 0 ? `Your longest hop is ${formatDistance(m)}: every hop fits.` : `Hop ${bad + 1} is ${formatDistance(L[bad])}, longer than ${nf(ch.limit)} km.` }; };
      return ch;
    }
    if (type === 'tz-ahead') {
      // each stop's clock must be later than the one before
      const has = [...orders(cands, k)].find(o => [start, ...o].every((p, i, a) => i === 0 || p.tz > a[i - 1].tz));
      if (!has) continue;
      ch.example = has;
      ch.rule = `Chase the sunrise! Start in <b>${esc(start.city)}</b> (${offTxt(start.tz)}). Choose <b>${k}</b> stops so that <b>each stop’s clock is later</b> than the stop before it.`;
      ch.check = r => { const a = [start, ...r], bad = a.findIndex((p, i) => i > 0 && !(p.tz > a[i - 1].tz)); return { ok: bad < 0, why: bad < 0 ? `Every stop is ahead of the last: ${a.map(p => offTxt(p.tz)).join(' → ')}.` : `${esc(a[bad].city)} (${offTxt(a[bad].tz)}) is not ahead of ${esc(a[bad - 1].city)} (${offTxt(a[bad - 1].tz)}). A bigger UTC number means a later clock.` }; };
      return ch;
    }
    if (type === 'tz-window') {
      const t0 = pick([7, 8, 9, 13, 18, 20]) * 60, lo = 9 * 60, hi = 17 * 60 - 1;
      const local = c => t0 + (c.tz - start.tz) * 60, inWin = c => { const m = ((local(c) % 1440) + 1440) % 1440; return m >= lo && m <= hi; };
      const good = cands.filter(inWin); if (good.length < k || good.length === cands.length) continue;
      ch.example = good.slice(0, k); ch.t0 = t0;
      ch.rule = `It is <b>${clock(t0)}</b> in <b>${esc(start.city)}</b> (${offTxt(start.tz)}). You want to phone a museum at each stop while it is open, <b>09:00 to 17:00</b> local time. Choose <b>${k}</b> stops where the museum is open right now.`;
      ch.check = r => { const bad = r.find(c => !inWin(c)); return { ok: !bad, why: !bad ? `All open! ${r.map(c => `${esc(c.city)} ${clock(local(c))}`).join(', ')}.` : `In ${esc(bad.city)} it is ${clock(local(bad))}: the museum is closed. Local time = ${clock(t0)} ${bad.tz >= start.tz ? '+' : '−'} ${Math.abs(bad.tz - start.tz)} h.` }; };
      ch.local = local;
      return ch;
    }
  }
  return null;
}

export default {
  intro: 'Plan expeditions that follow the rules: stay under a distance limit, keep every hop short, or use time zones to time your stops.',
  howTo: ['Read the rule, then pick stops from the list or by number keys. They join your route in the order you pick them.', 'Watch the route total and the map. Use “Undo” to remove the last stop.', 'Press “Check my journey”. If it does not fit, you get one more try for half points.'],
  levels: { easy: 'Two stops and generous limits.', medium: 'Three stops and tighter limits.', hard: 'More cities to choose from and very tight limits.' },
  continent: false,
  passText: 'Plan at least 4 of the 5 journeys correctly on Medium or Hard.',
  async load() {
    const [countries, geo, tz] = await Promise.all([loadCountries(), loadGeo(), fetch(asset('data/geo/timezones.json?v=3')).then(r => r.json())]);
    const zones = tz.zones.slice().reverse().map(z => ({ z: z.z, polys: z.r.map(r => [r]) }));
    const at = (lat, lon) => { for (const z of zones) if (inPolygons(z.polys, lon, lat)) return z.z; return null; };
    const cities = [];
    countries.filter(c => c.kind === 'country' && c.cap && CONTINENTS.includes(c.cont)).forEach(c => {
      let z = at(c.cap.lat, c.cap.lon);
      for (const d of [0.2, 0.5, 1]) { if (z !== null) break; for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { z = at(c.cap.lat + a, c.cap.lon + b); if (z !== null) break; } }
      if (z !== null) cities.push({ id: c.id, city: c.cap.name, country: c.display, lat: c.cap.lat, lon: c.cap.lon, tz: z, c });
    });
    return { cities, geo: geo.countries.filter(g => g.p && g.p.length && g.bb) };
  },
  async play(ctx) {
    const { cities, geo } = ctx.data, lvl = ctx.level, used = new Set();
    const chs = shuffle(TYPES).map(t => { const c = makeChallenge(t, lvl, cities, used); if (c) used.add(c.start.id); return c; }).filter(Boolean);
    const n = chs.length;
    ctx.stage.innerHTML = `<div class="bj"><div class="ac-panel bj-brief"><p class="ac-eyebrow bj-kind"></p><p class="bj-rule" aria-live="polite"></p><details class="bj-lesson"><summary>How time zones work</summary><p>Earth turns 15° every hour, so the world is split into time zones about 15° wide. Clocks are set from <b>UTC</b> (world time). A place at UTC+3 is 3 hours ahead of UTC; a place at UTC−5 is 5 hours behind. Going east, clocks get later. Some countries use half-hour or quarter-hour offsets.</p><p class="ac-fb-meta">Time zones: Natural Earth (public domain), standard time. Daylight saving time is not counted.</p></details></div>
      <div class="bj-main"><div class="bj-side"><div class="ac-panel bj-route"><h3>Your route</h3><ol class="bj-legs"></ol><div class="bj-total"></div>
          <div class="bj-actions"><button type="button" class="ac-btn ac-btn-ghost" id="bj-undo">Undo</button><button type="button" class="ac-btn" id="bj-check" disabled>Check my journey</button></div></div>
        <div class="bj-cands" role="group" aria-label="Cities you can add"></div></div>
        <div class="ac-map bj-map"></div></div><p class="ac-fine bj-note">${esc(NOTE)}</p><div class="ac-fb-slot"></div></div>`;
    const S = q => ctx.stage.querySelector(q);
    const kindEl = S('.bj-kind'), ruleEl = S('.bj-rule'), lesson = S('.bj-lesson'), legsEl = S('.bj-legs'), totalEl = S('.bj-total'), candsEl = S('.bj-cands'), undo = S('#bj-undo'), check = S('#bj-check');
    const map = new PinMap(S('.bj-map'), geo, { region: 'world', onPick: null });
    ctx.onCleanup(() => map.destroy());
    let good = 0;
    for (let i = 0; i < n; i++) {
      const ch = chs[i], tzType = ch.type.startsWith('tz');
      ctx.progress(i, n, `Journey ${i + 1} of ${n}`);
      kindEl.textContent = { budget: 'Distance limit', loop: 'Round trip', hops: 'Short hops only', 'tz-ahead': 'Time-zone puzzle', 'tz-window': 'Time-zone puzzle' }[ch.type];
      ruleEl.innerHTML = ch.rule; lesson.hidden = !tzType; lesson.open = tzType && i < 2 && lvl === 'easy';
      let route = [], tries = 0, done = false, result = null;
      const allPts = [ch.start, ...ch.cands, ...(ch.goal ? [ch.goal] : [])];
      const box = [Math.min(...allPts.map(p => p.lon)) - 3, Math.min(...allPts.map(p => p.lat)) - 3, Math.max(...allPts.map(p => p.lon)) + 3, Math.max(...allPts.map(p => p.lat)) + 3];
      map.home(); map.focus(box[2] - box[0] > 200 ? [-180, -58, 180, 84] : box, 0.35);
      const paint = () => {
        const pts = [ch.start, ...route, ...(ch.type === 'loop' ? [ch.start] : ch.goal ? [ch.goal] : [])];
        const L = legs(pts), tot = sum(L);
        legsEl.innerHTML = `<li class="is-start"><b>${esc(ch.start.city)}</b> <small>${esc(ch.start.country)}${tzType ? ' · ' + offTxt(ch.start.tz) : ''}</small></li>` +
          pts.slice(1).map((p, j) => `<li><span class="bj-leg">${formatDistance(L[j])}</span><b>${esc(p.city)}</b> <small>${p === ch.start ? 'back home' : p === ch.goal ? 'goal' : esc(p.country)}${tzType && p !== ch.start ? ' · ' + offTxt(p.tz) + (ch.local ? ' · ' + clock(ch.local(p)) : '') : ''}</small></li>`).join('');
        const lim = ch.type === 'budget' || ch.type === 'loop' ? ch.limit : null;
        totalEl.innerHTML = `<span>Total: <b>${formatDistance(tot)}</b>${lim ? ` of ${nf(lim)} km` : ''}</span>${lim ? `<i class="bj-bar${tot > lim ? ' is-over' : ''}"><i style="width:${Math.min(100, tot / lim * 100)}%"></i></i>` : ''}<span class="bj-count">${route.length} of ${ch.k} stops chosen</span>`;
        candsEl.querySelectorAll('button').forEach(b => { const c = ch.cands[+b.dataset.i], k = route.indexOf(c); b.setAttribute('aria-pressed', String(k >= 0)); b.querySelector('.bj-order').textContent = k >= 0 ? String(k + 1) : ''; b.disabled = done || (k < 0 && route.length >= ch.k); });
        check.disabled = done || route.length !== ch.k; undo.disabled = done || !route.length;
        map.marks = { route: pts.map((p, j) => ({ lat: p.lat, lon: p.lon, label: (j === 0 || p === ch.goal) && !(j > 0 && p === ch.start) ? p.city : '', mark: j === 0 || p === ch.start ? 'S' : p === ch.goal ? 'G' : String(j), done: j > 0 && j <= route.length, current: j === 0 || p === ch.goal })), dots: ch.cands.filter(c => !route.includes(c)).map(c => ({ lat: c.lat, lon: c.lon, r: 6, color: '#9cc3ff', label: lvl === 'hard' ? '' : c.city })) };
        map.draw();
      };
      candsEl.innerHTML = ch.cands.map((c, j) => `<button type="button" class="bj-cand" data-i="${j}" aria-pressed="false"><kbd aria-hidden="true">${j < 9 ? j + 1 : 0}</kbd>${flagImg(c.c, 'ac-flag ac-flag-mini')}<span><b>${esc(c.city)}</b><small>${esc(c.country)}${tzType ? ' · ' + offTxt(c.tz) : ` · ${formatDistance(distanceKm(ch.start, c))} from ${esc(ch.start.city)}`}</small></span><span class="bj-order" aria-hidden="true"></span></button>`).join('');
      const toggle = j => { if (done) return; const c = ch.cands[j]; if (!c) return; const k = route.indexOf(c); if (k >= 0) route.splice(k, 1); else if (route.length < ch.k) route.push(c); Sound.play('tap'); paint(); ctx.say(`${c.city} ${k >= 0 ? 'removed' : 'added'}. ${route.length} of ${ch.k} stops.`); };
      candsEl.onclick = e => { const b = e.target.closest('.bj-cand'); if (b) toggle(+b.dataset.i); };
      undo.onclick = () => { route.pop(); paint(); };
      const off = ctx.listen(document, 'keydown', e => { if (done || (e.target.closest && e.target.closest('input,select,textarea,canvas'))) return; if (e.metaKey || e.ctrlKey || e.altKey) return; const d = parseInt(e.key, 10); if (!isNaN(d)) { e.preventDefault(); toggle(d === 0 ? 9 : d - 1); } });
      paint();
      ctx.say(`Journey ${i + 1}. ${ruleEl.textContent}`);
      result = await new Promise((res, rej) => {
        ctx.onQuit(() => rej(QUIT));
        check.onclick = () => {
          const r = ch.check(route.slice()); tries++;
          if (r.ok) return res({ ...r, tries });
          Sound.play('bad');
          if (tries >= 2) return res({ ...r, tries });
          totalEl.insertAdjacentHTML('beforeend', `<p class="bj-retry" role="alert">${r.why} You have one more try.</p>`);
        };
      });
      done = true; off(); paint();
      const show = ch.example;
      let pts = 0;
      if (result.ok) { pts = Math.round((result.used ? 800 + 200 * (1 - result.used) : 1000) * (result.tries > 1 ? 0.5 : 1)); good++; ctx.hit(pts, { bonus: false }); }
      else ctx.miss(0, `${ruleEl.textContent.replace(/\s+/g, ' ')} One answer: ${show.map(c => esc(c.city)).join(', ')}.`);
      if (!result.ok) { route = show.slice(); paint(); }
      await ctx.feedback({ ok: result.ok, title: result.ok ? (result.tries > 1 ? 'Fixed it! The journey works.' : 'Journey approved!') : 'This journey breaks the rule.', points: pts,
        html: `<p>${result.why}</p>${!result.ok ? `<p>One journey that works is shown on the map: ${show.map(c => esc(c.city)).join(' → ')}.</p>` : ''}<p class="ac-fb-meta">${esc(NOTE)}</p>`, next: i === n - 1 ? 'See results' : 'Next journey' });
    }
    ctx.progress(n, n, 'Done');
    const max = n * 1000, score = ctx.stats.score;
    return { max, accuracy: good / n, pass: good >= Math.min(4, n), tone: good === n ? 'gold' : good >= 4 ? 'silver' : good >= 3 ? 'bronze' : 'locked', summary: `${good} of ${n} journeys planned`,
      headline: good >= 4 ? 'Master route planner!' : 'Planning complete', tiles: [['Journeys that fit', `${good} of ${n}`], ['Score', `${nf(score)} of ${nf(max)}`]], note: NOTE + ' City positions: CIA World Factbook. Time zones: Natural Earth.' };
  }
};
