// Telescope targets: the library, the faint views drawn for the eyepiece, the crater hunt, the photo match, and the sky notebook.
// The eyepiece never shows a space photo. It shows a drawn model of what a small telescope can show. Photos appear beside it, with a label.
import { raDecVec, dot, norm, mul, sepDeg, altAzVec, vecAltAz, localParts } from './astro.js';
const D = Math.PI / 180, SITE = '../../../images/science/museum/photos/', OWN = 'assets/targets/';

const far = (ra, dec, size) => ({ v: raDecVec(ra, dec), ra, dec, size });
/** mag: starting zoom. size: width in degrees of the drawn view. q: question, choices, right one, praise, clue. */
export const TARGETS = [
  { id: 'Moon', key: 'moon', name: 'The Moon', say: 'the Moon', group: 0, kind: 'Earth’s moon', mag: 40, gain: 0.9, pic: SITE + 'moon-tycho.jpg', thumb: SITE + 'moon-full.jpg', by: 'Tycho crater, photographed by NASA’s Lunar Reconnaissance Orbiter while circling the Moon.', small: 'Mountains, dark plains, and lots of craters.', fact: 'The Moon is the easiest thing to look at first.',
    q: ['What are the round holes on the Moon?', ['Craters', 'Lakes', 'Caves'], 0, 'Yes! Most craters were made when space rocks hit the Moon.', 'They were made when space rocks hit the ground.'] },
  { id: 'Venus', key: 'venus', name: 'Venus', say: 'Venus', group: 0, kind: 'Planet', mag: 300, big: true, gain: 0.8, pic: SITE + 'venus.jpg', by: 'Photographed by the Mariner 10 spacecraft as it flew past.', small: 'A bright shape like a tiny Moon.', fact: 'Thick clouds cover all of Venus.',
    q: ['What does Venus look like tonight?', ['Only part of it is lit, like a half Moon', 'A full circle with rings', 'A long, fuzzy cloud'], 0, 'Right! Venus has phases, just like our Moon.', 'Look at the bright part. Is it a whole circle?'] },
  { id: 'Mars', key: 'mars', name: 'Mars', say: 'Mars', group: 0, kind: 'Planet', mag: 300, big: true, gain: 1, pic: SITE + 'mars.jpg', by: 'Photographed by the Rosetta spacecraft from nearby.', small: 'A small orange ball.', fact: 'Mars is called the Red Planet. It is a very cold place.',
    q: ['Why does Mars look orange?', ['Its dust is rusty', 'It is on fire', 'It is covered in leaves'], 0, 'Yes! The dust has iron in it, and the iron has rusted.', 'What color is an old, rusty nail?'] },
  { id: 'Jupiter', key: 'jupiter', name: 'Jupiter', say: 'Jupiter', group: 0, kind: 'Planet', mag: 110, big: true, gain: 0.8, pic: SITE + 'jupiter.jpg', by: 'Photographed by the Hubble Space Telescope.', small: 'A ball with brown stripes and a few tiny moons.', fact: 'Jupiter is the biggest planet.',
    q: ['What are the small dots next to Jupiter?', ['Its moons', 'Airplanes', 'Dust on the lens'], 0, 'Yes! Galileo saw them with a telescope in 1610.', 'They stay close to Jupiter and go around it.'] },
  { id: 'Saturn', key: 'saturn', name: 'Saturn', say: 'Saturn', group: 0, kind: 'Planet', mag: 225, gain: 1.35, pic: SITE + 'saturn.jpg', by: 'Made from photos taken by the Cassini spacecraft at Saturn.', small: 'A small yellow ball with a ring.', fact: 'The rings are made of pieces of ice and rock.', act: 'big',
    q: ['Press “Enlarge the picture.” What happens to Saturn?', ['It gets bigger but blurry', 'It gets bigger and very clear', 'It disappears'], 0, 'Right! Making a picture bigger does not add new detail.', 'Press the button again and look at the edges.'] },
  { id: 'pleiades', key: 'pleiades', name: 'The Pleiades', say: 'the Pleiades', group: 1, kind: 'Star cluster', mag: 20, gain: 1.2, ...far(56.75, 24.1, 0), pic: OWN + 'pleiades.jpg', by: 'A photo from a big telescope in California.', small: 'A group of sparkling blue-white stars.', fact: 'You can see some of these stars without a telescope. The Bible names the Pleiades in Job 38:31.',
    q: ['What do you see?', ['A group of stars', 'One planet', 'A big cloud'], 0, 'Yes! A group of stars like this is called a star cluster.', 'Look at the points of light. Is there just one?'] },
  { id: 'albireo', key: 'albireo', name: 'Albireo', say: 'Albireo', group: 1, kind: 'Double star', mag: 300, gain: 1, ...far(292.685, 27.9625, 0), pic: '', small: 'Two stars side by side. One is gold and one is blue.', fact: 'Without a telescope, it looks like just one star.',
    q: ['How many stars do you see in the middle?', ['Two', 'One', 'Ten'], 0, 'Yes! One is gold and one is blue.', 'Look closely. Slide Zoom to the right if you need to.'] },
  { id: 'm13', key: 'm13', name: 'Hercules Cluster', say: 'the Hercules Cluster', group: 1, kind: 'Star cluster', mag: 100, gain: 1.15, ...far(250.4235, 36.4613, 0.42), pic: OWN + 'm13.jpg', by: 'The center of the cluster, photographed by the Hubble Space Telescope.', small: 'A round ball of tiny stars.', fact: 'It has hundreds of thousands of stars.',
    q: ['What is this fuzzy ball made of?', ['Lots and lots of stars', 'Snow', 'One giant star'], 0, 'Right! There are so many stars that they blur together.', 'Look at the edge of the ball. What do you see there?'] },
  { id: 'orion', key: 'orion', name: 'Orion Nebula', say: 'the Orion Nebula', group: 2, kind: 'Cloud of gas', mag: 50, gain: 1.15, ...far(83.822, -5.391, 1.1), pic: OWN + 'orion.jpg', by: 'Made from many Hubble Space Telescope photos. Colors were added.', small: 'A soft gray cloud with stars in it.', fact: 'A nebula is a cloud of gas and dust in space.',
    q: ['Does the cloud look bright and colorful, or soft and gray?', ['Soft and gray', 'Bright and colorful'], 0, 'Yes! Our eyes do not see much color in the dark. Cameras can collect more light.', 'Look in the big circle, not at a photo.'] },
  { id: 'ring', key: 'ring', name: 'Ring Nebula', say: 'the Ring Nebula', group: 2, kind: 'Cloud of gas', mag: 180, gain: 1.15, faint: true, ...far(283.396, 33.0292, 0.056), pic: OWN + 'ring.jpg', by: 'Photographed by the Hubble Space Telescope. ', small: 'A tiny gray ring.', fact: 'A star in the middle puffed out this glowing gas.',
    q: ['What shape do you see?', ['A ring', 'A square', 'A long line'], 0, 'Yes! It looks like a tiny smoke ring.', 'Look for the dark hole in the middle.'] },
  { id: 'andromeda', key: 'andromeda', name: 'Andromeda Galaxy', say: 'the Andromeda Galaxy', group: 2, kind: 'Galaxy', mag: 25, gain: 1.15, ...far(10.6847, 41.269, 3), pic: OWN + 'andromeda.jpg', by: 'Taken by NASA’s GALEX space telescope using light our eyes cannot see. Colors were added.', small: 'A long, soft glow with a bright middle.', fact: 'A galaxy is a huge group of stars. This one is very, very far away.', act: 'city',
    q: ['Press “Turn on city lights.” What happens?', ['The galaxy is hard to see', 'The galaxy gets brighter', 'Nothing changes'], 0, 'Yes! City lights hide faint things in the sky.', 'Press the button again and watch the glow.'] },
  { id: 'whirlpool', key: 'whirlpool', name: 'Whirlpool Galaxy', say: 'the Whirlpool Galaxy', group: 2, kind: 'Galaxy', mag: 110, gain: 1.15, faint: true, ...far(202.4696, 47.2300, 0.3), pic: OWN + 'whirlpool.jpg', by: 'Photographed by the Hubble Space Telescope.', small: 'Two fuzzy spots close together.', fact: 'Each spot is a whole galaxy.',
    q: ['How many fuzzy spots do you see?', ['Two', 'Zero', 'Five'], 0, 'Yes! They are two galaxies close together.', 'Look in the middle of the big circle and count.'] },
];
export const targetOf = (id) => TARGETS.find(t => t.id === id || t.key === id);
export const FAR = TARGETS.filter(t => t.size);
const GROUPS = ['Moon and planets', 'Stars', 'Clouds and galaxies'], SETS = [
  { id: 'observatory.telescope', need: ['Moon', 'Saturn'], ev: { activity: 'telescope', mission: 'moon-and-saturn', condition: 'Aimed and focused on the Moon and Saturn and answered both questions', score: 2, max: 2 }, text: 'You aimed and focused a telescope on two worlds.' },
  { id: 'observatory.planet-watcher', min: 3, need: ['Venus', 'Mars', 'Jupiter', 'Saturn'], ev: { activity: 'telescope', mission: 'three-planets', condition: 'Aimed, focused, and answered a question about 3 planets', score: 3, max: 3 }, text: 'You looked at three planets.' },
  { id: 'observatory.deep-sky', min: 4, need: TARGETS.filter(t => t.group).map(t => t.id), ev: { activity: 'telescope', mission: 'deep-sky', condition: 'Observed 4 targets far beyond the planets and answered a question about each', score: 4, max: 4 }, text: 'You looked at things far beyond the planets.' }];

// ---------- drawn eyepiece views (north up, west to the right, as the sky looks from the ground) ----------
const seeded = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pics = {};
export function paint(id) {
  if (pics[id]) return pics[id]; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), t = targetOf(id), px = n / t.size; g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter'; g.translate(n / 2, n / 2);
  const glow = (x, y, rx, ry, turn, stops) => { g.save(); g.translate(x * px, y * px); g.rotate(turn * D); g.scale(rx * px, ry * px); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); stops.forEach(([p, a, col = '170,190,185']) => G.addColorStop(p, `rgba(${col},${a})`)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
  if (id === 'andromeda') { glow(0, 0, 0.4, 1.45, -35, [[0, 0.44], [0.25, 0.3], [0.6, 0.14], [1, 0]]); glow(0, 0, 0.16, 0.34, -35, [[0, 0.5], [0.5, 0.17], [1, 0]]); glow(0, 0, 0.06, 0.08, -35, [[0, 0.75], [1, 0]]); glow(0.03, 0.4, 0.035, 0.045, 0, [[0, 0.4], [1, 0]]); glow(0.4, -0.45, 0.08, 0.12, 10, [[0, 0.13], [1, 0]]); }
  if (id === 'orion') { const o = '165,200,185'; glow(-0.01, 0.0, 0.15, 0.13, 0, [[0, 0.75, o], [0.45, 0.4, o], [1, 0, o]]); glow(-0.13, 0.09, 0.1, 0.27, -48, [[0, 0.3, o], [0.6, 0.12, o], [1, 0, o]]); glow(0.17, 0.03, 0.11, 0.3, 72, [[0, 0.28, o], [0.6, 0.12, o], [1, 0, o]]); glow(0.03, 0.17, 0.3, 0.26, 0, [[0, 0.16, o], [0.6, 0.07, o], [1, 0, o]]); glow(-0.03, -0.12, 0.05, 0.055, 0, [[0, 0.32, o], [1, 0, o]]);
    g.globalCompositeOperation = 'source-over'; g.save(); g.translate(-0.075 * px, -0.045 * px); g.rotate(-50 * D); const B = g.createRadialGradient(0, 0, 0, 0, 0, 1); B.addColorStop(0, 'rgba(0,0,0,.62)'); B.addColorStop(1, 'rgba(0,0,0,0)'); g.scale(0.028 * px, 0.075 * px); g.fillStyle = B; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); }
  if (id === 'm13') { const r = seeded(13); glow(0, 0, 0.12, 0.12, 0, [[0, 0.55, '200,195,180'], [0.3, 0.27, '200,195,180'], [1, 0, '200,195,180']]); for (let i = 0; i < 900; i++) { const a = r() * 6.2832, d = 0.016 * Math.pow(1 / Math.max(0.012, r()) - 1, 0.62); if (d > 0.19) continue; const b = Math.pow(r(), 3); g.fillStyle = `rgba(${225 + b * 30},${220 + b * 20},205,${0.16 + b * 0.8})`; g.beginPath(); g.arc(Math.cos(a) * d * px, Math.sin(a) * d * px, 0.75 + b * 1.35, 0, 7); g.fill(); } }
  if (id === 'ring') { const a = 43 / 3600, b = 31.5 / 3600; g.save(); g.rotate(30 * D); g.scale(b * px, a * px); const G = g.createRadialGradient(0, 0, 0, 0, 0, 1.25); [[0, 0.13], [0.38, 0.17], [0.62, 0.72], [0.74, 0.62], [1, 0]].forEach(([p, q]) => G.addColorStop(p, `rgba(165,200,190,${q})`)); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1.25, 0, 7); g.fill(); g.restore(); }
  if (id === 'whirlpool') { const y = 0.035; glow(0, y, 0.075, 0.09, -20, [[0, 0.5], [0.2, 0.3], [0.7, 0.18], [1, 0]]); glow(0, y, 0.014, 0.014, 0, [[0, 0.7], [1, 0]]); glow(-0.021, y - 0.071, 0.034, 0.03, 0, [[0, 0.5], [0.3, 0.2], [1, 0]]); glow(-0.021, y - 0.071, 0.009, 0.009, 0, [[0, 0.7], [1, 0]]); }
  return pics[id] = c;
}
/** How well faint clouds show, from how dark the sky is. */
export const faintGain = (limit) => Math.max(0, Math.min(1, (limit - 3.1) / 2.6)) ** 1.5;

// ---------- the Moon map hunt ----------
// at: place on the full-Moon photo (0 to 1). lon, lat: map numbers on the Moon, east and north positive.
const CRATERS = [
  { n: 'Tycho', lon: -11.36, lat: -43.31, at: [0.395, 0.756], say: 'Look for a bright spot with long white lines around it.', got: 'Tycho is a crater. The white lines are dust and rock that flew out of it.' },
  { n: 'Mare Crisium', lon: 59.1, lat: 17, at: [0.874, 0.468], say: 'Look for a dark oval by itself near the edge.', got: 'Mare is Latin for “sea,” but it is dry, hard lava.' },
  { n: 'Copernicus', lon: -20.08, lat: 9.62, at: [0.417, 0.367], say: 'Look for a bright spot in a dark area.', got: 'Copernicus is a crater about 58 miles wide.' }];

export function makeTargets(X) {
  const { S, st, sc, el, esc, put, panel, snd, askCard, award, announce } = X, $ = (s, r = document) => r.querySelector(s);
  let log = {}; try { const o = JSON.parse(X.store.get('targets') || '{}'); for (const t of TARGETS) if (/^\d{4}-\d\d-\d\d$/.test(o[t.id])) log[t.id] = o[t.id]; } catch (e) { }
  const svgTwo = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="#04060c"/><circle cx="44" cy="58" r="13" style="fill:#ffc46b;opacity:.25"/><circle cx="44" cy="58" r="6.500" style="fill:#ffd28a"/><circle cx="63" cy="42" r="9" style="fill:#7fb0ff;opacity:.25"/><circle cx="63" cy="42" r="4" style="fill:#a9c8ff"/></svg>';
  const thumb = (t) => t.pic ? `<img src="${t.thumb || (t.pic.startsWith(OWN) ? t.pic.replace('.jpg', '-s.jpg') : t.pic)}" alt="" width="100" height="100">` : svgTwo;

  // ---------- library ----------
  function library() {
    if (panel.lib) { close(); return; } if (hunt) stopHunt(); const n = TARGETS.filter(t => log[t.id]).length;
    const b = put('lib', el('ob-atlas ob-panel ob-lib', `<header><div><h2>Choose a target</h2><p>You have observed <b>${n} of ${TARGETS.length}</b>.</p></div><button type="button" class="ob-x" aria-label="Close targets">×</button></header><div class="lib-in"><div class="ob-row lib-ch"><b>More to do:</b><button type="button" class="ob-btn" data-a="hunt">Moon map hunt</button><button type="button" class="ob-btn" data-a="match">Match the photo</button><button type="button" class="ob-btn" data-a="print">Print my sky notebook</button></div>${GROUPS.map((g, i) => `<h3>${g}</h3><ul>${TARGETS.filter(t => t.group === i).map(t => `<li><button type="button" data-t="${t.id}" ${t.id === sc.target ? 'aria-current="true"' : ''}>${thumb(t)}<b>${t.name}</b><small>${t.kind}</small>${log[t.id] ? '<em>Seen</em>' : ''}</button></li>`).join('')}</ul>`).join('')}<p class="lib-note">The small pictures come from spacecraft and big telescopes. A small telescope shows much less.</p></div>`));
    b.onclick = (e) => { const k = e.target.closest('button'); if (!k) return; if (k.dataset.t) { close(true); X.target(k.dataset.t); } else if (k.dataset.a === 'hunt') { close(true); startHunt(); } else if (k.dataset.a === 'match') match(0); else if (k.dataset.a === 'print') print(); else close(); }; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Choose a target'); $(`[data-t="${sc.target}"]`, b).focus({ preventScroll: true });
  }
  function close(quiet) { put('lib'); const b = $('#sc-pick'); if (b && !quiet) b.focus({ preventScroll: true }); }

  // ---------- question, then the comparison ----------
  function ask() {
    const t = targetOf(sc.target), c = put('card', el('ob-card ob-panel', '<p class="kick">What do you see?</p><div class="ask"></div>')); X.layout();
    if (t.act) { const b = el('ob-btn', '', 'button'), on = () => t.act === 'big' ? sc.big : st.city, txt = () => { b.textContent = t.act === 'big' ? (on() ? 'Back to normal size' : 'Enlarge the picture') : on() ? 'Turn off city lights' : 'Turn on city lights'; }; b.type = 'button'; b.style.marginBottom = '10px'; txt(); b.onclick = () => { if (t.act === 'big') { sc.big = !sc.big; $('#sc-b').checked = sc.big; } else { st.city = st.city ? 0 : 1; X.applySky(); } txt(); }; c.insertBefore(b, $('.ask', c)); }
    const [q, a, right, yes, clue] = t.q, mix = a.map((_, i) => [Math.random(), i]).sort((x, y) => x[0] - y[0]).map(x => x[1]); askCard($('.ask', c), q, mix.map(i => a[i]), mix.indexOf(right), yes, clue, () => done(t));
  }
  function done(t) {
    if (t.act === 'city' && st.city) { st.city = 0; X.applySky(); } const p = localParts(X.now(), st.place.tz), z = (n) => String(n).padStart(2, '0'), fresh = !log[t.id]; log[t.id] = `${p.year}-${z(p.month)}-${z(p.day)}`; X.store.set('targets', JSON.stringify(log)); sc.stage = 3; X.check(); compare(t);
    const PP = window.ExplorerPassport, set = SETS.find(s => s.need.includes(t.id) && s.need.filter(k => log[k]).length >= (s.min || s.need.length) && (PP && PP.hasAward ? !PP.hasAward(s.id) : fresh)); if (set) award(set.id, set.ev, set.text);
  }
  function compare(t) {
    put('guide');
    const next = TARGETS.slice(TARGETS.indexOf(t) + 1).concat(TARGETS).find(x => !log[x.id]);
    const c = put('card', el('ob-card ob-panel ob-cmp', `<p class="kick">Now compare</p><h2>${t.name}</h2>${t.pic ? `<figure><img src="${t.pic}" alt="${esc(t.name)}. ${esc(t.by)}"><figcaption><b>Not your telescope’s view.</b> ${t.by}</figcaption></figure>` : ''}<p><b>In a small telescope:</b> ${t.small}</p><p>${t.fact}</p><div class="ob-row">${next ? `<button type="button" class="ob-btn ob-go" data-a="next">Next: ${next.name}</button>` : ''}<button type="button" class="ob-btn" data-a="all">All targets</button></div>`)); X.layout(); c.scrollTop = 0;
    c.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'next') { put('card'); X.target(next.id); } else if (a === 'all') library(); }; const f = $('[data-a]', c); f && !panel.toast && f.focus({ preventScroll: true });
  }

  // ---------- Moon map hunt ----------
  let hunt = null; const spotOf = (c) => () => { const b = X.view.sky.bodies.Moon, o = c.lon * D, a = c.lat * D, r = Math.sin(b.radiusDeg * D), m = [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)]; return norm(b.dir.map((q, i) => q + r * (b.axes.x[i] * m[0] + b.axes.y[i] * m[1] + b.axes.z[i] * m[2]))); };
  function startHunt() { X.target('Moon', { full: true }); hunt = { i: 0, miss: 0, own: 0, said: '', good: false, shown: false }; huntCard(); }
  function stopHunt() { hunt = null; sc.aimAt = null; panel.eye && panel.eye.classList.remove('hunt'); }
  function huntCard(say = '', good = false) {
    const k = CRATERS[hunt.i]; panel.eye.classList.add('hunt'); sc.aimAt = null;
    const c = put('card', el('ob-card ob-panel ob-hunt', `<button type="button" class="ob-x" aria-label="Leave the hunt">×</button><p class="kick">Moon map hunt: ${hunt.i + 1} of ${CRATERS.length}</p><h2>Find ${k.n}</h2><div class="map"><img src="${SITE}moon-full.jpg" alt="Map of the full Moon with ${k.n} circled"><i style="left:${k.at[0] * 100}%;top:${k.at[1] * 100}%"></i></div><p>${hunt.got ? k.got : k.say + ' Drag the big Moon until that spot is inside the ring.'}</p><p class="ob-say ${good ? 'good' : ''}" role="status">${say}</p><div class="ob-row">${hunt.got ? '<button type="button" class="ob-btn ob-go" data-a="next">Continue</button>' : '<button type="button" class="ob-btn ob-go" data-a="check">Check it</button><button type="button" class="ob-btn" data-a="show">Show me</button>'}</div>`)); X.layout(); X.check();
    c.onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (!a) { stopHunt(); X.target('Moon'); return; } if (a === 'show') { hunt.shown = true; sc.aimAt = spotOf(k); sc.slew = { t: 0, az: sc.az, alt: sc.alt }; snd.slew(true); $('.ob-say', c).textContent = `Here it is. Look for it in the ring, then press Check it.`; return; }
      if (a === 'next') { hunt.i++; hunt.miss = 0; hunt.got = false; hunt.shown = false; if (hunt.i < CRATERS.length) huntCard(); else { const own = hunt.own; stopHunt(); X.target('Moon'); award('observatory.moon-mapper', { activity: 'moon-map', mission: 'three-places', condition: 'Matched a Moon map to the telescope view and found 3 places', score: own, max: CRATERS.length }, 'You used a map to find three places on the Moon.'); } return; }
      const v = mul(X.view.sky.M, spotOf(k)()), here = altAzVec(sc.alt, sc.az), off = sepDeg(v, here); if (off < 0.045) { hunt.got = true; if (!hunt.shown) hunt.own++; snd.good(); huntCard(`Yes, that’s ${k.n}!`, true); $('[data-a]', panel.card).focus({ preventScroll: true }); return; }
      const q = vecAltAz(v), dx = (((q.az - sc.az + 540) % 360) - 180) * Math.cos(sc.alt * D), dy = q.alt - sc.alt, w = [Math.abs(dy) > off * 0.38 ? (dy > 0 ? 'up' : 'down') : '', Math.abs(dx) > off * 0.38 ? (dx > 0 ? 'right' : 'left') : ''].filter(Boolean).join(' and '); hunt.miss++; $('.ob-say', c).textContent = `${off < 0.09 ? 'Close! It is a little' : 'Not yet. It is'} ${off < 0.09 ? '' : 'farther '}${w}.`.replace('  ', ' ') + (hunt.miss > 1 ? ' Need help? Press Show me.' : ''); };
  }

  // ---------- match the photo ----------
  const ROUND = ['andromeda', 'm13', 'orion', 'ring', 'pleiades', 'whirlpool'], LOOK = { andromeda: 'It is long and bright in the middle.', m13: 'It is round, like spilled salt.', orion: 'It is a wide, uneven cloud.', ring: 'It has a hole in the middle.', pleiades: 'You see separate stars and no glow.', whirlpool: 'There are two spots side by side.' };
  let game = null;
  function match(i) {
    if (!i) game = { score: 0, order: ROUND.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]) }; if (hunt) stopHunt(); const id = game.order[i], t = targetOf(id), pick = [id, ...ROUND.filter(x => x !== id).map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).slice(0, 2).map(q => q[1])].map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]); let first = true;
    const b = put('lib', el('ob-atlas ob-panel ob-lib ob-match', `<header><div><h2>Match the photo</h2><p>${i + 1} of ${ROUND.length}. Which photo shows the same thing?</p></div><button type="button" class="ob-x" aria-label="Close the game">×</button></header><div class="lib-in"><figure><canvas width="440" height="440" role="img" aria-label="${LOOK[id]}"></canvas><figcaption>In a small telescope</figcaption></figure><div class="mt-p">${pick.map((p, k) => `<button type="button" data-p="${p}" aria-label="Photo ${k + 1}"><img src="${targetOf(p).pic.replace('.jpg', '-s.jpg')}" alt="Photo ${k + 1}: ${esc(targetOf(p).kind.toLowerCase())}"></button>`).join('')}</div><p class="ob-say" role="status"></p></div>`)); b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Match the photo'); drawEye($('canvas', b), t); $('.mt-p button', b).focus({ preventScroll: true });
    b.onclick = (e) => { const k = e.target.closest('button'); if (!k) return; if (k.classList.contains('ob-x')) { close(); return; } if (k.dataset.n) { if (i + 1 < ROUND.length) match(i + 1); else finish(); return; } if (!k.dataset.p) return; const say = $('.ob-say', b); if (k.dataset.p === id) { b.querySelectorAll('.mt-p button').forEach(x => { x.disabled = true; }); k.classList.add('right'); if (first) game.score++; snd.good(); say.className = 'ob-say good'; say.textContent = `Yes, that’s ${t.say}. ${LOOK[id]}`; const n = el('ob-btn ob-go', i + 1 < ROUND.length ? 'Next' : 'Finish', 'button'); n.type = 'button'; n.dataset.n = 1; $('.lib-in', b).append(n); n.focus(); n.scrollIntoView({ block: 'nearest' }); } else { first = false; k.classList.add('wrong'); k.disabled = true; say.textContent = 'Not that one. Look at the shape. ' + LOOK[id]; } };
  }
  function finish() { const s = game.score, n = ROUND.length; if (s >= 4) { close(true); award('observatory.photo-match', { activity: 'photo-match', mission: 'six-objects', condition: 'Matched at least 4 of 6 small-telescope views to space photos on the first try', score: s, max: n }, `You matched ${s} of ${n} on the first try.`); return; } const b = panel.lib; $('.lib-in', b).innerHTML = `<p><b>You matched ${s} of ${n} on the first try.</b> Get 4 to earn the stamp.</p><button type="button" class="ob-btn ob-go">Play again</button>`; $('.lib-in button', b).onclick = (e) => { e.stopPropagation(); match(0); }; $('.lib-in button', b).focus(); }
  function drawEye(cv, t) {
    const g = cv.getContext('2d'), n = cv.width, h = n / 2; g.beginPath(); g.arc(h, h, h - 4, 0, 7); g.clip(); g.fillStyle = '#05070d'; g.fillRect(0, 0, n, n); g.globalCompositeOperation = 'lighter';
    if (t.size) { const k = { orion: 1.15, m13: 0.95, ring: 0.75, andromeda: 1, whirlpool: 1.15 }[t.id] * n; g.globalAlpha = 0.95; g.drawImage(paint(t.id), h - k / 2, h - k / 2, k, k); if (t.id === 'orion') for (const [x, y] of [[-3, -4], [3, -1], [-1, 4], [5, 5]]) { g.globalAlpha = 1; g.fillStyle = '#fff'; g.beginPath(); g.arc(h + x * 1.4, h + y * 1.4, 1.7, 0, 7); g.fill(); } }
    else for (const s of X.data.stars) { const x = -(((s[1] - t.ra + 540) % 360) - 180) * Math.cos(t.dec * D), y = -(s[2] - t.dec); if (Math.hypot(x, y) > 1.2) continue; g.fillStyle = '#dbe7ff'; g.globalAlpha = 1; g.beginPath(); g.arc(h + x * n / 2.1, h + y * n / 2.1, 1.6 + Math.max(0, 6 - s[3]) * 1.25, 0, 7); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#5b6068'; g.lineWidth = 8; g.beginPath(); g.arc(h, h, h - 5, 0, 7); g.stroke();
  }

  // ---------- sky notebook to print ----------
  function print() {
    let p = $('#ob-print'); if (!p) { p = document.createElement('section'); p.id = 'ob-print'; document.body.appendChild(p); }
    p.innerHTML = `<h1>My Sky Notebook</h1><p class="s">Draw what you see in each circle. A check mark means you have already observed it in the Observatory.</p><div class="nb">${TARGETS.map(t => `<div><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" style="fill:none;stroke:#333;stroke-width:1.2"/></svg><b>${log[t.id] ? '✓ ' : ''}${t.name}</b><span>${t.kind}</span><i></i></div>`).join('')}</div><p class="s">The Observatory, Mr. Watford’s Classroom. Never point a telescope at the Sun.</p>`;
    document.body.classList.add('ob-printing'); const off = () => { document.body.classList.remove('ob-printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); window.print();
  }
  return { library, close, ask, compare, startHunt, stopHunt, match, get hunt() { return hunt; }, get log() { return log; }, get game() { return game; }, spotOf, CRATERS, leave() { stopHunt(); put('lib'); } };
}
