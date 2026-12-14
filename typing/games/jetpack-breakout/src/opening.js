export const OPENING_DURATION = 17;
export const REPEAT_DURATION = 1.65;
export const BREACH_TIME = 13.4;
export const BREACH_X = -1.75;
export const LOCKDOWN_WARNING = 'Warning. Unauthorized prototype activation detected.';
const REPEAT_START = 12.35;

const beats = [
  { at: 0, id: 'project', title: 'Project Overdrive', caption: 'NEXUS Prototype Laboratory' },
  { at: 4.2, id: 'activation', title: 'Unauthorized activation', caption: 'Jett Walker powers up the prototype.' },
  { at: 9.1, id: 'lockdown', title: 'Facility lockdown', caption: 'Security PA · ' + LOCKDOWN_WARNING },
  { at: BREACH_TIME, id: 'breach', title: 'Breakout', caption: '' },
];

const clamp = value => Math.max(0, Math.min(value, 1));
const ease = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
const mix = (from, to, weight) => from + (to - from) * weight;

export function sampleOpening(elapsed, first) {
  const t = first ? Math.min(elapsed, OPENING_DURATION) : mix(REPEAT_START, OPENING_DURATION, clamp(elapsed / REPEAT_DURATION));
  const walk = ease((t - 4.0) / 3.55);
  const launch = ease((t - 12.0) / (BREACH_TIME - 12.0));
  const exit = clamp((t - BREACH_TIME) / 2.75);
  const coast = ease(exit);
  const x = mix(mix(-9.2, -4.8, walk), BREACH_X, launch) * (1 - exit) ** 3;
  const y = 1.24 * launch * (1 - coast);
  const follow = ease((t - 14.44) / 2.51);
  const approach = ease(t / 4.2);
  const alarm = ease((t - 9.1) / 0.48) * (1 - follow);
  const ignited = t >= 12.15;
  const ignite = ignited && t < 15.34;
  const impact = Math.max(0, t - BREACH_TIME);
  return {
    t, beat: beats.findLast(beat => t >= beat.at), x, y,
    walking: t > 4.12 && t < 7.35, equipped: t >= 7.76, ignited, ignite,
    reach: Math.sin(Math.PI * clamp((t - 6.8) / 1.49)), alarm,
    focusX: mix(mix(-4.2 - 1.1 * approach, x + 1.6, ease((t - 11.1) / 2.25)), x, follow),
    focusY: mix(2.38 + 0.76 * launch * (1 - coast), 4.16, follow),
    zoom: mix(0.65 - 0.15 * approach + 0.14 * launch, 1, follow), follow,
    sideAngle: ease((t - BREACH_TIME) / 1.25),
    shake: impact && impact < 0.54 ? Math.sin(impact * 51) * 0.12 * (1 - impact / 0.54) : 0,
    done: elapsed >= (first ? OPENING_DURATION : REPEAT_DURATION),
  };
}
