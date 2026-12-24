// Country Finder challenge: find the countries of one continent on the globe.
// 10 rounds, pass with 7 or more. Only a pass records a passport stamp.
import { esc } from './panel.js';
import { bearing, compassWord } from './geo.js';

const MAX_ROUNDS = 10;
export const REGIONS = {
  'africa':        { name: 'Africa',        cont: 'Africa',        view: { lat: 2, lon: 18, dist: 2.9 },  icon: 'M56 122l18-26 10 12 16-30 14 22 8-10 22 32z' },
  'asia':          { name: 'Asia',          cont: 'Asia',          view: { lat: 30, lon: 88, dist: 3.1 }, icon: 'M50 124l22-34 12 14 18-38 16 26 10-12 22 44z' },
  'europe':        { name: 'Europe',        cont: 'Europe',        view: { lat: 51, lon: 14, dist: 2.05 }, icon: 'M60 126h80M66 126V96h68v30M72 96l28-24 28 24M92 126v-16h16v16' },
  'north-america': { name: 'North America', cont: 'North America', view: { lat: 33, lon: -96, dist: 2.9 }, icon: 'M56 122l18-26 10 12 16-30 14 22 8-10 22 32z' },
  'south-america': { name: 'South America', cont: 'South America', view: { lat: -21, lon: -61, dist: 2.85 }, icon: 'M56 122l18-26 10 12 16-30 14 22 8-10 22 32z' },
  'oceania':       { name: 'Oceania',       cont: 'Oceania',       view: { lat: -16, lon: 152, dist: 2.9 }, icon: 'M52 118c14-10 26 10 40 0s26 10 40 0 M60 104c10-8 20 8 30 0' }
};
export const LEVELS = {
  explorer:     { name: 'Explorer',     tries: 3, hint: true,  desc: 'See the name and flag. Three tries, with direction hints.' },
  investigator: { name: 'Investigator', tries: 2, hint: true,  desc: 'See the name only. Two tries.' },
  researcher:   { name: 'Researcher',   tries: 1, hint: false, desc: 'Get a capital city or a flag instead of the name. One try.' }
};
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function stampSVG(dateText, region = 'south-america') {
  const R = REGIONS[region] || REGIONS['south-america'], title = R.name.toUpperCase();
  return `<svg class="we-stamp" viewBox="0 0 200 200" role="img" aria-label="Passport stamp: ${esc(R.name)} Country Finder">
  <defs><path id="we-st-top" d="M30 100a70 70 0 0 1 140 0"/><path id="we-st-bot" d="M20 100a80 80 0 0 0 160 0"/></defs>
  <g fill="none" stroke="#e9c46f" stroke-width="3"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="84" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="100" cy="100" r="56" stroke-width="2"/></g>
  <text font-family="Georgia,serif" font-size="${title.length > 12 ? 13 : 15}" font-weight="700" fill="#f6dc9a" letter-spacing="3"><textPath href="#we-st-top" startOffset="50%" text-anchor="middle">${esc(title)}</textPath></text>
  <text font-family="Georgia,serif" font-size="10.5" font-weight="700" fill="#f6dc9a" letter-spacing="1.2"><textPath href="#we-st-bot" startOffset="50%" text-anchor="middle">COUNTRY FINDER · ${esc(dateText)}</textPath></text>
  <path d="${R.icon}" fill="${/z$/.test(R.icon) ? '#e9c46f' : 'none'}" stroke="#e9c46f" stroke-width="3" stroke-linejoin="round" opacity=".9"/>
  <path d="M100 52l4 14 14 4-14 4-4 14-4-14-14-4 14-4z" fill="#f6dc9a"/>
  <path d="M60 136h80" stroke="#e9c46f" stroke-width="2"/></svg>`;
}

export class CountryFinder {
  constructor(app) { this.app = app; this.el = app.el.hud; this.active = false; }
  open() {
    this.active = true; this.state = 'menu'; this.app.setMode('finder');
    const lvl = this.app.settings().difficulty;
    this.el.hidden = false;
    const reg = this.region || this.app.guessRegion();
    this.region = reg; const R = REGIONS[reg], n = this.pool(reg).length, rounds = Math.min(MAX_ROUNDS, n), pass = Math.ceil(rounds * 0.7);
    const got = id => window.ExplorerPassport && window.ExplorerPassport.hasAward(`world.${id}.country-finder`);
    this.el.innerHTML = `<h2 id="we-hud-h">Country Finder · ${esc(R.name)}</h2>
      <div class="regions" role="group" aria-label="Choose a continent">${Object.entries(REGIONS).map(([k, v]) => `<button type="button" data-region="${k}" aria-pressed="${k === reg}">${esc(v.name)}${got(k) ? ' <span aria-label="stamp earned">✓</span>' : ''}</button>`).join('')}</div>
      <p class="ask" style="font-size:20px">Find ${rounds} countries in ${esc(R.name)}. Get ${pass} right to earn a passport stamp.</p>
      <div class="levels">${Object.entries(LEVELS).map(([k, v]) => `<button type="button" data-level="${k}" ${k === lvl ? 'aria-describedby="we-lvl-now"' : ''}><strong>${v.name}${k === lvl ? ' <small id="we-lvl-now" style="font-size:12px;color:#c9c2a8">(your reading level)</small>' : ''}</strong><span>${v.desc}</span></button>`).join('')}</div>
      <p class="we-note">Tip: you can also turn the globe with the arrow keys and press Enter to choose the country in the middle of the screen.</p>
      <div class="row"><button type="button" class="we-btn ghost" data-fx="quit">Not now</button></div>`;
    if (!this.el.contains(document.activeElement)) this.el.querySelector('[data-level]').focus();
    this.app.overlayState.focusSet = new Set(this.app.profiles.filter(c => c.cont === R.cont).map(c => c.id));
    this.app.redrawOverlay();
    this.regionView();
  }
  pool(reg) { const R = REGIONS[reg]; return this.app.profiles.filter(c => c.kind === 'country' && c.cont === R.cont && this.app.areaById.has(c.id)); }
  regionView(quick) { const v = REGIONS[this.region].view; this.app.flyToView(v, quick); }
  start(level) {
    this.level = level; this.cfg = LEVELS[level];
    const pool = this.pool(this.region);
    this.rounds = Math.min(MAX_ROUNDS, pool.length); this.pass = Math.ceil(this.rounds * 0.7);
    this.queue = shuffle(pool).slice(0, this.rounds);
    this.results = []; this.round = 0; this.app.overlayState.marks = new Map(); this.state = 'play';
    this.app.select(null);
    this.app.sound.play('start');
    this.next();
  }
  get target() { return this.queue[this.round]; }
  prompt(c) {
    if (this.level === 'researcher') {
      const useFlag = this.round % 2 === 1;
      if (useFlag) return { html: `Find the country with this flag<br><img src="assets/flags/${esc(c.flag)}" alt="${esc(c.flagAlt)}" style="height:54px;border-radius:5px;margin-top:6px;box-shadow:0 0 0 1px rgba(255,255,255,.3)">`, text: 'Find the country with this flag: ' + c.flagAlt };
      const caps = c.capitals.map(k => k.name).join(' and ');
      return { html: `Which country’s capital ${c.capitals.length > 1 ? 'cities are' : 'is'} <span style="color:#f6dc9a">${esc(caps)}</span>?`, text: `Which country's capital is ${caps}?` };
    }
    const flag = this.level === 'explorer' ? ` <img src="assets/flags/${esc(c.flag)}" alt="" style="height:26px;vertical-align:-4px;border-radius:3px;margin-left:6px">` : '';
    return { html: `Find <span style="color:#f6dc9a">${esc(c.name)}</span>${flag}`, text: `Find ${c.name}` };
  }
  next() {
    this.tries = 0; this.picked = new Set();
    const c = this.target, p = this.prompt(c);
    this.render(p.html, '', '');
    this.app.announce(`Round ${this.round + 1} of ${this.rounds}. ${p.text}.`);
  }
  dots() {
    return `<div class="dots" aria-hidden="true">${Array.from({ length: this.rounds }, (_, i) =>
      `<i class="${this.results[i] === true ? 'good' : this.results[i] === false ? 'bad' : ''} ${i === this.round && this.state === 'play' ? 'now' : ''}"></i>`).join('')}</div>`;
  }
  render(ask, fb, fbClass, extra = '') {
    const score = this.results.filter(Boolean).length;
    this.el.innerHTML = `<h2 id="we-hud-h">Country Finder · ${this.cfg.name}</h2><p class="ask">${ask}</p>${this.dots()}
      <div class="meta"><span>Round ${Math.min(this.round + 1, this.rounds)} of ${this.rounds}</span><span>Score ${score}</span><span>${this.cfg.tries - this.tries} ${this.cfg.tries - this.tries === 1 ? 'try' : 'tries'} left</span></div>
      <p class="feedback ${fbClass}" role="status">${fb}</p>${extra}
      <div class="row"><button type="button" class="we-btn ghost" data-fx="quit">Quit</button></div>`;
  }
  /** Called when the student taps/clicks/enters a country during play. */
  pick(c) {
    if (!this.active || this.state !== 'play' || this.waiting) return;
    if (!c) { this.app.toast('Tap on a country'); return; }
    const R = REGIONS[this.region], prof = this.app.profById.get(c.id);
    if (!prof || prof.cont !== R.cont || prof.kind !== 'country') { this.feedback(`That is ${c.name}, which is ${prof && prof.cont === R.cont ? 'not one of the countries in this game' : `outside ${R.name}`}.`, 'bad'); this.app.sound.play('miss'); return; }
    if (this.picked.has(c.id) && c.id !== this.target.id) { this.app.toast(`You already tried ${c.name}`); return; }
    const t = this.target; this.tries++; this.picked.add(c.id);
    if (c.id === t.id) {
      this.app.overlayState.marks.set(t.id, 'good'); this.app.redrawOverlay(); this.app.sound.play('good');
      this.results[this.round] = true;
      this.after(`Yes! That is ${t.name}.`, 'good');
      return;
    }
    this.app.overlayState.marks.set(c.id, 'try'); this.app.redrawOverlay(); this.app.sound.play('miss');
    const name = c.name;
    if (this.tries >= this.cfg.tries) {
      this.results[this.round] = false;
      this.app.overlayState.marks.set(t.id, 'reveal'); this.app.redrawOverlay();
      this.after(`That was ${name}. ${t.name} is shown in gold.`, 'bad', true);
      return;
    }
    let msg = `That is ${name}. Try again.`;
    if (this.cfg.hint) {
      const area = this.app.areaById.get(c.id), ta = this.app.areaById.get(t.id);
      if (area && ta) { const from = { lat: area.ly, lon: area.lx }, to = { lat: ta.ly, lon: ta.lx };
        msg = `That is ${name}. Look ${compassWord(bearing(from, to))} of it.`; }
    }
    this.feedback(msg, 'bad');
  }
  feedback(msg, cls) {
    const fb = this.el.querySelector('.feedback'); if (fb) { fb.textContent = msg; fb.className = 'feedback ' + cls; }
    const meta = this.el.querySelectorAll('.meta span')[2]; if (meta) { const l = this.cfg.tries - this.tries; meta.textContent = `${l} ${l === 1 ? 'try' : 'tries'} left`; }
    this.app.announce(msg);
  }
  after(msg, cls, reveal) {
    this.waiting = true;
    const t = this.target;
    if (reveal) this.app.flyToArea(this.app.areaById.get(t.id), { keepDist: true });
    const last = this.round === this.rounds - 1;
    this.render(this.el.querySelector('.ask').innerHTML, msg, cls, `<div class="row"><button type="button" class="we-btn" data-fx="next">${last ? 'See results' : 'Next country →'}</button></div>`);
    this.app.announce(msg);
    this.el.querySelector('[data-fx=next]').focus({ preventScroll: true });
  }
  advance() {
    this.waiting = false;
    if (this.round < this.rounds - 1) { this.round++; this.next(); this.regionView(true); return; }
    this.finish();
  }
  finish() {
    this.state = 'done';
    const score = this.results.filter(Boolean).length, passed = score >= this.pass;
    let award = '';
    if (passed && window.ExplorerPassport) {
      const r = window.ExplorerPassport.complete({ v: 1, dept: 'world', activity: 'country-finder', mission: this.region, difficulty: this.level,
        condition: `Found ${this.pass}+ of ${this.rounds} countries`, score, max: this.rounds, awards: [`world.${this.region}.country-finder`] });
      const date = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
      if (r.status === 'earned' || r.newAwards.length) award = `${stampSVG(date, this.region)}<p>New passport stamp: <strong>${esc(REGIONS[this.region].name)} Country Finder</strong>.${r.saved ? '' : ' (This browser could not save it.)'} <a href="../passport/index.html#passport-map">See it in your passport →</a></p>`;
      else if (r.status === 'already') award = `<p>You already have this stamp. Your best score is saved.</p>`;
      this.app.sound.play('stamp');
    }
    const missed = this.queue.filter((c, i) => !this.results[i]).map(c => c.name);
    this.el.innerHTML = `<h2 id="we-hud-h">Country Finder · ${this.cfg.name}</h2>
      <p class="ask">${passed ? 'Great exploring!' : 'Good practice!'} You found ${score} of ${this.rounds}.</p>${this.dots()}
      ${award}${!passed ? `<p>Find ${this.pass} or more to earn the stamp. You can try again as many times as you like.</p>` : ''}
      ${missed.length ? `<p class="we-note" style="color:inherit">Countries to review: ${missed.map(esc).join(', ')}.</p>` : ''}
      <div class="row"><button type="button" class="we-btn" data-fx="again">Play again</button><button type="button" class="we-btn ghost" data-fx="menu">Change level</button><button type="button" class="we-btn ghost" data-fx="quit">Done</button></div>`;
    this.app.announce(`You found ${score} of ${this.rounds}. ${passed ? 'You earned the stamp.' : ''}`);
    this.el.querySelector('[data-fx=again]').focus({ preventScroll: true });
  }
  close() {
    this.active = false; this.waiting = false; this.el.hidden = true; this.el.innerHTML = '';
    this.app.overlayState.marks = null; this.app.overlayState.focusSet = null; this.app.redrawOverlay(); this.app.setMode('explore');
  }
  click(e) {
    const rg = e.target.closest('[data-region]'); if (rg) { this.region = rg.dataset.region; this.open(); const b = this.el.querySelector(`[data-region="${this.region}"]`); b && b.focus(); return; }
    const lv = e.target.closest('[data-level]'); if (lv) return this.start(lv.dataset.level);
    const fx = e.target.closest('[data-fx]'); if (!fx) return;
    ({ quit: () => this.close(), next: () => this.advance(), again: () => this.start(this.level), menu: () => this.open() })[fx.dataset.fx]?.();
  }
}
