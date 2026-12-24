// Continent Sort — timed: send each country to its continent. Streaks multiply points.
import { loadCountries, shuffle, esc, flagImg, CONTINENTS, reducedMotion, QUIT } from '../academy.js?v=3';

const SECONDS = { easy: 75, medium: 60, hard: 45 };
// Countries that stretch across two continents are left out so every answer is fair.
const SKIP = new Set(['RUS', 'TUR', 'KAZ', 'AZE', 'GEO', 'ARM', 'EGY', 'CYP']);
const ABBR = { Africa: 'AF', Asia: 'AS', Europe: 'EU', 'North America': 'NA', 'South America': 'SA', Oceania: 'OC' };
const GOAL = 15;

export default {
  intro: 'The clock is ticking! A country appears. Send it to the right continent as fast as you can. Keep a streak going for bonus points.',
  howTo: ['Pick the continent where the country is (or press keys 1–6).', 'You can also drag the country card onto a continent.', 'Every right answer in a row grows your streak flame.'],
  levels: { easy: '75 seconds, with flags and capital cities as clues.', medium: '60 seconds, with flags as clues.', hard: '45 seconds, names only, territories too.' },
  continent: false,
  passText: `Sort at least ${GOAL} countries with 80% accuracy on Medium or Hard.`,
  async load() { return { countries: (await loadCountries()).filter(c => CONTINENTS.includes(c.cont) && !SKIP.has(c.iso3)) }; },
  async play(ctx) {
    const lvl = ctx.level;
    let deck = shuffle(ctx.data.countries.filter(c => lvl === 'hard' || c.kind !== 'territory'));
    ctx.stage.innerHTML = `<div class="ac-sort"><div class="ac-sort-deck"><div class="ac-sort-card ac-panel" id="cs-card" tabindex="-1"></div><p class="ac-sort-msg" aria-live="polite"></p></div>
      <div class="ac-bins" role="group" aria-label="Continents">${CONTINENTS.map((c, i) => `<button type="button" class="ac-bin" data-c="${c}" style="--bin:var(--bin-${ABBR[c].toLowerCase()})"><kbd aria-hidden="true">${i + 1}</kbd><span class="ac-bin-ab" aria-hidden="true">${ABBR[c]}</span><span>${c}</span></button>`).join('')}</div><div class="ac-fb-slot"></div></div>`;
    const card = ctx.stage.querySelector('#cs-card'), msg = ctx.stage.querySelector('.ac-sort-msg'), bins = [...ctx.stage.querySelectorAll('.ac-bin')];
    // Start screen with a ready button so the timer does not start before the student is set.
    card.innerHTML = `<p class="ac-q-prompt">Ready?</p><p>You have <b>${SECONDS[lvl]} seconds</b>.</p><button type="button" class="ac-btn ac-btn-big" id="cs-go">Go!</button>`;
    bins.forEach(b => { b.disabled = true; });
    await new Promise((res, rej) => { const go = card.querySelector('#cs-go'); go.addEventListener('click', res, { once: true }); go.focus({ preventScroll: true }); ctx.onQuit(() => rej(QUIT)); });
    bins.forEach(b => { b.disabled = false; });
    const timer = ctx.countdown(SECONDS[lvl]);
    let idx = 0, cur = null, sorted = 0, busy = false;
    const show = () => {
      if (idx >= deck.length) { deck = shuffle(deck); idx = 0; }
      cur = deck[idx++];
      card.innerHTML = `${lvl !== 'hard' ? flagImg(cur, 'ac-flag ac-flag-sort') : '<div class="ac-sort-globe" aria-hidden="true"></div>'}<p class="ac-sort-name">${esc(cur.display)}</p>${lvl === 'easy' && cur.cap ? `<p class="ac-sort-hint">Capital: ${esc(cur.cap.name)}</p>` : ''}`;
      card.classList.remove('ac-deal'); if (!reducedMotion()) { void card.offsetWidth; card.classList.add('ac-deal'); }
      ctx.progress(Math.min(sorted, GOAL), GOAL, `${sorted} sorted`);
      ctx.say(`${cur.display}.`);
    };
    const answer = cont => {
      if (busy || !cur || !ctx.alive) return;
      const ok = cont === cur.cont, bin = bins.find(b => b.dataset.c === cont), rightBin = bins.find(b => b.dataset.c === cur.cont);
      sorted++;
      if (ok) { const g = ctx.hit(100); msg.textContent = `+${g}  ${cur.display} → ${cur.cont}`; msg.className = 'ac-sort-msg is-good'; }
      else { ctx.miss(0, `<b>${esc(cur.display)}</b> is in <b>${esc(cur.cont)}</b> (you chose ${esc(cont)})`); msg.textContent = `${cur.display} is in ${cur.cont}`; msg.className = 'ac-sort-msg is-bad'; }
      [bin, rightBin].forEach(b => b.classList.remove('is-right', 'is-wrong'));
      bin.classList.add(ok ? 'is-right' : 'is-wrong'); if (!ok) rightBin.classList.add('is-right');
      setTimeout(() => bins.forEach(b => b.classList.remove('is-right', 'is-wrong')), ok ? 350 : 900);
      if (!ok) { busy = true; setTimeout(() => { busy = false; if (ctx.alive && timer.left() > 0) show(); }, 700); } else show();
    };
    bins.forEach(b => b.addEventListener('click', () => answer(b.dataset.c)));
    ctx.listen(document, 'keydown', e => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 6 && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); answer(CONTINENTS[n - 1]); } });
    // drag the card onto a bin
    let drag = null;
    card.addEventListener('pointerdown', e => { if (!cur || e.button > 0) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; card.setPointerCapture(e.pointerId); });
    card.addEventListener('pointermove', e => {
      if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on && Math.hypot(dx, dy) > 8) { drag.on = true; card.classList.add('is-drag'); }
      if (drag.on) { card.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 30}deg)`; const t = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains('ac-bin')); bins.forEach(b => b.classList.toggle('is-over', b === t)); }
    });
    const end = e => {
      if (!drag || drag.id !== e.pointerId) return; const d = drag; drag = null; card.classList.remove('is-drag'); card.style.transform = ''; bins.forEach(b => b.classList.remove('is-over'));
      if (!d.on) return; const t = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains('ac-bin')); if (t) answer(t.dataset.c);
    };
    card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
    show();
    bins[0].focus({ preventScroll: true });
    await timer.done;
    cur = null; bins.forEach(b => { b.disabled = true; });
    const right = ctx.stats.right, acc = sorted ? right / sorted : 0;
    ctx.progress(GOAL, GOAL, `${sorted} sorted`);
    const pass = right >= GOAL && acc >= 0.8;
    await ctx.feedback({ ok: pass ? true : null, title: 'Time!', html: `<p>You sorted <b>${sorted}</b> countries and got <b>${right}</b> right.</p>`, next: 'See results' });
    return { max: 0, accuracy: acc, pass, tone: right >= 25 && acc >= 0.9 ? 'gold' : right >= GOAL && acc >= 0.8 ? 'silver' : right >= 8 ? 'bronze' : 'locked', summary: `${right} sorted correctly (${Math.round(acc * 100)}%)`, headline: pass ? 'Lightning sorter!' : 'Time’s up!', tiles: [['Sorted correctly', `${right} of ${sorted}`], ['Accuracy', Math.round(acc * 100) + '%']] };
  }
};
