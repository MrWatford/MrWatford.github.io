// Daredevil — versioned local save. Guarded writes; safe fallback when storage is unavailable.
import { defaultModes, cleanModes } from './modes.js';
import { cleanKeys } from './controls.js';
const prefers = q => { try { return matchMedia(q).matches; } catch (_) { return false; } };
export const SAVE_KEY = 'daredevil.save';
export const SAVE_VERSION = 2;
export const ROOMS_VERSION = 2;   // raised when the campaign rooms are rebuilt: times from different rooms cannot be compared

export function defaultSave() {
  return {
    version: SAVE_VERSION, rooms: ROOMS_VERSION,
    levels: {},           // id -> { clear: null|'normal'|'assisted'|'skipped', attempts, deaths, best, seen, firstTry, flawless }
    current: 'w1-01',
    settings: { sfx: 0.6, music: 0.35, muted: false, reduceMotion: prefers('(prefers-reduced-motion: reduce)'), shake: true, particles: true, humor: true, hints: true, touch: 'auto', cosmeticsFx: true, ghost: true,
      contrast: 'auto', touchSize: 'm', touchSwap: false, keys: cleanKeys(null) },   // contrast/touch/keys added in Phase 4 polish (no version bump: older saves get the defaults)
    stats: { deaths: 0, clears: 0, playTime: 0, restarts: 0 },
    // v2
    cosmetics: { skin: 'classic', trail: 'none', respawn: 'none', land: 'none', victory: 'v-band' },
    ach: {},              // achievement id -> ISO time earned
    found: {},            // bonus room id -> ISO time discovered
    tally: { causes: {} },// counters the achievements read (levers flipped, checkpoints reached, ...)
    seenFinish: false,    // the end-of-preview sequence has been shown
    modes: defaultModes(),// Speedrun / Daily Dare / Survival records, kept apart from the campaign (added without a version bump: older saves just get empty records)
  };
}

// v1 -> v2: v1 had levels/current/settings/stats only. Everything is kept; new sections start empty.
function fromV1(d) { return { ...d, version: 2 }; }

// The rooms were rebuilt on 2026-12-22. Clears, unlocks and achievements are kept; times and mode records start again.
function freshTimes(d) {
  const levels = {}; for (const [id, r] of Object.entries(d.levels || {})) levels[id] = r && typeof r === 'object' ? { ...r, best: null } : r;
  return { ...d, rooms: ROOMS_VERSION, levels, modes: { ...(d.modes || {}), speed: {}, survival: {} } };
}

export function migrate(data) {
  if (!data || typeof data !== 'object') return defaultSave();
  if (data.version > SAVE_VERSION) throw new Error('newer save');
  if (data.version === 1) data = fromV1(data);
  if (data.version !== SAVE_VERSION) return defaultSave();
  if (data.rooms !== ROOMS_VERSION) data = freshTimes(data);
  const d = defaultSave();
  return {
    ...d, ...data,
    settings: cleanSettings({ ...d.settings, ...(data.settings || {}) }), stats: { ...d.stats, ...(data.stats || {}) },
    cosmetics: { ...d.cosmetics, ...(data.cosmetics || {}) }, tally: { ...d.tally, ...(data.tally || {}), causes: { ...(data.tally?.causes || {}) } },
    levels: data.levels || {}, ach: data.ach || {}, found: data.found || {}, modes: cleanModes(data.modes),
  };
}

function cleanSettings(s) {
  if (!['auto', 'on', 'off'].includes(s.contrast)) s.contrast = 'auto';
  if (!['s', 'm', 'l'].includes(s.touchSize)) s.touchSize = 'm';
  s.touchSwap = !!s.touchSwap; s.keys = cleanKeys(s.keys);
  if (!['auto', 'on', 'off'].includes(s.touch)) s.touch = 'auto';
  return s;
}

// Validate a save someone pastes back in. Only plain data of the expected shape is accepted.
export function parseImport(text) {
  let data;
  try { data = JSON.parse(String(text).trim()); } catch (_) { return { error: 'That is not a Daredevil save code (it is not valid JSON).' }; }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: 'That is not a Daredevil save code.' };
  if (data.game !== 'daredevil' || !data.save) return { error: 'That code is not from Daredevil.' };
  const s = data.save;
  if (typeof s.version !== 'number' || s.version < 1) return { error: 'The save has no version.' };
  if (s.version > SAVE_VERSION) return { error: 'That save is from a newer version of the game.' };
  if (typeof s.levels !== 'object' || s.levels === null || Array.isArray(s.levels)) return { error: 'The save is missing its room records.' };
  const okId = id => typeof id === 'string' && /^[wb]\d{1,2}-[0-9a-z]{1,3}$/.test(id);
  const levels = {};
  for (const [id, r] of Object.entries(s.levels)) {
    if (!okId(id) || !r || typeof r !== 'object') return { error: `Room record "${String(id).slice(0, 12)}" is not valid.` };
    const num = v => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : 0);
    levels[id] = { clear: ['normal', 'assisted', 'skipped'].includes(r.clear) ? r.clear : null, attempts: Math.floor(num(r.attempts)), deaths: Math.floor(num(r.deaths)),
      best: typeof r.best === 'number' && Number.isFinite(r.best) && r.best > 0 ? r.best : null, seen: !!r.seen, firstTry: !!r.firstTry, flawless: !!r.flawless };
  }
  const clean = { ...s, levels };
  try { return { save: migrate(JSON.parse(JSON.stringify(clean))) }; } catch (_) { return { error: 'The save could not be read.' }; }
}

export class Store {
  constructor() {
    this.ok = true; this.data = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) this.data = migrate(JSON.parse(raw));
    } catch (e) {
      this.ok = !!(e && e.message === 'newer save') ? false : this.ok;
      try { const raw = localStorage.getItem(SAVE_KEY); if (raw) localStorage.setItem(SAVE_KEY + '.backup', raw); } catch (_) { this.ok = false; }
    }
  }
  level(id) { return (this.data.levels[id] ||= { clear: null, attempts: 0, deaths: 0, best: null, seen: false, firstTry: false, flawless: false }); }
  bump(key, n = 1) { const t = this.data.tally; t[key] = (t[key] || 0) + n; }
  save() { if (!this.ok) return false; try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); return true; } catch (e) { return false; } }
  reset() { this.data = defaultSave(); this.save(); }
  exportCode() { return JSON.stringify({ game: 'daredevil', exported: new Date().toISOString(), save: this.data }); }
  replace(data) { this.data = data; this.save(); }
}
