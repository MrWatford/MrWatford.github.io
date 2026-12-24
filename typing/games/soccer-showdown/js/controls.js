// Keyboard, touch and controllers all become the same few buttons. Keys can be changed and are saved with the settings.
import { NONE } from './sim.js';
export const ACTIONS = [['l', 'Move left'], ['r', 'Move right'], ['jump', 'Jump'], ['kick', 'Kick'], ['tackle', 'Slide tackle'], ['guard', 'Guard'], ['sprint', 'Sprint'], ['power', 'Power']];
export const KEYS = { p1: { l: 'KeyA', r: 'KeyD', jump: 'KeyW', kick: 'KeyF', tackle: 'KeyS', guard: 'KeyE', sprint: 'ShiftLeft', power: 'KeyG' }, p2: { l: 'ArrowLeft', r: 'ArrowRight', jump: 'ArrowUp', kick: 'KeyK', tackle: 'ArrowDown', guard: 'KeyJ', sprint: 'ShiftRight', power: 'KeyL' }, pad: { jump: 0, kick: 2, tackle: 1, guard: 4, sprint: 5, power: 3 } };
const copy = () => JSON.parse(JSON.stringify(KEYS)), SAVED = ['Escape', 'KeyP', 'Tab', 'Enter'];
const NAMES = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt', AltRight: 'Right Alt', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`' };
export const keyName = c => NAMES[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Pad ');
export const padName = n => ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3'][n] || 'Button ' + n;
export class Controls {
  constructor(saved) { this.map = this.clean(saved); this.keys = {}; this.taps = {}; this.touch = { ...NONE }; this.touchTaps = {}; this.pads = []; this.last = {}; this.listen = null; }
  // Saved settings may be old or damaged. Anything odd goes back to the normal keys.
  clean(s) { const d = copy(); if (!s || typeof s !== 'object') return d; const seen = new Set(); for (const w of ['p1', 'p2']) for (const k in d[w]) { const c = s[w]?.[k]; if (typeof c !== 'string' || !/^[A-Za-z0-9]{1,20}$/.test(c) || SAVED.includes(c) || seen.has(c)) return copy(); seen.add(c); d[w][k] = c; } const pads = Object.keys(d.pad).map(k => s.pad?.[k]); if (pads.every(n => Number.isInteger(n) && n >= 0 && n < 12 && n !== 9) && new Set(pads).size === pads.length) Object.keys(d.pad).forEach((k, i) => { d.pad[k] = pads[i]; }); return d; }
  reset() { this.map = copy(); }
  used(c) { return c === 'Space' || Object.values(this.map.p1).includes(c) || Object.values(this.map.p2).includes(c); }
  // Give an action a new key. If another action had it, the two trade, so nothing is ever left without a key.
  bind(who, act, c) { if (who !== 'pad' && SAVED.includes(c)) return { bad: true }; if (who === 'pad' && c === 9) return { bad: true }; const old = this.map[who][act]; let swap = null; for (const w of who === 'pad' ? ['pad'] : ['p1', 'p2']) for (const k in this.map[w]) if (this.map[w][k] === c && !(w === who && k === act)) { this.map[w][k] = old; swap = [w, k]; } this.map[who][act] = c; return { swap }; }
  down(e) { this.keys[e.code] = 1; if (!e.repeat) this.taps[e.code] = 1; }
  up(e) { delete this.keys[e.code]; if (e.code.startsWith('Shift') && !e.shiftKey) { delete this.keys.ShiftLeft; delete this.keys.ShiftRight; } }
  spent() { this.taps = {}; this.touchTaps = {}; for (const p of this.pads) p.taps = {}; }
  letGo() { this.spent(); this.keys = {}; Object.assign(this.touch, NONE); }
  poll() { let list = []; try { list = [...(navigator.getGamepads?.() || [])].filter(g => g && g.connected && g.buttons.length >= 4); } catch {} const M = this.map.pad, was = this.pads.length;
    this.pads = list.map(g => { const b = n => !!(g.buttons[n]?.pressed || g.buttons[n]?.value > .5), x = g.axes[0] || 0, y = g.axes[1] || 0, raw = { left: b(14) || x < -.4, right: b(15) || x > .4, up: b(12) || y < -.6, down: b(13) || y > .6, a: b(0), b: b(1), menu: b(9) }, h = { l: raw.left && !raw.right, r: raw.right && !raw.left }; for (const k in M) h[k] = b(M[k]); const L = this.last[g.index] || { raw: {}, h: {}, btn: [] }, btn = g.buttons.map((_, n) => b(n)), hit = {}, taps = { ...(this.pads.find(p => p.id === g.index)?.taps) }; for (const k in raw) hit[k] = raw[k] && !L.raw[k]; for (const k in h) if (h[k] && !L.h[k]) taps[k] = 1; const fresh = btn.findIndex((v, n) => v && !L.btn[n]); this.last[g.index] = { raw, h, btn }; return { id: g.index, held: h, hit, taps, fresh }; });
    return this.pads.length < was; } // true when a controller was just unplugged
  read(i, two) { const o = { ...NONE }, K = this.keys, T = this.taps, m = this.map, on = c => K[c] || T[c]; for (const w of two ? [i ? 'p2' : 'p1'] : ['p1', 'p2']) for (const k in m[w]) if (on(m[w][k])) o[k] = 1; if (!two && on('Space') && !Object.values(m.p1).concat(Object.values(m.p2)).includes('Space')) o.kick = 1;
    const mine = !two ? this.pads : this.pads.length > 1 ? [this.pads[i]] : i ? this.pads : []; for (const p of mine) for (const k in p.held) if (p.held[k] || p.taps[k]) o[k] = 1; if (!i) for (const k in this.touch) o[k] ||= this.touch[k] || this.touchTaps[k] || 0; return o; }
}
