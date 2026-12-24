// Treasure Grid — read and use latitude and longitude on a map with grid lines.
import { loadGeo, askChoice, shuffle, pick, esc, clamp, Sound, QUIT } from '../academy.js?v=3';
import { wrapLon } from '../../js/geo.js';
import { PinMap } from '../map.js?v=3';

const ROUNDS = 10, STEP = { easy: 30, medium: 15, hard: 5 };
const la = v => v === 0 ? '0°' : `${Math.abs(v)}°${v > 0 ? 'N' : 'S'}`, lo = v => v === 0 ? '0°' : `${Math.abs(v)}°${v > 0 ? 'E' : 'W'}`;
export const coord = p => `${la(p.lat)}, ${lo(p.lon)}`;
const BOXES = [[-150, -45, -30, 45], [-75, -45, 45, 45], [-15, -45, 105, 45], [60, -45, 180, 45], [-30, 0, 90, 75]];

export default {
  intro: 'Captain! Old maps mark treasure with two numbers. The first tells you how far north or south. The second tells you how far east or west.',
  howTo: ['Read the first number: go up for N, down for S.', 'Read the second number: go right for E, left for W.', 'Tap where the two lines meet, then press “Lock in”.'],
  levels: { easy: 'Big squares: every 30 degrees. Your pin tells you where it is.', medium: 'Smaller squares: every 15 degrees.', hard: 'Some places are between the lines.' },
  continent: false,
  passText: 'Get at least 8 of 10 right on Medium or Hard.',
  async load() { return { geo: (await loadGeo()).countries.filter(c => c.p && c.p.length && c.bb) }; },
  async play(ctx) {
    const lvl = ctx.level, st = STEP[lvl];
    ctx.stage.innerHTML = `<div class="ac-pin"><div class="ac-pin-bar ac-panel"><div class="ac-pin-target" aria-live="polite"></div>
      <div class="ac-pin-actions"><button type="button" class="ac-btn ac-btn-ghost" id="tg-c">Drop pin at crosshair</button><button type="button" class="ac-btn" id="tg-l" disabled>Lock in<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg></button></div></div>
      <div class="ac-map" id="tg-map"></div><div id="tg-q"></div><div class="ac-fb-slot"></div></div>`;
    const $ = s => ctx.stage.querySelector(s), tgt = $('.ac-pin-target'), lock = $('#tg-l'), cen = $('#tg-c'), qBox = $('#tg-q');
    let live = false, guess = null;
    const map = new PinMap($('#tg-map'), ctx.data.geo, { region: 'world', faint: true, onPick: ll => {
      if (!live) return; const lat = clamp(Math.round(ll.lat / st) * st, -75, 75), lon = Math.round(ll.lon / st) * st;
      guess = { lat, lon }; map.marks.guess = guess; map.draw(); lock.disabled = false; Sound.play('tap');
      const t = $('#tg-now'); if (t) t.textContent = `Your pin: ${coord({ lat, lon: wrapLon(lon) })}`; ctx.say('Pin dropped. Press Lock in when you are ready.');
    } });
    ctx.onCleanup(() => map.destroy());
    cen.addEventListener('click', () => map.opts.onPick(map.toLL(map.w / 2, map.h / 2)));
    const kinds = shuffle(Array.from({ length: ROUNDS }, (_, i) => i % 5 < 3 ? 'sail' : 'read')); let good = 0; const used = new Set();
    for (let i = 0; i < ROUNDS; i++) {
      const box = lvl === 'easy' ? [-180, -75, 180, 80] : pick(BOXES); let t;
      do { const r = (a, b) => Math.ceil(a / st) * st + st * Math.floor(Math.random() * (Math.floor(b / st) - Math.ceil(a / st) + 1)); t = { lat: r(box[1] + 8, box[3] - 8), lon: r(box[0] + 10, box[2] - 10) }; }
      while (used.has(coord(t)) || (i < 7 && (!t.lat || !t.lon)) || Math.abs(t.lat) === Math.abs(t.lon) || (lvl === 'hard' && t.lat % 15 === 0 && t.lon % 15 === 0));
      used.add(coord(t)); ctx.progress(i, ROUNDS); map.opts.box = box; map.marks = { grid: true }; map.home(); guess = null; lock.disabled = true; qBox.innerHTML = '';
      const sail = kinds[i] === 'sail'; cen.hidden = lock.hidden = !sail; let ok, half = false, note = '';
      if (sail) {
        tgt.innerHTML = `<span class="ac-chip">Find</span><b>${coord(t)}</b>${lvl === 'easy' ? '<small id="tg-now">Tap where the lines meet.</small>' : ''}`; ctx.say(`Find ${coord(t)}.`); live = true;
        await new Promise((res, rej) => { ctx.onQuit(() => rej(QUIT)); lock.onclick = () => guess && res(); }); live = false; lock.disabled = true;
        const g = { lat: guess.lat, lon: wrapLon(guess.lon) }, a = g.lat === t.lat, b = g.lon === t.lon; ok = a && b; half = !ok && (a || b);
        note = ok ? '' : a ? `You had the north–south number right. Your pin was at ${coord(g)}.` : b ? `You had the east–west number right. Your pin was at ${coord(g)}.` : `Your pin was at ${coord(g)}.`;
        map.marks.guess = guess; map.marks.truth = t; map.marks.label = coord(t); map.draw();
      } else {
        tgt.innerHTML = '<span class="ac-chip ac-chip-capital">Read</span><b>Where is the gold dot?</b>'; map.marks.dots = [{ ...t, r: 10, color: '#ffc93c' }]; map.draw();
        const set = new Map([[coord(t), t]]); for (const o of shuffle([{ lat: -t.lat, lon: t.lon }, { lat: t.lat, lon: -t.lon }, { lat: t.lat + st, lon: t.lon }, { lat: t.lat, lon: t.lon + st }, { lat: -t.lat, lon: -t.lon }])) if (set.size < 4 && Math.abs(o.lat) <= 85 && Math.abs(o.lon) <= 180) set.set(coord(o), o);
        const r = await askChoice(ctx, qBox, shuffle([...set.keys()]).map(v => ({ value: v, html: v })), coord(t)); ok = r.ok; note = ok ? '' : `You chose ${r.value}.`;
      }
      if (ok) { good++; ctx.hit(100); } else ctx.miss(half ? 50 : 0, `<b>${coord(t)}</b>: ${t.lat ? la(t.lat) + ' is ' + Math.abs(t.lat) + '° ' + (t.lat > 0 ? 'north' : 'south') + ' of the Equator' : 'on the Equator'}`);
      await ctx.feedback({ ok: ok ? true : half ? null : false, title: ok ? 'Treasure found!' : half ? 'Half right!' : 'Not quite', html: `<p>${esc(note)} ${t.lat === 0 ? '0° is the Equator.' : `${la(t.lat)} means ${Math.abs(t.lat)} degrees ${t.lat > 0 ? 'north (up)' : 'south (down)'} from the Equator.`} ${t.lon === 0 ? '0° is the Prime Meridian.' : `${lo(t.lon)} means ${Math.abs(t.lon)} degrees ${t.lon > 0 ? 'east (right)' : 'west (left)'} from the Prime Meridian.`}</p>`, next: i === ROUNDS - 1 ? 'See results' : 'Next' });
    }
    ctx.progress(1, 1, 'Done');
    return { max: ctx.maxFor(ROUNDS), accuracy: good / ROUNDS, pass: good >= 8, summary: `${good} of ${ROUNDS} right`, headline: good >= 8 ? 'Master of the grid!' : 'Voyage complete' };
  }
};
