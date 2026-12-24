// Mystery Country — clues unlock one at a time; name the country from a list or on the map.
// Fewer clues = more points. After each round the game shows how every clue narrowed the search.
import { loadCountries, loadGeo, cleanNeighbors, coastOf, shuffle, sample, esc, flagImg, CONTINENTS, Sound, QUIT } from '../academy.js?v=3';
import { inPolygons, wrapLon } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';
import { loadClimate, climateAt, CLIMATE_SOURCE } from '../climate.js?v=3';

const ROUNDS = 5;
const PTS = [1000, 850, 700, 550, 400, 250];          // points if solved after 1, 2, … 6 clues
const STRIKES = { easy: 4, medium: 3, hard: 3 };
const CHOICES = { easy: 4, medium: 6 };
const nf = n => Math.round(n).toLocaleString('en-US');
const yr = y => typeof y === 'number' ? String(y) : 'Factbook estimate';
const near = (a, b) => a && b && a / b > 0.7 && a / b < 1.43;   // within about 30%
const coastBand = km => km < 500 ? 1 : km < 2500 ? 2 : km < 10000 ? 3 : 4;
const sameCoast = (a, b) => a.coastal === b.coastal && (a.km == null || b.km == null || coastBand(a.km) === coastBand(b.km));
const hemi = c => c.cap ? `${c.cap.lat >= 0 ? 'north' : 'south'} of the Equator and ${c.cap.lon >= 0 ? 'east' : 'west'} of the Prime Meridian` : '';
const sameHemi = (a, b) => !a.cap || !b.cap ? true : (a.cap.lat >= 0) === (b.cap.lat >= 0) && (a.cap.lon >= 0) === (b.cap.lon >= 0);

/** Hide the country's own names (and its capital) inside a description. */
function redact(text, c) {
  let t = String(text || '');
  const names = [c.name, c.display, c.official, ...(c.alt || []), ...(c.capitals || []).map(x => x.name)].filter(n => n && n.length > 2).sort((a, b) => b.length - a.length);
  names.forEach(n => { t = t.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '▒▒▒▒'); });
  return t;
}

function cluesFor(c, byId, climate) {
  const g = c.geography || {}, nb = c.nb;
  const out = [];
  out.push({ tag: 'Location', text: `It is in <b>${esc(c.cont)}</b>.${c.cap ? ` Its capital is ${hemi(c)}.` : ''}`,
    why: `The continent and the hemispheres cut the list down fast.`, test: x => x.cont === c.cont && sameHemi(x, c) });
  const co = coastOf(c), landlocked = !co.coastal, coast = co.km ? `about <b>${nf(co.km)} km</b> of coastline` : 'a coastline';
  out.push({ tag: 'Borders and coast', text: landlocked ? `It is <b>landlocked</b> (no coastline) and shares land borders with <b>${nb.length}</b> ${nb.length === 1 ? 'country' : 'countries'}.`
    : nb.length ? `It has ${coast} and shares land borders with <b>${nb.length}</b> ${nb.length === 1 ? 'country' : 'countries'}.` : `It has ${coast} and <b>no land borders at all</b>: it is surrounded by water.`,
    why: landlocked ? 'Landlocked countries are rare, so this is a strong clue.' : nb.length ? 'Counting neighbors is a classic geographer’s trick.' : 'Countries with no land borders are islands or groups of islands.',
    test: x => sameCoast(coastOf(x), co) && x.nb.length === nb.length });
  const cl = climate && c.cap ? climateAt(climate, c.cap.lat, c.cap.lon) : null;
  out.push({ tag: 'Climate detective', html: cl ? `<span class="mc-kg" style="--kg:${cl.color}"><i></i>${esc(cl.groupName)} · ${esc(cl.name)} <small>(${esc(cl.code)})</small></span>` : '',
    text: `${cl ? 'Around its capital the climate zone is shown above. ' : ''}${esc(redact(g.climate, c))}`,
    why: cl ? `${esc(cl.groupName)} climates: ${esc(cl.clue)} Climate zones come from ${esc(CLIMATE_SOURCE)}.` : 'A climate description helps you picture the land.',
    test: null });
  out.push({ tag: 'Size and people', text: `Its area is about <b>${nf(c.area.total)} km²</b> (${yr(c.area.year)}), and about <b>${nf(c.population.value)}</b> people lived there in ${yr(c.population.year)}.${c.density ? ` That is ${nf(c.density.value)} people per km² (${yr(c.density.year)}).` : ''}`,
    why: 'Area and population together tell you whether a country is big or small, crowded or roomy. Population density is people ÷ area.',
    test: x => near(x.area.total, c.area.total) && near(x.population.value, c.population.value) });
  if (nb.length >= 2) {
    const two = sample(nb, 2).map(id => byId[id]);
    out.push({ tag: 'Neighbors', text: `Two of its neighbors are <b>${esc(two[0].display)}</b> and <b>${esc(two[1].display)}</b>.`, why: 'Neighbor names pin the country to one spot on the map.', test: x => two.every(t => x.nb.includes(t.id)) });
  } else if (nb.length === 1) {
    const one = byId[nb[0]];
    out.push({ tag: 'Neighbors', text: `Its only land neighbor is <b>${esc(one.display)}</b>.`, why: 'A country with just one neighbor is easy to find next to it.', test: x => x.nb.length === 1 && x.nb.includes(one.id) });
  } else {
    const hi = g.highest || [];
    out.push({ tag: 'Highest point', text: `Its highest point, <b>${esc(redact(hi[0], c))}</b>, rises <b>${nf(hi[1])} m</b> above sea level.`, why: 'The highest point is a fingerprint: no two countries share one.', test: x => (x.geography.highest || [])[0] === hi[0] });
  }
  out.push({ tag: 'Flag', html: flagImg(c, 'ac-flag mc-flag'), text: 'Here is its flag.', why: 'The flag is the last and biggest clue.', test: x => x.id === c.id });
  return out;
}

export default {
  intro: 'A country is hiding behind six clues. Unlock them one at a time and name the mystery country. The fewer clues you need, the more points you earn.',
  howTo: ['Read the first clue. Make a guess, or unlock another clue.', 'Pick your answer from the list, or click the country on the map and press “Lock in”.', 'A wrong guess unlocks the next clue for you. After each country, see how every clue narrowed the search.'],
  levels: { easy: 'Big, well-known countries. Choose from 4 answers.', medium: 'Countries of any size. Choose from 6 answers.', hard: 'Every country. Type the name (the list helps you spell it).' },
  continentNote: 'Keep every mystery country on one continent, or play the whole world.',
  option: { label: 'Answer by', values: [['list', 'Picking from a list'], ['map', 'Clicking the map']] },
  optDefault: 'list',
  passText: 'Score at least 60% of the possible points on Medium or Hard.',
  async load() {
    const [countries, geo, climate] = await Promise.all([loadCountries(), loadGeo(), loadClimate().catch(() => null)]);
    return { countries, geo: geo.countries.filter(c => c.p && c.p.length && c.bb), climate };
  },
  async play(ctx) {
    const { countries, geo, climate } = ctx.data, lvl = ctx.level, mode = ctx.opt;
    const geoById = Object.fromEntries(geo.map(g => [g.id, g]));
    const ALL = countries.filter(c => c.kind === 'country' && CONTINENTS.includes(c.cont) && c.geography && c.area && c.population);
    cleanNeighbors(countries, geo);
    const byId = Object.fromEntries(ALL.map(c => [c.id, c]));
    let pool = ALL.filter(c => c.cap && geoById[c.id] && (ctx.continent === 'world' || c.cont === ctx.continent));
    if (lvl === 'easy') { const big = pool.filter(c => c.population.value >= 20e6); pool = big.length >= ROUNDS ? big : pool.sort((a, b) => b.population.value - a.population.value).slice(0, 12); }
    else if (lvl === 'medium') { const mid = pool.filter(c => c.population.value >= 1e6); if (mid.length >= ROUNDS) pool = mid; }
    const targets = sample(pool, Math.min(ROUNDS, pool.length)), n = targets.length;

    ctx.stage.innerHTML = `<div class="mc"><div class="mc-board">
        <section class="ac-panel mc-clues" aria-labelledby="mc-h"><div class="mc-head"><h2 id="mc-h">Case file</h2><span class="mc-worth" aria-live="polite"></span></div><ol class="mc-list"></ol>
          <div class="mc-tools"><button type="button" class="ac-btn ac-btn-ghost" id="mc-more">Unlock next clue</button><span class="mc-strikes" aria-live="polite"></span></div></section>
        <section class="mc-answer" aria-label="Your answer"></section></div><div class="ac-fb-slot"></div></div>`;
    const list = ctx.stage.querySelector('.mc-list'), worth = ctx.stage.querySelector('.mc-worth'), more = ctx.stage.querySelector('#mc-more'), strikesEl = ctx.stage.querySelector('.mc-strikes'), ans = ctx.stage.querySelector('.mc-answer');
    let map = null;
    if (mode === 'map') {
      ans.innerHTML = `<div class="ac-pin-bar ac-panel mc-mapbar"><p class="mc-pick" aria-live="polite">Click a country, then lock it in.</p><div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="mc-center">Pick at crosshair</button><button type="button" class="ac-btn" id="mc-lock" disabled>Lock in</button></div></div><div class="ac-map mc-map"></div>`;
      map = new PinMap(ans.querySelector('.ac-map'), geo, { region: ctx.continent, onPick: null });
      ctx.onCleanup(() => map.destroy());
    }
    let solvedAt = [], good = 0;
    for (let i = 0; i < n; i++) {
      const c = targets[i], clues = cluesFor(c, byId, climate);
      ctx.progress(i, n, `Country ${i + 1} of ${n}`);
      let shown = 0, strikes = 0, wrongIds = [];
      const paintWorth = () => { worth.innerHTML = `Worth <b>${nf(PTS[shown - 1])}</b> points`; strikesEl.textContent = `${STRIKES[lvl] - strikes} wrong ${STRIKES[lvl] - strikes === 1 ? 'guess' : 'guesses'} left`; more.disabled = shown >= clues.length; more.textContent = shown >= clues.length ? 'All clues unlocked' : `Unlock clue ${shown + 1} (−${nf(PTS[shown - 1] - PTS[shown])})`; };
      const reveal = () => {
        const k = clues[shown++]; const li = document.createElement('li'); li.className = 'mc-clue';
        li.innerHTML = `<span class="mc-num">${shown}</span><div><p class="mc-tag">${esc(k.tag)}</p>${k.html ? `<div class="mc-extra">${k.html}</div>` : ''}<p>${k.text}</p></div>`;
        list.appendChild(li); paintWorth(); ctx.say(`Clue ${shown}. ${li.textContent}`);
      };
      list.innerHTML = ''; reveal(); if (lvl === 'easy') reveal();
      // ---- answer controls
      let choose;
      const outcome = await new Promise((resolve, reject) => {
        ctx.onQuit(() => reject(QUIT));
        let done = false;
        const finish = v => { if (done) return; done = true; more.onclick = null; resolve(v); };
        more.onclick = () => { if (shown < clues.length) { reveal(); Sound.play('tap'); } };
        const guess = id => {
          if (done) return;
          if (id === c.id) return finish({ ok: true });
          strikes++; wrongIds.push(id); Sound.play('bad');
          const g = byId[id], bad = clues.slice(0, shown).findIndex(k => k.test && !k.test(g));
          const note = bad >= 0 ? `${g.display} does not fit clue ${bad + 1} (${clues[bad].tag.toLowerCase()}).` : `${g.display} fits the clues so far, so that was a smart guess. Another clue will help.`;
          if (strikes >= STRIKES[lvl] || shown >= clues.length) return finish({ ok: false, note });
          reveal(); ctx.say(`Not ${g.display}. ${note}`);
          return note;
        };
        if (mode === 'map') {
          const lock = ans.querySelector('#mc-lock'), pickEl = ans.querySelector('.mc-pick'); let sel = null;
          map.marks = {}; map.home(); lock.disabled = true; pickEl.textContent = 'Click a country, then lock it in.';
          const paintLit = () => { map.marks.lit = wrongIds.map(id => [map.byId[id], 'rgba(226,87,76,.55)']); map.marks.country = sel ? map.byId[sel] : null; map.draw(); };
          map.opts.onPick = ll => {
            const lon = wrapLon(ll.lon), hitG = geo.find(gg => byId[gg.id] && lon >= gg.bb[0] - 1 && lon <= gg.bb[2] + 1 && ll.lat >= gg.bb[1] - 1 && ll.lat <= gg.bb[3] + 1 && inPolygons(gg.p, lon, ll.lat));
            if (!hitG) { sel = null; lock.disabled = true; pickEl.textContent = 'That spot is not one of the countries in this game. Try land.'; paintLit(); return; }
            if (wrongIds.includes(hitG.id)) { pickEl.textContent = `You already ruled out ${byId[hitG.id].display}.`; return; }
            sel = hitG.id; lock.disabled = false; pickEl.textContent = 'Country selected. Press “Lock in” to guess it.'; Sound.play('tap'); paintLit(); ctx.say('Country selected. Press Lock in.');
          };
          ans.querySelector('#mc-center').onclick = () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2));
          lock.onclick = () => { if (!sel) return; const id = sel; sel = null; lock.disabled = true; const r = guess(id); if (typeof r === 'string') { pickEl.textContent = `Not ${byId[id].display}. ${r}`; paintLit(); } };
          paintLit();
        } else if (lvl === 'hard') {
          const names = ALL.filter(x => ctx.continent === 'world' || x.cont === ctx.continent).map(x => x.display).sort();
          ans.innerHTML = `<form class="ac-panel mc-type"><label for="mc-in">Name the mystery country</label><div class="mc-type-row"><input id="mc-in" list="mc-names" autocomplete="off" spellcheck="false" placeholder="Start typing a country…"><button class="ac-btn" type="submit">Guess</button></div><datalist id="mc-names">${names.map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist><p class="mc-msg" aria-live="polite"></p></form>`;
          const f = ans.querySelector('form'), inp = f.querySelector('input'), msg = f.querySelector('.mc-msg');
          const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
          f.onsubmit = e => { e.preventDefault(); const v = norm(inp.value); if (!v) return;
            const hit = ALL.find(x => [x.display, x.name, x.official, ...(x.alt || [])].some(s => s && norm(s) === v));
            if (!hit) { msg.textContent = 'That name is not on the list. Check the spelling, or pick a name from the suggestions.'; inp.select(); return; }
            if (wrongIds.includes(hit.id)) { msg.textContent = `You already ruled out ${hit.display}.`; return; }
            const r = guess(hit.id); inp.value = ''; if (typeof r === 'string') msg.textContent = `Not ${hit.display}. ${r}`; };
          setTimeout(() => inp.focus({ preventScroll: true }), 50);
        } else {
          const k = CHOICES[lvl], same = ALL.filter(x => x.id !== c.id && x.cont === c.cont);
          const opts = shuffle([c, ...sample(same.length >= k - 1 ? same : ALL.filter(x => x.id !== c.id), k - 1)]);
          ans.innerHTML = `<div class="ac-panel mc-pickbox"><p class="mc-pickh">Which country is it?</p><div class="ac-choices mc-choices" role="group" aria-label="Answer choices">${opts.map((o, j) => `<button type="button" class="ac-choice" data-id="${o.id}"><kbd aria-hidden="true">${j + 1}</kbd><span>${esc(o.display)}</span></button>`).join('')}</div><p class="mc-msg" aria-live="polite"></p></div>`;
          const btns = [...ans.querySelectorAll('.ac-choice')], msg = ans.querySelector('.mc-msg');
          choose = b => { if (!b || b.disabled) return; const r = guess(b.dataset.id); if (typeof r === 'string') { b.disabled = true; b.classList.add('is-wrong'); msg.textContent = `Not ${byId[b.dataset.id].display}. ${r}`; } };
          btns.forEach(b => b.addEventListener('click', () => choose(b)));
          const off = ctx.listen(document, 'keydown', e => { if (done) return off(); if (e.target.closest && e.target.closest('input,select,textarea')) return; const d = parseInt(e.key, 10); if (d >= 1 && d <= btns.length && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); choose(btns[d - 1]); } });
        }
        if (lvl === 'hard' || mode === 'map') {
          const give = document.createElement('button'); give.type = 'button'; give.className = 'ac-btn ac-btn-ghost mc-give'; give.textContent = 'Reveal the answer';
          give.onclick = () => finish({ ok: false, gaveUp: true }); more.parentNode.appendChild(give);
        }
      });
      const used = shown;
      ctx.stage.querySelectorAll('.mc-give').forEach(b => b.remove());
      ans.querySelectorAll('button,input').forEach(b => { b.disabled = true; });
      more.disabled = true;
      // ---- reasoning: how many countries were still possible after each clue?
      let left = ALL.slice();
      const steps = clues.map((k, j) => { if (k.test) left = left.filter(k.test); return { k, n: k.test ? left.length : null, seen: j < used }; });
      while (list.children.length < clues.length) { reveal(); list.lastElementChild.classList.add('is-extra'); }
      if (map) { map.marks.lit = wrongIds.map(id => [map.byId[id], 'rgba(226,87,76,.45)']); map.marks.country = map.byId[c.id]; map.draw(); map.focus(geoById[c.id].bb, 1.2); }
      const pts = outcome.ok ? PTS[used - 1] : 0;
      if (outcome.ok) { good++; solvedAt.push(used); ctx.hit(pts, { bonus: false }); }
      else ctx.miss(0, `<b>${esc(c.display)}</b> (${esc(c.cont)}): ${esc(clues[1].text.replace(/<[^>]+>/g, ''))}`);
      const why = `<p><b>${esc(c.display)}</b> · capital ${esc(c.cap.name)} · ${esc(c.cont)}</p>
        <p class="mc-why-h">How the clues narrowed it down (out of ${ALL.length} countries):</p>
        <ol class="mc-why">${steps.map(s => `<li class="${s.seen ? 'is-seen' : ''}"><b>${esc(s.k.tag)}</b>${s.n !== null ? ` <span class="mc-left">${s.n === 1 ? 'only 1 country left' : `${s.n} countries left`}</span>` : ' <span class="mc-left is-desc">description clue</span>'}<small>${s.k.why}</small></li>`).join('')}</ol>
        ${outcome.note ? `<p class="ac-fb-meta">${esc(outcome.note)}</p>` : ''}
        <p class="ac-fb-meta">Numbers: World Bank and CIA World Factbook; the year is shown with each one.</p>`;
      await ctx.feedback({ ok: outcome.ok ? true : false, title: outcome.ok ? `Solved with ${used} ${used === 1 ? 'clue' : 'clues'}!` : outcome.gaveUp ? `It was ${c.display}.` : `Case closed: it was ${c.display}.`, html: why, points: pts, next: i === n - 1 ? 'See results' : 'Next mystery' });
      if (map) { map.marks = {}; map.home(); }
    }
    ctx.progress(n, n, 'Done');
    const max = n * PTS[lvl === 'easy' ? 1 : 0], score = ctx.stats.score, ratio = score / max;
    const avg = solvedAt.length ? (solvedAt.reduce((a, b) => a + b, 0) / solvedAt.length).toFixed(1) : '—';
    return { max, accuracy: good / n, pass: ratio >= 0.6, tone: ratio >= 0.85 ? 'gold' : ratio >= 0.7 ? 'silver' : ratio >= 0.5 ? 'bronze' : 'locked', summary: `${score} of ${max} points`,
      headline: ratio >= 0.6 ? 'Master detective!' : 'Cases reviewed', tiles: [['Solved', `${good} of ${n}`], ['Clues per solve', avg], ['Score', Math.round(ratio * 100) + '%']] };
  }
};
