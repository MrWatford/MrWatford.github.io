// Landmark Lookout — identify landmarks and World Heritage sites from clues taken straight from the data.
import { loadCountries, loadFeatures, loadHeritage, askChoice, shuffle, sample, pick, esc, CONTINENTS, iconPath } from '../academy.js?v=3';

const ROUNDS = 10;
const SECONDS = { easy: 0, medium: 0, hard: 20 };
const CAT = { C: 'cultural', N: 'natural', 'C/N': 'mixed (cultural and natural)' };
const GENERIC = new Set(['mount', 'mountain', 'mountains', 'river', 'lake', 'sea', 'desert', 'range', 'great', 'island', 'falls', 'the', 'ice', 'sheet', 'lakes', 'massif', 'ring', 'fire', 'dividing']);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default {
  intro: 'Mountains, rivers, deserts, ancient cities: the world is full of famous places. Read each clue and figure out where it is or what it is.',
  howTo: ['Read the clue card. Every clue comes from our atlas data or the UNESCO World Heritage List.', 'Pick one of four answers (or press 1–4).', 'Learn a fact about the place after every answer.'],
  levels: { easy: 'Name the continent for each landmark or site.', medium: 'Name the country, or the landmark that matches a clue.', hard: 'Look-alike choices from the same continent, 20 seconds a clue.' },
  continentNote: 'Only landmarks and sites on this continent will appear.',
  passText: 'Get at least 80% right on Medium or Hard.',
  async load() {
    const [countries, features, sites] = await Promise.all([loadCountries(), loadFeatures(), loadHeritage()]);
    return { countries, features, sites };
  },
  async play(ctx) {
    const lvl = ctx.level, region = ctx.continent;
    const { countries, features, sites } = ctx.data;
    const byId = Object.fromEntries(countries.map(c => [c.id, c]));
    const byIso = {}; countries.forEach(c => { if (c.iso2 && !byIso[c.iso2]) byIso[c.iso2] = c; });
    const famous = new Set(countries.flatMap(c => c.heritage || []));
    const live = countries.filter(c => CONTINENTS.includes(c.cont) && c.kind !== 'territory');
    const inReg = c => c && (region === 'world' ? CONTINENTS.includes(c.cont) : c.cont === region);
    const allNames = countries.map(c => [c.display, c.name]).flat().filter(Boolean).sort((a, b) => b.length - a.length);
    const mask = (text, extra = []) => {
      let t = String(text);
      [...extra, ...allNames, ...CONTINENTS].filter(Boolean).sort((a, b) => b.length - a.length).forEach(w => { t = t.replace(new RegExp('\\b' + reEsc(w) + '\\b', 'gi'), '▢▢▢'); });
      return esc(t).replace(/(▢▢▢)+/g, '<span class="ac-mask" aria-label="hidden word">▢▢▢</span>');
    };
    const fWords = f => [f.name, ...(f.alt || []), ...f.name.split(/\s+/).filter(w => w.length > 3 && !GENERIC.has(w.toLowerCase()))];
    // Usable features: their countries have profiles.
    const feats = features.filter(f => f.text && (f.countries || []).some(id => byId[id] && CONTINENTS.includes(byId[id].cont)));
    const featsReg = feats.filter(f => f.countries.some(id => inReg(byId[id])));
    const homeOf = f => f.countries.map(id => byId[id]).filter(c => c && inReg(c));
    // Usable heritage sites: one country, a profile, and the name does not give the country away.
    const hs = sites.filter(s => s.iso && s.iso.length === 1 && byIso[s.iso[0]] && inReg(byIso[s.iso[0]]) && byIso[s.iso[0]].kind !== 'territory')
      .filter(s => { const c = byIso[s.iso[0]]; return !new RegExp('\\b' + reEsc(c.display) + '\\b', 'i').test(s.n) && !new RegExp('\\b' + reEsc(c.name) + '\\b', 'i').test(s.n) && s.n.length < 110; });
    const hsFamous = hs.filter(s => famous.has(s.n));
    const hsPool = lvl === 'hard' ? hs : (hsFamous.length >= 8 ? hsFamous : hs);

    const countryChoices = (answer, exclude, sameCont) => {
      let pool = live.filter(c => !exclude.has(c.id));
      const same = pool.filter(c => c.cont === answer.cont), other = pool.filter(c => c.cont !== answer.cont);
      let d;
      if (lvl === 'easy') d = sample(other, 3);
      else if (sameCont && same.length >= 3) d = sample(same, 3);
      else d = [...sample(same, 1), ...sample(other, 2)];
      if (d.length < 3) d = d.concat(sample(pool.filter(c => !d.includes(c)), 3 - d.length));
      return shuffle([answer, ...d]).map(c => ({ value: c.id, html: esc(c.display) }));
    };
    const contChoices = answer => shuffle([answer, ...sample(CONTINENTS.filter(c => c !== answer), 3)]).map(c => ({ value: c, html: esc(c) }));
    const askCont = lvl === 'easy' && region === 'world';

    // Build the question list.
    const Q = [];
    const featQ = (f, kind) => {
      const home = homeOf(f); if (!home.length) return null;
      const ans = pick(home), words = fWords(f);
      if (kind === 'which') {
        let others = feats.filter(x => x.id !== f.id && x.type === f.type); if (others.length < 3) others = others.concat(sample(feats.filter(x => x.id !== f.id && x.type !== f.type), 3 - others.length));
        return { src: 'feature', kind, f, prompt: 'Which landmark matches this clue?', clue: `<p class="ac-clue-type">${esc(f.type)}</p><p>${mask(f.text, words.concat(...feats.flatMap(fWords)))}</p>`, opts: shuffle([f, ...sample(others, 3)]).map(x => ({ value: x.id, html: esc(x.name) })), answer: f.id };
      }
      return { src: 'feature', kind, f, prompt: askCont ? 'On which continent is this landmark?' : 'In which country is this landmark?', clue: `<p class="ac-clue-name">${esc(f.name)}</p><p class="ac-clue-type">${esc(f.type)}</p><p>${mask(f.text, words)}</p>`,
        opts: askCont ? contChoices(ans.cont) : countryChoices(ans, new Set(f.countries), lvl === 'hard'), answer: askCont ? ans.cont : ans.id, ans };
    };
    const siteQ = s => {
      const c = byIso[s.iso[0]];
      return { src: 'site', s, prompt: askCont ? 'On which continent is this World Heritage site?' : 'In which country is this World Heritage site?',
        clue: `<p class="ac-clue-name">${esc(s.n)}</p><p class="ac-clue-type">World Heritage site · ${esc(CAT[s.c] || 'listed')}</p><p>Added to the UNESCO World Heritage List in ${esc(s.y)}.${s.d ? ' It is on the List of World Heritage in Danger.' : ''}</p>`,
        opts: askCont ? contChoices(c.cont) : countryChoices(c, new Set([c.id]), lvl === 'hard'), answer: askCont ? c.cont : c.id, ans: c };
    };
    const fs = shuffle(featsReg);
    const nWhich = lvl === 'easy' ? 0 : 3, nWhere = lvl === 'easy' ? 5 : lvl === 'medium' ? 3 : 2;
    fs.slice(0, nWhich).forEach(f => Q.push(featQ(f, 'which')));
    fs.slice(nWhich, nWhich + nWhere).forEach(f => Q.push(featQ(f, 'where')));
    sample(hsPool, ROUNDS - Q.length).forEach(s => Q.push(siteQ(s)));
    if (Q.length < ROUNDS) sample(hs.filter(s => !Q.some(q => q && q.s === s)), ROUNDS - Q.length).forEach(s => Q.push(siteQ(s)));
    const qs = shuffle(Q.filter(Boolean)).slice(0, ROUNDS), n = qs.length;
    if (!n) throw new Error('no questions');

    ctx.stage.innerHTML = `<div class="ac-q ac-lmq"><div class="ac-q-card ac-panel ac-clue"><div class="ac-clue-art" aria-hidden="true"></div><p class="ac-q-prompt" id="ll-prompt"></p><div class="ac-clue-body" id="ll-clue"></div></div><div id="ll-choices"></div><div class="ac-fb-slot"></div></div>`;
    const P = ctx.stage.querySelector('#ll-prompt'), C = ctx.stage.querySelector('#ll-clue'), H = ctx.stage.querySelector('#ll-choices'), art = ctx.stage.querySelector('.ac-clue-art');
    const ICON = { Mountain: "mountain", "Mountain range": "mountain", Desert: "compass", River: "wave", Lake: "wave", "Ice sheet": "penguin", Island: "leaf", "Volcano belt": "volcano" };
    for (let i = 0; i < n; i++) {
      const q = qs[i];
      ctx.progress(i, n);
      P.textContent = q.prompt; C.innerHTML = q.clue;
      art.innerHTML = `<svg viewBox="0 0 24 24"><path d="${esc(iconPath(q.src === 'site' ? 'column' : (ICON[q.f.type] || 'compass')))}"/></svg>`; art.dataset.kind = q.src;
      const r = await askChoice(ctx, H, q.opts, q.answer, { seconds: SECONDS[lvl] });
      let why;
      if (q.src === 'site') why = `<p><b>${esc(q.s.n)}</b> is in <b>${esc(q.ans.display)}</b> (${esc(q.ans.cont)}). It joined the World Heritage List in ${esc(q.s.y)} as a ${esc(CAT[q.s.c] || 'listed')} site.</p><p class="ac-fb-meta">Source: UNESCO World Heritage List</p>`;
      else { const where = q.f.countries.map(id => byId[id]).filter(Boolean).map(c => c.display); why = `<p><b>${esc(q.f.name)}</b> (${esc(q.f.type.toLowerCase())}): ${esc(q.f.text)}</p>${where.length ? `<p class="ac-fb-meta">Found in: ${esc(where.join(', '))}</p>` : ''}`; }
      const answerName = q.kind === 'which' ? q.f.name : askCont ? q.answer : q.ans.display;
      const last = i === n - 1 ? 'See results' : 'Next clue';
      if (r.ok) { const g = ctx.hit(); await ctx.feedback({ ok: true, title: 'You found it!', html: why, points: g, next: last }); }
      else { ctx.miss(0, q.src === 'site' ? `<b>${esc(q.s.n)}</b> is in ${esc(q.ans.display)}` : `<b>${esc(q.f.name)}</b>: ${esc(q.kind === 'which' ? q.f.text : 'in ' + answerName)}`); await ctx.feedback({ ok: false, title: r.timedOut ? `Time’s up! The answer was ${answerName}.` : `The answer was ${answerName}.`, html: why, next: last }); }
    }
    ctx.progress(n, n, 'Done');
    const right = ctx.stats.right, acc = right / n;
    return { max: ctx.maxFor(n), accuracy: acc, pass: acc >= 0.8, summary: `${right} of ${n} clues`, headline: acc >= 0.8 ? 'Eagle-eyed lookout!' : 'Lookout complete', tiles: [['Clues solved', `${right} of ${n}`], ['Accuracy', Math.round(acc * 100) + '%']] };
  }
};
