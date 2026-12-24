// Legend Reader — read symbols, colors, grid squares, directions and distance on made-up park maps.
import { askChoice, shuffle, sample, pick, esc, Sound, QUIT } from '../academy.js?v=3';

const COLS = 8, ROWS = 6, S = 90, M = 30, ROUNDS = 10, W = M + COLS * S + 6, H = M + ROWS * S + 6;
const SY = {
  camp: ['Campground', '#8a5a1f', 'M12 4L3 20h18z M12 12l-4 8 M12 12l4 8'], picnic: ['Picnic area', '#3d7a3a', 'M5 9h14 M7 9l-3 10 M17 9l3 10 M3 14h18'], hospital: ['Hospital', '#b3312c', 'M7 5v14 M17 5v14 M7 12h10'],
  school: ['School', '#a3591c', 'M3 20V11l9-6 9 6v9z M10 20v-5h4v5 M12 5V2h4'], airport: ['Airport', '#2f5f94', 'M12 3v18 M12 9L3 14 M12 9l9 5 M12 18l-3 3 M12 18l3 3'], parking: ['Parking', '#234f8c', 'M8 20V5h5a4.5 4.5 0 0 1 0 9H8'],
  lookout: ['Lookout tower', '#6a3f86', 'M7 4h10v6H7z M9 10L6 21 M15 10l3 11 M8 16h8'], ranger: ['Ranger station', '#2e6b57', 'M12 3l2.6 5.8 6.4.6-4.8 4.2 1.4 6.3L12 16.6 6.4 19.9l1.4-6.3L3 9.4l6.4-.6z'], boat: ['Boat ramp', '#1c7189', 'M3 14h18l-3 6H6z M11 14V3l7 8h-7'],
  food: ['Food', '#a8432b', 'M7 3v7 M4 3v5a3 3 0 0 0 6 0V3 M7 11v10 M17 3c-3 2-3 8 0 10v8'], info: ['Information', '#4d5d68', 'M12 10v9 M12 5v.5'], museum: ['Museum', '#7a6420', 'M3 20h18 M5 17h14 M6 17v-7 M10 17v-7 M14 17v-7 M18 17v-7 M3 9l9-5 9 5z']
};
Object.values(SY).forEach(v => { v[2] = v[2].replace(/(\d*\.\d)00\b/g, '$1'); });
export const symbol = (k, x = 0, y = 0, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-19" y="-17" width="38" height="38" rx="9" fill="#0004"/><rect x="-19" y="-19" width="38" height="38" rx="9" fill="${SY[k][1]}" stroke="#fffdf2" stroke-width="2.6"/><path d="${SY[k][2]}" transform="translate(-13 -13) scale(1.08)" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const cx = c => M + c * S + S / 2, cy = r => M + r * S + S / 2, sq = p => 'ABCDEFGH'[p.c] + (p.r + 1);
const NAMES = ['Pine Hollow Park', 'Silver Creek Park', 'Bluebird Valley', 'Cedar Lake Park', 'Fox Run Park', 'Eagle Point Park'];
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function makeMap(count) {
  const lake = { c: rnd(2, 5), r: 3 }, inLake = (c, r) => (c === lake.c || c === lake.c + 1) && r === lake.r, cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!inLake(c, r) && !(c === COLS - 1 && r === ROWS - 1)) cells.push({ c, r });
  const keys = shuffle(Object.keys(SY).filter(k => k !== 'boat')).slice(0, count - 1), items = [], used = new Set();
  const put = (k, p) => { items.push({ k, ...p }); used.add(sq(p)); };
  put('boat', pick([{ c: lake.c - 1, r: lake.r }, { c: lake.c, r: lake.r + 1 }]));
  const rep = keys.filter(k => ['camp', 'picnic', 'parking', 'food', 'info'].includes(k)).slice(0, 2);
  const bag = [...keys, ...rep.flatMap(k => Array(rnd(1, 3)).fill(k))], free = shuffle(cells.filter(p => !used.has(sq(p)))); bag.forEach((k, i) => put(k, free[i]));
  return { name: pick(NAMES), lake, items, used, roadR: 1, railC: lake.c > 3 ? 1 : 6, seed: rnd(1, 9999) };
}
function draw(m) {
  let s = m.seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, lx = cx(m.lake.c) + S / 2, ly = cy(m.lake.r);
  let bg = `<rect x="${M}" y="${M}" width="${COLS * S}" height="${ROWS * S}" fill="url(#lg-g)"/>`, tr = '';
  // forest: soft dark patches with trees
  const woods = [[R() * 2, 4 + R()], [5.5 + R() * 1.5, R() * 1.5], [3 + R() * 2, 5]];
  woods.forEach(([a, b]) => { const x = M + (a + .8) * S, y = M + (b + .5) * S; bg += `<ellipse cx="${x}" cy="${y}" rx="${S * 1.35}" ry="${S * .72}" fill="#7eae66" opacity=".75"/>`; for (let i = 0; i < 26; i++) { const t = R() * 6.28, q = Math.sqrt(R()); const px = x + Math.cos(t) * q * S * 1.2, py = y + Math.sin(t) * q * S * .6; if (px > M + 8 && py > M + 14 && px < W - 14 && py < H - 12) tr += `<path d="M${px.toFixed(0)} ${(py - 15).toFixed(0)}l8 17h-16z" fill="${i % 2 ? '#3f7a44' : '#4c8a4e'}"/>`; } });
  let mt = ''; for (let i = 0; i < 5; i++) { const x = M + 40 + i * 46 + R() * 14, y = M + 74 + R() * 26, h = 46 + R() * 26; mt += `<path d="M${x - h * .8} ${y}L${x} ${y - h}L${x + h * .8} ${y}z" fill="#b08d62"/><path d="M${x} ${y - h}L${x + h * .8} ${y}H${x + 4}z" fill="#8f6d47"/><path d="M${x - h * .22} ${y - h * .72}L${x} ${y - h}L${x + h * .22} ${y - h * .72}l-${h * .1} -3-${h * .12} 6-${h * .12} -6z" fill="#fffdf4"/>`; }
  const rx = cx(m.lake.c), river = `M${M + 110} ${M + 60}C${M + 160} ${M + 150} ${rx - 80} ${M + 110} ${rx - 20} ${ly - 74}S${rx} ${ly - 30} ${lx - 20} ${ly}`, ry = cy(m.roadR) + 32;
  const road = `M${M} ${ry + 10}C${M + 160} ${ry - 26} ${M + 300} ${ry + 34} ${M + 460} ${ry}S${M + 640} ${ry - 20} ${W - 6} ${ry + 14}`, tx = M + m.railC * S + S * .02, rail = `M${tx} ${M}C${tx + 26} ${M + 180} ${tx - 26} ${M + 340} ${tx} ${H - 6}`, trail = `M${lx + 100} ${ly + 10}C${lx + 160} ${ly + 80} ${lx - 60} ${ly + 80} ${lx - 170} ${ly + 128}`;
  const grid = Array.from({ length: COLS + 1 }, (_, i) => `M${M + i * S} ${M}v${ROWS * S}`).join('') + Array.from({ length: ROWS + 1 }, (_, i) => `M${M} ${M + i * S}h${COLS * S}`).join('');
  return `<svg class="lg-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Park map with letters across the top and numbers down the side"><defs><linearGradient id="lg-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9dd9a"/><stop offset="1" stop-color="#a8cb83"/></linearGradient><radialGradient id="lg-w"><stop offset="0" stop-color="#4c9fc9"/><stop offset="1" stop-color="#76bfde"/></radialGradient><clipPath id="lg-c"><rect x="${M}" y="${M}" width="${COLS * S}" height="${ROWS * S}"/></clipPath></defs>
    <rect width="${W}" height="${H}" rx="8" fill="#f7edd0"/><g clip-path="url(#lg-c)">${bg}${mt}<path d="${river}" fill="none" stroke="#e8f3df" stroke-width="15" stroke-linecap="round"/><path d="${river}" fill="none" stroke="#5aaed3" stroke-width="10" stroke-linecap="round"/>
    <path d="M${lx - 84} ${ly}c-4-40 50-40 84-36s86-6 84 34-54 40-84 36-80 8-84-34z" fill="url(#lg-w)" stroke="#f2ecc8" stroke-width="5"/><path d="M${lx - 40} ${ly - 8}q10-7 20 0t20 0M${lx} ${ly + 12}q10-7 20 0t20 0" stroke="#d8f0fa" stroke-width="2.5" fill="none"/>${tr}
    <path d="${trail}" fill="none" stroke="#fff8e0" stroke-width="6"/><path d="${trail}" fill="none" stroke="#a03c1e" stroke-width="3.5" stroke-dasharray="9 7"/>
    <path d="${rail}" fill="none" stroke="#2c2a28" stroke-width="4"/><path d="${rail}" fill="none" stroke="#2c2a28" stroke-width="15" stroke-dasharray="3 12"/>
    <path d="${road}" fill="none" stroke="#7a5a34" stroke-width="13"/><path d="${road}" fill="none" stroke="#f6c55a" stroke-width="8"/></g>
    <path d="${grid}" stroke="#4a3a1a" stroke-opacity=".3" stroke-width="1.2" fill="none"/>
    <g font-family="Nunito Sans,system-ui,sans-serif" font-weight="800" font-size="18" fill="#4a3412" text-anchor="middle">${[...'ABCDEFGH'].map((l, i) => `<text x="${cx(i)}" y="22">${l}</text>`).join('')}${Array.from({ length: ROWS }, (_, i) => `<text x="15" y="${cy(i) + 6}">${i + 1}</text>`).join('')}</g>
    ${m.items.map((it, i) => `<g class="lg-item" data-i="${i}">${symbol(it.k, cx(it.c), cy(it.r) - 4, 1.18)}<rect class="lg-hit" x="${cx(it.c) - S / 2}" y="${cy(it.r) - S / 2}" width="${S}" height="${S}" fill="transparent"/></g>`).join('')}
    <g transform="translate(${W - 44} ${H - 50})"><circle r="30" fill="#fff8e2" stroke="#8a6a2c" stroke-width="2"/><path d="M0-24l6 24-6 24-6-24z" fill="#4a3412"/><path d="M0-24l6 24h-12z" fill="#b3312c"/><text y="-33" text-anchor="middle" font-family="Nunito Sans,sans-serif" font-weight="900" font-size="15" fill="#4a3412">N</text></g></svg>`.replace(/(\d*\.\d)00\b/g, '$1');
}
const line = d => `<svg viewBox="0 0 44 22" aria-hidden="true">${d}</svg>`;
const LINES = [['Road', line('<path d="M2 11h40" stroke="#7a5a34" stroke-width="11"/><path d="M2 11h40" stroke="#f6c55a" stroke-width="7"/>')], ['Hiking trail', line('<path d="M2 11h40" stroke="#fff8e0" stroke-width="7"/><path d="M2 11h40" stroke="#a03c1e" stroke-width="4" stroke-dasharray="8 5"/>')], ['Railroad', line('<path d="M2 11h40" stroke="#2c2a28" stroke-width="3"/><path d="M4 11h38" stroke="#2c2a28" stroke-width="13" stroke-dasharray="3 7"/>')], ['River or lake', line('<rect x="2" y="3" width="40" height="16" rx="6" fill="#5aaed3"/>')], ['Mountains', line('<path d="M6 20L18 3l8 11 5-6 10 12z" fill="#a37d50"/>')], ['Forest', line('<path d="M8 19l7-15 7 15zM22 19l7-15 7 15z" fill="#3f7a44"/>')]];

export default {
  intro: 'Every map has a secret code. The legend is the key that unlocks it. Match the little pictures to what they mean, and you can read any map.',
  howTo: ['Look at the question.', 'Find the picture or color in the legend.', 'Find it on the map and answer.'],
  levels: { easy: 'Symbols, colors and counting.', medium: 'Add map squares and directions.', hard: 'Follow steps across the map and measure distance.' },
  continent: false,
  passText: 'Get at least 8 of 10 right on Medium or Hard.',
  async load() { return {}; },
  async play(ctx) {
    const lvl = ctx.level; let m, good = 0; const count = { easy: 6, medium: 8, hard: 10 }[lvl];
    const plan = { easy: ['tap', 'sym', 'count', 'line', 'tap', 'count', 'tap', 'line', 'sym', 'count'], medium: ['tap', 'square', 'count', 'dir', 'line', 'square', 'tap', 'dir', 'count', 'square'], hard: ['square', 'walk', 'dist', 'dir', 'walk', 'count', 'dist', 'walk', 'dir', 'walk'] }[lvl];
    ctx.stage.innerHTML = `<div class="lg"><div class="ac-panel lg-ask"><p class="ac-q-prompt" aria-live="polite"></p><div id="lg-big"></div></div><div class="lg-map"></div><aside class="lg-legend"><h2></h2><h3>Legend</h3><ul></ul><p class="lg-scale"><i></i>1 square = 1 kilometer (km)</p></aside><div class="lg-ans"><div id="lg-q"></div><div class="ac-fb-slot"></div></div></div>`;
    const $ = s => ctx.stage.querySelector(s), ask = $('.ac-q-prompt'), big = $('#lg-big'), qBox = $('#lg-q'), mapEl = $('.lg-map');
    const nm = k => SY[k][0], low = k => ({ info: 'information sign', food: 'food stop' })[k] || nm(k).toLowerCase(), an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
    const newMap = () => { m = makeMap(count); mapEl.innerHTML = draw(m); $('.lg-legend h2').textContent = m.name; $('.lg-legend ul').innerHTML = [...new Set(m.items.map(i => i.k))].map(k => `<li><svg viewBox="-22 -22 44 46" aria-hidden="true">${symbol(k)}</svg>${nm(k)}</li>`).join('') + LINES.map(l => `<li>${l[1]}${l[0]}</li>`).join(''); };
    for (let i = 0; i < ROUNDS; i++) {
      if (i % 5 === 0) newMap();
      ctx.progress(i, ROUNDS); qBox.innerHTML = big.innerHTML = ''; mapEl.querySelectorAll('.is-lit').forEach(e => e.classList.remove('is-lit'));
      const by = {}; m.items.forEach(it => (by[it.k] ||= []).push(it)); const singles = m.items.filter(it => by[it.k].length === 1), kinds = Object.keys(by);
      let type = plan[i], prompt, opts, truth, why, light = [], r;
      const names = (t, n = 4) => shuffle([t, ...sample(kinds.filter(k => k !== t), n - 1)]).map(k => ({ value: k, html: esc(nm(k)) }));
      if (type === 'walk') {
        const c = []; m.items.forEach(b => singles.forEach(a => { const dx = b.c - a.c, dy = b.r - a.r; if (a !== b && dx && dy && Math.abs(dx) <= 4 && Math.abs(dy) <= 3) c.push([a, b, dx, dy]); }));
        if (c.length) { const [a, b, dx, dy] = pick(c), w = n => `${n} square${n === 1 ? '' : 's'}`; truth = b.k; prompt = `Start at the ${low(a.k)}. Go ${w(Math.abs(dx))} ${dx > 0 ? 'east' : 'west'}, then ${w(Math.abs(dy))} ${dy > 0 ? 'south' : 'north'}. What do you find?`; opts = names(b.k); why = `The ${low(a.k)} is in ${sq(a)}. Those steps take you to ${sq(b)}, ${an(low(b.k))}.`; light = [a, b]; } else type = 'square';
      }
      if (type === 'dist') {
        const c = []; singles.forEach(a => singles.forEach(b => { if (a !== b && ((a.r === b.r) !== (a.c === b.c)) && Math.abs(a.c - b.c) + Math.abs(a.r - b.r) > 1) c.push([a, b]); }));
        if (c.length) { const [a, b] = pick(c), d = Math.abs(a.c - b.c) + Math.abs(a.r - b.r); truth = d; prompt = `In a straight line, how far is it from the ${low(a.k)} to the ${low(b.k)}?`; opts = shuffle([d, ...sample([1, 2, 3, 4, 5, 6, 7].filter(x => x !== d && Math.abs(x - d) < 4), 3)]).map(v => ({ value: v, html: v + ' km' })); why = `Count the squares from ${sq(a)} to ${sq(b)}: ${d}. Each square is 1 km, so it is ${d} km.`; light = [a, b]; } else type = 'dir';
      }
      if (type === 'dir') {
        const c = []; singles.forEach(a => singles.forEach(b => { const dx = b.c - a.c, dy = b.r - a.r; if (a !== b && (dx === 0 || dy === 0 || (lvl === 'hard' && Math.abs(dx) === Math.abs(dy)))) c.push([a, b, (dy < 0 ? 'North' : dy > 0 ? 'South' : '') + (dx > 0 ? (dy ? 'east' : 'East') : dx < 0 ? (dy ? 'west' : 'West') : '')]); }));
        if (c.length) { const [a, b, d] = pick(c); truth = d; prompt = `You are at the ${low(a.k)}. Which way is the ${low(b.k)}?`; const all = ['North', 'South', 'East', 'West']; opts = (all.includes(d) ? all : shuffle(['Northeast', 'Northwest', 'Southeast', 'Southwest'])).map(v => ({ value: v, html: v })); why = `Go from ${sq(a)} to ${sq(b)}. The compass shows that is ${d.toLowerCase()}.`; light = [a, b]; } else type = 'square';
      }
      if (type === 'square') { const a = pick(m.items); truth = a.k; prompt = `What is in square ${sq(a)}?`; opts = names(a.k); why = `Find ${sq(a)[0]} at the top and ${a.r + 1} on the side. They meet at the ${low(a.k)}.`; light = [a]; }
      if (type === 'sym') { const k = pick(kinds); truth = k; prompt = 'What does this symbol mean?'; big.innerHTML = `<svg class="lg-bigsym" viewBox="-22 -22 44 46" role="img" aria-label="A map symbol">${symbol(k)}</svg>`; opts = names(k); why = `The legend shows this picture next to “${nm(k)}.”`; light = by[k]; }
      if (type === 'count') { const k = pick(i % 2 ? kinds : kinds.filter(x => by[x].length > 1).concat(kinds.slice(0, 1))), n = by[k].length; truth = n; prompt = `How many ${low(k)} symbols are on the map?`; opts = [1, 2, 3, 4].map(v => ({ value: v, html: String(v) })); why = `The map shows ${n}, in ${by[k].map(sq).join(', ')}.`; light = by[k]; }
      if (type === 'line') { const l = pick(LINES.slice(0, 4)); truth = l[0]; prompt = 'What does this line or color show?'; big.innerHTML = `<span class="lg-bigline">${l[1]}</span>`; opts = shuffle([l[0], ...sample(LINES.map(x => x[0]).filter(x => x !== l[0]), 3)]).map(v => ({ value: v, html: v })); why = `The legend says it is: ${l[0].toLowerCase()}.`; }
      if (type === 'tap') {
        const a = pick(singles), k = a.k; prompt = `Tap the ${low(k)} on the map.`; ask.textContent = prompt; ctx.say(prompt); mapEl.classList.add('is-tap'); const els = [...mapEl.querySelectorAll('.lg-item')];
        els.forEach((e, j) => { e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', `Symbol in square ${sq(m.items[j])}: ${nm(m.items[j].k)}`); });
        const hit = await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); els.forEach((e, j) => { e.onclick = () => res(m.items[j]); e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); res(m.items[j]); } }; }); });
        els.forEach(e => { e.onclick = e.onkeydown = null; e.removeAttribute('tabindex'); e.removeAttribute('role'); }); mapEl.classList.remove('is-tap'); r = { ok: hit.k === k }; why = `${r.ok ? '' : `You tapped the ${low(hit.k)}. `}The ${low(k)} is in ${sq(a)}.`; light = [a];
      } else { ask.textContent = prompt; ctx.say(prompt); r = await askChoice(ctx, qBox, opts, truth); }
      light.forEach(a => mapEl.querySelector(`[data-i="${m.items.indexOf(a)}"]`).classList.add('is-lit'));
      if (r.ok) { good++; ctx.hit(100); } else ctx.miss(0, `<b>${esc(prompt)}</b> ${esc(why)}`);
      await ctx.feedback({ ok: r.ok, title: r.ok ? 'You read it right!' : 'Check the legend', html: `<p>${esc(why)}</p>`, next: i === ROUNDS - 1 ? 'See results' : 'Next' });
    }
    ctx.progress(1, 1, 'Done');
    return { max: ctx.maxFor(ROUNDS), accuracy: good / ROUNDS, pass: good >= 8, summary: `${good} of ${ROUNDS} right`, headline: good >= 8 ? 'Code cracked!' : 'Map reading complete', note: 'The parks in this game are made up.' };
  }
};
