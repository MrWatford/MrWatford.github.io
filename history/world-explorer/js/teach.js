// Teaching tools for the globe: full screen, presentation view, study cards, class links (assignments), true size and the guided tour.
import { esc } from './panel.js';
import { TrueSize } from './truesize.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CONTS = [['africa', 'Africa'], ['asia', 'Asia'], ['europe', 'Europe'], ['north-america', 'North America'], ['oceania', 'Oceania'], ['south-america', 'South America']];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

// Ready-made tasks. A class link only carries the task's short name, so a link can never put someone else's words on this page.
export const TASKS = {
  look: ['Look around', p => `Look closely at ${p}. Write down two things you notice.`],
  capital: ['Capital', p => `Find the capital of ${p}. What land or water is it near?`],
  neighbors: ['Neighbors', p => `Which countries touch ${p}? If none do, what water is around it?`],
  land: ['Land and water', p => `Name one landform and one body of water in or near ${p}.`],
  climate: ['Climate', p => `What climate zones does ${p} have? Point at the map to find out.`, { theme: 'climate' }],
  biome: ['Biomes', p => `What biomes does ${p} have? What grows there?`, { theme: 'biomes' }],
  people: ['People', p => `How many people live in ${p}? Is it crowded or not crowded?`, { theme: 'density' }],
  distance: ['Distance', p => `Use Measure to find how far ${p} is from Mobile, Alabama.`],
  quiz: ['Read and quiz', p => `Read about ${p}. Then answer the questions in Words & Quiz.`]
};
const SHOW = ['features', 'water', 'grid', 'heritage', 'expeditions', 'currents', 'history'];
const THEMES = ['climate', 'biomes', 'density', 'timezones', 'ocean'];

const TOUR = [
  ['Welcome to World Explorer! This is a real picture of Earth, made from NASA satellite photos.', null, a => a.homeView(true)],
  ['Drag the globe to turn it. Give it a try!', '.we-canvas', null],
  ['Use the plus and minus buttons to zoom in and out. You can also scroll or pinch.', '[data-move=in]', null],
  ['Click any country to read about it. This is Peru.', '.we-panel', a => a.select(a.areaById.get('peru'), { fly: true, tab: 'overview' })],
  ['Looking for one place? Type its name here.', '#we-search', a => a.select(null)],
  ['Layers change the map. You can see climates, time zones, ocean currents and more.', '[data-tool=layers]', null],
  ['Measure finds the distance between two places. Travel flies you there.', '[data-tool=travel]', null],
  ['Challenge is a map game. Play it to earn passport stamps. Have fun exploring!', '[data-tool=finder]', null]
];

export class Teach {
  constructor(app) {
    this.app = app; this.size = new TrueSize(app); this.presenting = false; this.study = null; this.task = null; this.st = app.el.stage;
    const mk = (cls, label, tag = 'section') => { const d = document.createElement(tag); d.className = cls; d.hidden = true; if (label) d.setAttribute('aria-label', label); this.st.appendChild(d); return d; };
    this.now = mk('we-now', 'Place on the screen'); this.strip = mk('we-strip', 'Presentation controls'); this.card = mk('we-study', 'Study cards');
    this.taskEl = mk('we-task', 'Class task'); this.link = mk('we-share', 'Make a class link'); this.guide = mk('we-guide', 'Guided tour');
    this.now.setAttribute('aria-live', 'polite');
    this.printBox = document.createElement('div'); this.printBox.className = 'we-print'; document.body.appendChild(this.printBox);
    this.bind();
  }
  bind() {
    $('#we-teach').addEventListener('click', e => { const b = e.target.closest('[data-teach]'); if (!b) return; this.app.closePops();
      ({ present: () => this.present(true), study: () => this.studyOpen(), link: () => this.linkOpen(), size: () => this.size.open(this.app.selected && this.app.profById.has(this.app.selected.id) ? this.app.selected.id : null), tour: () => this.tour(0) })[b.dataset.teach](); });
    const fs = $('[data-move=full]'); if (!document.fullscreenEnabled) fs.hidden = true;
    fs.addEventListener('click', () => this.full());
    document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; fs.setAttribute('aria-pressed', on); fs.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); this.head(); this.drawStrip(); });
    this.strip.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) this.stripAct(b.dataset.p, b); });
    this.now.addEventListener('click', e => { if (e.target.closest('[data-more]')) { this.more = true; this.app.openPanel(); this.now.hidden = true; } });
    this.card.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) this.studyAct(b.dataset.s, b); });
    this.taskEl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) this.taskAct(b.dataset.t); });
    this.link.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) this.linkAct(b.dataset.l, b); });
    this.link.addEventListener('change', () => this.linkDraw());
    this.guide.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) this.tourAct(b.dataset.g); });
  }
  full() { if (document.fullscreenElement) document.exitFullscreen(); else $('#we-main').requestFullscreen().catch(() => this.app.toast('Full screen is not available here')); }
  head() { requestAnimationFrame(() => { dispatchEvent(new Event('resize')); this.app.labelDirty = true; }); }
  /** Esc: closes the newest thing first. Returns true if it closed something. */
  esc() {
    if (this.size.close()) return true;
    if (!this.guide.hidden) { this.tourEnd(); return true; }
    if (!this.link.hidden) { this.link.hidden = true; return true; }
    if (this.study) { this.studyEnd(); return true; }
    if (this.presenting && this.app.el.panel.hidden) { this.present(false); return true; }
    return false;
  }
  frame(dt) { if (this.spin && !this.app.view.anim) { const v = this.app.view.view(); this.app.view.setView(v.lat, v.lon + dt * 0.0045, v.dist); } }

  // ---------- presentation view ----------
  present(on) {
    const a = this.app; if (on === this.presenting) return; this.presenting = on; this.more = false; this.spin = false;
    if (on) { if (a.finder.active) { a.finder.close(); $('[data-tool=finder]').setAttribute('aria-pressed', 'false'); } a.setTool(null); this.studyEnd(); a.closePops(); }
    a.el.app.dataset.present = on ? 'on' : 'off'; document.documentElement.classList.toggle('we-presenting', on);
    this.strip.hidden = !on; a.labels.forEach(l => { l.w = 0; });
    if (on) { a.closePanel(); this.drawStrip(); this.renderNow(); if (this.st.clientWidth > 900) a.toast('Presentation view. Press Esc to leave.'); this.strip.querySelector('button').focus({ preventScroll: true }); }
    else { this.now.hidden = true; if (a.selected) a.openPanel(); this.st.focus({ preventScroll: true }); }
    this.head();
  }
  renderNow() {
    const a = this.app.selected, c = a && this.app.profById.get(a.id); if (!this.presenting || !a) { this.now.hidden = true; return; }
    const cap = c && c.capitals ? c.capitals.map(k => k.name).join(' / ') : '';
    this.now.innerHTML = `${c && c.flag ? `<img src="assets/flags/${esc(c.flag)}" alt="">` : ''}<div><h2>${esc(a.name)}</h2>${cap ? `<p><small>${c.capitals.length > 1 ? 'Capitals' : 'Capital'}</small> ${esc(cap)}</p>` : ''}${c && c.population ? `<p><small>People</small> ${c.population.value.toLocaleString('en-US')} <small>(${esc(c.population.year)})</small></p>` : ''}</div>${c ? '<button type="button" class="we-chip" data-more>More</button>' : ''}`;
    this.now.hidden = false;
  }
  drawStrip() {
    const L = this.app.layers, b = (k, t, on) => `<button type="button" data-p="${k}"${on === undefined ? '' : ` aria-pressed="${!!on}"`}>${t}</button>`;
    this.strip.innerHTML = b('names', 'Names', L.labels) + b('capitals', 'Capitals', L.capitals) + b('layers', 'Layers') + b('spin', this.spin ? '❚❚ Pause' : '▶ Spin', this.spin) + b('home', 'Whole Earth') + (document.fullscreenEnabled ? b('full', document.fullscreenElement ? 'Small screen' : 'Full screen') : '') + b('exit', 'Exit');
  }
  stripAct(k) {
    const a = this.app, flip = n => { a.layers[n] = !a.layers[n]; $(`input[data-layer=${n}]`).checked = a.layers[n]; a.applyLayers(); };
    if (k === 'names') flip('labels'); else if (k === 'capitals') flip('capitals'); else if (k === 'full') return this.full(); else if (k === 'exit') return this.present(false);
    else if (k === 'home') { this.spin = false; a.select(null); a.homeView(); } else if (k === 'spin') this.spin = !this.spin;
    else if (k === 'layers') return a.togglePop('we-layers', $('[data-tool=layers]'));
    this.drawStrip(); const b = $(`[data-p=${k}]`, this.strip); b && b.focus({ preventScroll: true });
  }

  // ---------- study cards ----------
  get hiding() { return !!(this.study && this.study.cards); }
  studyOpen() {
    const a = this.app; if (a.finder.active) { a.finder.close(); $('[data-tool=finder]').setAttribute('aria-pressed', 'false'); } a.setTool(null); a.select(null); this.present(false);
    const g = a.guessRegion(); this.study = { region: g, kind: (this.study && this.study.kind) || 'capitals' }; this.card.hidden = false; this.studyMenu();
  }
  studyMenu() {
    const s = this.study; s.cards = null; this.app.view.setSelected(null); this.app.overlayState.selected = null; this.app.redrawOverlay(); this.app.labelDirty = true;
    this.card.innerHTML = `<h2 tabindex="-1">Study cards</h2><p>Pick a place. Pick what to learn.</p>
      <div class="regions">${CONTS.map(([id, n]) => `<button type="button" data-s="region" data-v="${id}" aria-pressed="${s.region === id}">${n}</button>`).join('')}</div>
      <div class="regions">${[['capitals', 'Capitals'], ['names', 'Countries'], ['flags', 'Flags'], ['words', 'Words']].map(([id, n]) => `<button type="button" data-s="kind" data-v="${id}" aria-pressed="${s.kind === id}">${n}</button>`).join('')}</div>
      <div class="row"><button type="button" class="we-btn" data-s="start">Start 10 cards</button><button type="button" class="we-btn ghost" data-s="close">Close</button></div>`;
    $('h2', this.card).focus({ preventScroll: true });
  }
  studyStart() {
    const s = this.study, a = this.app, cont = CONTS.find(c => c[0] === s.region)[1], cs = a.profiles.filter(c => c.cont === cont && c.kind === 'country' && c.capitals && a.areaById.has(c.id));
    let deck;
    if (s.kind === 'words') { const seen = new Set(); deck = cs.flatMap(c => (c.vocab || []).map(([w, d]) => ({ c, q: d, a: w, key: w.toLowerCase() }))).filter(x => !seen.has(x.key) && seen.add(x.key)); }
    else deck = cs.filter(c => s.kind !== 'flags' || c.flag).map(c => ({ c, key: c.id }));
    s.cards = shuffle(deck).slice(0, 10); s.total = s.cards.length; s.known = 0; s.again = new Map(); s.first = 0; s.tried = new Set(); this.studyCard();
  }
  studyCard() {
    const s = this.study, x = s.cards[0]; if (!x) return this.studyDone(); s.open = false;
    const front = { capitals: `<p class="ask">What is the capital of ${esc(x.c.name)}?</p>`, names: '<p class="ask">Which country is lit up?</p>', flags: `<p class="ask">Whose flag is this?</p><img class="flag" src="assets/flags/${esc(x.c.flag || '')}" alt="${esc(s.kind === 'flags' ? x.c.flagAlt || 'A flag' : '')}">`, words: `<p class="ask word">${esc(x.q || '')}</p><p>What word is this?</p>` }[s.kind];
    this.card.innerHTML = `<h2>Card ${Math.min(s.known + 1, s.total)} of ${s.total}</h2>${front}<div class="ans" aria-live="polite"></div><div class="row"><button type="button" class="we-btn" data-s="show">Show answer</button><button type="button" class="we-btn ghost" data-s="menu">Stop</button></div>`;
    const light = s.kind === 'capitals' || s.kind === 'names'; this.light(light ? x.c.id : null); $('[data-s=show]', this.card).focus({ preventScroll: true });
  }
  light(id) { const a = this.app, r = id ? a.areaById.get(id) : null; this.lit = id; a.view.setSelected(r); a.overlayState.selected = r; drawAndFly(a, r); }
  studyAct(k, b) {
    const s = this.study, x = s.cards && s.cards[0];
    if (k === 'region' || k === 'kind') { s[k] = b.dataset.v; this.studyMenu(); const n = $(`[data-s=${k}][data-v=${b.dataset.v}]`, this.card); n && n.focus({ preventScroll: true }); if (k === 'region') { const c = { africa: [4, 19], asia: [35, 88], europe: [50, 16], 'north-america': [38, -95], oceania: [-18, 150], 'south-america': [-16, -60] }[s.region]; this.app.flyToView({ lat: c[0], lon: c[1], dist: 2.7 }, true); } return; }
    if (k === 'start') return this.studyStart(); if (k === 'close') return this.studyEnd(); if (k === 'menu') return this.studyMenu();
    if (k === 'show') { s.open = true; const t = { capitals: list((x.c.capitals || []).map(q => q.name)), names: x.c.name, flags: x.c.name, words: x.a }[s.kind];
      $('.ans', this.card).textContent = t; $('.row', this.card).innerHTML = '<button type="button" class="we-btn" data-s="yes">I knew it</button><button type="button" class="we-btn ghost" data-s="no">Try again later</button>'; $('[data-s=yes]', this.card).focus({ preventScroll: true });
      if (s.kind === 'flags') this.light(x.c.id); this.app.labelDirty = true; return; }
    if (k === 'yes') { if (!s.tried.has(x.key)) s.first++; s.tried.add(x.key); s.known++; s.cards.shift(); return this.studyCard(); }
    if (k === 'no') { s.tried.add(x.key); s.again.set(x.key, x); s.cards.push(s.cards.shift()); return this.studyCard(); }
  }
  studyDone() {
    const s = this.study, back = { capitals: x => `${x.c.name}: ${list(x.c.capitals.map(q => q.name))}`, names: x => x.c.name, flags: x => x.c.name, words: x => `${x.a}: ${x.q}` }[s.kind]; const ag = [...s.again.values()]; s.cards = null; this.light(null);
    this.card.innerHTML = `<h2 tabindex="-1">Nice work!</h2><p class="ask">You knew ${s.first} of ${s.total} the first time.</p>${ag.length ? `<p>Keep practicing these:</p><ul>${ag.map(x => `<li>${esc(back(x))}</li>`).join('')}</ul>` : ''}<div class="row"><button type="button" class="we-btn" data-s="start">10 more</button><button type="button" class="we-btn ghost" data-s="menu">Change cards</button><button type="button" class="we-btn ghost" data-s="close">Close</button></div>`;
    $('h2', this.card).focus({ preventScroll: true }); this.app.announce(`You knew ${s.first} of ${s.total} the first time.`);
  }
  studyEnd() { if (!this.study) return; this.study = null; this.card.hidden = true; this.lit = null; this.app.view.setSelected(null); this.app.overlayState.selected = null; this.app.redrawOverlay(); this.app.labelDirty = true; this.st.focus({ preventScroll: true }); }

  // ---------- class links ----------
  linkOpen() {
    const a = this.app, sel = a.selected && a.profById.has(a.selected.id) ? a.selected.id : null; this.stops = this.stops && this.stops.length ? this.stops : sel ? [sel] : [];
    if (sel && !this.stops.includes(sel) && this.stops.length < 6) this.stops.push(sel);
    this.link.innerHTML = `<header><h2>Make a class link</h2><button type="button" class="we-p-close" data-l="close" aria-label="Close class link">×</button></header>
      <p>1. Pick up to 6 places.</p><div class="stops"></div>
      <label class="we-field"><span class="sr-only">Add a place</span><select id="we-l-add"><option value="">+ Add a place</option>${a.profiles.filter(c => a.areaById.has(c.id)).map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
      <label class="we-field">2. Pick a task<select id="we-l-task">${Object.entries(TASKS).map(([k, t]) => `<option value="${k}">${esc(t[0])}</option>`).join('')}</select></label>
      <p class="ex"></p><label class="we-check"><input type="checkbox" id="we-l-look" checked> Keep the map the way it looks now</label>
      <p>3. Copy the link. Paste it in Google Classroom.</p><input class="url" readonly aria-label="Class link"><div class="row"><button type="button" class="we-btn" data-l="copy">Copy link</button><button type="button" class="we-btn ghost" data-l="print">Print worksheet</button></div><p class="we-note">Answers stay on paper or in Google Classroom. This page does not send work to a teacher.</p>`;
    this.link.hidden = false; this.linkDraw(); $('#we-l-add').focus({ preventScroll: true });
  }
  linkDraw() {
    const add = $('#we-l-add'); if (add.value) { if (this.stops.length >= 6) this.app.toast('Six places is the most'); else if (!this.stops.includes(add.value)) this.stops.push(add.value); add.value = ''; }
    const n = id => this.app.profById.get(id).name; $('.stops', this.link).innerHTML = this.stops.map(id => `<button type="button" class="we-chip" data-l="rm:${esc(id)}" aria-label="Remove ${esc(n(id))}">${esc(n(id))} ×</button>`).join('') || '<small>No places yet.</small>';
    const t = $('#we-l-task').value, L = this.app.layers, u = new URL('index.html', location.href), q = u.searchParams; q.set('task', t); if (this.stops.length) q.set('stops', this.stops.join(','));
    if ($('#we-l-look').checked) { if (L.base !== 'satellite') q.set('base', L.base); if (L.theme !== 'none') q.set('theme', L.theme); const on = SHOW.filter(k => L[k]); if (on.length) q.set('show', on.join(',')); if (!L.labels) q.set('names', '0'); if (this.app.kind === '2d') q.set('view', '2d'); }
    u.search = q.toString().replace(/%2C/g, ','); $('.url', this.link).value = u.href; $('.ex', this.link).textContent = '“' + TASKS[t][1](this.stops.length ? n(this.stops[0]) : 'this place') + '”';
    $$('[data-l=copy],[data-l=print]', this.link).forEach(b => { b.disabled = !this.stops.length; });
  }
  async linkAct(k, b) {
    if (k === 'close') { this.link.hidden = true; this.st.focus({ preventScroll: true }); return; }
    if (k.startsWith('rm:')) { this.stops = this.stops.filter(x => x !== k.slice(3)); this.linkDraw(); $('#we-l-add').focus({ preventScroll: true }); return; }
    if (k === 'print') return this.print($('#we-l-task').value, this.stops);
    const i = $('.url', this.link); try { await navigator.clipboard.writeText(i.value); this.app.toast('Link copied'); b.textContent = 'Copied ✓'; setTimeout(() => { b.textContent = 'Copy link'; }, 2000); } catch (e) { i.focus(); i.select(); this.app.toast('Press Ctrl+C (or ⌘C) to copy'); }
  }
  print(task, stops) {
    const n = id => this.app.profById.get(id).name; this.printBox.innerHTML = `<h1>World Explorer</h1><p>Name ______________________________ &nbsp; Date ______________</p><h2>${esc(TASKS[task][0])}</h2><ol>${stops.map(id => `<li><p>${esc(TASKS[task][1](n(id)))}</p><hr><hr><hr></li>`).join('')}</ol>`; window.print();
  }
  /** Reads a class link. Returns true if it took over the opening view. */
  fromURL(q) {
    const a = this.app, L = a.layers, on = k => { L[k] = true; const c = $(`input[data-layer=${k}]`); if (c) c.checked = true; };
    if (['political', 'physical'].includes(q.get('base'))) a.setBase(q.get('base')); if (THEMES.includes(q.get('theme'))) a.setTheme(q.get('theme'));
    (q.get('show') || '').split(',').filter(k => SHOW.includes(k)).forEach(k => { on(k); if (k === 'heritage') a.setHeritage(true); if (k === 'expeditions') a.setExpeditions(true); if (k === 'currents') a.setCurrents(true); if (k === 'history') a.setHistory(true); });
    if (q.get('names') === '0') { L.labels = false; $('input[data-layer=labels]').checked = false; } if (q.get('show') || q.get('names')) a.applyLayers();
    const stops = [...new Set((q.get('stops') || '').split(','))].filter(id => a.profById.has(id) && a.areaById.has(id)).slice(0, 6), task = Object.hasOwn(TASKS, q.get('task')) ? q.get('task') : null;
    if (!stops.length || !task) return false;
    this.task = { task, stops, i: 0 }; const x = TASKS[task][2]; if (x && x.theme && !q.get('theme')) a.setTheme(x.theme); this.taskEl.hidden = false; this.taskGo(0); return true;
  }
  taskGo(i) {
    const t = this.task; t.i = i; const id = t.stops[i], n = this.app.profById.get(id).name, last = i === t.stops.length - 1;
    this.app.select(this.app.areaById.get(id), { fly: true, tab: t.task === 'quiz' ? 'learn' : 'overview' });
    this.taskEl.innerHTML = `<h2>${t.stops.length > 1 ? `Stop ${i + 1} of ${t.stops.length}: ` : ''}${esc(n)}</h2><p>${esc(TASKS[t.task][1](n))}</p><div class="row">${i ? '<button type="button" class="we-chip" data-t="back">Back</button>' : ''}${last ? '<button type="button" class="we-chip" data-t="done">I’m finished</button>' : '<button type="button" class="we-chip on" data-t="next">Next stop</button>'}<button type="button" class="we-chip" data-t="print">Print</button></div>`;
  }
  taskAct(k) {
    const t = this.task; if (k === 'next') return this.taskGo(t.i + 1); if (k === 'back') return this.taskGo(t.i - 1); if (k === 'print') return this.print(t.task, t.stops);
    if (k === 'close') { this.taskEl.hidden = true; this.task = null; return; }
    this.taskEl.innerHTML = `<h2>You visited ${t.stops.length === 1 ? 'your stop' : `${t.stops.length} places`}!</h2><p>Turn in your answers the way your teacher asked.</p><div class="row"><button type="button" class="we-chip" data-t="close">Keep exploring</button></div>`; this.app.sound.play('arrive');
  }

  // ---------- guided tour ----------
  voice() { try { const v = speechSynthesis.getVoices().filter(x => x.localService && /^en/i.test(x.lang)); return v.find(x => /en[-_]US/i.test(x.lang)) || v[0] || null; } catch (e) { return null; } }
  hush() { try { speechSynthesis.cancel(); } catch (e) {} }
  tour(i) {
    const a = this.app; if (!i) { this.present(false); this.studyEnd(); if (a.finder.active) { a.finder.close(); $('[data-tool=finder]').setAttribute('aria-pressed', 'false'); } a.setTool(null); a.closePops(); if (a.introRun) { a.introHandle.skip(); a.endIntro(); } }
    this.ti = i; const [text, spot, act] = TOUR[i]; $$('.we-spot').forEach(x => x.classList.remove('we-spot')); if (act) act(a);
    const el = spot && $(spot); if (el) el.classList.add('we-spot');
    const v = this.voice(); this.guide.innerHTML = `<img src="../assets/mr-watford-portrait.webp" alt="Mr. Watford" width="72" height="72"><div><small>Tour ${i + 1} of ${TOUR.length}</small><p aria-live="polite">${esc(text)}</p><div class="row">${i ? '<button type="button" class="we-chip" data-g="back">Back</button>' : ''}<button type="button" class="we-btn" data-g="next">${i === TOUR.length - 1 ? 'Finish' : 'Next'}</button>${v ? `<button type="button" class="we-chip" data-g="read" aria-pressed="${!!this.reading}">🔊 Read aloud</button>` : ''}${i === TOUR.length - 1 ? '' : '<button type="button" class="we-chip" data-g="end">Stop tour</button>'}</div></div>`;
    this.guide.hidden = false; $('[data-g=next]', this.guide).focus({ preventScroll: true }); if (this.reading) this.say(text);
  }
  say(t) { this.hush(); const v = this.voice(); if (!v) return; const u = new SpeechSynthesisUtterance(t), n = this.app.settings().sound; u.voice = v; u.lang = v.lang; u.rate = 0.95; u.volume = n && n.narration !== undefined ? n.narration : 1; speechSynthesis.speak(u); }
  tourAct(k) {
    if (k === 'end') return this.tourEnd(); if (k === 'back') return this.tour(this.ti - 1);
    if (k === 'next') return this.ti === TOUR.length - 1 ? this.tourEnd() : this.tour(this.ti + 1);
    this.reading = !this.reading; $('[data-g=read]', this.guide).setAttribute('aria-pressed', this.reading); if (this.reading) this.say(TOUR[this.ti][0]); else this.hush();
  }
  tourEnd() { this.hush(); this.guide.hidden = true; $$('.we-spot').forEach(x => x.classList.remove('we-spot')); this.st.focus({ preventScroll: true }); }
}
function drawAndFly(a, r) { a.redrawOverlay(r); a.labelDirty = true; if (r) a.flyToArea(r); }
