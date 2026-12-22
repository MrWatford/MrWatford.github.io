// Daredevil — keyboard bindings (remappable), gamepad reading, and the high-contrast palette.
// Pure helpers; main.js owns the event listeners.

export const ACTIONS = [
  ['left', 'Move left'], ['right', 'Move right'], ['jump', 'Jump'],
  ['restart', 'Restart room'], ['pause', 'Pause'], ['hint', 'Show hint'],
];
export const MAX_KEYS = 3;
export const DEFAULT_KEYS = Object.freeze({
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], jump: ['Space', 'ArrowUp', 'KeyW'],
  restart: ['KeyR'], pause: ['KeyP'], hint: ['KeyH'],
});
// Escape always pauses / goes back and Tab always moves focus, so neither can be rebound.
const RESERVED = new Set(['Escape', 'Tab', 'MetaLeft', 'MetaRight', 'OSLeft', 'OSRight', 'ContextMenu', 'CapsLock', 'NumLock', 'ScrollLock']);
export const bindable = code => typeof code === 'string' && /^[A-Za-z0-9]{1,24}$/.test(code) && !RESERVED.has(code);
const MUST_HAVE = ['left', 'right', 'jump'];

// Clean a stored or imported binding table: known actions only, valid codes, no key used twice, at most 3 per action.
// Movement and jump can never end up with no key at all.
export function cleanKeys(k) {
  const src = k && typeof k === 'object' && !Array.isArray(k) ? k : DEFAULT_KEYS;
  const used = new Set(), out = {};
  for (const [a] of ACTIONS) {
    const list = Array.isArray(src[a]) ? src[a] : DEFAULT_KEYS[a];
    out[a] = [];
    for (const c of list) if (bindable(c) && !used.has(c) && out[a].length < MAX_KEYS) { out[a].push(c); used.add(c); }
  }
  for (const a of MUST_HAVE) if (!out[a].length) {
    for (const c of DEFAULT_KEYS[a]) if (!used.has(c)) { out[a].push(c); used.add(c); }
    if (!out[a].length) { // every default is taken: take the first one back from whichever action holds it
      const c = DEFAULT_KEYS[a][0];
      for (const b of Object.keys(out)) out[b] = out[b].filter(x => x !== c);
      out[a].push(c);
    }
  }
  return out;
}
export const keysEqual = (a, b) => JSON.stringify(cleanKeys(a)) === JSON.stringify(cleanKeys(b));

// code -> action
export function keyMap(keys) { const m = {}; for (const [a, list] of Object.entries(keys)) for (const c of list) m[c] = a; return m; }

// Put `code` on `action`, replacing the key at `slot` (or adding one). Returns { keys, movedFrom } — movedFrom is the action
// that lost the key, so the screen can say so. Refuses (returns null) a reserved key or one that would strand Left/Right/Jump.
export function bindKey(keys, action, slot, code) {
  if (!bindable(code)) return null;
  const k = cleanKeys(keys); let movedFrom = null;
  for (const [a, list] of Object.entries(k)) if (a !== action && list.includes(code)) {
    if (MUST_HAVE.includes(a) && list.length === 1) return { keys: k, refused: a };
    k[a] = list.filter(c => c !== code); movedFrom = a;
  }
  const list = k[action].filter(c => c !== code);
  if (slot < list.length) list[slot] = code; else list.push(code);
  k[action] = list.slice(0, MAX_KEYS);
  return { keys: cleanKeys(k), movedFrom };
}
export function unbindKey(keys, action, slot) {
  const k = cleanKeys(keys);
  if (MUST_HAVE.includes(action) && k[action].length <= 1) return null;
  k[action] = k[action].filter((_, i) => i !== slot);
  return cleanKeys(k);
}

const NAMED = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space', Enter: 'Enter', Backspace: 'Backspace',
  ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt', AltRight: 'Right Alt',
  Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`' };
export function keyLabel(code) {
  if (NAMED[code]) return NAMED[code];
  let m;
  if ((m = /^Key([A-Z])$/.exec(code))) return m[1];
  if ((m = /^Digit(\d)$/.exec(code))) return m[1];
  if ((m = /^Numpad(.+)$/.exec(code))) return 'Num ' + m[1];
  return code;
}
export const keysText = (keys, action, joiner = ' / ') => (keys[action] || []).map(keyLabel).join(joiner) || 'none';

// ---- gamepad (standard mapping). Returns null when no controller is connected.
// A / X jump, Start pauses, Select (Back/View) restarts, Y shows a hint, B goes back in menus. D-pad or left stick moves.
export function readPad() {
  let pads; try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (_) { return null; }
  let p = null; for (const g of pads || []) if (g && g.connected) { p = g; break; }
  if (!p) return null;
  const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > 0.5));
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0, dead = 0.45;
  return {
    left: b(14) || ax < -dead, right: b(15) || ax > dead, up: b(12) || ay < -dead, down: b(13) || ay > dead,
    jump: b(0) || b(2), a: b(0), b: b(1), y: b(3), select: b(8), start: b(9),
  };
}

// ---- high contrast: one palette for every world. Black terrain on white, a strong red for hazards, blue for signals.
export const HC_PALETTE = Object.freeze({ bg: '#ffffff', bg2: '#e6e6e6', terrain: '#000000', edge: '#7f7f7f', ink: '#000000', hazard: '#d0021b', hazardDark: '#6e0010', goal: '#ffffff', band: '#0047bb', text: '#000000', ice: '#5b8def', snow: '#b5b5b5' });

// WCAG relative-luminance contrast ratio between two #rrggbb colours (used by the tests).
export function contrast(c1, c2) {
  const L = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const a = L(c1), b = L(c2); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
