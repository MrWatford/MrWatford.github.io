// Settings, paint and tuning are kept only in this browser. Nothing is sent anywhere.
const KEY = 'mach-velocity.v1'; const base = () => ({ tier: 'auto', blur: true, shake: 1, flash: true, volume: .7, mute: false, invert: false, sens: 1, mouse: true, assist: true, jet: 'f18', skins: {}, tunes: {} });
export const store = base(); try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); for (const k in store) if (typeof s[k] === typeof store[k]) store[k] = s[k]; } catch {}
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
export const resetAll = () => { Object.assign(store, base()); try { localStorage.removeItem(KEY); } catch {} };
