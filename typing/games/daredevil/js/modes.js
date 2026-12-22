// Daredevil — challenge modes: pure logic only (no DOM), so the QA page can test it.
// Daily Dare selection, the Survival sequence, Speedrun categories, input traces and ghosts, mode records.
import { Room, DT } from './sim.js';
import { WORLDS, ALL_LEVELS, findLevel } from './levels/index.js';

// ------------------------------------------------------------------ rooms used by the modes
// Campaign rooms are reused as-is, except that secret hatches are removed: a hatch would end the room early.
const challengeCache = new Map();
export function challengeLevel(id) {
  if (challengeCache.has(id)) return challengeCache.get(id);
  const L = findLevel(id); if (!L) return null;
  const C = L.entities.some(e => e.type === 'secret') ? { ...L, entities: L.entities.filter(e => e.type !== 'secret') } : L;
  challengeCache.set(id, C); return C;
}

// ------------------------------------------------------------------ Daily Dare
// Curated pool: excludes the opening rooms, finales and secret rooms.
// One room from each of the first three worlds, so every Daily Dare is a three-room tour from easy to harder.
export const DAILY_POOL = [
  ['w1-04', 'w1-05', 'w1-06', 'w1-07', 'w1-08', 'w1-09', 'w1-10', 'w1-11', 'w1-12', 'w1-13', 'w1-14', 'w1-16', 'w1-17', 'w1-18', 'w1-19'],
  ['w2-01', 'w2-02', 'w2-03', 'w2-04', 'w2-06', 'w2-07', 'w2-08', 'w2-09', 'w2-10', 'w2-11', 'w2-12', 'w2-13', 'w2-14', 'w2-15', 'w2-16', 'w2-17', 'w2-18', 'w2-19'],
  ['w3-01', 'w3-02', 'w3-03', 'w3-04', 'w3-05', 'w3-06', 'w3-07', 'w3-08', 'w3-09', 'w3-10', 'w3-11', 'w3-12', 'w3-13', 'w3-14', 'w3-15', 'w3-16', 'w3-17', 'w3-18', 'w3-19'],
];
export const DAILY_VERSION = 2;   // part of the seed: a future build with a new pool changes the selection on purpose
const DAILY_NAMES = ['Tour', 'Sampler', 'Gauntlet', 'Medley', 'Triple', 'Tasting Menu', 'Round Trip'];

const fnv = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; };
// The reset basis is UTC: everyone on the same build gets the same Dare on the same UTC date.
export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10);
export const isDay = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + 'T00:00:00Z'));
export const addDays = (day, n) => utcDay(new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5));
export const dayGap = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5);

export function dailyFor(day) {
  const rooms = DAILY_POOL.map((pool, i) => pool[fnv(`daredevil-daily-v${DAILY_VERSION}|${day}|${i}`) % pool.length]);
  return { day, rooms, name: 'Daily ' + DAILY_NAMES[fnv('name|' + day) % DAILY_NAMES.length] };
}

// Record a finished qualifying Daily Dare. Returns { first, best } flags. Streak counts consecutive UTC days.
export function recordDaily(m, day, time, fails) {
  const prev = m.daily.days[day];
  const best = !prev || time < prev.time;
  if (best) m.daily.days[day] = { time, fails, first: prev ? prev.first : { time, fails } };
  if (!prev) {
    m.daily.streak = m.daily.last && dayGap(m.daily.last, day) === 1 ? m.daily.streak + 1 : 1;
    m.daily.last = day; m.daily.bestStreak = Math.max(m.daily.bestStreak, m.daily.streak);
  }
  // keep the record small: the latest 60 days
  const keys = Object.keys(m.daily.days).sort(); while (keys.length > 60) delete m.daily.days[keys.shift()];
  return { first: !prev, best };
}
// The streak shown today: it is still alive if the last Dare was finished today or yesterday.
export function liveStreak(m, today) { return m.daily.last && dayGap(m.daily.last, today) <= 1 ? m.daily.streak : 0; }

// ------------------------------------------------------------------ Survival Challenge
// Fifteen rooms in three bands, each followed by a rest stop. Same order every run.
export const SURVIVAL = {
  lives: 10,
  bands: [
    { name: 'Warm-up', rooms: ['w1-02', 'w1-04', 'w1-06', 'w1-09', 'w1-12'] },
    { name: 'Trust Fall', rooms: ['w2-02', 'w2-04', 'w2-08', 'w2-13', 'w2-16'] },
    { name: 'Heavy Machinery', rooms: ['w3-03', 'w3-07', 'w3-11', 'w3-14', 'w3-17'] },
  ],
};
export const SURVIVAL_ROOMS = SURVIVAL.bands.flatMap(b => b.rooms);
// 100 per room cleared, plus 50 per life left at each rest stop and at the finish.
export const survivalScore = (cleared, restBonus) => cleared * 100 + restBonus;

// ------------------------------------------------------------------ Speedrun
// Categories: any cleared room; any world whose 20 rooms are all genuinely cleared; the whole campaign.
export function speedCategories(save) {
  const cleared = id => { const r = save.levels[id]; return r && (r.clear === 'normal' || r.clear === 'assisted'); };
  const level = ALL_LEVELS.map(L => ({ key: 'level:' + L.id, kind: 'level', name: `${L.world}-${String(L.num).padStart(2, '0')} ${L.name}`, rooms: [L.id], open: cleared(L.id), need: 'Clear this room in the campaign first.' }));
  const world = WORLDS.map(W => ({ key: 'world:' + W.id, kind: 'world', name: `World ${W.id}: ${W.name}`, rooms: W.levels.map(l => l.id), open: W.levels.every(l => cleared(l.id)), need: `Clear all 20 rooms of World ${W.id} first (skips do not count).` }));
  const all = { key: 'campaign', kind: 'campaign', name: `Full campaign (Worlds 1–${WORLDS.length})`, rooms: ALL_LEVELS.map(l => l.id), open: ALL_LEVELS.every(l => cleared(l.id)), need: `Clear all ${ALL_LEVELS.length} rooms first (skips do not count).` };
  return { level, world, campaign: [all] };
}

// ------------------------------------------------------------------ input traces
// One 3-bit input per simulation frame (1 left, 2 right, 4 jump), run-length encoded as "code:count" pairs.
export const packInput = i => (i.left ? 1 : 0) | (i.right ? 2 : 0) | (i.jump ? 4 : 0);
export const unpackInput = c => ({ left: !!(c & 1), right: !!(c & 2), jump: !!(c & 4) });
export const MAX_TRACE = 60 * 60 * 3;   // 3 minutes of frames
export function encodeTrace(frames) {
  const out = []; let c = -1, n = 0;
  for (const f of frames) { if (f === c) n++; else { if (n) out.push(c.toString(36) + n.toString(36)); c = f; n = 1; } }
  if (n) out.push(c.toString(36) + n.toString(36));
  return out.join('.');
}
export function decodeTrace(s) {
  if (typeof s !== 'string' || s.length > 40000 || !/^([0-7][0-9a-z]{1,4})(\.[0-7][0-9a-z]{1,4})*$/.test(s)) return null;
  const out = [];
  for (const tok of s.split('.')) { const c = +tok[0], n = parseInt(tok.slice(1), 36); if (!(n > 0) || out.length + n > MAX_TRACE) return null; for (let i = 0; i < n; i++) out.push(c); }
  return out;
}
// Independently replay a trace from the room's normal start. Verified only if it wins exactly on its last frame.
// path: optionally collect the runner's position every frame (for a ghost).
export function replay(level, frames, path = null) {
  const room = new Room(level);
  for (let i = 0; i < frames.length; i++) {
    room.step(unpackInput(frames[i])); room.cues.length = 0;
    if (path) path.push(room.player.x, room.player.y);
    if (room.state === 'dead') return { won: false, frame: i + 1, reason: 'failed' };
    if (room.state === 'won') return { won: !room.secret && i === frames.length - 1, frame: i + 1, reason: room.secret ? 'secret' : i === frames.length - 1 ? 'won' : 'early' };
  }
  return { won: false, frame: frames.length, reason: 'unfinished' };
}
export const traceSeconds = frames => frames.length * DT;

// ------------------------------------------------------------------ records
export function defaultModes() {
  return {
    speed: {},                                     // key -> { best, splits: [cumulative s], date, trace? (level only) }
    daily: { days: {}, streak: 0, bestStreak: 0, last: null },
    survival: { best: 0, bestStreak: 0, runs: 0, finishes: 0, bestRooms: 0 },
  };
}
// Plain-data clean-up for imported saves: anything malformed is dropped, never trusted.
export function cleanModes(m) {
  const d = defaultModes(); if (!m || typeof m !== 'object') return d;
  const num = (v, max = 1e7) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : 0);
  if (m.speed && typeof m.speed === 'object') for (const [k, r] of Object.entries(m.speed)) {
    if (!/^(level:[wb]\d{1,2}-[0-9a-z]{1,3}|world:\d{1,2}|campaign)$/.test(k) || !r || typeof r !== 'object' || !(num(r.best) > 0)) continue;
    d.speed[k] = { best: num(r.best), splits: Array.isArray(r.splits) ? r.splits.slice(0, 220).map(x => num(x)) : [], date: typeof r.date === 'string' ? r.date.slice(0, 30) : null };
    if (k === 'campaign' && d.speed[k].splits.length !== ALL_LEVELS.length) { delete d.speed[k]; continue; }   // set when the campaign had fewer rooms
    if (typeof r.trace === 'string' && decodeTrace(r.trace)) d.speed[k].trace = r.trace;   // re-verified before any ghost is shown
  }
  if (m.daily && typeof m.daily === 'object') {
    d.daily.streak = Math.floor(num(m.daily.streak, 1e5)); d.daily.bestStreak = Math.floor(num(m.daily.bestStreak, 1e5)); d.daily.last = isDay(m.daily.last) ? m.daily.last : null;
    if (m.daily.days && typeof m.daily.days === 'object') for (const [day, r] of Object.entries(m.daily.days).slice(-60)) if (isDay(day) && r && num(r.time) > 0) d.daily.days[day] = { time: num(r.time), fails: Math.floor(num(r.fails, 1e5)), first: r.first && num(r.first.time) > 0 ? { time: num(r.first.time), fails: Math.floor(num(r.first.fails, 1e5)) } : { time: num(r.time), fails: Math.floor(num(r.fails, 1e5)) } };
  }
  if (m.survival && typeof m.survival === 'object') for (const k of Object.keys(d.survival)) d.survival[k] = Math.floor(num(m.survival[k], 1e7));
  return d;
}
export const fmtClock = s => { if (s == null) return '—'; const m = Math.floor(s / 60), x = s - m * 60; return (m ? m + ':' + (x < 10 ? '0' : '') : '') + x.toFixed(2); };
export const fmtDelta = d => (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2);
