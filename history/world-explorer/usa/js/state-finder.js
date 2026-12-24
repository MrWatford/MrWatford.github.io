// State Finder — a state is named; click it on a blank map. List mode: pick from 4 numbered outlines.
import { loadAll, drawMap, el } from './usa-map.js';
import { $, esc, shuffle, sample, levelPicker, hud, choose, next, results, moreGames } from './game-kit.js';
import { GAMES } from './games-meta.js';

const GAME = GAMES.find(g => g.id === 'state-finder');
const LEVELS = [
  { name: 'Big and famous', blurb: 'The 25 largest states. Two tries each, and a region hint after a miss.', tag: 'Starter', diff: 'easy' },
  { name: 'All 50 states', blurb: 'Any state can appear. Two tries each; the hint button shows the region.', tag: 'Explorer', diff: 'standard' },
  { name: 'Small-state sharpshooter', blurb: 'All 50, with more small states. One try, no hints.', tag: 'Expert', diff: 'hard' }
];
const ROUNDS = 10, PASS = 8;
const SMALL = ['rhode-island', 'delaware', 'connecticut', 'new-jersey', 'new-hampshire', 'vermont', 'massachusetts', 'maryland', 'hawaii', 'west-virginia', 'south-carolina'];

loadAll().then(data => {
  const root = $('#ug-root');
  moreGames($('#ug-more'), GAME.id);
  const all = data.states.map(s => s.id);
  const byArea = data.states.slice().sort((a, b) => b.area.totalSqMi - a.area.totalSqMi).map(s => s.id);
  let listMode = false;

  function pickTargets(L) {
    if (L === 0) return sample(byArea.slice(0, 25), ROUNDS);
    if (L === 1) return sample(all, ROUNDS);
    const small = sample(SMALL, 5); return shuffle(small.concat(sample(all, 5, small)));
  }

  function menu() {
    levelPicker(root, GAME, LEVELS, play, `<label class="ug-toggle"><input type="checkbox" id="sf-list" ${listMode ? 'checked' : ''}> List mode: choose from 4 numbered outlines instead of clicking the map (works well with a keyboard).</label>`);
    $('#sf-list').addEventListener('change', e => { listMode = e.target.checked; });
  }

  async function play(L) {
    const lv = LEVELS[L], targets = pickTargets(L), review = [];
    let score = 0;
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="sf-hud"></div><p class="ug-prompt" id="sf-q"></p>
      <div class="ug-play"><div class="ug-map" id="sf-map"></div><div class="ug-side"><div id="sf-side"></div><p class="ug-help">${listMode ? 'Press <kbd>1</kbd>–<kbd>4</kbd> or choose a button.' : 'Click or tap the state. Scroll or pinch to zoom; drag to move. Alaska and Hawaii are in the boxes at the lower left.'}</p></div></div></div>`;
    const H = hud($('#sf-hud'));
    root.querySelector('#sf-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) menu(); });
    let resolveClick = null;
    const map = drawMap($('#sf-map'), data, { layout: 'inset', labels: false, focusable: false, relief: false, title: 'Blank map of the United States',
      onPick: id => { if (resolveClick) resolveClick(id); } });
    map.labels(false);
    const marks = el('g', null, map.gLabels.parentNode);
    const setMark = (ids) => { marks.innerHTML = ''; ids.forEach((id, i) => { const p = map.info[id].label; el('text', { x: p.x, y: p.y + 5, class: 'ug-mark' }, marks).textContent = i + 1; }); };

    for (let r = 0; r < ROUNDS; r++) {
      const t = targets[r], name = data.byId[t].name;
      H.set({ round: r + 1, total: ROUNDS, score });
      $('#sf-q').innerHTML = `Find <em>${esc(name)}</em>`;
      map.clearMarks('ug-good'); map.clearMarks('ug-bad'); map.clearMarks('ug-hint'); map.clearMarks('ug-cand'); setMark([]);
      const side = $('#sf-side');
      let ok = false;
      if (listMode) {
        const cands = shuffle([t].concat(sample(neighborsish(t), 3)));
        cands.forEach(c => map.mark(c, 'ug-cand'));
        setMark(cands);
        const res = await choose(side, cands.map((c, i) => 'Outline ' + (i + 1)), 'Outline ' + (cands.indexOf(t) + 1), { label: 'Which numbered outline is ' + name + '?' });
        ok = res.ok;
      } else {
        const tries = L === 2 ? 1 : 2;
        side.innerHTML = `<p class="ug-feedback" role="status" aria-live="polite"></p>${L < 2 ? '<button type="button" class="ux-btn ghost" id="sf-hint">Hint: show the region</button>' : ''}`;
        const fb = side.querySelector('.ug-feedback');
        const hintBtn = side.querySelector('#sf-hint');
        const showHint = () => { const reg = data.byId[t].region; data.states.filter(s => s.region === reg).forEach(s => map.mark(s.id, 'ug-hint')); fb.className = 'ug-feedback'; fb.innerHTML = `Hint: ${esc(name)} is in the <strong>${esc(reg)}</strong> (blue).`; };
        if (hintBtn) hintBtn.addEventListener('click', showHint);
        for (let k = 0; k < tries; k++) {
          const id = await new Promise(res => { resolveClick = res; });
          resolveClick = null;
          if (id === t) { ok = true; break; }
          if (id === 'district-of-columbia' || !data.byId[id]) { k--; continue; }
          map.mark(id, 'ug-bad');
          fb.className = 'ug-feedback no';
          fb.innerHTML = `That’s ${esc(data.byId[id].name)}.` + (k < tries - 1 ? ' Try once more!' : '');
          if (k < tries - 1 && L === 0) showHint();
        }
      }
      map.clearMarks('ug-cand'); map.clearMarks('ug-hint');
      map.mark(t, 'ug-good');
      if (ok) score++;
      review.push({ q: name, a: ok ? 'found' : 'missed (shown in green)', ok });
      if (!listMode) { const fb = $('#sf-side .ug-feedback'); fb.className = 'ug-feedback ' + (ok ? 'ok' : 'no'); fb.innerHTML = ok ? `Yes! That’s ${esc(name)}.` : `${esc(name)} is shown in green.`; const hb = $('#sf-hint'); if (hb) hb.remove(); }
      H.set({ round: r + 1, total: ROUNDS, score });
      await next($('#sf-side'), r < ROUNDS - 1 ? 'Next state →' : 'See my results');
    }
    results(root, { game: GAME, level: L, levelName: lv.name, score, max: ROUNDS, pass: score >= PASS, difficulty: lv.diff,
      condition: `Found ${PASS}+ of ${ROUNDS} states (${lv.name}${listMode ? ', list mode' : ''})`, review, again: () => play(L), levels: menu,
      failText: `You need ${PASS} of ${ROUNDS} to pass. Try the hint button, or practice on the U.S. map first.` });
  }

  // nearby states make better choices in list mode
  function neighborsish(t) {
    const c = centroid(t);
    return all.filter(x => x !== t).sort((a, b) => dist(centroid(a), c) - dist(centroid(b), c)).slice(0, 8);
  }
  const cache = {};
  function centroid(id) { if (!cache[id]) { const s = data.byId[id]; cache[id] = [s.capital.lon, s.capital.lat]; } return cache[id]; }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  menu();
}).catch(e => { console.error(e); $('#ug-root').innerHTML = '<div class="ug-panel"><p>Sorry — the game could not load.</p></div>'; });
