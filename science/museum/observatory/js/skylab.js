// Sky Labs: 12 short activities and the Junior Astronomer challenge.
// Some use the real sky behind them. The others are drawn on one flat canvas, so they work the same with or without 3D.
import { FAR, paint, targetOf } from './targets.js';

const D = Math.PI / 180, TAU = Math.PI * 2, $ = (s, r = document) => r.querySelector(s);
const PH = '../../../images/science/museum/photos/';
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const shuffle = (n) => Array.from({ length: n }, (_, i) => [Math.random(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

// ---------- numbers used by the labs ----------
export const EPS = 23.44;
/** Sun's height north (+) or south (-) of the equator when the Sun is at this ecliptic longitude. */
export const sunDec = (lon, tilt = EPS) => Math.asin(Math.sin(tilt * D) * Math.sin(lon * D)) / D;
/** Hours from sunrise to sunset, with the usual 0.833° for the Sun's size and the bending of light. */
export const dayHours = (lat, dec) => { const c = (Math.sin(-0.833 * D) - Math.sin(lat * D) * Math.sin(dec * D)) / (Math.cos(lat * D) * Math.cos(dec * D)); return c <= -1 ? 24 : c >= 1 ? 0 : Math.acos(c) / D / 7.5; };
export const noonSun = (lat, dec) => 90 - Math.abs(lat - dec);
/** Lunar eclipse. d: Moon's middle to shadow's middle, in Moon radii. Earth's dark shadow is about 2.65 Moons wide, the pale one about 4.7. */
export const UMBRA = 2.65, PENUMBRA = 4.7;
export const lunarKind = (d) => d + 1 <= UMBRA ? 'total' : d - 1 < UMBRA ? 'partial' : d - 1 < PENUMBRA ? 'pale' : 'none';
/** Solar eclipse. s: middle of the Moon to middle of the Sun, in Sun radii; r: how big the Moon looks next to the Sun. */
export const NEAR = 1.045, FARR = 0.93;
export const solarKind = (s, r) => s + 1 <= r ? 'total' : s + r <= 1 ? 'ring' : s < 1 + r ? 'partial' : 'none';

// ---------- a lit ball with a real map on it, worked out one dot at a time ----------
const maps = {};
function loadMap(name, url) { return maps[name] || (maps[name] = new Promise((ok) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 1024, 512); ok(maps[name].px = g.getImageData(0, 0, 1024, 512).data); }; i.onerror = () => ok(null); i.src = url; })); }
const loadMaps = () => Promise.all([loadMap('earth', '../../../history/world-explorer/assets/textures/earth-day-2k.jpg'), loadMap('moon', 'assets/moon-color-2k.jpg')]);
function ball(size, map, { light = [0, 0, 1], N = [0, 1, 0], Z = [0, 0, 1], shade, air = false, dark = 0.03 } = {}) {
  const n = Math.max(16, Math.min(520, Math.round(size))), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), o = im.data, E = cross(N, Z), T = maps[map] && maps[map].px, r = n / 2 - 1; light = unit(light);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) / r, y = -(j + 0.5 - n / 2) / r, q = x * x + y * y; if (q > 1.03) continue; const z = Math.sqrt(Math.max(0, 1 - q)), k = (j * n + i) * 4, p = [x, y, z];
    const lat = Math.asin(Math.max(-1, Math.min(1, dot(p, N)))), lon = Math.atan2(dot(p, E), dot(p, Z)); let R = 150, G = 150, B = 150;
    if (T) { const u = ((lon / TAU + 0.5) * 1024 + 1023.5) % 1024, v = Math.min(510.99, Math.max(0, (0.5 - lat / Math.PI) * 512 - 0.5)), a = u | 0, b = v | 0, fu = u - a, fv = v - b, a2 = (a + 1) & 1023, s = (X, Y, h) => T[(Y * 1024 + X) * 4 + h]; const f = (h) => mix(mix(s(a, b, h), s(a2, b, h), fu), mix(s(a, b + 1, h), s(a2, b + 1, h), fu), fv); R = f(0); G = f(1); B = f(2); }
    const l = dot(p, light); let L = map === 'moon' ? Math.pow(Math.max(0, l), 0.55) * 1.12 : Math.pow(Math.max(0, l), 0.65) * 2.1; L = Math.max(dark, L); let m = [L, L, L]; if (shade) m = shade(x, y, L);
    R *= m[0]; G *= m[1]; B *= m[2]; if (air) { const f = Math.pow(1 - z, 3) * Math.max(0, l + 0.25); R += 70 * f; G += 130 * f; B += 235 * f; }
    o[k] = R; o[k + 1] = G; o[k + 2] = B; o[k + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * r + 1));
  }
  g.putImageData(im, 0, 0); return c;
}
/** The Moon in an eclipse. sy: middle of Earth's shadow above the Moon's middle, sx: to the side (Moon radii). */
const eclipsedMoon = (size, sx, sy) => ball(size, 'moon', { shade: (x, y, L) => { const d = Math.hypot(x - sx, y - sy), pen = 1 - 0.55 * step(PENUMBRA, UMBRA, d) * (d < PENUMBRA ? 1 : 0), u = 1 - step(UMBRA - 0.12, UMBRA + 0.12, d), e = 0.45 + 0.75 * Math.min(1, d / UMBRA); return [L * mix(pen, 0.62 * e, u), L * mix(pen, 0.2 * e, u), L * mix(pen, 0.1 * e, u)]; } });
/** What the Sun looks like from the shadow's path. off: Moon's offset in Sun radii. */
function sunView(g, x, y, R, off, rr) {
  g.save(); g.beginPath(); g.arc(x, y, R, 0, TAU); g.clip(); const kind = solarKind(Math.abs(off), rr), s = R * 0.4, tot = kind === 'total', dim = kind === 'none' ? 0 : Math.max(0, Math.min(1, (1 + rr - Math.abs(off)) / (1 + rr))); const sky = tot ? ['#0a1026', '#1d2747'] : [`rgb(${mix(70, 34, dim * dim)},${mix(132, 60, dim * dim)},${mix(205, 104, dim * dim)})`, `rgb(${mix(140, 70, dim * dim)},${mix(188, 98, dim * dim)},${mix(232, 140, dim * dim)})`];
  const G = g.createLinearGradient(0, y - R, 0, y + R); G.addColorStop(0, sky[0]); G.addColorStop(1, sky[1]); g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  if (tot) { // the Sun's outer glow, seen only when the bright disk is covered
    for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, len = 1.35 + 0.5 * Math.abs(Math.sin(a * 2 + 0.6)) + 0.22 * Math.sin(i * 7.3), w = 0.09; const q = g.createRadialGradient(x, y, s * 0.95, x, y, s * len * 1.25); q.addColorStop(0, 'rgba(245,248,255,.3)'); q.addColorStop(0.4, 'rgba(215,226,255,.1)'); q.addColorStop(1, 'rgba(200,215,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x + Math.cos(a - w) * s * 0.9, y + Math.sin(a - w) * s * 0.9); g.lineTo(x + Math.cos(a) * s * len * 1.25, y + Math.sin(a) * s * len * 1.25); g.lineTo(x + Math.cos(a + w) * s * 0.9, y + Math.sin(a + w) * s * 0.9); g.fill(); }
    const q = g.createRadialGradient(x, y, s, x, y, s * 1.5); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(0.25, 'rgba(230,238,255,.4)'); q.addColorStop(1, 'rgba(220,230,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, s * 1.5, 0, TAU); g.fill();
    [[2.2, 0.55], [-1.7, 0.72]].forEach(([a, d]) => { g.fillStyle = '#dfe8ff'; g.beginPath(); g.arc(x + Math.cos(a) * R * d, y + Math.sin(a) * R * d, 1.8, 0, TAU); g.fill(); });
  } else { const q = g.createRadialGradient(x, y, s * 0.9, x, y, s * 2.1); q.addColorStop(0, `rgba(255,240,190,${0.75 * (1 - dim * 0.6)})`); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, s * 2.1, 0, TAU); g.fill(); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  if (kind !== 'none') { const mc = tot ? '#05070f' : '#1c2a46'; g.fillStyle = mc; if (!tot) { g.save(); g.beginPath(); g.arc(x, y, s + 0.6, 0, TAU); g.clip(); } g.beginPath(); g.arc(x, y - off * s, s * rr, 0, TAU); g.fill(); if (!tot) g.restore(); }
  g.restore();
}

// ---------- the list ----------
const thumb = {
  moon: '<circle cx="50" cy="50" r="26" fill="#28304a"/><path d="M50 24a26 26 0 0 1 0 52a34 34 0 0 0 0-52z" fill="#e7e5dc"/>',
  lunar: '<circle cx="50" cy="50" r="30" fill="#8e3a22"/><path d="M50 20a30 30 0 0 1 26 45a44 44 0 0 0-26-45z" fill="#e9dcc8"/><circle cx="40" cy="46" r="6" fill="#6f2b19"/><circle cx="56" cy="62" r="4" fill="#6f2b19"/>',
  solar: '<g fill="#dfe7ff" opacity=".6"><path d="M50 4l7 26H43zM50 96l7-26H43zM4 50l26 7V43zM96 50l-26 7V43z"/></g><circle cx="50" cy="50" r="27" fill="#fff"/><circle cx="50" cy="50" r="24" fill="#070b16"/>',
  tilt: '<circle cx="54" cy="50" r="26" fill="#2f6fb3"/><path d="M40 34q14-8 20 2t-8 12-12 12-6-14zM62 58q10-4 12 4t-12 8z" fill="#4f9a57"/><path d="M41 14l26 72" stroke="#ffc46b" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="50" r="11" fill="#ffd27a"/>',
  spin: '<g fill="none" stroke="#a9c2ff" stroke-width="2.500" stroke-linecap="round"><path d="M36 38a18 18 0 0 1 24-3M24 36a30 30 0 0 1 30-16M66 62a20 20 0 0 1-22 7M80 56a32 32 0 0 1-26 26M14 54a37 37 0 0 1 8-26M88 44a39 39 0 0 0-16-24"/></g><circle cx="50" cy="50" r="4.500" fill="#ffc46b"/>',
  seasons: '<path d="M50 50V8a42 42 0 0 1 42 42z" fill="#3e78b8"/><path d="M50 50h42a42 42 0 0 1-42 42z" fill="#5ea35e"/><path d="M50 50v42A42 42 0 0 1 8 50z" fill="#d8a63e"/><path d="M50 50H8A42 42 0 0 1 50 8z" fill="#c0633a"/><path d="M50 32l4.500 12 13 .800-10 8.300 3.300 12.500L50 58.600l-10.800 7 3.300-12.500-10-8.300 13-.800z" fill="#fff"/>',
  halves: '<circle cx="50" cy="50" r="34" fill="#1f5c93"/><path d="M16 50h68" stroke="#ffc46b" stroke-width="3"/><g fill="#fff"><circle cx="40" cy="30" r="3.500"/><circle cx="58" cy="34" r="3.500"/><circle cx="50" cy="41" r="3"/><circle cx="42" cy="70" r="3.500"/><circle cx="60" cy="66" r="3.500"/><circle cx="50" cy="59" r="3"/></g>',
  north: '<g stroke="#8fb1ff" stroke-width="2.500" fill="none"><path d="M10 58l16 6 13 8 15 2 6 16 20-6-6-18-20 8"/><path d="M76 66L66 14" stroke="#ffc46b" stroke-dasharray="4 5"/></g><g fill="#fff"><circle cx="10" cy="58" r="3"/><circle cx="26" cy="64" r="3"/><circle cx="39" cy="72" r="3"/><circle cx="54" cy="74" r="3"/><circle cx="60" cy="90" r="3"/><circle cx="80" cy="84" r="4"/><circle cx="74" cy="66" r="4"/></g><circle cx="65" cy="12" r="6" fill="#ffc46b"/>',
  lights: '<rect x="6" y="58" width="16" height="34" fill="#28324e"/><rect x="26" y="44" width="18" height="48" fill="#303b5b"/><rect x="48" y="62" width="16" height="30" fill="#28324e"/><rect x="68" y="50" width="22" height="42" fill="#303b5b"/><g fill="#ffc46b"><path d="M30 50h4v5h-4zM37 50h4v5h-4zM30 62h4v5h-4zM37 74h4v5h-4zM10 66h4v5h-4zM73 57h4v5h-4zM81 57h4v5h-4zM73 70h4v5h-4zM53 70h4v5h-4z"/></g><g fill="#fff"><circle cx="20" cy="20" r="3"/><circle cx="52" cy="14" r="2"/><circle cx="80" cy="26" r="2.500"/></g>',
  bright: '<circle cx="30" cy="50" r="20" fill="#a9c8ff" opacity=".25"/><circle cx="30" cy="50" r="11" fill="#dce8ff"/><circle cx="74" cy="50" r="11" fill="#ffd28a" opacity=".3"/><circle cx="74" cy="50" r="5" fill="#ffe2ae"/>',
  scale: '<circle cx="60" cy="50" r="34" fill="#c99b6b"/><path d="M28 40h64M27 56h66" stroke="#8f5f3a" stroke-width="6"/><circle cx="14" cy="50" r="4" fill="#5da0e0"/>',
  air: '<path d="M10 78q40-14 80 0v16H10z" fill="#2f6fb3"/><rect x="36" y="32" width="30" height="16" rx="3" fill="#cfd6e6" transform="rotate(-20 50 40)"/><path d="M22 56l14-6 5 12-14 6zM62 40l14-6 5 12-14 6z" fill="#ffc46b"/>',
  sort: '<circle cx="28" cy="30" r="13" fill="#d98a4a"/><g fill="#fff"><circle cx="66" cy="22" r="3"/><circle cx="76" cy="32" r="4"/><circle cx="62" cy="36" r="2.500"/><circle cx="82" cy="20" r="2"/></g><ellipse cx="28" cy="72" rx="20" ry="7" fill="#aebbe8" transform="rotate(-25 28 72)"/><path d="M58 70q6-16 18-8t8 12-14 12-12-16z" fill="#c25a8a" opacity=".85"/>',
  final: '<circle cx="50" cy="42" r="26" fill="#ffc46b"/><path d="M36 62l-8 32 22-12 22 12-8-32z" fill="#c0633a"/><path d="M50 24l5.500 13.500 14.500.900-11.200 9.300 3.600 14L50 54l-12.400 7.700 3.600-14L30 38.400l14.500-.900z" fill="#fff"/>'
};
export const LABS = [
  { id: 'moon', group: 0, name: 'Moon phases', say: 'Move the Moon and see its shape change.' },
  { id: 'lunar', group: 0, name: 'Lunar eclipse', say: 'Send the Moon through Earth’s shadow.' },
  { id: 'solar', group: 0, name: 'Solar eclipse', say: 'Slide the Moon in front of the Sun.' },
  { id: 'tilt', group: 0, name: 'Why we have seasons', say: 'See how Earth’s tilt changes our days.' },
  { id: 'spin', group: 0, name: 'The turning sky', say: 'Speed up the night and watch the stars.' },
  { id: 'north', group: 1, name: 'Find north', say: 'Use the Big Dipper to find the North Star.' },
  { id: 'seasons', group: 1, name: 'Stars of each season', say: 'Find four star patterns in four seasons.' },
  { id: 'halves', group: 1, name: 'Two halves of the world', say: 'See the same stars from Australia.' },
  { id: 'lights', group: 1, name: 'City lights', say: 'Count the stars lights can hide.' },
  { id: 'bright', group: 1, name: 'Near or far?', say: 'Make two stars look equally bright.' },
  { id: 'scale', group: 2, name: 'How big? How far?', say: 'Measure space with little Earths.' },
  { id: 'air', group: 2, name: 'Telescopes in space', say: 'See what air does to a picture.' },
  { id: 'sort', group: 2, name: 'Sky sort', say: 'Sort eight space photos.' },
  { id: 'final', group: 3, name: 'Junior Astronomer', say: 'Six quick tasks. Earn a certificate.' }
];
const GROUPS = ['Earth, Moon, and Sun', 'The night sky', 'Out in space', 'Final challenge'], stampId = (id) => id === 'moon' ? 'observatory.moon-phases' : 'observatory.lab-' + id;
const TILT = [['March', 0], ['June', 90], ['September', 180], ['December', 270]], DIP = [67301, 65378, 62956, 59774, 58001, 53910, 54061], DIPL = [[67301, 65378], [65378, 62956], [62956, 59774], [59774, 58001], [58001, 53910], [53910, 54061], [54061, 59774]];

export function makeLabs(X) {
  const { S, st, el, esc, put, panel, snd, labels, stage, announce } = X, PP = window.ExplorerPassport, session = new Set();
  let L = null, dirty = true, from = null, R = { x: 0, y: 0, w: 100, h: 100 }, W = 0, H = 0;
  const has = (id) => session.has(id) || !!(PP && PP.hasAward && PP.hasAward(stampId(id))), star = {}; X.data.stars.forEach(s => { star[s[0]] = S.raDecVec(s[1], s[2]); });
  const world = (v) => X.view.sky.dirOf(v), small = () => W <= 820, mark = () => { dirty = true; };

  // ----- shared pieces -----
  const clearDots = () => labels.querySelectorAll('.ob-dot').forEach(e => e.remove());
  function card(o) {
    const n = LABS.find(l => l.id === L.id).name, c = put('card', el('ob-card ob-panel ob-labc', `<button type="button" class="ob-x" aria-label="Back to all labs">×</button><p class="kick">${o.kick || n}</p><h2>${o.title}</h2>${o.text ? `<p>${o.text}</p>` : ''}${o.html || ''}<p class="ob-say ${o.good ? 'good' : ''}" role="status">${o.say || ''}</p><div class="ask"></div>${o.btn ? `<div class="ob-row">${o.btn.map(([t], i) => `<button type="button" class="ob-btn ${i ? '' : 'ob-go'}" data-b="${i}">${t}</button>`).join('')}</div>` : ''}`));
    $('.ob-x', c).onclick = () => X.go('labs'); (o.btn || []).forEach(([, f], i) => { $(`[data-b="${i}"]`, c).onclick = f; }); if (o.on) o.on(c); X.layout(); mark(); return c;
  }
  const say = (t, good) => { const s = $('.ob-say', panel.card); s.textContent = t; s.classList.toggle('good', !!good); X.layout(); mark(); if (good) snd.good(); };
  function ask(kick, title, q, a, yes, clue, done, text = '') { const m = shuffle(a.length); const c = card({ kick, title, text }); X.askCard($('.ask', c), q, m.map(i => a[i]), m.indexOf(0), yes, clue, done); X.layout(); }
  function finish(text, cond, score = 1) {
    const id = L.id, l = LABS.find(x => x.id === id); session.add(id); clearDots(); const next = LABS[(LABS.findIndex(x => x.id === id) + 1) % LABS.length];
    card({ kick: 'Lab complete', title: l.name, text, btn: [['All labs', () => X.go('labs')], ['Do it again', () => X.go('lab-' + id)], ...(id === 'final' ? [['Print my certificate', certificate]] : [])] });
    X.award(stampId(id), { activity: 'lab-' + id, mission: 'complete', condition: cond, score, max: score }, text); void next;
  }
  const slider = (name, min, max, v, lo, hi) => `<label class="lab-s"><span>${name}</span><input type="range" min="${min}" max="${max}" value="${v}" step="1" aria-label="${name}"><span class="ends" aria-hidden="true"><i>${lo}</i><i>${hi}</i></span></label>`;
  const picks = (list, on, cls = '') => `<div class="lab-b ${cls}" role="group">${list.map(([k, n]) => `<button type="button" class="ob-btn" data-k="${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`;
  const press = (c, k) => c.querySelectorAll('.lab-b button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k)));
  const onPick = (c, f) => c.querySelectorAll('.lab-b button').forEach(b => { b.onclick = () => { press(c, b.dataset.k); snd.tick(); f(b.dataset.k); }; });
  /** One real sky: place, date and clock time. */
  function sky(place, y, m, d, h, city = 0) { st.place = S.placeById(place); X.setDay(S.fromLocal(y, m, d, h, 0, st.place.tz)); st.city = city; X.applySky(); }
  const spotOf = (v) => { const w = world(v); return S.vecAltAz([w.x, w.y, w.z]); };
  /** Turn the view so this spot in the sky sits in the open part of the screen. */
  let turn = null; const face = (...a) => { turn = a; mark(); }; // done on the next frame, when the card is in place
  function faceNow(az, alt, wide, sec = 1.2, then) { const v = X.view, f = X.fit(wide), k = f / v.h, ox = R.x + R.w / 2 - v.w / 2, oy = v.h / 2 - (R.y + R.h / 2); X.lookTo(az - ox * k / Math.max(0.5, Math.cos(alt * D)), alt - oy * k, f, sec, then); }
  function dots(hips, name, tap) { clearDots(); hips.forEach(h => { const b = el('ob-dot', '', 'button'); b.type = 'button'; b.dataset.h = h; b.setAttribute('aria-label', name(h)); b.onclick = (e) => { let n = b, bd = 40; if (e.detail) labels.querySelectorAll('.ob-dot').forEach(q => { const r = q.getBoundingClientRect(), d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY); if (d < bd) { bd = d; n = q; } }); tap(+n.dataset.h, n); }; labels.appendChild(b); }); }
  const glow = (h) => { const d = $(`.ob-dot[data-h="${h}"]`, labels); if (d) { d.classList.remove('hint'); void d.offsetWidth; d.classList.add('hint'); } };

  // ----- drawing helpers -----
  let bg = null;
  function backdrop(g) { if (!bg || bg.width !== W || bg.height !== H) { bg = document.createElement('canvas'); bg.width = W; bg.height = H; const b = bg.getContext('2d'), q = b.createRadialGradient(W * 0.4, H * 0.45, 0, W * 0.4, H * 0.45, Math.max(W, H) * 0.8); q.addColorStop(0, '#101a36'); q.addColorStop(1, '#04060c'); b.fillStyle = q; b.fillRect(0, 0, W, H); for (let i = 0; i < 420; i++) { const x = (i * 0.754877) % 1 * W, y = (i * 0.569840) % 1 * H, a = 0.12 + Math.pow((i * 0.618) % 1, 5) * 0.75; b.fillStyle = `rgba(222,230,255,${a})`; b.beginPath(); b.arc(x, y, 0.5 + a * 0.9, 0, TAU); b.fill(); } } g.drawImage(bg, 0, 0); }
  const text = (g, t, x, y, size = 15, col = '#e6ebf7', al = 'center') => { const s = st.teach ? size * 1.35 : size; g.font = `700 ${s}px "Nunito Sans",sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(4,7,15,.85)'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
  const sunGlow = (g, x, y, r) => { const q = g.createRadialGradient(x, y, r * 0.6, x, y, r * 2.4); q.addColorStop(0, 'rgba(255,214,120,.75)'); q.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.4, 0, TAU); g.fill(); const s = g.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, '#fffbe6'); s.addColorStop(0.75, '#ffe08a'); s.addColorStop(1, '#ffb845'); g.fillStyle = s; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const cache = {}; const keep = (k, key, make) => { const c = cache[k]; if (c && c.key === key) return c.v; const v = make(); cache[k] = { key, v }; return v; };
  const px = (d) => d * Math.min(2, devicePixelRatio || 1), at = (g, c, x, y, r) => g.drawImage(c, x - r, y - r, r * 2, r * 2);
  const windowRing = (g, x, y, r, t) => { g.strokeStyle = '#59627a'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 2, 0, TAU); g.stroke(); text(g, t, x, y + r + 20, 15); };
  const sideEarth = (r) => keep('se' + Math.round(r), maps.earth && !!maps.earth.px, () => ball(px(r * 2), 'earth', { light: [-1, 0, 0.12], N: unit([-0.3, 0.92, 0.2]), Z: unit([0.2, 0, 1]), air: true }));

  const LAB = {
    // ---------- lunar eclipse ----------
    lunar: {
      open() { L.v = -100; this.next(0); },
      next(i) {
        L.i = i; if (i > 1) return ask('Last question', 'Lunar eclipse', 'What makes the Moon go dark in a lunar eclipse?', ['Earth’s shadow', 'A cloud', 'The Sun turns off'], 'Yes! Earth blocks the sunlight. A little red light bends through our air and still reaches the Moon.', 'Look at the picture. What is between the Sun and the Moon?', () => finish('You moved the Moon through Earth’s shadow. It is safe to watch a lunar eclipse with just your eyes.', 'Made a partial and a total lunar eclipse and explained the cause', 2));
        card({ kick: `Step ${i + 1} of 2`, title: i ? 'Now make a total eclipse' : 'Make a partial eclipse', text: i ? 'Put the whole Moon in the dark shadow.' : 'Put just part of the Moon in the dark shadow.', html: slider('Move the Moon', -100, 100, L.v, 'Before', 'After'), btn: [['Check it', () => this.check()]], on: (c) => { $('input', c).oninput = (e) => { L.v = +e.target.value; say(''); mark(); }; } });
      },
      pos: () => ({ x: 0.5, y: L.v / 100 * 6.5 }),
      check() { const p = this.pos(), k = lunarKind(Math.hypot(p.x, p.y)); if (k === ['partial', 'total'][L.i]) { snd.good(); this.next(L.i + 1); if (L.i < 2) say('That’s a partial eclipse!', true); } else say(k === 'none' || k === 'pale' ? 'Not yet. Move the Moon toward the dark shadow.' : L.i ? 'Close! Move it all the way into the dark shadow.' : 'That’s all the way in. Move it so only part is dark.'); },
      draw(g) {
        const top = R.h * 0.56, cy = R.y + top / 2, m = Math.min(top * 0.052, R.w * 0.03), ex = R.x + R.w * 0.42, mx = R.x + R.w * 0.86, er = m * 3.67, p = this.pos(), sx = R.x + R.w * 0.12, sr = Math.min(top * 0.26, R.w * 0.09);
        const far = R.x + R.w + 30, k = (far - ex) / (mx - ex); g.fillStyle = 'rgba(120,140,190,.16)'; g.beginPath(); g.moveTo(ex, cy - er); g.lineTo(far, cy - mix(er, PENUMBRA * m, k)); g.lineTo(far, cy + mix(er, PENUMBRA * m, k)); g.lineTo(ex, cy + er); g.fill();
        g.fillStyle = 'rgba(0,0,0,.72)'; g.beginPath(); g.moveTo(ex, cy - er); g.lineTo(far, cy - mix(er, UMBRA * m, k)); g.lineTo(far, cy + mix(er, UMBRA * m, k)); g.lineTo(ex, cy + er); g.fill();
        g.strokeStyle = 'rgba(255,210,122,.35)'; g.lineWidth = 1.5; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(sx + sr, cy + s * sr * 0.8); g.lineTo(ex, cy + s * er); g.stroke(); });
        g.strokeStyle = 'rgba(143,177,255,.5)'; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(mx, cy - 6.6 * m); g.lineTo(mx, cy + 6.6 * m); g.stroke(); g.setLineDash([]);
        sunGlow(g, sx, cy, sr); at(g, sideEarth(er), ex, cy, er); const key = [L.v, m | 0, !!maps.moon?.px].join(); at(g, keep('m1', key, () => eclipsedMoon(px(m * 2) * 1.4, -p.x, -p.y)), mx, cy - p.y * m, m);
        text(g, 'Sun', sx, cy + sr + 18); text(g, 'Earth', ex, cy + er + 18); text(g, 'Earth’s shadow', mix(ex, mx, 0.6), cy + PENUMBRA * m + 15, 14, '#b9c6e6'); text(g, 'Moon', mx, cy - 6.6 * m - 13, 14);
        const r = Math.min(R.h * 0.18, R.w * 0.3), x = R.x + R.w / 2, y = R.y + R.h - r - 36; g.fillStyle = '#050814'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); const mr = r * 0.72; at(g, keep('m2', key + r, () => eclipsedMoon(px(mr * 2), -p.x, -p.y)), x, y, mr); windowRing(g, x, y, r, 'What you see from Earth');
      }
    },
    // ---------- solar eclipse ----------
    solar: {
      open() { L.v = 90; L.near = true; this.next(0); },
      next(i) {
        L.i = i; if (i > 2) return ask('Last question', 'Solar eclipse', 'What blocks the Sun in a solar eclipse?', ['The Moon', 'Earth', 'A planet'], 'Yes! The Moon passes between Earth and the Sun, and its shadow falls on us.', 'Look at the picture. What is between the Sun and Earth?', () => finish('You made three kinds of solar eclipse. Remember: never look at the Sun without real eclipse glasses.', 'Made partial, total, and ring eclipses and explained the cause', 3));
        const M = [['Make a partial eclipse', 'Let the Moon cover part of the Sun. <b>Never look at the real Sun without eclipse glasses.</b>'], ['Make a total eclipse', 'Cover the whole Sun with the Moon.'], ['Make a ring of fire', 'Move the Moon farther away. Now line it up again.']][i];
        card({ kick: `Step ${i + 1} of 3`, title: M[0], text: M[1], html: slider('Move the Moon', -100, 100, L.v, 'Up', 'Down') + (i > 1 ? picks([['near', 'Moon closer'], ['far', 'Moon farther']], L.near ? 'near' : 'far') : ''), btn: [['Check it', () => this.check()]], on: (c) => { $('input', c).oninput = (e) => { L.v = +e.target.value; say(''); mark(); }; onPick(c, k => { L.near = k === 'near'; say(''); mark(); }); } });
      },
      off: () => Math.abs(L.v) <= 7 ? 0 : -L.v / 100 * 2.6, r: () => L.near ? NEAR : FARR,
      check() { const k = solarKind(Math.abs(this.off()), this.r()), want = ['partial', 'total', 'ring'][L.i]; if (k === want) { snd.good(); this.next(L.i + 1); if (L.i < 3) say(['That’s a partial eclipse!', 'That’s a total eclipse!'][L.i - 1], true); } else if (L.i === 2 && L.near) say('Press “Moon farther” first. Then line it up.'); else say(k === 'none' ? 'Not yet. Move the slider toward the middle.' : L.i ? 'Close! Put the Moon right in the middle of the Sun.' : 'That covers the middle. Now slide it so some Sun shows on one side.'); },
      draw(g) {
        const top = R.h * 0.5, cy = R.y + top / 2, sr = Math.min(top * 0.32, R.w * 0.13), sx = R.x + R.w * 0.16, ex = R.x + R.w * 0.88, er = Math.min(top * 0.22, R.w * 0.09), mr = er * 0.27, mx = R.x + R.w * (L.near ? 0.66 : 0.52), o = this.off(), my = cy - o * er * 0.85, hit = Math.abs(o) < 1.15;
        const tip = L.near ? ex - er * 0.8 : mix(mx, ex, 0.72), endY = my; g.fillStyle = 'rgba(120,140,190,.2)'; g.beginPath(); g.moveTo(mx, my - mr); g.lineTo(ex, endY - er * 0.95); g.lineTo(ex, endY + er * 0.95); g.lineTo(mx, my + mr); g.fill(); g.fillStyle = 'rgba(0,0,0,.85)'; g.beginPath(); g.moveTo(mx, my - mr); g.lineTo(tip, endY - (L.near ? 1.5 : 0)); g.lineTo(tip, endY + (L.near ? 1.5 : 0)); g.lineTo(mx, my + mr); g.fill();
        sunGlow(g, sx, cy, sr); g.strokeStyle = 'rgba(143,177,255,.5)'; g.setLineDash([4, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(mx, cy - 2.3 * er); g.lineTo(mx, cy + 2.3 * er); g.stroke(); g.setLineDash([]); at(g, sideEarth(er), ex, cy, er);
        if (hit) { const h = o * 0.85, z = Math.sqrt(Math.max(0, 1 - h * h)); g.save(); g.beginPath(); g.arc(ex, cy, er, 0, TAU); g.clip(); const q = g.createRadialGradient(ex - z * er * 0.86, cy - h * er, 0, ex - z * er * 0.86, cy - h * er, er * 0.5); q.addColorStop(0, `rgba(0,0,0,${L.near ? 0.95 : 0.6})`); q.addColorStop(0.18, `rgba(0,0,0,${L.near ? 0.75 : 0.45})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(ex - er, cy - er, er * 2, er * 2); g.restore(); }
        at(g, keep('sm' + (mr | 0), !!maps.moon?.px, () => ball(px(mr * 2) * 1.4, 'moon', { light: [-1, 0, 0.1] })), mx, my, mr);
        text(g, 'Sun', sx, cy + sr + 18); text(g, 'Moon', mx, my - mr - 14, 14); text(g, 'Earth', ex, cy + er + 18);
        const r = Math.min(R.h * 0.21, R.w * 0.34), x = R.x + R.w / 2, y = R.y + R.h - r - 36; sunView(g, x, y, r, o, this.r()); windowRing(g, x, y, r, 'What you see from Earth');
      }
    },
    // ---------- seasons ----------
    tilt: {
      open() { L.m = 0; L.tilt = true; this.next(0); },
      next(i) {
        L.i = i; if (i > 2) return ask('Last question', 'Why we have seasons', 'Why is it warmer in summer?', ['Our half of Earth tips toward the Sun', 'Earth moves closer to the Sun', 'The Sun gets hotter'], 'Yes! We get longer days and higher, stronger sunlight. Earth is really closest to the Sun in January!', 'Look at the red dot in June. Which way does the top of Earth tip?', () => finish('You found the longest and shortest days and what causes them: Earth’s tilt.', 'Found the longest and shortest days and explained the seasons', 3));
        const M = [['Find the longest day', 'Try each month. When does Mobile get the most daylight?'], ['Find the shortest day', 'When does Mobile get the least daylight?'], ['What if Earth did not tilt?', 'Stand Earth up straight. Then try all four months.']][i]; if (i === 2) { L.seen = new Set(); }
        card({ kick: `Step ${i + 1} of 3`, title: M[0], text: M[1], html: picks(TILT.map(([n], k) => [k, n]), L.m, 'four') + (i > 1 ? `<label class="lab-c"><input type="checkbox" ${L.tilt ? 'checked' : ''}> Earth is tilted</label>` : '') + '<p class="lab-r"></p>', btn: i < 2 ? [['Check it', () => this.check()]] : null, on: (c) => { onPick(c, k => { L.m = +k; this.read(); say(''); this.see(); }); const t = $('.lab-c input', c); if (t) t.onchange = () => { L.tilt = t.checked; this.read(); mark(); this.see(); }; this.read(); } });
      },
      dec: () => sunDec(TILT[L.m][1], L.tilt ? EPS : 0),
      read() { const h = dayHours(30.69, this.dec()), H0 = Math.floor(h), m = Math.round((h - H0) * 60); L.h = h; $('.lab-r', panel.card).innerHTML = `<b>Daylight in Mobile:</b> ${H0} hours ${m} minutes<i class="lab-bar"><u style="width:${(h / 24 * 100).toFixed(1)}%"></u></i>`; mark(); },
      see() { if (L.i !== 2 || L.tilt) return; L.seen.add(L.m); if (L.seen.size > 3) { say('Every month is the same. No tilt means no seasons!', true); const b = el('ob-btn ob-go', 'Continue', 'button'); b.type = 'button'; if (!$('.ob-go', panel.card)) { panel.card.append(b); b.onclick = () => { L.tilt = true; L.m = 1; this.next(3); }; X.layout(); } } else say(`${L.seen.size} of 4 months checked.`); },
      check() { if (L.m === [1, 3][L.i]) { const n = L.i; this.next(n + 1); say(n ? 'Yes! December has the shortest day.' : 'Yes! June has the longest day.', true); } else say(L.i ? 'Not yet. Look for the shortest gold bar.' : 'Not yet. Look for the longest gold bar.'); },
      draw(g) {
        const tiny = R.h < 360, lon = TILT[L.m][1], e = (L.tilt ? EPS : 0) * D, wide = R.w > R.h * 0.9, r = Math.min(R.w * (wide ? 0.27 : 0.31), R.h * (tiny ? 0.36 : 0.3)), cx = R.x + R.w * (wide ? 0.55 : 0.56), cy = R.y + R.h * (tiny ? 0.53 : 0.41), N = unit([-Math.sin(e) * Math.sin(lon * D), Math.sqrt(Math.max(0, 1 - Math.sin(e) ** 2)), Math.sin(e) * Math.cos(lon * D)]);
        let T = [-0.35, 0, 0.94]; T = unit(T.map((v, i) => v - N[i] * dot(T, N))); const la = -88 * D, NT = cross(N, T), Z = T.map((v, i) => v * Math.cos(la) - NT[i] * Math.sin(la));
        sunGlow(g, R.x + r * 0.3, cy, r * 0.32); g.strokeStyle = 'rgba(255,210,122,.4)'; g.fillStyle = 'rgba(255,210,122,.4)'; g.lineWidth = 2; for (const k of [-0.7, -0.23, 0.23, 0.7]) { const y = cy + k * r, a = R.x + r * 0.75, b = cx - Math.sqrt(1 - k * k) * r - 12; if (b < a) continue; g.beginPath(); g.moveTo(a, y); g.lineTo(b, y); g.stroke(); g.beginPath(); g.moveTo(b + 6, y); g.lineTo(b - 5, y - 5); g.lineTo(b - 5, y + 5); g.fill(); }
        g.strokeStyle = '#ffc46b'; g.lineWidth = 3; const ends = [1.28, -1.28].map(k => [cx + N[0] * r * k, cy - N[1] * r * k]); g.beginPath(); g.moveTo(...ends[0]); g.lineTo(...ends[1]); g.stroke();
        at(g, keep('te', [L.m, L.tilt, r | 0, !!maps.earth?.px].join(), () => ball(px(r * 2), 'earth', { light: [-1, 0, 0], N, Z, air: true, dark: 0.07 })), cx, cy, r);
        // Mobile's path as Earth turns: gold in daylight, blue at night
        const lat = 30.69 * D, pt = (a) => { const c = Math.cos(lat), s = Math.sin(lat); return N.map((n, i) => n * s + (T[i] * Math.cos(a) + NT[i] * Math.sin(a)) * c); }; g.lineWidth = 3.5; for (let a = 0; a < 360; a += 3) { const p = pt(a * D), q = pt((a + 3.4) * D); if (p[2] < 0 || q[2] < 0) continue; g.strokeStyle = p[0] < 0 ? '#ffd27a' : '#6f8fe0'; g.beginPath(); g.moveTo(cx + p[0] * r, cy - p[1] * r); g.lineTo(cx + q[0] * r, cy - q[1] * r); g.stroke(); }
        const p = pt(0); g.fillStyle = '#ff5a3c'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(cx + p[0] * r, cy - p[1] * r, 6, 0, TAU); g.fill(); g.stroke(); text(g, 'Mobile', cx + p[0] * r + 12, cy - p[1] * r - 13, 14, '#fff', 'left'); text(g, 'North Pole', ends[0][0], ends[0][1] - 13, 14);
        if (tiny) return; // the year from above
        const ox = R.x + R.w / 2, oy = R.y + R.h - Math.min(60, R.h * 0.12) - 12, rx = Math.min(R.w * 0.34, 230), ry = Math.min(46, R.h * 0.09); g.strokeStyle = 'rgba(143,177,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(ox, oy, rx, ry, 0, 0, TAU); g.stroke(); sunGlow(g, ox, oy, 9);
        TILT.forEach(([n], i) => { const a = (90 + i * 90) * D, x = ox + Math.cos(a) * rx, y = oy - Math.sin(a) * ry * (1); g.fillStyle = i === L.m ? '#ffc46b' : '#4f86c6'; g.beginPath(); g.arc(x, y, i === L.m ? 8 : 5.5, 0, TAU); g.fill(); text(g, n, x + (i === 1 ? -14 : i === 3 ? 14 : 0), y + (i === 0 ? -15 : i === 2 ? 16 : 0), 13, i === L.m ? '#ffc46b' : '#b9c6e6', i === 1 ? 'right' : i === 3 ? 'left' : 'center'); });
      }
    },
    // ---------- the turning sky ----------
    spin: {
      sky: true, open() { sky('mobile', 2027, 1, 15, 19); X.stand(0); L.t = 0; L.run = false; L.base = X.now().getTime(); face(0, 33, 74, 0.6); this.go1(); },
      go1() { card({ kick: 'Step 1 of 2', title: 'Speed up the night', text: 'You are looking north. Press the button and watch six hours go by.', btn: [['Start the night', () => { L.t = 0; L.run = true; $('[data-b="0"]', panel.card).disabled = true; say('7:00 PM'); snd.tick(); if (X.still()) L.t = 1; }]] }); },
      frame(dt) { if (!L.run) return; L.t = Math.min(1, L.t + dt / 8); X.setDay(new Date(L.base + L.t * 6 * 3600e3)); X.applySky(false); const s = $('.ob-say', panel.card); s.textContent = S.clockText(X.now(), st.place.tz); if (L.t >= 1) { L.run = false; this.pick(); } mark(); },
      pick() { card({ kick: 'Step 2 of 2', title: 'Which star stayed still?', text: 'The lines show how the stars moved. Tap the star that did not move.' }); const nm = { 11767: 'Star near the middle of the circles', 72607: 'Star on the right', 54061: 'Star up high' }; dots([11767, 72607, 54061], h => nm[h], (h, b) => { if (h === 11767) { snd.good(); clearDots(); ask('Last question', 'The North Star', 'Why do the stars seem to move?', ['Earth is turning', 'The stars fly around Earth', 'Wind pushes them'], 'Yes! Earth spins once a day. The North Star is almost straight above the North Pole, so it stays in place.', 'What are you standing on? Is it moving?', () => finish('You watched the sky turn for six hours. The sky seems to move because Earth does.', 'Watched six hours of sky, found the still star, and explained why'), 'That star is the North Star.'); } else { b.classList.add('off'); say('That one left a long line. Look at the middle of the circles.'); } }); },
      draw(g) { if (!L.t) return; const v = X.view, n = Math.max(2, Math.ceil(L.t * 30)); if (!L.path) L.path = X.data.stars.filter(s => s[3] < 3.9 && s[2] > -5).map(s => ({ v: star[s[0]], m: s[3], c: s[4] > 1 ? '255,196,140' : s[4] > 0.4 ? '255,240,214' : '178,204,255' })); if (!L.mats) L.mats = Array.from({ length: 31 }, (_, i) => S.skyMatrix(new Date(L.base + i / 30 * 6 * 3600e3), st.place)); g.lineCap = 'round';
        for (const s of L.path) { g.strokeStyle = `rgba(${s.c},${s.m < 2.3 ? 0.75 : 0.4})`; g.lineWidth = s.m < 2.3 ? 2.2 : 1.3; g.beginPath(); let on = false; for (let i = 0; i <= n; i++) { const w = S.mul(L.mats[Math.min(30, i)], s.v), p = w[1] > 0.03 && v.project({ x: w[0], y: w[1], z: w[2] }); if (!p || i > L.t * 30 + 1) { on = false; continue; } if (on) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); on = true; } g.stroke(); } }
    },
    // ---------- find north ----------
    north: {
      sky: true, open() { sky('mobile', 2027, 4, 15, 23); X.stand(0); L.got = []; face(0, 47, 70, 0.8); card({ kick: 'Step 1 of 2', title: 'Find the pointer stars', text: 'This is the Big Dipper. Tap the two stars at the front of the cup, farthest from the handle.' }); dots(DIP, h => X.data.names[h] + ', a Big Dipper star', (h, b) => { if (h === 53910 || h === 54061) { if (L.got.includes(h)) return; L.got.push(h); b.classList.add('on'); snd.tick(); if (L.got.length > 1) { snd.good(); this.two(); } else say('Good! Now tap the other one.', true); } else { say('Not that one. The two pointer stars are glowing now.'); [53910, 54061].forEach(glow); } }); },
      two() { L.line = true; card({ kick: 'Step 2 of 2', title: 'Follow the line', text: 'Start at the pointers and follow the gold line. Tap the bright star at the end.' }); dots([11767, 72607, 59774], h => h === 11767 ? 'Star at the end of the line' : 'Another star', (h, b) => { if (h === 11767) { snd.good(); clearDots(); ask('Last question', 'You found the North Star', 'You are facing the North Star. Which way are you looking?', ['North', 'South', 'West'], 'Yes! East is on your right and west is on your left. Sailors used this star for hundreds of years.', 'The star’s name is a clue.', () => finish('Now you can find north on any clear night, as long as you live north of the equator.', 'Used the Big Dipper to find the North Star and north')); } else { b.classList.add('off'); say('That star is not on the gold line. Follow the line to its end.'); } }); },
      draw(g) { const v = X.view, P = (h) => v.project(world(star[h])); g.lineCap = 'round'; g.strokeStyle = 'rgba(143,177,255,.8)'; g.lineWidth = 2.5; DIPL.forEach(([a, b]) => { const p = P(a), q = P(b); if (!p || !q) return; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(q.x, q.y); g.stroke(); }); if (L.line) { const p = P(53910), q = P(11767); if (p && q) { g.strokeStyle = '#ffc46b'; g.setLineDash([3, 9]); g.lineWidth = 3; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(mix(p.x, q.x, 0.94), mix(p.y, q.y, 0.94)); g.stroke(); g.setLineDash([]); } } }
    },
    // ---------- stars of each season ----------
    seasons: {
      sky: true, T: [['Ori', 'Orion', 'the Hunter'], ['Leo', 'Leo', 'the Lion'], ['Sco', 'Scorpius', 'the Scorpion'], ['Peg', 'Pegasus', 'the Winged Horse']], Q: [['winter', 'Winter', 1], ['spring', 'Spring', 4], ['summer', 'Summer', 7], ['fall', 'Fall', 10]],
      open() { L.q = null; sky('mobile', 2027, 1, 15, 22); X.stand(170); face(180, 38, 78, 0.6); this.next(0); },
      next(i) {
        L.i = i; if (i > 3) { X.setPick(null); return ask('Last question', 'Stars of each season', 'Why do we see different stars in summer and winter?', ['Earth moves around the Sun', 'The stars turn off', 'The Moon hides them'], 'Yes! As Earth goes around the Sun, our night side faces a different part of space.', 'Think about where Earth goes in one year.', () => finish('You found a star pattern for every season of the year.', 'Found Orion, Leo, Scorpius, and Pegasus in their best seasons', 4)); }
        const [, n, w] = this.T[i]; card({ kick: `Find ${i + 1} of 4`, title: `Find ${n}, ${w}`, text: 'Pick a season to see the sky at 10 PM.', html: picks(this.Q.map(q => [q[0], q[1]]), L.q, 'four'), on: (c) => onPick(c, k => this.show(k)) });
      },
      show(k) {
        L.q = k; const o = X.byId(this.T[L.i][0]), alts = this.Q.map(q => { const t = S.fromLocal(2027, q[2], 15, 22, 0, S.placeById('mobile').tz); return S.vecAltAz(S.mul(S.skyMatrix(t, S.placeById('mobile')), o.v)).alt; }), j = this.Q.findIndex(q => q[0] === k); sky('mobile', 2027, this.Q[j][2], 15, 22); const a = spotOf(o.v), best = alts[j] === Math.max(...alts), n = this.T[L.i][1];
        if (a.alt > 4) { X.setPick(o); X.stand(a.az); face(a.az, Math.max(a.alt, 18) - (small() ? 11 : 0), small() ? 100 : 62); } else { X.setPick(null); face(180, 38, 78); }
        if (best) { const c = panel.card; say(`There it is! ${n} is ${S.whereWords(a)}.`, true); c.querySelectorAll('.lab-b button').forEach(b => b.disabled = true); const b = el('ob-btn ob-go', 'Continue', 'button'); b.type = 'button'; c.append(b); b.onclick = () => this.next(L.i + 1); X.layout(); b.focus({ preventScroll: true }); } else say(a.alt < 4 ? `${n} is below the ground. Try another season.` : `${n} is ${S.whereWords(a)} and about to leave. Try for a better season.`);
      }
    },
    // ---------- two halves of the world ----------
    halves: {
      sky: true, open() { L.seen = new Set(); L.part = 0; X.stand(170); this.show('mobile'); this.card1('mobile'); },
      card1(on) { card({ kick: `Part ${L.part + 1} of 2`, title: L.part ? 'Find the Southern Cross' : 'Look at Orion', text: L.part ? 'Which city can see it? Look from both.' : 'Look from both cities. What changes?', html: picks([['mobile', 'Mobile, Alabama'], ['sydney', 'Sydney, Australia']], on, 'one'), on: (c) => onPick(c, k => { this.show(k); this.note(k); }) }); L.seen.clear(); L.seen.add(on); this.note(on); },
      show(k) { L.at = k; const cru = L.part; if (cru) sky(k, 2027, 4, 15, 22); else sky(k, 2027, 1, 15, 21); const o = X.byId(cru ? 'Cru' : 'Ori'), a = spotOf(o.v); X.setPick(a.alt > 3 ? o : null); if (a.alt > 3) { X.stand(a.az); face(a.az, a.alt + (!small() || cru ? 0 : k === 'sydney' ? 9 : -7), (cru ? 46 : 58) * (small() ? 1.6 : 1), 0.9); } else { X.stand(180); face(180, 16, 60, 0.9); } },
      note(k) { L.seen.add(k); say(L.part ? (k === 'sydney' ? 'There it is, high in the sky!' : 'It is below the ground here.') : (k === 'sydney' ? 'In Sydney, you look north to see Orion.' : 'In Mobile, you look south to see Orion.')); if (L.seen.size > 1 && !$('.ob-go', panel.card)) { const b = el('ob-btn ob-go', 'I looked from both', 'button'); b.type = 'button'; panel.card.append(b); b.onclick = () => this.q(); X.layout(); } },
      q() { if (!L.part) ask('Question 1 of 2', 'Look at Orion', 'How does Orion look from Sydney?', ['Upside down', 'Just the same', 'Much bigger'], 'Yes! People in Australia stand on the other half of Earth, so our “up” is different from theirs.', 'Go back and look at both. Find the three stars in a row and the orange star.', () => { L.part = 1; this.show('mobile'); this.card1('mobile'); }); else ask('Question 2 of 2', 'Find the Southern Cross', 'Why can’t we see the Southern Cross from Mobile?', ['The ground is in the way', 'It is too small', 'It is behind the Moon'], 'Yes! It stays below our horizon. People in the south can’t see our North Star either.', 'Where was it when you looked from Mobile?', () => finish('You saw the sky from both halves of the world.', 'Compared Orion and the Southern Cross from Mobile and Sydney', 2)); }
    },
    // ---------- city lights ----------
    lights: {
      sky: true, P: [['dark', 'Dark country', 0], ['town', 'Small town', 0.5], ['city', 'Big city', 1]],
      open() { L.n = {}; sky('mobile', 2027, 1, 8, 21); X.stand(170); face(172, 42, 80, 0.6); card({ kick: 'City lights', title: 'How many stars can you see?', text: 'Try all three places. Watch the sky.', html: picks(this.P, 'dark', 'one') + '<ul class="lab-l"></ul>', on: (c) => onPick(c, k => this.show(k)) }); this.show('dark'); },
      count: (lim) => { let n = 0; for (const s of X.data.stars) { const w = world(star[s[0]]); if (w.y <= 0) continue; const air = 1 / (w.y + 0.025 * Math.exp(-11 * w.y)); if (s[3] + 0.12 * (Math.min(air, 30) - 1) <= lim) n++; } return n; },
      show(k) { const p = this.P.find(x => x[0] === k); st.city = p[2]; X.applySky(); const n = this.count(X.view.sky.limit); L.n[k] = n; $('.lab-l', panel.card).innerHTML = this.P.filter(x => L.n[x[0]] != null).map(x => `<li><span>${x[1]}</span><b>about ${(Math.round(L.n[x[0]] / 10) * 10).toLocaleString('en-US')} stars</b></li>`).join(''); announce(`About ${n} stars`); if (Object.keys(L.n).length > 2 && !$('.ob-go', panel.card)) { const b = el('ob-btn ob-go', 'Continue', 'button'); b.type = 'button'; panel.card.append(b); b.onclick = () => ask('Last question', 'City lights', 'What would help us see more stars?', ['Point lights down and turn off extra ones', 'Buy a brighter flashlight', 'Wait for a full Moon'], 'Yes! Light that shines up makes the sky glow. Aiming lights down saves energy too.', 'What hid the stars in the big city?', () => finish('You counted the stars that city lights hide.', 'Compared star counts in three places and chose a way to help', 3)); } X.layout(); }
    },
    // ---------- near or far ----------
    bright: {
      open() { L.v = 2; card({ kick: 'Near or far?', title: 'Make them match', text: 'The blue star gives off 4 times as much light as the gold star. Move it until both <b>look</b> the same.', html: slider('Move the blue star', 20, 100, 20, 'Near', 'Far'), btn: [['Check it', () => this.check()]], on: (c) => { $('input', c).oninput = (e) => { L.v = e.target.value / 10; say(''); mark(); }; } }); },
      see: () => ({ blue: 4 / (L.v * L.v), gold: 1 / 9 }),
      check() { const { blue, gold } = this.see(), k = blue / gold; if (k > 0.72 && k < 1.4) { snd.good(); ask('Last question', 'They match!', 'Why can a giant star look dim?', ['It is very far away', 'It is asleep', 'It is hiding behind the Moon'], 'Yes! Rigel and Sirius look almost equally bright, but Rigel is about 100 times farther away. It gives off far more light.', 'What happened to the blue star when you moved it away?', () => finish('A star’s brightness in our sky depends on how much light it makes and how far away it is.', 'Matched two stars by changing distance and explained why'), 'The blue star is brighter, but it is farther away.'); } else say(k > 1 ? 'The blue star still looks brighter. Move it farther away.' : 'Too far. Now the blue star looks dimmer. Bring it closer.'); },
      draw(g) {
        const { blue, gold } = this.see(), top = R.h * 0.56, y1 = R.y + top * 0.42, sp = R.w * 0.25, cx = R.x + R.w / 2, u = Math.min(R.w * 0.1, R.h * 0.1); const glowStar = (x, y, I, col, base) => { const r = base * (0.42 + 1.05 * Math.sqrt(I)), q = g.createRadialGradient(x, y, 0, x, y, r * 2.6); q.addColorStop(0, `rgba(${col},${Math.min(0.95, 0.35 + I * 1.6)})`); q.addColorStop(0.35, `rgba(${col},${Math.min(0.5, I * 0.9)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, base * (0.07 + 0.2 * Math.sqrt(I)), 0, TAU); g.fill(); };
        glowStar(cx - sp, y1, blue, '150,190,255', u); glowStar(cx + sp, y1, gold, '255,205,120', u); text(g, 'How they look to you', cx, R.y + 18, 16); [[cx - sp, blue, '#a9c8ff'], [cx + sp, gold, '#ffd28a']].forEach(([x, I, c]) => { const w = R.w * 0.34, f = Math.min(1, Math.sqrt(I)); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x - w / 2, y1 + top * 0.36, w, 10); g.fillStyle = c; g.fillRect(x - w / 2, y1 + top * 0.36, w * f, 10); text(g, 'Brightness', x, y1 + top * 0.36 + 24, 13, '#b9c6e6'); });
        const y0 = R.y + top + R.h * (small() ? 0.16 : 0.12), x0 = R.x + 34, x1 = R.x + R.w - 22, d = (v) => mix(x0, x1, v / 10); text(g, 'Where they are', cx, y0 - 14, 16); [[L.v, '#a9c8ff', 'Blue star', 10], [3, '#ffd28a', 'Gold star', 0]].forEach(([v, c, n], i) => { const y = y0 + (small() ? 14 : 26) + i * (small() ? 26 : 50); g.strokeStyle = 'rgba(200,212,240,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y); g.lineTo(d(v), y); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(d(v), y, i ? 7 : 11, 0, TAU); g.fill(); text(g, n, d(v) + (v > 7 ? -18 : 18), v > 7 ? y - 17 : y, 13, c, v > 7 ? 'right' : 'left'); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(x0 - 12, y, 5, 0, TAU); g.fill(); if (i) text(g, 'You', x0 - 12, y + 18, 13); });
      }
    },
    // ---------- how big, how far ----------
    scale: {
      M: [{ t: 'How many Earths fit across Jupiter?', a: 11, min: 1, max: 20, tol: 0.7, yes: 'About 11 Earths fit across Jupiter!' }, { t: 'How far away is the Moon?', x: 'Fill the space between Earth and the Moon with Earths.', a: 30, min: 2, max: 40, tol: 1.6, yes: 'About 30 Earths fit in between. The Moon is far away!' }, { t: 'How many Earths fit across the Sun?', a: 109, min: 10, max: 150, tol: 5, yes: 'About 109 Earths fit across the Sun!' }],
      open() { L.img = new Image(); L.img.onload = mark; L.img.src = PH + 'jupiter.jpg'; this.next(0); },
      next(i) { L.i = i; if (i > 2) return ask('Last question', 'How big? How far?', 'Which list goes from smallest to biggest?', ['Moon, Earth, Jupiter, Sun', 'Sun, Jupiter, Earth, Moon', 'Earth, Moon, Sun, Jupiter'], 'Yes! And all of them are tiny next to the space between them.', 'Think about how many Earths fit across each one.', () => finish('You measured Jupiter, the Sun, and the way to the Moon in Earths.', 'Measured Jupiter, the Moon’s distance, and the Sun in Earth-widths', 3)); const m = this.M[i]; L.v = m.min; card({ kick: `Step ${i + 1} of 3`, title: m.t, text: m.x || 'Slide until the row of Earths reaches from edge to edge.', html: slider('Number of Earths', m.min, m.max, m.min, 'Fewer', 'More') + '<p class="lab-r"></p>', btn: [['Check it', () => this.check()]], on: (c) => { const r = () => { $('.lab-r', c).innerHTML = `<b>${L.v}</b> Earth${L.v === 1 ? '' : 's'}`; mark(); }; $('input', c).oninput = (e) => { L.v = +e.target.value; say(''); r(); }; r(); } }); },
      check() { const m = this.M[L.i]; if (Math.abs(L.v - m.a) <= m.tol) { const n = L.i; say(m.yes, true); const b = $('[data-b="0"]', panel.card); b.textContent = 'Continue'; b.onclick = () => this.next(n + 1); b.focus({ preventScroll: true }); $('input', panel.card).disabled = true; } else say(L.v < m.a ? 'Not enough yet. The row is too short.' : 'Too many. The row goes past the edge.'); },
      draw(g) {
        const m = this.M[Math.min(2, L.i)], cy = R.y + R.h / 2, E = 1; let e, x0; if (L.i === 1) { e = R.w * 0.92 / 40.8; x0 = R.x + R.w * 0.04 + e; const ex = x0 - e / 2, mx = ex + 30.17 * e; at(g, keep('ce', [e | 0, !!maps.earth?.px].join(), () => ball(px(e) * 1.6, 'earth', { light: [-0.5, 0.3, 0.8], air: true })), ex, cy, e / 2); at(g, keep('cm', [e | 0, !!maps.moon?.px].join(), () => ball(Math.max(24, px(e)), 'moon', { light: [-0.5, 0.3, 0.8] })), mx, cy, e * 0.137); text(g, 'Earth', ex + 6, cy - e / 2 - 20); text(g, 'Moon', mx, cy - e / 2 - 20); g.strokeStyle = 'rgba(200,212,240,.6)'; g.lineWidth = 1.5; [ex, mx].forEach(x => { g.beginPath(); g.moveTo(x, cy - e / 2 - 9); g.lineTo(x, cy - e / 2 - 3); g.stroke(); }); x0 = ex; const n = L.v; for (let i = 0; i < n; i++) { g.strokeStyle = '#ffc46b'; g.fillStyle = 'rgba(255,196,107,.22)'; g.lineWidth = 1.4; g.beginPath(); g.arc(x0 + (i + 0.5) * e, cy + e * 1.3, e / 2 - 0.7, 0, TAU); g.fill(); g.stroke(); } g.strokeStyle = 'rgba(255,196,107,.6)'; g.setLineDash([3, 4]); [ex, mx].forEach(x => { g.beginPath(); g.moveTo(x, cy + e * 0.6); g.lineTo(x, cy + e * 2.1); g.stroke(); }); g.setLineDash([]); text(g, 'Drawn to scale', R.x + R.w / 2, cy + e * 1.3 + 44, 14, '#b9c6e6'); return; }
        const r = Math.min(R.w * 0.42, R.h * (small() ? 0.38 : 0.4)), count = L.i ? 109.2 : 11.21; e = 2 * r / count; x0 = R.x + R.w / 2 - r; if (L.i) sunGlow(g, x0 + r, cy, r); else if (L.img.naturalWidth) { g.save(); g.beginPath(); g.ellipse(x0 + r, cy, r, r * 0.935, 0, 0, TAU); g.clip(); const k = 2 * r / 394; g.drawImage(L.img, x0 - 33 * k, cy - 208 * k, 460 * k, 416 * k); g.restore(); }
        const ball0 = L.i ? null : keep('ee', [e | 0, !!maps.earth?.px].join(), () => ball(px(e) * 1.3, 'earth', { light: [-0.5, 0.3, 0.8], air: true })); for (let i = 0; i < L.v; i++) { const x = x0 + (i + 0.5) * e; if (ball0) at(g, ball0, x, cy, e / 2 - 0.4); else { g.fillStyle = i % 10 === 9 ? '#0f3a8a' : '#2d6fd0'; g.beginPath(); g.arc(x, cy, Math.max(1, e / 2 - 0.25), 0, TAU); g.fill(); } }
        g.strokeStyle = '#ffc46b'; g.lineWidth = 2; g.setLineDash([4, 5]); [x0, x0 + 2 * r].forEach(x => { g.beginPath(); g.moveTo(x, cy - r * 0.3); g.lineTo(x, cy + r * 0.3); g.stroke(); }); g.setLineDash([]); text(g, L.i ? 'The Sun' : 'Jupiter', x0 + r, cy + r + 20); void E; void m;
      }
    },
    // ---------- telescopes in space ----------
    air: {
      P: [['ground', 'Near the ground', 1], ['peak', 'On a mountain', 0.42], ['space', 'In space', 0]],
      open() { L.seen = new Set(); put('labpic', el('ob-labpic', `<img src="${PH}saturn.jpg" alt="Saturn and its rings"><p>Blur added to show what air does</p>`)); card({ kick: 'Telescopes in space', title: 'Where is the best view?', text: 'Move the telescope. Watch what happens to Saturn.', html: picks(this.P, 'ground', 'one'), on: (c) => onPick(c, k => this.show(k)) }); this.show('ground'); },
      show(k) { const p = this.P.find(x => x[0] === k); L.seen.add(k); panel.labpic.className = 'ob-labpic ' + k; say({ ground: 'Lots of moving air. The picture is blurry and wiggly.', peak: 'Less air above you. The picture is better.', space: 'No air at all. The picture is sharp!' }[k]); void p; if (L.seen.size > 2 && !$('.ob-go', panel.card)) { const b = el('ob-btn ob-go', 'Continue', 'button'); b.type = 'button'; panel.card.append(b); b.onclick = () => { $('img', panel.labpic).src = PH + 'hubble.jpg'; $('img', panel.labpic).alt = 'The Hubble Space Telescope above Earth'; panel.labpic.className = 'ob-labpic space ship'; $('p', panel.labpic).textContent = 'The Hubble Space Telescope'; ask('Last question', 'Telescopes in space', 'Why do we put some telescopes in space?', ['There is no air to blur the view', 'To get much closer to the stars', 'So nobody bumps into them'], 'Yes! Hubble is only about 300 miles up. That is not much closer to the stars, but it is above the air.', 'What was different about the picture in space?', () => finish('Air blurs starlight. That is also what makes stars twinkle.', 'Compared three telescope places and explained why space is clearest', 3)); }; X.layout(); } }
    },
    // ---------- sky sort ----------
    sort: {
      K: [['planet', 'Planet'], ['stars', 'Group of stars'], ['cloud', 'Cloud of gas'], ['galaxy', 'Galaxy']], A: { Mars: 'planet', Jupiter: 'planet', Saturn: 'planet', pleiades: 'stars', m13: 'stars', orion: 'cloud', ring: 'cloud', andromeda: 'galaxy', whirlpool: 'galaxy' },
      C: { planet: 'Is it one round ball? That is a planet.', stars: 'Do you see lots of separate stars? That is a group of stars.', cloud: 'Does it look like colored smoke? That is a cloud of gas.', galaxy: 'Is it a huge swirl or oval with a bright middle? That is a galaxy.' },
      open() { const all = Object.keys(this.A), o = shuffle(all.length).map(i => all[i]); L.list = o.slice(0, 8); if (!L.list.some(k => this.A[k] === 'planet')) L.list[0] = 'Mars'; L.first = 0; this.next(0); },
      next(i) { if (i > 7) { put('labpic'); return finish(`You sorted all eight photos. You got ${L.first} right on the first try.`, 'Sorted 8 space photos into planets, star groups, gas clouds, and galaxies', 8); } L.i = i; const id = L.list[i], t = targetOf(id); let miss = false; put('labpic', el('ob-labpic', `<img src="${t.pic}" alt="A space photo to sort">`)); card({ kick: `Photo ${i + 1} of 8`, title: 'What is it?', html: picks(this.K, null, 'two'), on: (c) => onPick(c, k => { const b = $(`[data-k="${k}"]`, c); if (k === this.A[id]) { if (!miss) L.first++; c.querySelectorAll('.lab-b button').forEach(x => x.disabled = true); b.classList.add('right'); say(`Yes! This is ${t.say.replace(/^the /, 'the ')}.`, true); const n = el('ob-btn ob-go', i < 7 ? 'Next photo' : 'Finish', 'button'); n.type = 'button'; c.append(n); n.onclick = () => this.next(i + 1); X.layout(); n.focus({ preventScroll: true }); } else { miss = true; b.disabled = true; b.classList.add('wrong'); say(this.C[this.A[id]]); } }) }); }
    },
    // ---------- final challenge ----------
    final: {
      open() { L.i = 0; L.first = 0; this.next(0); },
      next(i) {
        L.i = i; const end = () => this.next(i + 1); if (i > 5) { if (L.first >= 4) return finish(`You are a Junior Astronomer! You got ${L.first} of 6 on the first try.`, 'Passed the six-task Junior Astronomer challenge', 6); L.sky = false; return card({ kick: 'So close!', title: `${L.first} of 6 on the first try`, text: 'You need 4. Try a few labs again, then come back.', btn: [['Try again', () => X.go('lab-final')], ['All labs', () => X.go('labs')]] }); }
        if (i === 0) { L.sky = true; sky('mobile', 2027, 4, 15, 23); X.stand(0); face(0, 47, 70, 0.8); let miss = false; card({ kick: 'Task 1 of 6', title: 'Tap the North Star', text: 'Use the Big Dipper to help you.' }); dots([11767, 72607, 67301, 59774], h => h === 11767 ? 'Star straight out from the pointer stars' : 'Another star', (h, b) => { if (h === 11767) { if (!miss) L.first++; snd.good(); clearDots(); L.sky = false; end(); } else { miss = true; b.classList.add('off'); say('Not that one. Follow the two pointer stars at the front of the cup.'); } }); return; }
        const pic = (f) => { const c = document.createElement('canvas'); c.width = c.height = 260; f(c.getContext('2d'), c); return c; }, m = (a) => ball(250, 'moon', { light: [Math.sin(a * D), 0, -Math.cos(a * D)] }), E = (s) => pic(g => { g.fillStyle = '#0a1022'; g.fillRect(0, 0, 260, 260); sunGlow(g, 0, 130, 30); const N = unit([-s * Math.sin(EPS * D), Math.cos(EPS * D), 0]); g.strokeStyle = '#ffc46b'; g.lineWidth = 5; g.beginPath(); g.moveTo(155 + N[0] * 105, 130 - N[1] * 105); g.lineTo(155 - N[0] * 105, 130 + N[1] * 105); g.stroke(); g.drawImage(ball(150, 'earth', { light: [-1, 0, 0.15], N, Z: unit(cross([0, 0, 1], N).map((v, k) => v * -0.95 + [0, 0, 1][k] * -0.3)), air: true, dark: 0.08 }), 80, 55); }), far = (id) => pic(g => g.drawImage(paint(id), 0, 0, 260, 260));
        const sun = (o, r) => pic(g => sunView(g, 130, 130, 128, o, r));
        const T = [null, ['Pick the full moon', () => [m(180), m(90), m(45)], 'We see the whole lit side of a full moon.', ['A full moon', 'A half-lit moon', 'A thin moon']], ['Pick the total solar eclipse', () => [sun(0, NEAR), sun(0.9, NEAR), sun(0, FARR)], 'In a total eclipse, the Moon covers the whole Sun.', ['The Sun fully covered', 'The Sun partly covered', 'A ring of sunlight']], ['Pick summer in Alabama', () => [E(1), E(-1), E(0)].slice(0, 2), 'In our summer, the North Pole tips toward the Sun. The Sun is on the left.', ['North Pole tipped toward the Sun', 'North Pole tipped away from the Sun']], ['Pick the star cluster', () => [far('m13'), far('ring'), far('andromeda')], 'A star cluster is a group of many stars.', ['Many tiny stars', 'A small ring', 'A long glow']]][i];
        if (T) { const order = shuffle(T[1]().length), P = T[1](); let miss = false; card({ kick: `Task ${i + 1} of 6`, title: T[0], html: `<div class="lab-p n${P.length}"></div>`, on: (c) => { order.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.dataset.p = k; b.setAttribute('aria-label', T[3][k]); b.append(P[k]); b.onclick = () => { if (!k) { if (!miss) L.first++; snd.good(); end(); } else { miss = true; b.disabled = true; b.classList.add('wrong'); say('Not that one. ' + T[2]); } }; $('.lab-p', c).append(b); }); } }); return; }
        let miss = false; ask('Task 6 of 6', 'One last question', 'Why do the stars rise and set?', ['Earth turns', 'The stars move around us', 'The Moon pulls them'], 'Right! Earth turns once a day.', 'Remember the turning sky. What was really moving?', end); panel.card.querySelectorAll('.ob-choices button').forEach(b => b.addEventListener('click', () => { if (b.classList.contains('wrong')) miss = true; else if (b.classList.contains('right') && !miss) L.first++; }));
      },
      draw(g) { if (L.sky) { L.line = false; LAB.north.draw(g); } }
    }
  };

  function certificate() {
    let p = $('#ob-print'); if (!p) { p = document.createElement('section'); p.id = 'ob-print'; document.body.appendChild(p); }
    p.innerHTML = `<div class="cert"><p class="s">The Observatory</p><h1>Junior Astronomer</h1><p>This certificate is for</p><p class="nm"></p><p>who found the North Star, spotted a full moon and an eclipse,<br>explained the seasons, and picked out a star cluster.</p><blockquote>“The heavens declare the glory of God; and the firmament sheweth his handywork.”<br><cite>Psalm 19:1, KJV</cite></blockquote><div class="w"><span>Date <i></i></span><span>Teacher <i></i></span></div><p class="s">Mr. Watford’s Classroom</p></div>`;
    document.body.classList.add('ob-printing'); const off = () => { document.body.classList.remove('ob-printing'); removeEventListener('afterprint', off); }; addEventListener('afterprint', off); window.print();
  }

  // ----- the list of labs -----
  function menu() {
    L = null; X.setHash('labs'); const n = LABS.filter(l => has(l.id)).length; const m = put('lib', el('ob-atlas ob-lib ob-labs ob-panel', `<header><div><h2>Sky Labs</h2><p>Pick one. Each takes about 5 minutes. You have finished <b>${n} of ${LABS.length}</b>.</p></div></header><div class="lib-in">${GROUPS.map((g, i) => `<h3>${g}</h3><ul>${LABS.filter(l => l.group === i).map(l => `<li><button type="button" data-l="${l.id}">${has(l.id) ? '<em>Done</em>' : ''}<svg viewBox="0 0 100 100" aria-hidden="true">${thumb[l.id]}</svg><b>${l.name}</b><small>${l.say}</small></button></li>`).join('')}</ul>`).join('')}</div>`)); m.querySelectorAll('[data-l]').forEach(b => { b.onclick = () => X.go(b.dataset.l === 'moon' ? 'moon' : 'lab-' + b.dataset.l); });
  }
  function open(id) {
    if (!from) from = { place: st.place, day: st.day, min: st.min, city: st.city }; if (!LAB[id]) { menu(); return; }
    L = { id, sky: !!LAB[id].sky }; const c = put('lab2d', document.createElement('canvas')); c.className = 'ob-2d'; c.setAttribute('aria-hidden', 'true'); stage.querySelector('#ob-ui').prepend(c); X.setHash('lab-' + id); size(); LAB[id].open(); loadMaps().then(mark);
  }
  function leave() { turn = null; clearDots(); L = null; put('lab2d'); put('labpic'); put('lib'); X.setPick(null); if (from) { st.place = from.place; st.day = from.day; st.min = from.min; st.city = from.city; from = null; X.applySky(); } }
  /** The open part of the screen, beside or above the card. */
  function size() {
    W = stage.clientWidth; H = stage.clientHeight; if (!L) return; const c = panel.card; if (small()) { const bottom = c ? c.offsetTop : H * 0.5; R = { x: 10, y: 66, w: W - 20, h: Math.max(140, bottom - 74) }; } else R = { x: 214, y: 24, w: W - 214 - (st.teach ? 460 : 372), h: H - 48 };
    const p = panel.labpic; if (p) Object.assign(p.style, { left: R.x + 'px', top: R.y + 'px', width: R.w + 'px', height: R.h + 'px' }); const v = panel.lab2d; if (v) { const k = Math.min(2, devicePixelRatio || 1); if (v.width !== Math.round(W * k) || v.height !== Math.round(H * k)) { v.width = Math.round(W * k); v.height = Math.round(H * k); } } mark();
  }
  let pose = '';
  function frame(dt) {
    if (!L || !panel.lab2d) return; const lab = LAB[L.id]; if (turn) { const a = turn; turn = null; faceNow(...a); } if (lab.frame) lab.frame(dt); if (!L) return; const v = X.view, now = L.sky ? [v.az, v.alt, v.fov, v.w, v.h].map(n => n.toFixed(3)).join() : 'flat'; if (now !== pose) { pose = now; dirty = true; } if (!dirty) return; dirty = false;
    const c = panel.lab2d, k = Math.min(2, devicePixelRatio || 1), g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); if (!L.sky) backdrop(g); if (lab.draw) lab.draw(g);
    labels.querySelectorAll('.ob-dot').forEach(b => { const p = v.project(world(star[b.dataset.h])); b.style.display = p ? '' : 'none'; if (p) b.style.transform = `translate(${p.x}px,${p.y}px)`; });
  }
  return { open, leave, size, frame, LAB, LABS, has, get L() { return L; }, get flat() { return !!L && !L.sky; }, get open2() { return !!L; }, names: () => !!L && L.sky && (L.id === 'seasons' || L.id === 'halves'), get R() { return R; }, mark, certificate };
}
