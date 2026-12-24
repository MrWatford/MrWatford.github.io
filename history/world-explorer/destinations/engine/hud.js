// Destination HUD: title card, compass, altitude, time of day, viewpoint carousel, fact card, mini-map, quality menu.
// Plain DOM; everything is keyboard reachable and announced politely to screen readers.
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ICON = {
  back: '<path d="M15 5l-7 7 7 7"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  dawn: '<path d="M3 18h18M6 18a6 6 0 0 1 12 0"/><path d="M12 4v4M5 9l2 2M19 9l-2 2"/>', gold: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0"/><path d="M4 21h16"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15"/>',
  next: '<path d="M9 5l7 7-7 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>', check: '<path d="M5 12l5 5 9-10"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', stamp: '<path d="M8 3h8l-1 7h3l1 4H5l1-4h3z M4 18h16v3H4z"/>',
  skip: '<path d="M5 5l9 7-9 7z M17 5v14"/>', play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z"/>', layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 12.5l9 5 9-5"/>'
};
const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
export { esc, svg };

export class HUD {
  constructor(stage, cfg) {
    this.stage = stage; this.cfg = cfg; this.handlers = {};
    const vps = cfg.viewpoints;
    stage.insertAdjacentHTML('beforeend', `
    <div class="dx-hud" id="dx-hud">
      <div class="dx-title">
        <a class="dx-back" href="${esc(cfg.backHref)}">${svg('back')}<span>Back to globe</span></a>
        <div class="dx-name"><small>${esc(cfg.kicker)}</small><h1>${esc(cfg.title)}</h1><p>${esc(cfg.subtitle)}</p></div>
      </div>
      <div class="dx-tr">
        <div class="dx-readout" aria-live="off"><div><small>Camera</small><b id="dx-alt">—</b></div><div><small>Ground</small><b id="dx-gnd">—</b></div><div class="dx-head"><small>Facing</small><b id="dx-hdg">—</b></div></div>
        <div class="dx-compass" role="img" aria-label="Compass" title="Compass (click to face north)" tabindex="0" id="dx-compass">
          <svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="dxcg" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1c3a2a"/><stop offset="1" stop-color="#07130d"/></radialGradient></defs>
            <circle cx="50" cy="50" r="47" fill="url(#dxcg)" stroke="#e9c46f" stroke-opacity=".7" stroke-width="1.5"/>
            <g id="dx-rose"><g stroke="#e9c46f" stroke-opacity=".55">${Array.from({ length: 36 }, (_, i) => `<line x1="50" y1="${i % 9 === 0 ? 7 : 9}" x2="50" y2="${i % 9 === 0 ? 15 : 12}" transform="rotate(${i * 10} 50 50)"/>`).join('')}</g>
              <path d="M50 16l6 34-6 4-6-4z" fill="#e9c46f"/><path d="M50 84l6-34-6-4-6 4z" fill="#6f5a2c"/>
              <text x="50" y="30" text-anchor="middle" fill="#fff3cf" font-size="11" font-family="Georgia,serif" font-weight="700">N</text>
              <text x="77" y="54" text-anchor="middle" fill="#c9c2a8" font-size="8" font-family="Georgia,serif">E</text><text x="50" y="80" text-anchor="middle" fill="#c9c2a8" font-size="8" font-family="Georgia,serif">S</text><text x="23" y="54" text-anchor="middle" fill="#c9c2a8" font-size="8" font-family="Georgia,serif">W</text></g>
            <circle cx="50" cy="50" r="3" fill="#fff3cf"/><path d="M50 2l4 6h-8z" fill="#fff3cf"/></svg>
        </div>
      </div>
      <div class="dx-tools" role="toolbar" aria-label="Explorer tools">
          <button type="button" class="dx-ic" id="dx-timebtn" aria-expanded="false" aria-controls="dx-timepop" title="Time of day">${svg('sun')}<span class="sr-only">Time of day</span></button>
          <button type="button" class="dx-ic" id="dx-mapbtn" aria-pressed="false" title="Show or hide the mini-map">${svg('map')}<span class="sr-only">Mini-map</span></button>
          <button type="button" class="dx-ic" id="dx-setbtn" aria-expanded="false" aria-controls="dx-settings" title="Settings">${svg('gear')}<span class="sr-only">Settings</span></button>
          <button type="button" class="dx-ic" id="dx-helpbtn" aria-expanded="false" aria-controls="dx-help" title="How to move">${svg('help')}<span class="sr-only">How to move</span></button>
      </div>
      <section class="dx-pop" id="dx-settings" hidden aria-labelledby="dx-set-h">
        <h2 id="dx-set-h">Settings</h2>
        <fieldset><legend>Graphics quality</legend><div class="dx-seg" id="dx-quality">${['auto', 'low', 'medium', 'high'].map(q => `<label><input type="radio" name="dx-q" value="${q}"><span>${q[0].toUpperCase() + q.slice(1)}</span></label>`).join('')}</div>
          <p class="dx-note" id="dx-qnote"></p></fieldset>
        <label class="dx-check"><input type="checkbox" id="dx-mist" checked> ${esc(cfg.mistLabel || 'Valley mist and clouds')}</label>
        <label class="dx-check"><input type="checkbox" id="dx-labels" checked> Place labels</label>
        <label class="dx-check"><input type="checkbox" id="dx-spin"> Slowly circle the view</label>
        <button type="button" class="dx-btn ghost" id="dx-replay">${svg('play')} Replay the intro flight</button>
        <p class="dx-credit">${cfg.credits}</p>
      </section>
      <section class="dx-pop" id="dx-help" hidden aria-labelledby="dx-help-h">
        <h2 id="dx-help-h">How to explore</h2>
        <ul class="dx-keys">
          <li><b>Drag</b> to look around · <b>right-drag</b> or <b>Shift-drag</b> to slide</li>
          <li><b>Scroll</b> or <b>pinch</b> to zoom · two fingers to slide on a touch screen</li>
          <li>Keyboard (click the scene first): <kbd>←</kbd><kbd>→</kbd> turn, <kbd>↑</kbd><kbd>↓</kbd> tilt, <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move, <kbd>+</kbd><kbd>−</kbd> zoom</li>
          <li>Pick a <b>viewpoint</b> card to fly there and read about it. Visit all ${vps.length} for the passport check.</li>
        </ul>
      </section>
      <canvas class="dx-mini" id="dx-mini" hidden width="200" height="200" aria-label="Mini-map: north is up. The gold wedge shows where you are looking." role="img"></canvas>
      <section class="dx-pop dx-time" id="dx-timepop" hidden role="group" aria-label="Time of day">
        <div class="dx-time-top">${svg('sun', 'dx-sunic')}<label for="dx-hour">Time of day</label><output id="dx-hourout">—</output></div>
        <input type="range" id="dx-hour" min="5.4" max="18.6" step="0.05" value="9">
        <div class="dx-presets">${cfg.timePresets.map(p => `<button type="button" data-hour="${p.hour}">${svg(p.icon)}<span>${esc(p.label)}</span></button>`).join('')}</div>
      </section>
      <aside class="dx-card" id="dx-card" hidden aria-live="polite" aria-labelledby="dx-card-h">
        <button type="button" class="dx-x" id="dx-cardx" aria-label="Close the fact card">${svg('close')}</button>
        <button type="button" class="dx-x dx-fold" id="dx-cardfold" aria-expanded="true" aria-label="Shrink the fact card">${svg('prev')}</button>
        <div class="dx-card-art" id="dx-card-art" aria-hidden="true"></div>
        <small class="dx-kick" id="dx-card-k"></small>
        <h2 id="dx-card-h"></h2>
        <div class="dx-card-body" id="dx-card-b"></div>
        <div class="dx-card-foot"><button type="button" class="dx-btn" id="dx-cardnext">Next viewpoint ${svg('next')}</button></div>
      </aside>
      <nav class="dx-strip" aria-label="Viewpoints">
        <div class="dx-strip-top"><span class="dx-prog"><b id="dx-vcount">0</b> of ${vps.length} viewpoints visited</span>
          <span class="dx-track" aria-hidden="true">${vps.map((_, i) => `<i data-i="${i}"></i>`).join('')}</span>
          <button type="button" class="dx-btn small" id="dx-quizbtn" disabled>${svg('stamp')} Passport check</button></div>
        <div class="dx-car">
          <button type="button" class="dx-ic sm dx-cprev" aria-label="Previous viewpoint">${svg('prev')}</button>
          <ol class="dx-cards" id="dx-cards">${vps.map((v, i) => `<li><button type="button" class="dx-vp" data-i="${i}" aria-describedby="dx-vp${i}d"><span class="dx-num">${i + 1}</span><span class="dx-vpt"><b>${esc(v.name)}</b><small id="dx-vp${i}d">${esc(v.short)}</small></span><span class="dx-ok" aria-hidden="true">${svg('check')}</span></button></li>`).join('')}</ol>
          <button type="button" class="dx-ic sm dx-cnext" aria-label="Next viewpoint">${svg('next')}</button>
        </div>
      </nav>
      <div class="dx-labels" id="dx-labelsbox" aria-hidden="true"></div>
      <div class="dx-intro" id="dx-intro" hidden><div class="dx-lower"><small>${esc(cfg.kicker)}</small><strong>${esc(cfg.title)}</strong><span>${esc(cfg.introLine)}</span></div>
        <button type="button" class="dx-btn" id="dx-skip">${svg('skip')} Skip intro</button></div>
      <div class="dx-toast" id="dx-toast" role="status" hidden></div>
    </div>`);
    const $ = (id) => stage.querySelector('#' + id); this.$ = $;
    this.el = { alt: $('dx-alt'), gnd: $('dx-gnd'), hdg: $('dx-hdg'), rose: stage.querySelector('#dx-rose'), hour: $('dx-hour'), hourOut: $('dx-hourout'), card: $('dx-card'), mini: $('dx-mini'), labels: $('dx-labelsbox'), cards: [...stage.querySelectorAll('.dx-vp')], track: [...stage.querySelectorAll('.dx-track i')] };
    // popovers
    const pop = (btn, box) => { btn.addEventListener('click', () => { const open = box.hidden; stage.querySelectorAll('.dx-pop').forEach(p => p.hidden = true); stage.querySelectorAll('[aria-controls^="dx-"]').forEach(b => b.setAttribute('aria-expanded', 'false')); box.hidden = !open; btn.setAttribute('aria-expanded', String(open)); }); };
    pop($('dx-setbtn'), $('dx-settings')); pop($('dx-helpbtn'), $('dx-help')); pop($('dx-timebtn'), $('dx-timepop'));
    $('dx-cardfold').addEventListener('click', (e) => { const f = !this.el.card.classList.contains('folded'); this.el.card.classList.toggle('folded', f); e.currentTarget.setAttribute('aria-expanded', String(!f)); e.currentTarget.setAttribute('aria-label', f ? 'Show the whole fact card' : 'Shrink the fact card'); });
    $('dx-mapbtn').addEventListener('click', (e) => { const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', String(on)); this.el.mini.hidden = !on; });
    this.el.cards.forEach(b => b.addEventListener('click', () => this.emit('viewpoint', +b.dataset.i)));
    stage.querySelector('.dx-cprev').addEventListener('click', () => this.emit('step', -1));
    stage.querySelector('.dx-cnext').addEventListener('click', () => this.emit('step', 1));
    $('dx-cardnext').addEventListener('click', () => this.emit('step', 1));
    $('dx-cardx').addEventListener('click', () => this.hideCard());
    this.el.hour.addEventListener('input', () => this.emit('hour', +this.el.hour.value));
    stage.querySelectorAll('.dx-presets button').forEach(b => b.addEventListener('click', () => this.emit('hourAnim', +b.dataset.hour)));
    $('dx-compass').addEventListener('click', () => this.emit('north')); $('dx-compass').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.emit('north'); } });
    stage.querySelectorAll('#dx-quality input').forEach(i => i.addEventListener('change', () => this.emit('quality', i.value)));
    $('dx-mist').addEventListener('change', (e) => this.emit('mist', e.target.checked));
    $('dx-labels').addEventListener('change', (e) => { this.el.labels.hidden = !e.target.checked; });
    $('dx-spin').addEventListener('change', (e) => this.emit('spin', e.target.checked));
    $('dx-replay').addEventListener('click', () => this.emit('replay'));
    $('dx-skip').addEventListener('click', () => this.emit('skip'));
    $('dx-quizbtn').addEventListener('click', () => this.emit('quiz'));
    this.mini = null; this.labelEls = [];
  }
  on(t, fn) { (this.handlers[t] = this.handlers[t] || []).push(fn); }
  emit(t, v) { (this.handlers[t] || []).forEach(f => f(v)); }
  setQuality(choice, active, note) { this.stage.querySelectorAll('#dx-quality input').forEach(i => { i.checked = i.value === choice; }); this.$('dx-qnote').textContent = note || ('Now drawing at ' + active + ' quality.'); }
  setHour(h, label) { this.el.hour.value = h; const hh = Math.floor(h), mm = Math.round((h - hh) * 60); this.el.hourOut.textContent = `${((hh + 11) % 12) + 1}:${String(mm % 60).padStart(2, '0')} ${hh < 12 ? 'a.m.' : 'p.m.'}${label ? ' · ' + label : ''}`; this.el.hour.setAttribute('aria-valuetext', this.el.hourOut.textContent); }
  setReadout(alt, ground, heading) {
    const f = (v) => Math.round(v).toLocaleString('en-US') + ' m';
    if (this._a !== Math.round(alt)) { this._a = Math.round(alt); this.el.alt.textContent = f(alt); }
    if (this._g !== Math.round(ground)) { this._g = Math.round(ground); this.el.gnd.textContent = f(ground); }
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']; const d = dirs[Math.round(((heading % 360) + 360) % 360 / 45) % 8];
    if (this._h !== d) { this._h = d; this.el.hdg.textContent = d; }
    this.el.rose.setAttribute('transform', `rotate(${-heading} 50 50)`);
  }
  setVisited(set, active) {
    this.el.cards.forEach((b, i) => { b.classList.toggle('done', set.has(i)); b.setAttribute('aria-current', i === active ? 'true' : 'false'); });
    this.el.track.forEach((t, i) => { t.classList.toggle('done', set.has(i)); t.classList.toggle('on', i === active); });
    this.$('dx-vcount').textContent = set.size;
    if (active != null && this.el.cards[active]) this.el.cards[active].scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  setQuizReady(ok, title) { const q = this.$('dx-quizbtn'); q.disabled = !ok; q.classList.toggle('ready', ok); q.title = title || ''; }
  showCard(i) {
    const v = this.cfg.viewpoints[i], n = this.cfg.viewpoints.length;
    this.$('dx-card-k').textContent = `Viewpoint ${i + 1} of ${n} · ${v.kicker || ''}`;
    this.$('dx-card-h').textContent = v.name;
    this.$('dx-card-art').innerHTML = v.art || '';
    const src = (v.sources || []).map(id => this.cfg.sources[id]).filter(Boolean);
    this.$('dx-card-b').innerHTML = (v.body || []).map(p => `<p>${esc(p)}</p>`).join('') +
      (v.look ? `<p class="dx-look">${svg('eye')}<span><b>Look for:</b> ${esc(v.look)}</span></p>` : '') +
      (v.stat ? `<div class="dx-stats">${v.stat.map(s => `<div><b>${esc(s[0])}</b><small>${esc(s[1])}</small></div>`).join('')}</div>` : '') +
      (src.length ? `<p class="dx-src">Sources: ${src.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.short)}</a>`).join(' · ')}</p>` : '');
    this.$('dx-cardnext').innerHTML = (i === n - 1 ? 'Back to the first viewpoint ' : 'Next viewpoint ') + svg('next');
    this.el.card.hidden = false; this.el.card.classList.remove('dx-in'); const fold = matchMedia('(max-width: 700px)').matches; this.el.card.classList.toggle('folded', fold); this.$('dx-cardfold').setAttribute('aria-expanded', String(!fold)); this.$('dx-cardfold').setAttribute('aria-label', fold ? 'Show the whole fact card' : 'Shrink the fact card'); void this.el.card.offsetWidth; this.el.card.classList.add('dx-in');
    this.stage.classList.add('dx-card-open');
  }
  hideCard() { this.el.card.hidden = true; this.stage.classList.remove('dx-card-open'); }
  intro(on) { this.$('dx-intro').hidden = !on; this.stage.classList.toggle('dx-intro-on', on); if (on) this.$('dx-skip').focus({ preventScroll: true }); }
  toast(html, ms = 4200) { const t = this.$('dx-toast'); t.innerHTML = html; t.hidden = false; clearTimeout(this._tt); this._tt = setTimeout(() => { t.hidden = true; }, ms); }
  /** mini-map: base = canvas with hillshade; toMap(x,z) -> [u,v] 0..1 */
  setMiniBase(base, toMap, pins) { this.mini = { base, toMap, pins }; }
  drawMini(camPos, heading, fovDeg) {
    const m = this.mini, c = this.el.mini; if (!m || c.hidden) return; const g = c.getContext('2d'), W = c.width, H = c.height;
    g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, 18) : g.rect(0, 0, W, H); g.clip();
    g.drawImage(m.base, 0, 0, W, H);
    m.pins.forEach((p, i) => { const [u, v] = m.toMap(p.x, p.z); const done = p.done && p.done(); g.beginPath(); g.arc(u * W, v * H, 7, 0, 7); g.fillStyle = done ? '#e9c46f' : 'rgba(10,25,18,.85)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#e9c46f'; g.stroke();
      g.fillStyle = done ? '#10241a' : '#f6dc9a'; g.font = 'bold 9px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), u * W, v * H + 0.5); });
    const [cu, cv] = m.toMap(camPos.x, camPos.z); const x = THREE_clamp(cu, 0.02, 0.98) * W, y = THREE_clamp(cv, 0.02, 0.98) * H;
    const a = (heading - 90) * Math.PI / 180, hf = (fovDeg / 2) * Math.PI / 180;
    const grd = g.createRadialGradient(x, y, 0, x, y, 52); grd.addColorStop(0, 'rgba(246,220,154,.55)'); grd.addColorStop(1, 'rgba(246,220,154,0)');
    g.beginPath(); g.moveTo(x, y); g.arc(x, y, 52, a - hf, a + hf); g.closePath(); g.fillStyle = grd; g.fill();
    g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fillStyle = '#fff6da'; g.fill(); g.strokeStyle = '#0b1a14'; g.lineWidth = 2; g.stroke();
    g.restore();
    g.fillStyle = '#f6dc9a'; g.font = 'bold 11px Georgia,serif'; g.textAlign = 'center'; g.fillText('N', W / 2, 13);
  }
  /** floating labels: list of {text, sub}, positions updated by placeLabels */
  setLabels(list) { this.el.labels.innerHTML = list.map(l => `<div class="dx-lab" style="opacity:0"><b>${esc(l.text)}</b>${l.sub ? `<small>${esc(l.sub)}</small>` : ''}</div>`).join(''); this.labelEls = [...this.el.labels.children]; }
  placeLabels(proj) {
    // nearest first; skip labels that would overlap one already placed or sit under the top toolbar
    if (!this._st || this._st-- <= 0) { this._st = 60; const t = this.stage.querySelector('.dx-tools').getBoundingClientRect(), s = this.stage.getBoundingClientRect(); this.safeTop = Math.max(64, t.bottom - s.top + 6); }
    if (!this.labW) this.labW = this.labelEls.map(e => [e.offsetWidth || 120, e.offsetHeight || 40]);
    const order = proj.map((p, i) => i).filter(i => proj[i] && proj[i].vis).sort((a, b) => proj[b].o - proj[a].o);
    const placed = [], show = new Set();
    for (const i of order) { const p = proj[i], [w, h] = this.labW[i]; const r = [p.x - w / 2, p.y - h, p.x + w / 2, p.y]; if (r[1] < this.safeTop) continue;
      if (placed.some(q => r[0] < q[2] + 6 && r[2] > q[0] - 6 && r[1] < q[3] + 4 && r[3] > q[1] - 4)) continue; placed.push(r); show.add(i); }
    this.labelEls.forEach((e, i) => { const p = proj[i]; if (!show.has(i)) { e.style.opacity = 0; return; } e.style.opacity = p.o; e.style.transform = `translate(${p.x}px,${p.y}px) translate(-50%,-100%)`; });
  }
}
function THREE_clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
