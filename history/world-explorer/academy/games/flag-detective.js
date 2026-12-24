// Flag Detective — look at a flag and pick its country from four choices.
import { loadCountries, askChoice, shuffle, sample, pick, esc, flagImg, CONTINENTS, inCont } from '../academy.js?v=3';

const ROUNDS = { easy: 10, medium: 10, hard: 12 };
const SECONDS = { easy: 0, medium: 0, hard: 15 };
const COLORS = ['red', 'white', 'blue', 'green', 'yellow', 'black', 'orange', 'gold', 'light blue', 'maroon'];
const colorsOf = c => new Set(COLORS.filter(w => new RegExp('\\b' + w + '\\b', 'i').test(c.flagAlt || '')));
const overlap = (a, b) => { let n = 0; a.forEach(x => { if (b.has(x)) n++; }); return n; };

export default {
  intro: 'Every flag is a puzzle made of colors, shapes and symbols. Study the flag, then pick the country it belongs to.',
  howTo: ['Look closely at the colors, stripes and symbols.', 'Choose one of the four countries (or press 1–4).', 'Read the flag description to learn what each part looks like.'],
  levels: { easy: 'All four choices come from one continent you pick.', medium: 'Flags from anywhere in the world.', hard: 'Worldwide, look-alike colors, 15 seconds a flag, territories too.' },
  continentNote: 'Easy mode keeps every flag on this continent.',
  continentFor: lvl => lvl === 'easy' ? 'show' : 'hidden',
  passText: 'Get at least 80% right on Medium or Hard.',
  async load() { return { countries: (await loadCountries()).filter(c => c.flagUrl && c.flagAlt) }; },
  async play(ctx) {
    const lvl = ctx.level, all = ctx.data.countries;
    let pool = lvl === 'hard' ? all.filter(c => CONTINENTS.includes(c.cont)) : all.filter(c => c.kind !== 'territory' && CONTINENTS.includes(c.cont));
    if (lvl === 'easy') pool = inCont(pool, ctx.continent === 'world' ? pick(CONTINENTS) : ctx.continent);
    const n = Math.min(ROUNDS[lvl], pool.length);
    const qs = sample(pool, n);
    ctx.stage.innerHTML = `<div class="ac-q ac-flagq"><div class="ac-q-card ac-panel"><p class="ac-q-prompt">Which country flies this flag?</p><div class="ac-flag-frame" id="fd-flag"></div></div><div id="fd-choices"></div><div class="ac-fb-slot"></div></div>`;
    const frame = ctx.stage.querySelector('#fd-flag'), host = ctx.stage.querySelector('#fd-choices');
    for (let i = 0; i < n; i++) {
      const q = qs[i];
      ctx.progress(i, n);
      // Distractors: same continent when possible; on hard, prefer flags with the same colors.
      let others = pool.filter(c => c.id !== q.id);
      if (lvl !== 'easy') { const same = all.filter(c => c.id !== q.id && c.cont === q.cont && (lvl === 'hard' || c.kind !== 'territory')); if (same.length >= 3) others = same; }
      if (lvl === 'hard') { const qc = colorsOf(q); others = shuffle(others).sort((a, b) => overlap(colorsOf(b), qc) - overlap(colorsOf(a), qc)).slice(0, 6); }
      const opts = shuffle([q, ...sample(others, 3)]);
      frame.innerHTML = flagImg(q, 'ac-flag ac-flag-big');
      const img = frame.querySelector('img'); img.alt = 'Mystery flag. Description: ' + q.flagAlt;
      if (!ctx.alive) return;
      const r = await askChoice(ctx, host, opts.map(c => ({ value: c.id, html: esc(c.display) })), q.id, { seconds: SECONDS[lvl] });
      const why = `<p><b>${esc(q.display)}</b>${q.official && q.official !== q.name ? ` (${esc(q.official)})` : ''} · ${esc(q.cont)}</p><p class="ac-flagalt"><span>The flag:</span> ${esc(q.flagAlt)}</p>`;
      if (r.ok) { const g = ctx.hit(); await ctx.feedback({ ok: true, title: 'Correct!', html: why, points: g, next: i === n - 1 ? 'See results' : 'Next flag' }); }
      else {
        ctx.miss(0, `${flagImg(q, 'ac-flag ac-flag-mini')} <span><b>${esc(q.display)}</b>: ${esc(q.flagAlt)}</span>`);
        await ctx.feedback({ ok: false, title: r.timedOut ? 'Time’s up!' : `Not quite. It’s ${q.display}.`, html: why, next: i === n - 1 ? 'See results' : 'Next flag' });
      }
    }
    ctx.progress(n, n, 'Done');
    const right = ctx.stats.right, acc = right / n;
    return { max: ctx.maxFor(n), accuracy: acc, pass: acc >= 0.8, summary: `${right} of ${n} flags`, headline: acc >= 0.8 ? 'Case closed, Detective!' : 'Good investigating', tiles: [['Flags named', `${right} of ${n}`], ['Accuracy', Math.round(acc * 100) + '%']] };
  }
};
