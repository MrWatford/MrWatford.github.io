// U.S. Explorer games — shared shell: level picker, HUD, multiple choice, results + passport stamp.
import { esc, shuffle } from './usa-map.js';
import { GAMES, cardHTML } from './games-meta.js';

export const $ = s => document.querySelector(s);
export { esc, shuffle };

export function earned(id) { try { return !!(window.ExplorerPassport && ExplorerPassport.hasAward(id)); } catch (e) { return false; } }

// Pick n random items from list, never repeating, optionally excluding some
export function sample(list, n, not = []) { return shuffle(list.filter(x => !not.includes(x))).slice(0, n); }

// Level picker. levels: [{name, blurb, tag}]
export function levelPicker(root, game, levels, start, extra = '') {
  root.innerHTML = `<div class="ug-panel"><p class="ug-prompt">Choose a level</p>${extra}
    <div class="ug-levels">${levels.map((l, i) => `<button type="button" class="ug-level" data-l="${i}"><b>Level ${i + 1}: ${esc(l.name)}</b><small>${esc(l.blurb)}</small><span class="tag">${esc(l.tag)}</span></button>`).join('')}</div>
    <p class="ug-help" style="margin-top:12px">${earned(game.award) ? '★ You already have this game’s passport stamp — play for practice or a better score.' : 'Pass any level to earn the <strong>' + esc(game.title) + '</strong> passport stamp.'} Sound: none.</p></div>`;
  root.querySelectorAll('.ug-level').forEach(b => b.addEventListener('click', () => start(+b.dataset.l)));
  const first = root.querySelector('.ug-level'); if (first && document.activeElement && document.activeElement !== document.body) first.focus();
}

// HUD
export function hud(el) {
  let t0 = 0, timer = null;
  const api = {
    set({ round, total, score, extra }) {
      el.innerHTML = `${round != null ? `<span class="chip">Round ${round} of ${total}</span>` : ''}<span class="chip">Score ${score}</span>${extra ? `<span class="chip">${extra}</span>` : ''}<span class="grow"></span><span class="chip" data-time hidden></span><button type="button" class="ux-btn ghost" data-quit>Levels</button>`;
      if (timer) api.tick();
    },
    startTimer() { t0 = performance.now(); clearInterval(timer); timer = setInterval(api.tick, 500); api.tick(); },
    stopTimer() { clearInterval(timer); timer = null; return performance.now() - t0; },
    tick() { const t = el.querySelector('[data-time]'); if (t) { t.hidden = false; t.textContent = '⏱ ' + clock(performance.now() - t0); } }
  };
  return api;
}
export const clock = ms => { const s = Math.floor(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

// Multiple-choice block. Resolves {ok, choice}. Keys 1–4 also answer.
export function choose(el, choices, answer, { why = '', label = 'Answer choices' } = {}) {
  return new Promise(res => {
    el.innerHTML = `<div class="ug-opts" role="group" aria-label="${esc(label)}">${choices.map((c, i) => `<button type="button" data-i="${i}"><span class="k" aria-hidden="true">${i + 1}</span>${esc(c)}</button>`).join('')}</div><p class="ug-feedback" role="status" aria-live="polite"></p>`;
    const btns = [...el.querySelectorAll('button')];
    const done = i => {
      document.removeEventListener('keydown', key);
      const ok = choices[i] === answer;
      btns.forEach((b, k) => { b.disabled = true; if (choices[k] === answer) b.classList.add('ok'); });
      if (!ok) btns[i].classList.add('no');
      const fb = el.querySelector('.ug-feedback');
      fb.className = 'ug-feedback ' + (ok ? 'ok' : 'no');
      fb.innerHTML = (ok ? 'Correct!' : `Not quite — it’s <strong>${esc(answer)}</strong>.`) + (why ? `<small>${why}</small>` : '');
      res({ ok, choice: choices[i] });
    };
    const key = e => { if (e.target.closest && e.target.closest('input,select,textarea')) return; const n = +e.key; if (n >= 1 && n <= choices.length) { e.preventDefault(); done(n - 1); } };
    document.addEventListener('keydown', key);
    btns.forEach((b, i) => b.addEventListener('click', () => done(i)));
    btns[0].focus({ preventScroll: true });
  });
}

// "Next" button that resolves when pressed (or Enter).
export function next(el, label = 'Next →') {
  return new Promise(res => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ux-btn'; b.textContent = label; b.style.marginTop = '8px';
    el.appendChild(b); b.focus({ preventScroll: true });
    b.addEventListener('click', () => res(), { once: true });
  });
}

// Results + stamp. r: {game, level, levelName, score, max, pass, condition, difficulty, timeMs, review:[{q, a, ok}], again, levels}
export function results(root, r) {
  let stamp = '';
  if (r.pass) {
    let out = null;
    try {
      out = window.ExplorerPassport && ExplorerPassport.complete({ v: 1, dept: 'usa', activity: r.game.id, mission: 'level-' + (r.level + 1), difficulty: r.difficulty || 'standard', condition: r.condition, score: r.score, max: r.max, awards: [r.game.award] });
    } catch (e) { out = null; }
    if (out && out.newAwards && out.newAwards.length) stamp = `<div class="ug-award">★ <span>You earned the <strong>${esc(r.game.title)}</strong> passport stamp! <a href="../../../passport/index.html#passport-map">See your passport</a>${out.saved ? '' : ' (It could not be saved on this computer.)'}</span></div>`;
    else if (out) stamp = `<div class="ug-award">★ <span>Stamp already in your passport. <a href="../../../passport/index.html#passport-map">See your passport</a></span></div>`;
  }
  root.innerHTML = `<div class="ug-panel ug-results" tabindex="-1">
    <p class="ug-help">Level ${r.level + 1}: ${esc(r.levelName)}</p>
    <h2>${r.pass ? 'Level passed!' : 'Good try!'}</h2>
    <p class="big">${r.score} / ${r.max}</p>
    ${r.timeMs != null ? `<p>Time: <strong>${clock(r.timeMs)}</strong>${r.best ? ` · Best: <strong>${clock(r.best)}</strong>` : ''}</p>` : ''}
    <p>${esc(r.pass ? r.passText || 'Great map skills!' : r.failText || 'Practice and try again — you can replay any level.')}</p>
    ${stamp}
    <div class="row"><button type="button" class="ux-btn" data-again>Play this level again</button><button type="button" class="ux-btn ghost" data-levels>Choose a level</button><a class="ux-btn ghost" href="../index.html">Back to the U.S. map</a></div>
    ${r.review && r.review.length ? `<ol class="ug-review">${r.review.map(x => `<li class="${x.ok ? 'y' : 'n'}"><b>${esc(x.q)}</b> — ${esc(x.a)}</li>`).join('')}</ol>` : ''}
  </div>`;
  root.querySelector('[data-again]').addEventListener('click', r.again);
  root.querySelector('[data-levels]').addEventListener('click', r.levels);
  root.querySelector('.ug-results').focus();
}

// Other games row
export function moreGames(el, current) {
  el.innerHTML = `<h2>More U.S. Explorer games</h2><div class="ug-cards">${GAMES.filter(g => g.id !== current).map(g => cardHTML(g, g.id + '.html', earned(g.award))).join('')}</div>`;
}
