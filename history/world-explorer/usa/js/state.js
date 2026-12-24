// U.S. Explorer — printable state profile (state.html?id=alabama)
import { loadAll, drawMap, esc, fmt, el, shuffle } from './usa-map.js';
import { flagImg, factsGrid, symbols, parksOf, quizFor } from './panel.js';

const $ = s => document.querySelector(s);
const SRC_FOR_STATE = ['profiles-web', 'koppen-beck-2023', 'ne-rivers-10m', 'census-2020', 'census-v2024', 'census-v2024-cities', 'census-area-2010', 'usgs-high', 'ngs-usgs-high', 'nara-admission', 'state-symbols', 'ne-places', 'ne-usa', 'wikimedia-commons-flags', 'nps-parks'];

loadAll().then(async data => {
  const sources = await fetch(new URL('../data/sources.json', import.meta.url)).then(r => r.json());
  const ids = data.states.map(s => s.id);
  let id = new URLSearchParams(location.search).get('id') || 'alabama';
  if (!data.byId[id] || data.byId[id].isDC) id = 'alabama';
  const s = data.byId[id], i = ids.indexOf(id);
  document.title = s.name + ' · State Profile · U.S. Explorer';

  const pick = $('#sp-pick');
  pick.innerHTML = data.states.map(o => `<option value="${o.id}"${o.id === id ? ' selected' : ''}>${esc(o.name)}</option>`).join('');
  pick.addEventListener('change', () => { location.href = 'state.html?id=' + pick.value; });
  $('#sp-prev').href = 'state.html?id=' + ids[(i + ids.length - 1) % ids.length];
  $('#sp-next').href = 'state.html?id=' + ids[(i + 1) % ids.length];
  $('#sp-print').addEventListener('click', () => print());

  $('#sp-flag').innerHTML = flagImg(s);
  $('#sp-name').textContent = s.name;
  $('#sp-eyebrow').textContent = `U.S. state profile · ${s.postal} · ${s.region}`;
  $('#sp-nick').textContent = `“${s.nickname}” · the ${s.order}${['th', 'st', 'nd', 'rd'][s.order % 10 > 3 || [11, 12, 13].includes(s.order % 100) ? 0 : s.order % 10]} state`;
  $('#sp-summary').textContent = s.summary || '';
  $('#sp-facts').innerHTML = factsGrid(s);
  $('#sp-symbols').innerHTML = symbols(s);
  $('#sp-cur').innerHTML = (s.curiosities || []).map(c => `<li>${esc(c)}</li>`).join('');
  const ps = parksOf(s, data.parks);
  $('#sp-parks').innerHTML = ps.length
    ? `<ul class="sp-parks">${ps.map(p => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 20l7-12 4 6 3-4 6 10z" fill="#3c6b4a" stroke="#a77d2c"/></svg><span><strong>${esc(p.full)}</strong><br><small>National park since ${esc(p.established)}${p.states.length > 1 ? ' · shared: ' + esc(p.where) : ''}</small></span></li>`).join('')}</ul>`
    : `<p>${esc(s.name)} has no park with the title “National Park” yet. The National Park Service also runs monuments, historic sites, trails and seashores, and many states have those.</p>`;

  // story, land, wildlife, landmarks (each line carries its own source link; fields we could not verify are left out)
  const srcLink = (u, label = 'source') => u ? ` <a class="sp-src" href="${esc(u)}">(${label})</a>` : '';
  const story = [];
  if (s.motto) story.push(`<p><strong>Motto:</strong> “${esc(s.motto.text)}”${s.motto.english ? ` — <em>${esc(s.motto.english)}</em>` : ''}${srcLink(s.motto.src)}</p>`);
  if (s.history) story.push(`<p>${esc(s.history.text)}${srcLink(s.history.src)}</p>`);
  if (s.economy) story.push(`<p><strong>Work and industry:</strong> ${esc(s.economy.text)}${srcLink(s.economy.src)}</p>`);
  if (story.length) $('#sp-story').innerHTML = story.join(''); else $('#sp-story-card').remove();
  const land = [];
  if (s.cities && s.cities.length) land.push(`<h3 class="sp-h3">Biggest cities <small>(2024 Census estimates)</small></h3><ol class="sp-cities">${s.cities.map(c => `<li>${esc(c.name)}${c.name === s.capital.name ? ' ★' : ''} <span>${fmt(c.pop)}</span></li>`).join('')}</ol>`);
  if (s.rivers && s.rivers.length) land.push(`<h3 class="sp-h3">Major rivers</h3><p>${s.rivers.map(r => esc(r.name)).join(' · ')}</p><p class="sp-note">The longest named rivers on the Natural Earth map inside ${esc(s.name)}.</p>`);
  if (s.climate && s.climate.length) land.push(`<h3 class="sp-h3">Climate</h3><ul class="sp-clim">${s.climate.map(z => `<li><b>${esc(z.code)}</b> ${esc(z.name)} <span>about ${z.share}% of the land</span></li>`).join('')}</ul><p class="sp-note">Köppen-Geiger climate zones, 1991–2020 (Beck et al., 2023).</p>`);
  $('#sp-land').innerHTML = land.join('');
  if (s.wildlife) { $('#sp-wild').innerHTML = s.wildlife.items.map(w => `<li>${esc(w)}</li>`).join(''); $('#sp-wild-src').innerHTML = srcLink(s.wildlife.src, 'source'); } else $('#sp-wild-card').remove();
  if (s.landmarks) $('#sp-lm').innerHTML = s.landmarks.items.map(l => `<li><strong>${esc(l.name)}</strong> — ${esc(l.note)}${srcLink(l.src || s.landmarks.src)}</li>`).join(''); else $('#sp-lm-card').remove();
  if (s.id === 'arizona' && s.landmarks) $('#sp-lm').insertAdjacentHTML('beforeend', '<li><a href="../destinations/grand-canyon.html"><strong>Explore the Grand Canyon in 3D</strong></a> — light up its rock layers and hike to the river.</li>');
  $('#sp-compare').href = 'compare.html?a=' + id + '&b=' + (id === 'alabama' ? 'georgia' : 'alabama');

  // quiz — answer every question correctly to earn this state's passport stamp (retries allowed, choices reshuffle)
  const AW = 'usa.state.' + id, P = window.ExplorerPassport;
  const stampCount = () => { try { return data.states.filter(o => P && P.hasAward('usa.state.' + o.id)).length; } catch (e) { return 0; } };
  const showStamp = () => { $('#sp-stamp').innerHTML = P ? `${P.hasAward(AW) ? `<strong>★ ${esc(s.name)} stamp earned.</strong> ` : `Answer all ${quiz.length} correctly to earn the <strong>${esc(s.name)}</strong> passport stamp. `}State stamps: <strong>${stampCount()} of 50</strong> · <a href="../../passport/index.html#passport-map">My passport</a>` : ''; };
  let quiz = quizFor(s, data.states), right = 0, done = 0, tries = 0;
  function drawQuiz() {
    right = 0; done = 0;
    $('#sp-quiz').innerHTML = quiz.map((q, n) => `<li><fieldset><legend>${esc(q.q)}</legend>${q.c.map((c, k) => `<label><input type="radio" name="q${n}" value="${k}"> <span>${esc(c)}</span></label>`).join('')}<p class="sp-why" hidden></p></fieldset></li>`).join('');
    $('#sp-quiz-score').textContent = '';
  }
  drawQuiz(); showStamp();
  $('#sp-quiz').addEventListener('change', e => {
    const inp = e.target; if (inp.type !== 'radio') return;
    const n = +inp.name.slice(1), q = quiz[n], fs = inp.closest('fieldset');
    fs.querySelectorAll('input').forEach(x => { x.disabled = true; });
    const labels = fs.querySelectorAll('label');
    labels[q.a].classList.add('ok');
    if (+inp.value !== q.a) labels[+inp.value].classList.add('no'); else right++;
    const why = fs.querySelector('.sp-why'); why.hidden = false; why.textContent = (+inp.value === q.a ? 'Correct! ' : 'Not quite. ') + q.why;
    done++;
    if (done < quiz.length) return;
    tries++;
    const box = $('#sp-quiz-score');
    if (right === quiz.length && P) {
      const r = P.complete({ v: 1, dept: 'usa', activity: 'state-quiz', mission: id, difficulty: 'standard', condition: `All ${quiz.length} ${s.name} quiz questions correct`, score: right, max: quiz.length, awards: [AW] });
      box.innerHTML = r && r.newAwards && r.newAwards.length ? `Perfect! ★ You earned the <strong>${esc(s.name)}</strong> stamp.` : `Perfect score! ${esc(s.name)} is already in your passport.`;
      showStamp();
    } else {
      box.innerHTML = `You got ${right} of ${quiz.length}. ${right === quiz.length ? '' : 'Read the profile and try again — the answers will be in a new order. '}<button type="button" class="ux-btn" id="sp-retry">Try again</button>`;
      $('#sp-retry').addEventListener('click', () => { quiz = quiz.map(q => { const c = shuffle(q.c); return Object.assign({}, q, { c, a: c.indexOf(q.c[q.a]) }); }); drawQuiz(); $('#sp-quiz input').focus(); });
    }
  });

  // sources
  $('#sp-src').innerHTML = SRC_FOR_STATE.map(k => sources.sources[k]).filter(Boolean).map(x => `<li><a href="${esc(x.url)}">${esc(x.title)}</a> — ${esc(x.publisher)}. ${esc(x.license)}.</li>`).join('') +
    `<li>Summary, “Did you know?” facts and quiz questions written for this site in plain language.</li>`;

  // maps
  const loc = drawMap($('#sp-locator'), data, { layout: 'inset', labels: false, zoom: false, focusable: false, relief: false, rivers: false, context: true, pad: 0.02, title: 'Locator map' });
  loc.mark(id, 'sel'); loc.setFill(k => k === id ? '#e9c46f' : '#456a50');
  const near = data.states.filter(o => o.id !== 'alaska' && o.id !== 'hawaii').map(o => o.id);
  const zm = drawMap($('#sp-zoom'), data, { layout: 'true', labels: true, zoom: true, focusable: false, relief: true, rivers: true, title: 'Map of ' + s.name + ' and its neighbors',
    include: ['alaska', 'hawaii'].includes(id) ? [id] : near, fitAll: false });
  zm.setFill(k => k === id ? null : '#3a4a3f');
  zm.mark(id, 'sel');
  const pin = (lon, lat, color, label, shape) => {
    const p = zm.point(lon, lat);
    const g = el('g', { class: 'um-pin' }, zm.gPins);
    el('circle', { cx: p[0], cy: p[1], class: 'um-dot', fill: color, stroke: '#2a1c04' }, g);
    el('title', null, g).textContent = label;
    const t = el('text', { x: p[0] + 5, y: p[1] + 3, class: 'um-label sm' }, zm.gLabels); t.textContent = label;
  };
  ps.forEach(p => pin(p.lon, p.lat, '#7fd8a0', p.name, 'tri'));
  pin(s.highest.lon, s.highest.lat, '#f0a07a', '▲ ' + s.highest.name, 'tri');
  pin(s.capital.lon, s.capital.lat, '#fff3c4', '★ ' + s.capital.name);
  requestAnimationFrame(() => zm.focusBox(zm.info[id].box, 0.12));
  $('#sp-map-note').textContent = `Top: where ${s.name} is (Alaska and Hawaii in boxes). Bottom: ${s.name} with its capital (★), highest point (▲) and national parks (green). Drag or scroll to move.`;
  // hero backdrop
  const hero = drawMap($('#sp-hero-map'), data, { layout: 'true', labels: false, zoom: false, focusable: false, relief: true, rivers: true, include: ['alaska', 'hawaii'].includes(id) ? [id] : near });
  hero.mark(id, 'spot');
  requestAnimationFrame(() => { const b = hero.info[id].box, w = b[2] - b[0], h = b[3] - b[1], r = hero.svg.clientWidth / hero.svg.clientHeight; let W = Math.max(w * 3, h * 2.2 * r); const H = W / r; hero.svg.setAttribute('viewBox', [b[2] - W * 0.62, (b[1] + b[3]) / 2 - H / 2, W, H].join(' ')); hero.svg.style.setProperty('--u', W / hero.svg.clientWidth); });
}).catch(err => { $('#sp-name').textContent = 'Sorry — this profile could not load.'; console.error(err); });
