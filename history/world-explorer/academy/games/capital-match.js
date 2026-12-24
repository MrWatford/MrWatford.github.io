// Capital Match — pair countries with their capitals on a board. Tap/click, drag, or keyboard.
import { loadCountries, shuffle, esc, flagImg, inCont, Sound, QUIT } from '../academy.js?v=3';

const BOARDS = { easy: 3, medium: 3, hard: 4 };
const PAIRS = { easy: 4, medium: 6, hard: 6 };
const SECONDS = { easy: 0, medium: 0, hard: 60 };

export default {
  intro: 'Every country has a city where its government meets. Match each country to its capital before you run out of pairs.',
  howTo: ['Choose a country, then choose its capital (or drag one onto the other).', 'With a keyboard: Tab to a card, press Enter to pick it, then pick its match.', 'A pair matched on the first try earns full points and grows your streak.'],
  levels: { easy: '3 boards of 4 pairs, with flags to help.', medium: '3 boards of 6 pairs, with flags.', hard: '4 boards of 6 pairs, no flags, 60 seconds a board, territories too.' },
  continentNote: 'Pick a continent to practice, or play the whole world.',
  passText: 'Match at least 80% of pairs on the first try on Medium or Hard.',
  async load() { return { countries: (await loadCountries()).filter(c => c.cap) }; },
  async play(ctx) {
    const lvl = ctx.level;
    let pool = inCont(ctx.data.countries, ctx.continent);
    if (lvl !== 'hard') pool = pool.filter(c => c.kind !== 'territory');
    pool = shuffle(pool);
    const per = PAIRS[lvl], boards = [];
    const used = new Set();
    for (let b = 0; b < BOARDS[lvl]; b++) {
      const names = new Set(), board = [];
      for (const c of pool) { if (board.length >= per) break; if (used.has(c.id) || names.has(c.cap.name) || c.cap.name === c.display) continue; board.push(c); used.add(c.id); names.add(c.cap.name); }
      if (board.length >= 3) boards.push(board);
    }
    const total = boards.reduce((s, b) => s + b.length, 0);
    let clean = 0, done = 0;
    const showFlags = lvl !== 'hard';
    for (let bi = 0; bi < boards.length; bi++) {
      if (!ctx.alive) return;
      const board = boards[bi];
      const caps = shuffle(board);
      ctx.stage.innerHTML = `<div class="ac-match"><p class="ac-q-prompt">Board ${bi + 1} of ${boards.length}: match each country to its capital.</p>
        <div class="ac-match-board"><svg class="ac-match-line" aria-hidden="true"><line x1="0" y1="0" x2="0" y2="0"/></svg>
          <ul class="ac-match-col" aria-label="Countries">${board.map(c => `<li><button type="button" class="ac-card" data-side="c" data-id="${c.id}" aria-pressed="false">${showFlags ? flagImg(c, 'ac-flag ac-flag-chip') : ''}<span>${esc(c.display)}</span></button></li>`).join('')}</ul>
          <ul class="ac-match-col" aria-label="Capitals">${caps.map(c => `<li><button type="button" class="ac-card is-cap" data-side="k" data-id="${c.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 7 7 .6-5.3 4.7L18.4 21 12 17.3 5.6 21l1.7-6.7L2 9.6 9 9z"/></svg><span>${esc(c.cap.name)}</span></button></li>`).join('')}</ul>
        </div><div class="ac-fb-slot"></div></div>`;
      const root = ctx.stage.querySelector('.ac-match-board'), line = root.querySelector('.ac-match-line line');
      const cards = [...root.querySelectorAll('.ac-card')];
      const tries = {}; let sel = null, matched = 0;
      const byId = Object.fromEntries(board.map(c => [c.id, c]));
      const timer = SECONDS[lvl] ? ctx.countdown(SECONDS[lvl]) : null;
      ctx.progress(done, total, `${done} of ${total} pairs`);
      const result = await new Promise((resolve, reject) => {
        ctx.onQuit(() => reject(QUIT));
        if (timer) timer.done.then(r => { if (r === 'timeout') resolve('timeout'); }, () => {});
        const select = el => { cards.forEach(c => c.setAttribute('aria-pressed', String(c === el))); sel = el; if (el) Sound.play('tap'); };
        const attempt = (a, b) => {
          if (!a || !b || a.dataset.side === b.dataset.side || a.disabled || b.disabled) return;
          const country = a.dataset.side === 'c' ? a : b, cap = a.dataset.side === 'c' ? b : a;
          const c = byId[country.dataset.id];
          if (country.dataset.id === cap.dataset.id) {
            const first = !tries[c.id];
            if (first) { clean++; ctx.hit(100); } else ctx.hit(30, { bonus: false, streak: false });
            ctx.stats.right -= first ? 0 : 1; // only first-try pairs count as "correct"
            [country, cap].forEach(x => { x.disabled = true; x.classList.add('is-matched'); x.setAttribute('aria-pressed', 'false'); x.querySelector('span').insertAdjacentHTML('beforeend', '<em class="sr-only"> (matched)</em>'); });
            matched++; done++; ctx.progress(done, total, `${done} of ${total} pairs`);
            ctx.say(`Matched: ${c.display} and ${c.cap.name}.`);
            sel = null;
            if (matched === board.length) resolve('done');
            else { const nx = cards.find(x => !x.disabled && x.dataset.side === 'c'); if (nx) nx.focus(); }
          } else {
            if (!tries[c.id]) ctx.miss(0, `<b>${esc(c.display)}</b>: capital is <b>${esc(c.cap.name)}</b> (not ${esc(byId[cap.dataset.id].cap.name)})`); else { ctx.stats.wrong--; ctx.miss(0); }
            tries[c.id] = (tries[c.id] || 0) + 1;
            [country, cap].forEach(x => { x.classList.remove('is-wrong'); void x.offsetWidth; x.classList.add('is-wrong'); setTimeout(() => x.classList.remove('is-wrong'), 600); x.setAttribute('aria-pressed', 'false'); });
            ctx.say(`${byId[cap.dataset.id].cap.name} is not the capital of ${c.display}. Try again.`);
            sel = null;
          }
        };
        // Click / keyboard
        cards.forEach(el => el.addEventListener('click', () => {
          if (el.disabled) return;
          if (!sel || sel === el) return select(sel === el ? null : el);
          if (sel.dataset.side === el.dataset.side) return select(el);
          attempt(sel, el);
        }));
        // Drag (mouse, pen and touch)
        let drag = null;
        const pt = e => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        cards.forEach(el => el.addEventListener('pointerdown', e => {
          if (el.disabled || e.button > 0) return;
          drag = { el, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
        }));
        ctx.listen(window, 'pointermove', e => {
          if (!drag || e.pointerId !== drag.id) return;
          if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
            drag.on = true; select(drag.el); root.classList.add('is-dragging');
            const r = drag.el.getBoundingClientRect(), rr = root.getBoundingClientRect();
            drag.ox = (drag.el.dataset.side === 'c' ? r.right : r.left) - rr.left; drag.oy = r.top + r.height / 2 - rr.top;
          }
          if (drag.on) { e.preventDefault(); const [x, y] = pt(e); line.setAttribute('x1', drag.ox); line.setAttribute('y1', drag.oy); line.setAttribute('x2', x); line.setAttribute('y2', y); }
        }, { passive: false });
        const end = e => {
          if (!drag || e.pointerId !== drag.id) return;
          const d = drag; drag = null; root.classList.remove('is-dragging'); line.setAttribute('x2', line.getAttribute('x1')); line.setAttribute('y2', line.getAttribute('y1'));
          if (!d.on) return;
          const t = document.elementFromPoint(e.clientX, e.clientY);
          const target = t && t.closest && t.closest('.ac-card');
          if (target && target !== d.el) attempt(d.el, target); else select(null);
        };
        ctx.listen(window, 'pointerup', end); ctx.listen(window, 'pointercancel', end);
        setTimeout(() => cards[0] && cards[0].focus({ preventScroll: true }), 80);
      });
      if (timer) timer.stop();
      // Unmatched pairs when time runs out count as misses.
      let left = 0;
      board.forEach(c => { const el = cards.find(x => x.dataset.side === 'c' && x.dataset.id === c.id); if (el && !el.disabled) { left++; done++; if (!tries[c.id]) ctx.miss(0, `<b>${esc(c.display)}</b>: capital is <b>${esc(c.cap.name)}</b>`); } });
      cards.forEach(x => { x.disabled = true; });
      ctx.progress(done, total, `${done} of ${total} pairs`);
      const list = `<ul class="ac-pairs">${board.map(c => `<li>${flagImg(c, 'ac-flag ac-flag-mini')}<span><b>${esc(c.display)}</b> → ${esc(c.cap.name)}${c.cap.role && !/^capital$/i.test(c.cap.role) ? ` <small>(${esc(c.cap.role)})</small>` : ''}</span></li>`).join('')}</ul>`;
      const last = bi === boards.length - 1;
      await ctx.feedback({ ok: result === 'timeout' ? false : null, title: result === 'timeout' ? `Time’s up! ${left} pair${left === 1 ? '' : 's'} left.` : `Board ${bi + 1} cleared!`, html: list, next: last ? 'See results' : 'Next board' });
    }
    const acc = total ? clean / total : 0;
    return { max: ctx.maxFor(total), accuracy: acc, pass: acc >= 0.8, summary: `${clean} of ${total} pairs on the first try`, headline: acc >= 0.8 ? 'Capital work!' : 'Board complete', tiles: [['First-try pairs', `${clean} of ${total}`], ['Accuracy', Math.round(acc * 100) + '%']] };
  }
};
