// The twelve Havoc powers. pts = build points for custom athletes (a pair may cost at most 8), cost = meter used, dur = seconds, cd = recovery seconds.
export const POWERS = {
  inferno: { name: 'Inferno Shot', color: '#ff6a1f', c2: '#ffd23f', pts: 4, cost: 100, dur: 9, cd: 4, tag: 'shot', uses: 2, text: 'Your next 2 shots are steadier and the ball catches fire.' },
  freeze: { name: 'Freeze Zone', color: '#5fd4ff', c2: '#e8fbff', pts: 4, cost: 100, dur: 4.5, cd: 5, tag: 'control', text: 'Ices a patch of floor. Rivals inside move slower for up to 2 seconds.' },
  thunder: { name: 'Thunder Dunk', color: '#ffe14a', c2: '#8fb4ff', pts: 4, cost: 100, dur: 8, cd: 4, tag: 'finish', text: 'Dunk from farther out. The slam shakes nearby rivals.' },
  mega: { name: 'Mega Jump', color: '#8dff6a', c2: '#e9ffd9', pts: 3, cost: 90, dur: 8, cd: 4, tag: 'move', text: 'Jump much higher for a few seconds.' },
  speed: { name: 'Speed Burst', color: '#28e0c0', c2: '#d6fff7', pts: 3, cost: 80, dur: 5, cd: 4, tag: 'move', text: 'Run faster without getting tired.' },
  magnet: { name: 'Magnetic Ball', color: '#ff4f7d', c2: '#ffd0dc', pts: 3, cost: 80, dur: 9, cd: 4, tag: 'control', text: 'Loose balls drift toward you. It cannot take the ball from a rival.' },
  phantom: { name: 'Phantom Handles', color: '#a47bff', c2: '#e8dcff', pts: 4, cost: 90, dur: 3.5, cd: 5, tag: 'guard', text: 'Slip past defenders and dodge steals for a moment.' },
  superblock: { name: 'Super Block', color: '#3f8cff', c2: '#cfe2ff', pts: 3, cost: 90, dur: 9, cd: 4, tag: 'defense', text: 'Longer reach and better timing on blocks.' },
  double: { name: 'Double Points', color: '#ffc21f', c2: '#fff3c4', pts: 5, cost: 100, dur: 11, cd: 7, tag: 'shot', uses: 1, text: 'Your next basket counts double, up to 5 points.' },
  gravity: { name: 'Gravity Shift', color: '#c05cff', c2: '#ffd9ff', pts: 4, cost: 100, dur: 10, cd: 5, tag: 'shot', uses: 2, text: 'Your next 2 shots float high and bend a little toward the rim.' },
  shield: { name: 'Shield', color: '#4be3e8', c2: '#dcffff', pts: 2, cost: 70, dur: 6, cd: 4, tag: 'guard', text: 'Nobody can steal the ball from you. Blocks still work.' },
  aim: { name: 'Perfect Aim', color: '#ff8fd0', c2: '#ffe6f5', pts: 4, cost: 90, dur: 9, cd: 5, tag: 'shot', text: 'A much wider green zone on the shot meter.' },
};
export const POWER_IDS = Object.keys(POWERS), PAIR_BUDGET = 8;
// Two powers may be paired when they differ, stay on budget, and do not share a stacking tag.
export function pairCheck(a, b) { if (a === b) return { ok: false, why: 'Pick two different powers.' }; const A = POWERS[a], B = POWERS[b]; if (A.pts + B.pts > PAIR_BUDGET) return { ok: false, why: `That pair costs ${A.pts + B.pts} points. The limit is ${PAIR_BUDGET}.` }; if (A.tag === B.tag) return { ok: false, why: `${A.name} and ${B.name} boost the same thing, so they cannot stack.` }; return { ok: true, why: `${A.pts + B.pts} of ${PAIR_BUDGET} points used.` }; }
