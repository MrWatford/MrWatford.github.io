// Geography Academy hub: daily/weekly challenge, game cards, best scores and medals.
import { GAMES, CORE, ART, LEVELS, LEVEL_NAME, Scores, Passport, medalSVG, GRADUATE, MASTER, challenges, esc } from './academy.js?v=3';

const nf = n => Math.round(n).toLocaleString('en-US');
const card = (g, i, earned) => {
  const on = earned.includes(g.id);
  return `<li class="ac-card-game" style="--i:${i}"><a href="play.html?game=${g.id}" aria-describedby="acg-${g.id}">
    <div class="ac-art">${ART[g.id]}${on ? `<span class="ac-card-badge" title="Badge earned">${medalSVG(g.icon, 'gold', 36)}<span class="sr-only">Badge earned</span></span>` : ''}</div>
    <div class="ac-card-body"><p class="ac-eyebrow">${esc(g.skill)}</p><h3>${esc(g.title)}</h3><p id="acg-${g.id}">${esc(g.blurb)}</p>
    <dl class="ac-card-best">${LEVELS.map(l => { const b = Scores.best(g.id, l); return `<div><dt>${LEVEL_NAME[l]}</dt><dd>${b === null ? '—' : nf(b)}</dd></div>`; }).join('')}</dl>
    <span class="ac-card-play">Play<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></span></div></a></li>`;
};
function paint() {
  Passport.checkGraduate();
  const earned = Passport.earnedGames(), coreEarned = Passport.earnedCore(), grad = Passport.has(GRADUATE), master = Passport.has(MASTER);
  const played = GAMES.filter(g => LEVELS.some(l => Scores.best(g.id, l) !== null)).length;
  const medals = earned.length + (grad ? 1 : 0) + (master ? 1 : 0), totalMedals = GAMES.length + 2;
  document.getElementById('ac-stats').innerHTML =
    `<li><b>${medals}<small>/${totalMedals}</small></b><span>medals earned</span></li><li><b>${played}<small>/${GAMES.length}</small></b><span>games tried</span></li><li><b>${master ? 'Master' : grad ? 'Graduate' : coreEarned.length >= 4 ? 'Senior' : earned.length >= 1 ? 'Cadet' : 'Recruit'}</b><span>Academy rank</span></li>`;
  document.getElementById('ac-hero-medal').innerHTML = master ? medalSVG('globe', 'grad', 96) : medalSVG('star', grad ? 'grad' : 'gold', 96);
  const medal = g => { const on = earned.includes(g.id); return `<li class="${on ? 'is-earned' : ''}"><a href="play.html?game=${g.id}">${medalSVG(g.icon, on ? 'gold' : 'locked', 58)}<span>${esc(g.title)}</span><small>${on ? 'Earned' : 'Locked'}</small></a></li>`; };
  document.getElementById('ac-medals').innerHTML = GAMES.map(medal).join('') +
    `<li class="ac-medal-grad ${grad ? 'is-earned' : ''}"><a href="../../passport/index.html#passport-map">${medalSVG('star', grad ? 'grad' : 'locked', 66)}<span>Academy Graduate</span><small>${grad ? 'Earned' : `${coreEarned.length} of ${CORE.length} skill badges`}</small></a></li>` +
    `<li class="ac-medal-grad ${master ? 'is-earned' : ''}"><a href="../../passport/index.html#passport-map">${medalSVG('globe', master ? 'grad' : 'locked', 66)}<span>Academy Master</span><small>${master ? 'Earned' : `${earned.length} of ${GAMES.length} badges`}</small></a></li>`;
  document.getElementById('ac-shelf-note').textContent = master ? 'You are an Academy Master: every badge earned. Keep playing Hard mode to beat your own best scores.'
    : grad ? `You are an Academy Graduate. Earn all ${GAMES.length} badges to become an Academy Master.` : `Pass any game on Medium or Hard to earn its badge. The ${CORE.length} skill games make you a Graduate; all ${GAMES.length} make you an Academy Master.`;
  const exp = GAMES.filter(g => g.set === 'expedition'), lab = GAMES.filter(g => g.set === 'lab');
  document.getElementById('ac-grid').innerHTML = CORE.map((g, i) => card(g, i, earned)).join('');
  document.getElementById('ac-grid-2').innerHTML = exp.map((g, i) => card(g, i, earned)).join('');
  document.getElementById('ac-grid-3').innerHTML = lab.map((g, i) => card(g, i, earned)).join('');
  // Optional challenges, picked by today's date. Nothing is tracked, so there are no streaks to keep.
  const ch = challenges(), slot = c => {
    const b = Scores.best(c.game.id, c.level);
    return `<a class="ac-chal" href="play.html?game=${c.game.id}&level=${c.level}&challenge=${c === ch.daily ? 'daily' : 'weekly'}">${medalSVG(c.game.icon, 'gold', 44)}
      <span><small>${c === ch.daily ? 'Today’s challenge' : 'This week’s challenge'} · ${esc(c.label)}</small><b>${esc(c.game.title)} on ${LEVEL_NAME[c.level]}</b><em>${b === null ? 'Not played on this level yet.' : `Your best on ${LEVEL_NAME[c.level]}: ${nf(b)}`}</em></span></a>`;
  };
  document.getElementById('ac-daily').innerHTML = `<div class="ac-daily-head"><h2>Daily and weekly challenge</h2><p>Optional! A new pick each day and each week. Play whenever you like: there are no streaks and nothing to lose.</p></div><div class="ac-chals">${slot(ch.daily)}${slot(ch.weekly)}</div>`;
}
paint();
window.addEventListener('explorer:external', paint);
window.addEventListener('pageshow', e => { if (e.persisted) paint(); });
