// Ties everything together: input, the game loop, the three modes and saved preferences.
import { Sim, DT } from './sim.js';
import { LEVELS, ENVS } from './levels.js';
import { TUNING } from './tuning.js';
import { Endless, sandboxLevel } from './modes.js';
import { Stage } from './gfx/stage.js';
import { UI } from './ui.js';
import { Sound } from './audio.js';
import { clamp } from './util.js';

const KEY = 'army-overload-prefs', canvas = document.getElementById('stage');
const calmPref = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TIPS = { 1: 'Drag left and right to aim. Go through the gold gate!', 2: 'Pick the bigger gate. ×5 beats ×2.', 3: 'Which gate makes the bigger squad?', 4: 'Red gates shrink your squad. Steer around them.', 7: 'Enemies on both sides! Keep switching lanes.', 8: 'Troops can break wooden barricades. A big gate is behind it.', 11: 'The barrier slides back and forth. Aim for the open side.' };

class Game {
  constructor() {
    this.prefs = { vol: .7, mute: false, quality: 'auto', calm: calmPref, color: 'blue', seen: false }; try { Object.assign(this.prefs, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* private browsing: just use the defaults */ }
    this.won = new Set(); this.sound = new Sound(); this.sound.vol = this.prefs.vol; this.sound.mute = this.prefs.mute; this.mode = 'menu'; this.keys = 0; this.acc = 0; this.paused = false; this.ft = []; this.seed = 1; /* average time of one battle step, ms: slow devices do fewer per picture instead of stuttering */ this.cost = 0;
    this.stage = new Stage(canvas); this.stage.calm = this.stage.fx.calm = this.prefs.calm; this.stage.color = this.prefs.color; if (this.prefs.quality !== 'auto') this.stage.setPreset(this.prefs.quality); else this.guess();
    this.ui = new UI(this); this.input(); this.paint();
  }
  /** First guess for Auto quality; the frame timer below corrects it while you play. */
  guess() { const small = Math.min(screen.width, screen.height) < 600, cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8; if (cores <= 2 || mem <= 2) this.stage.setPreset('performance'); else if (small || cores <= 4 || mem <= 4) this.stage.setPreset('balanced'); }
  pref(k, v) {
    this.prefs[k] = v; try { localStorage.setItem(KEY, JSON.stringify(this.prefs)); } catch { /* fine without saving */ }
    if (k === 'vol' || k === 'mute') { this.sound.vol = this.prefs.vol; this.sound.mute = this.prefs.mute; this.sound.level(); } if (k === 'calm') this.stage.calm = this.stage.fx.calm = v;
    if (k === 'quality') { this.stage.scale = 1; if (v === 'auto') { this.stage.setPreset('high'); this.guess(); } else this.stage.setPreset(v); this.ft = []; this.tried = null; this.capped = false; } if (k === 'color') { this.stage.setColor(v); this.paint(); this.recolor = true; if (this.stage.view && this.sim) this.reload(); }
  }
  /** Flags, launcher and base are painted in team colours, so rebuild the scenery around the running battle. */
  reload() { const i = this.stage.intro; this.stage.load(this.sim, this.level.env); this.stage.intro = i; }
  paint() { const s = document.documentElement.style; s.setProperty('--ally', this.stage.ally?.main || '#1f7bff'); s.setProperty('--foe', this.stage.foe?.main || '#e8263c'); }

  begin(level, mode) {
    this.mode = mode; this.level = level; this.sim = new Sim(level, this.seed); this.acc = 0; this.paused = false; this.shown = false; this.sent = 0; this.keys = 0; this.ui.pw = undefined; this.full = false; this.hold = mode === 'menu' ? 0 : .5;
    const p = this.stage.w / this.stage.h < .8; this.stage.safe = mode === 'menu' ? { top: .02, bottom: p ? .3 : .02 } : p ? { top: .165, bottom: .02 } : { top: .1, bottom: .015 }; this.stage.slide(mode === 'menu' && this.stage.w > 720 && this.stage.w > this.stage.h ? Math.min(.16, 210 / this.stage.w) : 0); this.stage.load(this.sim, level.env); this.paint(); canvas.classList.toggle('live', mode !== 'menu'); if (mode !== 'menu') { this.ft = []; canvas.focus({ preventScroll: true }); }
  }
  menu() { this.demo = (this.demo ?? -1) + 1; const id = [48, 81, 30, 20, 73][this.demo % 5]; this.begin(LEVELS[id - 1], 'menu'); this.sim.want = this.bot(id); this.ui.menu(); }
  bot(id) { const a = TUNING[id]?.aim || [0]; return a[Math.floor(this.sim.t / 5) % a.length]; }
  classic(id) { this.levelId = id = clamp(id, 1, LEVELS.length); this.ui.env = Math.floor((id - 1) / 20); const L = LEVELS[id - 1]; this.begin(L, 'classic'); this.ui.startHud('Level ' + id, L.n); this.again = () => this.classic(id); if (TIPS[id]) this.ui.tip(TIPS[id], 6); this.first(); }
  endless() { const env = this.eEnv = ((this.eEnv ?? -1) + 1) % 5; this.again = () => { this.eEnv = env - 1; this.endless(); }; this.run = new Endless(env, Date.now() & 0xffff); this.begin(this.run.level, 'endless'); this.ui.startHud('Wave 1', '0:00'); this.ui.tip('Your base is under attack. Hold out as long as you can!', 4); this.first(); }
  sandbox(o) { this.again = () => this.sandbox(o); this.begin(sandboxLevel(o), 'sandbox'); this.watch = o.watch; this.ui.startHud('Sandbox', ENVS[o.env].name, o); if (!o.watch) this.first(); }
  /** Largest Sandbox armies this device should handle comfortably. */
  sandMax() { return { high: [3000, 5000], balanced: [2000, 3500], performance: [1200, 2000] }[this.stage.preset]; }
  first() { if (!this.prefs.seen) { this.paused = true; this.ui.help('battle'); } }
  retry() { this.again?.(); }
  pause() { if (this.mode === 'menu' || this.sim.over || this.paused) return; this.paused = true; this.keys = 0; this.ui.paused(); }
  resume() { if (this.mode === 'menu') return this.ui.menu(); this.paused = false; this.ui.show(null); canvas.focus({ preventScroll: true }); }

  input() {
    let held = null; const aim = e => { if (this.live()) this.sim.want = clamp(this.stage.aimAt(e.clientX), this.sim.aimMin, this.sim.aimMax); };
    canvas.addEventListener('pointerdown', e => { this.sound.start(); if (!this.live() || (held !== null && held !== e.pointerId)) return; held = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ } aim(e); e.preventDefault(); });
    canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' ? held === null || held === e.pointerId : held === e.pointerId) aim(e); });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(k, e => { if (held === e.pointerId) held = null; }); canvas.addEventListener('contextmenu', e => e.preventDefault());
    const dir = c => c === 'ArrowLeft' || c === 'KeyA' ? 1 : c === 'ArrowRight' || c === 'KeyD' ? 2 : 0;
    addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; this.sound.start(); if (e.code === 'Escape' || (e.code === 'KeyP' && this.mode !== 'menu')) { if (this.ui.screen === 'help' || this.ui.screen === 'settings') this.ui.close(); else if (this.ui.screen === 'pause') this.resume(); else if (this.ui.screen === 'levels' || this.ui.screen === 'sandbox') this.menu(); else this.pause(); e.preventDefault(); return; } if (this.ui.screen) return this.trap(e); if (e.code === 'KeyR' && this.mode !== 'menu') return this.retry(); const d = dir(e.code); if (d && this.live()) { this.keys |= d; e.preventDefault(); } });
    addEventListener('keyup', e => { this.keys &= ~dir(e.code); }); addEventListener('blur', () => { this.keys = 0; });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.pause(); this.sound.crowd(0, 0, false); } this.last = 0; }); addEventListener('resize', () => { this.stage.resize(); this.ft = []; }); addEventListener('pagehide', () => this.sound.crowd(0, 0, false));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; window.AOFAIL('The 3D picture stopped, which can happen when a device is low on memory. Try again, or choose Performance in Settings.'); });
  }
  /** Keeps Tab inside an open screen. */
  trap(e) { if (e.code !== 'Tab') return; const f = [...this.ui.root.querySelectorAll('button, a, input')], i = f.indexOf(document.activeElement); if (!f.length) return; if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
  live() { return this.mode !== 'menu' && !this.paused && !this.sim.over; }

  events() {
    const s = this.sim, st = this.stage, on = this.mode !== 'menu'; for (const e of s.events) {
      st.react(e); if (!on) continue; const a = this.sound;
      if (e.k === 'gate') { a.gateHit(e.g, e.extra); if (e.extra) { const p = st.toScreen(e.g.x, s.A.height(e.g.y) + 6.9, e.g.y); this.ui.float(e.g.i + (e.extra < 0 ? 'n' : 'p'), p[0], p[1], e.extra); } }
      else if (e.k === 'die') a.hit(); else if (e.k === 'deploy') a.deploy(); else if (e.k === 'break') a.smash(); else if (e.k === 'base') a.base(); else if (e.k === 'wave') a.wave(); else if (e.k === 'win') a.win(); else if (e.k === 'lose') a.lose();
    } s.events.length = 0; for (const b of s.bars) if (on && b.up && s.t - b.hitT < .04) this.sound.crack();
  }
  step() {
    const s = this.sim; if (this.mode === 'menu') s.want = this.bot(s.level.id); else if (this.keys === 1 || this.keys === 2) s.want = clamp(s.want + (this.keys === 1 ? -1 : 1) * 24 * DT, s.aimMin, s.aimMax);
    if (this.mode === 'endless' && this.run.update(s)) { s.changeGates(this.run.pending); this.stage.view.gateSet(s.gates); this.ui.tip('New gates!', 2); } s.step();
  }
  frame(now) {
    requestAnimationFrame(t => this.frame(t)); if (this.lost) return; const raw = this.last ? (now - this.last) / 1000 : 0; this.last = now; const dt = Math.min(.1, raw); if (document.hidden) return;
    const run = !this.paused; if (run) { if (this.hold > 0) this.hold -= dt; else { const most = this.cost > 18 ? 1 : this.cost > 9 ? 2 : 3; this.acc = Math.min(this.acc + dt, DT * (most + .5)); while (this.acc >= DT) { const t0 = performance.now(); this.step(); this.cost += (performance.now() - t0 - this.cost) * .1; this.acc -= DT; } } this.events(); }
    const s = this.sim; this.stage.draw(this.acc / DT, run ? dt : 0, this.mode !== 'menu');
    if (this.mode !== 'menu') { this.ui.tick(s, run ? dt : 0, this.mode === 'endless' ? Math.max(1, this.run.wave) : undefined); const full = s.gates.some(g => g.full); if (full !== this.full) { this.full = full; if (full) this.ui.tip('The field is full! More troops are waiting inside the gate.', 4); } let f = 0; if (run) { for (let i = 0; i < s.n; i += 5) if (s.tgt[i] >= 0) f += 5; } this.sound.crowd(s.n, f, run && !s.over); if (s.over && !this.shown && s.endT > (s.over === 'win' ? 1.5 : 1.1)) { this.shown = true; if (s.over === 'win' && this.mode === 'classic') this.won.add(this.levelId); this.ui.result(s, this.mode, this.run?.wave); } }
    else { this.sound.crowd(0, 0, false); if (s.over && s.endT > 3.5) { const scr = this.ui.screen; this.demo++; const id = [48, 81, 30, 20, 73][this.demo % 5]; this.begin(LEVELS[id - 1], 'menu'); this.ui.screen = scr; } }
    if (this.prefs.quality === 'auto' && raw > 0 && raw < .4 && run && this.stage.intro >= 1) this.watchSpeed(raw);
  }
  /** Auto quality: if the last few seconds were slow, draw a simpler picture. Rules and results never change.
      Browsers saving battery hold every page to 30 pictures a second. A simpler picture can't help then, so it is put back. */
  watchSpeed(raw) {
    this.ft.push(raw); if (this.ft.length < 90) return; const a = this.ft.slice().sort((x, y) => x - y)[45], st = this.stage, was = this.tried; this.ft = []; this.tried = null;
    if (was && a > was.a * .92 && a < .036) { if (st.preset !== was.p) st.setPreset(was.p); st.scale = was.s; st.resize(); this.capped = true; return; }
    if (a < (this.capped ? .040 : .030)) return; const now = { a, p: st.preset, s: st.scale };
    if (st.lower()) this.tried = now; else if (st.scale > .62) { st.scale -= .15; st.resize(); this.tried = now; }
  }
}

(async () => {
  const bar = document.querySelector('#load .bar i'); bar.style.width = '45%';
  try { const t = document.createElement('canvas'); if (!t.getContext('webgl2') && !t.getContext('webgl')) throw 0; } catch { return window.AOFAIL("This device or browser can't show 3D graphics (WebGL), so Army Overload can't run here. Try Chrome on another computer, or check that hardware acceleration is turned on."); }
  await Promise.race([document.fonts.load('40px "Overload Display"', '×5'), new Promise(r => setTimeout(r, 3000))]); bar.style.width = '75%'; await new Promise(r => setTimeout(r, 30));
  let g; try { g = new Game(); g.menu(); } catch (e) { console.error(e); return window.AOFAIL('Army Overload could not start its 3D view on this device. Closing other tabs and trying again sometimes helps.'); }
  window.AO = g; bar.style.width = '100%'; requestAnimationFrame(t => { g.frame(t); const l = document.getElementById('load'); l.classList.add('gone'); setTimeout(() => l.remove(), 450); });
})();
