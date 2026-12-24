// Crowd Counter — population density: how many people share each square kilometer.
import { loadCountries, askChoice, shuffle, sample, pick, esc, flagImg, inCont, reducedMotion, Sound, QUIT } from '../academy.js?v=3';

const ROUNDS = 8, nf = n => Math.round(n).toLocaleString('en-US');
const sig = (v, n = 2) => { const p = 10 ** (Math.floor(Math.log10(v)) + 1 - n); return Math.round(v / p) * p; };
const big = n => n >= 1e9 ? +(n / 1e9).toFixed(2) + ' billion' : n >= 1e6 ? +(n / 1e6).toFixed(1) + ' million' : nf(n);
const person = (x, y, s, c) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse cy="9" rx="5" ry="1.8" fill="#0003"/><path d="M-4 9V2a4 4 0 0 1 8 0v7z" fill="${c}"/><circle cy="-4.5" r="3.6" fill="#f0c49a"/></g>`;
const COL = ['#d9543a', '#2f6fa8', '#e0a32c', '#7a4a93', '#2f8a78', '#c2527e'];
/** A 1 km by 1 km patch of land with one little person for each real person in an average square kilometer. */
export function tile(n, label) {
  n = Math.max(1, Math.round(n)); let h = 9 + n; const R = () => (h = (h * 16807) % 2147483647) / 2147483647, k = Math.ceil(Math.sqrt(n)), s = Math.min(1.5, 11 / Math.max(5, k)), pts = [];
  const cells = []; for (let i = 0; i < k * k; i++) cells.push(i); for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
  cells.slice(0, n).sort((a, b) => a - b).forEach(c => { const w = 176 / k, x = 12 + (c % k + .3 + R() * .4) * w, y = 14 + (Math.floor(c / k) + .3 + R() * .4) * w; pts.push(n > 420 ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${Math.max(1.5, w * .34).toFixed(1)}" fill="${COL[c * 7 % 6]}"/>` : person(x, y, s, COL[c * 7 % 6])); });
  return `<svg class="cw-tile" viewBox="0 0 200 206" role="img" aria-label="${esc(label)}: about ${nf(n)} ${n === 1 ? 'person' : 'people'} in one square kilometer"><rect x="4" y="10" width="192" height="192" rx="10" fill="#4d7a3d"/><rect x="4" y="4" width="192" height="192" rx="10" fill="#9cc671"/><path d="M4 120q60-24 110 4t82-8v70q0 10-10 10H14q-10 0-10-10z" fill="#8bb961"/>${pts.join('')}</svg>`;
}

export default {
  intro: 'Some countries are packed with people. Others have lots of room. Population density tells how many people live in each square kilometer.',
  howTo: ['Look at how many people there are and how much land they share.', 'Many people on little land means crowded. Few people on much land means roomy.', 'Answer, then see the little people fill the square.'],
  levels: { easy: 'Pick the more crowded country.', medium: 'Put four countries in order.', hard: 'Work out the number yourself.' },
  continentNote: 'Use countries from everywhere, or just one continent.',
  passText: 'Get at least 6 of 8 right on Medium or Hard.',
  async load() { return { countries: await loadCountries() }; },
  async play(ctx) {
    const lvl = ctx.level, land = c => c.area.land || c.area.total;
    let list = inCont(ctx.data.countries, ctx.continent).filter(c => c.kind !== 'territory' && c.population && c.area && land(c) > 1500 && c.population.value > 2e5).map(c => ({ c, pop: c.population.value, land: land(c), d: c.population.value / land(c) })).filter(x => x.d <= 1400);
    const plan = { easy: Array(8).fill('two'), medium: ['two', 'order', 'two', 'order', 'two', 'order', 'two', 'order'], hard: ['order', 'calc', 'calc', 'order', 'calc', 'calc', 'order', 'calc'] }[lvl];
    ctx.stage.innerHTML = `<div class="cw"><div class="ac-panel cw-ask"><p class="ac-q-prompt" aria-live="polite"></p><p class="cw-tip">1 square kilometer is about the size of 140 soccer fields.</p></div><div class="cw-cards"></div><div id="cw-q"></div><div class="ac-fb-slot"></div></div>`;
    const $ = s => ctx.stage.querySelector(s), ask = $('.ac-q-prompt'), cards = $('.cw-cards'), q = $('#cw-q'); let good = 0;
    const card = (x, k, btn) => `<${btn ? 'button type="button"' : 'article'} class="ac-panel cw-card" data-k="${k}">${flagImg(x.c, 'ac-flag cw-flag')}<h2>${esc(x.c.display)}</h2><p><b>${big(sig(x.pop, 3))}</b> people</p><p><b>${nf(sig(x.land, 3))}</b> km² of land</p><span class="cw-show"></span></${btn ? 'button' : 'article'}>`;
    const reveal = xs => { cards.querySelectorAll('.cw-card').forEach((e, k) => { e.querySelector('.cw-show').innerHTML = tile(xs[k].d, xs[k].c.display) + `<b>about ${nf(Math.max(1, xs[k].d))} per km²</b>`; e.classList.add('is-open'); }); };
    for (let i = 0; i < ROUNDS; i++) {
      ctx.progress(i, ROUNDS); q.innerHTML = ''; const type = plan[i]; let ok, half = false, why, miss;
      if (type === 'two') {
        let a, b, g = 0; do { [a, b] = sample(list, 2); g++; } while ((Math.max(a.d, b.d) / Math.min(a.d, b.d) < (lvl === 'easy' ? 2.5 : 1.6) || (i % 2 && (a.pop > b.pop) === (a.d > b.d))) && g < 500);
        const w = a.d > b.d ? a : b, l = w === a ? b : a; ask.textContent = 'Which country is more crowded?'; cards.dataset.n = 2; cards.innerHTML = card(a, 0) + card(b, 1); ctx.say(ask.textContent);
        ok = (await askChoice(ctx, q, [a, b].map(x => ({ value: x.c.id, html: esc(x.c.display) })), w.c.id)).ok; reveal([a, b]);
        why = `${esc(w.c.display)} has about ${nf(Math.max(1, w.d))} people in each square kilometer. ${esc(l.c.display)} has about ${nf(Math.max(1, l.d))}.${w.pop < l.pop ? ' It has fewer people in all, but they share much less land.' : ''}`; miss = `<b>${esc(w.c.display)}</b> is more crowded than ${esc(l.c.display)}`;
      } else if (type === 'order') {
        let xs, g = 0; const gap = s => s.every((x, k) => !k || s[k - 1].d / x.d > 1.4); do { xs = sample(list, 4); g++; } while (!gap(xs.slice().sort((a, b) => b.d - a.d)) && g < 800);
        const want = xs.slice().sort((a, b) => b.d - a.d); ask.textContent = 'Tap from most crowded to most roomy.'; cards.dataset.n = 4; cards.innerHTML = xs.map((x, k) => card(x, k, true)).join(''); ctx.say(ask.textContent);
        q.innerHTML = '<div class="cw-act"><button type="button" class="ac-btn ac-btn-ghost" id="cw-u" disabled>Undo</button><button type="button" class="ac-btn" id="cw-ok" disabled>Check my order</button></div>'; const seq = [], els = [...cards.children], und = $('#cw-u'), go = $('#cw-ok');
        const paint = () => { els.forEach((e, k) => { const n = seq.indexOf(k); e.dataset.rank = n < 0 ? '' : n + 1; e.setAttribute('aria-pressed', n >= 0); }); und.disabled = !seq.length; go.disabled = seq.length < 4; }; paint();
        await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); els.forEach((e, k) => { e.onclick = () => { if (seq.includes(k)) return; seq.push(k); Sound.play('tap'); paint(); }; }); und.onclick = () => { seq.pop(); paint(); }; go.onclick = () => res(); });
        els.forEach(e => { e.disabled = true; }); q.innerHTML = ''; const hit = seq.filter((k, n) => xs[k] === want[n]).length; ok = hit === 4; half = !ok && hit >= 2; reveal(xs); why = `Most crowded to most roomy: ${want.map(x => `<b>${esc(x.c.display)}</b> (${nf(Math.max(1, x.d))})`).join(', ')}.`; miss = why;
      } else {
        const x = pick(list.filter(y => y.d >= 3)), P = sig(x.pop, 2), A = sig(x.land, 2), ans = sig(P / A, 2); ask.textContent = `About how many people share each square kilometer in ${x.c.display}?`; cards.dataset.n = 1; cards.innerHTML = card({ ...x, pop: P, land: A }, 0); ctx.say(ask.textContent);
        const op = new Set([ans]); for (const m of shuffle([.1, 10, .5, 2, 3, .33])) if (op.size < 4 && sig(ans * m, 2) >= 1) op.add(+sig(ans * m, 2).toPrecision(2)); const F = v => `${v < 10 ? +v.toFixed(1) : nf(v)}`;
        ok = (await askChoice(ctx, q, shuffle([...op]).map(v => ({ value: v, html: `About ${F(v)} people` })), ans)).ok; reveal([x]); why = `Divide people by land: ${nf(P)} ÷ ${nf(A)} is about ${F(ans)}.`; miss = `<b>${esc(x.c.display)}</b>: ${why}`;
      }
      if (!reducedMotion()) cards.classList.add('is-anim');
      if (ok) { good++; ctx.hit(100); } else ctx.miss(half ? 50 : 0, miss);
      await ctx.feedback({ ok: ok ? true : half ? null : false, title: ok ? 'You counted the crowd!' : half ? 'Close! Some are in place' : 'Not this time', html: `<p>${why}</p><p class="ac-fb-meta">These are averages. In real life, most people live in towns and cities.</p>`, next: i === ROUNDS - 1 ? 'See results' : 'Next' });
    }
    ctx.progress(1, 1, 'Done');
    return { max: ctx.maxFor(ROUNDS), accuracy: good / ROUNDS, pass: good >= 6, summary: `${good} of ${ROUNDS} right`, headline: good >= 6 ? 'Crowd expert!' : 'Counting complete', note: 'Population and land area come from the World Explorer country pages, rounded. Density = people ÷ land area.' };
  }
};
