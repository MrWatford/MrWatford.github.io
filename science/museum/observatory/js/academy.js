// The constellation lab: choose one of the 88 constellations, find it, connect it, and learn one fact about it.
// Star positions and lines come from assets/sky-data.json. Words come from constellation-facts.js.
import { FACTS, ORIGIN, START } from './constellation-facts.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SPECIAL = { Ori: { edges: ['27989-25336', '27989-26727', '25336-25930', '26727-26311', '26311-25930', '26727-27366', '25930-24436', '27366-24436'], center: [83.4, 0.2], belt: [26727, 26311, 25930] } };
const PICK = { UMa: ['54061-59774', '53910-54061', '53910-58001', '58001-59774', '59774-62956', '62956-65378', '65378-67301'] }; // students draw the Big Dipper; the rest of the Bear is there already
const DONE_LINE = { Ori: 'You can find Orion on any clear winter evening. Look for the belt!' };

export function makeAcademy(X) {
  const { S, st, el, esc, put, panel, snd, clamp, labels, linesSvg, stage } = X, PP = window.ExplorerPassport, SLUG = window.ExplorerConstellations.slugs, session = new Set();
  const $ = (s, r = document) => r.querySelector(s), key = (a, b) => a < b ? a + '-' + b : b + '-' + a, stampId = (id) => 'observatory.constellation.' + SLUG[id];
  let L = null, home = null, INFO = null; // L: the lab, quiz, or list that is open now

  // ---------- facts worked out from the star positions ----------
  function info() {
    if (INFO) return INFO; const star = new Map(X.data.stars.map(s => [s[0], s])), nm = X.data.names;
    INFO = X.data.constellations.map((c, idx) => {
      const E = new Set(); c.lines.forEach(l => { for (let i = 1; i < l.length; i++) E.add(key(l[i - 1], l[i])); }); const edges = [...E], hips = [...new Set(c.lines.flat())], vec = {}; hips.forEach(h => { const s = star.get(h); vec[h] = S.raDecVec(s[1], s[2]); });
      const mid = S.norm(hips.reduce((a, h) => a.map((v, i) => v + vec[h][i]), [0, 0, 0])); let size = 0; for (const a of hips) for (const b of hips) size = Math.max(size, S.sepDeg(vec[a], vec[b]));
      const dec = Math.asin(mid[2]) * 57.29578, ra = (Math.atan2(mid[1], mid[0]) * 57.29578 + 360) % 360, day = 79 + ((ra - 135 + 360) % 360) / 360 * 365.25, month = new Date(Date.UTC(2026, 0, 1 + Math.round(day))).getUTCMonth(); // where the Sun is when this part of the sky is highest at about 9 p.m.
      const mag = Object.fromEntries(hips.map(h => [h, star.get(h)[3]])), top = hips.slice().sort((a, b) => mag[a] - mag[b])[0]; let n = 0; const names = Object.fromEntries(hips.map(h => [h, nm[h] || 'star ' + (++n)]));
      return { ...c, idx, edges, hips, vec, mid, size, dec, ra, month, mag, names, top, f: FACTS[c.id] };
    }); return INFO;
  }
  const get = (id) => info().find(c => c.id === id), bySlug = (s) => info().find(c => SLUG[c.id] === s), city = () => st.place.name.split(',')[0];
  const highest = (c, p = st.place) => 90 - Math.abs(p.lat - c.dec), hard = (c, p) => highest(c, p) < 22, north = () => st.place.lat >= 0;
  const season = (c) => (north() ? ['Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer', 'Summer', 'Summer', 'Fall', 'Fall', 'Fall', 'Winter'] : ['Summer', 'Summer', 'Fall', 'Fall', 'Fall', 'Winter', 'Winter', 'Winter', 'Spring', 'Spring', 'Spring', 'Summer'])[c.month];
  const has = (id) => session.has(id) || !!(PP && PP.awards()[stampId(id)]), count = () => info().filter(c => has(c.id)).length;
  const called = (c) => c.en === c.name ? c.name : /^(Hero|King|Queen|Princess|Berenice)/.test(c.en) || c.id === 'Men' ? `${c.name}: ${c.en}` : `${c.name}, the ${c.en}`;

  /** Star pattern as a small picture. With M, it is turned the way it looks in the sky right now. */
  function points(c, box, M, pad = 24) {
    const P = {}; let r, u; if (M) { const d = S.mul(M, c.mid); r = S.norm(S.cross(d, [0, 1, 0])); u = S.cross(r, d); } else { r = S.norm(S.cross(c.mid, [0, 0, 1])); u = S.cross(r, c.mid); }
    for (const h of c.hips) { const v = M ? S.mul(M, c.vec[h]) : c.vec[h]; P[h] = [S.dot(v, r), -S.dot(v, u)]; } const A = Object.values(P), x0 = Math.min(...A.map(p => p[0])), x1 = Math.max(...A.map(p => p[0])), y0 = Math.min(...A.map(p => p[1])), y1 = Math.max(...A.map(p => p[1])), k = (box - pad) / Math.max(x1 - x0, y1 - y0, 1e-6);
    for (const h in P) P[h] = [+(box / 2 + (P[h][0] - (x0 + x1) / 2) * k).toFixed(1), +(box / 2 + (P[h][1] - (y0 + y1) / 2) * k).toFixed(1)]; return P;
  }
  const dot = (m) => clamp(4.6 - m * 0.62, 1.5, 5.2).toFixed(1);
  function picture(c, o = {}) {
    const B = o.box || 150, P = points(c, B, o.M), ed = o.edges || c.edges; return `<svg viewBox="0 0 ${B} ${B}" ${o.label ? `role="img" aria-label="${esc(o.label)}"` : 'aria-hidden="true"'} class="${o.cls || ''}">${ed.map(k => { const [a, b] = k.split('-'); return `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${o.got && o.got.has(k) ? 'got' : o.pre && o.pre.includes(k) ? 'pre' : ''}"/>`; }).join('')}${c.hips.filter(h => !o.edges || ed.some(k => k.split('-').includes(String(h)))).map(h => `<circle cx="${P[h][0]}" cy="${P[h][1]}" r="${dot(c.mag[h])}"/>`).join('')}</svg>`;
  }

  // ---------- the list of 88 ----------
  let show = 'start', find = '';
  function atlas() {
    clear(); L = { atlas: true }; X.hash('con'); const mine = count(), C = city();
    const opt = [['start', 'Good ones to start with'], ['up', 'Up tonight at 9'], ['Winter', 'Winter evenings'], ['Spring', 'Spring evenings'], ['Summer', 'Summer evenings'], ['Fall', 'Fall evenings'], ['hard', 'Too low to see well from ' + C], ['all', 'All 88']];
    const b = put('atlas', el('ob-atlas ob-panel', `<header><div><h2>Constellations</h2><p id="at-n">${mine ? `You have found <b>${mine}</b> of 88.` : 'Pick one. Find it, connect its stars, and earn its stamp.'}</p></div><button type="button" class="ob-btn" data-a="quiz">Name that pattern</button></header><div class="at-f"><label>Show <select>${opt.map(([v, n]) => `<option value="${v}" ${v === show ? 'selected' : ''}>${n}</option>`).join('')}</select></label><input type="search" aria-label="Search the constellations" placeholder="Search, like bear or Leo" value="${esc(find)}"></div><i class="at-bar" aria-hidden="true"><i style="width:${mine / .88}%"></i></i><p class="ob-sr" role="status"></p><ul></ul>`));
    const ul = $('ul', b), fill = () => {
      const t = find.trim().toLowerCase(), M = S.skyMatrix(S.fromLocal(...st.day, 21, 0, st.place.tz), st.place); const list = info().filter(c => t ? (c.name + ' ' + c.en + ' ' + c.id).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) : show === 'all' || (show === 'start' ? START.includes(c.id) : show === 'hard' ? hard(c) : show === 'up' ? S.vecAltAz(S.mul(M, c.mid)).alt > 20 : !hard(c) && season(c) === show));
      if (show === 'start' && !t) list.sort((a, c) => START.indexOf(a.id) - START.indexOf(c.id)); ul.innerHTML = list.map(c => `<li><button type="button" data-id="${c.id}" class="${has(c.id) ? 'has' : ''}">${picture(c, { box: 120 })}<b>${esc(c.name)}</b><small>${esc(c.en)}</small>${has(c.id) ? '<em>Found</em>' : ''}</button></li>`).join('') || '<li class="none">No constellation by that name. Check the spelling.</li>'; $('[role=status]', b).textContent = list.length + ' shown'; };
    fill(); $('select', b).onchange = (e) => { show = e.target.value; find = $('input', b).value = ''; fill(); ul.scrollTop = 0; }; $('input', b).oninput = (e) => { find = e.target.value; fill(); };
    b.onclick = (e) => { const q = e.target.closest('[data-a]'), c = e.target.closest('[data-id]'); if (q) quiz(); else if (c) lab(c.dataset.id); };
  }
  function clear() { ['card', 'atlas', 'toast', 'compass'].forEach(k => put(k)); labels.querySelectorAll('.ob-dot').forEach(e => e.remove()); linesSvg.innerHTML = ''; X.setPick(null); X.stopFly(); L = null; }
  function open(slug) { home = home || { place: st.place, city: st.city }; const c = slug && bySlug(slug); if (c) lab(c.id); else { X.view.fov = X.fit(62); X.view.look(165, 34); atlas(); } }
  function leave() { if (home) { st.place = home.place; st.city = home.city; home = null; X.tonight(); X.applySky(); } L = null; }

  // ---------- one constellation ----------
  /** Which lines does the student draw? Up to 8 long, bright, well-spaced ones. The rest are drawn already. */
  function choose(c) {
    if (SPECIAL[c.id]) return SPECIAL[c.id].edges; if (PICK[c.id]) return PICK[c.id]; const ang = (a, b) => S.sepDeg(c.vec[a], c.vec[b]), ends = (k) => k.split('-'); let pool = c.edges, span = c.size;
    if (c.size > (X.view.w <= 820 ? 45 : 60)) { let best = [], R = X.view.w <= 820 ? 19 : 27; for (const h of c.hips) { const near = c.edges.filter(k => ends(k).every(e => ang(h, e) < R)); if (near.length > best.length) best = near; } pool = best; span = R * 2; } // very long patterns: work on one part
    const gap = span * (X.view.w <= 820 ? 0.15 : 0.085), used = new Set(), out = []; const val = (k) => { const [a, b] = ends(k); return ang(a, b) / span + (6 - (c.mag[a] + c.mag[b]) / 2) * 0.1; };
    for (const k of pool.slice().sort((a, b) => val(b) - val(a))) { if (out.length >= (pool.length < 10 ? 9 : 8)) break; const e = ends(k); if (ang(...e) < gap || e.some(h => !used.has(h) && [...used].some(u => ang(u, h) < gap))) continue; e.forEach(h => used.add(h)); out.push(k); } return out.length ? out : pool.slice(0, 1);
  }
  /** Go to a night when it is well up. Change city if it never climbs high here. */
  function setSky(c, dots) {
    let note = ''; st.place = home.place; st.city = 0; const center = S.norm(dots.reduce((a, h) => a.map((v, i) => v + c.vec[h][i]), [0, 0, 0])), dec = Math.asin(center[2]) * 57.29578, top = (p) => 90 - Math.abs(p.lat - dec);
    if (top(st.place) < 22) { const from = st.place, p = ['sydney', 'mobile', 'anchorage'].map(S.placeById).find(p => top(p) > 30) || S.PLACES[0], t = Math.round(top(from)); note = t < 1 ? `It never rises over ${from.name.split(',')[0]}. We went to ${p.name}, where it is high in the sky. ` : `It never gets higher than ${t}° over ${from.name.split(',')[0]}. We went to ${p.name}, where it is high in the sky. `; st.place = p; }
    const dark = (d) => S.altAz('Moon', d, st.place).alt < 0 || S.body('Moon', d, st.place).lit < 0.5, above = (d) => { const M = S.skyMatrix(d, st.place); return dots.every(h => S.vecAltAz(S.mul(M, c.vec[h])).alt > 6); }, mx = top(st.place), was = X.now(), a = S.vecAltAz(S.mul(S.skyMatrix(was, st.place), center)); const lo = Math.min(34, mx - 5);
    const eve = [19, 20, 21, 22, 23]; if (note || a.alt < Math.min(28, lo) || a.alt > 70 || S.sunAlt(was, st.place) > -14 || !dark(was) || !above(was)) { const good = { minAlt: lo, maxAlt: 66, sunMax: -14, ok: (d) => dark(d) && above(d) }, t = S.findTime(() => center, was, st.place, { ...good, hours: eve }) || S.findTime(() => center, was, st.place, good) || S.findTime(() => center, was, st.place, { minAlt: Math.min(20, mx - 6), maxAlt: 80, ok: dark }) || S.findTime(() => center, was, st.place, { minAlt: 10, maxAlt: 90 }); if (t) { X.setDay(t); note += `The clock is set to ${S.dateText(t, st.place.tz)}, ${S.clockText(t, st.place.tz)}.`; } } X.applySky(); return { note, center };
  }
  function lab(id) {
    home = home || { place: st.place, city: st.city }; clear(); const c = get(id), edges = choose(c), dots = [...new Set(edges.flatMap(k => k.split('-')))], { note, center } = setSky(c, dots); X.hash(id === 'Ori' ? 'orion' : 'con-' + SLUG[id]);
    L = { c, id, step: 0, got: new Set(), sel: null, note, miss: 0, edges, dots, center, hints: 0, names: true, pre: SPECIAL[id] ? [] : c.edges.filter(k => !edges.includes(k)) }; const p = S.vecAltAz(S.mul(X.view.sky.M, center)), v = X.view; X.stand(p.az); v.fov = X.fit(66); v.look(p.az + (id === 'Ori' ? 1 : c.idx % 2 ? 1 : -1) * (v.h > v.w ? 24 : 16) / Math.max(0.5, Math.cos(p.alt / 57.3)), clamp(p.alt - 9, 12, 66)); X.compass(); card(); $('.ob-card [data-a]')?.focus({ preventScroll: true });
  }
  const nameOf = (h) => L.c.names[h][0].toUpperCase() + L.c.names[h].slice(1);
  function card(say = '', good) {
    const c = L.c, ori = L.id === 'Ori', steps = ori ? ['Find the three belt stars', 'Connect the pattern', 'Find the orange star'] : ['Find it in the sky', 'Connect the pattern', 'Answer one question'];
    const text = ori ? ['Drag the sky and look for three bright stars close together in a short, straight row. Tap the middle one.', 'Tap a star, then the star it connects to. Match the small picture.', 'One of these seven stars looks orange. Tap it.'][L.step] : [esc(c.f[1]) + ' Tap it when you see it.', 'Tap a star, then the star it connects to. Match the small picture.' + (L.pre.length ? ' Dim lines are done for you.' : '')][L.step];
    const pic = L.step === 1 || (!ori && L.step === 0) ? picture(c, { M: X.view.sky.M, got: L.got, pre: L.step ? L.pre : null, edges: ori ? L.edges : null, cls: 'ob-mini', label: 'Guide picture of ' + c.name }) : '';
    const k = put('card', el('ob-card ob-panel', `<p class="kick">Constellation lab</p><h2>${esc(called(c))}</h2><ul class="ob-steps">${steps.map((s, i) => `<li class="${i < L.step ? 'done' : i === L.step ? 'now' : ''}"><span>${s}${i === 1 && L.step === 1 ? ` (${L.got.size} of ${L.edges.length})` : ''}</span></li>`).join('')}</ul>${pic}<p>${text}</p><p class="ob-say ${good ? 'good' : ''}" role="status">${say}</p><div class="ob-row">${L.step < 2 ? '<button type="button" class="ob-btn" data-a="hint">Hint</button>' : ''}${L.step === 1 ? '<button type="button" class="ob-btn" data-a="undo">Undo</button>' : ''}<button type="button" class="ob-btn" data-a="all">All 88</button></div>${L.step === 0 && L.note && !L.hints ? `<p class="ob-note" style="margin-top:10px!important">${L.note}</p>` : ''}`)); X.layout();
    k.onclick = (e) => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'all') { st.place = home.place; X.tonight(); X.applySky(); atlas(); } else if (a === 'undo') { const x = [...L.got].pop(); x && L.got.delete(x); L.sel = null; card(x ? 'Last line removed.' : 'No lines yet.'); } else hint(); };
  }
  function hint() {
    const v = X.view, back = () => $('.ob-card [data-a=hint]')?.focus({ preventScroll: true });
    if (L.step === 0) { L.hints++; const a = S.vecAltAz(S.mul(v.sky.M, L.id === 'Ori' ? L.c.vec[26311] : L.center)), f = X.fit(clamp(L.c.size * 1.7, 34, 60)); if (L.id === 'Ori') X.lookTo(a.az, a.alt - (v.h > v.w ? X.fit(50) * 0.2 : 0), X.fit(50)); else if (L.hints === 1) X.lookTo(a.az, a.alt - (v.h > v.w ? f * 0.2 : 0), f); else X.setPick(X.byId(L.id)); card(L.id === 'Ori' ? 'The belt is now in the middle of your view.' : L.hints === 1 ? 'It is near the middle of your view now. Press Hint again to light it up.' : 'There it is, with its lines showing. Tap it.'); back(); return; }
    const k = L.edges.find(x => !L.got.has(x)), [p, q] = k.split('-'); card(`Try ${esc(L.c.names[p])} to ${esc(L.c.names[q])}. They are glowing.`); [p, q].forEach(h => { const d = $(`.ob-dot[data-h="${h}"]`); if (d) { d.classList.remove('hint'); void d.offsetWidth; d.classList.add('hint'); } }); back();
  }
  const at = (h, c = L.c) => X.view.project(X.view.sky.dirOf(c.vec[h]));
  function nearLines(c, x, y) { let d = 1e9; for (const k of c.edges) { const [a, b] = k.split('-').map(h => at(h, c)); if (!a || !b) continue; const vx = b.x - a.x, vy = b.y - a.y, t = clamp(((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy || 1), 0, 1); d = Math.min(d, Math.hypot(a.x + vx * t - x, a.y + vy * t - y)); } return d; }
  function tapSky(x, y) {
    if (L && L.c && (L.step === 1 || (L.step === 2 && L.id === 'Ori'))) { const r = stage.getBoundingClientRect(), h = nearest(x + r.left, y + r.top); if (h) tapStar(h); return; }
    if (!L || !L.c || L.step !== 0) return; const ori = L.id === 'Ori', d = ori ? Math.min(...SPECIAL.Ori.belt.map(h => { const p = at(h); return p ? Math.hypot(p.x - x, p.y - y) : 1e9; })) : nearLines(L.c, x, y);
    if (d < (ori ? 40 : 36)) { L.step = 1; X.setPick(null); snd.good(); card(ori ? 'You found Orion’s Belt!' : `You found ${esc(L.c.name)}!`, true); fitView(2, dotsOn); return; }
    L.miss++; let other = null, bd = 26; for (const c of info()) if (c.id !== L.id) { const z = nearLines(c, x, y); if (z < bd) { bd = z; other = c; } } card((other && !ori ? `That is ${esc(other.name)}. ` : 'Not there. ') + (L.miss > 1 ? 'The Hint button can point you the right way.' : ori ? 'Look for three stars close together in a line.' : 'Match the small picture.'));
  }
  /** Fit the pattern into the part of the picture that no panel covers. */
  function fitView(sec, then) {
    const v = X.view, s0 = stage.getBoundingClientRect(), c = panel.card.getBoundingClientRect(), small = v.w <= 820, x0 = small ? 34 : 240, x1 = small ? v.w - 60 : c.left - s0.left - 60, y0 = small ? 106 : 130, y1 = small ? c.top - s0.top - 34 : v.h - 50, keep = [v.az, v.alt, v.fov], big = L.c.size > (small ? 45 : 60), hs = (L.id === 'Ori' || PICK[L.id] || big ? L.dots : L.c.hips).map(h => v.sky.dirOf(L.c.vec[h])), a = S.vecAltAz(S.mul(v.sky.M, L.center)); let az = a.az, alt = a.alt, fov = 45;
    for (let i = 0; i < 60; i++) { v.look(az, alt); v.fov = fov; v.applyLook(); const P = hs.map(h => v.project(h)).filter(Boolean); if (P.length < hs.length) { fov = Math.min(100, fov * 1.3); continue; } const X_ = P.map(p => p.x), Y = P.map(p => p.y), l = Math.min(...X_), r = Math.max(...X_), t = Math.min(...Y), b = Math.max(...Y), k = fov / v.h * 0.55; az += ((l + r) / 2 - (x0 + x1) / 2) * k / Math.max(0.3, Math.cos(alt / 57.29578)); alt = clamp(alt - ((t + b) / 2 - (y0 + y1) / 2) * k, -20, 88); fov = clamp(fov * Math.pow(Math.max((r - l) / (x1 - x0), (b - t) / (y1 - y0)), 0.5), 8, 100); }
    v.look(keep[0], keep[1]); v.fov = keep[2]; v.applyLook(); X.lookTo(az, alt, fov, sec, then);
  }
  /** On small screens the circles sit close together, so a tap counts for the closest star. */
  function nearest(x, y, max = 34) { let best = null, bd = max; labels.querySelectorAll('.ob-dot').forEach(b => { const r = b.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); if (d < bd) { bd = d; best = b.dataset.h; } }); return best; }
  function dotsOn() { labels.querySelectorAll('.ob-dot').forEach(e => e.remove()); if (!L || L.step !== 1) return; for (const h of L.dots) { const b = el('ob-dot', '', 'button'); b.type = 'button'; b.dataset.h = h; b.setAttribute('aria-label', nameOf(h)); b.onclick = (e) => tapStar((e.detail && nearest(e.clientX, e.clientY)) || h); labels.appendChild(b); } }
  function tapStar(h) {
    if (L.step === 2 && L.id === 'Ori') { if (h === '27989') { snd.good(); X.setPick(X.byId('hip27989')); L.step = 3; const c = put('card', el('ob-card ob-panel', '<p class="kick">Constellation lab</p><h2>You found Betelgeuse</h2><p>Star colors tell us about heat. Orange stars like Betelgeuse are cooler than blue-white stars like Rigel, at Orion’s foot.</p><div class="ask"></div>')); X.layout(); X.askCard($('.ask', c), 'Which star is hotter?', ['Rigel, the blue-white one', 'Betelgeuse, the orange one'], 0, 'Correct! For stars, blue-white means hotter and orange means cooler.', 'Read the clue above once more. It is the opposite of a water faucet!', finish); } else card(`${L.c.names[h]} looks blue-white. Look at the top of the pattern.`); return; }
    if (L.step !== 1) return; if (L.sel == null || L.sel === h) { L.sel = L.sel === h ? null : h; snd.tick(); X.announce(L.sel ? nameOf(h) + ' picked. Now pick the next star.' : 'Unpicked'); return; }
    const k = L.edges.find(x => x === L.sel + '-' + h || x === h + '-' + L.sel); if (!k) { L.miss++; card(`Those two don’t connect in this pattern.${L.miss > 2 ? ' Try the Hint button.' : ''}`); L.sel = h; return; }
    const had = L.got.has(k), from = L.sel; L.got.add(k); L.sel = h; snd.tick(); if (L.got.size < L.edges.length) { card(had ? 'You already have that line.' : `${nameOf(from)} to ${esc(L.c.names[h])}. Good!`, !had); return; }
    L.step = 2; L.sel = null; snd.good(); if (L.id === 'Ori') card('Pattern complete!', true); else question();
  }
  function question() {
    const c = L.c, f = c.f; labels.querySelectorAll('.ob-dot').forEach(e => e.remove()); const k = put('card', el('ob-card ob-panel', `<p class="kick">Pattern complete!</p><h2>${esc(called(c))}</h2><p>${esc(f[2])}</p><div class="ask"></div>`)); X.layout(); const n = f[4].length, turn = c.idx % n, ch = f[4].map((_, i) => f[4][(i + n - turn) % n]); X.askCard($('.ask', k), esc(f[3]), ch.map(esc), turn, esc('Right! ' + f[5]), 'Read the fact above once more, then try again.', finish);
  }
  function finish() {
    const c = L.c, n = L.edges.length; L.step = 4; labels.querySelectorAll('.ob-dot').forEach(e => e.remove()); X.setPick(X.byId(c.id)); session.add(c.id); done(c);
    X.award(stampId(c.id), { activity: 'constellation', mission: c.id.toLowerCase(), condition: L.id === 'Ori' ? 'Found the belt, connected all 8 lines, found the orange star' : 'Found it in the sky, connected the pattern, answered a question', score: n, max: n }, DONE_LINE[c.id] || when(c), 'Keep exploring');
  }
  const when = (c) => { const p = home ? home.place : st.place, t = Math.round(highest(c, p)), n = p.name.split(',')[0]; return t < 1 ? `It never rises over ${n}. You would need to travel ${p.lat > 0 ? 'south' : 'north'} to see it.` : hard(c, p) ? `Over ${n} it gets only ${t}° high, so it is hard to see there.` : `Look for it over ${n} on ${MONTHS[c.month]} evenings, up to ${Math.min(t, 90)}° high.`; };
  function done(c) {
    const next = nextOf(c), row = (k, v) => `<dt>${k}</dt><dd>${v}</dd>`, k = put('card', el('ob-card ob-panel', `<p class="kick">Found</p><h2>${esc(called(c))}</h2><p>${esc(c.f[2])}</p><p>${when(c)}</p><div class="ob-row">${next ? `<button type="button" class="ob-btn ob-go" data-a="next">Next: ${esc(next.name)}</button>` : ''}<button type="button" class="ob-btn" data-a="print">Print a card</button><button type="button" class="ob-btn" data-a="all">All 88</button></div><dl style="margin-top:14px">${row('Short name', c.id)}${row('Brightest star shown', esc(/^star /.test(c.names[c.top]) ? 'one with no common name' : c.names[c.top]))}</dl><p>${ORIGIN[c.f[0]]}.</p>`)); X.layout();
    k.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'next') lab(next.id); else if (a === 'print') print(c); else if (a === 'all') { st.place = home.place; X.tonight(); X.applySky(); atlas(); } };
  }
  const nextOf = (c) => START.map(get).find(x => !has(x.id) && x.id !== c.id) || info().filter(x => !has(x.id) && x.id !== c.id).sort((a, b) => S.sepDeg(a.mid, c.mid) - S.sepDeg(b.mid, c.mid))[0];

  // ---------- name that pattern ----------
  function quiz() {
    clear(); st.place = home.place; X.tonight(); st.min = 540; st.city = 0; X.applySky(); X.compass(); const up = (c) => S.vecAltAz(S.mul(X.view.sky.M, c.mid)).alt, mix = (a) => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]); let P = info().filter(c => (c.rank < 2 || START.includes(c.id)) && up(c) > 22 && up(c) < 80 && c.size < 50); if (P.length < 6) P = P.concat(mix(info().filter(c => !P.includes(c) && c.rank === 2 && up(c) > 20 && c.size < 50)).slice(0, 8 - P.length));
    L = { quiz: true, names: false, Q: mix(P).slice(0, 6), P, i: 0, good: 0 }; round();
  }
  function round() {
    const c = L.Q[L.i], v = X.view, lines = L.i < 3; L.now = c; X.setPick(lines ? X.byId(c.id) : null); const k = put('card', el('ob-card ob-panel', `<p class="kick">Name that pattern: ${L.i + 1} of ${L.Q.length}</p><h2>Which constellation is this?</h2>${lines ? '<p>Look at the bright lines.</p>' : '<p>No lines this time! It is in the middle of your view.</p><button type="button" class="ob-btn" data-a="lines">Show the lines</button>'}<div class="ask"></div>`)); X.layout();
    const near = L.P.filter(x => x !== c).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(x => x[1]), ch = [c, ...near].sort((a, b) => a.name.localeCompare(b.name)); X.askCard($('.ask', k), 'Its name is', ch.map(x => `${esc(x.name)} <small>(${esc(x.en)})</small>`), ch.indexOf(c), `Yes, that is ${esc(c.name)}!`, 'Not that one. Look at the shape and try again.', () => { if (!$('.ask .wrong', k)) L.good++; if (++L.i < L.Q.length) round(); else end(); }); const b = $('[data-a=lines]', k); if (b) b.onclick = () => { X.setPick(X.byId(c.id)); b.remove(); };
    const a = S.vecAltAz(S.mul(v.sky.M, c.mid)), f = X.fit(clamp(c.size * 1.9, 30, 70)), w = v.w > 820; X.stand(a.az); X.lookTo(a.az + (w ? f * 0.18 / Math.max(0.4, Math.cos(a.alt / 57.3)) : 0), a.alt - (w ? 0 : f * 0.22), f);
  }
  function end() {
    const g = L.good, n = L.Q.length, pass = g >= n - 1; X.setPick(null); const k = put('card', el('ob-card ob-panel', `<p class="kick">Name that pattern</p><h2>${g} of ${n} on the first try</h2><p>${pass ? 'You know your way around this sky.' : `Get ${n - 1} on the first try to earn the stamp. You can play as often as you like.`}</p><div class="ob-row"><button type="button" class="ob-btn ob-go" data-a="again">Play again</button><button type="button" class="ob-btn" data-a="all">All 88</button></div>`)); X.layout(); k.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'again') quiz(); else if (a === 'all') atlas(); };
    if (pass) X.award('observatory.star-namer', { activity: 'name-that-pattern', mission: 'six', condition: 'Named at least 5 of 6 star patterns on the first try', score: g, max: n }, `You named ${g} of ${n} star patterns on the first try.`); else $('button', k).focus();
  }

  // ---------- a card to print ----------
  function print(c) {
    let p = $('#ob-print'); if (!p) { p = document.createElement('section'); p.id = 'ob-print'; document.body.appendChild(p); } const B = 420, P = points(c, B, null, 120), named = c.hips.filter(h => !/^star /.test(c.names[h])).sort((a, b) => c.mag[a] - c.mag[b]).slice(0, 10), used = [];
    const tags = named.map(h => { const [x, y] = P[h]; if (used.some(u => Math.abs(u[1] - y) < 14 && Math.abs(u[0] - x) < 90)) return ''; used.push([x, y]); const r = x > B * 0.68; return `<text x="${x + (r ? -9 : 9)}" y="${y - 6}" text-anchor="${r ? 'end' : 'start'}">${esc(c.names[h])}</text>`; }).join('');
    p.innerHTML = `<h1>${esc(called(c))}</h1><p>Short name: <b>${c.id}</b> &nbsp; ${ORIGIN[c.f[0]]}.</p><div class="pr"><svg viewBox="0 0 ${B} ${B}">${c.edges.map(k => { const [a, b] = k.split('-'); return `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`; }).join('')}${c.hips.map(h => `<circle cx="${P[h][0]}" cy="${P[h][1]}" r="${(dot(c.mag[h]) * 1.5).toFixed(1)}"/>`).join('')}${tags}</svg><div><h2>How to find it</h2><p>${esc(c.f[1])} ${when(c)}</p><h2>Good to know</h2><p>${esc(c.f[2])}</p><p class="s">North is at the top of the picture and east is on the left. Hold it up to the sky to match. Bigger dots are brighter stars.</p></div></div><h2>My observation</h2><p class="w">Date and time: <i></i> Place: <i></i></p><p class="w">How dark was the sky? <i></i> Did I find it? <i></i></p><h2>Study questions</h2><ol><li>${esc(c.f[3])}<b></b></li><li>Which star in the picture is the brightest? How can you tell?<b></b></li><li>What bright star or pattern nearby could help you find it?<b></b></li></ol><p class="s">Star positions: XHIP and Hipparcos catalogs, by way of d3-celestial. The lines are one common way to draw this pattern. Officially, a constellation is an area of the sky. Mr. Watford’s Observatory.</p>`;
    document.body.classList.add('ob-printing'); const off = () => { document.body.classList.remove('ob-printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); window.print();
  }

  // ---------- every frame ----------
  function draw() {
    if (!L || !L.c) return; const seg = (k, cls) => { const [a, b] = k.split('-').map(h => at(h)); if (!a || !b) return ''; const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, m = Math.min(13, d * 0.2) / d; return `<line class="${cls}" x1="${a.x + (b.x - a.x) * m}" y1="${a.y + (b.y - a.y) * m}" x2="${b.x - (b.x - a.x) * m}" y2="${b.y - (b.y - a.y) * m}"/>`; };
    linesSvg.innerHTML = L.step && L.step < 4 ? L.pre.map(k => seg(k, 'pre')).join('') + [...L.got].map(k => seg(k, '')).join('') : ''; if (!L.step && !L.hints) return; const P = {}; L.dots.forEach(h => { P[h] = at(h); });
    labels.querySelectorAll('.ob-dot').forEach(b => { const h = b.dataset.h, p = P[h]; b.style.display = p ? '' : 'none'; if (p) { let near = 44; for (const o of L.dots) if (o !== h && P[o]) near = Math.min(near, Math.hypot(P[o].x - p.x, P[o].y - p.y)); const n = Math.max(18, near) | 0; if (b._n !== n) { b._n = n; b.style.width = b.style.height = n + 'px'; b.style.margin = `${-n / 2}px 0 0 ${-n / 2}px`; } b.style.transform = `translate(${p.x}px,${p.y}px)`; } b.classList.toggle('on', L.sel === h); });
    for (const h of L.dots) if (L.step || L.c.mag[h] > 1.4) if (L.step === 1 || !/^star /.test(L.c.names[h])) X.label('or' + h, /^star /.test(L.c.names[h]) ? L.c.names[h].slice(5) : L.c.names[h], 'star', X.view.sky.dirOf(L.c.vec[h]), 18, -24, false);
  }
  return { open, leave, lab, atlas, quiz, tapSky, tapStar, draw, info, choose, get lab_() { return L; }, busy: () => !!(L && L.c && L.step > 0), refit: () => { if (L && L.c && L.step > 0 && L.step < 4 && panel.card) fitView(0.4); }, showNames: () => !!(L && L.names && !L.step), fact: (id) => FACTS[id], slug: (id) => SLUG[id] };
}
