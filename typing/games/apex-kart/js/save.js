// Apex Kart Racing — saving (this browser only; nothing is sent anywhere).
// One key, "apexkart-save", with a version number so older saves can be upgraded safely.
// It never reads or writes any other game's data.
const KEY = "apexkart-save";
export const SAVE_VERSION = 1;

export function defaults() {
  return {
    v: SAVE_VERSION,
    settings: { assist: "beginner", camera: "standard", gfx: null, master: 0.8, music: 0.5, sfx: 0.9, engine: 0.7, ambient: 0.5, muted: false, reduced: false, hudScale: 1, simpleHud: false, keys: null, deadzone: 0.15, padSens: 1, showFps: false, difficulty: "rookie", laps: 3, colorblind: false, items: true, weather: "track" },
    driver: "watford", kart: "classic",
    records: {},  // trackId -> { bestLap, bestRace, wins }
    stats: { races: 0, wins: 0 },
    firstRun: true,
  };
}

function migrate(d) {
  const base = defaults();
  if (!d || typeof d !== "object") return base;
  // version 1 is the first; future versions add steps here (if (d.v === 1) { ...; d.v = 2; })
  const out = { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) }, records: { ...(d.records || {}) }, stats: { ...base.stats, ...(d.stats || {}) } };
  out.v = SAVE_VERSION;
  return out;
}

export function load() {
  try { const raw = localStorage.getItem(KEY); return migrate(raw ? JSON.parse(raw) : null); }
  catch (e) { return defaults(); } // broken or blocked storage: start fresh without crashing
}
export function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }

export function recordRace(d, trackId, result) { // result = { bestLap, time, place, laps }
  const r = d.records[trackId] || { bestLap: null, bestRace: null, wins: 0 };
  const newLap = result.bestLap && isFinite(result.bestLap) && (!r.bestLap || result.bestLap < r.bestLap);
  const newRace = result.laps === 3 && result.time && (!r.bestRace || result.time < r.bestRace);
  if (newLap) r.bestLap = result.bestLap; if (newRace) r.bestRace = result.time;
  if (result.place === 1) { r.wins++; d.stats.wins++; }
  d.stats.races++; d.records[trackId] = r; d.firstRun = false;
  save(d);
  return { newLap, newRace };
}
