// Around the World — lead an expedition across all six inhabited continents.
// Each stop has a location task (find it on the map) and a skill task (direction, climate, legend, crowding or flags).
import { loadCountries, loadGeo, loadFeatures, cleanNeighbors, askChoice, shuffle, sample, pick, esc, flagImg, clamp, CONTINENTS, Sound, QUIT } from '../academy.js?v=3';
import { distanceKm, formatDistance, wrapLon, compassWord } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';
import { loadClimate, climateAt, GROUPS, CLIMATE_SOURCE } from '../climate.js?v=3';

const SCALE = { easy: 1400, medium: 900, hard: 600 };
const SKILL_PTS = 500;
const THE = /^(Dead Sea|Caspian Sea|Great Lakes|Alps|Himalayas|Rocky Mountains|Great Dividing Range|Sahara|Gobi Desert|Arabian Desert)$/;
const nm = p => (THE.test(p.name) ? 'the ' : '') + p.name;
const nf = n => Math.round(n).toLocaleString('en-US');
/** Direction on the flat map (not the great-circle heading), using the shorter way east or west. */
const mapDir = (a, b) => { const dLon = wrapLon(b.lon - a.lon), dLat = b.lat - a.lat, mid = (a.lat + b.lat) / 2; return compassWord((Math.atan2(dLon * Math.cos(mid * Math.PI / 180), dLat) * 180 / Math.PI + 360) % 360); };

// Map-legend and scale lesson: a small original map with a key.
const LEGEND_SVG = `<svg class="aw-legend-map" viewBox="0 0 300 170" role="img" aria-label="A small practice map with a key: a star, a triangle, a blue wavy line, a dashed line and a scale bar">
  <rect width="300" height="170" rx="10" fill="#e9dcb8"/><path d="M0 120q40-20 80-6t70 4 80-16 70 6v62H0z" fill="#9cc3e8"/>
  <path d="M30 20q30 30 20 60t30 50" fill="none" stroke="#2f6fb0" stroke-width="3"/><path d="M120 10l10 40-14 40 20 40" fill="none" stroke="#5a4a2a" stroke-width="1.6" stroke-dasharray="6 4"/>
  <path d="M170 60l10-18 10 18z" fill="#7a5a32"/><path d="M186 66l8-14 8 14z" fill="#7a5a32"/><path d="M84 52l5 10 11 1-8 7 2 11-10-5-10 5 2-11-8-7 11-1z" fill="#b8423a"/>
  <circle cx="220" cy="40" r="4" fill="#333"/><circle cx="160" cy="98" r="4" fill="#333"/>
  <g transform="translate(206 104)"><rect width="86" height="60" rx="6" fill="#fff8e6" stroke="#b3a47c"/><g font-size="8.5" fill="#3a2a08" font-family="system-ui,sans-serif">
    <path d="M10 13l2 4 4 .4-3 2.8.8 4-3.8-2-3.8 2 .8-4-3-2.8 4-.4z" fill="#b8423a"/><text x="20" y="19">Capital</text>
    <path d="M6 33l5-8 5 8z" fill="#7a5a32"/><text x="20" y="32">Mountain</text>
    <path d="M5 42q3-3 6 0t6 0" fill="none" stroke="#2f6fb0" stroke-width="2"/><text x="20" y="45">River</text>
    <path d="M5 54h12" stroke="#5a4a2a" stroke-dasharray="3 2"/><text x="20" y="57">Border</text></g></g>
  <g transform="translate(12 150)"><rect width="40" height="6" fill="#3a2a08"/><rect x="40" width="40" height="6" fill="#fff8e6" stroke="#3a2a08"/><text x="0" y="-3" font-size="8" fill="#3a2a08" font-family="system-ui,sans-serif">0</text><text x="74" y="-3" font-size="8" fill="#3a2a08" font-family="system-ui,sans-serif">200 km</text></g></svg>`;
const LEGEND_QS = [
  { q: 'On this practice map, what does the dashed line show?', a: 'A border between two countries', d: ['A river', 'A road through the mountains', 'The Equator'] },
  { q: 'Which symbol marks the capital city on this practice map?', a: 'The red star', d: ['The black dot', 'The brown triangle', 'The blue line'] },
  { q: 'The scale bar is 200 km long. Two towns sit two scale-bar lengths apart. About how far apart are they?', a: 'About 400 km', d: ['About 200 km', 'About 100 km', 'About 2,000 km'] },
  { q: 'What does the blue wavy line stand for, according to the key?', a: 'A river', d: ['A border', 'A mountain range', 'A coastline'] },
  { q: 'Why does a map need a key (legend)?', a: 'It explains what each symbol and color means', d: ['It shows which way is north', 'It tells the date the map was made', 'It lists every city on Earth'] }
];

export default {
  intro: 'Your expedition will visit every inhabited continent. At each stop, find the place on the map, then use a geography skill to plan the next leg.',
  howTo: ['Find each stop on the unlabeled map and drop a pin (the closer, the more points).', 'Then answer a skill question: directions, climate, map keys, crowding or flags (keys 1–4).', 'At the end, read your expedition journal.'],
  levels: { easy: 'Well-known capitals, generous scoring.', medium: 'Capitals and natural wonders, stricter scoring.', hard: 'Any capital or wonder, faint borders, strict scoring.' },
  continent: false,
  passText: 'Score at least 70% of the possible points on Medium or Hard.',
  async load() {
    const [countries, geo, features, climate] = await Promise.all([loadCountries(), loadGeo(), loadFeatures(), loadClimate().catch(() => null)]);
    cleanNeighbors(countries, geo.countries);
    return { countries, geo: geo.countries.filter(c => c.p && c.p.length && c.bb), features, climate };
  },
  async play(ctx) {
    const { countries, geo, features, climate } = ctx.data, lvl = ctx.level;
    const sov = countries.filter(c => c.kind === 'country' && c.cap && CONTINENTS.includes(c.cont));
    const prof = Object.fromEntries(countries.map(c => [c.id, c]));
    // one stop per continent
    const stops = CONTINENTS.map(cont => {
      let caps = sov.filter(c => c.cont === cont); if (lvl === 'easy') { const big = caps.filter(c => c.population.value >= 15e6); if (big.length) caps = big; }
      const feats = lvl === 'easy' ? [] : features.filter(f => typeof f.lat === 'number' && ['Mountain', 'Lake', 'Island'].includes(f.type) && (f.countries || []).some(id => prof[id] && prof[id].cont === cont));
      if (feats.length && Math.random() < (lvl === 'hard' ? 0.5 : 0.3)) { const f = pick(feats), c = prof[f.countries.find(id => prof[id] && prof[id].cont === cont)]; const where = f.countries.map(id => prof[id] && prof[id].display).filter(Boolean); return { cont, name: f.name, kind: f.type.toLowerCase(), lat: f.lat, lon: f.lon, c, where: where.length > 1 ? where.slice(0, -1).join(', ') + ' and ' + where[where.length - 1] : where[0], about: f.text }; }
      const c = pick(caps); return { cont, name: c.cap.name, kind: 'capital', lat: c.cap.lat, lon: c.cap.lon, c, about: `${c.cap.name} is the ${String(c.cap.role || 'capital').toLowerCase()} of ${c.display}.` };
    });
    // travel east around the globe from a random start
    stops.sort((a, b) => a.lon - b.lon); const s0 = Math.floor(Math.random() * stops.length); const route = [...stops.slice(s0), ...stops.slice(0, s0)];
    const n = route.length;
    const skills = shuffle(['direction', 'climate', 'legend', 'crowd', 'flag', 'direction']);

    ctx.stage.innerHTML = `<div class="aw"><div class="ac-pin-bar ac-panel aw-bar"><div class="aw-stop" aria-live="polite"></div>
        <div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="aw-center">Drop pin at crosshair</button><button type="button" class="ac-btn" id="aw-lock" disabled>Lock in</button></div></div>
      <div class="ac-map aw-map"></div><div class="aw-task"></div><div class="ac-fb-slot"></div></div>`;
    const S = q => ctx.stage.querySelector(q);
    const stopEl = S('.aw-stop'), lock = S('#aw-lock'), task = S('.aw-task');
    let waiting = false, guess = null;
    const map = new PinMap(S('.aw-map'), geo, { region: 'world', faint: lvl === 'hard', onPick: (ll, kbd) => { if (!waiting) return; guess = ll; map.marks.guess = ll; map.draw(); lock.disabled = false; Sound.play('tap'); ctx.say(`Pin dropped. ${kbd ? 'Press Tab to reach Lock in.' : 'Press Lock in when you are ready.'}`); } });
    ctx.onCleanup(() => map.destroy());
    S('#aw-center').onclick = () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2), true);
    const journal = []; let traveled = 0, good = 0, skillRight = 0;
    const trail = k => route.slice(0, k).map((p, j) => ({ lat: p.lat, lon: p.lon, done: true, label: '' }));
    for (let i = 0; i < n; i++) {
      const st = route[i], next = route[(i + 1) % n], prev = i ? route[i - 1] : null;
      ctx.progress(i, n, `Stop ${i + 1} of ${n} · ${st.cont}`);
      if (prev) traveled += distanceKm(prev, st);
      // ---- 1. location task
      stopEl.innerHTML = `<span class="ac-chip">${esc(st.cont)}</span><b>${esc(st.name)}</b><small>${st.kind === 'capital' ? `capital of ${esc(st.c.display)}` : `${esc(st.kind)}${lvl === 'hard' ? '' : ` in ${esc(st.where || st.c.display)}`}`}</small>`;
      task.innerHTML = `<p class="aw-hint ac-panel">Find <b>${esc(st.name)}</b> on the map and drop your pin.${prev ? ` You just left ${esc(nm(prev))}.` : ' Your expedition starts here.'}</p>`;
      map.marks = { route: trail(i), solid: true }; map.home(); guess = null; lock.disabled = true; waiting = true;
      ctx.say(`Stop ${i + 1}: find ${st.name}, ${st.cont}.`);
      await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); lock.onclick = () => { if (guess) res(); }; });
      waiting = false; lock.disabled = true;
      const gl = { lat: clamp(guess.lat, -90, 90), lon: wrapLon(guess.lon) }, km = distanceKm(gl, st);
      const pts = Math.round(1000 * Math.exp(-Math.max(0, km - (st.kind === 'capital' ? 20 : 100)) / SCALE[lvl]));
      map.marks.guess = guess; map.marks.truth = { lat: st.lat, lon: st.lon }; map.marks.label = formatDistance(km); map.frame(guess, st);
      if (pts >= 600) { good++; ctx.hit(pts, { bonus: false, streak: false }); } else ctx.miss(pts, `<b>${esc(st.name)}</b> (${esc(st.cont)}): your pin was ${esc(formatDistance(km))} away`);
      await ctx.feedback({ ok: pts >= 600 ? true : pts >= 250 ? null : false, title: km < 100 ? `Landed! ${formatDistance(km)} away.` : `${formatDistance(km)} away.`, points: pts, html: `<p>${esc(st.about)}</p>`, next: 'Skill task' });
      // ---- 2. skill task
      const kind = skills[i]; let q = null;
      if (kind === 'direction' && i < n - 1) {
        const ans = mapDir(st, next), opts = shuffle(['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'].filter(d => d !== ans)).slice(0, 3);
        q = { lesson: 'Directions', prompt: `Your next stop is <b>${esc(next.name)}</b> (${esc(next.cont)}). Looking at the map, which way will you head?`, options: shuffle([ans, ...opts]).map(d => ({ value: d, html: d[0].toUpperCase() + d.slice(1) })), truth: ans, why: `${esc(next.name)} is at ${Math.abs(next.lat).toFixed(0)}°${next.lat >= 0 ? 'N' : 'S'}, ${Math.abs(next.lon).toFixed(0)}°${next.lon >= 0 ? 'E' : 'W'}, so on the map it lies to the ${ans} of ${esc(nm(st))}. (A plane’s shortest path curves, so its starting heading can be different.)` };
      }
      if (!q && (kind === 'climate' || kind === 'direction') && climate) {
        const cl = climateAt(climate, st.lat, st.lon, 6);
        if (cl) { const keys = Object.keys(GROUPS), opts = shuffle(keys.filter(k => k !== cl.group)).slice(0, 3);
          q = { lesson: 'Climate detective', prompt: `The Köppen climate map puts ${esc(st.name)} in the <span class="mc-kg" style="--kg:${cl.color}"><i></i>${esc(cl.groupName)}</span> group (${esc(cl.code)}: ${esc(cl.name.toLowerCase())}). Which description fits?`, options: shuffle([cl.group, ...opts]).map(k => ({ value: k, html: esc(GROUPS[k].clue) })), truth: cl.group, why: `${esc(cl.groupName)}: ${esc(GROUPS[cl.group].clue)} Source: ${esc(CLIMATE_SOURCE)}.` }; }
      }
      if (!q && kind === 'legend') {
        const L = pick(LEGEND_QS);
        q = { lesson: 'Map legend and scale', pre: LEGEND_SVG, prompt: esc(L.q), options: shuffle([L.a, ...L.d]).map(x => ({ value: x, html: esc(x) })), truth: L.a, why: 'A map key (legend) explains the symbols. A scale bar shows how much real distance a length on the map stands for.' };
      }
      if (!q && kind === 'crowd') {
        const nb = st.c.nb.map(id => prof[id]).filter(x => x && x.density && st.c.density && Math.max(x.density.value, st.c.density.value) / Math.min(x.density.value, st.c.density.value) > 1.3);
        if (nb.length) { const o = pick(nb), a = st.c, win = a.density.value > o.density.value ? a : o;
          q = { lesson: 'Population density', prompt: `${esc(a.display)} borders ${esc(o.display)}. Which one has more people per km²?`, options: [a, o].map(c => ({ value: c.id, html: `${flagImg(c, 'ac-flag ac-flag-mini')}${esc(c.display)}` })), truth: win.id, why: `Population density means people per km². ${esc(a.display)}: ${nf(a.density.value)} (${a.density.year}). ${esc(o.display)}: ${nf(o.density.value)} (${o.density.year}). Source: World Bank.` }; }
      }
      if (!q) {
        const others = sample(sov.filter(c => c.cont === st.cont && c.id !== st.c.id), 3);
        q = { lesson: 'Flags', prompt: `Before you leave, the harbor raises ${esc(st.c.display)}’s flag. Which flag is it?`, options: shuffle([st.c, ...others]).map(c => ({ value: c.id, html: `${flagImg(c, 'ac-flag aw-flagopt')}<span class="sr-only">${esc(c.flagAlt || c.display)}</span>` })), truth: st.c.id, why: `${esc(st.c.display)}’s flag: ${esc(st.c.flagAlt || '')}`, cls: 'aw-flags' };
      }
      task.innerHTML = `<div class="ac-panel aw-skill"><p class="ac-eyebrow">${esc(q.lesson)}</p>${q.pre || ''}<p class="aw-q">${q.prompt}</p><div class="aw-choices"></div></div>`;
      task.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      const r = await askChoice(ctx, task.querySelector('.aw-choices'), q.options, q.truth, { cls: q.cls || '' });
      const sp = r.ok ? ctx.hit(SKILL_PTS, { bonus: false, streak: false }) : (ctx.miss(0, `${esc(q.lesson)} at ${esc(st.name)}: ${q.why}`), 0);
      if (r.ok) skillRight++;
      journal.push({ st, km, pts, sp, lesson: q.lesson });
      await ctx.feedback({ ok: r.ok, title: r.ok ? 'Correct!' : 'Not quite.', points: sp, html: `<p>${q.why}</p>`, next: i === n - 1 ? 'Finish the expedition' : `Sail to stop ${i + 2}` });
      map.marks = {}; map.draw();
    }
    traveled += distanceKm(route[n - 1], route[0]);
    // ---- summary journal
    ctx.progress(n, n, 'Journal');
    map.marks = { route: [...route, route[0]].map((p, j) => ({ lat: p.lat, lon: p.lon, label: j < n ? p.name : '', done: true })), solid: true }; map.home();
    task.innerHTML = `<section class="ac-panel aw-journal"><p class="ac-eyebrow">Expedition journal</p><h2>Around the world in ${n} stops</h2>
      <p>You visited <b>${n} continents</b> and traveled about <b>${formatDistance(traveled)}</b> along great circles (shortest paths over the globe, not real routes), ending back at ${esc(route[0].name)}.</p>
      <ol class="aw-log">${journal.map(j => `<li><b>${esc(j.st.name)}</b> <small>${esc(j.st.cont)}</small><span>Pin ${formatDistance(j.km)} away · ${nf(j.pts)} pts</span><span>${esc(j.lesson)}: ${j.sp ? '✓' : '✗'}</span></li>`).join('')}</ol>
      <button type="button" class="ac-btn ac-btn-big" id="aw-done">See my results</button></section>`;
    S('.aw-bar').hidden = true;
    const done = S('#aw-done'); setTimeout(() => done.focus({ preventScroll: true }), 60); done.scrollIntoView({ block: 'nearest' });
    await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); done.onclick = res; });
    const max = n * (1000 + SKILL_PTS), score = ctx.stats.score, ratio = score / max;
    return { max, accuracy: (good + skillRight) / (2 * n), pass: ratio >= 0.7, tone: ratio >= 0.88 ? 'gold' : ratio >= 0.75 ? 'silver' : ratio >= 0.55 ? 'bronze' : 'locked', summary: `${score} of ${max} points`,
      headline: ratio >= 0.7 ? 'World expedition complete!' : 'Expedition finished', tiles: [['Close pins', `${good} of ${n}`], ['Skill tasks', `${skillRight} of ${n}`], ['Distance', formatDistance(traveled)]], note: 'Distances are great-circle distances, not real routes. Numbers: World Bank and CIA World Factbook.' };
  }
};
