// Geography Vocabulary — core geography words (definitions written for this site) plus the
// vocabulary pairs from each country profile.
import { loadCountries, askChoice, shuffle, sample, esc, CONTINENTS } from '../academy.js?v=3';

const W = '#9cc3ff', L = '#7fbf7f', S = 'stroke="#f6dc9a" stroke-width="1.6" fill="none"';
const svg = b => `<svg class="ac-vocab-pic" viewBox="0 0 120 70" aria-hidden="true"><rect width="120" height="70" rx="8" fill="${W}" opacity=".35"/>${b}</svg>`;
const globe = inner => `<circle cx="60" cy="35" r="28" fill="${W}" opacity=".5"/><circle cx="60" cy="35" r="28" ${S}/>${inner}`;
// Core terms: original plain-language definitions and small original diagrams.
export const CORE = [
  ['Latitude', 'How far north or south a place is from the equator, measured in degrees.', svg(globe(`<path d="M34 23h52M32 35h56M34 47h52" stroke="#ffe08a" stroke-width="2"/>`))],
  ['Longitude', 'How far east or west a place is from the prime meridian, measured in degrees.', svg(globe(`<path d="M60 7v56M60 7c-14 8-14 48 0 56M60 7c14 8 14 48 0 56" stroke="#ffe08a" stroke-width="2" fill="none"/>`))],
  ['Equator', 'The imaginary line around the middle of Earth, halfway between the North Pole and the South Pole. It is 0° latitude.', svg(globe(`<path d="M32 35h56" stroke="#e2574c" stroke-width="3"/>`))],
  ['Prime meridian', 'The imaginary line that runs from the North Pole to the South Pole and marks 0° longitude. It passes through Greenwich, England.', svg(globe(`<path d="M60 7v56" stroke="#e2574c" stroke-width="3"/>`))],
  ['Hemisphere', 'One half of Earth. The equator splits Earth into Northern and Southern Hemispheres; the prime meridian and the 180° line split it into Eastern and Western Hemispheres.', svg(`<circle cx="60" cy="35" r="28" fill="${W}" opacity=".5"/><path d="M32 35a28 28 0 0 1 56 0z" fill="#ffe08a" opacity=".75"/><circle cx="60" cy="35" r="28" ${S}/>`)],
  ['Peninsula', 'A piece of land with water on three sides that is joined to a larger piece of land on the fourth side.', svg(`<path d="M0 0h120v22H70c-6 0-8 4-8 10v26c0 6-10 6-10 0V32c0-6-2-10-8-10H0z" fill="${L}"/>`)],
  ['Isthmus', 'A narrow strip of land, with water on both sides, that connects two larger pieces of land.', svg(`<path d="M0 8H46V30H74V8H120V62H74V40H46V62H0Z" fill="${L}"/>`)],
  ['Archipelago', 'A group or chain of islands that lie close together.', svg(`<g fill="${L}"><ellipse cx="22" cy="40" rx="10" ry="6"/><ellipse cx="44" cy="28" rx="8" ry="5"/><ellipse cx="62" cy="42" rx="11" ry="6"/><ellipse cx="84" cy="30" rx="7" ry="5"/><ellipse cx="100" cy="44" rx="9" ry="5"/></g>`)],
  ['Delta', 'Flat, fan-shaped land made of mud and sand that a river leaves behind where it slows down and spreads out into a sea or lake.', svg(`<path d="M0 0h120v26c-20 0-34 10-44 30H44C34 36 20 26 0 26z" fill="${L}"/><path d="M60 0v30M60 30l-14 26M60 30l14 26M60 30v26" stroke="#3f7fc4" stroke-width="2.4" fill="none"/>`)],
  ['Plateau', 'A large area of high land that is mostly flat on top.', svg(`<path d="M0 62h120M10 62l20-34h60l20 34z" fill="#c8a26a" stroke="#f6dc9a" stroke-width="1.2"/><path d="M30 28h60" stroke="#7fbf7f" stroke-width="3"/>`)],
  ['Strait', 'A narrow channel of water that connects two larger bodies of water.', svg(`<path d="M0 22h54v26H0zM66 22h54v26H66z" fill="${L}"/>`)]
];

const N = { easy: 10, medium: 10, hard: 12 };
const SECONDS = { easy: 0, medium: 0, hard: 20 };

export default {
  intro: 'Geographers have special words for the shapes of land and water and for finding places on Earth. Learn them here, plus words from every country profile.',
  howTo: ['Read the definition (or the word) on the card.', 'Choose the matching answer from four (or press 1–4).', 'A picture or example appears after each answer to help it stick.'],
  levels: { easy: 'The core map and landform words only.', medium: 'Core words plus words from country profiles.', hard: 'Words and definitions both ways, 20 seconds each.' },
  continentNote: 'Country-profile words come from this continent. Core words are always included.',
  passText: 'Get at least 80% right on Medium or Hard.',
  async load() {
    const countries = await loadCountries();
    const seen = new Set(CORE.map(c => c[0].toLowerCase())), words = [];
    countries.forEach(c => (c.vocab || []).forEach(v => {
      if (!Array.isArray(v) || !v[0] || !v[1]) return; const k = String(v[0]).trim().toLowerCase();
      if (seen.has(k)) return; seen.add(k); words.push({ term: String(v[0]).trim(), def: String(v[1]).trim(), from: c.display, cont: c.cont });
    }));
    return { words };
  },
  async play(ctx) {
    const lvl = ctx.level;
    const core = CORE.map(([term, def, pic]) => ({ term, def, pic, core: true }));
    const prof = ctx.data.words.filter(w => ctx.continent === 'world' ? true : w.cont === ctx.continent);
    let items;
    if (lvl === 'easy') items = sample(core, N.easy);
    else if (lvl === 'medium') items = shuffle([...sample(core, 4), ...sample(prof, N.medium - 4)]);
    else items = shuffle([...sample(core, 4), ...sample(prof, N.hard - 4)]);
    if (items.length < N[lvl]) items = items.concat(sample(core.filter(c => !items.includes(c)), N[lvl] - items.length));
    const n = items.length, bank = [...core, ...prof];
    ctx.stage.innerHTML = `<div class="ac-q ac-vocabq"><div class="ac-q-card ac-panel ac-vocab-card"><p class="ac-q-prompt" id="vo-prompt"></p><div class="ac-vocab-show" id="vo-show"></div></div><div id="vo-choices"></div><div class="ac-fb-slot"></div></div>`;
    const P = ctx.stage.querySelector('#vo-prompt'), Sh = ctx.stage.querySelector('#vo-show'), H = ctx.stage.querySelector('#vo-choices');
    for (let i = 0; i < n; i++) {
      const it = items[i];
      ctx.progress(i, n);
      const reverse = lvl === 'hard' && i % 2 === 1;          // show the word, pick the definition
      const pool = (it.core ? core : bank).filter(x => x !== it && x.term.toLowerCase() !== it.term.toLowerCase() && x.def !== it.def);
      const others = sample(pool.length >= 3 ? pool : bank.filter(x => x !== it), 3);
      if (reverse) {
        P.textContent = 'What does this word mean?'; Sh.innerHTML = `<p class="ac-vocab-term">${esc(it.term)}</p>`;
      } else {
        P.textContent = 'Which word matches this definition?'; Sh.innerHTML = `<p class="ac-vocab-def">${esc(it.def)}</p>`;
      }
      const opts = shuffle([it, ...others]).map(x => ({ value: x.term, html: esc(reverse ? x.def : x.term) }));
      const r = await askChoice(ctx, H, opts, it.term, { seconds: SECONDS[lvl], cls: reverse ? 'is-long' : '' });
      const why = `<div class="ac-vocab-why">${it.pic || ''}<p><b>${esc(it.term)}</b>: ${esc(it.def)}</p></div><p class="ac-fb-meta">${it.core ? 'Core geography word' : `From the ${esc(it.from)} country profile`}</p>`;
      const last = i === n - 1 ? 'See results' : 'Next word';
      if (r.ok) { const g = ctx.hit(); await ctx.feedback({ ok: true, title: 'Right!', html: why, points: g, next: last }); }
      else { ctx.miss(0, `<b>${esc(it.term)}</b>: ${esc(it.def)}`); await ctx.feedback({ ok: false, title: r.timedOut ? `Time’s up! The word was “${it.term}.”` : `The answer was “${it.term}.”`, html: why, next: last }); }
    }
    ctx.progress(n, n, 'Done');
    const right = ctx.stats.right, acc = right / n;
    return { max: ctx.maxFor(n), accuracy: acc, pass: acc >= 0.8, summary: `${right} of ${n} words`, headline: acc >= 0.8 ? 'Word wizard of the world!' : 'Vocabulary round complete', tiles: [['Words matched', `${right} of ${n}`], ['Accuracy', Math.round(acc * 100) + '%']] };
  }
};
