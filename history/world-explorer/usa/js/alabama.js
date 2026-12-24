// U.S. Explorer — Alabama & Mobile page: state map, Mobile Bay locator map, history trail, quiz.
import { loadAll, loadJSON, drawMap, esc, fmt, el, shuffle, reducedMotion } from './usa-map.js';

const $ = s => document.querySelector(s);
const AWARD = 'usa.alabama-explorer';
const TRAIL_KEY = 'usa-explorer.mobile-trail.v1'; // which stops were opened (only stop numbers; stays on this computer)

const TIMELINE = [
  ['1702', 'Mobile is founded', 'French brothers Iberville and Bienville build Fort Louis de la Louisiane up the Mobile River at Twenty-Seven Mile Bluff.'],
  ['1703', 'First Mardi Gras', 'Settlers at the French fort hold a Mardi Gras celebration — the start of Mobile’s Carnival tradition.'],
  ['1711', 'Mobile moves downriver', 'The town moves from the bluff to its present spot where the river meets Mobile Bay.'],
  ['1763–1813', 'Many flags', 'Mobile is ruled by Britain (1763–1780) and Spain (1780–1813) before it becomes part of the United States in 1813.'],
  ['1819', 'Alabama becomes a state', 'On December 14, 1819, Alabama joins the Union as the 22nd state. Its first state lawmakers met in Huntsville.'],
  ['1846', 'Montgomery becomes the capital', 'After Cahawba (1820) and Tuscaloosa (1826), the capital moves to Montgomery, where it still is.'],
  ['1864', 'Battle of Mobile Bay', 'On August 5, 1864, Union ships led by Admiral David Farragut fight past Fort Morgan into Mobile Bay.'],
  ['1955', 'Montgomery bus boycott', 'After Rosa Parks is arrested for refusing to give up her bus seat, Black residents of Montgomery stop riding city buses for more than a year.'],
  ['1965', 'Selma to Montgomery', 'Marchers walk from Selma, across the Edmund Pettus Bridge, to the State Capitol, calling for equal voting rights.'],
  ['1965', 'The battleship comes home', 'USS Alabama Battleship Memorial Park opens to visitors in Mobile on January 9, 1965.']
];

export const STOPS = [
  { n: 'Old Mobile Site', lat: 30.9686, lon: -87.9939, tag: 'Founded 1702',
    text: 'Here, on a bluff above the Mobile River, French colonists built Fort Louis de la Louisiane in 1702 — the first Mobile. Until 1720 Mobile was the capital of all of French Louisiana. In 1711 the settlers moved the town downriver to where the city stands today, so this first site sits quietly in the woods.', src: ['eoa-mobile', 'eoa-delta'] },
  { n: 'Bottle Creek Indian Mounds', lat: 31.0088, lon: -87.9406, tag: 'Mobile–Tensaw Delta',
    text: 'Deep in the swamps of the Mobile–Tensaw Delta, Native people built large earthen mounds on an island beside Bottle Creek hundreds of years before the French arrived. Today the site can only be reached by boat.', src: ['eoa-delta'] },
  { n: 'Historic Blakeley State Park', lat: 30.7419, lon: -87.9239, tag: 'Edge of the Delta',
    text: 'On the eastern edge of the Mobile–Tensaw Delta, one of the last big battles of the Civil War was fought at Fort Blakeley from April 2 to 9, 1865. The delta around it — about 300 square miles of rivers, swamps and marsh — is one of the richest wildlife areas in the country.', src: ['eoa-delta', 'nnl-delta'] },
  { n: 'Mobile Carnival Museum', lat: 30.6889, lon: -88.0449, tag: 'Mardi Gras since 1703',
    text: 'Mobile’s Mardi Gras traces back to 1703, when French settlers at Fort Louis held a celebration. Mobile counts it as the first Mardi Gras in what is now the United States. After the Civil War, Joe Cain led a parade in 1866 that brought the tradition back. This museum downtown shows costumes, floats and Carnival history.', src: ['mardi-gras-mobile', 'eoa-mobile'] },
  { n: 'Port of Mobile', lat: 30.7122, lon: -88.0433, tag: 'Alabama’s only seaport',
    text: 'Ships from around the world load and unload here. The Port of Mobile is Alabama’s only seaport, handling containers, coal, steel, lumber and new cars. In the 1800s cotton was its biggest export; the state created public docks in 1922.', src: ['alports', 'eoa-mobile'] },
  { n: 'USS Alabama Battleship Memorial Park', lat: 30.6846, lon: -88.0149, tag: 'Opened January 9, 1965',
    text: 'The battleship USS Alabama was commissioned in 1942 and served in World War II. In 1964 it was towed 5,600 miles from Washington State to Mobile Bay, and the park opened on January 9, 1965. Visitors can also tour the World War II submarine USS Drum.', src: ['eoa-uss-alabama'] },
  { n: 'Fort Morgan', lat: 30.2281, lon: -88.0231, tag: 'Battle of Mobile Bay, 1864',
    text: 'Built from 1819 to 1834 on Mobile Point, Fort Morgan guarded the deep channel into Mobile Bay. On August 5, 1864, Union Admiral David Farragut’s fleet steamed past its guns in the Battle of Mobile Bay. The fort surrendered on August 23, 1864.', src: ['eoa-fort-morgan'] },
  { n: 'Fort Gaines', lat: 30.2483, lon: -88.0756, tag: 'East end of Dauphin Island',
    text: 'Across the bay’s mouth from Fort Morgan, Fort Gaines was begun in 1821 and named for General Edmund P. Gaines. During the Battle of Mobile Bay it was surrounded by Union forces and surrendered on August 8, 1864. Its brick walls still stand beside the Gulf.', src: ['fort-gaines'] },
  { n: 'Dauphin Island', lat: 30.2564, lon: -88.2114, tag: 'Barrier island',
    text: 'In 1699 French explorers named this barrier island “Massacre Island” after finding human bones there; about 1711 it was renamed Île Dauphine. Today it is famous for its bird sanctuary, where huge numbers of migrating birds rest each spring and fall, and for the Dauphin Island Sea Lab, founded in 1971.', src: ['eoa-dauphin'] }
];

const QUIZ = [
  { q: 'In what year did the French found Mobile?', c: ['1565', '1702', '1776', '1819'], a: '1702', why: 'Iberville and Bienville founded Mobile in 1702.' },
  { q: 'Mobile’s Mardi Gras traces back to which year?', c: ['1703', '1803', '1866', '1901'], a: '1703', why: 'French settlers celebrated Mardi Gras at Fort Louis in 1703. (Joe Cain brought the parades back in 1866.)' },
  { q: 'When did Alabama become a state?', c: ['1776', '1803', '1819', '1861'], a: '1819', why: 'Alabama became the 22nd state on December 14, 1819.' },
  { q: 'Which two rivers join to form the Mobile River?', c: ['Alabama and Tombigbee', 'Tennessee and Coosa', 'Mississippi and Pearl', 'Chattahoochee and Flint'], a: 'Alabama and Tombigbee', why: 'The Alabama and Tombigbee rivers meet north of Mobile and become the Mobile River.' },
  { q: 'Fort Gaines stands on which island?', c: ['Dauphin Island', 'Ship Island', 'Santa Rosa Island', 'Mon Louis Island'], a: 'Dauphin Island', why: 'Fort Gaines is on the east end of Dauphin Island.' },
  { q: 'Which Civil War battle was fought at the mouth of Mobile Bay in 1864?', c: ['Battle of Shiloh', 'Battle of Mobile Bay', 'Battle of Gettysburg', 'Battle of New Orleans'], a: 'Battle of Mobile Bay', why: 'On August 5, 1864, Admiral Farragut’s fleet fought its way past Fort Morgan.' },
  { q: 'USS Alabama Battleship Memorial Park opened in which year?', c: ['1945', '1955', '1965', '1975'], a: '1965', why: 'The park opened on January 9, 1965.' },
  { q: 'What is special about the Port of Mobile?', c: ['It is Alabama’s only seaport', 'It is on the Atlantic Ocean', 'It only handles fishing boats', 'It opened in 2000'], a: 'It is Alabama’s only seaport', why: 'The Alabama Port Authority calls it Alabama’s only seaport.' },
  { q: 'What is the highest point in Alabama?', c: ['Lookout Mountain', 'Cheaha Mountain', 'Mount Mitchell', 'Brasstown Bald'], a: 'Cheaha Mountain', why: 'Cheaha Mountain rises 2,407 feet (USGS).' },
  { q: 'Mobile was the capital of which colony until 1720?', c: ['Spanish Florida', 'French Louisiana', 'British West Florida', 'Georgia'], a: 'French Louisiana', why: 'Mobile was the capital of French Louisiana until 1720.' }
];

function award(how, score, max) {
  const P = window.ExplorerPassport;
  if (!P) return null;
  return P.complete({ v: 1, dept: 'usa', activity: 'alabama-explorer', mission: how, difficulty: 'standard', condition: how === 'trail' ? 'Visited all 9 trail stops' : 'Scored 7+ of 10 on the Alabama & Mobile quiz', score, max, awards: [AWARD] });
}
function awardMsg(r) {
  if (!r) return '<div class="al-award">Great work! (The passport could not be opened on this computer.)</div>';
  if (r.newAwards && r.newAwards.length) return `<div class="al-award">★ You earned the <strong>Alabama Explorer</strong> stamp! <a href="../../passport/index.html#passport-map">See your passport</a>.${r.saved ? '' : ' (It could not be saved on this computer.)'}</div>`;
  return `<div class="al-award">You already have the <strong>Alabama Explorer</strong> stamp. <a href="../../passport/index.html#passport-map">See your passport</a>.</div>`;
}

loadAll().then(async data => {
  const [mob, sources] = await Promise.all([loadJSON('geo/mobile.json'), loadJSON('sources.json')]);
  const AL = data.byId.alabama;

  $('#al-stats').innerHTML = [
    ['Statehood', 'Dec. 14, 1819', '22nd state'], ['Capital', AL.capital.name, 'since 1846'],
    ['Population', fmt(AL.pop2020), '2020 Census'], ['Mobile founded', '1702', 'by the French'],
    ['Mobile city', fmt(201367), '2024 estimate']
  ].map(([a, b, c]) => `<div class="al-stat"><small>${a}</small><b>${b}</b><em>${c}</em></div>`).join('');
  const near = ['alabama', 'mississippi', 'georgia', 'tennessee', 'florida', 'louisiana', 'south-carolina', 'north-carolina', 'kentucky', 'arkansas'];
  const hero = drawMap($('#al-hero-map'), data, { layout: 'true', labels: false, zoom: false, focusable: false, include: near });
  hero.mark('alabama', 'spot');
  requestAnimationFrame(() => { const b = hero.info.alabama.box, r = hero.svg.clientWidth / hero.svg.clientHeight, H = (b[3] - b[1]) * 2.2, W = H * r, cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2; hero.svg.setAttribute('viewBox', [cx - W * (innerWidth > 760 ? 0.74 : 0.5), cy - H / 2, W, H].join(' ')); hero.svg.style.setProperty('--u', W / hero.svg.clientWidth); });

  // ---- state map (geography) ----
  const sm = drawMap($('#al-statemap'), data, { layout: 'true', labels: false, zoom: true, focusable: false, rivers: false, include: ['alabama', 'mississippi', 'georgia', 'tennessee', 'florida'], title: 'Map of Alabama with rivers and cities' });
  sm.setFill(k => k === 'alabama' ? null : '#33443a');
  const P = sm.proj;
  const lineD = l => { let d = ''; for (let i = 0; i < l.length; i += 2) { const q = P(l[i], l[i + 1]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return d; };
  const rv = el('g', { class: 'um-water', 'aria-hidden': 'true' }, sm.gPins);
  mob.rivers.filter(r => r.rank <= 11).forEach(r => r.l.forEach(l => el('path', { d: lineD(l), class: 'um-river', style: `stroke-width:${r.rank <= 8 ? 2.2 : 1.2}px;stroke-opacity:.8` }, rv)));
  [['Tennessee R.', -87.1, 34.78], ['Tombigbee R.', -88.12, 31.75], ['Alabama R.', -87.55, 31.95], ['Black Warrior R.', -87.75, 33.0]].forEach(([t, lon, lat]) => { const q = P(lon, lat); el('text', { x: q[0], y: q[1], class: 'um-label sm', style: 'fill:#bfe3f2;font-style:italic' }, sm.gLabels).textContent = t; });
  [['Montgomery', AL.capital.lat, AL.capital.lon, 1], ['Birmingham', 33.53, -86.825], ['Huntsville', 34.72, -86.61], ['Mobile', 30.68, -88.05, 2], ['Tuscaloosa', 33.225, -87.544], ['Dothan', 31.223, -85.391], ['Selma', 32.408, -87.021]].forEach(([t, lat, lon, k]) => {
    const q = P(lon, lat);
    el('circle', { cx: q[0], cy: q[1], class: 'um-dot' + (k ? ' big' : ''), fill: k === 2 ? '#f6dc9a' : '#fff', stroke: '#2a1c04' }, sm.gPins);
    el('text', { x: q[0] + 5, y: q[1] + 3.5, class: 'um-label sm' }, sm.gLabels).textContent = (k === 1 ? '★ ' : '') + t;
  });
  const ch = P(AL.highest.lon, AL.highest.lat);
  el('circle', { cx: ch[0], cy: ch[1], class: 'um-dot peak big', stroke: '#2a1c04' }, sm.gPins);
  el('text', { x: ch[0] + 6, y: ch[1] + 2, class: 'um-label sm' }, sm.gLabels).textContent = 'Cheaha Mtn (2,407 ft)';
  const gq = P(-87.9, 30.05); el('text', { x: gq[0], y: gq[1], class: 'um-label', style: 'fill:#bfe3f2;font-style:italic' }, sm.gLabels).textContent = 'Gulf of Mexico';
  requestAnimationFrame(() => sm.focusBox(sm.info.alabama.box, 0.08));

  $('#al-timeline').innerHTML = TIMELINE.map(([y, h, p]) => `<li><span class="yr">${y}</span><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('');

  // ---- Mobile section ----
  $('#al-mobile-lede').textContent = `Mobile is Alabama’s oldest city and its only seaport. About ${fmt(201367)} people lived in the city and ${fmt(412339)} in Mobile County in 2024 (Census estimates). Here are the places every Mobilian should know.`;
  const FACTS = [
    ['Founded in 1702 by the French', 'Pierre Le Moyne d’Iberville and Jean-Baptiste Le Moyne de Bienville started Mobile as the capital of French Louisiana. It moved to today’s location in 1711.', 'Encyclopedia of Alabama'],
    ['Mardi Gras since 1703', 'Mobile’s Carnival traces back to a 1703 celebration at the French fort, which the city counts as the first Mardi Gras in what is now the United States.', 'Mobile Carnival history; Encyclopedia of Alabama'],
    ['USS Alabama Battleship Memorial Park', 'A World War II battleship (commissioned 1942) and the submarine USS Drum, open to visitors since January 9, 1965.', 'Encyclopedia of Alabama'],
    ['Mobile–Tensaw River Delta', 'Where the Alabama and Tombigbee rivers spread into a maze of channels, swamps and marsh — about 300 square miles. Part of it became a National Natural Landmark in 1974.', 'Encyclopedia of Alabama; National Park Service'],
    ['The Port of Mobile', 'Alabama’s only seaport, linking river barges, railroads and ocean ships.', 'Alabama Port Authority'],
    ['Dauphin Island', 'A barrier island at the mouth of Mobile Bay, known for its bird sanctuary and the Dauphin Island Sea Lab.', 'Encyclopedia of Alabama'],
    ['Fort Morgan and Fort Gaines', 'Two brick forts that guarded the entrance to Mobile Bay and saw the Battle of Mobile Bay on August 5, 1864.', 'Encyclopedia of Alabama; NRHP records']
  ];
  $('#al-mobile-cards').innerHTML = FACTS.map(([h, p, s]) => `<article class="al-fact"><h3>${esc(h)}</h3><p>${esc(p)}</p><span class="src">Source: ${esc(s)}</span></article>`).join('');

  // ---- Mobile Bay locator map (equirectangular, scaled for latitude) ----
  const box = mob.box, k = Math.cos(30.7 * Math.PI / 180), S = 330;
  const mp = (lon, lat) => [(lon - box[0]) * k * S, (box[3] - lat) * S];
  const W = (box[2] - box[0]) * k * S, H = (box[3] - box[1]) * S;
  const svg = el('svg', { class: 'um-svg al-mob-svg', viewBox: `0 0 ${W.toFixed(0)} ${H.toFixed(0)}`, role: 'group', 'aria-label': 'Map of Mobile County and Mobile Bay with numbered history trail stops' }, $('#al-mobmap'));
  svg.innerHTML = `<defs><linearGradient id="mb-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b4a63"/><stop offset="1" stop-color="#0b2533"/></linearGradient>
    <linearGradient id="mb-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f6b43"/><stop offset="1" stop-color="#7d8a55"/></linearGradient>
    <linearGradient id="mb-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b25c"/><stop offset="1" stop-color="#a7843a"/></linearGradient>
    <filter id="mb-sh"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".5"/></filter></defs>`;
  el('rect', { x: -50, y: -50, width: W + 100, height: H + 100, fill: 'url(#mb-sea)' }, svg);
  const ring = r => { let d = ''; for (let i = 0; i < r.length; i += 2) { const q = mp(r[i], r[i + 1]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return d + 'Z'; };
  const poly = p => p.map(pl => pl.map(ring).join('')).join('');
  const land = el('g', { filter: 'url(#mb-sh)' }, svg);
  mob.states.forEach(s => el('path', { d: poly(s.p), fill: 'url(#mb-land)' }, land));
  mob.counties.forEach(c => {
    const isMob = c.name === 'Mobile' && c.state === 'AL', isBal = c.name === 'Baldwin' && c.state === 'AL';
    el('path', { d: poly(c.p), fill: isMob ? 'url(#mb-gold)' : isBal ? 'rgba(233,196,111,.18)' : 'none', stroke: '#f1e2b4', 'stroke-opacity': isMob ? .9 : .35, 'stroke-width': isMob ? 1.6 : .8, 'stroke-dasharray': isMob ? null : '3 2', 'vector-effect': 'non-scaling-stroke' }, svg);
  });
  mob.states.forEach(s => el('path', { d: poly(s.p), fill: 'none', stroke: '#fff3cf', 'stroke-width': 1.6, 'stroke-opacity': .8, 'vector-effect': 'non-scaling-stroke' }, svg));
  const rg = el('g', null, svg);
  mob.rivers.forEach(r => r.l.forEach(l => { let d = ''; for (let i = 0; i < l.length; i += 2) { const q = mp(l[i], l[i + 1]); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } el('path', { d, fill: 'none', stroke: '#8fd0ea', 'stroke-width': r.rank <= 8 ? 2 : 1.1, 'stroke-opacity': .8, 'vector-effect': 'non-scaling-stroke' }, rg); }));
  const lab = (t, lon, lat, cls, extra = {}) => { const q = mp(lon, lat); const e = el('text', Object.assign({ x: q[0], y: q[1], class: 'mb-lab ' + (cls || '') }, extra), svg); e.textContent = t; return e; };
  lab('MOBILE COUNTY', -88.42, 31.05, 'big'); lab('BALDWIN COUNTY', -87.72, 30.95, 'big dim');
  lab('Mobile Bay', -87.99, 30.47, 'water'); lab('Gulf of Mexico', -87.75, 30.08, 'water big'); lab('Mississippi Sound', -88.7, 30.3, 'water');
  lab('Mobile–Tensaw Delta', -87.85, 30.86, 'water sm'); lab('MISSISSIPPI', -88.9, 31.25, 'dim'); lab('FLORIDA', -87.2, 30.72, 'dim'); lab('ALABAMA', -87.6, 31.55, 'dim');
  const mc = mp(-88.043, 30.694); el('rect', { x: mc[0] - 4, y: mc[1] - 4, width: 8, height: 8, fill: '#fff', stroke: '#2a1c04' }, svg);
  lab('Mobile', -88.07, 30.66, 'city', { 'text-anchor': 'end' });
  const na = el('g', { transform: `translate(${W - 40},${40})` }, svg);
  na.innerHTML = '<path d="M0 -22 L8 6 L0 0 L-8 6Z" fill="#e9c46f"/><text y="22" text-anchor="middle" class="mb-lab">N</text>';
  const mi10 = 10 / 69 * S; // 10 miles of latitude
  const sb = el('g', { transform: `translate(20,${H - 24})` }, svg);
  sb.innerHTML = `<rect width="${mi10 / 2}" height="5" fill="#e9c46f"/><rect x="${mi10 / 2}" width="${mi10 / 2}" height="5" fill="#fff3cf"/><text y="-5" class="mb-lab sm">0</text><text x="${mi10}" y="-5" class="mb-lab sm" text-anchor="middle">10 miles</text>`;
  const pinG = el('g', null, svg), pins = [];
  STOPS.forEach((s, i) => {
    const q = mp(s.lon, s.lat);
    const g = el('g', { class: 'mb-pin', tabindex: 0, role: 'button', 'aria-label': `Stop ${i + 1}: ${s.n}` }, pinG);
    el('circle', { cx: q[0], cy: q[1], r: 8.5, fill: '#e9c46f', stroke: '#2a1c04', 'stroke-width': 1.2 }, g);
    el('text', { x: q[0], y: q[1] + 3.5, 'text-anchor': 'middle', class: 'mb-num' }, g).textContent = i + 1;
    g.addEventListener('click', () => openStop(i)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openStop(i); } });
    pins.push(g);
  });

  // ---- trail ----
  const visited = new Set();
  try { (JSON.parse(localStorage.getItem(TRAIL_KEY) || '[]') || []).forEach(n => { if (Number.isInteger(n) && n >= 0 && n < STOPS.length) visited.add(n); }); } catch (e) {}
  const save = () => { try { localStorage.setItem(TRAIL_KEY, JSON.stringify([...visited])); } catch (e) {} };
  const list = $('#al-trail-list');
  function drawList(cur) {
    list.innerHTML = STOPS.map((s, i) => `<li class="${visited.has(i) ? 'v' : ''}"><button type="button" data-i="${i}" ${i === cur ? 'aria-current="true"' : ''}><span class="n">${i + 1}</span><span>${esc(s.n)}<small>${esc(s.tag)}</small></span>${visited.has(i) ? '<span class="ck" aria-label="visited">✓</span>' : ''}</button></li>`).join('');
    pins.forEach((p, i) => { p.classList.toggle('v', visited.has(i)); p.classList.toggle('on', i === cur); });
    $('#al-progress').innerHTML = `${visited.size} of ${STOPS.length} stops visited<div class="bar"><i style="width:${visited.size / STOPS.length * 100}%"></i></div>`;
  }
  let awardHTML = '';
  function openStop(i) {
    const s = STOPS[i];
    visited.add(i); save();
    if (visited.size === STOPS.length && !awardHTML) awardHTML = awardMsg(award('trail', STOPS.length, STOPS.length));
    $('#al-stop').innerHTML = `<h3>${i + 1}. ${esc(s.n)}</h3><div class="ll">${s.lat.toFixed(4)}° N, ${Math.abs(s.lon).toFixed(4)}° W · ${esc(s.tag)}</div><p>${esc(s.text)}</p><p class="ll">Sources: ${s.src.map(k2 => esc((sources.sources[k2] || {}).publisher || k2)).join('; ')}</p>${i < STOPS.length - 1 ? `<button type="button" class="ux-btn" data-next="${i + 1}">Next stop →</button>` : ''}${awardHTML}`;
    drawList(i);
  }
  list.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { openStop(+b.dataset.i); $('#al-stop').scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }); } });
  $('#al-stop').addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (b) { openStop(+b.dataset.next); list.querySelector(`[data-i="${b.dataset.next}"]`).focus(); } });
  drawList(-1);
  $('#al-stop').innerHTML = visited.size === STOPS.length ? `<h3>Trail complete!</h3><p>You have visited all nine stops. Choose any stop to read it again.</p>` : '<h3>Start the trail</h3><p>Choose stop 1 in the list or a gold number on the map. Stops 1–3 are in the Mobile–Tensaw Delta, 4–6 in and near downtown Mobile, and 7–9 at the mouth of Mobile Bay.</p>';

  // ---- quiz ----
  const qb = $('#al-quiz-box');
  let order, n, right, started = false;
  function startQuiz() { order = shuffle(QUIZ).map(q => Object.assign({}, q, { c: shuffle(q.c) })); n = 0; right = 0; showQ(); }
  function showQ() {
    const q = order[n];
    qb.innerHTML = `<div class="meta"><span>Question ${n + 1} of ${order.length}</span><span>Score: ${right}</span></div><p class="q" id="alq">${esc(q.q)}</p><div class="opts" role="group" aria-labelledby="alq">${q.c.map(c => `<button type="button">${esc(c)}</button>`).join('')}</div><p class="why" role="status" aria-live="polite"></p>`;
    if (started) qb.querySelector('.opts button').focus({ preventScroll: true });
    started = true;
  }
  qb.addEventListener('click', e => {
    const b = e.target.closest('.opts button');
    if (b && !b.disabled) {
      const q = order[n], ok = b.textContent === q.a;
      if (ok) right++;
      qb.querySelectorAll('.opts button').forEach(x => { x.disabled = true; if (x.textContent === q.a) x.classList.add('ok'); });
      if (!ok) b.classList.add('no');
      qb.querySelector('.why').textContent = (ok ? 'Correct! ' : 'Not quite. ') + q.why;
      qb.querySelector('.meta span:last-child').textContent = 'Score: ' + right;
      const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'ux-btn next'; nx.textContent = n < order.length - 1 ? 'Next question →' : 'See my result';
      qb.appendChild(nx); nx.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('.next')) {
      if (n < order.length - 1) { n++; showQ(); return; }
      const pass = right >= 7;
      qb.innerHTML = `<p class="q">You got ${right} of ${order.length}.</p><p>${pass ? 'Excellent — you know your home state!' : 'Get 7 or more to earn the stamp. Read the trail stops and try again.'}</p>${pass ? awardMsg(award('quiz', right, order.length)) : ''}<p><button type="button" class="ux-btn again">Play again</button></p>`;
      qb.querySelector('.again').focus();
      return;
    }
    if (e.target.closest('.again')) startQuiz();
  });
  startQuiz();

  const keys = ['eoa-mobile', 'mardi-gras-mobile', 'eoa-uss-alabama', 'eoa-delta', 'nnl-delta', 'alports', 'eoa-dauphin', 'eoa-fort-morgan', 'fort-gaines', 'al-capitals', 'nara-admission', 'usgs-high', 'census-2020', 'census-v2024-cities', 'wiki-coords-al', 'ne-usa'];
  $('#al-src').innerHTML = keys.map(k2 => sources.sources[k2]).filter(Boolean).map(x => `<li><a href="${esc(x.url)}">${esc(x.title)}</a> — ${esc(x.publisher)}. <small>${esc(x.note)}</small></li>`).join('') +
    '<li>The 1955 Montgomery bus boycott and the 1965 Selma-to-Montgomery march are widely documented events (for example by the National Park Service’s Selma to Montgomery National Historic Trail).</li>';
}).catch(err => { console.error(err); document.querySelector('#al-h1').insertAdjacentHTML('afterend', '<p>Sorry — part of this page could not load.</p>'); });
