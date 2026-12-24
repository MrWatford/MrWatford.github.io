// Park Ranger — the 61 national parks in the 50 states: which state, find the state on the map, and pin the park.
import { loadAll, drawMap, el, fmt } from './usa-map.js';
import { $, esc, shuffle, sample, levelPicker, hud, choose, next, results, moreGames } from './game-kit.js';
import { GAMES } from './games-meta.js';

const GAME = GAMES.find(g => g.id === 'park-ranger');
const LEVELS = [
  { name: 'Which state?', blurb: 'A national park is named. Choose the state it is in.', tag: 'Starter', diff: 'easy' },
  { name: 'Find the state', blurb: 'Click the park’s state on a blank map. Two tries each.', tag: 'Explorer', diff: 'standard' },
  { name: 'Pin the park', blurb: 'Click where the park is. Within 150 miles counts!', tag: 'Challenge', diff: 'hard' }
];
const ROUNDS = 10, PASS = 8, R_MILES = 150;
const D2R = Math.PI / 180;
export const miles = (a, b) => { const dLat = (b[1] - a[1]) * D2R, dLon = (b[0] - a[0]) * D2R; const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * D2R) * Math.cos(b[1] * D2R) * Math.sin(dLon / 2) ** 2; return 2 * 3958.8 * Math.asin(Math.sqrt(h)); };

loadAll().then(data => {
  const root = $('#ug-root');
  moreGames($('#ug-more'), GAME.id);
  const parks = data.parks.filter(p => p.states.length); // the two parks in U.S. territories are left out of state questions
  const menu = () => levelPicker(root, GAME, LEVELS, play, `<p class="ug-help">${parks.length} national parks in the 50 states (National Park Service list; 2 more are in U.S. territories).</p>`);
  const profile = p => `<div class="ug-park"><strong>${esc(p.full)}</strong><br>${esc(p.where)} · national park since ${esc(p.established)} · ${fmt(p.acres)} acres</div>`;

  async function play(L) {
    const lv = LEVELS[L], targets = sample(parks, ROUNDS), review = [];
    let score = 0;
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="pr-hud"></div><p class="ug-prompt" id="pr-q"></p>
      <div class="ug-play"><div class="ug-map" id="pr-map"></div><div class="ug-side"><div id="pr-side"></div><p class="ug-help" id="pr-help"></p></div></div></div>`;
    const H = hud($('#pr-hud'));
    $('#pr-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) menu(); });
    let wait = null;
    const map = drawMap($('#pr-map'), data, { layout: 'inset', labels: L === 0, focusable: false, title: 'Map of the United States',
      onPick: (id, ev) => { if (wait) wait(id, ev); } });
    if (L) map.labels(false);
    const pins = el('g', null, map.gPins);
    $('#pr-help').textContent = L === 0 ? 'Press 1–4 or choose a button. The map shows where the park is after you answer.' : L === 1 ? 'Click or tap a state. Alaska and Hawaii are in the boxes at the lower left.' : `Click the map where you think the park is. Within ${R_MILES} miles (straight-line) is a hit.`;
    for (let r = 0; r < ROUNDS; r++) {
      const p = targets[r];
      H.set({ round: r + 1, total: ROUNDS, score });
      map.clearMarks('ug-good'); map.clearMarks('ug-bad'); pins.innerHTML = '';
      const names = p.states.map(id => data.byId[id].name);
      let ok = false, note = '';
      if (L === 0) {
        $('#pr-q').innerHTML = `<em>${esc(p.full)}</em> is in which state?`;
        const ans = names[0];
        const choices = shuffle([ans].concat(sample(data.states.filter(s => !p.states.includes(s.id)), 3).map(s => s.name)));
        const res = await choose($('#pr-side'), choices, ans, { why: names.length > 1 ? `It is shared by ${esc(names.join(' and '))}.` : '' });
        ok = res.ok; note = res.ok ? ans : 'you chose ' + res.choice;
      } else if (L === 1) {
        $('#pr-q').innerHTML = `Click the state with <em>${esc(p.full)}</em>`;
        $('#pr-side').innerHTML = '<p class="ug-feedback" role="status" aria-live="polite"></p>';
        const fb = $('#pr-side .ug-feedback');
        for (let k = 0; k < 2; k++) {
          const id = await new Promise(res => { wait = res; }); wait = null;
          if (p.states.includes(id)) { ok = true; break; }
          if (!data.byId[id] || data.byId[id].isDC) { k--; continue; }
          map.mark(id, 'ug-bad'); fb.className = 'ug-feedback no'; fb.textContent = `That’s ${data.byId[id].name}.` + (k === 0 ? ' One more try!' : '');
        }
        fb.className = 'ug-feedback ' + (ok ? 'ok' : 'no'); fb.textContent = ok ? 'You found it!' : `It’s in ${names.join(' and ')}.`;
        note = names.join(', ');
      } else {
        $('#pr-q').innerHTML = `Pin <em>${esc(p.full)}</em> (${esc(p.where)})`;
        $('#pr-side').innerHTML = '<p class="ug-feedback" role="status" aria-live="polite">Click the map.</p>';
        const fb = $('#pr-side .ug-feedback');
        const { ev } = await new Promise(res => { wait = (id, e) => res({ id, ev: e }); }); wait = null;
        const c = map.toSvg(ev.clientX, ev.clientY);
        // turn the click back into lon/lat by searching the projection near the park (simple and exact enough for scoring)
        const guess = invert(map, c.x, c.y, p.states[0]);
        const d = guess ? miles(guess, [p.lon, p.lat]) : Infinity;
        ok = d <= R_MILES;
        const tp = map.point(p.lon, p.lat, p.states[0]);
        el('line', { x1: c.x, y1: c.y, x2: tp[0], y2: tp[1], class: 'ug-line' }, pins);
        el('circle', { cx: c.x, cy: c.y, class: 'ug-pin' }, pins);
        el('circle', { cx: tp[0], cy: tp[1], class: 'ug-pin true' }, pins);
        fb.className = 'ug-feedback ' + (ok ? 'ok' : 'no');
        fb.innerHTML = (isFinite(d) ? `About ${fmt(Math.round(d))} miles away. ` : '') + (ok ? 'Great pin!' : 'The green dot shows the park.');
        note = isFinite(d) ? `${fmt(Math.round(d))} miles off` : 'missed';
      }
      p.states.forEach(id => map.mark(id, 'ug-good'));
      if (L < 2) { const tp = map.point(p.lon, p.lat, p.states[0]); el('circle', { cx: tp[0], cy: tp[1], class: 'ug-pin true' }, pins); }
      $('#pr-side').insertAdjacentHTML('beforeend', profile(p));
      if (ok) score++;
      review.push({ q: p.full, a: note, ok });
      H.set({ round: r + 1, total: ROUNDS, score });
      await next($('#pr-side'), r < ROUNDS - 1 ? 'Next park →' : 'See my results');
    }
    results(root, { game: GAME, level: L, levelName: lv.name, score, max: ROUNDS, pass: score >= PASS, difficulty: lv.diff,
      condition: `Got ${PASS}+ of ${ROUNDS} national parks right (${lv.name})`, review, again: () => play(L), levels: menu });
  }

  // find the lon/lat whose projected point is nearest the click, starting from the state's box (coarse grid, then refine)
  function invert(map, x, y, sid) {
    const st = data.geo.states.find(s => s.id === sid);
    let lo = [180, 90, -180, -90];
    st.p.forEach(pl => { const r = pl[0]; for (let i = 0; i < r.length; i += 2) { lo[0] = Math.min(lo[0], r[i]); lo[2] = Math.max(lo[2], r[i]); lo[1] = Math.min(lo[1], r[i + 1]); lo[3] = Math.max(lo[3], r[i + 1]); } });
    let best = null, bd = Infinity, span = [lo[2] - lo[0] + 30, lo[3] - lo[1] + 20], c0 = [(lo[0] + lo[2]) / 2, (lo[1] + lo[3]) / 2];
    for (let it = 0; it < 5; it++) {
      for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) {
        const ll = [c0[0] - span[0] / 2 + span[0] * i / 20, c0[1] - span[1] / 2 + span[1] * j / 20];
        const q = map.point(ll[0], ll[1], sid), dd = (q[0] - x) ** 2 + (q[1] - y) ** 2;
        if (dd < bd) { bd = dd; best = ll; }
      }
      c0 = best; span = [span[0] / 5, span[1] / 5];
    }
    return best;
  }
  menu();
}).catch(e => { console.error(e); $('#ug-root').innerHTML = '<div class="ug-panel"><p>Sorry — the game could not load.</p></div>'; });
