// Apex Kart Racing — the list of tracks, in menu order. Each file is js/tracks/<file>.js.
// A track whose file is missing or broken is skipped (with a console warning) instead of breaking the game.
export const TRACK_FILES = [
  ["speedway", "speedway"],
  ["jungle", "emerald-jungle"],
  ["bay", "buccaneer-bay"],
  ["oasis", "lost-oasis"],
  ["frost", "frostpeak-summit"],
  ["neon", "neon-metropolis"],
  ["inferno", "inferno-crater"],
  ["proving", "proving-grounds"],
];
const BUILT_IN = ["speedway", "proving"];
export async function loadTracks() {
  const out = [];
  for (const [id, file] of TRACK_FILES) {
    try {
      const m = await import(`./${file}.js`); const def = m.default;
      if (!def || def.id !== id) continue;
      // a track only appears once its scenery file exists too (the first two tracks keep theirs in themes.js)
      if (!BUILT_IN.includes(def.theme)) { const th = await import(`../themes/${def.theme}.js`); if (typeof th.build !== "function") continue; }
      out.push(def);
    }
    catch (e) { console.warn("Track not available yet:", id, e.message); }
  }
  return out;
}
