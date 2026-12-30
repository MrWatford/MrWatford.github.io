// Menus, level select, settings, in-game display and result screens. Plain page elements, so keyboards and screen readers work.
import { LEVELS, ENVS } from './levels.js';
import { ALLY_COLORS } from './gfx/themes.js';
import { LAYOUTS } from './modes.js';
import { PRESETS } from './gfx/stage.js';
import { fmt, clock } from './util.js';

const $ = s => document.querySelector(s);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const ICON = { back: '<path d="M15 4L7 12l8 8"/>', pause: '<path d="M8 5v14M16 5v14"/>', again: '<path d="M19 12a7 7 0 1 1-2.2-5.1M19 3v5h-5"/>', help: '<path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.5v.1"/>', sound: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>' };
const icon = (k, label, act) => `<button class="icon" type="button" data-act="${act}" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg></button>`;
const ALLY = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="var(--ally)" stroke="#fff" stroke-width="3"/><circle cx="16" cy="16" r="5" fill="#fff"/></svg>', FOE = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 4l6 5h10l6-5v20l-11 6-11-6z" fill="var(--foe)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M16 12l4.500 5-4.500 5-4.500-5z" fill="#fff"/></svg>';
const TINT = ['#3f8a34', '#c4762f', '#3f77b5', '#4d7a3a', '#7a3fd0'];
const LOOK = [['#d8cba9', '#8f7f5e', '#6ea541'], ['#eebd7c', '#9c5c30', '#e9cb93'], ['#a9bbd2', '#4e5c75', '#eef5fd'], ['#b99868', '#5a4028', '#4d7f38'], ['#5a6290', '#242a52', '#1d1740']];

export class UI {
  constructor(game) {
    this.g = game; this.root = $('#ui'); this.hud = $('#hud'); this.floats = $('#floats'); this.fl = []; this.env = 0; this.box = { env: 0, layout: 'open', allies: 400, foes: 1200, gates: 'normal', watch: false };
    this.root.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { game.sound.start(); game.sound.click(); this.act(b.dataset.act, b); } }); this.hud.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b) { b.blur(); game.sound.click(); this.act(b.dataset.act, b); } });
  }
  show(node, focus) { this.root.replaceChildren(...(node ? [node] : [])); this.screen = node?.dataset.s || ''; if (node) (node.querySelector(focus || '[autofocus], .btn.main') || node.querySelector('button'))?.focus({ preventScroll: true }); }
  say(t) { $('#say').textContent = t; }
  act(a, b) {
    const g = this.g, v = b.dataset.v;
    ({ classic: () => this.levels(), endless: () => g.endless(), sandbox: () => this.sandbox(), menu: () => g.menu(), settings: () => this.settings(this.screen), help: () => this.help(this.screen), arcade: () => { location.href = '../../../arcade/index.html'; }, env: () => { this.env = +v; this.levels(true); }, level: () => g.classic(+v), pause: () => g.pause(), resume: () => g.resume(), retry: () => g.retry(), next: () => g.classic(g.levelId + 1), battle: () => g.sandbox({ ...this.box }), mute: () => { g.pref('mute', !g.prefs.mute); b.outerHTML = icon(g.prefs.mute ? 'mute' : 'sound', g.prefs.mute ? 'Turn sound on' : 'Turn sound off', 'mute'); }, close: () => this.close() })[a]?.();
  }
  close() { const b = this.back; this.back = null; this.g.pref('seen', true); if (b === 'pause') this.paused(); else if (b === 'menu' || !b) this.g.mode === 'menu' ? this.menu() : this.g.resume(); else this.g.resume(); }

  menu() {
    this.hud.hidden = true; const m = el(`<section class="menu" data-s="menu" aria-label="Main menu"><h1 class="title">ARMY<b>OVERLOAD</b></h1><p class="tag">Drag left and right. Multiply your troops. Defeat the enemy.</p>
<button class="btn main" data-act="classic">Play Classic<small>100 levels</small></button><button class="btn" data-act="endless">Endless<small>Survive the waves</small></button><button class="btn" data-act="sandbox">Sandbox<small>Build a battle</small></button>
<div class="row"><button class="btn small" data-act="settings">Settings</button><button class="btn small" data-act="help">How to play</button></div><a class="btn small" href="../../../arcade/index.html">Back to the Arcade</a></section>`); this.show(m);
  }

  levels(keep) {
    this.hud.hidden = true; const s = el(`<section class="sheet" data-s="levels" aria-label="Choose a level"><header>${icon('back', 'Back to menu', 'menu')}<h2>Choose a level</h2></header><div class="tabs" role="tablist" aria-label="Environments">${ENVS.map((e, i) => `<button class="tab" role="tab" data-act="env" data-v="${i}" aria-selected="${i === this.env}" style="--c:${TINT[i]}">${e.name}<small>Levels ${i * 20 + 1}–${i * 20 + 20}</small></button>`).join('')}</div><div class="levels" role="tabpanel"><div class="grid"></div></div></section>`), grid = s.querySelector('.grid');
    for (const L of LEVELS.slice(this.env * 20, this.env * 20 + 20)) { const b = el(`<button class="lv" data-act="level" data-v="${L.id}" aria-label="Level ${L.id}, ${L.n}${this.g.won.has(L.id) ? ', won this visit' : ''}"><canvas width="224" height="200"></canvas><b>${L.id}</b>${this.g.won.has(L.id) ? '<i>✓</i>' : ''}<span>${L.n}</span></button>`); map(b.querySelector('canvas'), L); grid.append(b); }
    this.show(s, keep ? '.tab[aria-selected=true]' : this.g.levelId && Math.floor((this.g.levelId - 1) / 20) === this.env ? `.lv[data-v="${this.g.levelId}"]` : '.lv'); s.querySelector('.tab[aria-selected=true]').scrollIntoView({ block: 'nearest', inline: 'center' }); document.activeElement?.scrollIntoView?.({ block: 'nearest' });
    s.querySelector('.tabs').addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); this.env = (this.env + d + 5) % 5; this.levels(true); } });
  }

  opts(key, cur, list, cls = '') { return `<div class="opts ${cls}" data-k="${key}">${list.map(([v, n, c]) => `<button type="button" data-o="${v}" aria-pressed="${String(v) === String(cur)}" ${c ? `style="--c:${c}" aria-label="${n}" title="${n}"` : ''}>${c ? '' : n}</button>`).join('')}</div>`; }
  wire(n, fn) { n.addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; const o = b.closest('.opts'); o.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); this.g.sound.start(); this.g.sound.click(); fn(o.dataset.k, b.dataset.o); }); }
  colors() { return this.opts('color', this.g.prefs.color, ALLY_COLORS.map(c => [c.id, c.name, c.main]), 'dots'); }

  settings(from) {
    this.back = from; const p = this.g.prefs, n = el(`<div class="dim" data-s="settings"><section class="card" role="dialog" aria-modal="true" aria-label="Settings"><h2>Settings</h2><div class="set"><div><label class="t" for="vol">Sound volume <output>${Math.round(p.vol * 100)}%</output></label><input id="vol" type="range" min="0" max="100" step="5" value="${p.vol * 100}"></div><fieldset><legend>Sound</legend>${this.opts('mute', p.mute, [[false, 'On'], [true, 'Off']])}</fieldset><fieldset><legend>Picture quality</legend>${this.opts('quality', p.quality, [['auto', 'Auto'], ...Object.entries(PRESETS).map(([k, v]) => [k, v.name])])}</fieldset><fieldset><legend>Camera shake and big effects</legend>${this.opts('calm', p.calm, [[false, 'On'], [true, 'Reduced']])}</fieldset><fieldset><legend>Army color</legend>${this.colors()}</fieldset></div><button class="btn main" data-act="close">Done</button></section></div>`);
    this.wire(n, (k, v) => this.g.pref(k, v === 'true' ? true : v === 'false' ? false : v)); n.querySelector('#vol').oninput = e => { n.querySelector('output').textContent = e.target.value + '%'; this.g.pref('vol', e.target.value / 100); this.g.sound.start(); this.g.sound.gate('v', 120) && this.g.sound.tone(440, 0, .1, .15); }; this.show(n);
  }
  help(from) { this.back = from; this.show(el(`<div class="dim" data-s="help"><section class="card" role="dialog" aria-modal="true" aria-label="How to play"><h2>How to play</h2><ul class="help"><li><span class="pic">◀ ▶</span><span><b>Drag left and right</b> to aim your troops. You can also use the mouse, the arrow keys, or A and D.</span></li><li><span class="pic" style="background:#ffb000;-webkit-text-stroke:1px #8a4b00">×5</span><span><b>Go through gold and green gates</b> to grow your army.</span></li><li><span class="pic" style="background:#ea3a4d">÷2</span><span><b>Stay away from red gates.</b> They shrink the squad.</span></li><li><span class="pic">${FOE.replace('<svg', '<svg width="40"')}</span><span><b>Defeat every enemy.</b> Don't let them reach your base.</span></li></ul><button class="btn main" data-act="close">Got it</button></section></div>`)); }

  sandbox() {
    this.hud.hidden = true; const b = this.box, max = this.g.sandMax(); b.allies = Math.min(b.allies, max[0]); b.foes = Math.min(b.foes, max[1]);
    const n = el(`<div class="dim" data-s="sandbox"><section class="card wide" aria-label="Sandbox setup"><h2>Sandbox</h2><div class="set two"><fieldset><legend>Environment</legend>${this.opts('env', b.env, ENVS.map((e, i) => [i, e.name]))}</fieldset><fieldset><legend>Arena</legend>${this.opts('layout', b.layout, LAYOUTS.map(l => [l.id, l.name]))}</fieldset><fieldset><legend>Army sizes</legend>${this.opts('size', '', [['100,100', 'Skirmish'], ['500,1000', 'Battle'], [`1500,${Math.min(3000, max[1])}`, 'Huge'], [`${max[0]},${max[1]}`, 'Biggest']])}</fieldset><div><label class="t" for="sa">Your army <output>${fmt(b.allies)}</output></label><input id="sa" type="range" min="50" max="${max[0]}" step="50" value="${b.allies}"></div><div><label class="t" for="sf">Enemy army <output>${fmt(b.foes)}</output></label><input id="sf" type="range" min="50" max="${max[1]}" step="50" value="${b.foes}"></div><fieldset><legend>Gates</legend>${this.opts('gates', b.gates, [['off', 'None'], ['low', 'Small'], ['normal', 'Medium'], ['high', 'Huge']])}</fieldset><fieldset><legend>How to play it</legend>${this.opts('watch', b.watch, [[false, 'Steer the troops'], [true, 'Just watch']])}</fieldset><fieldset><legend>Army color</legend>${this.colors()}</fieldset></div><div class="row"><button class="btn" data-act="menu">Menu</button><button class="btn main" data-act="battle">Start battle</button></div></section></div>`);
    const sl = (id, k) => { const i = n.querySelector(id); i.oninput = () => { b[k] = +i.value; i.previousElementSibling.querySelector('output').textContent = fmt(b[k]); }; return i; }, A = sl('#sa', 'allies'), F = sl('#sf', 'foes');
    this.wire(n, (k, v) => { if (k === 'color') this.g.pref('color', v); else if (k === 'size') { const [x, y] = v.split(',').map(Number); A.value = x; F.value = y; A.oninput(); F.oninput(); } else b[k] = k === 'env' ? +v : k === 'watch' ? v === 'true' : v; }); this.show(n); n.scrollTop = 0;
  }

  /* ---- during a battle ---- */
  startHud(title, sub, o = {}) {
    this.show(null); this.hud.hidden = false; this.hud.innerHTML = `<div class="top"><div class="chip"><b>${title}</b>${sub}</div><div class="row">${icon(this.g.prefs.mute ? 'mute' : 'sound', this.g.prefs.mute ? 'Turn sound on' : 'Turn sound off', 'mute')}${icon('again', 'Restart', 'retry')}${icon('pause', 'Pause', 'pause')}</div></div><div class="vs"><div class="nums"><span class="n" id="na" aria-label="Your soldiers">${ALLY}<span></span></span><span class="n" id="nf" aria-label="Enemy soldiers"><span></span>${FOE}</span></div><div class="power" aria-hidden="true"><i></i></div></div>${o.watch ? '' : `<div class="low l" id="res">Reserves <b></b></div>`}<div class="low r" id="base">Base <b></b></div>`;
    const q = s => this.hud.querySelector(s); this.h = { sub: q('.chip'), a: q('#na span'), f: q('#nf span'), p: q('.power i'), r: q('#res b'), rb: q('#res'), b: q('#base b'), bb: q('#base') }; this.cur = {}; this.fl.forEach(f => f.n.remove()); this.fl = [];
  }
  put(k, v) { if (this.cur[k] === v) return false; this.cur[k] = v; return true; }
  tick(sim, dt, wave) {
    const h = this.h, a = sim.allies, f = sim.enemies; if (!h) return; if (this.put('a', a)) h.a.textContent = fmt(a); if (this.put('f', f)) h.f.textContent = fmt(f); const r = a + f ? a / (a + f) : .5; this.pw = this.pw === undefined ? r : this.pw + (r - this.pw) * Math.min(1, dt * 6); h.p.style.transform = `scaleX(${this.pw.toFixed(3)})`;
    if (h.r) { const v = sim.endless ? '+10' : fmt(sim.reserve); if (this.put('r', v)) { h.r.textContent = v; h.rb.classList.toggle('out', !sim.endless && sim.reserve <= 0); if (sim.endless) h.rb.firstChild.textContent = 'Every 1.2 seconds '; } } if (this.put('b', sim.base)) { h.b.textContent = sim.base; if (sim.base < sim.baseMax) { h.bb.classList.remove('hurt'); void h.bb.offsetWidth; h.bb.classList.add('hurt'); clearTimeout(this.ht); this.ht = setTimeout(() => h.bb.classList.remove('hurt'), 900); } }
    if (wave !== undefined && this.put('w', wave + '|' + Math.floor(sim.t))) h.sub.innerHTML = `<b>Wave ${wave}</b>${clock(sim.t)}`;
    for (let i = this.fl.length - 1; i >= 0; i--) { const o = this.fl[i]; o.t += dt; if (o.t > .9) { o.n.remove(); this.fl.splice(i, 1); continue; } const u = o.t / .9; o.n.style.transform = `translate(${o.x}px, ${o.y - u * 46}px) translate(-50%, -50%) scale(${u < .15 ? .6 + u * 3 : 1.05})`; o.n.style.opacity = u > .6 ? (1 - u) / .4 : 1; if (o.v !== o.s) { o.s = o.v; o.n.textContent = (o.v > 0 ? '+' : '−') + fmt(Math.abs(o.v)); } }
  }
  /** One growing number per gate, so a big squad shows "+240" and not hundreds of tiny ones. */
  float(key, x, y, v) { let o = this.fl.find(f => f.k === key && f.t < .7 && Math.sign(f.v) === Math.sign(v)); if (o) { o.v += v; o.t = Math.min(o.t, .16); return; } if (this.fl.length > 9) return; const n = document.createElement('b'); n.style.color = v > 0 ? '#fff6c9' : '#ffb3bb'; this.floats.append(n); o = { k: key, n, x, y, v, t: 0, s: 0 }; this.fl.push(o); }
  tip(t, sec = 5) { this.hud.querySelector('.tip')?.remove(); clearTimeout(this.tt); if (!t) return; const n = el('<div class="tip"></div>'); n.textContent = t; this.hud.append(n); this.say(t); this.tt = setTimeout(() => n.remove(), sec * 1000); }
  paused() { this.show(el(`<div class="dim" data-s="pause"><section class="card" role="dialog" aria-modal="true" aria-label="Paused"><h2>Paused</h2><div class="col"><button class="btn main" data-act="resume">Resume</button><button class="btn" data-act="retry">Restart</button><button class="btn" data-act="settings">Settings</button><button class="btn" data-act="help">How to play</button>${this.g.mode === 'classic' ? '<button class="btn" data-act="classic">Choose a level</button>' : this.g.mode === 'sandbox' ? '<button class="btn" data-act="sandbox">Change setup</button>' : ''}<button class="btn" data-act="menu">Main menu</button></div></section></div>`)); this.say('Game paused'); }

  result(sim, mode, wave) {
    const win = sim.over === 'win', facts = [], b = []; this.tip('');
    const F = (n, t) => facts.push(`<div><b>${n}</b>${t}</div>`), B = (a, t, m) => b.push(`<button class="btn ${m ? 'main' : ''}" data-act="${a}">${t}</button>`); let h = win ? 'Victory!' : 'Defeated', p = '';
    if (mode === 'endless') { h = wave > 10 ? 'What a stand!' : 'Overrun!'; F(Math.max(0, wave - 1), 'waves survived'); F(clock(sim.t), 'survival time'); B('retry', 'Try again', 1); B('menu', 'Menu'); }
    else { F(fmt(sim.made), 'soldiers made'); F(fmt(sim.lost[1]), 'enemies beaten'); F(clock(sim.t), 'time'); if (!win) p = sim.why === 'base' ? 'Enemies reached your base. Send troops to every open lane.' : 'Your army ran out. Look for the gates that multiply the most.'; if (win && mode === 'classic' && this.g.levelId < LEVELS.length) { B('next', 'Next level', 1); B('retry', 'Replay'); } else B('retry', win ? 'Replay' : 'Retry', 1); if (mode === 'sandbox') B('sandbox', 'New setup'); if (mode === 'classic' && !(win && this.g.levelId < LEVELS.length)) B('classic', 'Levels'); B('menu', 'Menu'); }
    this.show(el(`<div class="dim clear" data-s="result"><section class="card res ${win || (mode === 'endless' && wave > 10) ? 'win' : 'lose'}" role="dialog" aria-label="${h}"><h2>${h}</h2>${p ? `<p>${p}</p>` : ''}<div class="facts">${facts.join('')}</div><div class="btns">${b.join('')}</div></section></div>`)); this.say(h);
  }
}

/** Small overhead map of a level for the level list. */
function map(c, L) {
  const g = c.getContext('2d'), W = c.width, H = c.height, [fl, wa, gr] = LOOK[L.env]; g.fillStyle = gr; g.fillRect(0, 0, W, H); const s = (H - 16) / L.l, X = x => W / 2 + x * s * 1.12, Y = y => H - 8 - y * s, o = L.out.map(p => p.length === 2 ? [p[0], -p[1], p[1]] : p); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); o.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](X(p[1]), Y(p[0]))); o.slice().reverse().forEach(p => g.lineTo(X(p[2]), Y(p[0]))); g.closePath(); g.fillStyle = fl; g.strokeStyle = wa; g.lineWidth = 5; g.stroke(); g.fill();
  g.fillStyle = '#e8263c'; for (const f of L.foe) { if (f[4] < 3) continue; g.globalAlpha = .9; g.beginPath(); g.roundRect(X(f[0] - f[2] / 2), Y(f[1] + f[3] / 2), f[2] * s * 1.12, f[3] * s, 4); g.fill(); } g.globalAlpha = 1;
  g.strokeStyle = wa; for (const w of L.walls || []) { g.lineWidth = Math.max(3.4, (w[4] || 1) * s * 1.3); g.beginPath(); g.moveTo(X(w[0]), Y(w[1])); g.lineTo(X(w[2]), Y(w[3])); g.stroke(); } g.fillStyle = wa; for (const b of L.blocks || []) g.fillRect(X(b[0] - b[2] / 2), Y(b[1] + b[3] / 2), b[2] * s * 1.12, b[3] * s); for (const p of L.pils || []) { g.beginPath(); g.arc(X(p[0]), Y(p[1]), p[2] * s * 1.05, 0, 7); g.fill(); }
  for (const q of L.gates) { g.fillStyle = q[2][0] === 'x' ? '#ffb000' : q[2][0] === '+' ? '#19b765' : '#ea3a4d'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(X(q[0]) - 9, Y(q[1]) - 5, 18, 9, 2.5); g.fill(); g.stroke(); }
  g.fillStyle = '#6d4826'; for (const b of L.bars || []) g.fillRect(X(b[0]) - 11, Y(b[1]) - 2.5, 22, 5); g.fillStyle = '#20263a'; for (const m of L.movs || []) g.fillRect(X(m[0] - m[2] / 2), Y(m[1]) - 2, m[2] * s * 1.12, 4);
  g.fillStyle = '#1f7bff'; g.beginPath(); g.moveTo(X(0), Y(6)); g.lineTo(X(0) + 9, Y(1.5)); g.lineTo(X(0) - 9, Y(1.5)); g.fill();
}
