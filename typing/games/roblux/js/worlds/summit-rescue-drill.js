// A fictional arcade drill, not real-world avalanche instructions. Time advances only with the game.
export const EVAC_SECONDS = 30;
export const SHELTER_SECONDS = 6;
export const DRILL_AWARD = 'summit-rescue:avalanche-cleared';
export function makeDrill(state, {
  evac = EVAC_SECONDS, hold = SHELTER_SECONDS, award = DRILL_AWARD,
  tokens = 25, xp = 35, reason = 'Summit Rescue drill',
} = {}) {
  let phase = 'ready', seconds = 0, warning = false;
  return {
    get phase() { return phase; }, get seconds() { return seconds; },
    get completed() { return state.has(award); },
    start() {
      if (phase === 'evacuate' || phase === 'shelter') return false;
      phase = 'evacuate'; seconds = evac; warning = false;
      return true;
    },
    fail() { if (phase !== 'evacuate' && phase !== 'shelter') return null; phase = 'retry'; seconds = 0; return 'retry'; },
    cancel() { phase = 'ready'; seconds = 0; warning = false; },
    step(dt, inside) {
      const delta = Number.isFinite(dt) ? Math.max(0, dt) : 0;
      if (phase === 'evacuate') {
        if (inside) { phase = 'shelter'; seconds = hold; return 'shelter'; }
        seconds = Math.max(0, seconds - delta);
        if (seconds === 0) { phase = 'retry'; return 'retry'; }
        if (!warning && seconds <= 10) { warning = true; return 'warning'; }
      } else if (phase === 'shelter') {
        if (!inside) { seconds = hold; return 'return'; }
        seconds = Math.max(0, seconds - delta);
        if (seconds === 0) {
          phase = 'complete';
          return state.grant(award, {tokens, xp}, reason) ? 'new-clear' : 'clear';
        }
      }
      return null;
    }
  };
}
