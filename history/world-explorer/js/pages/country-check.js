// The optional "Country check" on country.html: the profile's quiz plus one "find it on the map" step.
// Passing every part earns the country's passport stamp (only for the 195 countries listed in js/country-awards.js).
// Reading the page never depends on this.
import { esc, $, $$, mapSVG, viewAround, isTiny } from '../pages.js';
import { distanceKm } from '../geo.js';
import { ICON } from './icons.js';

const LETTERS = 'ABCD';
const EP = () => window.ExplorerPassport || null;
const STAMPS = () => window.ExplorerCountryStamps || { total: 195, ids: [], countryIds: [] };
export const awardId = id => `country.${id}.explorer`;
export const countsForStamp = id => STAMPS().countryIds.includes(id);

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Three nearby places to choose from, neighbors first, then the closest label points. */
function candidates(data, c, a) {
  const ok = x => x && x.id !== a.id && x.cont !== 'Antarctica' && x.lx != null && (!isTiny(x) || isTiny(a));
  const nb = shuffle(((c.geography && c.geography.neighbors) || []).map(id => data.areaById.get(id)).filter(ok)).slice(0, 3);
  if (nb.length < 3) {
    const here = { lat: a.ly, lon: a.lx };
    const near = data.areas.filter(x => ok(x) && !nb.includes(x)).map(x => ({ x, d: distanceKm(here, { lat: x.ly, lon: x.lx }) })).sort((p, q) => p.d - q.d);
    near.slice(0, 3 - nb.length).forEach(n => nb.push(n.x));
  }
  return shuffle([a, ...nb]).map((x, i) => ({ id: x.id, name: x.name, n: i + 1 }));
}

export function stampCount() {
  const ep = EP(); if (!ep) return 0;
  const have = ep.awards(), ids = STAMPS().ids;
  return ids.filter(id => have[id]).length;
}

export function checkHTML(data, c) {
  const quiz = c.quiz || [];
  if (!quiz.length) return { html: '', picks: [] };
  const a = data.areaById.get(c.id);
  const withMap = !!(a && a.cont !== 'Antarctica' && a.lx != null);
  const picks = withMap ? candidates(data, c, a) : [];
  const counted = countsForStamp(c.id), ep = EP();
  const earned = counted && ep && ep.hasAward(awardId(c.id));
  const status = !counted
    ? `<p class="wp-small">Optional. ${esc(c.name)} is not one of the 195 countries in the passport, so this check has no stamp — but it is still good practice.</p>`
    : earned ? `<p class="wp-check-earned">${ICON.star} The ${esc(c.name)} stamp is already in your passport. You can still practice here.</p>`
      : `<p class="wp-small">Optional. Answer every question and find ${esc(c.name)} on the map to earn its passport stamp. Your answers stay on this computer.</p>`;
  const qs = quiz.map((q, i) => `<li data-q="${i}"><fieldset><legend class="q">${esc(q.q)}</legend><div class="wp-choices">${q.c.map((ch, j) =>
    `<label><input type="radio" name="q${i}" value="${j}"><span class="l">${LETTERS[j]}</span><span>${esc(ch)}</span></label>`).join('')}</div>
    <p class="wp-fb" hidden></p></fieldset></li>`).join('');
  let mapQ = '';
  if (withMap) {
    const view = viewAround(picks.map(p => data.areaById.get(p.id)), { pad: 1.35, min: 14 });
    const svg = mapSVG(data, { view, aspect: 1.6, picks, dim: 0.35, grid: false, title: `Map with four numbered places. One of them is ${c.name}.` });
    mapQ = `<li data-q="map"><fieldset><legend class="q">Find ${esc(c.name)} on the map. Click it, or choose its number below.</legend>
      <div class="wp-mapbox wp-findmap">${svg}</div>
      <div class="wp-choices wp-nums">${picks.map(p => `<label><input type="radio" name="qmap" value="${esc(p.id)}"><span class="l">${p.n}</span><span>Place ${p.n}</span></label>`).join('')}</div>
      <p class="wp-fb" hidden></p></fieldset></li>`;
  }
  const html = `<section class="wp-card wp-span-2 wp-check" id="wp-check" data-study aria-labelledby="h-check"><div class="wp-card-head"><span class="wp-ico">${ICON.quiz}</span><h2 id="h-check">Country check</h2></div>
    ${status}
    <form id="wp-checkform" novalidate><ol class="wp-quiz">${qs}${mapQ}</ol>
      <div class="wp-actions"><button type="submit" class="wp-btn">${ICON.quiz} Check my answers</button><button type="button" class="wp-btn ghost" data-act="retry" hidden>Try again</button></div>
      <div class="wp-result" role="status" aria-live="polite"></div></form></section>`;
  return { html, picks };
}

export function bindCheck(data, c, picks) {
  const form = $('#wp-checkform'); if (!form) return;
  const quiz = c.quiz || [];
  const tries = {};
  const nameOf = id => (picks.find(p => p.id === id) || {}).name || id;
  // clicking a numbered place on the map picks its radio button
  const map = form.querySelector('.wp-findmap');
  const syncMap = () => { const v = (form.querySelector('input[name=qmap]:checked') || {}).value; $$('.wp-pick', form).forEach(g => g.classList.toggle('on', g.dataset.pick === v)); };
  if (map) {
    map.addEventListener('click', e => {
      const g = e.target.closest('[data-pick]'); if (!g) return;
      const r = form.querySelector(`input[name=qmap][value="${CSS.escape(g.dataset.pick)}"]`);
      if (r && !r.disabled) { r.checked = true; syncMap(); r.focus(); }
    });
    form.addEventListener('change', e => { if (e.target.name === 'qmap') syncMap(); });
  }
  const retry = form.querySelector('[data-act=retry]'), result = form.querySelector('.wp-result');
  form.addEventListener('submit', e => {
    e.preventDefault();
    let right = 0, total = 0, missing = 0;
    const items = [...quiz.map((q, i) => ({ key: 'q' + i, li: form.querySelector(`[data-q="${i}"]`), ok: v => +v === q.a,
      good: `Correct! ${q.why || ''}`, bad: v => `Not quite — “${q.c[+v]}” is not right. Look back at the profile and try again.`, reveal: `The answer is ${LETTERS[q.a]}: ${q.c[q.a]}. ${q.why || ''}` }))];
    if (form.querySelector('[data-q="map"]')) items.push({ key: 'qmap', li: form.querySelector('[data-q="map"]'), ok: v => v === c.id,
      good: `Yes — that is ${c.name}.`, bad: v => `Not quite — place ${(picks.find(p => p.id === v) || {}).n} is ${nameOf(v)}. Look at the locator map at the top of the page and try again.`,
      reveal: `${c.name} is place ${(picks.find(p => p.id === c.id) || {}).n}.` });
    items.forEach(it => {
      total++;
      const sel = form.querySelector(`input[name=${it.key}]:checked`), fb = it.li.querySelector('.wp-fb');
      it.li.classList.remove('ok', 'no');
      if (!sel) { missing++; fb.hidden = false; fb.textContent = 'Choose an answer.'; it.li.classList.add('no'); return; }
      if (it.ok(sel.value)) {
        right++; it.li.classList.add('ok'); fb.hidden = false; fb.textContent = it.good;
        form.querySelectorAll(`input[name=${it.key}]`).forEach(r => { r.disabled = true; });
      } else {
        tries[it.key] = (tries[it.key] || 0) + 1; it.li.classList.add('no'); fb.hidden = false;
        fb.textContent = it.bad(sel.value) + (tries[it.key] >= 2 ? ' Hint: ' + it.reveal : '');
      }
    });
    if (right === total) { retry.hidden = true; form.querySelector('[type=submit]').hidden = true; passed(c, right, total, result); return; }
    retry.hidden = false;
    result.innerHTML = `<p><strong>${right} of ${total} correct.</strong> ${missing ? 'Answer every part, then check again.' : 'Fix the parts marked “Not quite” and check again.'}</p>`;
  });
  retry.addEventListener('click', () => {
    form.querySelectorAll('li.no input:checked').forEach(r => { r.checked = false; });
    form.querySelectorAll('li.no .wp-fb').forEach(p => { p.hidden = true; });
    form.querySelectorAll('li.no').forEach(li => li.classList.remove('no'));
    syncMap(); result.innerHTML = ''; retry.hidden = true;
    const first = form.querySelector('input:not(:disabled)'); if (first) first.focus();
  });
}

function passed(c, score, max, out) {
  const ep = EP(), counted = countsForStamp(c.id);
  if (!ep) { out.innerHTML = `<p class="wp-check-earned">${ICON.star} You got every part right!</p>`; return; }
  const place = (c.capitals && c.capitals[0] && c.capitals[0].name) || c.cont || '';
  const res = ep.complete({ v: 1, dept: 'world', activity: 'country', mission: c.id, difficulty: ep.getSettings().difficulty, condition: 'Answered every question and found the country on the map',
    score, max, awards: counted ? [awardId(c.id)] : [], journal: { title: c.name, place } });
  const passport = '<a href="../passport/index.html#passport-map">Open my passport</a>';
  let msg;
  if (!counted) msg = `${ICON.star} You got every part right! ${esc(c.name)} has no passport stamp, but this check is saved in your journal.`;
  else if (res.newAwards && res.newAwards.length) msg = `${ICON.star} You earned the <strong>${esc(c.name)}</strong> stamp! You have ${stampCount()} of ${STAMPS().total} country stamps. ${passport}`;
  else msg = `${ICON.star} Every part right! The ${esc(c.name)} stamp was already in your passport (${stampCount()} of ${STAMPS().total} country stamps). ${passport}`;
  if (res.saved === false) msg += ' <br><small>This browser could not save your progress (private browsing or storage turned off).</small>';
  out.innerHTML = `<p class="wp-check-earned">${msg}</p>`;
}
