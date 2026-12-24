// Capital Match — practice (state → capital), reverse (capital → state), and a match board challenge.
import { loadAll, drawMap, el } from './usa-map.js';
import { $, esc, shuffle, sample, levelPicker, hud, choose, next, results, moreGames } from './game-kit.js';
import { GAMES } from './games-meta.js';

const GAME = GAMES.find(g => g.id === 'capital-match');
const LEVELS = [
  { name: 'State to capital', blurb: 'See the state on the map, then choose its capital from four cities.', tag: 'Practice', diff: 'easy' },
  { name: 'Capital to state', blurb: 'A capital city is named. Which state is it the capital of?', tag: 'Explorer', diff: 'standard' },
  { name: 'Match board', blurb: 'Two boards of five states and five capitals. Pair them all; every mistake costs a point.', tag: 'Challenge', diff: 'hard' }
];
const ROUNDS = 10, PASS = 8;

loadAll().then(data => {
  const root = $('#ug-root');
  moreGames($('#ug-more'), GAME.id);
  const S = data.states;
  const cap = id => data.byId[id].capital.name;

  const menu = () => levelPicker(root, GAME, LEVELS, play);

  async function play(L) {
    if (L === 2) return board();
    const lv = LEVELS[L], targets = sample(S, ROUNDS), review = [];
    let score = 0;
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="cm-hud"></div><p class="ug-prompt" id="cm-q"></p>
      <div class="ug-play"><div class="ug-map" id="cm-map"></div><div class="ug-side" id="cm-side"></div></div></div>`;
    const H = hud($('#cm-hud'));
    $('#cm-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) menu(); });
    const map = drawMap($('#cm-map'), data, { layout: 'inset', labels: false, focusable: false, zoom: true, title: 'Map of the United States' });
    map.labels(false);
    const pins = el('g', null, map.gPins);
    for (let r = 0; r < ROUNDS; r++) {
      const s = targets[r];
      H.set({ round: r + 1, total: ROUNDS, score });
      map.clearMarks('ug-good'); pins.innerHTML = '';
      let res;
      if (L === 0) {
        map.mark(s.id, 'ug-good');
        $('#cm-q').innerHTML = `What is the capital of <em>${esc(s.name)}</em>?`;
        const choices = shuffle([s.capital.name].concat(sample(S.filter(o => o.id !== s.id), 3).map(o => o.capital.name)));
        res = await choose($('#cm-side'), choices, s.capital.name, { why: `${esc(s.capital.name)} is now marked with a gold dot.` });
      } else {
        $('#cm-q').innerHTML = `<em>${esc(s.capital.name)}</em> is the capital of which state?`;
        const choices = shuffle([s.name].concat(sample(S.filter(o => o.id !== s.id), 3).map(o => o.name)));
        res = await choose($('#cm-side'), choices, s.name);
        map.mark(s.id, 'ug-good');
      }
      const p = map.point(s.capital.lon, s.capital.lat, s.id);
      el('circle', { cx: p[0], cy: p[1], class: 'ug-pin' }, pins);
      if (res.ok) score++;
      review.push({ q: `${s.name} — ${s.capital.name}`, a: res.ok ? 'right' : 'you chose ' + res.choice, ok: res.ok });
      H.set({ round: r + 1, total: ROUNDS, score });
      await next($('#cm-side'), r < ROUNDS - 1 ? 'Next →' : 'See my results');
    }
    results(root, { game: GAME, level: L, levelName: lv.name, score, max: ROUNDS, pass: score >= PASS, difficulty: lv.diff,
      condition: `Matched ${PASS}+ of ${ROUNDS} states and capitals (${lv.name})`, review, again: () => play(L), levels: menu });
  }

  async function board() {
    const L = 2, lv = LEVELS[L], picks = sample(S, ROUNDS), review = [];
    let mistakes = 0, matched = 0;
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="cm-hud"></div><p class="ug-prompt">Choose a state, then its capital.</p><div id="cm-board"></div><p class="ug-feedback" role="status" aria-live="polite" id="cm-fb"></p></div>`;
    const H = hud($('#cm-hud'));
    const upd = () => H.set({ round: null, score: Math.max(0, matched - mistakes), extra: `${matched} of ${ROUNDS} matched · ${mistakes} mistake${mistakes === 1 ? '' : 's'}` });
    $('#cm-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) menu(); });
    H.startTimer();
    for (let b = 0; b < 2; b++) {
      const set = picks.slice(b * 5, b * 5 + 5);
      upd();
      await new Promise(done => {
        const caps = shuffle(set);
        $('#cm-board').innerHTML = `<div class="ug-board" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div role="group" aria-label="States" style="display:grid;gap:8px">${set.map(s => `<button type="button" data-s="${s.id}" aria-pressed="false">${esc(s.name)}</button>`).join('')}</div>
          <div role="group" aria-label="Capitals" style="display:grid;gap:8px">${caps.map(s => `<button type="button" data-c="${s.id}">${esc(s.capital.name)}</button>`).join('')}</div></div>
          <p class="ug-help">Board ${b + 1} of 2.</p>`;
        let sel = null; const fb = $('#cm-fb');
        $('#cm-board').querySelector('.ug-board').addEventListener('click', e => {
          const sb = e.target.closest('[data-s]'), cb = e.target.closest('[data-c]');
          if (sb && !sb.disabled) { $('#cm-board').querySelectorAll('[data-s]').forEach(x => x.setAttribute('aria-pressed', 'false')); sb.setAttribute('aria-pressed', 'true'); sel = sb; fb.textContent = `${data.byId[sb.dataset.s].name} chosen — now pick its capital.`; fb.className = 'ug-feedback'; }
          if (cb && !cb.disabled) {
            if (!sel) { fb.textContent = 'Choose a state first.'; return; }
            const s = data.byId[sel.dataset.s];
            if (cb.dataset.c === s.id) {
              matched++; sel.disabled = cb.disabled = true; sel.classList.add('ok'); cb.classList.add('ok'); sel.setAttribute('aria-pressed', 'false');
              fb.className = 'ug-feedback ok'; fb.textContent = `Yes! ${s.capital.name} is the capital of ${s.name}.`;
              review.push({ q: `${s.name} — ${s.capital.name}`, a: 'matched', ok: true });
              sel = null; upd();
              const left = $('#cm-board').querySelector('[data-s]:not(:disabled)');
              if (!left) setTimeout(done, 700); else left.focus();
            } else {
              mistakes++; cb.classList.add('no'); setTimeout(() => cb.classList.remove('no'), 600);
              fb.className = 'ug-feedback no'; fb.textContent = `${cb.textContent} is not the capital of ${s.name}. Try another.`; upd();
            }
          }
        });
        $('#cm-board').querySelector('[data-s]').focus();
      });
    }
    const t = H.stopTimer(), score = Math.max(0, ROUNDS - mistakes);
    results(root, { game: GAME, level: L, levelName: lv.name, score, max: ROUNDS, pass: score >= PASS, difficulty: lv.diff, timeMs: t,
      condition: `Match board with ${mistakes} mistakes (score ${score} of ${ROUNDS})`, review, again: board, levels: menu,
      failText: `Each mistake takes away one point. Finish with ${ROUNDS - PASS} or fewer mistakes to pass.` });
  }
  menu();
}).catch(e => { console.error(e); $('#ug-root').innerHTML = '<div class="ug-panel"><p>Sorry — the game could not load.</p></div>'; });
