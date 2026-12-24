// Geography Championship — three heats that mix every Academy skill. You compete only with your own best score.
import { loadCountries, loadGeo, loadFeatures, cleanNeighbors, askChoice, Scores, LEVEL_NAME, shuffle, sample, pick, esc, flagImg, clamp, CONTINENTS, Sound, QUIT } from '../academy.js?v=3';
import { distanceKm, formatDistance, wrapLon, countryAt } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';
import { loadClimate, climateAt, GROUPS, CLIMATE_SOURCE } from '../climate.js?v=3';
import { CORE } from './vocabulary.js?v=3';

const SECONDS = { easy: 0, medium: 20, hard: 12 };
const PER_HEAT = { easy: 5, medium: 6, hard: 6 };
const PINS = 3, PIN_SCALE = { easy: 1300, medium: 850, hard: 550 };
const nf = n => Math.round(n).toLocaleString('en-US');
const ll = (lat, lon) => `${Math.abs(Math.round(lat))}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(Math.round(lon))}°${lon >= 0 ? 'E' : 'W'}`;

function knowledge(lvl, C, features) {
  const others = (c, k = 3) => sample(C.filter(x => x.id !== c.id && (lvl === 'easy' ? x.cont === c.cont : true)), k);
  const gens = [
    () => { const c = pick(C); return { tag: 'Flags', pre: flagImg(c, 'ac-flag ch-flag'), prompt: 'Which country flies this flag?', options: shuffle([c, ...others(c)]).map(x => ({ value: x.id, html: esc(x.display) })), truth: c.id, why: `That is the flag of ${esc(c.display)}.` }; },
    () => { const c = pick(C.filter(x => x.cap)); const o = others(c).filter(x => x.cap); return { tag: 'Capitals', prompt: `${esc(c.cap.name)} is the capital of which country?`, options: shuffle([c, ...o]).map(x => ({ value: x.id, html: esc(x.display) })), truth: c.id, why: `${esc(c.cap.name)} is the capital of ${esc(c.display)}.` }; },
    () => { const c = pick(C); return { tag: 'Continents', prompt: `On which continent is ${esc(c.display)}?`, options: shuffle([c.cont, ...sample(CONTINENTS.filter(x => x !== c.cont), 3)]).map(x => ({ value: x, html: esc(x) })), truth: c.cont, why: `${esc(c.display)} is in ${esc(c.cont)}.` }; },
    () => { const [t, d] = pick(CORE); return { tag: 'Vocabulary', prompt: `Which word matches this meaning? “${esc(d)}”`, options: shuffle([t, ...sample(CORE.filter(x => x[0] !== t).map(x => x[0]), 3)]).map(x => ({ value: x, html: esc(x) })), truth: t, why: `${esc(t)}: ${esc(d)}` }; },
    () => { const f = pick(features.filter(x => x.text && x.type !== 'Volcano belt')); const o = sample(features.filter(x => x.id !== f.id && x.type === f.type), 3); if (o.length < 3) return null;
      const txt = esc(f.text).replace(new RegExp(f.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), 'This place'); return { tag: 'Landmarks', prompt: `Which ${esc(f.type.toLowerCase())} is this? “${txt}”`, options: shuffle([f, ...o]).map(x => ({ value: x.id, html: esc(x.name) })), truth: f.id, why: esc(f.text) }; }
  ];
  return gens;
}
function reasoning(lvl, C, geo, climate) {
  const prof = Object.fromEntries(C.map(c => [c.id, c]));
  return [
    () => { const [a, b] = sample(C, 2); if (Math.max(a.area.total, b.area.total) / Math.min(a.area.total, b.area.total) < 1.3) return null; const w = a.area.total > b.area.total ? a : b;
      return { tag: 'Compare', prompt: 'Which country has the larger area?', options: [a, b].map(x => ({ value: x.id, html: `${flagImg(x, 'ac-flag ac-flag-mini')}${esc(x.display)}` })), truth: w.id, why: `${esc(a.display)}: ${nf(a.area.total)} km². ${esc(b.display)}: ${nf(b.area.total)} km².` }; },
    () => { const a = pick(C.filter(c => c.density && c.nb.length)); const b = prof[pick(a.nb)]; if (!b || !b.density || Math.max(a.density.value, b.density.value) / Math.min(a.density.value, b.density.value) < 1.3) return null; const w = a.density.value > b.density.value ? a : b;
      return { tag: 'Population density', prompt: `Neighbors ${esc(a.display)} and ${esc(b.display)}: which has more people per km²?`, options: [a, b].map(x => ({ value: x.id, html: esc(x.display) })), truth: w.id, why: `${esc(a.display)}: ${nf(a.density.value)} per km² (${a.density.year}). ${esc(b.display)}: ${nf(b.density.value)} per km² (${b.density.year}).` }; },
    () => { const c = pick(C.filter(x => x.cap)); const g = countryAt(geo, c.cap.lat, c.cap.lon); if (!g || g.id !== c.id) return null;
      const o = sample(C.filter(x => x.id !== c.id && x.cont === c.cont && (!x.cap || distanceKm(x.cap, c.cap) > 600)), 3); if (o.length < 3) return null;
      return { tag: 'Coordinates', prompt: `Which country contains the point ${ll(c.cap.lat, c.cap.lon)}?`, options: shuffle([c, ...o]).map(x => ({ value: x.id, html: esc(x.display) })), truth: c.id, why: `${ll(c.cap.lat, c.cap.lon)} is ${esc(c.cap.name)}, the capital of ${esc(c.display)}. Read latitude first, then longitude.` }; },
    () => { if (!climate) return null; const c = pick(C.filter(x => x.cap)); const cl = climateAt(climate, c.cap.lat, c.cap.lon, 6); if (!cl) return null;
      return { tag: 'Climate detective', prompt: `Around ${esc(c.cap.name)} (${esc(c.display)}) the climate is “${esc(cl.name.toLowerCase())}”. Which climate group is that?`, options: shuffle([cl.group, ...sample(Object.keys(GROUPS).filter(k => k !== cl.group), 3)]).map(k => ({ value: k, html: esc(GROUPS[k].name) })), truth: cl.group, why: `${esc(cl.code)} is in the ${esc(cl.groupName)} group: ${esc(cl.clue)} Source: ${esc(CLIMATE_SOURCE)}.` }; },
    () => { const [a, b] = sample(C.filter(x => x.cap), 2); if (Math.abs(a.cap.lat - b.cap.lat) < 5) return null; const w = a.cap.lat > b.cap.lat ? a : b;
      return { tag: 'Latitude', prompt: `Whose capital is farther north: ${esc(a.cap.name)} or ${esc(b.cap.name)}?`, options: [a, b].map(x => ({ value: x.id, html: esc(x.cap.name) })), truth: w.id, why: `${esc(a.cap.name)} is at ${ll(a.cap.lat, a.cap.lon)}; ${esc(b.cap.name)} is at ${ll(b.cap.lat, b.cap.lon)}.` }; }
  ];
}
/** Make sure a climate question has the right answer among four choices. */
function fixChoices(q) { if (!q || q.options.some(o => o.value === q.truth)) return q; q.options[0] = { value: q.truth, html: esc(GROUPS[q.truth].name) }; q.options = shuffle(q.options); return q; }

export default {
  intro: 'The big contest. Three heats mix every skill from the Academy: knowledge, reasoning and the map. There is no leaderboard: your only rival is your own best score.',
  howTo: ['Heat 1, Knowledge: flags, capitals, continents, landmarks and vocabulary.', 'Heat 2, Reasoning: compare countries, read coordinates, density and climate.', 'Heat 3, the Map: three pin drops on an unlabeled map. Faster answers earn a time bonus on Medium and Hard.'],
  levels: { easy: 'Five questions a heat, no timer, choices from one continent.', medium: 'Six questions a heat, 20 seconds each, worldwide.', hard: 'Six questions a heat, 12 seconds each, strict map scoring.' },
  continent: false,
  passText: 'Score at least 60% of the possible points on Medium or Hard.',
  async load() {
    const [countries, geo, features, climate] = await Promise.all([loadCountries(), loadGeo(), loadFeatures(), loadClimate().catch(() => null)]);
    cleanNeighbors(countries, geo.countries);
    return { C: countries.filter(c => c.kind === 'country' && CONTINENTS.includes(c.cont) && c.flagUrl && c.area && c.population), geo: geo.countries.filter(c => c.p && c.p.length && c.bb), features: features.filter(f => typeof f.lat === 'number'), climate };
  },
  async play(ctx) {
    const { C, geo, features, climate } = ctx.data, lvl = ctx.level, per = PER_HEAT[lvl];
    const best = Scores.best('championship', lvl);
    const QPTS = 300, max = 2 * per * QPTS * (SECONDS[lvl] ? 1.5 : 1) + PINS * 1000;   // timed levels: the total includes the biggest possible time bonus
    // ---- intro card
    ctx.stage.innerHTML = `<section class="ac-panel ch-intro"><p class="ac-eyebrow">${LEVEL_NAME[lvl]} championship</p><h2>${best === null ? 'Set your first personal best!' : `Your best on ${LEVEL_NAME[lvl]}: ${nf(best)} points. Can you beat it?`}</h2>
      <ol class="ch-heats"><li><b>Heat 1</b> Knowledge · ${per} questions</li><li><b>Heat 2</b> Reasoning · ${per} questions</li><li><b>Heat 3</b> The Map · ${PINS} pin drops</li></ol>
      <p class="ac-fine">Up to ${nf(max)} points. Only you see your scores; they stay in this browser.</p><button type="button" class="ac-btn ac-btn-big" id="ch-go">Begin Heat 1</button></section>`;
    await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); const b = ctx.stage.querySelector('#ch-go'); b.onclick = res; setTimeout(() => b.focus({ preventScroll: true }), 60); });
    const total = 2 * per + PINS; let qi = 0, right = 0;
    const heats = [['Heat 1 · Knowledge', knowledge(lvl, C, features)], ['Heat 2 · Reasoning', reasoning(lvl, C, geo, climate)]];
    for (const [title, gens] of heats) {
      ctx.stage.innerHTML = `<div class="ac-q ch"><div class="ac-q-card ac-panel"><p class="ac-eyebrow ch-tag"></p><div class="ch-pre"></div><p class="ac-q-prompt"></p></div><div class="ch-choices"></div><div class="ac-fb-slot"></div></div>`;
      const tagEl = ctx.stage.querySelector('.ch-tag'), pre = ctx.stage.querySelector('.ch-pre'), prompt = ctx.stage.querySelector('.ac-q-prompt'), host = ctx.stage.querySelector('.ch-choices');
      const order = shuffle([...gens, ...gens]);
      for (let k = 0, made = 0; made < per && k < 60; k++) {
        const q = fixChoices(order[k % order.length]()); if (!q) continue;
        ctx.progress(qi, total, `${title} · ${made + 1} of ${per}`);
        tagEl.textContent = `${title} · ${q.tag}`; pre.innerHTML = q.pre || ''; prompt.innerHTML = q.prompt;
        if (!ctx.alive) return;
        const t0 = performance.now();
        const r = await askChoice(ctx, host, q.options, q.truth, { seconds: SECONDS[lvl] });
        const secs = (performance.now() - t0) / 1000;
        const bonus = r.ok && SECONDS[lvl] ? Math.round(QPTS * 0.5 * clamp(1 - secs / SECONDS[lvl], 0, 1)) : 0;
        const answer = q.options.find(o => o.value === q.truth).html;
        if (r.ok) { right++; ctx.hit(QPTS + bonus, { bonus: false }); }
        else ctx.miss(0, `${esc(q.tag)}: ${prompt.textContent} <b>${answer.replace(/<img[^>]*>/g, '')}</b>`);
        await ctx.feedback({ ok: r.ok, title: r.ok ? (bonus ? `Correct! Time bonus +${bonus}` : 'Correct!') : r.timedOut ? 'Time’s up.' : 'Not quite.', points: r.ok ? QPTS + bonus : 0, html: `<p>${q.why}</p>`, next: made === per - 1 ? (title.startsWith('Heat 1') ? 'Go to Heat 2' : 'Go to Heat 3') : 'Next question' });
        made++; qi++;
      }
    }
    // ---- Heat 3: the map
    ctx.hideTimer();
    ctx.stage.innerHTML = `<div class="ac-pin"><div class="ac-pin-bar ac-panel"><div class="ac-pin-target" aria-live="polite"></div><div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="ch-center">Drop pin at crosshair</button><button type="button" class="ac-btn" id="ch-lock" disabled>Lock in</button></div></div><div class="ac-map ch-map"></div><div class="ac-fb-slot"></div></div>`;
    const tgt = ctx.stage.querySelector('.ac-pin-target'), lock = ctx.stage.querySelector('#ch-lock');
    let waiting = false, guess = null;
    const map = new PinMap(ctx.stage.querySelector('.ch-map'), geo, { region: 'world', faint: lvl === 'hard', onPick: (p, kbd) => { if (!waiting) return; guess = p; map.marks.guess = p; map.draw(); lock.disabled = false; Sound.play('tap'); ctx.say(kbd ? 'Pin dropped. Press Tab to reach Lock in.' : 'Pin dropped.'); } });
    ctx.onCleanup(() => map.destroy());
    ctx.stage.querySelector('#ch-center').onclick = () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2), true);
    const pins = shuffle([...sample(C.filter(c => c.cap && (lvl !== 'easy' || c.population.value > 2e7)), 2).map(c => ({ name: c.cap.name, sub: `capital of ${c.display}`, lat: c.cap.lat, lon: c.cap.lon })),
      ...sample(features.filter(f => ['Mountain', 'Lake', 'Island'].includes(f.type)), 1).map(f => ({ name: f.name, sub: f.type.toLowerCase(), lat: f.lat, lon: f.lon }))]);
    for (let i = 0; i < pins.length; i++) {
      const t = pins[i]; ctx.progress(qi, total, `Heat 3 · The Map · ${i + 1} of ${PINS}`);
      tgt.innerHTML = `<span class="ac-chip">Heat 3</span><b>${esc(t.name)}</b><small>${esc(t.sub)}</small>`;
      map.marks = {}; map.home(); guess = null; lock.disabled = true; waiting = true; ctx.say(`Find ${t.name}.`);
      await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); lock.onclick = () => { if (guess) res(); }; });
      waiting = false; lock.disabled = true;
      const km = distanceKm({ lat: clamp(guess.lat, -90, 90), lon: wrapLon(guess.lon) }, t), pts = Math.round(1000 * Math.exp(-Math.max(0, km - 25) / PIN_SCALE[lvl]));
      map.marks.truth = { lat: t.lat, lon: t.lon }; map.marks.label = formatDistance(km); map.frame(guess, t);
      if (pts >= 600) { right++; ctx.hit(pts, { bonus: false }); } else ctx.miss(pts, `<b>${esc(t.name)}</b>: your pin was ${esc(formatDistance(km))} away`);
      await ctx.feedback({ ok: pts >= 600 ? true : pts >= 250 ? null : false, title: `${formatDistance(km)} away.`, points: pts, html: `<p>${esc(t.name)} (${esc(t.sub)}) is at about ${ll(t.lat, t.lon)}.</p>`, next: i === pins.length - 1 ? 'See results' : 'Next pin' });
      qi++;
    }
    ctx.progress(total, total, 'Done');
    const score = ctx.stats.score, ratio = score / max;
    const beat = best === null ? 'First personal best set!' : score > best ? `New personal best! (old best ${nf(best)})` : `Your best is still ${nf(best)}. Try again to beat it.`;
    return { max: Math.round(max), accuracy: right / total, pass: ratio >= 0.6, tone: ratio >= 0.8 ? 'gold' : ratio >= 0.65 ? 'silver' : ratio >= 0.45 ? 'bronze' : 'locked', summary: `${score} of ${Math.round(max)} points`,
      headline: ratio >= 0.6 ? 'Geography Champion!' : 'Championship complete', tiles: [['Correct', `${right} of ${total}`], ['Personal best', beat]], note: 'Numbers: World Bank and CIA World Factbook. Climate: Beck et al. (2023), CC BY 4.0.' };
  }
};
