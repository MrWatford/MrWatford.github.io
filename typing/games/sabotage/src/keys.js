// Which key does what. Arrow keys, Space, Tab and Esc always work too, so nobody can lock themselves out.
export const ACTIONS = { up: ['Walk up', 'KeyW'], left: ['Walk left', 'KeyA'], down: ['Walk down', 'KeyS'], right: ['Walk right', 'KeyD'], use: ['Use a panel', 'KeyE'], report: ['Report a marker', 'KeyR'], main: ['Pulse (saboteur) or role skill (crew)', 'KeyQ'], skill: ['Role skill', 'KeyG'], trouble: ['Cause trouble, or give your answer', 'KeyF'], map: ['Map', 'KeyM'], board: ['Case board or notebook', 'KeyJ'], practice: ['Practice menu', 'KeyT'], pause: ['Pause', 'KeyP'] };
export const DEFAULTS = Object.fromEntries(Object.entries(ACTIONS).map(([k, a]) => [k, a[1]]));
const FIXED = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', Space: 'use', Escape: 'pause', Tab: 'board' };
const NAMES = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backquote: '`' };
/** Only letters, digits and simple marks may be chosen. */
export const allowed = code => /^(Key[A-Z]|Digit\d|Numpad\d)$/.test(code) || code in NAMES;
export const keyName = code => NAMES[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Pad ');
export function tidyKeys(k) { const o = {}, used = new Set(); for (const a of Object.keys(ACTIONS)) { const c = k && typeof k === 'object' && allowed(String(k[a])) ? k[a] : DEFAULTS[a]; if (used.has(c)) return { ...DEFAULTS }; used.add(c); o[a] = c; } return o; }
export const actionOf = (keys, code) => FIXED[code] || Object.keys(keys).find(a => keys[a] === code) || null;
/** Give an action a new key. If another action had it, the two swap. */
export function setKey(keys, action, code) { if (!allowed(code)) return false; const other = Object.keys(keys).find(a => keys[a] === code); if (other && other !== action) keys[other] = keys[action]; keys[action] = code; return true; }
/** Put the chosen keys into a sentence that names the usual ones. */
export const keyText = (t, keys) => typeof t !== 'string' ? t : t.replace(/\b([Pp]ress) ([ERMJ])\b/g, (_, p, l) => `${p} ${keyName(keys[{ E: 'use', R: 'report', M: 'map', J: 'board' }[l]])}`).replace(/\((J|M)\)/g, (_, l) => `(${keyName(keys[l === 'J' ? 'board' : 'map'])})`).replace('W A S D', ['up', 'left', 'down', 'right'].map(a => keyName(keys[a])).join(' '));
