// World Explorer — app controller.
import { Globe3D, PRESETS, autoPreset } from './globe3d.js';
import { Map2D } from './map2d.js';
import { makeOverlayCanvas, drawOverlay } from './overlay.js';
import { countryAt, nearestSmall, distanceKm, bearing, compassWord, formatDistance, formatLatLon, greatCircle, KM_PER_MI } from './geo.js';
import { countryPanel, basicPanel, esc } from './panel.js';
import { CountryFinder, REGIONS } from './challenge.js';
import { Sound } from './audio.js';
import { Themes } from './themes.js';
import { DESTINATIONS } from './destinations.js';
import { Teach } from './teach.js';
import { CurrentsLayer, CURRENTS } from './currents.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const HOME = { lat: 16, lon: -32, dist: 3.35 };
const PROFILE_FILES = ['africa', 'asia', 'europe', 'north-america', 'oceania', 'south-america', 'territories'];
const FEATURE_FILES = ['south-america', 'world'];
const MOBILE_AL = { name: 'Mobile, Alabama', lat: 30.695, lon: -88.04 }; // our classroom's home city
const OCEANS = [['Pacific Ocean', -18, -105], ['Atlantic Ocean', -20, -22], ['Atlantic Ocean', 28, -45], ['Caribbean Sea', 15, -74], ['Pacific Ocean', 20, -140], ['Indian Ocean', -20, 78], ['Southern Ocean', -62, -40], ['Arctic Ocean', 82, 0]];
const LINES = [['Equator', 0], ['Tropic of Cancer', 23.436], ['Tropic of Capricorn', -23.436], ['Arctic Circle', 66.564], ['Antarctic Circle', -66.564]];
const P = window.ExplorerPassport;

class App {
  constructor() {
    this.el = { stage: $('#we-stage'), app: $('#we-main'), labels: $('#we-labels'), tip: $('#we-tooltip'), panel: $('#we-panel'), panelIn: $('#we-panel-in'),
      bar: $('#we-bar'), hud: $('#we-hud'), toast: $('#we-toast'), live: $('#we-live'), coords: $('#we-coords'), loading: $('#we-loading') };
    this.layers = { base: 'satellite', borders: true, labels: true, capitals: true, features: false, water: false, heritage: false, expeditions: false, currents: false, history: false, theme: 'none', grid: false, clouds: true, stars: true, sun: 'studio' };
    this.tool = null; this.tab = 'overview'; this.selected = null; this.labelDirty = true;
    this.sound = new Sound(() => this.settings().sound && !this.settings().sound.muted);
    this.finder = new CountryFinder(this);
    this.themes = new Themes(this);
    this.currents = new CurrentsLayer(this); this.teach = new Teach(this);
  }
  settings() { return P ? P.getSettings() : { difficulty: 'investigator', units: 'km', graphics: 'auto', motion: 'auto', sound: { muted: true }, skipIntro: false }; }
  setSetting(patch) { if (P) P.setSettings(patch); }
  reduced() { return P ? P.reducedMotion() : matchMedia('(prefers-reduced-motion: reduce)').matches; }

  async init() {
    const q = new URLSearchParams(location.search);
    const get = u => fetch(u).then(r => { if (!r.ok) throw new Error(u); return r.json(); });
    const opt = u => get(u).catch(e => { console.warn('Could not load', u, e); return null; });
    const [world, water, src, profs, feats] = await Promise.all([get('data/geo/world.json'), opt('data/geo/water-world.json'), get('data/sources.json'),
      Promise.all(PROFILE_FILES.map(n => opt(`data/countries/${n}.json`))), Promise.all(FEATURE_FILES.map(n => opt(`data/features/${n}.json`)))]);
    this.areas = world.countries; this.areaById = new Map(this.areas.map(a => [a.id, a]));
    this.areas.forEach(a => { if (a.sov && a.sov !== a.admin) { const o = this.areas.find(x => x.admin === a.sov && x.id !== a.id); if (o) a.sovId = o.id; } });
    const REL = { somaliland: 'somalia', 'northern-cyprus': 'cyprus' }; this.areas.forEach(a => { if (REL[a.id]) a.relId = REL[a.id]; });
    this.areas.forEach(a => { let best = a.p[0]; a.p.forEach(pl => { if (pl[0].length > best[0].length) best = pl; });
      const r = best[0]; let x0 = 180, y0 = 90, x1 = -180, y1 = -90;
      for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); }
      a.main = [x0, y0, x1, y1]; });
    this.profiles = profs.filter(Boolean).flatMap(f => f.countries).sort((x, y) => x.name.localeCompare(y.name));
    this.profiles.forEach(c => { if (!c.capitals || !c.capitals.length) delete c.capitals; });
    this.profById = new Map(this.profiles.map(c => [c.id, c])); this.profIds = new Set(this.profiles.map(c => c.id));
    this.features = feats.filter(Boolean).flatMap(f => f.features); this.water = water || { rivers: [], lakes: [] }; this.sources = src.sources;
    this.overlayState = { countries: this.areas, byId: this.areaById, layer: 'satellite', selected: null, marks: null, focusSet: null, lakes: null };

    // graphics
    const gs = this.settings().graphics;
    this.presetName = gs === 'auto' ? autoPreset() : gs;
    const want2d = q.get('view') === '2d' || this.settings().view2d;
    this.makeView(want2d ? '2d' : '3d', q.get('place') || q.get('stops') ? null : (this.settings().skipIntro || this.reduced() ? HOME : { lat: 18, lon: 10, dist: 5.6 }));
    this.buildLabels(); this.bindUI(); this.syncSettingsUI();

    // first texture paint, then hide the loader
    await new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = 'assets/textures/earth-day-2k.jpg'; setTimeout(res, 6000); });
    this.el.loading.classList.add('done');

    if (q.get('layer') === 'political') this.setBase('political');
    const place = q.get('place') && (this.profById.get(q.get('place')) || this.areaById.get(q.get('place')));
    if (this.teach.fromURL(q)) { /* a class link opens its own first stop */ }
    else if (place) { this.select(this.areaById.get(place.id) || place, { fly: true }); }
    else if (!this.settings().skipIntro && !this.reduced() && !want2d) this.intro();
    else this.view.setView(HOME.lat, HOME.lon, HOME.dist);
    const mode = q.get('mode');
    if (mode === 'finder') { if (REGIONS[q.get('region')]) this.finder.region = q.get('region'); this.finder.open(); } else if (mode === 'measure' || mode === 'travel') this.setTool(mode); else if (mode === 'study') this.teach.studyOpen(); else if (mode === 'truesize') this.teach.size.open(); else if (mode === 'present') this.teach.present(true);
    this.watchPerf();
  }

  // ---------- view (3D globe or 2D map) ----------
  makeView(kind, cam) {
    const prev = this.view ? this.view.view() : cam || HOME;
    if (this.view) this.view.dispose();
    this.overlayCanvas = this.overlayCanvas || makeOverlayCanvas(this.presetName === 'low' ? 2048 : 4096);
    const opts = { preset: this.presetName, overlayCanvas: this.overlayCanvas, inertia: () => !this.reduced() };
    let v = null;
    if (kind === '3d') { try { v = new Globe3D(this.el.stage, opts); } catch (e) { console.warn('3D not available, using the flat map.', e); this.toast('Using the flat map on this computer'); } }
    if (!v) { v = new Map2D(this.el.stage, opts); kind = '2d'; }
    this.view = v; this.kind = kind;
    $('[data-move="2d"]').setAttribute('aria-pressed', kind === '2d');
    v.setBorders(this.areas);
    v.on('camera', () => { this.labelDirty = true; this.lastCam = performance.now(); });
    v.on('frame', dt => this.onFrame(dt));
    v.on('pick', e => this.onPick(e));
    v.on('time', d => this.showTime && this.showTime(d));
    v.on('hover', e => this.onHover(e));
    v.on('interact', () => { if (this.teach.spin) { this.teach.spin = false; this.teach.drawStrip(); } if (this.introRun) this.endIntro(); this.closePops(); this.hideReticle(); });
    v.on('contextlost', () => { this.toast('The 3D view stopped. Switching to the flat map.'); this.makeView('2d'); });
    this.applyLayers(); this.redrawOverlay();
    if (this.selected) v.setSelected(this.selected);
    v.setView(prev.lat, prev.lon, prev.dist);
    this.applyOffset(true);
  }
  applyLayers() {
    const v = this.view, L = this.layers;
    v.setLayer(L.base); v.showBorders = L.borders; v.setClouds(L.clouds); v.setStars(L.stars); v.setNight(L.sun);
    v.setCloudsMove(!this.reduced());
    const rivers = L.water ? this.water.rivers.flatMap(r => r.l) : null;
    v.setLines('rivers', rivers, 0x7cc8ff, 0.9, !!rivers);
    this.overlayState.lakes = L.water ? this.water.lakes.flatMap(l => l.p.flatMap(pl => pl)) : null;
    if (L.grid) {
      const grid = [];
      for (let lon = -180; lon < 180; lon += 15) { const r = []; for (let lat = -80; lat <= 80; lat += 5) r.push(lon, lat); grid.push(r); }
      for (let lat = -75; lat <= 75; lat += 15) { if (!lat) continue; const r = []; for (let lon = -180; lon <= 180; lon += 3) r.push(lon, lat); grid.push(r); }
      v.setLines('grid', grid, 0xbcd6ff, 0.22, true);
      v.setLines('special', LINES.map(([, lat]) => { const r = []; for (let lon = -180; lon <= 180; lon += 2) r.push(lon, lat); return r; }), 0xffd56a, 0.75, true);
    } else { v.setLines('grid', null, 0, 0, false); v.setLines('special', null, 0, 0, false); }
    this.el.labels.dataset.layers = Object.entries(L).filter(([, x]) => x === true).map(([k]) => k).join(' ');
    this.labelDirty = true;
  }
  redrawOverlay() {
    this.overlayState.layer = this.layers.base;
    this.overlayState.selected = this.teach.study ? (this.teach.lit ? this.areaById.get(this.teach.lit) : null) : this.selected && !this.finder.active ? this.selected : null;
    drawOverlay(this.overlayCanvas, this.overlayState);
    this.view && this.view.overlayChanged();
  }
  setBase(b) {
    if (b === 'physical' && !this.themes.cache.physical) { this.toast('Loading the physical map…'); this.themes.load('physical').then(t => { this.overlayState.physical = this.layers.base === 'physical' ? t.image : null; this.redrawOverlay(); }).catch(() => this.toast('The physical map could not load')); }
    this.overlayState.physical = b === 'physical' && this.themes.cache.physical ? this.themes.cache.physical.image : null;
    if (b !== this.layers.base) { if (b !== 'satellite' && this.layers.base === 'satellite') { this.cloudsBefore = this.layers.clouds; this.layers.clouds = false; } else if (b === 'satellite' && this.cloudsBefore !== undefined) this.layers.clouds = this.cloudsBefore; }
    const cb = document.querySelector('input[data-layer=clouds]'); if (cb) cb.checked = this.layers.clouds;
    this.layers.base = b; $$('input[name=we-base]').forEach(i => i.checked = i.value === b); this.applyLayers(); this.redrawOverlay(); }

  async setTheme(kind) {
    this.layers.theme = kind; const lg = $('#we-legend'); $('#we-theme').value = kind;
    if (kind === 'none') { this.overlayState.theme = null; lg.hidden = true; this.redrawOverlay(); return; }
    try {
      lg.hidden = false; lg.innerHTML = '<p>Loading…</p>';
      const t = await this.themes.load(kind); if (this.layers.theme !== kind) return;
      this.overlayState.theme = t; lg.innerHTML = this.themes.legend(kind) + '<button type="button" class="we-chip" data-theme-off>Hide</button>';
      this.redrawOverlay(); this.announce(`Map colored by ${$('#we-theme').selectedOptions[0].textContent}.`);
    } catch (e) { console.warn(e); lg.hidden = true; this.toast('That layer could not load'); }
  }
  async setHeritage(on) {
    if (!on) { this.overlayState.heritage = null; this.redrawOverlay(); return; }
    try { const t = await this.themes.load('heritage'); if (!this.layers.heritage) return; this.overlayState.heritage = t.sites; this.redrawOverlay(); this.toast(`${t.sites.length.toLocaleString('en-US')} World Heritage sites shown. Click a dot to read about it.`); }
    catch (e) { this.toast('Heritage sites could not load'); }
  }
  async setExpeditions(on) {
    const lg = $('#we-exp-legend');
    if (!on) { this.overlayState.expeditions = null; lg.hidden = true; this.redrawOverlay(); return; }
    try { const t = await this.themes.load('expeditions'); if (!this.layers.expeditions) return; this.overlayState.expeditions = t; lg.innerHTML = this.themes.expLegend(); lg.hidden = false; this.redrawOverlay(); this.announce('Explorer routes shown.'); }
    catch (e) { this.toast('Explorer routes could not load'); }
  }
  setCurrents(on) {
    this.layers.currents = on; this.currents.set(on); this.labelDirty = true; const lg = $('#we-cur-legend'); lg.hidden = !on; if (on) { lg.innerHTML = this.currents.legend(); this.announce('Ocean currents shown.'); }
  }
  openCurrent(c) {
    this.selected = null; this.view.setSelected(null); this.redrawOverlay(); this.currents.focus = c.id; this.currents.dirty = true;
    this.el.panelIn.innerHTML = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
      <p class="we-eyebrow">${c.t === 'warm' ? 'Warm' : 'Cold'} ocean current</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(c.name)}</h2></div></div></div>
      <div class="we-p-body"><p class="we-lead">${esc(c.d)}</p>${c.f ? `<p>${esc(c.f)}</p>` : ''}
      <h3>What is a surface current?</h3><p>It is ocean water that keeps moving in one direction, like a wide river in the sea. Wind pushes the top of the ocean, and the spinning Earth bends the path.</p>
      <p class="we-note">Drawn as a simplified path. Sources: <a href="https://www.noaa.gov/jetstream/ocean/circulations/jetstream-max-major-ocean-currents" target="_blank" rel="noopener">NOAA: Major Ocean Currents</a>${c.s && !/major-ocean/.test(c.s[0]) ? `; <a href="${esc(c.s[0])}" target="_blank" rel="noopener">${esc(c.s[1])}</a>` : ''}.</p></div>`;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset(); this.announce(`${c.name}. ${c.d}`);
  }
  async setHistory(on) {
    this.layers.history = on;
    if (on) try { const t = await this.themes.load('history'); if (!this.layers.history) return; if (!this.labels.some(l => l.kind === 'hist')) this.buildLabels(); this.toast(`${t.places.length} places from History Explorer. Click a name to read about it.`); } catch (e) { this.toast('History places could not load'); }
    this.overlayState.history = on && this.themes.cache.history ? this.themes.cache.history.places : null; this.redrawOverlay(); this.labelDirty = true;
  }
  openHistory(p) {
    this.selected = null; this.view.setSelected(null); this.redrawOverlay();
    const a = this.areaAt({ lat: p.lat, lon: p.lon });
    this.el.panelIn.innerHTML = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
      <p class="we-eyebrow">Place in history</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(p.name)}</h2>${a ? `<p>Today: <button type="button" class="we-link" data-goto="${esc(a.id)}">${esc(a.name)}</button></p>` : ''}</div></div></div>
      <div class="we-p-body">${p.pages.map(x => x.text ? `<p>${esc(x.text)}</p>` : '').join('')}<ul class="we-pages">${p.pages.map(x => `<li><a href="../${esc(x.href)}"><small>${esc(x.kind)} · ${esc(x.when)}</small><strong>${esc(x.title)}</strong></a></li>`).join('')}</ul>
      <p class="we-note">This globe shows today’s borders. Open a Moving Map to see how lands looked long ago.</p></div>`;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset(); this.announce(p.name);
  }
  focusExpedition(id, stop) {
    const t = this.themes.cache.expeditions; if (!t) return; const x = t.expeditions.find(e => e.id === id); if (!x) return;
    t.focus = id; $('#we-exp-legend').innerHTML = this.themes.expLegend(); this.redrawOverlay();
    this.selected = null; this.view.setSelected(null);
    const named = x.stops.filter(p => !p.via);
    this.el.panelIn.innerHTML = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
      <p class="we-eyebrow">Explorer route · ${esc(x.years)}</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(x.name)}</h2><p>${esc(x.who)}</p></div></div></div>
      <div class="we-p-body"><p>${esc(x.summary)}</p><ol class="we-stops">${named.map((p, i) => `<li class="${stop === p ? 'on' : ''}"><button type="button" class="we-link" data-stop="${i}">${esc(p.n)}</button><br><small>${esc(p.d)}</small></li>`).join('')}</ol>
      <p class="we-note">${esc(t.note)} Sources: ${x.src.map(k => `<a href="${esc(t.sources[k].url)}" target="_blank" rel="noopener">${esc(t.sources[k].name)}</a>`).join('; ')}.</p>
      <p><button type="button" class="we-chip" data-exp-all>Show all routes</button></p></div>`;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset();
    this.el.panelIn.querySelectorAll('[data-stop]').forEach(b => b.addEventListener('click', () => { const p = named[+b.dataset.stop]; this.flyToView({ lat: p.lat, lon: p.lon, dist: 2.2 }); }));
    this.el.panelIn.querySelector('[data-exp-all]').addEventListener('click', () => { t.focus = null; $('#we-exp-legend').innerHTML = this.themes.expLegend(); this.redrawOverlay(); });
    const p = stop || named[0]; if (!stop) { const lats = named.map(q => q.lat); this.flyToView({ lat: (Math.max(...lats) + Math.min(...lats)) / 2, lon: p.lon, dist: 3.3 }); }
    this.announce(`${x.name}, ${x.years}.`);
  }
  openSite(x) {
    this.selected = null; this.view.setSelected(null); this.redrawOverlay();
    const cs = x.iso.map(i => this.profiles.find(p => p.iso2 === i)).filter(Boolean);
    const cat = x.c === 'N' ? 'Natural site' : x.c === 'C/N' ? 'Mixed site (cultural and natural)' : 'Cultural site';
    this.el.panelIn.innerHTML = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
      <p class="we-eyebrow">UNESCO World Heritage · ${esc(cat)}</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(x.n)}</h2><p>Added to the list in ${x.y}</p></div></div></div>
      <div class="we-p-body"><div class="we-facts"><div class="we-fact wide"><b>Where</b><span>${cs.map(c => `<button type="button" class="we-link" data-goto="${esc(c.id)}">${esc(c.name)}</button>`).join(', ') || esc(x.iso.join(', '))}</span></div>
      <div class="we-fact"><b>Position</b><span>${esc(formatLatLon(x.lat, x.lon))}</span></div>${x.d ? '<div class="we-fact"><b>Status</b><span>On the List of World Heritage in Danger</span></div>' : ''}</div>
      <p>World Heritage sites are places that UNESCO says are important to all people, so countries agree to protect them.</p>
      <p class="we-note">Source: UNESCO World Heritage List data (2025).</p></div>`;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset();
    this.announce(`${x.n}. World Heritage site.`);
  }
  // ---------- intro ----------
  intro() {
    this.introRun = true; const skip = $('#we-skip'); skip.hidden = false;
    this.view.setView(18, 10, 5.6);
    this.introHandle = this.view.flyTo(HOME.lat, HOME.lon, HOME.dist, { duration: 5200, arcBoost: false, onDone: () => this.endIntro(true) });
    setTimeout(() => { if (this.introRun) { $('#we-intro').hidden = false; } }, 2600);
    skip.onclick = () => { this.introHandle && this.introHandle.skip(); this.endIntro(); };
  }
  endIntro() {
    if (!this.introRun) return; this.introRun = false;
    $('#we-skip').hidden = true;
    setTimeout(() => { $('#we-intro').hidden = true; }, 2600);
    this.setSetting({ skipIntro: true }); $('#we-intro-set').checked = false;
  }
  flyToView(v, quick) {
    if (this.reduced()) return this.view.setView(v.lat, v.lon, v.dist);
    this.view.flyTo(v.lat, v.lon, v.dist, { duration: quick ? 900 : undefined });
  }
  /** The continent the student is looking at (or has selected), as a Country Finder region id. */
  guessRegion() {
    const ids = { 'Africa': 'africa', 'Asia': 'asia', 'Europe': 'europe', 'North America': 'north-america', 'South America': 'south-america', 'Oceania': 'oceania' };
    const sel = this.selected && this.profById.get(this.selected.id);
    if (sel && ids[sel.cont]) return ids[sel.cont];
    const c = this.view.centerLatLon && this.view.centerLatLon(), a = c && this.areaAt(c), p = a && this.profById.get(a.id);
    return (p && ids[p.cont]) || 'south-america';
  }
  homeView(quick) {
    if (this.reduced()) return this.view.setView(HOME.lat, HOME.lon, HOME.dist);
    this.view.flyTo(HOME.lat, HOME.lon, HOME.dist, { duration: quick ? 900 : undefined });
  }
  flyToArea(a, { keepDist } = {}) {
    if (!a) return;
    const [x0, y0, x1, y1] = a.main, latC = (y0 + y1) / 2;
    const span = Math.max((x1 - x0) * Math.cos(latC * Math.PI / 180), y1 - y0);
    const narrow = this.el.stage.clientWidth < 641 ? 1.55 : this.el.stage.clientWidth < 901 ? 1.25 : 1;
    const dist = keepDist ? Math.min(this.view.view().dist, 2.9) : Math.min(5, 1 + Math.max(0.32, Math.min(2.2, span / 30)) * narrow);
    const lat = a.ly, lon = a.lx;
    if (this.reduced()) return this.view.setView(lat, lon, dist);
    return this.view.flyTo(lat, lon, dist);
  }
  flyToPoint(lat, lon, dist = 1.45) { return this.reduced() ? this.view.setView(lat, lon, dist) : this.view.flyTo(lat, lon, dist); }

  // ---------- selection & panel ----------
  select(a, { fly = false, tab } = {}) {
    this.teach.more = false; if (this.teach.study) this.teach.studyEnd();
    if (a && a.id && !a.p) a = this.areaById.get(a.id);
    if (this.pinLabel) this.pinLabel.off = true;
    this.selected = a || null; this.view.setSelected(this.selected); this.redrawOverlay(); this.labelDirty = true;
    if (this.teach.presenting) { this.closePanel(); this.teach.renderNow(); }
    if (!a) { this.closePanel(); this.setURL(null); return; }
    if (tab) this.tab = tab;
    this.openPanel();
    if (fly) this.flyToArea(a);
    this.sound.play('select');
    this.setURL(a.id);
    this.announce(`${a.name} selected.`);
  }
  openPanel() {
    const a = this.selected; if (!a) return;
    if (this.teach.presenting && !this.teach.more) { this.teach.renderNow(); return; }
    const c = this.profById.get(a.id), s = this.settings();
    this.el.panelIn.innerHTML = c ? countryPanel(c, { level: s.difficulty, units: s.units, tab: this.tab, sources: this.sources, byId: this.profById })
      : basicPanel(a, { regionReady: false });
    const wasHidden = this.el.panel.hidden;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset();
    if (wasHidden) this.el.panelIn.scrollTop = 0;
  }
  openFeature(f) {
    this.selected = null; this.view.setSelected(null); this.redrawOverlay();
    const cs = (f.countries || []).map(id => this.profById.get(id) || this.areaById.get(id)).filter(Boolean);
    const s = f.src && this.sources[f.src];
    this.el.panelIn.innerHTML = `<div class="we-p-head"><button type="button" class="we-p-close" data-act="close" aria-label="Close panel">×</button>
      <p class="we-eyebrow">${esc(f.type)}</p><div class="we-p-title"><div><h2 id="we-p-name" tabindex="-1">${esc(f.name)}</h2><p>${esc((f.alt || []).join(' · '))}</p></div></div></div>
      <div class="we-p-body"><p class="we-lead">${esc(f.text)}</p>
      <div class="we-facts">${f.elevation ? `<div class="we-fact"><b>Height</b><span>${Number(f.elevation).toLocaleString('en-US')} m</span></div>` : ''}
      <div class="we-fact"><b>Location</b><span>${formatLatLon(f.lat, f.lon)}</span></div></div>
      ${cs.length ? `<h3>Countries</h3><div class="we-neighbors">${cs.map(c => `<button type="button" data-goto="${esc(c.id)}">${c.flag ? `<img src="assets/flags/${esc(c.flag)}" alt="">` : ''}${esc(c.name)}</button>`).join('')}</div>` : ''}
      ${DESTINATIONS.filter(x => x.id === f.id).map(x => `<p style="margin-top:12px"><a class="we-btn" href="${esc(x.href)}">Explore ${esc(x.name)} in 3D</a></p>`).join('')}
      ${f.link ? `<p style="margin-top:12px"><a href="${esc(Array.isArray(f.link) ? f.link[0] : f.link)}">${esc(Array.isArray(f.link) && f.link[1] ? f.link[1] : 'Read more in History Explorer')} →</a></p>` : ''}
      <div class="we-p-actions"><button type="button" class="we-btn ghost" data-act="measure-feature" data-lat="${f.lat}" data-lon="${f.lon}" data-name="${esc(f.name)}">Measure from here</button></div>
      ${f.dest ? '' : `<p class="we-note">Position: ${s ? esc(s.title) + ' (' + esc(s.publisher) + ')' : 'Natural Earth (public domain)'}.${/region|plain|desert|highland|plateau|basin|wetland|grassland/i.test(f.type) ? ' ' + esc(this.featNote) : ''}</p>`}</div>`;
    this.el.panel.hidden = false; this.el.app.dataset.panel = 'open'; this.applyOffset();
    Object.assign(this.pinLabel, { lat: f.lat, lon: f.lon, off: false }); this.labelDirty = true;
    this.flyToPoint(f.lat, f.lon, 1 + Math.max(0.28, Math.min(1.4, (f.zoom || 0.5) * 1.2)));
    this.announce(`${f.name}. ${f.text}`);
  }
  closePanel() {
    if (this.currents.focus) { this.currents.focus = null; this.currents.dirty = true; }
    this.el.panel.hidden = true; this.el.app.dataset.panel = 'closed'; this.applyOffset();
    this.view.removePin('feature'); this.pinLabel.off = true; this.labelDirty = true;
  }
  applyOffset(instant) {
    if (!this.view) return;
    const open = !this.el.panel.hidden, r = this.el.stage.getBoundingClientRect(), fin = this.finder && this.finder.active;
    const wide = r.width > 900;
    let target = open && wide ? Math.min(420, r.width * 0.38) / 2 : 0;
    let targetY = open && !wide ? r.height * (r.width < 641 ? 0.26 : 0.2) : 0;
    if (fin) { if (wide) target = (Math.min(380, r.width * 0.34) + 20) / 2; else targetY = -Math.min(110, (this.el.hud.offsetHeight || 160) / 2); }
    const from = this.offset || { x: 0, y: 0 };
    if (instant || this.reduced()) { this.offset = { x: target, y: targetY }; this.view.setOffset(target, targetY); this.labelDirty = true; return; }
    const t0 = performance.now(), step = now => {
      const t = Math.min(1, (now - t0) / 380), e = 1 - Math.pow(1 - t, 3);
      this.offset = { x: from.x + (target - from.x) * e, y: from.y + (targetY - from.y) * e };
      this.view.setOffset(this.offset.x, this.offset.y); this.labelDirty = true;
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  setURL(id) {
    const u = new URL(location.href);
    if (id) u.searchParams.set('place', id); else u.searchParams.delete('place');
    history.replaceState(null, '', u);
  }

  // ---------- picking ----------
  areaAt(ll) {
    if (!ll) return null;
    return countryAt(this.areas, ll.lat, ll.lon) || nearestSmall(this.areas, ll.lat, ll.lon, Math.max(40, this.view.kmPerPixel() * 18));
  }
  onPick(e) {
    const ll = e.ll; this.closePops();
    if (this.finder.active) { if (ll) this.finder.pick(this.areaAt(ll)); return; }
    if (this.teach.study) return;
    if (this.tool === 'measure') return this.measurePick(ll, this.areaAt(ll));
    if (this.tool === 'travel') return this.travelPick(ll, this.areaAt(ll));
    if (!ll) { this.select(null); return; }
    if (this.layers.expeditions && e.x !== undefined) { const st = this.themes.stopNear(e.x, e.y); if (st) return this.focusExpedition(st.e.id, st.s); }
    if (this.layers.heritage && e.x !== undefined) { const site = this.themes.siteNear(e.x, e.y); if (site) return this.openSite(site); }
    if (this.layers.history && e.x !== undefined) { const h = this.themes.placeNear(e.x, e.y); if (h) return this.openHistory(h); }
    const a = this.areaAt(ll);
    if (!a && this.layers.currents && e.x !== undefined) { const c = this.currents.near(e.x, e.y); if (c) return this.openCurrent(c); }
    if (!a) { this.select(null); this.toast(`${this.layers.theme === 'ocean' && this.themes.oceanText(ll) || 'Ocean'} · ${formatLatLon(ll.lat, ll.lon)}`); return; }
    this.view.removePin('feature');
    this.select(a, { fly: false });
  }
  onHover(e) {
    this.hoverEvt = e;
    if (this.hoverQueued) return; this.hoverQueued = true;
    requestAnimationFrame(() => {
      this.hoverQueued = false; const ev = this.hoverEvt;
      if (!ev || !ev.ll) { this.view.setHover(null); this.el.tip.hidden = true; this.showCoords(null); return; }
      const a = this.areaAt(ev.ll);
      if (this.teach.hiding) { this.view.setHover(null); this.el.tip.hidden = true; return; }
      this.view.setHover(this.finder.active ? null : a);
      this.showCoords(ev.ll);
      const st = this.layers.expeditions && !this.finder.active ? this.themes.stopNear(ev.x, ev.y) : null;
      const site = st ? { n: st.s.n, y: st.e.years, exp: st } : this.layers.heritage && !this.finder.active ? this.themes.siteNear(ev.x, ev.y) : null;
      const cur = !a && this.layers.currents && !this.finder.active ? this.currents.near(ev.x, ev.y) : null; this.el.stage.classList.toggle('we-over', !!cur);
      if (cur) { const r = this.el.stage.getBoundingClientRect(); this.el.tip.innerHTML = `<strong>${esc(cur.name)}</strong> <small>· ${cur.t}</small>`; this.el.tip.style.left = (ev.x - r.left) + 'px'; this.el.tip.style.top = (ev.y - r.top) + 'px'; this.el.tip.hidden = false; return; }
      const tv = this.layers.theme !== 'none' ? this.themes.valueAt(this.layers.theme, ev.ll, a) : '';
      if (site) { const r = this.el.stage.getBoundingClientRect(); this.el.tip.innerHTML = `<strong>${esc(site.n)}</strong> <small>· ${site.exp ? esc(site.exp.s.d) : `World Heritage, ${site.y}`}</small>`; this.el.tip.style.left = (ev.x - r.left) + 'px'; this.el.tip.style.top = (ev.y - r.top) + 'px'; this.el.tip.hidden = false; }
      else if (a && !this.finder.active) {
        const c = this.profById.get(a.id), r = this.el.stage.getBoundingClientRect();
        this.el.tip.innerHTML = (tv ? `<span class="tv">${tv}</span><br>` : '') + `
${c && c.flag ? `<img src="assets/flags/${esc(c.flag)}" alt="" style="width:20px;height:14px;border-radius:2px;vertical-align:-2px;margin-right:6px">` : ''}<strong>${esc(a.name)}</strong>${c && c.capitals ? ` <small>· ${esc(c.capitals.map(k => k.name).join(' / '))}</small>` : ''}`;
        this.el.tip.style.left = (ev.x - r.left) + 'px'; this.el.tip.style.top = (ev.y - r.top) + 'px'; this.el.tip.hidden = false;
      } else if (tv) { const r = this.el.stage.getBoundingClientRect(); this.el.tip.innerHTML = tv; this.el.tip.style.left = (ev.x - r.left) + 'px'; this.el.tip.style.top = (ev.y - r.top) + 'px'; this.el.tip.hidden = false; }
      else this.el.tip.hidden = true;
    });

  }
  showCoords(ll) { this.el.coords.textContent = ll ? formatLatLon(ll.lat, ll.lon) : ''; }

  // ---------- labels ----------
  buildLabels() {
    const L = []; const box = this.el.labels; box.innerHTML = '';
    const add = (o) => { const d = document.createElement('div'); d.className = 'we-lab ' + o.cls; d.innerHTML = o.html; d.style.display = 'none'; box.appendChild(d); o.el = d; o.shown = false; L.push(o); return o; };
    for (const a of this.areas) {
      if (a.rank > 7 && !this.profIds.has(a.id)) continue;
      const sa = this.profIds.has(a.id);
      add({ kind: 'country', id: a.id, lat: a.ly, lon: a.lx, html: esc(a.name), cls: `r${Math.min(a.rank, 3)} ${sa ? 'sa' : ''}`, pri: (sa ? 10 : 7) - a.rank * 0.6 + (a.type === 'Dependency' ? -1.5 : 0), rank: a.rank + (a.type === 'Dependency' ? 1 : 0) });
    }
    for (const c of this.profiles) for (const k of c.capitals || []) add({ kind: 'capital', id: c.id, lat: k.lat, lon: k.lon, html: esc(k.name), cls: 'cap star', pri: 7 });
    const icon = t => /river|estuary|lake|waterfall|wetland/i.test(t) ? ['water', '≈'] : /mountain|volcano|tepui|plateau|highlands|cape/i.test(t) ? ['land', '▲'] : ['land', '◆'];
    for (const f of this.features) { const [k, ic] = icon(f.type); add({ kind: 'feature', id: f.id, f, lat: f.lat, lon: f.lon, html: `<i aria-hidden="true">${ic}</i>${esc(f.name)}`, cls: `feat ${k}`, pri: 5 }); }
    for (const x of DESTINATIONS) add({ kind: 'dest', id: x.id, lat: x.lat, lon: x.lon, html: `<a href="${esc(x.href)}" tabindex="-1"><b>3D</b>${esc(x.name)}</a>`, cls: 'dest', pri: 20 });
    for (const c of CURRENTS) { const m = c.p[Math.floor((c.p.length - 1) / 2)], n = c.p[Math.floor((c.p.length - 1) / 2) + 1]; add({ kind: 'cur', id: 'cur-' + c.id, lat: (m[1] + n[1]) / 2, lon: (((m[0] + n[0]) / 2 + 540) % 360) - 180, html: esc(c.short || c.name), cls: 'cur ' + c.t, pri: 8 }); }
    if (this.themes.cache.history) for (const p of this.themes.cache.history.places) add({ kind: 'hist', id: 'hist-' + p.id, lat: p.lat, lon: p.lon, html: `<button type="button" tabindex="-1" data-hist="${esc(p.id)}">${esc(p.name)}</button>`, cls: 'hist', pri: 12 + p.pages.length * 0.1 });
    for (const [n, lat, lon] of OCEANS) add({ kind: 'ocean', lat, lon, html: esc(n), cls: 'ocean', pri: 1 });
    for (const [n, lat] of LINES) add({ kind: 'line', lat, lon: -30, html: esc(n), cls: 'ocean', pri: 2, follow: true });
    this.distLabel = add({ kind: 'dist', lat: 0, lon: 0, html: '', cls: 'dist', pri: 100, off: true });
    this.pinLabel = add({ kind: 'pin', lat: 0, lon: 0, html: '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 37C15 37 2 22 2 13.5a13 13 0 0 1 26 0C28 22 15 37 15 37z" fill="#0c1d15" stroke="#f3cf73" stroke-width="2"/><circle cx="15" cy="13.5" r="5" fill="#f3cf73"/></svg>', cls: 'pin', pri: 99, off: true });
    this.labels = L;
  }
  layoutLabels() {
    const v = this.view, cam = v.view(), d = cam.dist, Ly = this.layers, placed = [];
    const W = this.el.stage.clientWidth, H = this.el.stage.clientHeight;
    const sel = this.selected;
    const showRank = d > 3.6 ? 2 : d > 2.9 ? 3 : d > 2.3 ? 4 : d > 1.8 ? 5 : 7;
    const vis = o => {
      if (o.off) return false;
      switch (o.kind) {
        case 'country': if (this.teach.hiding && !(this.teach.study.open && this.teach.lit === o.id)) return false; if (this.teach.hiding) return true; return Ly.labels && (o.rank <= showRank || (sel && sel.id === o.id));
        case 'capital': if (this.teach.hiding) return !!this.teach.study.open && this.teach.lit === o.id; return Ly.capitals && d < 2.7 && !this.finderHides();
        case 'feature': return Ly.features && d < 2.9 && !DESTINATIONS.some(x => x.id === o.id);
        case 'cur': return Ly.currents && d < 3.9;
        case 'hist': return Ly.history && d < 3.0 && !this.finder.active;
        case 'dest': return d < 3.3 && !this.finder.active && !Ly.history && !this.teach.hiding && !this.tool;
        case 'ocean': return Ly.labels && d > 1.5;
        case 'line': return Ly.grid;
        default: return true;
      }
    };
    const fin = this.finder.active && this.finder.state === 'play';
    const sorted = this.labels.slice().sort((a, b) => (b.pri + (sel && b.id === sel.id ? 50 : 0)) - (a.pri + (sel && a.id === sel.id ? 50 : 0)));
    for (const o of sorted) {
      let ok = vis(o) && !(fin && (o.kind === 'country' || o.kind === 'capital') && this.profIds.has(o.id) && !this.finder.revealed?.has(o.id));
      let p;
      if (ok) {
        const lon = o.follow ? cam.lon - 12 : o.lon;
        p = v.project(o.lat, lon, o.kind === 'pin' ? 1.002 : 1.0);
        if (p.facing < 0.18 || p.x < -100 || p.x > W + 100 || p.y < -40 || p.y > H + 40) ok = false;
      }
      if (ok) {
        if (!o.w) { o.el.style.display = ''; o.shown = true; o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
        const cx = o.kind === 'capital' || o.kind === 'feature' || o.kind === 'hist' ? p.x - 5 : o.kind === 'pin' ? p.x - 15 : p.x - o.w / 2;
        const cy = o.kind === 'capital' || o.kind === 'feature' || o.kind === 'hist' ? p.y - o.h / 2 : o.kind === 'pin' ? p.y - 38 : o.kind === 'dest' ? p.y + 6 : p.y - o.h / 2;
        const r = [cx - 3, cy - 2, cx + o.w + 3, cy + o.h + 2];
        if (o.kind !== 'pin' && o.kind !== 'dist' && o.kind !== 'dest' && placed.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])) ok = false;
        else { placed.push(r); o.el.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`; o.el.style.opacity = Math.min(1, (p.facing - 0.18) * 5).toFixed(2); }
      }
      if (ok !== o.shown) { o.el.style.display = ok ? '' : 'none'; o.shown = ok; }
      if (o.kind === 'country') o.el.classList.toggle('sel', !!(sel && sel.id === o.id));
    }
  }
  finderHides() { return this.finder.active && this.finder.state === 'play'; }
  onFrame(dt) {
    this.teach.frame(dt); this.currents.frame(dt, this.labelDirty);
    if (this.labelDirty) { this.labelDirty = false; this.layoutLabels(); }
    if (performance.now() - (this.lastCam || 0) < 400) { this.perfSamples = this.perfSamples || []; this.perfSamples.push(dt); if (this.perfSamples.length > 150) this.perfSamples.shift(); }
  }
  watchPerf() {
    setInterval(() => {
      const s = this.perfSamples; const perf = $('#we-perf');
      const fps = s && s.length > 40 ? Math.round(1000 / (s.reduce((a, b) => a + b, 0) / s.length)) : 0;
      if (perf) perf.textContent = `Graphics in use: ${this.kind === '2d' ? 'flat map' : this.presetName}${fps ? ` · about ${fps} frames per second while moving` : ''}.`;
      if (this.settings().graphics === 'auto' && this.kind === '3d' && fps && fps < 24 && s.length > 120 && this.presetName !== 'low') {
        this.presetName = this.presetName === 'high' ? 'balanced' : 'low'; this.perfSamples = [];
        this.makeView('3d'); this.toast(`Switched to ${this.presetName} graphics so the globe moves smoothly`);
      }
    }, 2500);
  }

  // ---------- measure ----------
  setTool(t) {
    if (this.finder.active && t) this.finder.close();
    if (this.tool === t) t = null;
    if (this.travelAnim) { this.travelAnim.cancel(); this.travelAnim = null; }
    this.tool = t; this.el.stage.dataset.tool = t || '';
    $$('[data-tool=measure],[data-tool=travel]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t));
    this.view.clearArcs(); this.view.removePin('m-a'); this.view.removePin('m-b'); this.view.removePin('plane');
    this.distLabel.off = true; this.pinLabel.off = true; this.labelDirty = true;
    this.m = { a: null, b: null };
    if (t === 'measure') { this.renderMeasure(); this.announce('Measure: choose a starting place on the globe, or search for one.'); }
    else if (t === 'travel') { this.m.a = { ...MOBILE_AL }; this.view.setPin('m-a', MOBILE_AL.lat, MOBILE_AL.lon); this.renderTravel(); this.announce('Travel: starting from Mobile, Alabama. Choose where to go.'); }
    else this.el.bar.hidden = true;
  }
  placeFrom(ll, a) {
    if (!ll) return null;
    const c = a && this.profById.get(a.id);
    return { lat: ll.lat, lon: ll.lon, name: a ? `${a.name}` : `Ocean (${formatLatLon(ll.lat, ll.lon)})`, exact: true, area: a };
  }
  measurePick(ll, a) {
    const p = this.placeFrom(ll, a); if (!p) return;
    if (!this.m.a || this.m.b) { this.m = { a: p, b: null }; this.view.clearArcs(); this.view.removePin('m-b'); this.distLabel.off = true; }
    else this.m.b = p;
    this.updateMeasure();
  }
  updateMeasure() {
    const { a, b } = this.m;
    if (a) this.view.setPin('m-a', a.lat, a.lon);
    if (b) {
      this.view.setPin('m-b', b.lat, b.lon);
      this.view.setArc('m', a, b, { color: 0xffd25a });
      const mid = greatCircle(a, b, 2)[1]; Object.assign(this.distLabel, { lat: mid.lat, lon: mid.lon, off: false });
      this.distLabel.el.textContent = formatDistance(distanceKm(a, b), this.settings().units); this.distLabel.w = 0;
    }
    this.labelDirty = true; this.renderMeasure();
  }
  renderMeasure() {
    const { a, b } = this.m, u = this.settings().units, bar = this.el.bar; bar.hidden = false;
    if (!a) { bar.innerHTML = `<strong>Measure</strong><span>Tap the globe to choose a starting point.</span><button type="button" class="we-btn ghost" data-bar="close">Done</button>`; return; }
    if (!b) { bar.innerHTML = `<strong>From ${esc(a.name)}</strong><span>Now tap a second place.</span><button type="button" class="we-btn ghost" data-bar="close">Done</button>`; return; }
    const km = distanceKm(a, b), hrs = km / 850;
    bar.innerHTML = `<div><strong>${esc(a.name)} → ${esc(b.name)}</strong><div class="big">${formatDistance(km, u)}</div>
      <span style="color:var(--we-muted);font-size:13px">Shortest path over the curved Earth, heading ${compassWord(bearing(a, b))} at the start. A jet at about ${u === 'mi' ? '530 mph' : '850 km/h'} would need about ${hrs < 1 ? Math.max(5, Math.round(hrs * 60 / 5) * 5) + ' minutes' : (Math.round(hrs * 2) / 2) + ' hours'}.</span></div>
      <button type="button" class="we-btn ghost" data-bar="swap">Measure another</button><button type="button" class="we-btn ghost" data-bar="close">Done</button>`;
    this.announce(`${a.name} to ${b.name}: ${formatDistance(km, u)}.`);
  }

  // ---------- travel ----------
  travelPick(ll, a) {
    if (this.travelAnim) return;
    const p = this.placeFrom(ll, a); if (!p) return;
    const c = a && this.profById.get(a.id);
    if (c && c.capitals) { const k = c.capitals[0]; Object.assign(p, { lat: k.lat, lon: k.lon, name: `${k.name}, ${c.name}`, area: a }); }
    this.m.b = p; this.view.setPin('m-b', p.lat, p.lon); this.view.setArc('t-preview', this.m.a, p, { color: 0xffd25a, dashed: true });
    this.renderTravel();
  }
  renderTravel() {
    const { a, b } = this.m, bar = this.el.bar; bar.hidden = false;
    const fromSel = `<label style="font-size:13px;color:var(--we-muted)">From <select id="we-from" style="font:inherit;color:inherit;background:rgba(0,0,0,.35);border:1px solid var(--we-line);border-radius:8px;padding:4px 6px">
      <option value="home">Mobile, Alabama</option>${['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'].map(k => `<optgroup label="${k}">${this.profiles.filter(c => c.capitals && c.cont === k && c.kind === 'country').sort((x, y) => x.capitals[0].name.localeCompare(y.capitals[0].name)).map(c => `<option value="${c.id}" ${a && a.id === c.id ? 'selected' : ''}>${esc(c.capitals[0].name)}, ${esc(c.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>`;
    if (!b) { bar.innerHTML = `<strong>Travel</strong>${fromSel}<span>Tap a country (we’ll fly to its capital) or search for a place.</span><button type="button" class="we-btn ghost" data-bar="close">Done</button>`; return; }
    bar.innerHTML = `<div><strong>${esc(a.name)} → ${esc(b.name)}</strong><div style="color:var(--we-muted);font-size:13px">${formatDistance(distanceKm(a, b), this.settings().units)} along the shortest path</div></div>${fromSel}
      <button type="button" class="we-btn" data-bar="go">Fly there ✈</button><button type="button" class="we-btn ghost" data-bar="close">Done</button>`;
  }
  setTravelFrom(id) {
    if (id === 'home') this.m.a = { ...MOBILE_AL };
    else { const c = this.profById.get(id), k = c.capitals[0]; this.m.a = { id, lat: k.lat, lon: k.lon, name: `${k.name}, ${c.name}` }; }
    this.view.setPin('m-a', this.m.a.lat, this.m.a.lon);
    if (this.m.b) this.view.setArc('t-preview', this.m.a, this.m.b, { color: 0xffd25a, dashed: true });
    this.renderTravel();
  }
  travelGo() {
    const { a, b } = this.m; if (!a || !b) return;
    this.view.removeArc('t-preview'); this.closePanel();
    const km = distanceKm(a, b), pts = greatCircle(a, b, 200), distCam = Math.min(3.2, 1.55 + km / 9000);
    const arrive = () => {
      this.travelAnim = null; this.view.removePin('plane'); this.view.setArc('t', a, b, { color: 0xffd25a, progress: 1 });
      this.sound.play('arrive');
      this.el.bar.innerHTML = `<div><strong>You arrived in ${esc(b.name)}</strong><div style="color:var(--we-muted);font-size:13px">${formatDistance(km, this.settings().units)} from ${esc(a.name)}</div></div>
        <button type="button" class="we-btn ghost" data-bar="again">Travel again</button><button type="button" class="we-btn ghost" data-bar="close">Done</button>`;
      this.announce(`You arrived in ${b.name}.`);
      if (b.area) this.select(b.area, { fly: false, tab: 'overview' });
      this.flyToPoint(b.lat, b.lon, 1.6);
    };
    this.el.bar.innerHTML = `<strong>Flying to ${esc(b.name)}…</strong><button type="button" class="we-btn ghost" data-bar="skip">Skip</button>`;
    if (this.reduced()) return arrive();
    this.sound.play('whoosh');
    this.view.flyTo(a.lat, a.lon, distCam, { duration: 900, onDone: () => {
      this.travelAnim = this.view.flyTo(b.lat, b.lon, distCam, { duration: Math.min(6500, 2600 + km / 3), arcBoost: true,
        onProgress: (t, e) => { const p = pts[Math.round(e * (pts.length - 1))]; this.view.setPin('plane', p.lat, p.lon, 0.06); this.view.setArc('t', a, b, { color: 0xffd25a, progress: e }); },
        onDone: arrive });
      this.travelAnim.onCancel = () => { this.travelAnim = null; };
    } });
  }

  // ---------- search ----------
  buildIndex() {
    if (this.index) return this.index;
    const idx = [], norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (const a of this.areas) { const c = this.profById.get(a.id); idx.push({ kind: 'country', a, c, name: a.name, keys: [a.name, a.admin, a.long, ...(c ? [c.official, ...(c.alt || [])] : [])].filter(Boolean).map(norm), sub: c ? (c.kind === 'territory' ? 'Territory' : 'Country') + ' · ' + (c.cont || a.cont) : a.cont }); }
    for (const c of this.profiles) for (const k of c.capitals || []) idx.push({ kind: 'capital', c, k, name: k.name, keys: [norm(k.name)], sub: `Capital of ${c.name}` });
    for (const f of this.features) idx.push({ kind: 'feature', f, name: f.name, keys: [f.name, ...(f.alt || [])].map(norm), sub: f.type });
    // finished 3D destinations can be searched too (Machu Picchu is already in the landmark list)
    for (const x of DESTINATIONS) if (!this.features.some(f => f.id === x.id)) { const f = { ...x, type: '3D destination', text: x.line, zoom: 0.35, dest: true }; idx.push({ kind: 'feature', f, name: x.name, keys: [x.name, x.name.replace(/^The /, ''), ...(x.alt || [])].map(norm), sub: '3D destination' }); }
    this.norm = norm; return (this.index = idx);
  }
  search(q) {
    const n = this.norm ? this.norm(q.trim()) : q.trim().toLowerCase(); this.buildIndex(); const nq = this.norm(q.trim());
    if (!nq) return [];
    const scored = [];
    for (const it of this.index) {
      let best = 0;
      for (const k of it.keys) { if (k === nq) best = Math.max(best, 100); else if (k.startsWith(nq)) best = Math.max(best, 80); else if (k.includes(' ' + nq)) best = Math.max(best, 60); else if (nq.length > 2 && k.includes(nq)) best = Math.max(best, 40); }
      if (best) scored.push([best + (it.c ? 8 : 0) + (it.kind === 'country' ? 2 : 0), it]);
    }
    return scored.sort((x, y) => y[0] - x[0]).slice(0, 8).map(s => s[1]);
  }
  renderResults(list) {
    const ul = $('#we-results'), inp = $('#we-q');
    this.results = list; this.resIdx = list.length ? 0 : -1;
    if (!inp.value.trim()) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
    ul.innerHTML = list.length ? list.map((it, i) => {
      const flag = it.c && it.c.flag && it.kind !== 'feature' ? `<img src="assets/flags/${esc(it.c.flag)}" alt="">` : `<span class="ic" aria-hidden="true">${it.kind === 'feature' ? '▲' : it.kind === 'capital' ? '★' : '◯'}</span>`;
      return `<li role="option" id="we-r${i}" data-i="${i}" aria-selected="${i === 0}">${flag}<div>${esc(it.name)}<small>${esc(it.sub)}</small></div></li>`;
    }).join('') : `<li class="none" role="option" aria-disabled="true">No match yet. Try a country, capital, or landmark.</li>`;
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); inp.setAttribute('aria-activedescendant', list.length ? 'we-r0' : '');
  }
  choose(it) {
    $('#we-q').value = ''; this.renderResults([]); $('#we-q').blur();
    if (!it) return;
    const pt = it.kind === 'capital' ? { lat: it.k.lat, lon: it.k.lon, name: `${it.k.name}, ${it.c.name}`, area: this.areaById.get(it.c.id) }
      : it.kind === 'feature' ? { lat: it.f.lat, lon: it.f.lon, name: it.f.name, area: null }
      : { lat: it.c && it.c.capitals ? it.c.capitals[0].lat : it.a.ly, lon: it.c && it.c.capitals ? it.c.capitals[0].lon : it.a.lx, name: it.a.name, area: it.a };
    if (this.tool === 'measure') { if (!this.m.a || this.m.b) this.m = { a: pt, b: null }; else this.m.b = pt; this.updateMeasure(); this.flyToPoint(pt.lat, pt.lon, Math.max(1.6, this.view.view().dist)); return; }
    if (this.tool === 'travel') { this.m.b = pt; this.view.setPin('m-b', pt.lat, pt.lon); this.view.setArc('t-preview', this.m.a, pt, { color: 0xffd25a, dashed: true }); this.renderTravel(); return; }
    if (this.finder.active) { this.toast('Search is paused during the challenge'); return; }
    if (it.kind === 'feature') return this.openFeature(it.f);
    if (it.kind === 'capital') { this.select(this.areaById.get(it.c.id)); this.flyToPoint(it.k.lat, it.k.lon, 1.5); return; }
    this.select(it.a, { fly: true, tab: 'overview' });
  }

  // ---------- popovers / reticle ----------
  togglePop(id, btn) {
    const el = $('#' + id), open = el.hidden;
    this.closePops();
    if (open) { el.hidden = false; btn.setAttribute('aria-expanded', 'true'); (el.querySelector('input,select,button') || el).focus({ preventScroll: true }); }
  }
  closePops() { $$('.we-pop').forEach(p => p.hidden = true); $$('[data-tool][aria-expanded]').forEach(b => b.setAttribute('aria-expanded', 'false')); }
  showReticle() {
    if (!this.reticle) { this.reticle = document.createElement('div'); this.reticle.className = 'we-reticle'; this.reticle.setAttribute('aria-hidden', 'true');
      this.reticle.innerHTML = '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="11" fill="none" stroke="#f3cf73" stroke-width="2"/><path d="M20 2v10M20 28v10M2 20h10M28 20h10" stroke="#f3cf73" stroke-width="2"/></svg>';
      Object.assign(this.reticle.style, { position: 'absolute', width: '40px', height: '40px', zIndex: 4, pointerEvents: 'none', filter: 'drop-shadow(0 0 3px #000)' });
      this.el.stage.appendChild(this.reticle); }
    const r = this.el.stage.getBoundingClientRect(), o = this.offset || { x: 0, y: 0 };
    this.reticle.style.left = (r.width / 2 - o.x - 20) + 'px'; this.reticle.style.top = (r.height / 2 - o.y - 20) + 'px'; this.reticle.hidden = false;
    const c = this.view.centerLatLon(), a = this.areaAt(c);
    this.announce(a && !this.finderHides() ? `Over ${a.name}` : a ? 'Over land. Press Enter to choose.' : 'Over the ocean');
  }
  hideReticle() { if (this.reticle) this.reticle.hidden = true; }

  // ---------- events ----------
  bindUI() {
    const st = this.el.stage;
    st.setAttribute('tabindex', '0'); st.setAttribute('role', 'region');
    st.setAttribute('aria-label', 'World Explorer globe. Arrow keys turn the globe, plus and minus zoom, Enter chooses the place in the middle.');
    $$('[data-tool]').forEach(b => b.addEventListener('click', () => {
      const t = b.dataset.tool;
      if (t === 'layers') return this.togglePop('we-layers', b);
      if (t === 'list') return this.togglePop('we-list', b);
      if (t === 'settings') return this.togglePop('we-settings', b);
      if (t === 'teach') return this.togglePop('we-teach', b);
      this.closePops();
      if (t === 'finder') { if (this.finder.active) this.finder.close(); else { this.setTool(null); this.select(null); this.finder.open(); } $$('[data-tool=finder]')[0].setAttribute('aria-pressed', this.finder.active); return; }
      this.setTool(t);
    }));
    $$('[data-move]').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.move;
      if (m === 'in') this.view.zoomBy(0.8); else if (m === 'out') this.view.zoomBy(1.25);
      else if (m === 'home') this.homeView();
      else if (m === '2d') { const to = this.kind === '2d' ? '3d' : '2d'; this.setSetting({ view2d: to === '2d' }); this.makeView(to); this.buildLabels(); }
    }));
    // layers
    $$('input[name=we-base]').forEach(i => i.addEventListener('change', () => this.setBase(i.value)));
    $$('input[data-layer]').forEach(i => i.addEventListener('change', () => { this.layers[i.dataset.layer] = i.checked; if (i.dataset.layer === 'heritage') return this.setHeritage(i.checked); if (i.dataset.layer === 'expeditions') return this.setExpeditions(i.checked); if (i.dataset.layer === 'currents') return this.setCurrents(i.checked); if (i.dataset.layer === 'history') return this.setHistory(i.checked); this.applyLayers(); this.redrawOverlay(); }));
    this.el.labels.addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b) this.openHistory(this.themes.cache.history.places.find(p => p.id === b.dataset.hist)); });
    $('#we-theme').addEventListener('change', e => this.setTheme(e.target.value));
    $('#we-exp-legend').addEventListener('click', e => { const b = e.target.closest('[data-exp]'); if (b) this.focusExpedition(b.dataset.exp); });
    $('#we-legend').addEventListener('click', e => { if (e.target.closest('[data-theme-off]')) this.setTheme('none'); });

    $$('input[name=we-sun]').forEach(i => i.addEventListener('change', () => { this.layers.sun = i.value; this.applyLayers(); $('#we-time-box').hidden = i.value !== 'real'; }));
    const time = $('#we-time'), tout = $('#we-time-out');
    const showT = d => { tout.textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); time.value = d.getHours() * 60 + d.getMinutes(); };
    showT(new Date());
    time.addEventListener('input', () => { const d = new Date(); d.setHours(0, +time.value, 0, 0); this.view.setTime(d); this.view.timeSpeed = 0; showT(d); $('[data-time=play]').setAttribute('aria-pressed', 'false'); });
    $$('[data-time]').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.time === 'now') { this.view.timeSpeed = 0; this.view.setTime(new Date()); showT(new Date()); $('[data-time=play]').setAttribute('aria-pressed', 'false'); }
      else { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); this.view.timeSpeed = on ? 2400 : 0; }
    }));
    this.showTime = showT;
    // list
    const CONTS = ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'];
    const item = c => `<li><button type="button" data-goto="${c.id}">${c.flag ? `<img src="assets/flags/${c.flag}" alt="" loading="lazy">` : ''}<span>${esc(c.name)}</span><small>${c.kind === 'territory' ? 'territory' : c.capitals ? esc(c.capitals[0].name) : ''}</small></button></li>`;
    $('#we-list-items').innerHTML = CONTS.map(k => { const cs = this.profiles.filter(c => c.cont === k && c.kind === 'country'); return `<li class="we-list-group"><h3>${k} <small>${cs.length}</small></h3><ul>${cs.map(item).join('')}</ul></li>`; }).join('')
      + `<li class="we-list-group"><h3>Territories and other areas <small>${this.profiles.filter(c => c.kind === 'territory').length}</small></h3><ul>${this.profiles.filter(c => c.kind === 'territory').map(item).join('')}</ul></li>`;
    // settings
    $('#we-level').addEventListener('change', e => { this.setSetting({ difficulty: e.target.value }); if (this.selected) this.openPanel(); });
    $('#we-units').addEventListener('change', e => { this.setSetting({ units: e.target.value }); if (this.selected) this.openPanel(); if (this.tool === 'measure' && this.m.b) this.updateMeasure(); });
    $('#we-gfx').addEventListener('change', e => { this.setSetting({ graphics: e.target.value }); this.presetName = e.target.value === 'auto' ? autoPreset() : e.target.value; this.overlayCanvas = null; if (this.kind === '3d') { this.makeView('3d'); } this.toast(`Graphics: ${this.presetName}`); });
    $('#we-motion').addEventListener('change', e => { this.setSetting({ motion: e.target.value }); this.applyLayers(); });
    $('#we-sound').addEventListener('change', e => { this.setSetting({ sound: { muted: !e.target.checked } }); if (e.target.checked) this.sound.play('select'); });
    $('#we-intro-set').addEventListener('change', e => this.setSetting({ skipIntro: !e.target.checked }));
    // search
    const inp = $('#we-q'), ul = $('#we-results');
    inp.addEventListener('input', () => this.renderResults(this.search(inp.value)));
    inp.addEventListener('keydown', e => {
      const n = this.results ? this.results.length : 0;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!n) return; this.resIdx = (this.resIdx + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
        $$('li[role=option]', ul).forEach((li, i) => li.setAttribute('aria-selected', i === this.resIdx)); inp.setAttribute('aria-activedescendant', 'we-r' + this.resIdx); }
      if (e.key === 'Escape') { inp.value = ''; this.renderResults([]); }
    });
    $('#we-search').addEventListener('submit', e => { e.preventDefault(); if (this.results && this.results[this.resIdx]) this.choose(this.results[this.resIdx]); });
    ul.addEventListener('pointerdown', e => { const li = e.target.closest('li[data-i]'); if (li) { e.preventDefault(); this.choose(this.results[+li.dataset.i]); } });
    inp.addEventListener('blur', () => setTimeout(() => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); }, 150));
    // panel
    this.el.panel.addEventListener('click', e => {
      const t = e.target.closest('[data-tab]'); if (t) { this.tab = t.dataset.tab; this.openPanel(); $(`[data-tab="${this.tab}"]`, this.el.panel).focus(); return; }
      const g = e.target.closest('[data-goto]'); if (g) { this.view.removePin('feature'); this.select(this.areaById.get(g.dataset.goto), { fly: true }); return; }
      const act = e.target.closest('[data-act]'); if (!act) return;
      const a = this.selected;
      ({ close: () => { this.select(null); st.focus(); }, fly: () => this.flyToArea(a),
        'measure-from': () => { const c = this.profById.get(a.id), k = c && c.capitals ? c.capitals[0] : { lat: a.ly, lon: a.lx, name: a.name };
          this.setTool('measure'); this.m.a = { lat: k.lat, lon: k.lon, name: c ? `${k.name}, ${a.name}` : a.name }; this.updateMeasure(); },
        'measure-feature': () => { this.setTool('measure'); this.m.a = { lat: +act.dataset.lat, lon: +act.dataset.lon, name: act.dataset.name }; this.updateMeasure(); },
        'travel-from': () => { this.setTool('travel'); if (this.profById.get(a.id)?.capitals) this.setTravelFrom(a.id); } })[act.dataset.act]?.();
    });
    this.el.panel.addEventListener('keydown', e => {
      const t = e.target.closest('[role=tab]'); if (!t || (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft')) return;
      const tabs = $$('[role=tab]', this.el.panel), i = tabs.indexOf(t), n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      this.tab = n.dataset.tab; this.openPanel(); $(`[data-tab="${this.tab}"]`, this.el.panel).focus();
    });
    this.el.panel.addEventListener('change', e => {
      const r = e.target.closest('.we-quiz input'); if (!r) return;
      const fs = r.closest('fieldset'), c = this.profById.get(this.selected.id), q = c.quiz[+fs.dataset.q], ok = +r.value === q.a;
      $$('label', fs).forEach((l, j) => l.className = j === q.a ? 'good' : (j === +r.value ? 'bad' : ''));
      const why = $('.why', fs); why.hidden = false; why.textContent = (ok ? 'Correct! ' : 'Not quite. ') + q.why; this.announce(why.textContent);
      this.sound.play(ok ? 'good' : 'miss');
    });
    $('#we-list').addEventListener('click', e => { const g = e.target.closest('[data-goto]'); if (g) { this.closePops(); if (this.finder.active) return; this.select(this.areaById.get(g.dataset.goto), { fly: true }); } });
    // bar
    this.el.bar.addEventListener('click', e => {
      const b = e.target.closest('[data-bar]'); if (!b) return;
      ({ close: () => this.setTool(null), swap: () => { this.m = { a: null, b: null }; this.view.clearArcs(); this.view.removePin('m-a'); this.view.removePin('m-b'); this.distLabel.off = true; this.labelDirty = true; this.renderMeasure(); },
        go: () => this.travelGo(), skip: () => this.travelAnim && this.travelAnim.skip(),
        again: () => { const a = this.m.b; this.view.clearArcs(); this.m = { a: { lat: a.lat, lon: a.lon, name: a.name }, b: null }; this.view.removePin('m-b'); this.view.setPin('m-a', a.lat, a.lon); this.renderTravel(); } })[b.dataset.bar]?.();
    });
    this.el.bar.addEventListener('change', e => { if (e.target.id === 'we-from') this.setTravelFrom(e.target.value); });
    this.el.hud.addEventListener('click', e => { this.finder.click(e); $('[data-tool=finder]').setAttribute('aria-pressed', this.finder.active); });
    // keyboard
    document.addEventListener('keydown', e => {
      const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'radio' && document.activeElement.type !== 'checkbox';
      if (e.key === '/' && !typing) { e.preventDefault(); $('#we-q').focus(); return; }
      if (e.key === 'Escape') {
        if (this.introRun) { this.introHandle.skip(); return this.endIntro(); }
        if (this.travelAnim) return this.travelAnim.skip();
        if ($$('.we-pop').some(p => !p.hidden)) return this.closePops();
        if (this.teach.esc()) return;
        if (!this.el.panel.hidden) { this.select(null); st.focus(); return; }
        if (this.tool) return this.setTool(null);
        if (this.finder.active) { this.finder.close(); $('[data-tool=finder]').setAttribute('aria-pressed', 'false'); }
        return;
      }
      if (document.activeElement !== st && document.activeElement !== document.body) return;
      const step = Math.max(0.6, (this.view.view().dist - 1) * (e.shiftKey ? 6 : 2.4));
      const keys = { ArrowLeft: [0, -step], ArrowRight: [0, step], ArrowUp: [step, 0], ArrowDown: [-step, 0] };
      if (keys[e.key]) { e.preventDefault(); this.view.rotateBy(...keys[e.key]); this.showReticle(); return; }
      if (e.key === '+' || e.key === '=') { this.view.zoomBy(0.8); return; }
      if (e.key === '-' || e.key === '_') { this.view.zoomBy(1.25); return; }
      if ((e.key === 'Enter' || e.key === ' ') && document.activeElement === st) {
        e.preventDefault(); const c = this.view.centerLatLon(); this.onPick({ ll: c, pointer: 'keyboard' });
      }
    });
    const setHead = () => { const h = document.querySelector('header.top'); document.documentElement.style.setProperty('--we-head', (h ? h.offsetHeight : 0) + 'px'); };
    setHead(); addEventListener('resize', () => { setHead(); this.applyOffset(true); });
    this.featNote = 'Region labels are placed inside the named area; they are not exact centers.';
  }
  syncSettingsUI() {
    const s = this.settings();
    $('#we-level').value = s.difficulty; $('#we-units').value = s.units; $('#we-gfx').value = s.graphics; $('#we-motion').value = s.motion;
    $('#we-sound').checked = !(s.sound && s.sound.muted); $('#we-intro-set').checked = !s.skipIntro;
    if (P && !P.canSave()) this.toast('Progress can’t be saved in this browser (private mode?)');
  }
  setMode(m) { this.el.app.dataset.mode = m; this.labelDirty = true; requestAnimationFrame(() => this.applyOffset()); if (m === 'finder') this.el.tip.hidden = true; }
  toast(msg) { const t = this.el.toast; t.textContent = msg; t.classList.add('show'); clearTimeout(this.toastT); this.toastT = setTimeout(() => t.classList.remove('show'), 2600); }
  announce(msg) { this.el.live.textContent = ''; setTimeout(() => { this.el.live.textContent = msg; }, 30); }
}

const app = new App();
window.__we = app; // for testing in the browser console
app.init().catch(err => {
  console.error(err);
  const l = $('#we-loading'); l.classList.remove('done');
  l.innerHTML = `<p style="max-width:420px;text-align:center">The map could not load. Check the internet connection and reload the page.</p><button type="button" class="we-btn" onclick="location.reload()">Reload</button>`;
});
