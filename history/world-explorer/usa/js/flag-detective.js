// Flag & Symbol Detective — name the state from its flag, then from its official symbols.
import { loadAll } from './usa-map.js';
import { $, esc, shuffle, sample, levelPicker, hud, choose, next, results, moreGames } from './game-kit.js';
import { GAMES } from './games-meta.js';

const GAME = GAMES.find(g => g.id === 'flag-detective');
const LEVELS = [
  { name: 'Flag spotter', blurb: 'See a state flag and choose the state from four.', tag: 'Starter', diff: 'easy' },
  { name: 'Tricky neighbors', blurb: 'All four choices come from the same region, so look closely at the details.', tag: 'Explorer', diff: 'standard' },
  { name: 'Symbol detective', blurb: 'Nicknames, state birds, flowers and trees. Which state chose it?', tag: 'Challenge', diff: 'hard' }
];
const ROUNDS = 10, PASS = 8;
const KINDS = [
  ['nickname', s => `Which state is nicknamed <em>“${esc(s.nickname)}”</em>?`, '🏷️'],
  ['bird', s => `The <em>${esc(s.bird)}</em> is the official bird of which state?`, '🐦'],
  ['flower', s => `The <em>${esc(s.flower)}</em> is the official flower of which state?`, '🌸'],
  ['tree', s => `The <em>${esc(s.tree)}</em> is the official tree of which state?`, '🌳']
];

loadAll().then(data => {
  const root = $('#ug-root');
  moreGames($('#ug-more'), GAME.id);
  const withFlag = data.states.filter(s => data.flags.flags[s.id]);
  const menu = () => levelPicker(root, GAME, LEVELS, play, `<p class="ug-help">Flags come from Wikimedia Commons (${withFlag.length} of 50 state flags). Symbols are each state’s official choices.</p>`);

  async function play(L) {
    const lv = LEVELS[L], review = [];
    let score = 0;
    const pool = L === 2 ? data.states : withFlag;
    const targets = sample(pool, ROUNDS);
    root.innerHTML = `<div class="ug-panel"><div class="ug-hud" id="fd-hud"></div><p class="ug-prompt" id="fd-q"></p>
      <div class="ug-play"><div class="ug-flag" id="fd-clue"></div><div class="ug-side" id="fd-side"></div></div></div>`;
    const H = hud($('#fd-hud'));
    $('#fd-hud').addEventListener('click', e => { if (e.target.closest('[data-quit]')) menu(); });
    for (let r = 0; r < ROUNDS; r++) {
      const s = targets[r];
      H.set({ round: r + 1, total: ROUNDS, score });
      let others, why;
      if (L < 2) {
        $('#fd-q').textContent = 'Whose flag is this?';
        $('#fd-clue').innerHTML = `<img src="../assets/flags/${esc(data.flags.flags[s.id].file)}" alt="A U.S. state flag — which state is it?">`;
        const pool2 = L === 1 ? withFlag.filter(o => o.region === s.region && o.id !== s.id) : withFlag.filter(o => o.id !== s.id);
        others = sample(pool2, 3);
        why = `${esc(s.name)}’s flag: ${esc(data.flags.flags[s.id].license)} image from Wikimedia Commons.`;
      } else {
        const [key, q, icon] = KINDS[r % KINDS.length];
        $('#fd-q').innerHTML = q(s);
        $('#fd-clue').innerHTML = `<div style="text-align:center"><div class="ug-sym" aria-hidden="true">${icon}</div><p style="margin:.4rem 0 0;color:var(--muted)">State ${key === 'nickname' ? 'nickname' : key}</p></div>`;
        others = sample(data.states.filter(o => o.id !== s.id && o[key] !== s[key]), 3); // never offer a second correct answer
        const shared = data.states.filter(o => o.id !== s.id && o[key] === s[key]).map(o => o.name);
        why = shared.length ? `${esc(shared.join(', '))} also ${shared.length > 1 ? 'chose' : 'chose'} it, but ${shared.length > 1 ? 'they were' : 'that state was'} not a choice.` : '';
      }
      const choices = shuffle([s.name].concat(others.map(o => o.name)));
      const res = await choose($('#fd-side'), choices, s.name, { why });
      if (L < 2 && !res.ok) $('#fd-clue img').alt = 'Flag of ' + s.name;
      if (res.ok) score++;
      review.push({ q: L < 2 ? `Flag of ${s.name}` : $('#fd-q').textContent, a: res.ok ? s.name : `${s.name} (you chose ${res.choice})`, ok: res.ok });
      H.set({ round: r + 1, total: ROUNDS, score });
      await next($('#fd-side'), r < ROUNDS - 1 ? 'Next clue →' : 'See my results');
    }
    results(root, { game: GAME, level: L, levelName: lv.name, score, max: ROUNDS, pass: score >= PASS, difficulty: lv.diff,
      condition: `Named ${PASS}+ of ${ROUNDS} states from ${L < 2 ? 'flags' : 'state symbols'} (${lv.name})`, review, again: () => play(L), levels: menu });
  }
  menu();
}).catch(e => { console.error(e); $('#ug-root').innerHTML = '<div class="ug-panel"><p>Sorry — the game could not load.</p></div>'; });
