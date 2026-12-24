// Destination extras shared by every scene: field tasks, text guide, ambient sound with captions,
// field photos (saved on this device only), study notebook (summary, photos, sources, related pages),
// "real data vs reconstruction" badge, pause / reset / fullscreen / Esc-to-exit.
import { esc, svg } from './hud.js?v=56';

const IC = {
  task: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="M4 5l1.5 1.5L8 4M4 12l1.5 1.5L8 11M4 19l1.5 1.5L8 18"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v13.5h-6.5A2.5 2.5 0 0 0 11 20"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
  soundOff: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l4 6M21 9l-4 6"/>', soundOn: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  pause: '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>', play: '<path d="M7 4l13 8-13 8z"/>', reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', guide: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>', bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>',
};
const ico = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };

// ---------------------------------------------------------------- ambient sound (WebAudio, synthesized)
class Ambience {
  constructor(onCaption, words) { this.words = Object.assign({ start: 'Wind blows across the mountain ridge.', bird: 'Birds call from the cloud forest.', river: 'The Urubamba River rushes over rocks below.' }, words); this.on = false; this.vol = 0.6; this.cap = onCaption; this.nextBird = 0; this.riverLoud = false; }
  start() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return false;
      const ctx = this.ctx = new C(); this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
      const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate); const d = noise.getChannelData(0); let b = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.985 * b + 0.015 * w; d[i] = b * 6 + w * 0.08; } // brown-ish noise
      const src = (gain, f, q, type = 'lowpass') => { const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; s.playbackRate.value = 0.7 + Math.random() * 0.6; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ctx.createGain(); g.gain.value = gain; s.connect(fl).connect(g).connect(this.master); s.start(); return { g, fl }; };
      this.wind = src(0.5, 420, 0.7); this.river = src(0.0, 900, 0.5, 'bandpass');
      const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 180; lfo.connect(lg).connect(this.wind.fl.frequency); lfo.start();
    }
    this.ctx.resume(); this.on = true; this.master.gain.setTargetAtTime(this.vol * 0.5, this.ctx.currentTime, 0.6);
    this.cap(this.words.start); return true;
  }
  stop() { if (!this.ctx) return; this.on = false; this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); }
  setVolume(v) { this.vol = v; if (this.on && this.ctx) this.master.gain.setTargetAtTime(v * 0.5, this.ctx.currentTime, 0.2); }
  bird() {
    const ctx = this.ctx, t = ctx.currentTime; const n = 2 + Math.floor(Math.random() * 4); const base = 2200 + Math.random() * 1800;
    for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; const t0 = t + i * (0.11 + Math.random() * 0.06);
      o.frequency.setValueAtTime(base, t0); o.frequency.exponentialRampToValueAtTime(base * (1.25 + Math.random() * 0.4), t0 + 0.07);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.1);
      o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + 0.12); }
    this.cap(this.words.bird);
  }
  /** near = 0..1 closeness to forest, river = 0..1 closeness to the river */
  update(now, forest, river) {
    if (!this.on || !this.ctx) return;
    this.river.g.gain.setTargetAtTime(river * 0.9, this.ctx.currentTime, 0.5);
    this.wind.g.gain.setTargetAtTime(0.25 + 0.35 * (1 - river), this.ctx.currentTime, 0.8);
    if (river > 0.35 && !this.riverLoud) { this.riverLoud = true; this.cap(this.words.river); } else if (river < 0.2) this.riverLoud = false;
    if (now > this.nextBird) { this.nextBird = now + 5000 + Math.random() * 9000; if (forest > 0.3) this.bird(); }
  }
}

export class Extras {
  /**
   * opts: { stage, hud, cfg, controls, canvas, renderFrame(), passport, world, getView() }
   */
  constructor(o) {
    Object.assign(this, o); const cfg = o.cfg, stage = o.stage; this.id = cfg.id;
    this.taskKey = 'mw-destination.' + cfg.id + '.tasks.v1'; this.photoKey = 'mw-destination.' + cfg.id + '.photos.v1'; this.discKey = 'mw-destination.' + cfg.id + '.found.v1';
    this.done = new Set(store.get(this.taskKey, []).filter(id => cfg.tasks.some(t => t.id === id)));
    this.paused = false; this.active = null; this.seen = {};
    const tools = stage.querySelector('.dx-tools');
    tools.insertAdjacentHTML('afterbegin', `
      <button type="button" class="dx-ic" id="dx-taskbtn" aria-expanded="false" aria-controls="dx-tasks" title="Field tasks">${ico('task')}<span class="sr-only">Field tasks</span><i class="dx-badge" id="dx-taskcount"></i></button>
      <button type="button" class="dx-ic" id="dx-studybtn" aria-expanded="false" aria-controls="dx-study" title="Study notebook: summary, photos, sources">${ico('book')}<span class="sr-only">Study notebook</span></button>
      <button type="button" class="dx-ic" id="dx-photobtn" title="Take a field photo">${ico('camera')}<span class="sr-only">Take a field photo</span></button>
      <button type="button" class="dx-ic" id="dx-soundbtn" aria-pressed="false" title="Ambient sound (off)">${ico('soundOff')}<span class="sr-only">Ambient sound</span></button>
      <button type="button" class="dx-ic" id="dx-pausebtn" aria-pressed="false" title="Pause (P)">${ico('pause')}<span class="sr-only">Pause</span></button>
      <button type="button" class="dx-ic" id="dx-resetbtn" title="Reset the view (R)">${ico('reset')}<span class="sr-only">Reset the view</span></button>
      <button type="button" class="dx-ic" id="dx-fullbtn" aria-pressed="false" title="Full screen (F)">${ico('full')}<span class="sr-only">Full screen</span></button>`);
    const set = stage.querySelector('#dx-settings');
    set.querySelector('.dx-check').insertAdjacentHTML('beforebegin', `
      <fieldset><legend>Sound</legend>
        <label class="dx-check"><input type="checkbox" id="dx-snd"> Ambient sound (wind, river, birds)</label>
        <label class="dx-range"><span>Volume</span><input type="range" id="dx-vol" min="0" max="1" step="0.05" value="0.6"></label>
        <label class="dx-check"><input type="checkbox" id="dx-caps" checked> Show sound captions</label></fieldset>
      <label class="dx-check"><input type="checkbox" id="dx-guide"> Show the field guide</label>`);
    const title = stage.querySelector('.dx-title');
    title.insertAdjacentHTML('beforeend', `<button type="button" class="dx-real" id="dx-real" title="What is real data and what is reconstructed?"><span class="dx-dot real"></span>${esc(cfg.realLabel.real)}<span class="dx-dot recon"></span>${esc(cfg.realLabel.recon)}</button>`);
    stage.querySelector('#dx-hud').insertAdjacentHTML('beforeend', `
      <section class="dx-panel dx-left" id="dx-tasks" hidden aria-labelledby="dx-tasks-h">
        <button type="button" class="dx-x" data-close="dx-tasks" aria-label="Close field tasks">${svg('close')}</button>
        <small class="dx-kick">Field tasks · ${cfg.tasks.length} to complete</small><h2 id="dx-tasks-h">Observe like a geographer</h2>
        <p class="dx-sub">${esc(cfg.objective)}</p>
        <ol class="dx-tasklist" id="dx-tasklist"></ol>
        <p class="dx-note">Finish every task, then press <b>Passport check</b> to earn the stamp. Free exploration never locks.</p>
      </section>
      <section class="dx-panel dx-wide" id="dx-study" hidden aria-labelledby="dx-study-h">
        <button type="button" class="dx-x" data-close="dx-study" aria-label="Close the study notebook">${svg('close')}</button>
        <small class="dx-kick">Study notebook</small><h2 id="dx-study-h">${esc(cfg.title)}</h2>
        <div class="dx-tabs" role="tablist">${['Summary', 'Field photos', 'Sources', 'Related pages'].map((t, i) => `<button type="button" role="tab" id="dx-tab${i}" aria-controls="dx-tp${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
        <div class="dx-tp" id="dx-tp0" role="tabpanel" aria-labelledby="dx-tab0"></div>
        <div class="dx-tp" id="dx-tp1" role="tabpanel" aria-labelledby="dx-tab1" hidden></div>
        <div class="dx-tp" id="dx-tp2" role="tabpanel" aria-labelledby="dx-tab2" hidden></div>
        <div class="dx-tp" id="dx-tp3" role="tabpanel" aria-labelledby="dx-tab3" hidden></div>
      </section>
      <div class="dx-taskbar" id="dx-taskbar" hidden role="status" aria-live="polite"></div>
      <div class="dx-guide" id="dx-guidebox" hidden role="status" aria-live="polite"><span class="dx-guide-av" aria-hidden="true">${ico('guide')}</span><div><b>${esc(cfg.guide.name)}</b><p id="dx-guidetext"></p></div><button type="button" class="dx-x" id="dx-guidex" aria-label="Hide the field guide">${svg('close')}</button></div>
      <div class="dx-caption" id="dx-caption" hidden aria-live="polite"></div>
      <div class="dx-pausebadge" id="dx-pausebadge" hidden>${ico('pause')} Paused — press P or the play button to continue</div>`);
    const $ = (id) => stage.querySelector('#' + id); this.$ = $;
    // panels
    const toggle = (btn, panel) => btn.addEventListener('click', () => { const open = $(panel).hidden; this.closePanels(); $(panel).hidden = !open; btn.setAttribute('aria-expanded', String(open)); if (open) { this.hud.hideCard(); this.$('dx-guidebox').hidden = true; this.refresh(); $(panel).querySelector('h2').setAttribute('tabindex', '-1'); $(panel).querySelector('h2').focus({ preventScroll: true }); } });
    toggle($('dx-taskbtn'), 'dx-tasks'); toggle($('dx-studybtn'), 'dx-study');
    stage.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { $(b.dataset.close).hidden = true; this.syncExpanded(); }));
    $('dx-real').addEventListener('click', () => { this.closePanels(); $('dx-study').hidden = false; this.tab(2); this.syncExpanded(); });
    stage.querySelectorAll('.dx-tabs [role=tab]').forEach((t, i) => { t.addEventListener('click', () => this.tab(i)); t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = (i + (e.key === 'ArrowRight' ? 1 : 3)) % 4; this.tab(n); stage.querySelector('#dx-tab' + n).focus(); } }); });
    // sound
    this.amb = new Ambience((t) => this.caption(t), cfg.soundWords);
    try { const sv = window.ExplorerPassport.getSettings().sound; if (sv && typeof sv.ambience === 'number') { this.amb.vol = sv.ambience; this.$('dx-vol').value = sv.ambience; } } catch (e) { }
    const setSound = (on) => { if (on) { if (!this.amb.start()) { o.hud.toast('This browser cannot play sound.'); on = false; } } else this.amb.stop();
      $('dx-soundbtn').setAttribute('aria-pressed', String(on)); $('dx-soundbtn').innerHTML = ico(on ? 'soundOn' : 'soundOff') + '<span class="sr-only">Ambient sound</span>'; $('dx-soundbtn').title = 'Ambient sound (' + (on ? 'on' : 'off') + ')'; $('dx-snd').checked = on; if (!on) $('dx-caption').hidden = true; };
    $('dx-soundbtn').addEventListener('click', () => setSound(!this.amb.on)); $('dx-snd').addEventListener('change', (e) => setSound(e.target.checked));
    $('dx-vol').addEventListener('input', (e) => this.amb.setVolume(+e.target.value));
    this.capsOn = true; $('dx-caps').addEventListener('change', (e) => { this.capsOn = e.target.checked; if (!this.capsOn) $('dx-caption').hidden = true; });
    // guide
    const gs = window.ExplorerPassport ? window.ExplorerPassport.getSettings().guide !== false : true; this.guideOn = store.get('mw-destination.guide', gs);
    $('dx-guide').checked = this.guideOn;
    $('dx-guide').addEventListener('change', (e) => { this.guideOn = e.target.checked; store.set('mw-destination.guide', this.guideOn); if (!this.guideOn) $('dx-guidebox').hidden = true; else this.say('start', true); });
    $('dx-guidex').addEventListener('click', () => { this.guideOn = false; $('dx-guide').checked = false; store.set('mw-destination.guide', false); $('dx-guidebox').hidden = true; o.hud.toast('Field guide hidden. Turn it back on in Settings.'); });
    // photo, pause, reset, fullscreen
    $('dx-photobtn').addEventListener('click', () => this.photo());
    $('dx-pausebtn').addEventListener('click', () => this.setPaused(!this.paused));
    $('dx-resetbtn').addEventListener('click', () => this.reset());
    $('dx-fullbtn').addEventListener('click', () => this.fullscreen());
    document.addEventListener('fullscreenchange', () => $('dx-fullbtn').setAttribute('aria-pressed', String(document.fullscreenElement === stage)));
    if (!stage.requestFullscreen) $('dx-fullbtn').hidden = true;
    // keys: P pause, R reset, F fullscreen, Esc closes things, Esc twice leaves
    this.escAt = 0;
    stage.addEventListener('keydown', (e) => {
      const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'p' || e.key === 'P') { e.preventDefault(); this.setPaused(!this.paused); }
      else if (e.key === 'r' || e.key === 'R' || e.key === 'Home') { e.preventDefault(); this.reset(); }
      else if (e.key === 'f' || e.key === 'F') { e.preventDefault(); this.fullscreen(); }
      else if (e.key === 'Escape') this.escape(e);
    });
    // tasks: clicks on the scene
    let downAt = null;
    o.canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY, performance.now()]; });
    o.canvas.addEventListener('pointerup', (e) => { if (!downAt || (!this.active && !(this.cfg.discoveries || []).length)) return; const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); if (moved < 6 && performance.now() - downAt[2] < 600) this.pick(e); });
    this.renderTasks(); this.updateBadge();
    // small screens: tools row sits right under the title card
    const lay = () => { const tb = title.getBoundingClientRect(), sb = stage.getBoundingClientRect(); stage.style.setProperty('--dx-tools-top', Math.round(tb.bottom - sb.top + 8) + 'px'); };
    if (window.ResizeObserver) new ResizeObserver(lay).observe(stage); lay();
  }
  closePanels() { this.stage.querySelectorAll('.dx-panel,.dx-pop').forEach(p => p.hidden = true); this.syncExpanded(); }
  syncExpanded() { this.stage.querySelectorAll('[aria-controls]').forEach(b => { const p = this.stage.querySelector('#' + b.getAttribute('aria-controls')); if (p && p.classList && (p.classList.contains('dx-panel') || p.classList.contains('dx-pop'))) b.setAttribute('aria-expanded', String(!p.hidden)); }); }
  tab(i) { this.stage.querySelectorAll('.dx-tabs [role=tab]').forEach((t, k) => t.setAttribute('aria-selected', String(k === i))); for (let k = 0; k < 4; k++) this.$('dx-tp' + k).hidden = k !== i; this.refresh(); }
  // ---------------------------------------------------------- guide + captions
  say(key, force) {
    const line = this.cfg.guide.lines[key]; if (!line || !this.guideOn) return; if (this.seen[key] && !force) return; this.seen[key] = true;
    this.$('dx-guidetext').textContent = line; this.$('dx-guidebox').hidden = false;
  }
  caption(t) { if (!this.capsOn || !this.amb.on) return; const c = this.$('dx-caption'); c.textContent = '[' + t + ']'; c.hidden = false; clearTimeout(this._ct); this._ct = setTimeout(() => { c.hidden = true; }, 4200); }
  // ---------------------------------------------------------- tasks
  renderTasks() {
    const list = this.$('dx-tasklist');
    list.innerHTML = this.cfg.tasks.map((t, i) => { const done = this.done.has(t.id); const st = this.state(t);
      return `<li class="${done ? 'done' : ''}"><div class="dx-task-h"><span class="dx-num">${done ? svg('check') : i + 1}</span><div><b>${esc(t.title)}</b><small>${esc(t.kind)}</small></div></div>
        <p>${esc(t.prompt)}</p>${st ? `<p class="dx-prog2">${esc(st)}</p>` : ''}
        ${done ? `<p class="dx-explain"><b>Why it matters:</b> ${esc(t.explain)}</p>` : `<div class="dx-task-actions"><button type="button" class="dx-btn small" data-start="${t.id}">${ico('target')} ${this.active === t ? 'Working on it…' : 'Start'}</button>
          <button type="button" class="dx-btn small ghost" data-hint="${t.id}">${ico('bulb')} Hint</button></div><p class="dx-hint" id="dx-hint-${t.id}" hidden>${esc(t.hint)}</p>`}</li>`; }).join('');
    const ds = this.cfg.discoveries || []; if (ds.length) { const found = new Set(store.get(this.discKey, []));
      list.insertAdjacentHTML('beforeend', `<li class="dx-disc"><div class="dx-task-h"><span class="dx-num">${ico('bulb')}</span><div><b>Hidden discoveries · ${found.size} of ${ds.length}</b><small>Optional · just for fun</small></div></div>
        <p>Some places hide a surprise. Click them while no task is running.</p>${ds.map(d => found.has(d.id) ? `<p class="dx-explain"><b>${esc(d.title)}:</b> ${esc(d.text)}</p>` : `<details><summary>Hint</summary><p>${esc(d.hint)}</p></details>`).join('')}</li>`); }
    list.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', () => this.startTask(b.dataset.start)));
    list.querySelectorAll('[data-hint]').forEach(b => b.addEventListener('click', () => { const h = this.$('dx-hint-' + b.dataset.hint); h.hidden = !h.hidden; }));
  }
  state(t) { if (t.type === 'trace') { const got = (this.progress && this.progress[t.id]) || []; return got.length ? `Found ${got.length} of ${t.parts.length}: ${got.join(', ')}` : ''; } return ''; }
  startTask(id) {
    const t = this.cfg.tasks.find(x => x.id === id); if (!t) return; this.active = t; this.progress = this.progress || {};
    this.$('dx-tasks').hidden = true; this.syncExpanded(); this.$('dx-guidebox').hidden = true;
    this.tip = this.guideOn ? this.cfg.guide.lines['task:' + id] : null;
    this.showBar(); if (t.view) this.controls.flyTo(t.view, 3); if (t.onStart) t.onStart(this);
  }
  showBar(msg) {
    const t = this.active, bar = this.$('dx-taskbar'); if (!t) { bar.hidden = true; return; }
    const choice = t.type === 'compare';
    const ready = choice ? t.ready(this) : true;
    bar.innerHTML = `<div><small>Field task</small><b>${esc(t.title)}</b><p>${esc(msg || t.short)}</p>${this.tip && !msg ? `<p class="dx-tip">${ico('guide')} ${esc(this.tip)}</p>` : ''}
      ${choice ? `<div class="dx-cmp">${t.choices.map((c, i) => `<button type="button" class="dx-btn small ${ready ? '' : 'ghost'}" data-c="${i}" ${ready ? '' : 'disabled'}>${esc(c)}</button>`).join('')}</div>${ready ? '' : `<p class="dx-note">${esc(t.lockedNote)}</p>`}` : ''}</div>
      <div class="dx-tb-act"><button type="button" class="dx-btn small ghost" id="dx-tbhint">${ico('bulb')} Hint</button><button type="button" class="dx-btn small ghost" id="dx-tbstop">Stop</button></div>`;
    bar.hidden = false;
    bar.querySelector('#dx-tbhint').addEventListener('click', () => this.showBar(t.hint));
    bar.querySelector('#dx-tbstop').addEventListener('click', () => { if (t.onEnd) t.onEnd(this); this.active = null; bar.hidden = true; this.renderTasks(); });
    bar.querySelectorAll('[data-c]').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.c; if (i === t.answer(this)) this.complete(t); else this.showBar('Not quite. ' + t.wrong); }));
  }
  pick(e) {
    const t = this.active; if (t && t.type === 'compare') return;
    const p = this.world.pick(e.clientX, e.clientY); if (!p) return;
    if (!t) { this.discover(p); return; }
    if (t.type === 'find') { const d = Math.hypot(p.x - t.at[0], p.z - t.at[1]); if (d <= t.radius) this.complete(t); else this.showBar(d < t.radius * 4 ? 'Very close! Look carefully nearby.' : 'Not there. ' + t.short); }
    else if (t.type === 'trace') {
      const part = t.check(p.x, p.z); const got = this.progress[t.id] = this.progress[t.id] || [];
      if (!part) this.showBar((t.miss || 'That spot is not on the river. ') + t.short);
      else if (got.includes(part)) this.showBar(t.again ? t.again(part) : `You already marked the ${part} part. Find another side.`);
      else { got.push(part); this.world.marker && this.world.marker(p); if (got.length >= t.parts.length) this.complete(t); else this.showBar(`${t.hit ? t.hit(part) : `Yes — that is the river on the ${part} side.`} ${got.length} of ${t.parts.length} found.`); }
    }
  }
  complete(t) {
    if (t.onEnd) t.onEnd(this);
    setTimeout(() => this.world.clearMarkers && this.world.clearMarkers(), 4000);
    this.done.add(t.id); store.set(this.taskKey, [...this.done]); this.active = null; this.$('dx-taskbar').hidden = true;
    this.hud.toast(`${svg('check')} Task complete: <b>${esc(t.title.replace(/[.?!]$/, ''))}</b>. ${esc(t.explain)}`, 9000);
    this.updateBadge(); this.renderTasks(); this.say(this.allDone() ? 'allTasks' : 'taskDone', true);
    this.onChange && this.onChange();
  }
  discover(p) {
    const found = new Set(store.get(this.discKey, []));
    for (const d of this.cfg.discoveries || []) {
      if (found.has(d.id) || !d.at || Math.hypot(p.x - d.at[0], p.z - d.at[1]) > d.radius) continue;
      found.add(d.id); store.set(this.discKey, [...found]);
      this.hud.toast(`${ico('bulb')} Hidden discovery: <b>${esc(d.title)}</b>. ${esc(d.text)}`, 10000); this.renderTasks(); return;
    }
  }
  allDone() { return this.cfg.tasks.every(t => this.done.has(t.id)); }
  updateBadge() { const left = this.cfg.tasks.length - this.done.size; const b = this.$('dx-taskcount'); b.textContent = left > 0 ? left : '✓'; b.classList.toggle('ok', left <= 0); }
  // per-frame (camera target) – lets compare tasks know which places were visited
  update(target, now, sound, camPos) {
    if (this.paused) return;
    for (const t of this.cfg.tasks) if (t.track) t.track(this, target, camPos);
    if (this.active && this.active.type === 'compare') { const r = this.active.ready(this); if (r !== this._ready) { this._ready = r; this.showBar(); } }
    this.amb.update(now, sound.forest, sound.river);
  }
  // ---------------------------------------------------------- photos
  photo() {
    const photos = store.get(this.photoKey, []); const max = this.cfg.maxPhotos || 6;
    const src = this.renderFrame(); // draws a frame and returns the canvas
    const w = 360, h = Math.round(360 * src.height / src.width); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0, w, h);
    const data = c.toDataURL('image/jpeg', 0.72);
    const where = this.getView();
    const box = document.createElement('div'); box.className = 'dx-modal'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'dx-ph-h');
    const full = photos.length >= max;
    box.innerHTML = `<div class="dx-modal-in"><button type="button" class="dx-x" aria-label="Close">${svg('close')}</button><small class="dx-kick">Field photo</small><h2 id="dx-ph-h">Save this view?</h2>
      <img class="dx-shot" src="${data}" alt="Snapshot of the current 3D view">
      <label class="dx-field"><span>Caption</span><input type="text" id="dx-phcap" maxlength="90" value="${esc(where)}"></label>
      <p class="dx-note">Saved only in this browser on this device (up to ${max} small photos). Nothing is uploaded. You can delete photos in the Study notebook.</p>
      ${full ? `<p class="dx-note"><b>Your notebook is full.</b> Delete a photo first.</p>` : ''}
      <div class="dx-modal-foot"><button type="button" class="dx-btn ghost" id="dx-phno">Cancel</button><button type="button" class="dx-btn" id="dx-phyes" ${full ? 'disabled' : ''}>${ico('camera')} Save photo</button></div></div>`;
    const prev = document.activeElement; const close = () => { box.remove(); prev && prev.focus && prev.focus(); };
    this.stage.appendChild(box); box.querySelector('#dx-phcap').focus(); box.querySelector('#dx-phcap').select();
    box.querySelector('.dx-x').addEventListener('click', close); box.querySelector('#dx-phno').addEventListener('click', close);
    box.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    box.querySelector('#dx-phyes').addEventListener('click', () => {
      const cap = box.querySelector('#dx-phcap').value.trim().slice(0, 90) || this.cfg.title;
      const list = store.get(this.photoKey, []); const d = new Date(), p2 = (n) => String(n).padStart(2, '0'); list.unshift({ at: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`, cap, img: data });
      if (!store.set(this.photoKey, list.slice(0, max))) { this.hud.toast('This browser could not save the photo (storage is full or blocked).'); return; }
      close(); this.hud.toast(`${ico('camera')} Photo saved to your Study notebook.`); this.say('photo');
    });
  }
  // ---------------------------------------------------------- study notebook
  refresh() {
    const cfg = this.cfg; if (this.$('dx-tasks').hidden === false) this.renderTasks();
    if (this.$('dx-study').hidden) return;
    const vis = this.passport.visited.size, n = cfg.viewpoints.length, tdone = this.done.size, earned = this.passport.earned();
    this.$('dx-tp0').innerHTML = `<p class="dx-sub"><b>Learning goal:</b> ${esc(cfg.objective)}</p>
      <div class="dx-stats"><div><b>${vis}/${n}</b><small>viewpoints visited</small></div><div><b>${tdone}/${cfg.tasks.length}</b><small>field tasks done</small></div><div><b>${earned ? 'Earned' : 'Not yet'}</b><small>passport stamp</small></div><div><b>${store.get(this.photoKey, []).length}</b><small>field photos</small></div></div>
      <h3>Key ideas</h3><ul class="dx-ul">${cfg.summary.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      <h3>Words to know</h3><dl class="dx-dl">${cfg.vocab.map(v => `<dt>${esc(v[0])}</dt><dd>${esc(v[1])}</dd>`).join('')}</dl>
      <p class="dx-note">Print this page with your browser’s Print command if your teacher asks for a copy.</p>`;
    const photos = store.get(this.photoKey, []);
    this.$('dx-tp1').innerHTML = photos.length ? `<ul class="dx-photos">${photos.map((p, i) => `<li><img src="${p.img}" alt="Field photo: ${esc(p.cap)}"><div><b>${esc(p.cap)}</b><small>${esc(p.at)}</small></div><button type="button" class="dx-ic sm" data-del="${i}" aria-label="Delete photo: ${esc(p.cap)}" title="Delete">${ico('trash')}</button></li>`).join('')}</ul>
      <div class="dx-modal-foot"><button type="button" class="dx-btn ghost small" id="dx-delall">${ico('trash')} Delete all photos</button></div>` : `<p class="dx-sub">No photos yet. Press the camera button to save the view you are looking at. Photos stay on this device only.</p>`;
    this.$('dx-tp1').querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => { const l = store.get(this.photoKey, []); l.splice(+b.dataset.del, 1); store.set(this.photoKey, l); this.refresh(); this.$('dx-tab1').focus(); }));
    const da = this.$('dx-tp1').querySelector('#dx-delall'); if (da) da.addEventListener('click', () => { if (confirm('Delete all field photos for ' + cfg.title + ' from this device?')) { try { localStorage.removeItem(this.photoKey); } catch (e) { } this.refresh(); this.$('dx-tab1').focus(); } });
    this.$('dx-tp2').innerHTML = `<div class="dx-realbox"><p><span class="dx-dot real"></span><b>Real data:</b> ${esc(cfg.realLabel.realText)}</p><p><span class="dx-dot recon"></span><b>Reconstruction:</b> ${esc(cfg.realLabel.reconText)}</p></div>
      <ul class="dx-srcs">${Object.values(cfg.sources).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a><small>${esc(s.publisher)}</small><p>${esc(s.note)}</p></li>`).join('')}</ul>
      <p class="dx-note">Read how History Explorer checks sources: <a href="${esc(cfg.editorialHref)}">How we use sources</a>.</p>`;
    this.$('dx-tp3').innerHTML = `<ul class="dx-rel">${cfg.related.map(r => `<li><a href="${esc(r.href)}">${esc(r.title)}</a><small>${esc(r.note)}</small></li>`).join('')}</ul>`;
  }
  // ---------------------------------------------------------- controls
  setPaused(p) { this.paused = p; this.$('dx-pausebtn').setAttribute('aria-pressed', String(p)); this.$('dx-pausebtn').innerHTML = ico(p ? 'play' : 'pause') + `<span class="sr-only">${p ? 'Resume' : 'Pause'}</span>`; this.$('dx-pausebtn').title = p ? 'Resume (P)' : 'Pause (P)'; this.$('dx-pausebadge').hidden = !p; if (p) this.amb.stop(); }
  reset() { this.controls.interrupt(); this.controls.flyTo(this.cfg.home, 2.4); if (this.paused) this.setPaused(false); }
  fullscreen() { const s = this.stage; if (document.fullscreenElement) document.exitFullscreen(); else if (s.requestFullscreen) s.requestFullscreen().catch(() => { }); }
  escape(e) {
    const open = this.stage.querySelector('.dx-panel:not([hidden]),.dx-pop:not([hidden]),.dx-modal');
    if (open || !this.$('dx-taskbar').hidden || !this.hud.el.card.hidden) { this.closePanels(); if (this.active) { this.active = null; this.$('dx-taskbar').hidden = true; } else this.hud.hideCard(); return; }
    if (document.fullscreenElement) return; // the browser leaves full screen first
    if (this.cfg.introActive && this.cfg.introActive()) return;
    const now = performance.now();
    if (now - this.escAt < 2500) { location.href = this.cfg.backHref; return; }
    this.escAt = now; this.hud.toast('Press <b>Esc</b> again to go back to the globe.', 2500);
  }
}
