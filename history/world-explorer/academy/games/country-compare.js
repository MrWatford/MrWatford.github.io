// Country Comparison — two country profiles side by side, factual questions about their numbers.
// Only measurable facts (land, people, mountains, coasts, location). Cultures are never compared or ranked.
import { loadCountries, loadGeo, cleanNeighbors, coastOf, askChoice, shuffle, sample, pick, esc, flagImg, CONTINENTS, QUIT } from '../academy.js?v=3';
import { distanceKm, formatDistance } from '../../js/geo.js';

const PAIRS = 4, PER = 3;
const SECONDS = { easy: 0, medium: 0, hard: 25 };
const nf = n => Math.round(n).toLocaleString('en-US');
const yr = y => typeof y === 'number' ? String(y) : 'Factbook estimate';
const big = n => n >= 1e9 ? (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + ' billion' : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' million' : nf(n);
const latTxt = v => `${Math.abs(v).toFixed(1)}°${v >= 0 ? 'N' : 'S'}`;
const lonTxt = v => `${Math.abs(v).toFixed(1)}°${v >= 0 ? 'E' : 'W'}`;
const dens = c => c.population.value / c.area.total;
const clearly = (a, b, k = 1.15) => a > 0 && b > 0 && Math.max(a, b) / Math.min(a, b) >= k;

/** Four answer choices around a true value: the truth plus three spread-out decoys, all rounded the same way. */
function numChoices(v, round, fmt, max = Infinity, min = 1) {
  const t = round(v), set = new Set([t]), out = [t];
  for (const f of shuffle([0.5, 0.33, 2, 3, 0.25, 4, 1.6, 0.6, 5, 6])) { const d = round(v * f); if (d >= min && d <= max && !set.has(d)) { set.add(d); out.push(d); } if (out.length === 4) break; }
  return { truth: t, options: shuffle(out).map(x => ({ value: x, html: esc(fmt(x)) })) };
}
const roundNice = v => { if (v < 10) return Math.round(v); const p = Math.pow(10, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };

function questions(a, b, lvl) {
  const A = a.display, B = b.display, qs = [];
  const ab = (prompt, va, vb, more, unit, why) => { if (va === vb) return; const win = (more ? va > vb : va < vb) ? a : b; qs.push({ kind: 'ab', prompt, truth: win.id, why: why || `${A}: ${unit(va, a)}. ${B}: ${unit(vb, b)}.` }); };
  if (clearly(a.area.total, b.area.total)) ab('Which country has the larger area?', a.area.total, b.area.total, true, (v, c) => `${nf(v)} km² (${yr(c.area.year)})`);
  if (clearly(a.population.value, b.population.value)) ab('Which country has more people?', a.population.value, b.population.value, true, (v, c) => `${nf(v)} people (${c.population.year})`);
  const ha = (a.geography.highest || [])[1], hb = (b.geography.highest || [])[1];
  if (ha && hb && Math.abs(ha - hb) > 150) ab('Whose highest point is taller?', ha, hb, true, (v, c) => `${esc(c.geography.highest[0])}, ${nf(v)} m`);
  const ca = coastOf(a), cb = coastOf(b);
  if (ca.coastal !== cb.coastal) qs.push({ kind: 'ab', prompt: 'Which country has a coastline?', truth: ca.coastal ? a.id : b.id, why: `${ca.coastal ? B : A} is landlocked: it has no coast at all.` });
  else if (ca.km && cb.km && clearly(ca.km, cb.km, 1.3)) ab('Which country has the longer coastline?', ca.km, cb.km, true, v => `${nf(v)} km of coast`);
  if (a.nb.length !== b.nb.length && lvl !== 'easy') ab('Which country shares land borders with more countries?', a.nb.length, b.nb.length, true, v => `${v} land ${v === 1 ? 'neighbor' : 'neighbors'}`);
  if (a.cap && b.cap && Math.abs(a.cap.lat - b.cap.lat) > 3) ab('Whose capital city is farther north?', a.cap.lat, b.cap.lat, true, (v, c) => `${esc(c.cap.name)} is at ${latTxt(v)}`, `${esc(a.cap.name)} is at ${latTxt(a.cap.lat)}; ${esc(b.cap.name)} is at ${latTxt(b.cap.lat)}. North latitudes are bigger; south latitudes count below 0°.`);
  if (a.cap && b.cap && Math.abs(Math.abs(a.cap.lat) - Math.abs(b.cap.lat)) > 4 && lvl !== 'easy') ab('Whose capital is closer to the Equator?', Math.abs(a.cap.lat), Math.abs(b.cap.lat), false, (v, c) => `${esc(c.cap.name)} is ${v.toFixed(1)}° from the Equator`);
  if (lvl !== 'easy' && clearly(dens(a), dens(b), 1.3)) ab(lvl === 'hard' ? 'Which country is more crowded? (Hint: people ÷ area)' : 'Which country is more crowded (more people per km²)?', dens(a), dens(b), true, (v, c) => `${nf(c.population.value)} people ÷ ${nf(c.area.total)} km² ≈ ${v < 10 ? v.toFixed(1) : nf(v)} per km²`, `Population density = people ÷ area. ${A}: ${nf(a.population.value)} ÷ ${nf(a.area.total)} ≈ ${dens(a) < 10 ? dens(a).toFixed(1) : nf(dens(a))} per km². ${B}: ${nf(b.population.value)} ÷ ${nf(b.area.total)} ≈ ${dens(b) < 10 ? dens(b).toFixed(1) : nf(dens(b))} per km².`);
  if (lvl !== 'easy' && a.cap && b.cap) {
    const d = distanceKm(a.cap, b.cap); if (d > 50) { const c = numChoices(d, roundNice, x => `About ${nf(x)} km`, 20000);   // no two places are more than about 20,000 km apart
      qs.push({ kind: 'num', prompt: `About how far apart are ${a.cap.name} and ${b.cap.name}, measured along Earth’s curved surface?`, ...c, why: `The great-circle distance from ${esc(a.cap.name)} to ${esc(b.cap.name)} is about ${formatDistance(d)}. Use the latitudes and longitudes on the cards: the bigger the difference, the farther apart.` }); }
  }
  if (lvl === 'hard') {
    const [L, S] = a.area.total >= b.area.total ? [a, b] : [b, a], r = L.area.total / S.area.total;
    if (r >= 2) { const c = numChoices(r, v => v < 10 ? Math.round(v) : roundNice(v), x => `About ${nf(x)} times`, Infinity, 2);
      qs.push({ kind: 'num', prompt: `About how many times larger is ${L.display}’s area than ${S.display}’s?`, ...c, why: `${nf(L.area.total)} km² ÷ ${nf(S.area.total)} km² ≈ ${r < 10 ? r.toFixed(1) : nf(r)}.` }); }
    const dp = Math.abs(a.population.value - b.population.value);
    if (dp > 1e5) { const c = numChoices(dp, roundNice, x => `About ${big(x)} more`);
      qs.push({ kind: 'num', prompt: `How many more people live in ${a.population.value > b.population.value ? A : B} than in ${a.population.value > b.population.value ? B : A}?`, ...c, why: `${nf(Math.max(a.population.value, b.population.value))} − ${nf(Math.min(a.population.value, b.population.value))} = ${nf(dp)}.` }); }
  }
  return qs;
}

function card(c, lvl, side) {
  const co = coastOf(c), hi = c.geography.highest || [];
  const rows = [
    ['Continent', esc(c.cont)],
    ['Capital', c.cap ? `${esc(c.cap.name)} <small>${latTxt(c.cap.lat)}, ${lonTxt(c.cap.lon)}</small>` : '—'],
    ['Area', `${nf(c.area.total)} km² <small>${yr(c.area.year)}</small>`],
    ['Population', `${nf(c.population.value)} <small>${c.population.year}</small>`],
    lvl === 'easy' && c.density ? ['People per km²', `${nf(c.density.value)} <small>${c.density.year}</small>`] : null,
    ['Highest point', hi[0] ? `${esc(hi[0])}, ${nf(hi[1])} m` : '—'],
    ['Coastline', co.coastal ? (co.km ? `${nf(co.km)} km` : 'Yes (length not recorded)') : 'None (landlocked)'],
    ['Land neighbors', `${c.nb.length}`]
  ].filter(Boolean);
  return `<article class="ac-panel cc-card cc-${side}"><header>${flagImg(c, 'ac-flag cc-flag')}<div><p class="ac-eyebrow">Country ${side === 'a' ? 'A' : 'B'}</p><h2>${esc(c.display)}</h2></div></header><dl class="ac-kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></article>`;
}

export default {
  intro: 'Two countries, side by side. Read their profiles like a geographer and answer questions about land, people, mountains, coasts and location.',
  howTo: ['Study the two profile cards. Every number shows the year it is from.', 'Answer each question about the pair (keys 1–4 work too).', 'Read the explanation to see how the numbers compare.'],
  levels: { easy: 'Bigger-or-smaller questions. Population density is shown on the cards.', medium: 'Work out which is more crowded and estimate distances between capitals.', hard: 'Ratios and differences, 25 seconds a question.' },
  continentNote: 'Pick both countries from one continent, or from anywhere.',
  passText: 'Answer at least 80% of the questions correctly on Medium or Hard.',
  async load() {
    const [countries, geo] = await Promise.all([loadCountries(), loadGeo()]);
    cleanNeighbors(countries, geo.countries);
    return { countries: countries.filter(c => c.kind === 'country' && CONTINENTS.includes(c.cont) && c.area && c.population && c.geography) };
  },
  async play(ctx) {
    const lvl = ctx.level, all = ctx.data.countries;
    const pool = ctx.continent === 'world' ? all : all.filter(c => c.cont === ctx.continent);
    const total = PAIRS * PER; let qi = 0;
    ctx.stage.innerHTML = `<div class="cc"><div class="cc-cards"></div><div class="ac-q-card ac-panel cc-q"><p class="ac-q-prompt"></p></div><div class="cc-choices"></div><div class="ac-fb-slot"></div></div>`;
    const cards = ctx.stage.querySelector('.cc-cards'), prompt = ctx.stage.querySelector('.ac-q-prompt'), host = ctx.stage.querySelector('.cc-choices');
    const used = new Set();
    for (let p = 0; p < PAIRS; p++) {
      // pick a pair with enough good questions
      let a, b, qs = [];
      for (let tries = 0; tries < 60; tries++) {
        a = pick(pool.filter(c => !used.has(c.id)));
        const near = pool.filter(c => c.id !== a.id && !used.has(c.id) && (lvl === 'easy' ? a.nb.includes(c.id) || c.cont === a.cont : true));
        b = pick(near.length ? near : pool.filter(c => c.id !== a.id));
        qs = questions(a, b, lvl); if (qs.length >= PER) break;
      }
      used.add(a.id); used.add(b.id);
      if (lvl === 'easy') qs = sample(qs, PER); else { const nums = qs.filter(q => q.kind === 'num'), abq = qs.filter(q => q.kind === 'ab'); qs = shuffle([...sample(nums, Math.min(nums.length, lvl === 'hard' ? 2 : 1)), ...sample(abq, PER)]).slice(0, PER); }
      cards.innerHTML = card(a, lvl, 'a') + '<span class="cc-vs" aria-hidden="true">vs</span>' + card(b, lvl, 'b');
      ctx.say(`New pair: ${a.display} and ${b.display}.`);
      for (const q of qs) {
        ctx.progress(qi, total, `Question ${qi + 1} of ${total}`);
        prompt.textContent = q.prompt;
        const opts = q.kind === 'ab' ? [a, b].map(c => ({ value: c.id, html: `${flagImg(c, 'ac-flag ac-flag-mini')}${esc(c.display)}` })) : q.options;
        if (!ctx.alive) return;
        const r = await askChoice(ctx, host, opts, q.truth, { seconds: SECONDS[lvl], cls: q.kind === 'ab' ? 'cc-ab' : '' });
        const answer = q.kind === 'ab' ? (q.truth === a.id ? a.display : b.display) : opts.find(o => o.value === q.truth).html;
        if (r.ok) { const g = ctx.hit(); await ctx.feedback({ ok: true, title: 'Correct!', html: `<p>${q.why}</p>`, points: g, next: qi === total - 1 ? 'See results' : 'Next question' }); }
        else { ctx.miss(0, `${esc(q.prompt)} <b>${answer}</b>`); await ctx.feedback({ ok: false, title: r.timedOut ? `Time’s up. The answer: ${answer.replace(/<[^>]+>/g, '')}` : `The answer: ${answer.replace(/<[^>]+>/g, '')}`, html: `<p>${q.why}</p>`, next: qi === total - 1 ? 'See results' : 'Next question' }); }
        qi++;
      }
    }
    ctx.progress(total, total, 'Done');
    const st = ctx.stats, acc = st.right / total;
    return { max: ctx.maxFor(total), accuracy: acc, pass: acc >= 0.8, summary: `${st.right} of ${total} correct`, headline: acc >= 0.8 ? 'Sharp data detective!' : 'Comparison complete',
      tiles: [['Correct', `${st.right} of ${total}`], ['Accuracy', Math.round(acc * 100) + '%'], ['Pairs compared', String(PAIRS)]],
      note: 'Numbers: World Bank (population, area, density) and CIA World Factbook (highest points, coastlines, some areas).' };
  }
};
